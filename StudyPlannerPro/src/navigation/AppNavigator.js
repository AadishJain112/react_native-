// ─────────────────────────────────────────────────────────────
// AppNavigator.js
// The ROOT navigator.
//
// FLOW:
//   1. While auth state is loading → show SplashScreen
//   2. If NOT logged in            → show Auth stack (Login)
//   3. If logged in                → show MainTabs (bottom tabs)
//
// This file uses React Navigation's Stack navigator at the top
// level so the Login → Home transition is a full slide.
// ─────────────────────────────────────────────────────────────

import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import { useAuth } from '../context/AuthContext';

import SplashScreen    from '../screens/SplashScreen';
import LoginScreen     from '../screens/LoginScreen';
import MainTabs        from './MainTabs';

const Stack = createStackNavigator();

const AppNavigator = () => {
  const { isLoggedIn, isAuthLoading } = useAuth();

  // ── 1. Still determining auth state ──────────────────────
  if (isAuthLoading) {
    return <SplashScreen />;
  }

  // ── 2. Render the correct stack ───────────────────────────
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animationEnabled: true }}>
      {isLoggedIn ? (
        // Logged in → show the main app with bottom tabs
        <Stack.Screen name="Main" component={MainTabs} />
      ) : (
        // Not logged in → show login
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;
