// ─────────────────────────────────────────────────────────────
// App.js
// The entry point of Study Planner Pro.
//
// WHAT THIS FILE DOES:
//   1. Wraps the app in <AuthProvider>   — handles login state
//   2. Wraps the app in <AppProvider>    — global data store
//   3. Wraps in <PaperProvider>          — React Native Paper theme
//   4. Wraps in <NavigationContainer>   — enables all navigation
//   5. Renders <AppNavigator>            — decides Login vs MainTabs
//
// The <SafeAreaProvider> makes sure content avoids notches/nav bars.
// GestureHandlerRootView is required by React Navigation's Stack.
// ─────────────────────────────────────────────────────────────

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Contexts
import { AuthProvider }        from './src/context/AuthContext';
import { AppProvider, useAppContext } from './src/context/AppContext';

// Navigator
import AppNavigator from './src/navigation/AppNavigator';

// Themes
import { LightTheme, DarkTheme } from './src/utils/theme';

// ── Inner component reads dark mode from context ─────────────
const ThemedApp = () => {
  const { isDarkMode } = useAppContext();
  const theme = isDarkMode ? DarkTheme : LightTheme;

  return (
    <PaperProvider theme={theme}>
      <NavigationContainer>
        {/* StatusBar colour follows theme */}
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        <AppNavigator />
      </NavigationContainer>
    </PaperProvider>
  );
};

// ── Root export ───────────────────────────────────────────────
export default function App() {
  return (
    // GestureHandlerRootView must wrap the whole app for gestures to work
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        {/* AuthProvider first — AppNavigator reads from it */}
        <AuthProvider>
          {/* AppProvider holds all study data */}
          <AppProvider>
            <ThemedApp />
          </AppProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
