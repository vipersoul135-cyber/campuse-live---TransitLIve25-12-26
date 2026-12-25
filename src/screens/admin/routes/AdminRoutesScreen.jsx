import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView,
  TextInput, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../../context/AppContext.jsx';
import { AppTheme } from '../../../core/theme/appTheme';

export default function AdminRoutesScreen({ navigation }) {
  const { routes, buses, isAdmin, isDarkMode, createRoute, updateRoute, deleteRoute } = useApp();
  const isDark = isDarkMode;
  const text = isDark ? '#fff' : '#2C3E50';
  const cardBg = isDark ? '#1B1D2A' : '#fff';

  const [name, setName] = useState('');
  const [startPoint, setStartPoint] = useState('');
  const [endPoint, setEndPoint] = useState('');

  useEffect(() => {
    if (!isAdmin) navigation.replace('Home');
  }, [isAdmin, navigation]);

  const onCreate = async () => {
    if (!name) {
      Alert.alert('Validation', 'Route name is required.');
      return;
    }
    const res = await createRoute({ name, startPoint, endPoint, stops: [] });
    if (res.success) {
      setName(''); setStartPoint(''); setEndPoint('');
    } else {
      Alert.alert('Error', res.error || 'Failed to create route.');
    }
  };

  const onUpdate = async (route) => {
    const newName = prompt('Route name', route.name);
    if (newName === null) return;
    const newStart = prompt('Start point', route.startPoint || '');
    if (newStart === null) return;
    const newEnd = prompt('End point', route.endPoint || '');
    if (newEnd === null) return;
    const res = await updateRoute(route.id, { name: newName, startPoint: newStart, endPoint: newEnd });
    if (!res.success) Alert.alert('Error', res.error || 'Failed to update route.');
  };

  const onDelete = async (route) => {
    const confirmed = await new Promise(r => Alert.alert(
      'Delete Route',
      `Are you sure you want to delete ${route.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => r(true) },
      ]
    ));
    if (!confirmed) return;
    const res = await deleteRoute(route.id);
    if (!res.success) Alert.alert('Error', res.error || 'Failed to delete route.');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? '#0F111E' : '#F7F9FC' }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 4 }}>
            <Ionicons name="chevron-back" size={24} color={isDark ? '#fff' : '#2C3E50'} />
          </TouchableOpacity>
          <Text style={{ fontSize: 20, fontWeight: '700', color: text }}>Manage Routes</Text>
          <TouchableOpacity onPress={() => navigation.replace('AdminDashboard')} style={{ padding: 4 }}>
            <Ionicons name="home" size={24} color={isDark ? '#fff' : '#2C3E50'} />
          </TouchableOpacity>
        </View>

        <LinearGradient colors={AppTheme.primaryGradient} style={styles.hero}>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>ROUTE MANAGEMENT</Text>
          <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 6 }}>College Routes</Text>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 4 }}>Create, edit and remove bus routes</Text>
        </LinearGradient>

        <View style={[styles.formCard, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
          <Text style={[styles.section, { color: isDark ? '#888' : '#666' }]}>ADD NEW ROUTE</Text>
          <View style={{ marginBottom: 12 }}>
            <Text style={[styles.label, { color: isDark ? '#9AA0A6' : '#666' }]}>Route Name</Text>
            <TextInput value={name} onChangeText={setName} placeholder="e.g. Trichy Central → College" style={[styles.input, { backgroundColor: isDark ? '#151726' : '#f8f9fa' }]} />
          </View>
          <View style={{ marginBottom: 12 }}>
            <Text style={[styles.label, { color: isDark ? '#9AA0A6' : '#666' }]}>Start Point</Text>
            <TextInput value={startPoint} onChangeText={setStartPoint} placeholder="e.g. Trichy Central" style={[styles.input, { backgroundColor: isDark ? '#151726' : '#f8f9fa' }]} />
          </View>
          <View style={{ marginBottom: 12 }}>
            <Text style={[styles.label, { color: isDark ? '#9AA0A6' : '#666' }]}>End Point</Text>
            <TextInput value={endPoint} onChangeText={setEndPoint} placeholder="e.g. College" style={[styles.input, { backgroundColor: isDark ? '#151726' : '#f8f9fa' }]} />
          </View>
          <TouchableOpacity style={styles.btn} onPress={onCreate}>
            <Text style={styles.btnText}>ADD ROUTE</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.section, { color: isDark ? '#888' : '#666', marginTop: 20 }]}>ALL ROUTES ({routes.length})</Text>
        {routes.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="git-branch-outline" size={48} color="#9AA0A6" />
            <Text style={styles.emptyText}>No routes defined yet.</Text>
          </View>
        ) : (
          routes.map((route) => {
            const busCount = buses.filter(b => b.routeId === route.id).length;
            return (
              <View key={route.id} style={[styles.routeCard, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
                <View style={styles.routeRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.routeName, { color: text }]}>{route.name}</Text>
                    <Text style={[styles.routeMeta, { color: isDark ? '#9AA0A6' : '#666' }]}>{route.startPoint || '—'} → {route.endPoint || '—'}</Text>
                    <Text style={[styles.routeMeta, { color: isDark ? '#9AA0A6' : '#666', fontSize: 10 }]}>{busCount} bus(es) assigned</Text>
                  </View>
                  <View style={styles.routeActions}>
                    <TouchableOpacity style={styles.iconBtn} onPress={() => onUpdate(route)}>
                      <Ionicons name="create" size={18} color="#6A11CB" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconBtn} onPress={() => onDelete(route)}>
                      <Ionicons name="trash-outline" size={18} color="#E74C3C" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })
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
  routeCard: { borderRadius: 14, padding: 14, borderWidth: 1, marginBottom: 10 },
  routeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  routeName: { fontSize: 15, fontWeight: '800' },
  routeMeta: { fontSize: 11, marginTop: 2 },
  routeActions: { flexDirection: 'row', gap: 8 },
  iconBtn: { padding: 8, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.03)' },
});