export const AppTheme = {
  primaryGradient: ['#0F2027', '#203A43', '#2C5364'],
  colorfulGradient: ['#1E3C72', '#6A11CB', '#2575FC'],
  liveGradient: ['#11998e', '#38ef7d'],
  offlineGradient: ['#cb2d3e', '#ef473a'],
  liveColor: '#2ECC71',
  atStopColor: '#3498DB',
  delayedColor: '#E67E22',
  offlineColor: '#E74C3C',
  notStartedColor: '#95A5A6',
  favoriteColor: '#9B59B6',
  successColor: '#2ECC71',
  cardRadius: 18,
  buttonRadius: 12,
  light: {
    background: '#F7F9FC',
    card: '#FFFFFF',
    text: '#2C3E50',
    subtext: '#7F8C8D',
    border: '#E8ECF2',
    muted: '#F1F3F6',
  },
  dark: {
    background: '#0F111E',
    card: '#1B1D2A',
    text: '#FFFFFF',
    subtext: '#B2BEC3',
    border: 'rgba(255,255,255,0.08)',
    muted: '#151726',
  },
};

export const getTheme = (isDark) => ({
  ...AppTheme,
  colors: isDark ? AppTheme.dark : AppTheme.light,
  isDark,
});
