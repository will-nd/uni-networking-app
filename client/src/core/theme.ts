import { Platform } from 'react-native';

export const colors = {
  // Brand
  blue: '#2E6BFF',
  violet: '#6C3EE4',
  magenta: '#B83DBC',
  pink: '#E94F8A',

  // Surface
  bg: '#F5F6FA',
  bgSoft: '#FAFAFC',
  surface: '#FFFFFF',

  // Ink
  ink: '#1A1B2E',
  ink2: '#4A4C66',
  ink3: '#8A8CA3',
  ink4: '#C3C5D4',
  line: '#E6E8F0',

  // Semantic
  success: '#2CB67D',
  danger: '#F25F5C',
  warn: '#F2A93B',
};

export const cards = {
  blue: { top: '#D3E5FA', bot: '#3B8BE6', pin: '#1E6FD4', chipText: '#2D5C9C' },
  pink: { top: '#F9DCE4', bot: '#D86A8A', pin: '#B74B72', chipText: '#A33C60' },
  sky: { top: '#DCE8FF', bot: '#6A8EF0', pin: '#1F3A8A', chipText: '#2A4BB5' },
  gray: { top: '#E3E5EF', bot: '#2F3354', pin: '#1A1D3A', chipText: '#2F3354' },
  yellow: {
    top: '#FBEBA7',
    bot: '#E3A83B',
    pin: '#B37E18',
    chipText: '#8A6310',
  },
  lavender: {
    top: '#E5DCFA',
    bot: '#7C4FD8',
    pin: '#5B2FB8',
    chipText: '#5B2FB8',
  },
};

export const gradients = {
  primary: ['#2E6BFF', '#6C3EE4', '#B83DBC'],
  primaryDiag: ['#2E6BFF', '#6C3EE4', '#B83DBC'],
  fab: ['#4B5CF0', '#6B2FC8'],
};

export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 32,
  8: 40,
  9: 56,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

export const typography = {
  family: Platform.select({
    ios: 'System',
    android: 'Roboto',
  }),
  display: { fontSize: 28, fontWeight: '800' as const, letterSpacing: -0.5 },
  h1: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.3 },
  h2: { fontSize: 18, fontWeight: '700' as const, letterSpacing: -0.2 },
  body: { fontSize: 15, fontWeight: '500' as const, letterSpacing: -0.1 },
  small: { fontSize: 13, fontWeight: '500' as const, letterSpacing: -0.1 },
  tiny: { fontSize: 11, fontWeight: '600' as const, letterSpacing: 0.5 },
};

export const shadows = {
  card: {
    shadowColor: '#14163A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  fab: {
    shadowColor: '#6B2FC8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 12,
  },
};
