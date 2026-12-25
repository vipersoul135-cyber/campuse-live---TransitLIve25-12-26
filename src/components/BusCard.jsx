import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../core/theme/appTheme';
import StatusBadge from './StatusBadge.jsx';
import { useApp } from '../context/AppContext.jsx';

function formatTime(iso) {
  if (!iso) return 'Never';
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch { return 'Never'; }
}

export default function BusCard({ bus, onPress }) {
  const { isDarkMode } = useApp();
  const isDark = isDarkMode;
  const isOnline = bus.status === 'live' || bus.status === 'at_stop' || bus.status === 'delayed';
  const isStale = bus.lastUpdated ? (Date.now() - new Date(bus.lastUpdated).getTime()) > 120000 : false;
  const showStale = isOnline && isStale;
  let borderAccent = AppTheme.notStartedColor;
  switch ((bus.status || '').toLowerCase()) {
    case 'live': case 'online': borderAccent = showStale ? AppTheme.notStartedColor : AppTheme.liveColor; break;
    case 'at_stop': borderAccent = AppTheme.atStopColor; break;
    case 'delayed': borderAccent = AppTheme.delayedColor; break;
    case 'offline': borderAccent = AppTheme.offlineColor; break;
    default: borderAccent = AppTheme.notStartedColor;
  }

  return (
    <View style={[styles.card, { backgroundColor: isDark ? '#1B1D2A' : '#FFFFFF', borderColor: borderAccent + '33' }]}>
      <View style={[styles.header, { backgroundColor: isDark ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.03)' }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name="bus" size={22} color="#2575FC" />
          <Text style={[styles.busName, { color: isDark ? '#fff' : '#2C3E50' }]}>{bus.name}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {showStale && <View style={styles.stalePill}><Text style={styles.staleText}>📡 NO SIGNAL</Text></View>}
          <StatusBadge status={bus.status} />
        </View>
      </View>

      <View style={{ padding: 16 }}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.label}>ROUTE</Text>
            <Text style={[styles.routeName, { color: isDark ? '#fff' : '#2C3E50' }]}>{bus.routeName}</Text>
          </View>
          {isOnline && bus.etaMinutes != null && !showStale && (
            <View style={styles.etaBox}>
              <Text style={styles.etaLabel}>ETA</Text>
              <Text style={styles.etaValue}>{bus.etaMinutes === 0 ? 'Arrived' : `${bus.etaMinutes} min`}</Text>
            </View>
          )}
        </View>

        <View style={[styles.divider, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' }]} />

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>📍 CURRENT LOCATION</Text>
            <Text style={[styles.info, { color: isDark ? '#ddd' : '#5A6B7C' }]}>
              {showStale ? 'Signal lost — last seen recently' : isOnline ? (bus.status === 'at_stop' ? `At ${bus.nextStopName || 'Stop'}` : `Moving near ${bus.nextStopName || 'route'}`) : 'Offline / Garage'}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>⏰ NEXT STOP</Text>
            <Text style={[styles.info, { color: isDark ? '#ddd' : '#5A6B7C' }]}>{bus.nextStopName || 'Unavailable'}</Text>
          </View>
        </View>
      </View>

      <View style={[styles.footer, { backgroundColor: isDark ? 'rgba(0,0,0,0.1)' : 'rgba(0,0,0,0.02)' }]}>
        <Text style={styles.updated}>Updated: {formatTime(bus.lastUpdated)}</Text>
        <TouchableOpacity onPress={onPress} style={[styles.trackBtn, { backgroundColor: borderAccent + '1A' }]}>
          <Text style={[styles.trackText, { color: borderAccent }]}>{bus.status === 'offline' ? 'VIEW INFO' : 'TRACK LIVE'}</Text>
          <Ionicons name="arrow-forward" size={14} color={borderAccent} style={{ marginLeft: 4 }} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 16, borderRadius: 18, borderWidth: 1.5, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  header: { paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  busName: { fontWeight: '700', fontSize: 16, marginLeft: 8 },
  stalePill: { paddingHorizontal: 6, paddingVertical: 3, backgroundColor: 'rgba(255,165,0,0.15)', borderRadius: 10, marginRight: 6 },
  staleText: { fontSize: 8, color: '#E67E22', fontWeight: '700' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  row: { flexDirection: 'row' },
  label: { fontSize: 10, fontWeight: '700', color: '#888', marginBottom: 2 },
  routeName: { fontSize: 14, fontWeight: '700' },
  etaBox: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#4A2FA8', borderRadius: 12, alignItems: 'center' },
  etaLabel: { fontSize: 9, color: 'rgba(255,255,255,0.7)', fontWeight: '700' },
  etaValue: { fontSize: 13, fontWeight: '700', color: '#fff' },
  divider: { height: 1, marginVertical: 12 },
  info: { fontSize: 12, fontWeight: '500' },
  footer: { paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  updated: { fontSize: 11, color: '#888' },
  trackBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 },
  trackText: { fontSize: 12, fontWeight: '700' },
});
