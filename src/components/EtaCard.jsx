import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppTheme } from '../core/theme/appTheme';

export default function EtaCard({ etaMinutes, busName, nextStop, isStale, isOffline, lastUpdated }) {
  let colors = AppTheme.colorfulGradient;
  if (isOffline) colors = AppTheme.offlineGradient;
  else if (isStale) colors = ['#636E72', '#2d3436'];
  const lastSeen = lastUpdated ? new Date(lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'unknown';

  return (
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name={isOffline ? 'bus-outline' : 'bus'} size={18} color="#fff" />
          <Text style={styles.busName}>{busName}</Text>
        </View>
        <View style={{ height: 10 }} />
        {isOffline || isStale ? (
          <>
            <View style={styles.pill}><Text style={styles.pillText}>{isOffline ? '🔴 OFFLINE' : '📡 NO SIGNAL'}</Text></View>
            <Text style={styles.lastSeen}>Last seen: {lastSeen}</Text>
          </>
        ) : (
          <>
            <Text style={styles.nextLabel}>NEXT STOP</Text>
            <Text style={styles.nextStop}>{nextStop}</Text>
          </>
        )}
      </View>
      <View style={styles.etaBox}>
        {isOffline || isStale ? (
          <Ionicons name="cloud-offline" size={28} color="rgba(255,255,255,0.7)" />
        ) : (
          <Text style={styles.etaNum}>{etaMinutes != null ? String(etaMinutes).padStart(2, '0') : '--'}</Text>
        )}
        <Text style={styles.etaUnit}>{(isOffline || isStale) ? 'OFFLINE' : 'MINUTES'}</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: { padding: 18, borderRadius: 18, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  busName: { color: '#fff', fontWeight: '700', fontSize: 15, marginLeft: 8 },
  pill: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, marginBottom: 6 },
  pillText: { color: 'rgba(255,255,255,0.8)', fontSize: 10, fontWeight: '700' },
  lastSeen: { color: 'rgba(255,255,255,0.6)', fontSize: 10 },
  nextLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  nextStop: { color: '#fff', fontWeight: '700', fontSize: 16 },
  etaBox: { paddingHorizontal: 18, paddingVertical: 14, backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)', alignItems: 'center', marginLeft: 16, minWidth: 90 },
  etaNum: { color: '#fff', fontWeight: '900', fontSize: 32, lineHeight: 36 },
  etaUnit: { color: 'rgba(255,255,255,0.7)', fontSize: 9, fontWeight: '700', marginTop: 4 },
});
