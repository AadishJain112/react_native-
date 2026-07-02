// ─────────────────────────────────────────────────────────────
// MoreStack.js
// "More" tab — a mini menu screen linking to Subjects,
// Assignments, Exams, and Notes screens.
// ─────────────────────────────────────────────────────────────

import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { createStackNavigator } from '@react-navigation/stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import SubjectsScreen   from '../../screens/SubjectsScreen';
import AssignmentsScreen from '../../screens/AssignmentsScreen';
import ExamsScreen       from '../../screens/ExamsScreen';
import NotesScreen       from '../../screens/NotesScreen';
import ProfileScreen     from '../../screens/ProfileScreen';
import AppHeader         from '../../components/AppHeader';

const Stack = createStackNavigator();

// ── Mini menu item ────────────────────────────────────────────
const MenuItem = ({ icon, label, color, onPress }) => {
  const theme = useTheme();
  return (
    <TouchableOpacity
      style={[styles.menuItem, { backgroundColor: theme.colors.cardBg }]}
      onPress={onPress}
    >
      <View style={[styles.iconBg, { backgroundColor: color + '20' }]}>
        <MaterialCommunityIcons name={icon} size={26} color={color} />
      </View>
      <Text style={[styles.menuLabel, { color: theme.colors.onSurface }]}>{label}</Text>
      <MaterialCommunityIcons name="chevron-right" size={20} color={theme.colors.textSecondary} />
    </TouchableOpacity>
  );
};

// ── "More" landing screen ─────────────────────────────────────
const MoreMenuScreen = () => {
  const theme      = useTheme();
  const navigation = useNavigation();

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <AppHeader title="More" />
      <View style={styles.section}>
        <MenuItem icon="book-open-variant"     color="#6C63FF" label="Subjects"    onPress={() => navigation.navigate('Subjects')} />
        <MenuItem icon="clipboard-text-outline" color="#FF9800" label="Assignments" onPress={() => navigation.navigate('Assignments')} />
        <MenuItem icon="calendar-clock"         color="#F44336" label="Exams"       onPress={() => navigation.navigate('Exams')} />
        <MenuItem icon="note-text-outline"      color="#2196F3" label="Notes"       onPress={() => navigation.navigate('Notes')} />
        <MenuItem icon="account-circle-outline" color="#4CAF50" label="Profile"     onPress={() => navigation.navigate('ProfileMore')} />
      </View>
    </ScrollView>
  );
};

// ── Stack that holds the menu + sub-screens ───────────────────
const MoreStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MoreMenu"     component={MoreMenuScreen} />
    <Stack.Screen
      name="Subjects"
      component={SubjectsScreen}
      options={{ headerShown: true, header: () => <AppHeader title="Subjects" showBack /> }}
    />
    <Stack.Screen
      name="Assignments"
      component={AssignmentsScreen}
      options={{ headerShown: true, header: () => <AppHeader title="Assignments" showBack /> }}
    />
    <Stack.Screen
      name="Exams"
      component={ExamsScreen}
      options={{ headerShown: true, header: () => <AppHeader title="Exam Countdown" showBack /> }}
    />
    <Stack.Screen
      name="Notes"
      component={NotesScreen}
      options={{ headerShown: true, header: () => <AppHeader title="Notes" showBack /> }}
    />
    <Stack.Screen
      name="ProfileMore"
      component={ProfileScreen}
      options={{ headerShown: true, header: () => <AppHeader title="My Profile" showBack /> }}
    />
  </Stack.Navigator>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  section:   { padding: 16, gap: 10 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 16,
    gap: 14,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
  },
  iconBg:    { width: 46, height: 46, borderRadius: 23, justifyContent: 'center', alignItems: 'center' },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '600' },
});

export default MoreStack;
