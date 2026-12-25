import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { onAuthStateChanged, signOut as fbSignOut } from 'firebase/auth';
import { collection, doc, getDoc, onSnapshot, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { initialBuses, initialRoutes, initialAnnouncements } from '../data/demoData';
import { AppConstants } from '../core/constants/appConstants';
import { apiRequest, setAuthToken } from '../core/api';
import { auth, db, firebaseReady } from '../core/firebase';
import {
  emailFor,
  ensureUser,
  friendlyFirebaseError,
  seedFirestore,
} from '../core/firebaseSeed';
import { computeLiveState } from '../core/trip';
import * as Notifications from 'expo-notifications';

const AppContext = createContext(null);
const TOKEN_KEY = 'auth_token';
const notificationsAllowedByConfig = process.env.EXPO_PUBLIC_NOTIFICATIONS_ENABLED !== 'false';

function mapDriver(user) {
  return {
    driverId: user.uid || user.id,
    name: user.name || 'Driver',
    phone: user.phone || '',
    assignedBusId: user.assignedBusId || null,
    role: 'driver',
  };
}

function normalizeAnnouncements(items) {
  return (items || []).map((a) => (typeof a === 'string' ? a : a.message || a.title || '')).filter(Boolean);
}

function hasFreshLocation(location) {
  if (!location?.lastUpdated) return false;
  const updatedAt = typeof location.lastUpdated.toDate === 'function'
    ? location.lastUpdated.toDate().getTime()
    : new Date(location.lastUpdated).getTime();
  return Number.isFinite(updatedAt) && Date.now() - updatedAt <= 120000;
}

export function AppProvider({ children }) {
  // Local/REST state (used when Firebase is not configured).
  const [localBuses, setLocalBuses] = useState(initialBuses);
  const [localRoutes, setLocalRoutes] = useState(initialRoutes);
  const [localAnnouncements, setLocalAnnouncements] = useState(initialAnnouncements);

  // Firebase live state.
  const [fbBuses, setFbBuses] = useState([]);
  const [firebaseBusesLoaded, setFirebaseBusesLoaded] = useState(false);
  const [fbRoutes, setFbRoutes] = useState([]);
  const [fbAnnouncements, setFbAnnouncements] = useState([]);
  const [liveLocations, setLiveLocations] = useState({});

  const [currentDriver, setCurrentDriver] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(notificationsAllowedByConfig);
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [ready, setReady] = useState(false);
  const [online, setOnline] = useState(firebaseReady);
  const [restDriverSession, setRestDriverSession] = useState(false);

  const buses = useMemo(() => {
    if (!firebaseReady) return localBuses;
    const base = firebaseBusesLoaded ? fbBuses : initialBuses;
    return base.map((bus) => {
      const live = liveLocations[bus.id];
      if (!live) {
        return {
          ...bus,
          status: ['live', 'at_stop', 'delayed'].includes(bus.status) ? 'not_started' : bus.status,
        };
      }
      const activeStatus = ['live', 'at_stop', 'delayed'].includes(live.status);
      const status = activeStatus && !hasFreshLocation(live) ? 'not_started' : live.status;
      const currentLocation = Number.isFinite(live.latitude) && Number.isFinite(live.longitude)
        ? {
            ...(bus.currentLocation || {}),
            latitude: live.latitude,
            longitude: live.longitude,
            speed: live.speed || 0,
            heading: live.heading || 0,
            timestamp: live.lastUpdated || null,
          }
        : bus.currentLocation;
      return { ...bus, ...live, status, currentLocation };
    });
  }, [firebaseReady, fbBuses, firebaseBusesLoaded, liveLocations, localBuses]);

  const routes = firebaseReady ? (fbRoutes.length ? fbRoutes : initialRoutes) : localRoutes;
  const announcements = firebaseReady
    ? (fbAnnouncements.length ? fbAnnouncements : initialAnnouncements)
    : localAnnouncements;

  // Boot: preferences, session restore and live subscriptions.
  useEffect(() => {
    let cancelled = false;
    let stopAuth = null;
    let stopBuses = null;
    let stopRoutes = null;
    let stopAnnouncements = null;
    let stopLive = null;
    let readyTimer = null;

    // Configure notification behavior (foreground display)
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });

    (async () => {
      try {
        const [dark, notif, lang, token] = await Promise.all([
          AsyncStorage.getItem('dark_mode'),
          AsyncStorage.getItem('notifications'),
          AsyncStorage.getItem('language'),
          AsyncStorage.getItem(TOKEN_KEY),
        ]);
        if (cancelled) return;
        if (dark != null) setIsDarkMode(dark === '1');
        if (notif != null) setNotificationsEnabled(notificationsAllowedByConfig && notif === '1');
        if (lang) setSelectedLanguage(lang);

        if (firebaseReady) {
          stopBuses = onSnapshot(
            collection(db, 'buses'),
            (snap) => {
              setFbBuses(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
              setFirebaseBusesLoaded(true);
            },
            () => setOnline(false)
          );
          stopRoutes = onSnapshot(
            collection(db, 'routes'),
            (snap) => setFbRoutes(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
            () => setOnline(false)
          );
          stopAnnouncements = onSnapshot(
            collection(db, 'announcements'),
            (snap) => setFbAnnouncements(normalizeAnnouncements(snap.docs.map((d) => d.data().message))),
            () => setOnline(false)
          );
          stopLive = onSnapshot(
            collection(db, 'busLocations'),
            (snap) => setLiveLocations(Object.fromEntries(snap.docs.map((d) => [d.id, d.data()]))),
            () => setOnline(false)
          );

          stopAuth = onAuthStateChanged(auth, async (fbUser) => {
            if (cancelled) return;
            if (!fbUser) {
              setCurrentDriver(null);
              setIsAdmin(false);
              setReady(true);
              return;
            }
            let authorized = false;
            try {
              const snap = await getDoc(doc(db, 'users', fbUser.uid));
              if (cancelled) return;
              const profile = snap.exists() ? snap.data() : null;
              if (profile?.role === 'driver') {
                setCurrentDriver(mapDriver({ ...profile, uid: fbUser.uid }));
                authorized = true;
              }
              else if (profile?.role === 'admin') {
                setIsAdmin(true);
                authorized = true;
              } else {
                await fbSignOut(auth);
              }
            } catch (e) {
              authorized = false;
            }
            setOnline(authorized);
            setReady(true);
          });

          readyTimer = setTimeout(() => { if (!cancelled) setReady(true); }, 4000);
        } else {
          if (token) {
            setAuthToken(token);
            try {
              const me = await apiRequest('/api/auth/me', { auth: true, timeout: 6000 });
              if (cancelled) return;
              const user = me.user;
              if (user.role === 'driver') {
                setRestDriverSession(true);
                setCurrentDriver(mapDriver(user));
              }
              else if (user.role === 'admin') setIsAdmin(true);
              else {
                await AsyncStorage.removeItem(TOKEN_KEY);
                setAuthToken(null);
              }
              setOnline(user.role === 'driver' || user.role === 'admin');
            } catch (e) {
              await AsyncStorage.removeItem(TOKEN_KEY);
              setAuthToken(null);
            }
          }

          try {
            const [busData, routeData, annData] = await Promise.all([
              apiRequest('/api/buses', { timeout: 6000 }),
              apiRequest('/api/routes', { timeout: 6000 }),
              apiRequest('/api/announcements', { timeout: 6000 }),
            ]);
            if (cancelled) return;
            if (busData.buses && busData.buses.length) setLocalBuses(busData.buses);
            if (routeData.routes && routeData.routes.length) setLocalRoutes(routeData.routes);
            if (annData.announcements) setLocalAnnouncements(normalizeAnnouncements(annData.announcements));
            setOnline(true);
          } catch (e) {
            // Backend not reachable: keep bundled demo data so the UI still works.
            setOnline(false);
          }
          if (!cancelled) setReady(true);
        }
      } catch (e) {
        if (!cancelled) setReady(true);
      }
    })();

    return () => {
      cancelled = true;
      if (readyTimer) clearTimeout(readyTimer);
      if (stopAuth) stopAuth();
      if (stopBuses) stopBuses();
      if (stopRoutes) stopRoutes();
      if (stopAnnouncements) stopAnnouncements();
      if (stopLive) stopLive();
      removeNotificationHandlers();
    };
  }, []);

  // Register push token once the app is ready.
  useEffect(() => {
    if (!ready || !notificationsEnabled) return;
    let cancelled = false;
    (async () => {
      try {
        const stored = await AsyncStorage.getItem('push_token');
        if (!stored) {
          const res = await registerPushToken();
          if (cancelled) return;
          if (res.success && res.token) {
            await AsyncStorage.setItem('push_token', res.token);
          }
        }
      } catch (e) {
        // Push registration is non-fatal (e.g. on web or emulator without notification support)
      }
    })();
    return () => { cancelled = true; };
  }, [ready, notificationsEnabled, registerPushToken]);

  // REST mode still polls; Firestore listeners push Firebase updates directly.
  useEffect(() => {
    if (!ready || firebaseReady) return undefined;
    const timer = setInterval(async () => {
      try {
        const data = await apiRequest('/api/buses', { timeout: 6000 });
        if (data.buses && data.buses.length) {
          setLocalBuses(data.buses);
          setOnline(true);
        }
      } catch (e) {
        setOnline(false);
      }
    }, 10000);
    return () => clearInterval(timer);
  }, [ready]);

  const persistToken = async (token) => {
    setAuthToken(token);
    await AsyncStorage.setItem(TOKEN_KEY, token);
  };

  const clearSession = async () => {
    setAuthToken(null);
    await AsyncStorage.removeItem(TOKEN_KEY);
  };

  const signInDriverWithPhone = async ({ busId, phone }) => {
    const cleanPhone = (phone || '').trim();
    if (!busId) return { success: false, errorMessage: 'Please select your bus number.' };
    if (!cleanPhone || cleanPhone.length < 7) return { success: false, errorMessage: 'Please enter a valid mobile number.' };

    try {
      const res = await apiRequest('/api/auth/driver/login', {
        method: 'POST',
        body: { busId, phone: cleanPhone },
        timeout: 8000,
      });
      await persistToken(res.token);
      setRestDriverSession(true);
      setCurrentDriver(mapDriver(res.user));
      setIsAdmin(false);
      setOnline(true);
      return { success: true };
    } catch (e) {
      return { success: false, errorMessage: e.message || 'Driver sign-in failed.' };
    }
  };

  const signInAdmin = async (username, password) => {
    const u = (username || '').trim().toLowerCase();
    const p = (password || '').trim();
    if (!u || !p) return { success: false, errorMessage: 'Enter admin username and password.' };

    if (firebaseReady) {
      try {
        await ensureUser({
          email: emailFor('admin', u),
          password: p,
          legacyPassword: `cb${p}`,
          profile: { role: 'admin', name: u },
        });
        await seedFirestore();
        setIsAdmin(true);
        setCurrentDriver(null);
        setOnline(true);
        return { success: true };
      } catch (e) {
        return { success: false, errorMessage: friendlyFirebaseError(e) };
      }
    }

    try {
      const res = await apiRequest('/api/auth/admin/login', {
        method: 'POST',
        body: { username: u, password: p },
        timeout: 8000,
      });
      await persistToken(res.token);
      setRestDriverSession(false);
      setIsAdmin(true);
      setCurrentDriver(null);
      setOnline(true);
      return { success: true };
    } catch (e) {
      return { success: false, errorMessage: e.message || 'Admin sign-in failed.' };
    }
  };

  const signOut = async () => {
    setRestDriverSession(false);
    setRestDriverSession(false);
    if (firebaseReady) {
      try { await fbSignOut(auth); } catch (e) { /* ignore */ }
    } else {
      await clearSession();
    }
    setCurrentDriver(null);
    setIsAdmin(false);
  };

  const toggleDarkMode = async () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    await AsyncStorage.setItem('dark_mode', next ? '1' : '0');
  };

  const toggleNotifications = async (val) => {
    const enabled = notificationsAllowedByConfig && val;
    setNotificationsEnabled(enabled);
    await AsyncStorage.setItem('notifications', enabled ? '1' : '0');
  };

  const changeLanguage = async (lang) => {
    setSelectedLanguage(lang);
    await AsyncStorage.setItem('language', lang);
  };

  const writeBusLive = async (busId, patch, replace = false) => {
    try {
      await setDoc(doc(db, 'busLocations', busId), patch, { merge: !replace });
      setOnline(true);
      return true;
    } catch (e) {
      setOnline(false);
      return false;
    }
  };

  const startTrip = async (busId) => {
    if (firebaseReady && !restDriverSession) {
      const bus = buses.find((b) => b.id === busId);
      const route = routes.find((r) => r.id === bus?.routeId);
      const firstStop = ((route?.stops) || []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0))[0];
      const existing = liveLocations[busId] || bus?.currentLocation || {};
      return writeBusLive(busId, {
        status: 'live',
        latitude: existing.latitude ?? AppConstants.collegeLocation.latitude,
        longitude: existing.longitude ?? AppConstants.collegeLocation.longitude,
        speed: 0,
        heading: existing.heading || 0,
        nextStopName: firstStop?.name || bus?.nextStopName || '',
        etaMinutes: 0,
        lastUpdated: Date.now(),
        driverUid: auth.currentUser?.uid,
        driverName: currentDriver?.name || 'Driver',
      });
    }
    try {
      await apiRequest('/api/driver/trip/start', { method: 'POST', body: { busId }, auth: true, timeout: 6000 });
      return true;
    } catch (e) {
      return false;
    }
  };

  const stopTrip = async (busId) => {
    if (firebaseReady && !restDriverSession) {
      return writeBusLive(busId, {
        status: 'not_started',
        speed: 0,
        lastUpdated: Date.now(),
      });
    }
    try {
      await apiRequest('/api/driver/trip/stop', { method: 'POST', body: { busId }, auth: true, timeout: 6000 });
      return true;
    } catch (e) {
      return false;
    }
  };

  const sendLocation = async (busId, latitude, longitude, speed, heading) => {
    if (firebaseReady && !restDriverSession) {
      const bus = buses.find((b) => b.id === busId);
      const route = routes.find((r) => r.id === bus?.routeId);
      const live = computeLiveState(bus, route, latitude, longitude, speed);
      return writeBusLive(busId, {
        latitude,
        longitude,
        speed: speed || 0,
        heading: heading || 0,
        lastUpdated: Date.now(),
        driverUid: auth.currentUser?.uid,
        driverName: currentDriver?.name || 'Driver',
        ...live,
      }, true);
    }
    try {
      const data = await apiRequest('/api/driver/location', {
        method: 'POST',
        body: { busId, latitude, longitude, speed: speed || 0, heading: heading || 0 },
        auth: true,
        timeout: 6000,
      });
      if (data.bus) setLocalBuses((prev) => prev.map((b) => (b.id === data.bus.id ? data.bus : b)));
      return true;
    } catch (e) {
      return false;
    }
  };

  // ---- Admin: Bus CRUD ----
  const createBus = async ({ name, number, routeId, routeName }) => {
    if (!name || !number || !routeId) return { success: false, error: 'name, number, routeId required' };
    if (firebaseReady) {
      try {
        await setDoc(doc(db, 'buses', name.toLowerCase().replace(/\s+/g, '-')), {
          id: name.toLowerCase().replace(/\s+/g, '-'),
          name,
          number,
          routeId,
          routeName: routeName || '',
          status: 'not_started',
          nextStopName: '',
          etaMinutes: null,
          currentLocation: null,
          lastUpdated: null,
        });
        return { success: true };
      } catch (e) { return { success: false, error: e.message }; }
    }
    try {
      const res = await apiRequest('/api/admin/buses', {
        method: 'POST', body: { name, number, routeId, routeName }, auth: true, timeout: 8000,
      });
      return { success: true, bus: res.bus };
    } catch (e) { return { success: false, error: e.message }; }
  };

  const updateBus = async (id, { name, number, routeId, status }) => {
    if (firebaseReady) {
      try {
        const ref = doc(db, 'buses', id);
        const updates = {};
        if (name != null) updates.name = name;
        if (number != null) updates.number = number;
        if (routeId != null) updates.routeId = routeId;
        if (status != null) updates.status = status;
        await setDoc(ref, updates, { merge: true });
        return { success: true };
      } catch (e) { return { success: false, error: e.message }; }
    }
    try {
      const res = await apiRequest(`/api/admin/buses/${id}`, {
        method: 'PUT', body: { name, number, routeId, status }, auth: true, timeout: 8000,
      });
      return { success: true, bus: res.bus };
    } catch (e) { return { success: false, error: e.message }; }
  };

  const deleteBus = async (id) => {
    if (firebaseReady) {
      try {
        await deleteDoc(doc(db, 'buses', id));
        return { success: true };
      } catch (e) { return { success: false, error: e.message }; }
    }
    try {
      await apiRequest(`/api/admin/buses/${id}`, { method: 'DELETE', auth: true, timeout: 8000 });
      return { success: true };
    } catch (e) { return { success: false, error: e.message }; }
  };

  // ---- Admin: Route CRUD ----
  const createRoute = async ({ name, startPoint, endPoint, stops = [] }) => {
    if (!name) return { success: false, error: 'name required' };
    if (firebaseReady) {
      try {
        const id = name.toLowerCase().replace(/\s+/g, '-');
        await setDoc(doc(db, 'routes', id), { id, name, startPoint: startPoint || '', endPoint: endPoint || '', stops });
        return { success: true };
      } catch (e) { return { success: false, error: e.message }; }
    }
    try {
      const res = await apiRequest('/api/admin/routes', {
        method: 'POST', body: { name, startPoint, endPoint, stops }, auth: true, timeout: 8000,
      });
      return { success: true, route: res.route };
    } catch (e) { return { success: false, error: e.message }; }
  };

  const updateRoute = async (id, { name, startPoint, endPoint }) => {
    if (firebaseReady) {
      try {
        const ref = doc(db, 'routes', id);
        const updates = {};
        if (name != null) updates.name = name;
        if (startPoint != null) updates.startPoint = startPoint;
        if (endPoint != null) updates.endPoint = endPoint;
        await setDoc(ref, updates, { merge: true });
        return { success: true };
      } catch (e) { return { success: false, error: e.message }; }
    }
    try {
      const res = await apiRequest(`/api/admin/routes/${id}`, {
        method: 'PUT', body: { name, startPoint, endPoint }, auth: true, timeout: 8000,
      });
      return { success: true, route: res.route };
    } catch (e) { return { success: false, error: e.message }; }
  };

  const deleteRoute = async (id) => {
    if (firebaseReady) {
      try {
        await deleteDoc(doc(db, 'routes', id));
        return { success: true };
      } catch (e) { return { success: false, error: e.message }; }
    }
    try {
      await apiRequest(`/api/admin/routes/${id}`, { method: 'DELETE', auth: true, timeout: 8000 });
      return { success: true };
    } catch (e) { return { success: false, error: e.message }; }
  };

  // ---- Admin: Stop management ----
  const createStop = async ({ routeId, name, latitude, longitude, scheduledTime, order }) => {
    if (!routeId || !name) return { success: false, error: 'routeId and name required' };
    if (firebaseReady) {
      try {
        const routeRef = doc(db, 'routes', routeId);
        const routeSnap = await getDoc(routeRef);
        if (!routeSnap.exists()) return { success: false, error: 'Route not found' };
        const routeData = routeSnap.data();
        const stopId = name.toLowerCase().replace(/\s+/g, '-');
        const stops = [...(routeData.stops || []), { id: stopId, name, latitude: Number(latitude), longitude: Number(longitude), scheduledTime: scheduledTime || '', order: Number.isFinite(Number(order)) ? Number(order) : (routeData.stops || []).length }];
        stops.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        await setDoc(routeRef, { stops }, { merge: true });
        return { success: true };
      } catch (e) { return { success: false, error: e.message }; }
    }
    try {
      const res = await apiRequest('/api/admin/stops', {
        method: 'POST', body: { routeId, name, latitude, longitude, scheduledTime, order }, auth: true, timeout: 8000,
      });
      return { success: true, stop: res.stop };
    } catch (e) { return { success: false, error: e.message }; }
  };

  const updateStop = async (routeId, stopId, { name, latitude, longitude, scheduledTime, order }) => {
    if (firebaseReady) {
      try {
        const routeRef = doc(db, 'routes', routeId);
        const routeSnap = await getDoc(routeRef);
        if (!routeSnap.exists()) return { success: false, error: 'Route not found' };
        const routeData = routeSnap.data();
        const stops = (routeData.stops || []).map(s => {
          if (s.id === stopId) {
            return { ...s, ...(name != null ? { name } : {}), ...(latitude != null ? { latitude: Number(latitude) } : {}), ...(longitude != null ? { longitude: Number(longitude) } : {}), ...(scheduledTime != null ? { scheduledTime } : {}), ...(order != null ? { order: Number(order) } : {}) };
          }
          return s;
        });
        stops.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        await setDoc(routeRef, { stops }, { merge: true });
        return { success: true };
      } catch (e) { return { success: false, error: e.message }; }
    }
    try {
      await apiRequest(`/api/admin/stops/${stopId}`, {
        method: 'PUT', body: { routeId, name, latitude, longitude, scheduledTime, order }, auth: true, timeout: 8000,
      });
      return { success: true };
    } catch (e) { return { success: false, error: e.message }; }
  };

  const deleteStop = async (routeId, stopId) => {
    if (firebaseReady) {
      try {
        const routeRef = doc(db, 'routes', routeId);
        const routeSnap = await getDoc(routeRef);
        if (!routeSnap.exists()) return { success: false, error: 'Route not found' };
        const routeData = routeSnap.data();
        const stops = (routeData.stops || []).filter(s => s.id !== stopId);
        stops.forEach((s, i) => { s.order = i; });
        await setDoc(routeRef, { stops }, { merge: true });
        return { success: true };
      } catch (e) { return { success: false, error: e.message }; }
    }
    try {
      await apiRequest(`/api/admin/stops/${stopId}?routeId=${encodeURIComponent(routeId)}`, { method: 'DELETE', auth: true, timeout: 8000 });
      return { success: true };
    } catch (e) { return { success: false, error: e.message }; }
  };

  // ---- Admin: Announcements ----
  const createAnnouncement = async ({ message, title, type }) => {
    if (!message) return { success: false, error: 'message required' };
    if (firebaseReady) {
      try {
        const id = `notice_${Date.now()}`;
        await setDoc(doc(db, 'announcements', id), { id, message, title: title || 'Notice', type: type || 'info', createdAt: serverTimestamp() });
        return { success: true };
      } catch (e) { return { success: false, error: e.message }; }
    }
    try {
      const res = await apiRequest('/api/admin/announcements', {
        method: 'POST', body: { message, title, type }, auth: true, timeout: 8000,
      });
      return { success: true, announcement: res.announcement };
    } catch (e) { return { success: false, error: e.message }; }
  };

  const deleteAnnouncement = async (id) => {
    if (firebaseReady) {
      try {
        await deleteDoc(doc(db, 'announcements', id));
        return { success: true };
      } catch (e) { return { success: false, error: e.message }; }
    }
    try {
      await apiRequest(`/api/admin/announcements/${id}`, { method: 'DELETE', auth: true, timeout: 8000 });
      return { success: true };
    } catch (e) { return { success: false, error: e.message }; }
  };

  // ---- Push Notifications ----
  let notificationListener = null;
  let responseListener = null;

  const registerPushToken = async () => {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (finalStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') return { success: false, error: 'Notification permission not granted' };

      const tokenData = await Notifications.getExpoPushTokenAsync();
      const token = tokenData.data;

      // Store locally
      await AsyncStorage.setItem('push_token', token);
      setOnline(true);

      // Register with backend (REST mode)
      if (!firebaseReady) {
        try {
          await apiRequest('/api/admin/register-push-token', {
            method: 'POST', body: { token }, auth: true, timeout: 8000,
          });
        } catch (e) { /* backend may not have this endpoint yet, non-fatal */ }
      }

      return { success: true, token };
    } catch (e) {
      return { success: false, error: e.message };
    }
  };

  const setupNotificationHandlers = (navigation) => {
    notificationListener = Notifications.addNotificationReceivedListener(notification => {
      // Handle incoming notification while app is foregrounded
    });

    responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      const { data } = response.notification.request.content;
      if (data && data.screen) {
        navigation.navigate(data.screen, data.params || {});
      }
    });
  };

  const removeNotificationHandlers = () => {
    if (notificationListener) notificationListener.remove();
    if (responseListener) responseListener.remove();
  };

  const value = useMemo(
    () => ({
      ready,
      online,
      buses,
      routes,
      announcements,
      currentDriver,
      isAdmin,
      isDarkMode,
      notificationsEnabled,
      selectedLanguage,
      signInDriverWithPhone,
      signInAdmin,
      signOut,
      toggleDarkMode,
      toggleNotifications,
      changeLanguage,
      startTrip,
      stopTrip,
      sendLocation,
      createBus,
      updateBus,
      deleteBus,
      createRoute,
      updateRoute,
      deleteRoute,
      createStop,
      updateStop,
      deleteStop,
      createAnnouncement,
      deleteAnnouncement,
      registerPushToken,
      setupNotificationHandlers,
      removeNotificationHandlers,
    }),
    [
      ready,
      online,
      buses,
      routes,
      announcements,
      currentDriver,
      isAdmin,
      isDarkMode,
      notificationsEnabled,
      selectedLanguage,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
