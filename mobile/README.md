# Mobile app

The Expo mobile application source remains at the project root to avoid duplicating the app and breaking working references:

- Entry: `../index.jsx`
- App/navigation: `../App.jsx`
- Screens: `../src/screens/`
- Reusable components: `../src/components/`
- Context/services/data: `../src/context/`, `../src/services/`, `../src/data/`

Run in Expo Go or on Android/iOS:

```bash
npm run android
npm run ios
# or scan the QR code from `npm start` with Expo Go
```
