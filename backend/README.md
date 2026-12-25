# Campus Bus Live Backend (Node.js + Express)

Simple backend for the Campus Bus Live React Native app.

## Features
- JWT auth for Student / Driver / Admin (same demo credentials as app)
- Buses, routes/stops, announcements APIs
- Driver live location update endpoint (auto-computes next stop + ETA)
- Student selected bus/stop save endpoints
- JSON file persistence (ackend/data/db.json) seeded with the same demo data

## Run
`ash
cd backend
npm install
npm run dev
`
Server: http://localhost:4000

## Demo credentials
- Student: student / 1234
- Admin: dmin / dmin1234
- Driver: select busId + phone number (min 7 digits)

## Main endpoints
- GET /api/health
- POST /api/auth/student/login { username, password }
- POST /api/auth/driver/login { busId, phone }
- POST /api/auth/admin/login { username, password }
- GET /api/auth/me (Bearer token)
- GET /api/buses / GET /api/buses/:id
- GET /api/routes / GET /api/routes/:id
- GET /api/announcements
- POST /api/student/select-bus (student token) { busId }
- POST /api/student/select-stop (student token) { stopId }
- POST /api/driver/trip/start (driver/admin) { busId }
- POST /api/driver/location (driver/admin) { busId, latitude, longitude, speed, heading }
- POST /api/driver/trip/stop (driver/admin) { busId }
- Admin: POST/PUT /api/admin/buses, POST /api/admin/routes, POST/PUT/DELETE /api/admin/stops/:stopId, POST/DELETE /api/admin/announcements/:id

## Notes
- This is a starter backend (JSON storage). For production, move to Firebase/Supabase/Postgres and add proper validation/rate limits.
