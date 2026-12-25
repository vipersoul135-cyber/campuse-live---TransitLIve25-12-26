import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../context/AppContext.jsx';
import { AppTheme } from '../../core/theme/appTheme';

export default function ProfileScreen({ navigation }) {
  const { currentStudent, buses, routes, isDarkMode, toggleDarkMode, notificationsEnabled, toggleNotifications, selectedLanguage, changeLanguage, signOut } = useApp();
  const isDark = isDarkMode;
  const text = isDark ? '#fff' : '#2C3E50';
  const cardBg = isDark ? '#1B1D2A' : '#FFFFFF';

  let myBusName = 'Not Pinned';
  let myStopName = 'Not Pinned';
  if (currentStudent?.selectedBusId) {
    const bus = buses.find(b => b.id === currentStudent.selectedBusId);
    if (bus) {
      myBusName = bus.name;
      const route = routes.find(r => r.id === bus.routeId);
      const stop = route?.stops.find(s => s.id === currentStudent.selectedStopId);
      if (stop) myStopName = stop.name;
    }
  }

  const onLogout = async () => {
    await signOut();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? '#0F111E' : '#F7F9FC' }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        <Text style={[styles.title, { color: text }]}>My Profile</Text>

        <LinearGradient colors={AppTheme.colorfulGradient} style={styles.profileCard}>
          <View style={styles.avatar}><Text style={{ fontSize: 32 }}>👤</Text></View>
          <Text style={styles.name}>{currentStudent?.name || 'Student'}</Text>
          <Text style={styles.reg}>{currentStudent?.regNo || '-'}</Text>
          <View style={styles.deptPill}><Text style={styles.deptText}>{currentStudent?.department || 'Computer Applications (BCA)'}</Text></View>
        </LinearGradient>

        <View style={{ flexDirection: 'row', marginTop: 20, gap: 12 }}>
          <PrefBadge icon="bus" label="MY BUS" value={myBusName} isDark={isDark} />
          <PrefBadge icon="location" label="MY STOP" value={myStopName} isDark={isDark} />
        </View>

        <Text style={[styles.section, { color: isDark ? '#888' : '#666' }]}>⚙️ APPLICATION SETTINGS</Text>
        <View style={[styles.settingsCard, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
          <Row icon="moon" iconColor="#9B59B6" title="Dark Mode Theme" isDark={isDark} text={text}
            right={<Switch value={isDarkMode} onValueChange={toggleDarkMode} trackColor={{ true: '#6A11CB' }} />} />
          <Divider isDark={isDark} />
          <Row icon="notifications" iconColor="#F39C12" title="Push Notifications" isDark={isDark} text={text}
            right={<Switch value={notificationsEnabled} onValueChange={toggleNotifications} trackColor={{ true: '#6A11CB' }} />} />
          <Divider isDark={isDark} />
          <TouchableOpacity onPress={() => changeLanguage(selectedLanguage === 'English' ? 'Tamil (தமிழ்)' : 'English')}>
            <Row icon="language" iconColor="#3498DB" title="App Language" isDark={isDark} text={text}
              right={<Text style={{ color: '#888', fontWeight: '700', fontSize: 12 }}>{selectedLanguage}</Text>} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutText}>LOG OUT FROM PROFILE</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function PrefBadge({ icon, label, value, isDark }) {
  return (
    <View style={{ flex: 1, padding: 12, backgroundColor: isDark ? '#1B1D2A' : '#fff', borderRadius: 14, borderWidth: 1, borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Ionicons name={icon} size={14} color="#6A11CB" />
        <Text style={{ fontSize: 9, fontWeight: '700', color: '#888', marginLeft: 6, letterSpacing: 0.5 }}>{label}</Text>
      </View>
      <Text style={{ fontSize: 13, fontWeight: '800', color: isDark ? '#fff' : '#2C3E50', marginTop: 6 }} numberOfLines={1}>{value}</Text>
    </View>
  );
}

function Row({ icon, iconColor, title, right, text }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={20} color={iconColor} />
      <Text style={{ flex: 1, marginLeft: 14, fontSize: 14, fontWeight: '700', color: text }}>{title}</Text>
      {right}
    </View>
  );
}
function Divider({ isDark }) {
  return <View style={{ height: 1, backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#eee', marginLeft: 50 }} />;
}

const styles = StyleSheet.create({
  title: { fontSize: 20, fontWeight: '700', marginBottom: 16, marginTop: 6 },
  profileCard: { borderRadius: 20, padding: 20, alignItems: 'center' },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  name: { color: '#fff', fontSize: 18, fontWeight: '700', marginTop: 12 },
  reg: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '600', marginTop: 2, letterSpacing: 0.5 },
  deptPill: { marginTop: 12, backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  deptText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  section: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginTop: 24, marginBottom: 12 },
  settingsCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  logoutBtn: { marginTop: 24, backgroundColor: 'rgba(231,76,60,0.1)', paddingVertical: 14, borderRadius: 12, borderWidth: 1, borderColor: '#E74C3C', alignItems: 'center' },
  logoutText: { color: '#E74C3C', fontWeight: '800', fontSize: 14, letterSpacing: 0.5 },
});
