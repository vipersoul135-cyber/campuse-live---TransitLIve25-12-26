import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from './src/context/AppContext';
import { AppTheme } from './src/core/theme/appTheme';

import SplashScreen from './src/screens/splash/SplashScreen';
import LoginScreen from './src/screens/auth/LoginScreen';
import HomeScreen from './src/screens/home/HomeScreen';
import BusDetailsScreen from './src/screens/busDetails/BusDetailsScreen';
import MapScreen from './src/screens/map/MapScreen';
import DriverDashboardScreen from './src/screens/driver/dashboard/DriverDashboardScreen';
import DriverTrackingScreen from './src/screens/driver/tracking/DriverTrackingScreen';
import AdminDashboardScreen from './src/screens/admin/dashboard/AdminDashboardScreen';

const Stack = createNativeStackNavigator();

function RootNav() {
  const { isDarkMode } = useApp();
  const navTheme = isDarkMode ? {
    ...DarkTheme,
    colors: { ...DarkTheme.colors, background: AppTheme.dark.background, card: AppTheme.dark.card, text: AppTheme.dark.text, border: AppTheme.dark.border }
  } : {
    ...DefaultTheme,
    colors: { ...DefaultTheme.colors, background: AppTheme.light.background, card: AppTheme.light.card, text: AppTheme.light.text, border: AppTheme.light.border }
  };

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="BusDetails" component={BusDetailsScreen} />
        <Stack.Screen name="Map" component={MapScreen} />
        <Stack.Screen name="DriverDashboard" component={DriverDashboardScreen} />
        <Stack.Screen name="DriverTracking" component={DriverTrackingScreen} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AppProvider>
      <RootNav />
    </AppProvider>
  );
}
