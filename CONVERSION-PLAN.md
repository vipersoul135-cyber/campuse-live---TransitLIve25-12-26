# JavaScript → React JSX Conversion Plan

## 1. Analysis result

- There is **one active UI codebase**: a React Native Expo app that renders on Android, iOS, and web via Expo/Metro and `react-native-web`.
- There is **no separate React website source tree**. `dist-web/` is generated Expo web output and is stale. The root `firebase.js` is unused legacy web-SDK code.
- `backend/` is already separate and must remain Node.js/Express JavaScript.
- Firebase Auth, Cloud Firestore, the legacy Realtime Database path, and the Express REST fallback are the real integrations. No PostgreSQL code exists.
- All active UI files were React functional components written in `.js` files and already using JSX syntax.

## 2. Conversion approach

1. Keep original `.js` sources until the JSX app is verified.
2. Copy every UI-related `.js` file to a matching `.jsx` file.
3. Preserve every component body byte-for-byte; change only local import specifiers to point to `.jsx`.
4. Keep platform-specific map imports extensionless (`NativeBusMap`) so Metro can still choose `.native.jsx` or `.web.jsx`.
5. Point the Expo entry (`package.json` `main` and `index.jsx`) at the JSX app.
6. Leave backend, Firebase config, data, constants, theme data, and utility JavaScript as `.js`.

## 3. Folder adaptation

Rather than moving working files and risking broken references:

- Root + `src/` remain the Expo mobile/web application source.
- `src/components/` and `src/screens/` already provide reusable components/pages.
- `src/core/` remains the services layer; `src/services/index.js` is a re-export barrel.
- `src/core/theme/` remains the style/theme source; `src/styles/index.js` is a re-export barrel.
- `src/assets/` documents the source-asset location. No existing images/logos/fonts were found in active source.
- `backend/` remains the separate Express backend.
- `website/` is not created as a second app because no separate website source exists; Expo web is generated from the same JSX source.

## 4. Backup and verification

- Originals are preserved in `originals-backup/2026-12-20/`.
- `scripts/verify-conversion.js` proves each `.jsx` body matches its original `.js` body and verifies local import targets.
- `scripts/verify-imports.js` checks all first-party relative imports.
- Expo web export is used as a browser-testable build because no Expo Go/Android device is attached to this environment.

## 5. Testing checklist

- Parse all JSX files with Babel.
- Verify no missing relative imports.
- Export Expo web bundle to `dist-web-jsx`.
- Open the exported web app in a browser and check Home, search, Bus Details, back navigation, login tabs, validation, and Firebase login error handling.
- Verify backend JavaScript syntax and health endpoint.
- Native/Expo Go and Android-device testing must be performed on a device; no device is available in this environment.
