// ─────────────────────────────────────────────────────────────
// MainTabs.js
// Bottom tab navigator — the primary navigation after login.
//
// Tabs:
//   Home | Tasks | Timer | Stats | More (drawer)
//
// Each tab has a stack navigator inside so each screen can
// still have its own header and push sub-screens.
// ─────────────────────────────────────────────────────────────

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import HomeStack        from './stacks/HomeStack';
import TasksStack       from './stacks/TasksStack';
import PomodoroStack    from './stacks/PomodoroStack';
import StatisticsStack  from './stacks/StatisticsStack';
import MoreStack        from './stacks/MoreStack';

const Tab = createBottomTabNavigator();

const MainTabs = () => {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        // ── Tab bar appearance ──────────────────────────────
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.outline + '40',
          height: 62,
          paddingBottom: 6,
          paddingTop: 4,
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
        },
        tabBarActiveTintColor:   theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },

        // ── Tab icons ───────────────────────────────────────
        tabBarIcon: ({ color, focused }) => {
          const icons = {
            Home:      focused ? 'home'              : 'home-outline',
            Tasks:     focused ? 'check-circle'      : 'check-circle-outline',
            Timer:     focused ? 'timer'             : 'timer-outline',
            Stats:     focused ? 'chart-bar'         : 'chart-bar-stacked',
            More:      focused ? 'dots-horizontal-circle' : 'dots-horizontal-circle-outline',
          };
          return <MaterialCommunityIcons name={icons[route.name]} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home"  component={HomeStack} />
      <Tab.Screen name="Tasks" component={TasksStack} />
      <Tab.Screen name="Timer" component={PomodoroStack} />
      <Tab.Screen name="Stats" component={StatisticsStack} />
      <Tab.Screen name="More"  component={MoreStack} />
    </Tab.Navigator>
  );
};

export default MainTabs;
