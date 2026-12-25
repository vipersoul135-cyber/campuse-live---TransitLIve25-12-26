import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext.jsx';
import BusCard from '../../components/BusCard.jsx';
import RouteTimeline from '../../components/RouteTimeline.jsx';

export default function MyBusScreen({ navigation }) {
  const { currentStudent, buses, routes, setSelectedBus, isDarkMode } = useApp();
  const isDark = isDarkMode;
  const myBus = buses.find(b => b.id === currentStudent?.selectedBusId) || null;
  const route = myBus ? routes.find(r => r.id === myBus.routeId) : null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? '#0F111E' : '#F7F9FC' }}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: isDark ? '#fff' : '#2C3E50' }]}>My Pinned Bus</Text>
        {myBus && (
          <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center' }} onPress={() => setSelectedBus(null)}>
            <Ionicons name="star-outline" size={18} color="#E74C3C" />
            <Text style={{ color: '#E74C3C', fontSize: 11, fontWeight: '700', marginLeft: 4 }}>REMOVE</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}>
        {myBus ? (
          <>
            <View style={{ marginTop: 10 }}>
              <BusCard bus={myBus} onPress={() => navigation.navigate('BusDetails', { busId: myBus.id })} />
            </View>
            <Text style={[styles.section, { color: isDark ? '#888' : '#666' }]}>ROUTE PROGRESS</Text>
            <View style={[styles.card, { backgroundColor: isDark ? '#1B1D2A' : '#fff', borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
              <RouteTimeline stops={route?.stops || []} nextStopName={myBus.nextStopName} busStatus={myBus.status} />
            </View>
          </>
        ) : (
          <View style={styles.empty}>
            <Text style={{ fontSize: 48 }}>⭐</Text>
            <Text style={{ fontSize: 16, fontWeight: '700', color: isDark ? '#fff' : '#2C3E50', marginTop: 16 }}>No My Bus Selected</Text>
            <Text style={{ color: '#888', fontSize: 13, textAlign: 'center', marginTop: 8, paddingHorizontal: 20 }}>Pin a college bus from search/live view to track it on your shortcuts dashboard.</Text>
            <TouchableOpacity style={styles.findBtn} onPress={() => navigation.navigate('Search')}>
              <Ionicons name="search" size={18} color="#fff" />
              <Text style={styles.findBtnText}>FIND MY COLLEGE BUS</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700' },
  section: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginTop: 8, marginBottom: 12 },
  card: { borderRadius: 16, padding: 16, borderWidth: 1 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 120 },
  findBtn: { marginTop: 24, backgroundColor: '#6A11CB', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 6 },
  findBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
});
