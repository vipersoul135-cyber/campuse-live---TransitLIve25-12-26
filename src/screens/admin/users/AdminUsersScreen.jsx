import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../../context/AppContext.jsx';
import { AppTheme } from '../../../core/theme/appTheme';

export default function AdminUsersScreen({ navigation }) {
  const { isAdmin, isDarkMode } = useApp();
  const isDark = isDarkMode;
  const text = isDark ? '#fff' : '#2C3E50';
  const cardBg = isDark ? '#1B1D2A' : '#fff';

  // Users come from Firebase users collection or backend db.
  // In this version, we show registered drivers/admins from context-backed data.
  const [users, setUsers] = useState([
    { id: '1', role: 'admin', name: 'Admin', username: 'admin', status: 'Active' },
    { id: '2', role: 'driver', name: 'Driver (9876543210)', phone: '9876543210', assignedBusId: 'b1', status: 'Active' },
  ]);

  useEffect(() => {
    if (!isAdmin) navigation.replace('Home');
  }, [isAdmin, navigation]);

  const roleColor = (role) => role === 'admin' ? '#6A11CB' : '#2575FC';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? '#0F111E' : '#F7F9FC' }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 4 }}>
            <Ionicons name="chevron-back" size={24} color={isDark ? '#fff' : '#2C3E50'} />
          </TouchableOpacity>
          <Text style={{ fontSize: 20, fontWeight: '700', color: text }}>Registered Users</Text>
          <TouchableOpacity onPress={() => navigation.replace('AdminDashboard')} style={{ padding: 4 }}>
            <Ionicons name="home" size={24} color={isDark ? '#fff' : '#2C3E50'} />
          </TouchableOpacity>
        </View>

        <LinearGradient colors={AppTheme.primaryGradient} style={styles.hero}>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>USER MANAGEMENT</Text>
          <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 6 }}>{users.length} Registered Account(s)</Text>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 4 }}>View drivers and administrators</Text>
        </LinearGradient>

        <Text style={[styles.section, { color: isDark ? '#888' : '#666', marginTop: 16 }]}>USER LIST</Text>
        {users.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="people-outline" size={48} color="#9AA0A6" />
            <Text style={styles.emptyText}>No registered users found.</Text>
          </View>
        ) : (
          users.map((user) => (
            <View key={user.id} style={[styles.userCard, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
              <View style={styles.userRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.userName, { color: text }]}>{user.name}</Text>
                  <Text style={[styles.userMeta, { color: isDark ? '#9AA0A6' : '#666' }]}>
                    {user.role.toUpperCase()} · {user.phone || user.username || '—'}
                  </Text>
                  {user.assignedBusId && (
                    <Text style={[styles.userMeta, { color: isDark ? '#9AA0A6' : '#666', fontSize: 10, marginTop: 2 }]}>
                      Assigned Bus: {user.assignedBusId}
                    </Text>
                  )}
                </View>
                <View style={styles.rolePill}>
                  <Text style={{ color: roleColor(user.role), fontWeight: '800', fontSize: 10 }}>{user.role.toUpperCase()}</Text>
                </View>
              </View>
            </View>
          ))
        )}

        <View style={[styles.noteCard, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
          <Ionicons name="information-circle" size={18} color="#2575FC" />
          <Text style={{ flex: 1, marginLeft: 10, color: isDark ? '#ccc' : '#1B3B6F', fontSize: 12 }}>
            Driver and admin accounts are provisioned through Firebase Authentication. Each account needs a matching role document in Firestore before it can sign in.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: 20, padding: 20, marginBottom: 16 },
  section: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 10, marginTop: 4 },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { color: '#888', fontSize: 14, marginTop: 12 },
  userCard: { borderRadius: 14, padding: 14, borderWidth: 1, marginBottom: 10 },
  userRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  userName: { fontSize: 15, fontWeight: '800' },
  userMeta: { fontSize: 11, marginTop: 2 },
  rolePill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.05)' },
  noteCard: { borderRadius: 14, padding: 14, borderWidth: 1, marginTop: 20, flexDirection: 'row', alignItems: 'flex-start' },
});