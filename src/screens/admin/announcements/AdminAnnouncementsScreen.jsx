import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView,
  TextInput, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../../context/AppContext.jsx';
import { AppTheme } from '../../../core/theme/appTheme';

export default function AdminAnnouncementsScreen({ navigation }) {
  const { announcements, isAdmin, isDarkMode, createAnnouncement, deleteAnnouncement } = useApp();
  const isDark = isDarkMode;
  const text = isDark ? '#fff' : '#2C3E50';
  const cardBg = isDark ? '#1B1D2A' : '#fff';

  const [message, setMessage] = useState('');
  const [title, setTitle] = useState('Notice');
  const [type, setType] = useState('info');

  useEffect(() => {
    if (!isAdmin) navigation.replace('Home');
  }, [isAdmin, navigation]);

  const onCreate = async () => {
    if (!message) {
      Alert.alert('Validation', 'Announcement message is required.');
      return;
    }
    const res = await createAnnouncement({ message, title, type });
    if (res.success) {
      setMessage(''); setTitle('Notice'); setType('info');
    } else {
      Alert.alert('Error', res.error || 'Failed to publish announcement.');
    }
  };

  const onDelete = async (id) => {
    const confirmed = await new Promise(r => Alert.alert(
      'Delete Announcement',
      'Are you sure you want to delete this announcement?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => r(true) },
      ]
    ));
    if (!confirmed) return;
    const res = await deleteAnnouncement(id);
    if (!res.success) Alert.alert('Error', res.error || 'Failed to delete announcement.');
  };

  const typeColors = { info: '#3498DB', warning: '#E67E22', success: '#2ECC71', error: '#E74C3C' };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? '#0F111E' : '#F7F9FC' }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 4 }}>
            <Ionicons name="chevron-back" size={24} color={isDark ? '#fff' : '#2C3E50'} />
          </TouchableOpacity>
          <Text style={{ fontSize: 20, fontWeight: '700', color: text }}>Announcements</Text>
          <TouchableOpacity onPress={() => navigation.replace('AdminDashboard')} style={{ padding: 4 }}>
            <Ionicons name="home" size={24} color={isDark ? '#fff' : '#2C3E50'} />
          </TouchableOpacity>
        </View>

        <LinearGradient colors={AppTheme.primaryGradient} style={styles.hero}>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>NOTICE BOARD</Text>
          <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 6 }}>Manage Announcements</Text>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 4 }}>Publish and remove notices for students and drivers</Text>
        </LinearGradient>

        <View style={[styles.formCard, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
          <Text style={[styles.section, { color: isDark ? '#888' : '#666' }]}>PUBLISH NEW ANNOUNCEMENT</Text>
          <View style={{ marginBottom: 12 }}>
            <Text style={[styles.label, { color: isDark ? '#9AA0A6' : '#666' }]}>Title</Text>
            <TextInput value={title} onChangeText={setTitle} placeholder="e.g. Important Notice" style={[styles.input, { backgroundColor: isDark ? '#151726' : '#f8f9fa' }]} />
          </View>
          <View style={{ marginBottom: 12 }}>
            <Text style={[styles.label, { color: isDark ? '#9AA0A6' : '#666' }]}>Message</Text>
            <TextInput value={message} onChangeText={setMessage} placeholder="Type your announcement here..." style={[styles.input, { backgroundColor: isDark ? '#151726' : '#f8f9fa' }]} />
          </View>
          <View style={{ marginBottom: 12 }}>
            <Text style={[styles.label, { color: isDark ? '#9AA0A6' : '#666' }]}>Type</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {['info', 'warning', 'success'].map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.typeChip, t === type && { backgroundColor: typeColors[t], borderColor: typeColors[t] }]}
                  onPress={() => setType(t)}
                >
                  <Text style={{ color: t === type ? '#fff' : '#666', fontSize: 10, fontWeight: '800' }}>{t.toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <TouchableOpacity style={styles.btn} onPress={onCreate}>
            <Text style={styles.btnText}>PUBLISH ANNOUNCEMENT</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.section, { color: isDark ? '#888' : '#666', marginTop: 20 }]}>ACTIVE NOTICES ({announcements.length})</Text>
        {announcements.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="mail-outline" size={48} color="#9AA0A6" />
            <Text style={styles.emptyText}>No announcements published.</Text>
          </View>
        ) : (
          announcements.map((a, index) => {
            const displayText = typeof a === 'string' ? a : a.message;
            const displayTitle = typeof a === 'string' ? 'Notice' : (a.title || 'Notice');
            const displayType = typeof a === 'string' ? 'info' : (a.type || 'info');
            const id = typeof a === 'string' ? `ann_${index}` : (a.id || `ann_${index}`);
            return (
              <View key={id} style={[styles.annCard, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
                <View style={styles.annRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.annTitle, { color: text }]}>{displayTitle}</Text>
                    <Text style={[styles.annBody, { color: text }]}>{displayText}</Text>
                  </View>
                  <View style={styles.annMeta}>
                    <Text style={[styles.typePill, { backgroundColor: typeColors[displayType] + '1A', borderColor: typeColors[displayType] + '4D' }]}>{displayType.toUpperCase()}</Text>
                    <TouchableOpacity style={styles.iconBtn} onPress={() => onDelete(id)}>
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
  typeChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, borderWidth: 1 },
  btn: { backgroundColor: '#6A11CB', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { color: '#888', fontSize: 14, marginTop: 12 },
  annCard: { borderRadius: 14, padding: 14, borderWidth: 1, marginBottom: 10 },
  annRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  annTitle: { fontSize: 14, fontWeight: '800' },
  annBody: { fontSize: 12, marginTop: 4 },
  annMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  typePill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, borderWidth: 1 },
  iconBtn: { padding: 8, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.03)' },
});