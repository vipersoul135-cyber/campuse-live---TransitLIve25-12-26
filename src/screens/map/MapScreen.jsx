import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext.jsx';
import EtaCard from '../../components/EtaCard.jsx';
import { AppConstants } from '../../core/constants/appConstants';
import NativeBusMap from './NativeBusMap';

export default function MapScreen({ route, navigation }) {
  const { busId } = route.params || {};
  const { buses, routes, isDarkMode } = useApp();
  const isDark = isDarkMode;
  const bus = buses.find(b => b.id === busId) || buses[0];
  const r = routes.find(x => x.id === bus.routeId) || { stops: [] };
  const isOnline = bus.status === 'live' || bus.status === 'at_stop' || bus.status === 'delayed';
  const isStale = bus.lastUpdated ? (Date.now() - new Date(bus.lastUpdated).getTime()) > 120000 : false;
  const coords = bus.currentLocation ? { latitude: bus.currentLocation.latitude, longitude: bus.currentLocation.longitude } : AppConstants.collegeLocation;

  return (
    <View style={{ flex: 1, backgroundColor: isDark ? '#0F111E' : '#F7F9FC' }}>
      <SafeAreaView style={styles.headerOverlay}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backBtn, { backgroundColor: isDark ? '#1B1D2A' : '#fff' }]}>
            <Ionicons name="chevron-back" size={22} color={isDark ? '#fff' : '#2C3E50'} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: isDark ? '#fff' : '#2C3E50' }]}>{bus.name} Live Map</Text>
        </View>
      </SafeAreaView>

      {Platform.OS === 'web' ? (
        <View style={[StyleSheet.absoluteFill, { paddingTop: 110, paddingHorizontal: 16 }]}>
          <View style={[styles.webMapFallback, { backgroundColor: isDark ? '#14182A' : '#EAF0FF', borderColor: isDark ? 'rgba(255,255,255,0.08)' : '#D7E3FF' }]}>
            <Ionicons name="map" size={44} color="#6A11CB" />
            <Text style={{ marginTop: 10, fontSize: 16, fontWeight: '700', color: isDark ? '#fff' : '#2C3E50' }}>Live map preview</Text>
            <Text style={{ marginTop: 6, fontSize: 12, color: isDark ? '#B0B7C3' : '#5A6B7C', textAlign: 'center' }}>
              Native map is available on Android/iOS. Web preview shows live tracking details.
            </Text>
            <View style={styles.coordPill}>
              <Text style={styles.coordText}>Lat {coords.latitude.toFixed(4)}  •  Lng {coords.longitude.toFixed(4)}</Text>
            </View>
            <View style={styles.stopsList}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: isDark ? '#9AA0A6' : '#666', marginBottom: 8 }}>ROUTE STOPS</Text>
              {r.stops.map((s, i) => (
                <View key={s.id || i} style={styles.stopRow}>
                  <View style={[styles.stopDot, { backgroundColor: s.name === bus.nextStopName ? '#E67E22' : '#6A11CB' }]} />
                  <Text style={{ color: isDark ? '#EAEAEA' : '#2C3E50', fontSize: 12, flex: 1 }}>{s.name}</Text>
                  <Text style={{ color: '#888', fontSize: 11 }}>{s.scheduledTime}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      ) : (
        <NativeBusMap bus={bus} routeStops={r.stops} coords={coords} />
      )}

      {!isOnline && (
        <View style={styles.offlineBanner}>
          <Ionicons name="warning" size={18} color="#fff" />
          <Text style={styles.offlineText}>🔴 BUS OFFLINE - SHOWING LAST KNOWN LOCATION</Text>
        </View>
      )}

      <View style={styles.bottomCard}>
        {isOnline ? (
          <EtaCard etaMinutes={bus.etaMinutes} busName={bus.name} nextStop={bus.nextStopName || 'Next Stop'} isStale={isStale} isOffline={false} lastUpdated={bus.lastUpdated} />
        ) : (
          <View style={[styles.offlineCard, { backgroundColor: isDark ? '#1B1D2A' : '#fff' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="alert-circle-outline" size={20} color="#E74C3C" />
              <Text style={{ color: '#E74C3C', fontWeight: '700', fontSize: 14, marginLeft: 8 }}>🔴 BUS OFFLINE</Text>
            </View>
            <Text style={{ fontSize: 9, fontWeight: '700', color: '#888', marginTop: 10, letterSpacing: 0.5 }}>LAST KNOWN LOCATION</Text>
            <Text style={{ fontWeight: '600', fontSize: 13, color: isDark ? '#fff' : '#2C3E50', marginTop: 2 }}>Stationed near {bus.nextStopName || 'Unknown'}</Text>
            <Text style={{ fontSize: 11, color: '#888', marginTop: 8 }}>GPS coordinates freeze. Driver has stopped the trip broadcast.</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerOverlay: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 },
  headerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 8 },
  backBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 6, elevation: 3 },
  title: { fontSize: 18, fontWeight: '700', marginLeft: 10 },
  offlineBanner: { position: 'absolute', top: 110, left: 16, right: 16, backgroundColor: 'rgba(231,76,60,0.95)', padding: 12, borderRadius: 12, flexDirection: 'row', alignItems: 'center', zIndex: 20 },
  offlineText: { color: '#fff', fontSize: 11, fontWeight: '700', marginLeft: 8, flex: 1 },
  bottomCard: { position: 'absolute', bottom: 20, left: 16, right: 16 },
  offlineCard: { padding: 16, borderRadius: 16, borderWidth: 1.5, borderColor: 'rgba(231,76,60,0.2)', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10, elevation: 4 },
  webMapFallback: { borderRadius: 20, borderWidth: 1, padding: 20, alignItems: 'center', minHeight: 360 },
  coordPill: { marginTop: 14, backgroundColor: 'rgba(106,17,203,0.12)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  coordText: { color: '#6A11CB', fontSize: 12, fontWeight: '700' },
  stopsList: { alignSelf: 'stretch', marginTop: 18, backgroundColor: 'rgba(255,255,255,0.35)', borderRadius: 12, padding: 12 },
  stopRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  stopDot: { width: 8, height: 8, borderRadius: 4, marginRight: 10 },
});
