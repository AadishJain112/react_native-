// ─────────────────────────────────────────────────────────────
// PriorityBadge.js
// A small coloured pill that shows Low / Medium / High priority.
// ─────────────────────────────────────────────────────────────

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { PRIORITY_COLORS } from '../utils/constants';

const PriorityBadge = ({ priority }) => {
  const bgColor = PRIORITY_COLORS[priority] || '#9CA3AF';
  return (
    <View style={[styles.badge, { backgroundColor: bgColor + '20' }]}>
      <View style={[styles.dot, { backgroundColor: bgColor }]} />
      <Text style={[styles.text, { color: bgColor }]}>{priority}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
  },
});

export default PriorityBadge;
