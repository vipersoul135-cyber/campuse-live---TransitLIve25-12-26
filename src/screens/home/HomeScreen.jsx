import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppConstants } from '../../core/constants/appConstants';
import { useApp } from '../../context/AppContext.jsx';

const isRunning = (status) => ['live', 'at_stop', 'delayed'].includes(status);

const QuickLink = ({ label, icon, onPress, isDark }) => (
  <TouchableOpacity onPress={onPress} style={[styles.quickLink, { backgroundColor: isDark ? '#1B1D2A' : '#fff', borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#eee' }]}>
    <Ionicons name={icon} size={20} color="#6A11CB" />
    <Text style={[styles.quickLinkText, { color: isDark ? '#fff' : '#2C3E50' }]}>{label}</Text>
  </TouchableOpacity>
);

export default function HomeScreen({ navigation }) {
  const { buses, ready, isDarkMode } = useApp();
  const [query, setQuery] = useState('');
  const isDark = isDarkMode;
  const background = isDark ? '#0F111E' : '#F7F9FC';
  const card = isDark ? '#1B1D2A' : '#FFFFFF';
  const text = isDark ? '#FFFFFF' : '#263238';
  const muted = isDark ? '#A0A7B4' : '#74808B';

  const filteredBuses = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return buses;
    return buses.filter((bus) =>
      [bus.name, bus.number, bus.routeName].some((value) =>
        String(value || '').toLowerCase().includes(search)
      )
    );
  }, [buses, query]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <LinearGradient colors={['#4A00E0', '#8E2DE2']} style={styles.hero}>
          <View style={styles.logoCircle}>
            <Ionicons name="bus" size={38} color="#fff" />
          </View>
          <Text style={styles.brand}>{AppConstants.appName}</Text>
          <Text style={styles.college}>{AppConstants.collegeName}</Text>
          <Text style={styles.heroCaption}>Live college bus tracking</Text>
        </LinearGradient>

        <View style={styles.content}>
          <Text style={[styles.heading, { color: text }]}>Select Your Bus</Text>
          <Text style={[styles.subheading, { color: muted }]}>
            Choose a bus to view its live location and route.
          </Text>

          <View style={[styles.searchBox, { backgroundColor: card }]}>
            <Ionicons name="search" size={20} color="#6A11CB" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search bus or route"
              placeholderTextColor={muted}
              autoCapitalize="none"
              returnKeyType="search"
              style={[styles.searchInput, { color: text }]}
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')} accessibilityLabel="Clear search">
                <Ionicons name="close-circle" size={20} color={muted} />
              </TouchableOpacity>
            )}
          </View>

          <View style={[styles.quickLinks, { backgroundColor: card }]}>
            <Text style={[styles.quickLinksTitle, { color: text }]}>Quick Links</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
              <QuickLink label="Live Buses" icon="navigate" onPress={() => navigation.navigate('Live')} isDark={isDark} />
              <QuickLink label="My Bus" icon="star" onPress={() => navigation.navigate('MyBus')} isDark={isDark} />
              <QuickLink label="Search" icon="search" onPress={() => navigation.navigate('Search')} isDark={isDark} />
              <QuickLink label="Timetable" icon="calendar" onPress={() => navigation.navigate('Timetable')} isDark={isDark} />
              <QuickLink label="Profile" icon="person" onPress={() => navigation.navigate('Profile')} isDark={isDark} />
            </View>
          </View>

          {buses.length > 0 && !buses.some((bus) => isRunning(bus.status)) && (
            <View style={[styles.notice, { backgroundColor: card }]}>
              <Ionicons name="information-circle-outline" size={18} color="#E67E22" />
              <Text style={[styles.noticeText, { color: muted }]}>No buses are running right now.</Text>
            </View>
          )}

          {!ready ? (
            <View style={styles.emptyState}>
              <ActivityIndicator color="#6A11CB" />
              <Text style={[styles.emptyText, { color: muted }]}>Loading buses...</Text>
            </View>
          ) : filteredBuses.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="bus-outline" size={36} color="#9AA0A6" />
              <Text style={[styles.emptyTitle, { color: text }]}>
                {buses.length === 0 ? 'No buses are running right now.' : 'No buses match your search.'}
              </Text>
              <Text style={[styles.emptyText, { color: muted }]}>
                {buses.length === 0 ? 'Please check back later.' : 'Try another bus number or route name.'}
              </Text>
            </View>
          ) : (
            <View style={styles.busList}>
              {filteredBuses.map((bus) => {
                const running = isRunning(bus.status);
                return (
                  <TouchableOpacity
                    key={bus.id}
                    accessibilityRole="button"
                    accessibilityLabel={`View ${bus.name}, ${bus.routeName}`}
                    onPress={() => navigation.navigate('BusDetails', { busId: bus.id })}
                    style={[styles.busCard, { backgroundColor: card }]}
                    activeOpacity={0.82}
                  >
                    <View style={styles.busIcon}>
                      <Ionicons name="bus" size={22} color="#6A11CB" />
                    </View>
                    <View style={styles.busInfo}>
                      <View style={styles.busTitleRow}>
                        <Text style={[styles.busName, { color: text }]}>{bus.name}</Text>
                        <View style={[styles.statusBadge, { backgroundColor: running ? '#E6F7EE' : '#F0F1F4' }]}>
                          <View style={[styles.statusDot, { backgroundColor: running ? '#20A464' : '#8A929C' }]} />
                          <Text style={[styles.statusText, { color: running ? '#16804D' : '#68717D' }]}>
                            {running ? 'Running' : 'Not Started'}
                          </Text>
                        </View>
                      </View>
                      <Text style={[styles.busNumber, { color: muted }]}>{bus.number}</Text>
                      <Text style={[styles.routeName, { color: muted }]} numberOfLines={1}>
                        {bus.routeName}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={muted} />
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: background }]}>
        <TouchableOpacity
          style={[styles.loginLink, { backgroundColor: card }]}
          onPress={() => navigation.navigate('Login', { role: 'driver' })}
        >
          <Ionicons name="car-outline" size={16} color="#6A11CB" />
          <Text style={styles.loginLinkText}>Driver Login</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.loginLink, { backgroundColor: card }]}
          onPress={() => navigation.navigate('Login', { role: 'admin' })}
        >
          <Ionicons name="shield-checkmark-outline" size={16} color="#6A11CB" />
          <Text style={styles.loginLinkText}>Admin Login</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 12 },
  hero: { alignItems: 'center', paddingTop: 24, paddingBottom: 28, paddingHorizontal: 20, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  logoCircle: { width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.35)' },
  brand: { color: '#fff', fontSize: 21, fontWeight: '900', letterSpacing: 1.7, marginTop: 12 },
  college: { color: 'rgba(255,255,255,0.92)', fontSize: 10, fontWeight: '700', textAlign: 'center', marginTop: 5 },
  heroCaption: { color: 'rgba(255,255,255,0.78)', fontSize: 12, marginTop: 10 },
  content: { paddingHorizontal: 18, paddingTop: 22 },
  heading: { fontSize: 23, fontWeight: '800' },
  subheading: { fontSize: 13, marginTop: 5, marginBottom: 16 },
  searchBox: { minHeight: 50, borderRadius: 14, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', elevation: 2 },
  searchInput: { flex: 1, fontSize: 14, paddingVertical: 12, marginLeft: 10 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, padding: 12, borderRadius: 12 },
  noticeText: { fontSize: 12, fontWeight: '600' },
  busList: { gap: 10, marginTop: 16 },
  busCard: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 16, elevation: 2 },
  busIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(106,17,203,0.10)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  busInfo: { flex: 1 },
  busTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  busName: { fontSize: 15, fontWeight: '800', flexShrink: 1 },
  busNumber: { fontSize: 11, marginTop: 3 },
  routeName: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 12 },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginRight: 5 },
  statusText: { fontSize: 10, fontWeight: '700' },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40, paddingHorizontal: 20 },
  emptyTitle: { fontSize: 14, fontWeight: '700', marginTop: 12, textAlign: 'center' },
  emptyText: { fontSize: 12, marginTop: 8, textAlign: 'center' },
  quickLinks: { marginTop: 18, paddingHorizontal: 2 },
  quickLinksTitle: { fontSize: 11, fontWeight: '800', letterSpacing: 1, marginBottom: 8, color: '#666' },
  quickLink: { width: 76, paddingVertical: 10, borderRadius: 12, borderWidth: 1, alignItems: 'center', flexDirection: 'column', justifyContent: 'center', gap: 6 },
  quickLinkText: { fontSize: 10, fontWeight: '800', textAlign: 'center', marginTop: 2 },
  footer: { flexDirection: 'row', paddingHorizontal: 18, paddingTop: 8, paddingBottom: 12, gap: 10 },
  loginLink: { flex: 1, minHeight: 42, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, elevation: 1 },
  loginLinkText: { color: '#6A11CB', fontSize: 12, fontWeight: '700' },
});
