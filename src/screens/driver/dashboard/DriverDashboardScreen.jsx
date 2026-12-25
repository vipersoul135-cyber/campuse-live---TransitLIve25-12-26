import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../../context/AppContext.jsx';
import { AppTheme } from '../../../core/theme/appTheme';

export default function DriverDashboardScreen({ navigation }) {
  const { currentDriver, buses, isDarkMode, signOut } = useApp();
  const isDark = isDarkMode;
  const bus = buses.find(b => b.id === currentDriver?.assignedBusId);
  const text = isDark ? '#fff' : '#2C3E50';
  const cardBg = isDark ? '#1B1D2A' : '#fff';

  const onLogout = async () => { await signOut(); navigation.reset({ index: 0, routes: [{ name: 'Home' }] }); };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? '#0F111E' : '#F7F9FC' }}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Text style={{ fontSize: 20, fontWeight: '700', color: text }}>Driver Dashboard</Text>
          <TouchableOpacity onPress={onLogout}><Ionicons name="log-out-outline" size={24} color="#E74C3C" /></TouchableOpacity>
        </View>

        <LinearGradient colors={AppTheme.colorfulGradient} style={styles.hero}>
          <Ionicons name="bus" size={40} color="#fff" />
          <Text style={styles.heroTitle}>{bus?.name || 'Assigned Bus'}</Text>
          <Text style={styles.heroSub}>{bus?.routeName || 'Route not assigned'}</Text>
          <View style={styles.pill}><Text style={styles.pillText}>Driver: {currentDriver?.phone || '-'}</Text></View>
        </LinearGradient>

        <View style={[styles.card, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
          <Text style={[styles.label, { color: '#888' }]}>BUS NUMBER</Text>
          <Text style={[styles.value, { color: text }]}>{bus?.number || '-'}</Text>
          <View style={{ height: 12 }} />
          <Text style={[styles.label, { color: '#888' }]}>CURRENT STATUS</Text>
          <Text style={[styles.value, { color: text }]}>{(bus?.status || 'not_started').toUpperCase()}</Text>
          <View style={{ height: 12 }} />
          <Text style={[styles.label, { color: '#888' }]}>NEXT STOP</Text>
          <Text style={[styles.value, { color: text }]}>{bus?.nextStopName || '-'}</Text>
        </View>

        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('DriverTracking', { busId: bus?.id })}>
          <Ionicons name="navigate" size={20} color="#fff" />
          <Text style={styles.actionText}>OPEN GPS TRACKING</Text>
        </TouchableOpacity>

        <View style={[styles.note, { backgroundColor: isDark ? '#1B1D2A' : '#F0F6FF' }]}>
          <Ionicons name="information-circle" size={18} color="#2575FC" />
          <Text style={{ flex: 1, marginLeft: 10, color: isDark ? '#ccc' : '#1B3B6F', fontSize: 12 }}>
            This React Native version preserves the original UI and demo flow. Live GPS broadcasting can be connected to your backend/Firebase services.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 16 },
  heroTitle: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 12 },
  heroSub: { color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 4, textAlign: 'center' },
  pill: { marginTop: 14, backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  pillText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  card: { borderRadius: 16, padding: 16, borderWidth: 1, marginBottom: 16 },
  label: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  value: { fontSize: 15, fontWeight: '700', marginTop: 4 },
  actionBtn: { backgroundColor: '#6A11CB', paddingVertical: 14, borderRadius: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  actionText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  note: { marginTop: 16, padding: 14, borderRadius: 12, flexDirection: 'row', alignItems: 'flex-start' },
});

