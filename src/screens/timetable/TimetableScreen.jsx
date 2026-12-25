import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext.jsx';

export default function TimetableScreen() {
  const { buses, routes, isDarkMode } = useApp();
  const isDark = isDarkMode;
  const [filter, setFilter] = useState('');

  const timetables = routes.map(route => {
    const bus = buses.find(b => b.routeId === route.id);
    return { busId: bus?.id, busName: bus?.name || 'Bus', routeName: route.name, schedules: route.stops.map(s => ({ stopName: s.name, time: s.scheduledTime })) };
  });

  const q = filter.toLowerCase().trim();
  const filtered = timetables.filter(t => !q || t.busName.toLowerCase().includes(q) || t.schedules.some(s => s.stopName.toLowerCase().includes(q)));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? '#0F111E' : '#F7F9FC' }}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: isDark ? '#fff' : '#2C3E50' }]}>Route Schedules</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        <View style={[styles.filterBox, { backgroundColor: isDark ? '#1B1D2A' : '#F0F1F5' }]}>
          <Ionicons name="filter" size={20} color="#6A11CB" />
          <TextInput value={filter} onChangeText={setFilter} placeholder="Filter by bus name or stop..." placeholderTextColor="#999" style={{ flex: 1, marginLeft: 10, color: isDark ? '#fff' : '#222', paddingVertical: 10 }} />
        </View>

        {filtered.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 80 }}>
            <Ionicons name="calendar-outline" size={48} color={isDark ? '#555' : '#ccc'} />
            <Text style={{ fontWeight: '700', fontSize: 14, color: isDark ? '#fff' : '#2C3E50', marginTop: 12 }}>No matching timetables found</Text>
            <Text style={{ color: '#888', fontSize: 12, marginTop: 4 }}>Check spelling or try a different filter query.</Text>
          </View>
        ) : filtered.map((t, idx) => (
          <View key={idx} style={[styles.card, { backgroundColor: isDark ? '#1B1D2A' : '#fff', borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
            <View style={[styles.cardHeader, { backgroundColor: isDark ? 'rgba(0,0,0,0.1)' : '#F8F9FB' }]}>
              <Text style={{ fontWeight: '700', fontSize: 15, color: isDark ? '#fff' : '#2C3E50' }}>{t.busName}</Text>
              <Text style={{ fontSize: 11, color: '#888', fontWeight: '700' }}>{t.routeName}</Text>
            </View>
            <View style={{ padding: 16 }}>
              {t.schedules.map((s, i) => (
                <View key={i} style={styles.row}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    <View style={styles.dot} />
                    <Text style={{ fontSize: 13, fontWeight: '500', color: isDark ? '#ddd' : '#333' }}>{s.stopName}</Text>
                  </View>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#6A11CB' }}>{s.time}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 },
  title: { fontSize: 20, fontWeight: '700' },
  filterBox: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, borderRadius: 12, marginBottom: 16 },
  card: { borderRadius: 16, marginBottom: 16, borderWidth: 1, overflow: 'hidden' },
  cardHeader: { paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#2575FC', marginRight: 10 },
});
