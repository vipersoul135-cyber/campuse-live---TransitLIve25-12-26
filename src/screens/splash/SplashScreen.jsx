import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../../core/theme/appTheme';
import { AppConstants } from '../../core/constants/appConstants';
import { useApp } from '../../context/AppContext.jsx';

export default function SplashScreen({ navigation }) {
  const { currentDriver, isAdmin, ready } = useApp();
  const anim = useRef(new Animated.Value(-100)).current;
  const [minElapsed, setMinElapsed] = useState(false);

  useEffect(() => {
    Animated.timing(anim, { toValue: 110, duration: 2000, useNativeDriver: true }).start();
    const timer = setTimeout(() => setMinElapsed(true), 2600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready || !minElapsed) return;
    let target = 'Home';
    if (currentDriver) target = 'DriverDashboard';
    else if (isAdmin) target = 'AdminDashboard';
    navigation.replace(target);
  }, [ready, minElapsed, currentDriver, isAdmin, navigation]);

  return (
    <LinearGradient colors={AppTheme.colorfulGradient} style={styles.container}>
      <View style={styles.top}>
        <View style={styles.logoCircle}>
          <Ionicons name="bus" size={52} color="#fff" />
        </View>
        <Text style={styles.title}>{AppConstants.appName}</Text>
        <Text style={styles.subtitle}>{AppConstants.subtitle}</Text>
      </View>

      <View style={styles.trackWrap}>
        <Animated.View style={{ transform: [{ translateX: anim }] }}>
          <Ionicons name="bus" size={32} color="#fff" />
        </Animated.View>
        <View style={styles.road} />
      </View>

      <View style={styles.footer}>
        <Text style={styles.welcome}>WELCOME TO</Text>
        <Text style={styles.college}>{AppConstants.collegeName}</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingVertical: 40, justifyContent: 'space-between' },
  top: { alignItems: 'center', marginTop: 50 },
  logoCircle: { padding: 16, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)' },
  title: { color: '#fff', fontSize: 28, fontWeight: '900', letterSpacing: 2, marginTop: 20 },
  subtitle: { color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '600', letterSpacing: 1, marginTop: 6 },
  trackWrap: { paddingHorizontal: 20 },
  road: { height: 3, backgroundColor: 'rgba(255,255,255,0.35)', borderRadius: 10, marginTop: 6 },
  footer: { alignItems: 'center', marginBottom: 10, paddingHorizontal: 10 },
  welcome: { color: 'rgba(255,255,255,0.6)', fontSize: 10, fontWeight: '700', letterSpacing: 1.5 },
  college: { color: '#fff', fontSize: 13, fontWeight: '800', letterSpacing: 0.8, marginTop: 6, textAlign: 'center' },
});
