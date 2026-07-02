// ─────────────────────────────────────────────────────────────
// AppHeader.js
// A reusable top navigation bar used by every screen.
// Shows a title, optional back button, and optional right action.
// ─────────────────────────────────────────────────────────────

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const AppHeader = ({ title, showBack = false, rightIcon, onRightPress }) => {
  const theme = useTheme();
  const navigation = useNavigation();

  return (
    <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
      {/* Left: back button or spacer */}
      <View style={styles.side}>
        {showBack && (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
            <MaterialCommunityIcons
              name="arrow-left"
              size={24}
              color={theme.colors.onSurface}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Center: title */}
      <Text
        style={[styles.title, { color: theme.colors.onSurface }]}
        numberOfLines={1}
      >
        {title}
      </Text>

      {/* Right: optional action icon */}
      <View style={styles.side}>
        {rightIcon && (
          <TouchableOpacity onPress={onRightPress} style={styles.iconBtn}>
            <MaterialCommunityIcons
              name={rightIcon}
              size={24}
              color={theme.colors.primary}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  side: {
    width: 48,
    alignItems: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
  },
  iconBtn: {
    padding: 8,
  },
});

export default AppHeader;
