import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { AppTheme } from '../core/theme/appTheme';

export default function StatusBadge({ status, fontSize = 11 }) {
  const pulse = useRef(new Animated.Value(0.4)).current;
  const isLive = status === 'live' || status === 'online';

  useEffect(() => {
    if (isLive) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1, duration: 600, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 0.4, duration: 600, useNativeDriver: true }),
        ])
      );
      loop.start();
      return () => loop.stop();
    } else {
      pulse.setValue(1);
    }
  }, [isLive, pulse]);

  let badgeColor = AppTheme.notStartedColor;
  let label = '⏸ NOT STARTED';
  switch ((status || '').toLowerCase()) {
    case 'live':
    case 'online':
      badgeColor = AppTheme.liveColor; label = '🟢 LIVE'; break;
    case 'at_stop':
      badgeColor = AppTheme.atStopColor; label = '📍 AT STOP'; break;
    case 'delayed':
      badgeColor = AppTheme.delayedColor; label = '🟡 DELAYED'; break;
    case 'offline':
      badgeColor = AppTheme.offlineColor; label = '🔴 OFFLINE'; break;
    default:
      badgeColor = AppTheme.notStartedColor; label = '⏸ NOT STARTED';
  }

  return (
    <View style={[styles.badge, { backgroundColor: badgeColor + '1F', borderColor: badgeColor + '4D' }]}>
      {isLive && <Animated.View style={[styles.dot, { backgroundColor: badgeColor, opacity: pulse }]} />}
      <Text style={{ color: badgeColor, fontWeight: '700', fontSize, letterSpacing: 0.5 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  dot: { width: 7, height: 7, borderRadius: 4, marginRight: 6 },
});
