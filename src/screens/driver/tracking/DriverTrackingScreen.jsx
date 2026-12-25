import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Platform } from 'react-native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../../context/AppContext.jsx';
import { AppConstants } from '../../../core/constants/appConstants';
import { AppTheme } from '../../../core/theme/appTheme';
import { computeLiveState, distanceKm } from '../../../core/trip';
import NativeBusMap from '../../map/NativeBusMap';

export default function DriverTrackingScreen({ route, navigation }) {
  const { busId } = route.params || {};
  const { buses, routes, isDarkMode, online, startTrip, stopTrip, sendLocation } = useApp();
  const isDark = isDarkMode;
  const bus = buses.find((b) => b.id === busId);
  const routeInfo = routes.find((item) => item.id === bus?.routeId);
  const routeStops = useMemo(
    () => (routeInfo?.stops || []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [routeInfo?.stops]
  );
  const [tracking, setTracking] = useState(false);
  const [permission, setPermission] = useState(null);
  const [lastSync, setLastSync] = useState(null);
  const [currentCoords, setCurrentCoords] = useState(null);
  const [selectedStop, setSelectedStop] = useState(null);
  const watchRef = useRef(null);
  const busRef = useRef(busId);
  const sendRef = useRef(sendLocation);
  busRef.current = busId;
  sendRef.current = sendLocation;

  const text = isDark ? '#fff' : '#2C3E50';
  const cardBg = isDark ? '#1B1D2A' : '#fff';
  const muted = isDark ? '#A0A7B4' : '#74808B';
  const busCoords = bus?.currentLocation;
  const coords = currentCoords || (
    Number.isFinite(busCoords?.latitude) && Number.isFinite(busCoords?.longitude)
      ? { latitude: busCoords.latitude, longitude: busCoords.longitude }
      : null
  );
  const tripActive = tracking || ['live', 'at_stop', 'delayed'].includes(bus?.status);
  const liveState = tripActive && coords && routeStops.length
    ? computeLiveState(bus, routeInfo, coords.latitude, coords.longitude, currentCoords?.speed ?? busCoords?.speed ?? 0)
    : null;
  const nextStopName = liveState?.nextStopName || bus?.nextStopName || routeStops[0]?.name || '';
  const nextStop = routeStops.find((stop) => stop.name === nextStopName);
  const remainingKm = coords && nextStop
    ? distanceKm(coords.latitude, coords.longitude, nextStop.latitude, nextStop.longitude)
    : null;
  const busForMap = bus ? {
    ...bus,
    status: tripActive ? (liveState?.status || bus.status) : bus.status,
    nextStopName,
    currentLocation: coords,
  } : null;

  useEffect(() => {
    return () => {
      if (watchRef.current) {
        watchRef.current.remove();
        watchRef.current = null;
      }
    };
  }, []);

  const toggleTracking = async () => {
    if (tracking) {
      if (watchRef.current) {
        watchRef.current.remove();
        watchRef.current = null;
      }
      await stopTrip(busRef.current);
      setTracking(false);
      return;
    }

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setPermission(status);
      if (status !== 'granted') return;

      const initial = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const initialCoords = {
        latitude: initial.coords.latitude,
        longitude: initial.coords.longitude,
        speed: initial.coords.speed || 0,
        heading: initial.coords.heading || 0,
      };
      setCurrentCoords(initialCoords);
      const started = await startTrip(busRef.current);
      if (!started) {
        Alert.alert('Trip could not start', 'Check that your driver account is assigned to this bus.');
        return;
      }
      const sent = await sendRef.current(
        busRef.current,
        initial.coords.latitude,
        initial.coords.longitude,
        initial.coords.speed || 0,
        initial.coords.heading || 0
      );
      if (!sent) {
        await stopTrip(busRef.current);
        Alert.alert('Location update failed', 'Check your network and driver bus assignment, then try again.');
        return;
      }
      setLastSync(new Date());

      const subscription = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: 5000, distanceInterval: 5 },
        async (location) => {
          const { latitude, longitude, speed, heading } = location.coords;
          setCurrentCoords({ latitude, longitude, speed: speed || 0, heading: heading || 0 });
          const updated = await sendRef.current(busRef.current, latitude, longitude, speed || 0, heading || 0);
          if (!updated) {
            watchRef.current?.remove();
            watchRef.current = null;
            setTracking(false);
            Alert.alert('Location update failed', 'Your bus location could not be saved. Check your driver account assignment.');
            return;
          }
          setLastSync(new Date());
        }
      );
      watchRef.current = subscription;
      setTracking(true);
    } catch (e) {
      setPermission('error');
      Alert.alert('Location unavailable', 'Your GPS location could not be read. Check location settings and try again.');
    }
  };

  const formatDistance = (kilometers) => (
    kilometers < 1
      ? `${Math.round(kilometers * 1000)} m`
      : `${kilometers.toFixed(1)} km`
  );

  const statusLabel = tracking
    ? online
      ? '● LIVE BROADCASTING'
      : '● BROADCASTING (OFFLINE MODE)'
    : '● TRACKING STOPPED';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? '#0F111E' : '#F7F9FC' }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 4, marginRight: 8 }}>
          <Ionicons name="chevron-back" size={24} color={text} />
        </TouchableOpacity>
        <Text style={{ fontSize: 18, fontWeight: '700', color: text }}>GPS Tracking</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.mapFrame}>
          {Platform.OS === 'web' ? (
            <View style={[styles.webMap, { backgroundColor: isDark ? '#14182A' : '#EAF0FF' }]}>
              <Ionicons name="map" size={36} color="#6A11CB" />
              <Text style={{ color: text, fontWeight: '700', marginTop: 8 }}>
                {routeStops.length} stops on {routeInfo?.name || bus?.routeName || 'the assigned route'}
              </Text>
              {coords ? (
                <Text style={{ color: muted, fontSize: 12, marginTop: 5 }}>
                  GPS: {coords.latitude.toFixed(5)}, {coords.longitude.toFixed(5)}
                </Text>
              ) : null}
            </View>
          ) : (
            <NativeBusMap
              bus={busForMap}
              routeStops={routeStops}
              coords={coords || routeStops[0] || AppConstants.collegeLocation}
              onStopPress={setSelectedStop}
            />
          )}
          <View style={styles.mapLegend}>
            <Legend color="#27AE60" label="Completed" />
            <Legend color="#E67E22" label="Next stop" />
            <Legend color="#6A11CB" label="Upcoming" />
          </View>
          <View style={styles.stopCount}>
            <Text style={styles.stopCountText}>{routeStops.length} STOPS</Text>
          </View>
        </View>

        {selectedStop ? (
          <View style={[styles.selectedStop, { backgroundColor: cardBg }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: text, fontWeight: '800' }}>{selectedStop.name}</Text>
              <Text style={{ color: muted, fontSize: 12, marginTop: 3 }}>
                {selectedStop.scheduledTime || 'Schedule unavailable'} · {selectedStop.latitude.toFixed(5)}, {selectedStop.longitude.toFixed(5)}
              </Text>
            </View>
            <TouchableOpacity onPress={() => setSelectedStop(null)} accessibilityLabel="Close stop details">
              <Ionicons name="close-circle" size={22} color={muted} />
            </TouchableOpacity>
          </View>
        ) : null}

        <View style={[styles.nextStopCard, { backgroundColor: cardBg }]}>
          <View style={styles.nextStopIcon}>
            <Ionicons name="location" size={20} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: muted }]}>NEXT BUS STOP</Text>
            <Text style={[styles.nextStopName, { color: text }]}>{nextStopName || 'Route has no stops'}</Text>
          </View>
          <View style={styles.distanceBox}>
            <Text style={styles.distanceValue}>{remainingKm == null ? '--' : formatDistance(remainingKm)}</Text>
            <Text style={styles.distanceLabel}>remaining</Text>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
          <View style={{ alignItems: 'center', paddingVertical: 12 }}>
            <Text style={{ fontSize: 20, fontWeight: '800', color: text, marginTop: 16 }}>{bus?.name || 'Bus'}</Text>
            <Text style={{ color: '#888', marginTop: 4 }}>{routeInfo?.name || bus?.routeName || ''}</Text>
            <Text style={{ marginTop: 14, color: tracking ? AppTheme.liveColor : '#E67E22', fontWeight: '700' }}>
              {statusLabel}
            </Text>
            {lastSync ? (
              <Text style={{ color: '#888', fontSize: 11, marginTop: 6 }}>
                Last sent: {lastSync.toLocaleTimeString()}
              </Text>
            ) : null}
          </View>
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: tracking ? '#E74C3C' : '#2ECC71' }]}
            onPress={toggleTracking}
          >
            <Ionicons name={tracking ? 'stop-circle' : 'play-circle'} size={20} color="#fff" />
            <Text style={styles.btnText}>{tracking ? 'STOP TRACKING' : 'START TRACKING'}</Text>
          </TouchableOpacity>
          <Text style={{ color: '#888', fontSize: 11, textAlign: 'center', marginTop: 14, lineHeight: 16 }}>
            {permission && permission !== 'granted'
              ? 'Location permission is required to broadcast this bus position.'
              : 'Your GPS position updates on the map and is sent to the server every 5 seconds while tracking is active.'}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Legend({ color, label }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 10, paddingBottom: 10 },
  content: { padding: 16, paddingTop: 4, paddingBottom: 28 },
  mapFrame: { height: 320, borderRadius: 16, overflow: 'hidden', backgroundColor: '#EAF0FF', marginBottom: 12 },
  webMap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  mapLegend: { position: 'absolute', bottom: 10, left: 10, flexDirection: 'row', gap: 10, backgroundColor: '#fff', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12, elevation: 3 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { color: '#263238', fontSize: 9, fontWeight: '700' },
  stopCount: { position: 'absolute', top: 10, right: 10, backgroundColor: '#fff', paddingHorizontal: 9, paddingVertical: 6, borderRadius: 12, elevation: 3 },
  stopCountText: { color: '#263238', fontSize: 9, fontWeight: '800' },
  selectedStop: { borderRadius: 12, padding: 12, marginBottom: 12, flexDirection: 'row', alignItems: 'center', elevation: 2 },
  nextStopCard: { borderRadius: 14, padding: 14, marginBottom: 12, flexDirection: 'row', alignItems: 'center', elevation: 2 },
  nextStopIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: '#E67E22', marginRight: 12 },
  label: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  nextStopName: { fontSize: 16, fontWeight: '800', marginTop: 3 },
  distanceBox: { alignItems: 'flex-end', marginLeft: 8 },
  distanceValue: { color: '#E67E22', fontSize: 16, fontWeight: '800' },
  distanceLabel: { color: '#888', fontSize: 9, marginTop: 2 },
  card: { borderRadius: 16, padding: 16, borderWidth: 1 },
  btn: { paddingVertical: 14, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 14 },
});
