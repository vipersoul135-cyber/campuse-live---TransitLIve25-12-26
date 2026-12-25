const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuid } = require('uuid');
const { db, seedIfNeeded, save, nowIso } = require('./db/store');

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required. Set it in .env or your hosting environment.');
}

app.use(cors());
app.use(express.json());

function signToken(user) {
  return jwt.sign({ uid: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
}

function auth(required = true) {
  return (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
      if (!required) return next();
      return res.status(401).json({ error: 'Missing token' });
    }
    try {
      req.user = jwt.verify(token, JWT_SECRET);
      next();
    } catch (e) {
      return res.status(401).json({ error: 'Invalid token' });
    }
  };
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (v) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function computeEta(bus, route) {
  if (!bus.currentLocation || !route || !route.stops || route.stops.length === 0) {
    return { nextStopName: bus.nextStopName || 'College', etaMinutes: bus.etaMinutes ?? 0, status: bus.status || 'not_started' };
  }
  const { latitude: lat, longitude: lng, speed } = bus.currentLocation;
  const stops = route.stops.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  let minDist = Infinity;
  let closestIdx = 0;
  stops.forEach((s, i) => {
    const d = haversineKm(lat, lng, s.latitude, s.longitude);
    if (d < minDist) { minDist = d; closestIdx = i; }
  });
  let nextIdx = stops.findIndex(s => s.name === bus.nextStopName);
  if (nextIdx >= 0) {
    const currentStopDistance = haversineKm(lat, lng, stops[nextIdx].latitude, stops[nextIdx].longitude);
    if (currentStopDistance < 0.25) {
      return { nextStopName: stops[nextIdx].name, etaMinutes: 0, status: 'at_stop' };
    }
    if (bus.status === 'at_stop') nextIdx = Math.min(nextIdx + 1, stops.length - 1);
  } else {
    if (minDist < 0.25) return { nextStopName: stops[closestIdx].name, etaMinutes: 0, status: 'at_stop' };
    nextIdx = closestIdx;
  }
  const nextStop = stops[nextIdx];
  const distToNext = haversineKm(lat, lng, nextStop.latitude, nextStop.longitude);
  if (distToNext < 0.25) return { nextStopName: nextStop.name, etaMinutes: 0, status: 'at_stop' };
  const spd = speed > 5 ? speed : 30;
  const eta = Math.max(1, Math.round((distToNext / spd) * 60 * 1.2) + 1);
  return { nextStopName: nextStop.name, etaMinutes: eta, status: 'live' };
}

function publicBus(bus) {
  const active = ['live', 'at_stop', 'delayed'].includes(bus.status);
  const lastUpdated = new Date(bus.lastUpdated).getTime();
  if (active && (!Number.isFinite(lastUpdated) || Date.now() - lastUpdated > 120000)) {
    return { ...bus, status: 'not_started' };
  }
  return bus;
}

// Health
app.get('/api/health', (req, res) => res.json({ ok: true, time: nowIso() }));

// Auth
app.post('/api/auth/driver/login', async (req, res) => {
  const { busId, phone } = req.body || {};
  const cleanPhone = String(phone || '').trim();
  if (!busId) return res.status(400).json({ error: 'Please select your bus number.' });
  if (!cleanPhone || cleanPhone.length < 7) return res.status(400).json({ error: 'Please enter a valid mobile number.' });
  const bus = db.buses.find(b => b.id === busId);
  if (!bus) return res.status(400).json({ error: 'Invalid bus.' });
  let user = db.users.find(x => x.role === 'driver' && x.phone === cleanPhone);
  if (user && user.assignedBusId && user.assignedBusId !== busId) {
    return res.status(403).json({ error: 'This mobile number is assigned to another bus.' });
  }
  if (!user) {
    user = {
      id: uuid(),
      role: 'driver',
      name: `Driver (${cleanPhone})`,
      phone: cleanPhone,
      assignedBusId: busId,
    };
    db.users.push(user);
    save();
  }
  return res.json({ token: signToken(user), user: { id: user.id, role: user.role, name: user.name, phone: user.phone, assignedBusId: user.assignedBusId } });
});

app.post('/api/auth/admin/login', async (req, res) => {
  const { username, password } = req.body || {};
  const u = String(username || '').trim().toLowerCase();
  const p = String(password || '').trim();
  if (!u || !p) return res.status(400).json({ error: 'Enter admin username and password.' });

  const user = db.users.find(x => x.role === 'admin' && x.username === u);
  if (!user || !user.passwordHash) {
    return res.status(401).json({ error: 'Invalid admin credentials.' });
  }

  const valid = await bcrypt.compare(p, user.passwordHash);
  if (!valid) return res.status(401).json({ error: 'Invalid admin credentials.' });

  return res.json({ token: signToken(user), user: { id: user.id, role: user.role, name: user.name } });
});

app.get('/api/auth/me', auth(true), (req, res) => {
  const user = db.users.find(u => u.id === req.user.uid);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { passwordHash, ...safe } = user;
  res.json({ user: safe });
});

// Public data
app.get('/api/buses', (req, res) => {
  res.json({ buses: db.buses.map(publicBus) });
});

app.get('/api/buses/:id', (req, res) => {
  const bus = db.buses.find(b => b.id === req.params.id);
  if (!bus) return res.status(404).json({ error: 'Bus not found' });
  res.json({ bus });
});

app.get('/api/routes', (req, res) => {
  res.json({ routes: db.routes });
});

app.get('/api/routes/:id', (req, res) => {
  const route = db.routes.find(r => r.id === req.params.id);
  if (!route) return res.status(404).json({ error: 'Route not found' });
  res.json({ route });
});

app.get('/api/announcements', (req, res) => {
  res.json({ announcements: db.announcements });
});

// Driver location updates
app.post('/api/driver/location', auth(true), requireRole('driver', 'admin'), (req, res) => {
  const { busId, latitude, longitude, speed = 0, heading = 0 } = req.body || {};
  const bus = db.buses.find(b => b.id === busId);
  if (!bus) return res.status(404).json({ error: 'Bus not found' });
  if (req.user.role === 'driver') {
    const driver = db.users.find(u => u.id === req.user.uid);
    if (!driver || driver.assignedBusId !== busId) return res.status(403).json({ error: 'Not assigned to this bus' });
  }
  const lat = Number(latitude); const lng = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return res.status(400).json({ error: 'Invalid coordinates' });

  bus.driverName = req.user.name || 'Driver';
  bus.currentLocation = { busId, latitude: lat, longitude: lng, speed: Number(speed) || 0, heading: Number(heading) || 0, timestamp: nowIso() };
  bus.lastUpdated = nowIso();
  const route = db.routes.find(r => r.id === bus.routeId);
  const computed = computeEta(bus, route);
  bus.nextStopName = computed.nextStopName;
  bus.etaMinutes = computed.etaMinutes;
  bus.status = computed.status;
  save();
  res.json({ ok: true, bus });
});

app.post('/api/driver/trip/start', auth(true), requireRole('driver', 'admin'), (req, res) => {
  const { busId } = req.body || {};
  const bus = db.buses.find(b => b.id === busId);
  if (!bus) return res.status(404).json({ error: 'Bus not found' });
  if (req.user.role === 'driver' && db.users.find(u => u.id === req.user.uid)?.assignedBusId !== busId) return res.status(403).json({ error: 'Not assigned to this bus' });
  const route = db.routes.find(r => r.id === bus.routeId);
  bus.driverName = req.user.name || 'Driver';
  bus.status = 'live';
  bus.nextStopName = route?.stops?.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0))[0]?.name || bus.nextStopName;
  bus.etaMinutes = 0;
  bus.lastUpdated = nowIso();
  save();
  res.json({ ok: true, bus });
});

app.post('/api/driver/trip/stop', auth(true), requireRole('driver', 'admin'), (req, res) => {
  const { busId } = req.body || {};
  const bus = db.buses.find(b => b.id === busId);
  if (!bus) return res.status(404).json({ error: 'Bus not found' });
  if (req.user.role === 'driver' && db.users.find(u => u.id === req.user.uid)?.assignedBusId !== busId) return res.status(403).json({ error: 'Not assigned to this bus' });
  bus.status = 'offline';
  bus.lastUpdated = nowIso();
  save();
  res.json({ ok: true, bus });
});

// Admin
app.post('/api/admin/buses', auth(true), requireRole('admin'), (req, res) => {
  const { name, number, routeId, routeName } = req.body || {};
  if (!name || !number || !routeId) return res.status(400).json({ error: 'name, number, routeId required' });
  const route = db.routes.find(r => r.id === routeId);
  const bus = { id: uuid(), name, number, routeId, routeName: routeName || route?.name || '', status: 'not_started', nextStopName: route?.stops?.[0]?.name || 'College', etaMinutes: null, currentLocation: null, lastUpdated: null };
  db.buses.push(bus); save();
  res.status(201).json({ bus });
});

app.put('/api/admin/buses/:id', auth(true), requireRole('admin'), (req, res) => {
  const bus = db.buses.find(b => b.id === req.params.id);
  if (!bus) return res.status(404).json({ error: 'Bus not found' });
  const { name, number, routeId, status } = req.body || {};
  if (name) bus.name = name;
  if (number) bus.number = number;
  if (routeId) { bus.routeId = routeId; const r = db.routes.find(x => x.id === routeId); if (r) bus.routeName = r.name; }
  if (status) bus.status = status;
  save();
  res.json({ bus });
});

app.post('/api/admin/routes', auth(true), requireRole('admin'), (req, res) => {
  const { name, startPoint, endPoint, stops = [] } = req.body || {};
  if (!name) return res.status(400).json({ error: 'name required' });
  const route = { id: uuid(), name, startPoint: startPoint || '', endPoint: endPoint || '', stops };
  db.routes.push(route); save();
  res.status(201).json({ route });
});

app.post('/api/admin/announcements', auth(true), requireRole('admin'), (req, res) => {
  const { message, title, type } = req.body || {};
  if (!message) return res.status(400).json({ error: 'message required' });
  const ann = { id: uuid(), title: title || 'Notice', message, type: type || 'info', createdAt: nowIso() };
  db.announcements.unshift(ann); save();
  res.status(201).json({ announcement: ann });
});

app.delete('/api/admin/announcements/:id', auth(true), requireRole('admin'), (req, res) => {
  const idx = db.announcements.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.announcements.splice(idx, 1); save();
  res.json({ ok: true });
});

app.post('/api/admin/stops', auth(true), requireRole('admin'), (req, res) => {
  const { routeId, name, latitude, longitude, scheduledTime, order } = req.body || {};
  const route = db.routes.find(r => r.id === routeId);
  if (!route) return res.status(404).json({ error: 'Route not found' });
  const stop = { id: uuid(), name, latitude: Number(latitude), longitude: Number(longitude), scheduledTime: scheduledTime || '', order: Number.isFinite(Number(order)) ? Number(order) : route.stops.length };
  route.stops.push(stop);
  route.stops.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  save();
  res.status(201).json({ stop, route });
});

app.put('/api/admin/stops/:stopId', auth(true), requireRole('admin'), (req, res) => {
  const { routeId } = req.body || {};
  const route = db.routes.find(r => r.id === routeId);
  if (!route) return res.status(404).json({ error: 'Route not found' });
  const stop = route.stops.find(s => s.id === req.params.stopId);
  if (!stop) return res.status(404).json({ error: 'Stop not found' });
  const { name, latitude, longitude, scheduledTime, order } = req.body || {};
  if (name != null) stop.name = name;
  if (latitude != null) stop.latitude = Number(latitude);
  if (longitude != null) stop.longitude = Number(longitude);
  if (scheduledTime != null) stop.scheduledTime = scheduledTime;
  if (order != null) stop.order = Number(order);
  route.stops.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  save();
  res.json({ stop });
});

app.delete('/api/admin/stops/:stopId', auth(true), requireRole('admin'), (req, res) => {
  const { routeId } = req.query;
  const route = db.routes.find(r => r.id === routeId);
  if (!route) return res.status(404).json({ error: 'Route not found' });
  const idx = route.stops.findIndex(s => s.id === req.params.stopId);
  if (idx === -1) return res.status(404).json({ error: 'Stop not found' });
  route.stops.splice(idx, 1);
  route.stops.forEach((s, i) => { s.order = i; });
  save();
  res.json({ ok: true });
});

// Delete bus
app.delete('/api/admin/buses/:id', auth(true), requireRole('admin'), (req, res) => {
  const idx = db.buses.findIndex(b => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Bus not found' });
  // Prevent deleting a bus that is currently live
  const bus = db.buses[idx];
  if (['live', 'at_stop', 'delayed'].includes(bus.status)) {
    return res.status(400).json({ error: 'Cannot delete a bus that is currently on a trip.' });
  }
  db.buses.splice(idx, 1);
  save();
  res.json({ ok: true });
});

// Update route
app.put('/api/admin/routes/:id', auth(true), requireRole('admin'), (req, res) => {
  const route = db.routes.find(r => r.id === req.params.id);
  if (!route) return res.status(404).json({ error: 'Route not found' });
  const { name, startPoint, endPoint } = req.body || {};
  if (name != null) route.name = name;
  if (startPoint != null) route.startPoint = startPoint;
  if (endPoint != null) route.endPoint = endPoint;
  save();
  res.json({ route });
});

// Delete route
app.delete('/api/admin/routes/:id', auth(true), requireRole('admin'), (req, res) => {
  const idx = db.routes.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Route not found' });
  const route = db.routes[idx];
  // Prevent deleting a route that is assigned to any bus
  const assigned = db.buses.find(b => b.routeId === route.id);
  if (assigned) {
    return res.status(400).json({ error: 'Cannot delete a route assigned to a bus.' });
  }
  db.routes.splice(idx, 1);
  save();
  res.json({ ok: true });
});

// Register device push token (for push notifications)
app.post('/api/admin/register-push-token', auth(true), requireRole('admin', 'driver'), (req, res) => {
  const { token } = req.body || {};
  if (!token) return res.status(400).json({ error: 'Push token required' });
  // Store token in memory/db for future use. In production, persist to a users collection.
  req.user.pushToken = token;
  res.json({ ok: true });
});

async function start() {
  await seedIfNeeded();
  app.listen(PORT, () => {
    console.log('[campus-bus-live-backend] listening on http://localhost:' + PORT);
  });
}

start().catch((e) => { console.error(e); process.exit(1); });

