import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext.jsx';
import BusCard from '../../components/BusCard.jsx';

export default function SearchScreen({ navigation }) {
  const { buses, routes, isDarkMode } = useApp();
  const isDark = isDarkMode;
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const results = [];
  if (q) {
    for (const bus of buses) {
      const matchesBus = bus.name.toLowerCase().includes(q) || bus.routeName.toLowerCase().includes(q) || bus.number.toLowerCase().includes(q);
      if (matchesBus) { results.push({ type: 'bus', bus, matchText: 'Bus matches route/number' }); continue; }
      const route = routes.find(r => r.id === bus.routeId);
      const stop = route?.stops.find(s => s.name.toLowerCase().includes(q));
      if (stop) results.push({ type: 'stop_match', bus, stop, matchText: `Passes through ${stop.name}` });
    }
  }

  const suggestions = ['Srirangam', 'Samayapuram', 'Mannachanallur', 'College', 'BUS 12', 'BUS 15'];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? '#0F111E' : '#F7F9FC' }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 4, marginRight: 8 }}>
          <Ionicons name="chevron-back" size={24} color={isDark ? '#fff' : '#2C3E50'} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: isDark ? '#fff' : '#2C3E50' }]}>Search Campus Transport</Text>
      </View>
      <View style={{ paddingHorizontal: 16 }}>
        <View style={[styles.searchBox, { backgroundColor: isDark ? '#1B1D2A' : '#fff', borderColor: isDark ? 'rgba(255,255,255,0.08)' : '#E5E7EB' }]}>
          <Ionicons name="search" size={20} color="#6A11CB" />
          <TextInput value={query} onChangeText={setQuery} placeholder="Search bus name, route or stop (e.g. Samayapuram)..." placeholderTextColor="#999" style={{ flex: 1, marginLeft: 10, color: isDark ? '#fff' : '#222', paddingVertical: 12, fontSize: 13 }} />
          {query.length > 0 && <TouchableOpacity onPress={() => setQuery('')}><Ionicons name="close-circle" size={18} color="#999" /></TouchableOpacity>}
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {!q ? (
          <>
            <Text style={[styles.section, { color: isDark ? '#888' : '#666' }]}>POPULAR SEARCHES</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {suggestions.map(tag => (
                <TouchableOpacity key={tag} style={[styles.chip, { backgroundColor: isDark ? '#1B1D2A' : '#F3F4F6', borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#E5E7EB' }]} onPress={() => setQuery(tag)}>
                  <Ionicons name="trending-up" size={14} color="#2575FC" />
                  <Text style={{ marginLeft: 6, fontSize: 13, fontWeight: '600', color: isDark ? '#fff' : '#333' }}>{tag}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={{ alignItems: 'center', marginTop: 50 }}>
              <Ionicons name="search" size={64} color={isDark ? '#333' : '#ddd'} />
              <Text style={{ color: '#888', fontSize: 13, marginTop: 12, textAlign: 'center' }}>Type stops or bus names above to track</Text>
            </View>
          </>
        ) : results.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 80 }}>
            <Text style={{ fontSize: 48 }}>🔍</Text>
            <Text style={{ fontSize: 16, fontWeight: '700', color: isDark ? '#fff' : '#2C3E50', marginTop: 16 }}>No buses found</Text>
            <Text style={{ color: '#888', fontSize: 13, marginTop: 8 }}>Try searching another bus or route.</Text>
          </View>
        ) : (
          results.map((r, i) => (
            <View key={i}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6, marginLeft: 4 }}>
                <Ionicons name={r.type === 'bus' ? 'bus' : 'location'} size={13} color="#6A11CB" />
                <Text style={{ marginLeft: 6, fontSize: 11, fontWeight: '700', color: isDark ? '#888' : '#666' }}>{r.matchText}</Text>
              </View>
              <BusCard bus={r.bus} onPress={() => navigation.navigate('BusDetails', { busId: r.bus.id })} />
              <View style={{ height: 4 }} />
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 10, paddingBottom: 10 },
  title: { fontSize: 18, fontWeight: '700' },
  searchBox: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, borderRadius: 14, borderWidth: 1 },
  section: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 12, marginTop: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
});

