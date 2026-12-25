# Web app

There is no separate React website source in this project. The web experience is Expo Web (`react-native-web`) generated from the same JSX source as the mobile app:

- Entry: `../index.jsx`
- App: `../App.jsx`
- Screens: `../src/screens/`
- Components: `../src/components/`

Build the browser bundle from the project root:

```bash
npx expo export --platform web --output-dir dist-web-jsx
```

The generated output is served as static files from `dist-web-jsx/`.
