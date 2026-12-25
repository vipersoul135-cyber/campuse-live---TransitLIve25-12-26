import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView,
  TextInput, Alert, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../../context/AppContext.jsx';
import { AppTheme } from '../../../core/theme/appTheme';

export default function AdminBusesScreen({ navigation }) {
  const { buses, routes, isAdmin, isDarkMode, createBus, updateBus, deleteBus } = useApp();
  const isDark = isDarkMode;
  const text = isDark ? '#fff' : '#2C3E50';
  const cardBg = isDark ? '#1B1D2A' : '#fff';

  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [routeId, setRouteId] = useState('');
  const [routeName, setRouteName] = useState('');
  [isAdmin];

  useEffect(() => {
    if (!isAdmin) navigation.replace('Home');
  }, [isAdmin, navigation]);

  const statuses = ['not_started', 'live', 'at_stop', 'delayed', 'offline'];

  const onCreate = async () => {
    if (!name || !number || !routeId) {
      Alert.alert('Validation', 'Bus name, number and route are required.');
      return;
    }
    const res = await createBus({ name, number, routeId, routeName });
    if (res.success) {
      setName(''); setNumber(''); setRouteId(''); setRouteName('');
    } else {
      Alert.alert('Error', res.error || 'Failed to create bus.');
    }
  };

  const onUpdate = async (bus) => {
    const newName = prompt('Bus name', bus.name);
    if (newName === null) return;
    const newNumber = prompt('Bus number', bus.number);
    if (newNumber === null) return;
    const res = await updateBus(bus.id, { name: newName, number: newNumber });
    if (!res.success) Alert.alert('Error', res.error || 'Failed to update bus.');
  };

  const onDelete = async (bus) => {
    const confirmed = await new Promise(r => Alert.alert(
      'Delete Bus',
      `Are you sure you want to delete ${bus.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => r(true) },
      ]
    ));
    if (!confirmed) return;
    const res = await deleteBus(bus.id);
    if (!res.success) Alert.alert('Error', res.error || 'Failed to delete bus.');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? '#0F111E' : '#F7F9FC' }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 4 }}>
            <Ionicons name="chevron-back" size={24} color={isDark ? '#fff' : '#2C3E50'} />
          </TouchableOpacity>
          <Text style={{ fontSize: 20, fontWeight: '700', color: text }}>Manage Buses</Text>
          <TouchableOpacity onPress={() => navigation.replace('AdminDashboard')} style={{ padding: 4 }}>
            <Ionicons name="home" size={24} color={isDark ? '#fff' : '#2C3E50'} />
          </TouchableOpacity>
        </View>

        <LinearGradient colors={AppTheme.primaryGradient} style={styles.hero}>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>FLEET MANAGEMENT</Text>
          <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 6 }}>Bus Registry</Text>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 4 }}>Add, edit and remove college buses</Text>
        </LinearGradient>

        <View style={[styles.formCard, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
          <Text style={[styles.section, { color: isDark ? '#888' : '#666' }]}>ADD NEW BUS</Text>
          <View style={{ marginBottom: 12 }}>
            <Text style={[styles.label, { color: isDark ? '#9AA0A6' : '#666' }]}>Bus Name</Text>
            <TextInput value={name} onChangeText={setName} placeholder="e.g. BUS 13" style={[styles.input, { backgroundColor: isDark ? '#151726' : '#f8f9fa' }]} />
          </View>
          <View style={{ marginBottom: 12 }}>
            <Text style={[styles.label, { color: isDark ? '#9AA0A6' : '#666' }]}>Bus Number (Plate)</Text>
            <TextInput value={number} onChangeText={setNumber} placeholder="e.g. TN 48 AM 1013" style={[styles.input, { backgroundColor: isDark ? '#151726' : '#f8f9fa' }]} />
          </View>
          <View style={{ marginBottom: 12 }}>
            <Text style={[styles.label, { color: isDark ? '#9AA0A6' : '#666' }]}>Assigned Route ID</Text>
            <TextInput value={routeId} onChangeText={setRouteId} placeholder="e.g. r1" style={[styles.input, { backgroundColor: isDark ? '#151726' : '#f8f9fa' }]} />
          </View>
          <View style={{ marginBottom: 12 }}>
            <Text style={[styles.label, { color: isDark ? '#9AA0A6' : '#666' }]}>Route Name</Text>
            <TextInput value={routeName} onChangeText={setRouteName} placeholder="e.g. Trichy Central → College" style={[styles.input, { backgroundColor: isDark ? '#151726' : '#f8f9fa' }]} />
          </View>
          <TouchableOpacity style={styles.btn} onPress={onCreate}>
            <Text style={styles.btnText}>ADD BUS</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.section, { color: isDark ? '#888' : '#666', marginTop: 20 }]}>CURRENT FLEET ({buses.length})</Text>
        {buses.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="bus-outline" size={48} color="#9AA0A6" />
            <Text style={styles.emptyText}>No buses in the fleet.</Text>
          </View>
        ) : (
          buses.map((bus) => (
            <View key={bus.id} style={[styles.busCard, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
              <View style={styles.busRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.busName, { color: text }]}>{bus.name}</Text>
                  <Text style={[styles.busMeta, { color: isDark ? '#9AA0A6' : '#666' }]}>{bus.number} · {bus.routeName || 'No route'}</Text>
                </View>
                <View style={styles.busStatus}>
                  <Text style={[styles.statusText, { color: bus.status === 'live' ? '#2ECC71' : bus.status === 'at_stop' ? '#3498DB' : bus.status === 'delayed' ? '#E67E22' : '#95A5A6' }]}>{bus.status}</Text>
                </View>
                <View style={styles.busActions}>
                  <TouchableOpacity style={styles.iconBtn} onPress={() => onUpdate(bus)}>
                    <Ionicons name="create" size={18} color="#6A11CB" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.iconBtn} onPress={() => onDelete(bus)}>
                    <Ionicons name="trash-outline" size={18} color="#E74C3C" />
                  </TouchableOpacity>
                </View>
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
  busCard: { borderRadius: 14, padding: 14, borderWidth: 1, marginBottom: 10 },
  busRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  busName: { fontSize: 15, fontWeight: '800' },
  busMeta: { fontSize: 11, marginTop: 2 },
  busStatus: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.05)' },
  statusText: { fontSize: 10, fontWeight: '800' },
  busActions: { flexDirection: 'row', gap: 8 },
  iconBtn: { padding: 8, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.03)' },
});