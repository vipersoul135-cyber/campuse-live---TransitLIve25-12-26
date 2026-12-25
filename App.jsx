import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from './src/context/AppContext.jsx';
import { AppTheme } from './src/core/theme/appTheme';

import SplashScreen from './src/screens/splash/SplashScreen.jsx';
import LoginScreen from './src/screens/auth/LoginScreen.jsx';
import HomeScreen from './src/screens/home/HomeScreen.jsx';
import BusDetailsScreen from './src/screens/busDetails/BusDetailsScreen.jsx';
import MapScreen from './src/screens/map/MapScreen.jsx';
import LiveScreen from './src/screens/live/LiveScreen.jsx';
import MyBusScreen from './src/screens/myBus/MyBusScreen.jsx';
import ProfileScreen from './src/screens/profile/ProfileScreen.jsx';
import SearchScreen from './src/screens/search/SearchScreen.jsx';
import TimetableScreen from './src/screens/timetable/TimetableScreen.jsx';
import DriverDashboardScreen from './src/screens/driver/dashboard/DriverDashboardScreen.jsx';
import DriverTrackingScreen from './src/screens/driver/tracking/DriverTrackingScreen.jsx';
import AdminDashboardScreen from './src/screens/admin/dashboard/AdminDashboardScreen.jsx';
import AdminBusesScreen from './src/screens/admin/buses/AdminBusesScreen.jsx';
import AdminRoutesScreen from './src/screens/admin/routes/AdminRoutesScreen.jsx';
import AdminStopsScreen from './src/screens/admin/stops/AdminStopsScreen.jsx';
import AdminAnnouncementsScreen from './src/screens/admin/announcements/AdminAnnouncementsScreen.jsx';
import AdminUsersScreen from './src/screens/admin/users/AdminUsersScreen.jsx';
import AdminTripHistoryScreen from './src/screens/admin/trips/AdminTripHistoryScreen.jsx';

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
        <Stack.Screen name="Live" component={LiveScreen} />
        <Stack.Screen name="MyBus" component={MyBusScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Search" component={SearchScreen} />
        <Stack.Screen name="Timetable" component={TimetableScreen} />
        <Stack.Screen name="DriverDashboard" component={DriverDashboardScreen} />
        <Stack.Screen name="DriverTracking" component={DriverTrackingScreen} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
        <Stack.Screen name="AdminBuses" component={AdminBusesScreen} />
        <Stack.Screen name="AdminRoutes" component={AdminRoutesScreen} />
        <Stack.Screen name="AdminStops" component={AdminStopsScreen} />
        <Stack.Screen name="AdminAnnouncements" component={AdminAnnouncementsScreen} />
        <Stack.Screen name="AdminUsers" component={AdminUsersScreen} />
        <Stack.Screen name="AdminTripHistory" component={AdminTripHistoryScreen} />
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
