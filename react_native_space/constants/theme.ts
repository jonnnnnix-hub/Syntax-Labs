export const colors = {
  background: '#050810',
  card: '#0A0F1A',
  cardElevated: '#111827',
  mint: '#00E5A0',
  cyan: '#00C2FF',
  violet: '#8B5CF6',
  amber: '#FBBF24',
  red: '#EF4444',
  orange: '#F97316',
  green: '#10B981',
  textPrimary: '#F1F5F9',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  border: '#1E293B',
};

export const typography = {
  displayBold: {
    fontFamily: 'Outfit-Bold',
    fontSize: 32,
    lineHeight: 40,
    color: colors.textPrimary,
  },
  h1: {
    fontFamily: 'Outfit-Bold',
    fontSize: 24,
    lineHeight: 32,
    color: colors.textPrimary,
  },
  h2: {
    fontFamily: 'Outfit-Bold',
    fontSize: 20,
    lineHeight: 28,
    color: colors.textPrimary,
  },
  h3: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 18,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  body: {
    fontFamily: 'Outfit-Regular',
    fontSize: 16,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  caption: {
    fontFamily: 'Outfit-Regular',
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  mono: {
    fontFamily: 'JetBrainsMono-Regular',
    fontSize: 14,
    color: colors.textPrimary,
  },
  monoBold: {
    fontFamily: 'JetBrainsMono-Bold',
    fontSize: 16,
    color: colors.textPrimary,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

// Combined theme export for convenience
export const theme = {
  colors,
  typography,
  spacing,
  borderRadius,
};
