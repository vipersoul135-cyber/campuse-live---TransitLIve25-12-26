const fs = require('fs');
const path = require('path');
const { v4: uuid } = require('uuid');

const DATA_DIR = path.join(__dirname, '../../data');
const DATA_FILE = path.join(DATA_DIR, 'db.json');

const nowIso = () => new Date().toISOString();

function buildSeedData() {
  const stopsR1 = [
    { id: 's1', name: 'Trichy Central', latitude: 10.7963, longitude: 78.6856, scheduledTime: '07:00 AM', order: 0 },
    { id: 's2', name: 'Srirangam', latitude: 10.8622, longitude: 78.6908, scheduledTime: '07:15 AM', order: 1 },
    { id: 's3', name: 'Samayapuram', latitude: 10.9416, longitude: 78.7289, scheduledTime: '07:30 AM', order: 2 },
    { id: 's4', name: 'Mannachanallur', latitude: 10.9067, longitude: 78.7011, scheduledTime: '07:45 AM', order: 3 },
    { id: 's5', name: 'College', latitude: 11.2335, longitude: 78.8778, scheduledTime: '08:15 AM', order: 4 },
  ];
  const stops2 = [
    { id: 's2_1', name: 'Thuraiyur Stand', latitude: 11.1417, longitude: 78.5972, scheduledTime: '07:10 AM', order: 0 },
    { id: 's2_2', name: 'Uppiliapuram', latitude: 11.2425, longitude: 78.5085, scheduledTime: '07:30 AM', order: 1 },
    { id: 's2_3', name: 'College', latitude: 11.2335, longitude: 78.8778, scheduledTime: '08:15 AM', order: 2 },
  ];
  const stops3 = [
    { id: 's3_1', name: 'Musiri Bus Stand', latitude: 10.9419, longitude: 78.4526, scheduledTime: '07:05 AM', order: 0 },
    { id: 's3_2', name: 'Thottiyam', latitude: 11.0012, longitude: 78.3304, scheduledTime: '07:25 AM', order: 1 },
    { id: 's3_3', name: 'College', latitude: 11.2335, longitude: 78.8778, scheduledTime: '08:15 AM', order: 2 },
  ];
  const stops4 = [
    { id: 's4_1', name: 'Perambalur New Stand', latitude: 11.2358, longitude: 78.8820, scheduledTime: '07:45 AM', order: 0 },
    { id: 's4_2', name: 'Four Roads', latitude: 11.2290, longitude: 78.8710, scheduledTime: '07:55 AM', order: 1 },
    { id: 's4_3', name: 'College', latitude: 11.2335, longitude: 78.8778, scheduledTime: '08:10 AM', order: 2 },
  ];
  const stops5 = [
    { id: 's5_1', name: 'Ariyalur Bus Stand', latitude: 11.1401, longitude: 79.0786, scheduledTime: '07:00 AM', order: 0 },
    { id: 's5_2', name: 'Kunnam', latitude: 11.2312, longitude: 79.0145, scheduledTime: '07:30 AM', order: 1 },
    { id: 's5_3', name: 'College', latitude: 11.2335, longitude: 78.8778, scheduledTime: '08:15 AM', order: 2 },
  ];
  const stops6 = [
    { id: 's6_1', name: 'Lalgudi Stand', latitude: 10.8690, longitude: 78.8155, scheduledTime: '07:15 AM', order: 0 },
    { id: 's6_2', name: 'Poovalur', latitude: 10.8920, longitude: 78.8350, scheduledTime: '07:30 AM', order: 1 },
    { id: 's6_3', name: 'College', latitude: 11.2335, longitude: 78.8778, scheduledTime: '08:15 AM', order: 2 },
  ];
  const stops7 = [
    { id: 's7_1', name: 'Jayankondam Stand', latitude: 11.2173, longitude: 79.3087, scheduledTime: '06:50 AM', order: 0 },
    { id: 's7_2', name: 'Meensurutti', latitude: 11.2110, longitude: 79.4120, scheduledTime: '07:15 AM', order: 1 },
    { id: 's7_3', name: 'College', latitude: 11.2335, longitude: 78.8778, scheduledTime: '08:15 AM', order: 2 },
  ];

  const routes = [
    { id: 'r1', name: 'Trichy Central → College', startPoint: 'Trichy Central', endPoint: 'College', stops: stopsR1 },
    { id: 'r2', name: 'Thuraiyur → College', startPoint: 'Thuraiyur Stand', endPoint: 'College', stops: stops2 },
    { id: 'r3', name: 'Musiri → College', startPoint: 'Musiri Bus Stand', endPoint: 'College', stops: stops3 },
    { id: 'r4', name: 'Perambalur Local → College', startPoint: 'Perambalur New Stand', endPoint: 'College', stops: stops4 },
    { id: 'r5', name: 'Ariyalur → College', startPoint: 'Ariyalur Bus Stand', endPoint: 'College', stops: stops5 },
    { id: 'r6', name: 'Lalgudi → College', startPoint: 'Lalgudi Stand', endPoint: 'College', stops: stops6 },
    { id: 'r7', name: 'Jayankondam → College', startPoint: 'Jayankondam Stand', endPoint: 'College', stops: stops7 },
  ];

  const now = nowIso();
  const buses = [
    { id: 'b1', name: 'BUS 1', number: 'TN 48 AM 1001', routeId: 'r1', routeName: 'Trichy Central → College', status: 'live', currentLocation: { busId:'b1', latitude: 10.7963, longitude: 78.6856, speed: 42.0, timestamp: now, heading: 0 }, nextStopName: 'Srirangam', etaMinutes: 6, lastUpdated: now },
    { id: 'b2', name: 'BUS 2', number: 'TN 48 AM 1002', routeId: 'r1', routeName: 'Trichy Chatram → College', status: 'live', currentLocation: { busId:'b2', latitude: 10.8622, longitude: 78.6908, speed: 38.0, timestamp: now, heading: 0 }, nextStopName: 'Samayapuram', etaMinutes: 12, lastUpdated: now },
    { id: 'b3', name: 'BUS 3', number: 'TN 48 AM 1003', routeId: 'r1', routeName: 'Srirangam → College', status: 'at_stop', currentLocation: { busId:'b3', latitude: 10.8622, longitude: 78.6908, speed: 0.0, timestamp: now, heading: 0 }, nextStopName: 'Srirangam', etaMinutes: 0, lastUpdated: now },
    { id: 'b4', name: 'BUS 4', number: 'TN 48 AM 1004', routeId: 'r2', routeName: 'Thuraiyur → College', status: 'live', currentLocation: { busId:'b4', latitude: 11.1417, longitude: 78.5972, speed: 35.0, timestamp: now, heading: 0 }, nextStopName: 'Uppiliapuram', etaMinutes: 15, lastUpdated: now },
    { id: 'b5', name: 'BUS 5', number: 'TN 48 AM 1005', routeId: 'r3', routeName: 'Musiri → College', status: 'live', currentLocation: { busId:'b5', latitude: 10.9419, longitude: 78.4526, speed: 40.0, timestamp: now, heading: 0 }, nextStopName: 'Thottiyam', etaMinutes: 18, lastUpdated: now },
    { id: 'b6', name: 'BUS 6', number: 'TN 48 AM 1006', routeId: 'r4', routeName: 'Perambalur Local → College', status: 'at_stop', currentLocation: { busId:'b6', latitude: 11.2358, longitude: 78.8820, speed: 0.0, timestamp: now, heading: 0 }, nextStopName: 'Four Roads', etaMinutes: 5, lastUpdated: now },
    { id: 'b7', name: 'BUS 7', number: 'TN 48 AM 1007', routeId: 'r5', routeName: 'Ariyalur → College', status: 'live', currentLocation: { busId:'b7', latitude: 11.1401, longitude: 79.0786, speed: 45.0, timestamp: now, heading: 0 }, nextStopName: 'Kunnam', etaMinutes: 20, lastUpdated: now },
    { id: 'b8', name: 'BUS 8', number: 'TN 48 AM 1008', routeId: 'r6', routeName: 'Lalgudi → College', status: 'not_started', currentLocation: { busId:'b8', latitude: 10.8690, longitude: 78.8155, speed: 0.0, timestamp: now, heading: 0 }, nextStopName: 'Poovalur', etaMinutes: 0, lastUpdated: now },
    { id: 'b9', name: 'BUS 9', number: 'TN 48 AM 1009', routeId: 'r7', routeName: 'Jayankondam → College', status: 'live', currentLocation: { busId:'b9', latitude: 11.2173, longitude: 79.3087, speed: 48.0, timestamp: now, heading: 0 }, nextStopName: 'Meensurutti', etaMinutes: 25, lastUpdated: now },
    { id: 'b10', name: 'BUS 10', number: 'TN 48 AM 1010', routeId: 'r2', routeName: 'Uppiliapuram → College', status: 'not_started', currentLocation: { busId:'b10', latitude: 11.2425, longitude: 78.5085, speed: 0.0, timestamp: now, heading: 0 }, nextStopName: 'College', etaMinutes: 0, lastUpdated: now },
    { id: 'b11', name: 'BUS 11', number: 'TN 48 AM 1011', routeId: 'r1', routeName: 'Samayapuram → College', status: 'delayed', currentLocation: { busId:'b11', latitude: 10.9416, longitude: 78.7289, speed: 12.0, timestamp: now, heading: 0 }, nextStopName: 'College', etaMinutes: 22, lastUpdated: now },
    { id: 'b12', name: 'BUS 12', number: 'TN 48 AM 1012', routeId: 'r1', routeName: 'Trichy Express → College', status: 'live', currentLocation: { busId:'b12', latitude: 10.9067, longitude: 78.7011, speed: 50.0, timestamp: now, heading: 0 }, nextStopName: 'College', etaMinutes: 10, lastUpdated: now },
  ];

  buses.forEach((bus) => {
    bus.status = 'not_started';
    bus.currentLocation = null;
    bus.nextStopName = null;
    bus.etaMinutes = null;
    bus.lastUpdated = null;
  });

  const announcements = [
    { id: uuid(), title: 'Notice', message: '📢 College Day celebration transport routes updated for tomorrow evening.', type: 'info', createdAt: now },
    { id: uuid(), title: 'Notice', message: '⚠️ BUS 15 delayed by 15 mins near Samayapuram toll due to road work.', type: 'warning', createdAt: now },
    { id: uuid(), title: 'Notice', message: '✅ Semester exam special buses will run at 04:30 PM on all routes.', type: 'info', createdAt: now },
  ];

  return { users: [], buses, routes, announcements };
}

const db = { users: [], buses: [], routes: [], announcements: [] };

function load() {
  if (!fs.existsSync(DATA_FILE)) return false;
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  const data = JSON.parse(raw);
  db.users = data.users || [];
  db.buses = data.buses || [];
  db.routes = data.routes || [];
  db.announcements = data.announcements || [];
  return true;
}

function save() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}

async function seedIfNeeded() {
  const loaded = load();
  if (!loaded) {
    const seed = buildSeedData();
    db.users = seed.users; // starts empty: no default/admin accounts auto-created
    db.buses = seed.buses;
    db.routes = seed.routes;
    db.announcements = seed.announcements;
    save();
  }
}

module.exports = { db, seedIfNeeded, save, nowIso, DATA_FILE };
