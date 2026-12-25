import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../../context/AppContext.jsx';
import { AppTheme } from '../../../core/theme/appTheme';

export default function AdminDashboardScreen({ navigation }) {
  const { buses, routes, announcements, isDarkMode, signOut } = useApp();
  const isDark = isDarkMode;
  const text = isDark ? '#fff' : '#2C3E50';
  const cardBg = isDark ? '#1B1D2A' : '#fff';
  const onLogout = async () => { await signOut(); navigation.reset({ index: 0, routes: [{ name: 'Home' }] }); };

  const active = buses.filter(b => b.status === 'live' || b.status === 'at_stop' || b.status === 'delayed').length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? '#0F111E' : '#F7F9FC' }}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Text style={{ fontSize: 20, fontWeight: '700', color: text }}>Admin Dashboard</Text>
          <TouchableOpacity onPress={onLogout}><Ionicons name="log-out-outline" size={24} color="#E74C3C" /></TouchableOpacity>
        </View>

        <LinearGradient colors={AppTheme.primaryGradient} style={styles.hero}>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>CAMPUS BUS LIVE</Text>
          <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 6 }}>Fleet Overview</Text>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 4 }}>Manage buses, routes & announcements</Text>
        </LinearGradient>

        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
          <Stat label="TOTAL BUSES" value={buses.length} color="#6A11CB" isDark={isDark} />
          <Stat label="ACTIVE" value={active} color="#2ECC71" isDark={isDark} />
        </View>
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
          <Stat label="ROUTES" value={routes.length} color="#2575FC" isDark={isDark} />
          <Stat label="NOTICES" value={announcements.length} color="#F39C12" isDark={isDark} />
        </View>

        <Text style={[styles.section, { color: isDark ? '#888' : '#666' }]}>QUICK ACTIONS</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
          <QuickAction label="Buses" icon="bus" onPress={() => navigation.navigate('AdminBuses')} isDark={isDark} />
          <QuickAction label="Routes" icon="git-branch-outline" onPress={() => navigation.navigate('AdminRoutes')} isDark={isDark} />
          <QuickAction label="Stops" icon="location" onPress={() => navigation.navigate('AdminStops', { routeId: routes[0]?.id })} isDark={isDark} />
          <QuickAction label="Notices" icon="mail" onPress={() => navigation.navigate('AdminAnnouncements')} isDark={isDark} />
          <QuickAction label="Users" icon="people" onPress={() => navigation.navigate('AdminUsers')} isDark={isDark} />
          <QuickAction label="Trips" icon="timer" onPress={() => navigation.navigate('AdminTripHistory')} isDark={isDark} />
        </View>

        <Text style={[styles.section, { color: isDark ? '#888' : '#666' }]}>FLEET STATUS</Text>
        <View style={[styles.card, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
          {buses.map((b, i) => (
            <View key={b.id} style={[styles.busRow, i < buses.length - 1 && { borderBottomWidth: 1, borderBottomColor: isDark ? 'rgba(255,255,255,0.06)' : '#eee' }]}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: text, fontWeight: '700', fontSize: 14 }}>{b.name}</Text>
                <Text style={{ color: '#888', fontSize: 11, marginTop: 2 }} numberOfLines={1}>{b.routeName}</Text>
              </View>
              <StatusPill status={b.status} />
            </View>
          ))}
        </View>

        <Text style={[styles.section, { color: isDark ? '#888' : '#666' }]}>ANNOUNCEMENTS</Text>
        <View style={[styles.card, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
          {announcements.map((a, i) => (
            <View key={i} style={{ paddingVertical: 10, borderBottomWidth: i < announcements.length - 1 ? 1 : 0, borderBottomColor: isDark ? 'rgba(255,255,255,0.06)' : '#eee' }}>
              <Text style={{ color: text, fontSize: 13, lineHeight: 18 }}>{a}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


function Stat({ label, value, color, isDark }) {
  return (
    <View style={{ flex: 1, backgroundColor: isDark ? '#1B1D2A' : '#fff', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: color + '33' }}>
      <Text style={{ fontSize: 26, fontWeight: '900', color }}>{value}</Text>
      <Text style={{ fontSize: 10, fontWeight: '700', color: '#888', marginTop: 4, letterSpacing: 0.5 }}>{label}</Text>
    </View>
  );
}


function StatusPill({ status }) {
  const map = { live: ['#2ECC71', 'LIVE'], at_stop: ['#3498DB', 'AT STOP'], delayed: ['#E67E22', 'DELAYED'], offline: ['#E74C3C', 'OFFLINE'], not_started: ['#95A5A6', 'NOT STARTED'] };
  const [color, label] = map[status] || map.not_started;
  return (
    <View style={{ backgroundColor: color + '1A', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 }}>
      <Text style={{ color, fontSize: 9, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}

function QuickAction({ label, icon, onPress, isDark }) {
  const bg = isDark ? '#1B1D2A' : '#fff';
  const color = isDark ? '#fff' : '#2C3E50';
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.quickAction, { backgroundColor: bg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}
    >
      <Ionicons name={icon} size={20} color="#6A11CB" />
      <Text style={[styles.quickActionText, { color: color }]}>{label}</Text>
    </TouchableOpacity>
  );
}


const styles = StyleSheet.create({
  hero: { borderRadius: 20, padding: 20, marginBottom: 16 },
  section: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 10, marginTop: 4 },
  card: { borderRadius: 16, paddingHorizontal: 16, borderWidth: 1, marginBottom: 16 },
  busRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  quickAction: { width: 76, paddingVertical: 10, borderRadius: 12, borderWidth: 1, alignItems: 'center', flexDirection: 'column', justifyContent: 'center', gap: 6 },
  quickActionText: { fontSize: 10, fontWeight: '800', textAlign: 'center', marginTop: 2 },
});