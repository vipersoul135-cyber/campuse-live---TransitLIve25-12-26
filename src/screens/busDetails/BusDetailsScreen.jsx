import React from 'react';
import { Platform, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext.jsx';
import { AppConstants } from '../../core/constants/appConstants';
import { estimateStopArrivals } from '../../core/trip';
import NativeBusMap from '../map/NativeBusMap';

function formatUpdatedAt(value) {
  if (!value) return 'Not updated yet';
  const date = value && typeof value.toDate === 'function' ? value.toDate() : new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not updated yet';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function isRunning(status) {
  return ['live', 'at_stop', 'delayed'].includes(status);
}

export default function BusDetailsScreen({ route, navigation }) {
  const { busId } = route.params || {};
  const { buses, routes, isDarkMode } = useApp();
  const isDark = isDarkMode;
  const bus = buses.find((item) => item.id === busId);
  const routeInfo = routes.find((item) => item.id === bus?.routeId);
  const stops = (routeInfo?.stops || []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const estimates = estimateStopArrivals(stops, bus || {});
  const location = bus?.currentLocation;
  const hasLocation = location && Number.isFinite(location.latitude) && Number.isFinite(location.longitude);
  const coords = hasLocation
    ? { latitude: location.latitude, longitude: location.longitude }
    : AppConstants.collegeLocation;
  const text = isDark ? '#fff' : '#263238';
  const muted = isDark ? '#A0A7B4' : '#74808B';
  const card = isDark ? '#1B1D2A' : '#fff';

  if (!bus) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? '#0F111E' : '#F7F9FC' }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={20} color="#6A11CB" />
          <Text style={styles.backText}>Back to buses</Text>
        </TouchableOpacity>
        <View style={styles.emptyState}>
          <Ionicons name="bus-outline" size={38} color="#9AA0A6" />
          <Text style={[styles.emptyText, { color: text }]}>Bus details are not available.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? '#0F111E' : '#F7F9FC' }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={20} color="#6A11CB" />
          <Text style={styles.backText}>Back to buses</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: text }]}>{bus.name}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.mapFrame}>
          {Platform.OS === 'web' ? (
            <View style={[styles.webMap, { backgroundColor: isDark ? '#14182A' : '#EAF0FF' }]}>
              <Ionicons name="map" size={40} color="#6A11CB" />
              <Text style={[styles.webMapTitle, { color: text }]}>
                {hasLocation ? 'Bus location' : 'Waiting for GPS location'}
              </Text>
              {hasLocation ? (
                <Text style={[styles.webMapCoords, { color: muted }]}>
                  {coords.latitude.toFixed(4)}, {coords.longitude.toFixed(4)}
                </Text>
              ) : null}
            </View>
          ) : (
            <NativeBusMap bus={bus} routeStops={stops} coords={coords} />
          )}
          <View style={styles.mapLabel}>
            <View style={[styles.liveDot, { backgroundColor: isRunning(bus.status) && hasLocation ? '#20A464' : '#8A929C' }]} />
            <Text style={styles.mapLabelText}>
              {isRunning(bus.status) && hasLocation ? 'LIVE LOCATION' : hasLocation ? 'LAST KNOWN LOCATION' : 'AWAITING GPS'}
            </Text>
          </View>
        </View>

        <View style={[styles.infoCard, { backgroundColor: card }]}>
          <View style={styles.busHeading}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.busName, { color: text }]}>{bus.name}</Text>
              <Text style={[styles.busNumber, { color: muted }]}>{bus.number || 'Bus number unavailable'}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: isRunning(bus.status) ? '#E6F7EE' : '#F0F1F4' }]}>
              <Text style={[styles.statusText, { color: isRunning(bus.status) ? '#16804D' : '#68717D' }]}>
                {isRunning(bus.status) ? 'Running' : 'Not Started'}
              </Text>
            </View>
          </View>
          <Text style={[styles.routeName, { color: muted }]}>{routeInfo?.name || bus.routeName || 'Route unavailable'}</Text>
          <View style={styles.divider} />
          <View style={styles.detailRow}>
            <Detail icon="person-outline" label="DRIVER" value={bus.driverName || 'Not available'} text={text} muted={muted} />
            <Detail icon="time-outline" label="LAST UPDATED" value={formatUpdatedAt(bus.lastUpdated)} text={text} muted={muted} />
          </View>
          {bus.nextStopName ? (
            <Text style={[styles.nextStop, { color: muted }]}>
              {isRunning(bus.status) ? `Next stop: ${bus.nextStopName}` : 'Trip has not started'}
            </Text>
          ) : null}
        </View>

        <View style={[styles.stopsCard, { backgroundColor: card }]}>
          <View style={styles.stopsHeading}>
            <View>
              <Text style={[styles.sectionTitle, { color: text }]}>Route stops</Text>
              <Text style={[styles.sectionSubtitle, { color: muted }]}>Estimated arrival at each stop</Text>
            </View>
            <Ionicons name="git-branch-outline" size={20} color="#6A11CB" />
          </View>
          {stops.length === 0 ? (
            <Text style={[styles.noStops, { color: muted }]}>No stops are listed for this route.</Text>
          ) : stops.map((stop, index) => {
            const isNext = isRunning(bus.status) && stop.name === bus.nextStopName;
            return (
              <View key={stop.id || `${stop.name}-${index}`} style={styles.stopRow}>
                <View style={styles.stopIndicator}>
                  <View style={[styles.stopDot, { backgroundColor: isNext ? '#E67E22' : '#6A11CB' }]} />
                  {index < stops.length - 1 && <View style={styles.stopLine} />}
                </View>
                <View style={styles.stopInfo}>
                  <Text style={[styles.stopName, { color: text }]}>{stop.name}</Text>
                  <Text style={[styles.stopSchedule, { color: muted }]}>{stop.scheduledTime || 'Schedule unavailable'}</Text>
                </View>
                <Text style={[styles.eta, { color: isNext ? '#E67E22' : muted }]}>{estimates[index]}</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Detail({ icon, label, value, text, muted }) {
  return (
    <View style={styles.detail}>
      <View style={styles.detailLabel}>
        <Ionicons name={icon} size={14} color="#6A11CB" />
        <Text style={[styles.labelText, { color: muted }]}>{label}</Text>
      </View>
      <Text style={[styles.detailValue, { color: text }]} numberOfLines={2}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 8 },
  backButton: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingVertical: 6 },
  backText: { color: '#6A11CB', fontSize: 13, fontWeight: '700' },
  headerTitle: { fontSize: 21, fontWeight: '800', marginTop: 4 },
  content: { paddingHorizontal: 16, paddingBottom: 28 },
  mapFrame: { height: 260, borderRadius: 18, overflow: 'hidden', backgroundColor: '#EAF0FF', marginTop: 8 },
  webMap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  webMapTitle: { fontSize: 16, fontWeight: '700', marginTop: 10 },
  webMapCoords: { fontSize: 12, marginTop: 5 },
  mapLabel: { position: 'absolute', top: 12, left: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 14, elevation: 3 },
  liveDot: { width: 7, height: 7, borderRadius: 4, marginRight: 6 },
  mapLabelText: { color: '#263238', fontSize: 9, fontWeight: '800', letterSpacing: 0.4 },
  infoCard: { borderRadius: 16, padding: 16, marginTop: 14, elevation: 2 },
  busHeading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  busName: { fontSize: 19, fontWeight: '800' },
  busNumber: { fontSize: 12, marginTop: 3 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14 },
  statusText: { fontSize: 10, fontWeight: '700' },
  routeName: { fontSize: 13, fontWeight: '600', marginTop: 10 },
  divider: { height: 1, backgroundColor: 'rgba(130,140,150,0.2)', marginVertical: 14 },
  detailRow: { flexDirection: 'row', gap: 14 },
  detail: { flex: 1 },
  detailLabel: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  labelText: { fontSize: 9, fontWeight: '700', letterSpacing: 0.4 },
  detailValue: { fontSize: 12, fontWeight: '700', marginTop: 5 },
  nextStop: { fontSize: 11, marginTop: 12 },
  stopsCard: { borderRadius: 16, padding: 16, marginTop: 14, elevation: 2 },
  stopsHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  sectionTitle: { fontSize: 16, fontWeight: '800' },
  sectionSubtitle: { fontSize: 11, marginTop: 3 },
  noStops: { fontSize: 12, paddingVertical: 8 },
  stopRow: { minHeight: 55, flexDirection: 'row', alignItems: 'center' },
  stopIndicator: { width: 22, height: 55, alignItems: 'center' },
  stopDot: { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
  stopLine: { width: 2, flex: 1, backgroundColor: '#D9DDE5', marginTop: 3 },
  stopInfo: { flex: 1, paddingLeft: 8 },
  stopName: { fontSize: 13, fontWeight: '700' },
  stopSchedule: { fontSize: 10, marginTop: 3 },
  eta: { fontSize: 11, fontWeight: '800', marginLeft: 8 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyText: { fontWeight: '700', marginTop: 12 },
});
