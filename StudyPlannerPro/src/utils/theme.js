// ─────────────────────────────────────────────────────────────
// theme.js
// Defines light and dark color palettes used throughout the app.
// We pass these into React Native Paper's Provider so every
// component automatically picks up the right colors.
// ─────────────────────────────────────────────────────────────

import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

// ── Light theme ──────────────────────────────────────────────
export const LightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#6C63FF',       // purple accent
    secondary: '#FF6584',     // pink accent
    background: '#F8F9FF',    // very light blue-white
    surface: '#FFFFFF',
    surfaceVariant: '#EEF0FF',
    onSurface: '#1A1A2E',
    onBackground: '#1A1A2E',
    outline: '#D0D0E8',
    success: '#4CAF50',
    warning: '#FF9800',
    error: '#F44336',
    info: '#2196F3',
    cardBg: '#FFFFFF',
    textSecondary: '#6B7280',
    timerRing: '#6C63FF',
  },
};

// ── Dark theme ────────────────────────────────────────────────
export const DarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#9D97FF',       // lighter purple for dark bg
    secondary: '#FF85A1',
    background: '#0F0E17',    // very dark navy
    surface: '#1A1A2E',
    surfaceVariant: '#16213E',
    onSurface: '#E8E8F0',
    onBackground: '#E8E8F0',
    outline: '#2D2D4E',
    success: '#66BB6A',
    warning: '#FFA726',
    error: '#EF5350',
    info: '#42A5F5',
    cardBg: '#1A1A2E',
    textSecondary: '#9CA3AF',
    timerRing: '#9D97FF',
  },
};
