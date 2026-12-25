import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView,
  TextInput, Alert, KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../../context/AppContext.jsx';
import { AppTheme } from '../../../core/theme/appTheme';

export default function AdminStopsScreen({ route, navigation }) {
  const { routes, isAdmin, isDarkMode, createStop, updateStop, deleteStop } = useApp();
  const { routeId } = route.params || {};
  const isDark = isDarkMode;
  const text = isDark ? '#fff' : '#2C3E50';
  const cardBg = isDark ? '#1B1D2A' : '#fff';

  const routeInfo = routes.find(r => r.id === routeId);
  const stops = routeInfo?.stops?.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0)) || [];

  const [stopName, setStopName] = useState('');
  const [stopLat, setStopLat] = useState('');
  const [stopLng, setStopLng] = useState('');
  const [stopTime, setStopTime] = useState('');

  useEffect(() => {
    if (!isAdmin) navigation.replace('Home');
    if (!routeId) navigation.replace('AdminRoutes');
  }, [isAdmin, routeId, navigation]);

  const onCreate = async () => {
    if (!stopName || !stopLat || !stopLng) {
      Alert.alert('Validation', 'Stop name, latitude and longitude are required.');
      return;
    }
    const lat = Number(stopLat);
    const lng = Number(stopLng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      Alert.alert('Validation', 'Enter valid coordinates.');
      return;
    }
    const res = await createStop({
      routeId,
      name: stopName,
      latitude: lat,
      longitude: lng,
      scheduledTime: stopTime,
    });
    if (res.success) {
      setStopName(''); setStopLat(''); setStopLng(''); setStopTime('');
    } else {
      Alert.alert('Error', res.error || 'Failed to add stop.');
    }
  };

  const onDelete = async (stop) => {
    const confirmed = await new Promise(r => Alert.alert(
      'Delete Stop',
      `Remove ${stop.name} from this route?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => r(true) },
      ]
    ));
    if (!confirmed) return;
    const res = await deleteStop(routeId, stop.id);
    if (!res.success) Alert.alert('Error', res.error || 'Failed to delete stop.');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? '#0F111E' : '#F7F9FC' }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 4 }}>
            <Ionicons name="chevron-back" size={24} color={isDark ? '#fff' : '#2C3E50'} />
          </TouchableOpacity>
          <Text style={{ fontSize: 20, fontWeight: '700', color: text }}>Manage Stops</Text>
          <TouchableOpacity onPress={() => navigation.replace('AdminRoutes')} style={{ padding: 4 }}>
            <Ionicons name="home" size={24} color={isDark ? '#fff' : '#2C3E50'} />
          </TouchableOpacity>
        </View>

        <LinearGradient colors={AppTheme.primaryGradient} style={styles.hero}>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>STOP MANAGEMENT</Text>
          <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 6 }}>{routeInfo?.name || 'Route Stops'}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 4 }}>Add and remove bus stops for this route</Text>
        </LinearGradient>

        <View style={[styles.formCard, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
          <Text style={[styles.section, { color: isDark ? '#888' : '#666' }]}>ADD NEW STOP</Text>
          <View style={{ marginBottom: 12 }}>
            <Text style={[styles.label, { color: isDark ? '#9AA0A6' : '#666' }]}>Stop Name</Text>
            <TextInput value={stopName} onChangeText={setStopName} placeholder="e.g. College Main Gate" style={[styles.input, { backgroundColor: isDark ? '#151726' : '#f8f9fa' }]} />
          </View>
          <View style={{ marginBottom: 12, flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: isDark ? '#9AA0A6' : '#666' }]}>Latitude</Text>
              <TextInput value={stopLat} onChangeText={setStopLat} placeholder="11.2335" keyboardType="numeric" style={[styles.input, { backgroundColor: isDark ? '#151726' : '#f8f9fa' }]} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: isDark ? '#9AA0A6' : '#666' }]}>Longitude</Text>
              <TextInput value={stopLng} onChangeText={setStopLng} placeholder="78.8778" keyboardType="numeric" style={[styles.input, { backgroundColor: isDark ? '#151726' : '#f8f9fa' }]} />
            </View>
          </View>
          <View style={{ marginBottom: 12 }}>
            <Text style={[styles.label, { color: isDark ? '#9AA0A6' : '#666' }]}>Scheduled Time</Text>
            <TextInput value={stopTime} onChangeText={setStopTime} placeholder="e.g. 08:15 AM" style={[styles.input, { backgroundColor: isDark ? '#151726' : '#f8f9fa' }]} />
          </View>
          <TouchableOpacity style={styles.btn} onPress={onCreate}>
            <Text style={styles.btnText}>ADD STOP</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.section, { color: isDark ? '#888' : '#666', marginTop: 20 }]}>STOPS ({stops.length})</Text>
        {stops.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="location-off" size={48} color="#9AA0A6" />
            <Text style={styles.emptyText}>No stops added for this route yet.</Text>
          </View>
        ) : (
          stops.map((stop, index) => (
            <View key={stop.id || index} style={[styles.stopCard, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
              <View style={styles.stopRow}>
                <View style={styles.stopNumber}>{index + 1}</View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.stopName, { color: text }]}>{stop.name}</Text>
                  <Text style={[styles.stopMeta, { color: isDark ? '#9AA0A6' : '#666' }]}>{stop.scheduledTime || 'No schedule'} · {stop.latitude.toFixed(4)}, {stop.longitude.toFixed(4)}</Text>
                </View>
                <TouchableOpacity style={styles.iconBtn} onPress={() => onDelete(stop)}>
                  <Ionicons name="trash-outline" size={18} color="#E74C3C" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: 20, padding: 20, marginBottom: 16 },
  formCard: { borderRadius: 16, padding: 16, borderWidth: 1, marginBottom: 16 },
  section: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 10, marginTop: 4 },
  label: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5, marginBottom: 6 },
  input: { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 13 },
  btn: { backgroundColor: '#6A11CB', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { color: '#888', fontSize: 14, marginTop: 12 },
  stopCard: { borderRadius: 14, padding: 14, borderWidth: 1, marginBottom: 10 },
  stopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stopNumber: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#6A11CB', alignItems: 'center', justifyContent: 'center' },
  stopNumberText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  stopName: { fontSize: 15, fontWeight: '800' },
  stopMeta: { fontSize: 11, marginTop: 2 },
  iconBtn: { padding: 8, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.03)' },
});