import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../core/theme/appTheme';

export default function RouteTimeline({ stops = [], nextStopName, busStatus }) {
  const status = (busStatus || '').toLowerCase();
  const isLive = status === 'live' || status === 'at_stop' || status === 'delayed';
  const nextIndex = isLive ? stops.findIndex(s => s.name === nextStopName) : -1;

  const stateFor = (index) => {
    if (!isLive) return 'upcoming';
    if (status === 'at_stop' && index === nextIndex) return 'current';
    if (nextIndex === -1) return index === stops.length - 1 ? 'current' : 'completed';
    if (index < nextIndex) return 'completed';
    if (index === nextIndex) return 'next';
    return 'upcoming';
  };

  return (
    <View style={{ paddingVertical: 4 }}>
      {stops.map((stop, index) => {
        const state = stateFor(index);
        const isLast = index === stops.length - 1;
        let dotColor = '#BDC3C7';
        let icon = null;
        if (state === 'completed') { dotColor = AppTheme.liveColor; icon = 'checkmark'; }
        else if (state === 'current') { dotColor = AppTheme.atStopColor; icon = 'bus'; }
        else if (state === 'next') { dotColor = AppTheme.delayedColor; }

        return (
          <View key={stop.id || index} style={styles.row}>
            <View style={styles.left}>
              <View style={[styles.dot, { backgroundColor: state === 'upcoming' ? (dotColor) : dotColor, borderColor: dotColor, opacity: state === 'upcoming' ? 0.4 : 1 }]}>
                {icon ? <Ionicons name={icon} size={10} color="#fff" /> : <View style={styles.innerDot} />}
              </View>
              {!isLast && <View style={[styles.line, { backgroundColor: state === 'completed' ? AppTheme.liveColor : '#D5D8DC' }]} />}
            </View>
            <View style={styles.content}>
              <Text style={[styles.name, { color: state === 'upcoming' ? '#888' : '#2C3E50', fontWeight: state === 'current' || state === 'next' ? '800' : '600' }]}>{stop.name}</Text>
              <Text style={styles.time}>{stop.scheduledTime}</Text>
              {state === 'current' && <Text style={[styles.tag, { color: AppTheme.atStopColor }]}>Bus is here</Text>}
              {state === 'next' && <Text style={[styles.tag, { color: AppTheme.delayedColor }]}>Next stop</Text>}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', minHeight: 56 },
  left: { width: 28, alignItems: 'center' },
  dot: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  innerDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  line: { width: 3, flex: 1, marginVertical: 2, borderRadius: 2 },
  content: { flex: 1, paddingLeft: 10, paddingBottom: 14 },
  name: { fontSize: 14 },
  time: { fontSize: 11, color: '#888', marginTop: 2 },
  tag: { fontSize: 10, fontWeight: '700', marginTop: 4 },
});
