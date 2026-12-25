import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext.jsx';
import BusCard from '../../components/BusCard.jsx';

export default function LiveScreen({ navigation }) {
  const { buses, isDarkMode } = useApp();
  const isDark = isDarkMode;
  const activeBuses = buses.filter(b => b.status === 'live' || b.status === 'at_stop' || b.status === 'delayed');
  const offlineBuses = buses.filter(b => !(b.status === 'live' || b.status === 'at_stop' || b.status === 'delayed'));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? '#0F111E' : '#F7F9FC' }}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: isDark ? '#fff' : '#2C3E50' }]}>Live Campus Buses</Text>
        <TouchableOpacity onPress={() => {}}><Ionicons name="refresh" size={22} color={isDark ? '#fff' : '#2C3E50'} /></TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        <View style={styles.statsRow}>
          <StatTile label="ONLINE" count={activeBuses.length} color="#2ECC71" isDark={isDark} />
          <View style={{ width: 12 }} />
          <StatTile label="OFFLINE" count={offlineBuses.length} color="#E74C3C" isDark={isDark} />
          <View style={{ width: 12 }} />
          <StatTile label="TOTAL" count={buses.length} color="#3498DB" isDark={isDark} />
        </View>

        {buses.length === 0 ? (
          <EmptyState isDark={isDark} />
        ) : (
          <>
            {activeBuses.length > 0 && (
              <>
                <Text style={[styles.section, { color: isDark ? '#888' : '#666' }]}>ACTIVE SERVICES ({activeBuses.length})</Text>
                {activeBuses.map(bus => (
                  <BusCard key={bus.id} bus={bus} onPress={() => navigation.navigate('BusDetails', { busId: bus.id })} />
                ))}
              </>
            )}
            {offlineBuses.length > 0 && (
              <>
                <Text style={[styles.section, { color: isDark ? '#888' : '#666', marginTop: 8 }]}>OFFLINE / GARAGE ({offlineBuses.length})</Text>
                {offlineBuses.map(bus => (
                  <BusCard key={bus.id} bus={bus} onPress={() => navigation.navigate('BusDetails', { busId: bus.id })} />
                ))}
              </>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatTile({ label, count, color, isDark }) {
  return (
    <View style={[styles.stat, { backgroundColor: isDark ? '#1B1D2A' : '#fff', borderColor: color + '33' }]}>
      <Text style={{ fontSize: 22, fontWeight: '900', color }}>{String(count).padStart(2, '0')}</Text>
      <Text style={{ fontSize: 9, fontWeight: '700', color: '#888', letterSpacing: 0.5, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

function EmptyState({ isDark }) {
  return (
    <View style={{ alignItems: 'center', paddingTop: 80 }}>
      <Text style={{ fontSize: 48 }}>📡</Text>
      <Text style={{ fontSize: 16, fontWeight: '700', color: isDark ? '#fff' : '#2C3E50', marginTop: 16 }}>No buses are currently online.</Text>
      <Text style={{ color: '#888', fontSize: 13, textAlign: 'center', marginTop: 8, paddingHorizontal: 20 }}>Active routes will show up here once driver starts trip.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700' },
  statsRow: { flexDirection: 'row', marginBottom: 20, marginTop: 10 },
  stat: { flex: 1, paddingVertical: 12, paddingHorizontal: 8, borderRadius: 14, borderWidth: 1, alignItems: 'center' },
  section: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 10 },
});
