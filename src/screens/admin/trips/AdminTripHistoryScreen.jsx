import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../../context/AppContext.jsx';
import { AppTheme } from '../../../core/theme/appTheme';

export default function AdminTripHistoryScreen({ navigation }) {
  const { buses, isAdmin, isDarkMode } = useApp();
  const isDark = isDarkMode;
  const text = isDark ? '#fff' : '#2C3E50';
  const cardBg = isDark ? '#1B1D2A' : '#fff';

  useEffect(() => {
    if (!isAdmin) navigation.replace('Home');
  }, [isAdmin, navigation]);

  const activeBuses = buses.filter(b => ['live', 'at_stop', 'delayed'].includes(b.status));
  const offlineBuses = buses.filter(b => !['live', 'at_stop', 'delayed'].includes(b.status));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? '#0F111E' : '#F7F9FC' }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 4 }}>
            <Ionicons name="chevron-back" size={24} color={isDark ? '#fff' : '#2C3E50'} />
          </TouchableOpacity>
          <Text style={{ fontSize: 20, fontWeight: '700', color: text }}>Trip History</Text>
          <TouchableOpacity onPress={() => navigation.replace('AdminDashboard')} style={{ padding: 4 }}>
            <Ionicons name="home" size={24} color={isDark ? '#fff' : '#2C3E50'} />
          </TouchableOpacity>
        </View>

        <LinearGradient colors={AppTheme.primaryGradient} style={styles.hero}>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>TRIP MONITORING</Text>
          <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 6 }}>Active Trips</Text>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 4 }}>Monitor buses currently on route</Text>
        </LinearGradient>

        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
          <View style={[styles.stat, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
            <Text style={{ fontSize: 22, fontWeight: '900', color: '#2ECC71' }}>{activeBuses.length}</Text>
            <Text style={{ fontSize: 9, fontWeight: '700', color: '#888', marginTop: 2 }}>ACTIVE TRIPS</Text>
          </View>
          <View style={[styles.stat, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
            <Text style={{ fontSize: 22, fontWeight: '900', color: '#E74C3C' }}>{offlineBuses.length}</Text>
            <Text style={{ fontSize: 9, fontWeight: '700', color: '#888', marginTop: 2 }}>OFFLINE / GARAGE</Text>
          </View>
        </View>

        <Text style={[styles.section, { color: isDark ? '#888' : '#666', marginTop: 8 }]}>TRIP LIST</Text>
        {buses.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="bus-outline" size={48} color="#9AA0A6" />
            <Text style={styles.emptyText}>No buses found.</Text>
          </View>
        ) : (
          buses.map((bus) => {
            const isActive = ['live', 'at_stop', 'delayed'].includes(bus.status);
            return (
              <View key={bus.id} style={[styles.tripCard, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
                <View style={styles.tripRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.tripName, { color: text }]}>{bus.name}</Text>
                    <Text style={[styles.tripMeta, { color: isDark ? '#9AA0A6' : '#666' }]}>{bus.number} · {bus.routeName || 'No route'}</Text>
                    <Text style={[styles.tripMeta, { color: isDark ? '#9AA0A6' : '#666', fontSize: 10, marginTop: 2 }]}>
                      Next: {bus.nextStopName || '—'} · ETA: {bus.etaMinutes != null ? bus.etaMinutes + ' min' : '—'}
                    </Text>
                  </View>
                  <View style={styles.tripStatus}>
                    <Text style={{
                      fontSize: 10,
                      fontWeight: '800',
                      color: isActive ? '#2ECC71' : '#95A5A6',
                    }}>
                      {isActive ? '🟢 ON TRIP' : '⏸ OFFLINE'}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })
        )}

        <View style={[styles.noteCard, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
          <Ionicons name="information-circle" size={18} color="#2575FC" />
          <Text style={{ flex: 1, marginLeft: 10, color: isDark ? '#ccc' : '#1B3B6F', fontSize: 12 }}>
            Trip start and stop events are recorded when drivers begin or end their GPS broadcast. Completed trip logs are retained in the database for fleet review.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: 20, padding: 20, marginBottom: 16 },
  stat: { flex: 1, backgroundColor: '#1B1D2A', borderRadius: 14, padding: 16, borderWidth: 1 },
  section: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 10, marginTop: 4 },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { color: '#888', fontSize: 14, marginTop: 12 },
  tripCard: { borderRadius: 14, padding: 14, borderWidth: 1, marginBottom: 10 },
  tripRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tripName: { fontSize: 15, fontWeight: '800' },
  tripMeta: { fontSize: 11, marginTop: 2 },
  tripStatus: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.05)' },
  noteCard: { borderRadius: 14, padding: 14, borderWidth: 1, marginTop: 20, flexDirection: 'row', alignItems: 'flex-start' },
});