// ─────────────────────────────────────────────────────────────
// StatCard.js
// A small info card used on the Statistics and Home screens.
// Shows an icon, a number (value), and a label below it.
// ─────────────────────────────────────────────────────────────

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const StatCard = ({ icon, value, label, color }) => {
  const theme = useTheme();
  const cardColor = color || theme.colors.primary;

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.cardBg }]}>
      {/* Icon circle */}
      <View style={[styles.iconWrap, { backgroundColor: cardColor + '20' }]}>
        <MaterialCommunityIcons name={icon} size={26} color={cardColor} />
      </View>
      {/* Number */}
      <Text style={[styles.value, { color: theme.colors.onSurface }]}>{value}</Text>
      {/* Label */}
      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 6,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  value: {
    fontSize: 22,
    fontWeight: '700',
  },
  label: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
});

export default StatCard;
