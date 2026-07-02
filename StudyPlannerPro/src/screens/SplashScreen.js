// ─────────────────────────────────────────────────────────────
// SplashScreen.js
// First thing users see when the app launches.
// Shows an animated logo + app name, then navigates away.
// The actual navigation decision (Login vs Home) is made in
// RootNavigator once auth state is known.
// ─────────────────────────────────────────────────────────────

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const SplashScreen = () => {
  // Three separate animated values for layered animations
  const scaleAnim  = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const slideAnim  = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    // 1. Scale + fade in the icon
    Animated.parallel([
      Animated.spring(scaleAnim,  { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim,  { toValue: 0,  duration: 700, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      {/* Animated icon */}
      <Animated.View
        style={{
          transform: [{ scale: scaleAnim }],
          opacity: opacityAnim,
        }}
      >
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name="school" size={72} color="#fff" />
        </View>
      </Animated.View>

      {/* App name slides up */}
      <Animated.View style={{ transform: [{ translateY: slideAnim }], opacity: opacityAnim }}>
        <Text style={styles.appName}>Study Planner Pro</Text>
        <Text style={styles.tagline}>Plan · Focus · Succeed</Text>
      </Animated.View>

      {/* Bottom branding */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Your Academic Companion</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#6C63FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  appName: {
    fontSize: 30,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  tagline: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginTop: 8,
    letterSpacing: 2,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
  },
  footerText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
  },
});

export default SplashScreen;
