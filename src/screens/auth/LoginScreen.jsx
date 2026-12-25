import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { AppConstants } from '../../core/constants/appConstants';
import { useApp } from '../../context/AppContext.jsx';

export default function LoginScreen({ navigation, route }) {
  const { buses, signInDriverWithPhone, signInAdmin, isDarkMode } = useApp();
  const isDark = isDarkMode;
  const [tab, setTab] = useState(route.params?.role === 'admin' ? 1 : 0);
  const [driverPhone, setDriverPhone] = useState('');
  const [selectedBusId, setSelectedBusId] = useState(buses[0]?.id || 'b1');
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPass, setShowAdminPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setTab(route.params?.role === 'admin' ? 1 : 0);
    setError(null);
  }, [route.params?.role]);

  const onLogin = async () => {
    setLoading(true);
    setError(null);
    const result = tab === 0
      ? await signInDriverWithPhone({ busId: selectedBusId, phone: driverPhone })
      : await signInAdmin(adminUsername, adminPassword);

    setLoading(false);
    if (result.success) {
      navigation.replace(tab === 0 ? 'DriverDashboard' : 'AdminDashboard');
    } else {
      setError(result.errorMessage || 'Authentication failed. Please check your credentials.');
    }
  };

  const cardBg = isDark ? '#1B1D2C' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#222';
  const subColor = isDark ? '#9AA0A6' : '#666';

  return (
    <View style={{ flex: 1, backgroundColor: isDark ? '#0F111A' : '#F7F8FC' }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} bounces={false} keyboardShouldPersistTaps="handled">
        <LinearGradient colors={['#4A00E0', '#8E2DE2']} style={styles.header}>
          <SafeAreaView>
            <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 10 }}>
              <View style={styles.logoCircle}><Ionicons name="bus" size={42} color="#fff" /></View>
              <Text style={styles.appName}>{AppConstants.appName}</Text>
              <Text style={styles.college}>{AppConstants.collegeName}</Text>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <TouchableOpacity style={styles.backLink} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={18} color="#6A11CB" />
          <Text style={styles.backText}>Back to bus selection</Text>
        </TouchableOpacity>

        <View style={styles.tabWrap}>
          <View style={[styles.tabBar, { backgroundColor: cardBg }]}>
            {['DRIVER', 'ADMIN'].map((label, index) => {
              const active = tab === index;
              return (
                <TouchableOpacity
                  key={label}
                  style={[styles.tabItem, active && styles.tabActive]}
                  onPress={() => { setTab(index); setError(null); }}
                >
                  <Ionicons name={index === 0 ? 'car' : 'shield-checkmark'} size={15} color={active ? '#fff' : subColor} />
                  <Text style={[styles.tabText, { color: active ? '#fff' : subColor }]}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={{ paddingHorizontal: 20 }}>
          {tab === 0 ? (
            <View>
              <RoleHeader icon="car" title="Driver GPS Broadcast" subtitle="Select your assigned bus and enter your mobile number" textColor={textColor} subColor={subColor} />
              <Text style={[styles.inputLabel, { color: subColor }]}>Assigned Bus</Text>
              <View style={[styles.pickerBox, { backgroundColor: cardBg, borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.1)' }]}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 8 }}>
                  {buses.map((bus) => {
                    const active = selectedBusId === bus.id;
                    return (
                      <TouchableOpacity key={bus.id} onPress={() => setSelectedBusId(bus.id)} style={[styles.busChip, active && styles.busChipActive]}>
                        <Text style={{ color: active ? '#fff' : textColor, fontWeight: '700', fontSize: 12 }}>{bus.name}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
              <Text style={[styles.helperText, { color: subColor }]}>Selected route: {buses.find((bus) => bus.id === selectedBusId)?.routeName || ''}</Text>
              <View style={{ height: 10 }} />
              <LabeledInput label="Driver Mobile Phone Number" icon="call" placeholder="Enter your mobile number" value={driverPhone} onChangeText={setDriverPhone} isDark={isDark} keyboardType="phone-pad" />
              <View style={styles.gpsNote}>
                <Ionicons name="navigate" size={18} color="#2575FC" />
                <Text style={styles.gpsNoteText}>Your assigned bus is verified before GPS updates are accepted.</Text>
              </View>
            </View>
          ) : (
            <View>
              <RoleHeader icon="shield-checkmark" title="Admin Console Access" subtitle="Sign in to manage the college fleet" textColor={textColor} subColor={subColor} />
              <LabeledInput label="Admin Username" icon="shield" placeholder="Enter admin username" value={adminUsername} onChangeText={setAdminUsername} isDark={isDark} />
              <View style={{ height: 16 }} />
              <LabeledInput label="Password" icon="lock-closed" placeholder="Enter admin password" value={adminPassword} onChangeText={setAdminPassword} isDark={isDark} secure={!showAdminPass} onToggleSecure={() => setShowAdminPass((show) => !show)} />
            </View>
          )}

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color="#E74C3C" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <TouchableOpacity onPress={onLogin} disabled={loading} style={{ marginTop: 20 }}>
            <LinearGradient colors={['#6A11CB', '#2575FC']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.loginBtn}>
              <Text style={styles.loginBtnText}>{loading ? 'PLEASE WAIT...' : tab === 0 ? 'LOGIN & START GPS TRACKING' : 'LOGIN AS ADMIN'}</Text>
              {!loading && <Ionicons name="arrow-forward" size={18} color="#fff" style={{ marginLeft: 8 }} />}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

function RoleHeader({ icon, title, subtitle, textColor, subColor }) {
  return (
    <View style={{ flexDirection: 'row', marginTop: 12, marginBottom: 20 }}>
      <View style={styles.roleIcon}><Ionicons name={icon} size={22} color="#6A11CB" /></View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={{ fontWeight: '800', fontSize: 15, color: textColor }}>{title}</Text>
        <Text style={{ fontSize: 11, color: subColor, marginTop: 2 }}>{subtitle}</Text>
      </View>
    </View>
  );
}

function LabeledInput({ label, icon, placeholder, value, onChangeText, isDark, secure, onToggleSecure, keyboardType }) {
  return (
    <View>
      <Text style={{ color: isDark ? '#9AA0A6' : '#666', fontSize: 13, fontWeight: '500', marginBottom: 6 }}>{label}</Text>
      <View style={[styles.inputWrap, { backgroundColor: isDark ? '#1B1D2C' : '#fff', borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.1)' }]}>
        <Ionicons name={icon} size={20} color="#6A11CB" style={{ marginRight: 10 }} />
        <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={isDark ? '#666' : '#999'} secureTextEntry={!!secure} keyboardType={keyboardType || 'default'} autoCapitalize="none" style={{ flex: 1, color: isDark ? '#fff' : '#222', fontSize: 14, fontWeight: '600', paddingVertical: 12 }} />
        {onToggleSecure ? (
          <TouchableOpacity onPress={onToggleSecure}><Ionicons name={secure ? 'eye-off' : 'eye'} size={20} color={isDark ? '#9AA0A6' : '#666'} /></TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingBottom: 24, borderBottomLeftRadius: 36, borderBottomRightRadius: 36 },
  logoCircle: { padding: 16, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)' },
  appName: { color: '#fff', fontSize: 22, fontWeight: '900', letterSpacing: 2, marginTop: 12 },
  college: { color: 'rgba(255,255,255,0.9)', fontSize: 11, fontWeight: '600', marginTop: 4, textAlign: 'center', paddingHorizontal: 20 },
  backLink: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 14 },
  backText: { color: '#6A11CB', fontSize: 12, fontWeight: '700' },
  tabWrap: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  tabBar: { flexDirection: 'row', borderRadius: 26, padding: 4, elevation: 4, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  tabItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 22, gap: 6 },
  tabActive: { backgroundColor: '#6A11CB' },
  tabText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  roleIcon: { padding: 8, backgroundColor: 'rgba(106,17,203,0.12)', borderRadius: 10 },
  inputLabel: { fontSize: 13, fontWeight: '500', marginBottom: 6 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 16, paddingHorizontal: 16 },
  pickerBox: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 10 },
  busChip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, backgroundColor: 'rgba(106,17,203,0.08)', marginRight: 8 },
  busChipActive: { backgroundColor: '#6A11CB' },
  helperText: { fontSize: 11, marginTop: 8, marginLeft: 4 },
  gpsNote: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: 'rgba(37,117,252,0.08)', padding: 12, borderRadius: 12, marginTop: 14, gap: 10 },
  gpsNoteText: { flex: 1, fontSize: 11, color: '#1B3B6F', fontWeight: '600' },
  errorBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(231,76,60,0.1)', padding: 12, borderRadius: 12, marginTop: 16, gap: 8, borderWidth: 1, borderColor: 'rgba(231,76,60,0.3)' },
  errorText: { flex: 1, color: '#E74C3C', fontSize: 12, fontWeight: '600' },
  loginBtn: { paddingVertical: 16, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  loginBtnText: { color: '#fff', fontWeight: '800', fontSize: 14, letterSpacing: 1 },
});
