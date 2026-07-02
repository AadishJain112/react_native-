// ─────────────────────────────────────────────────────────────
// LoginScreen.js
// Simple local login — no server required.
// Fields: Username + Password
// Validation: both fields must be filled, password ≥ 4 chars.
// On success: AuthContext.login() stores the flag and the
//             RootNavigator re-renders to show MainTabs.
// ─────────────────────────────────────────────────────────────

import React, { useState } from 'react';
import {
  View, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import {
  Text, TextInput, Button, HelperText, useTheme,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const LoginScreen = () => {
  const theme   = useAuth() && useTheme();   // just for colour refs
  const { login } = useAuth();

  // ── Form state ────────────────────────────────────────────
  const [username,       setUsername]       = useState('');
  const [password,       setPassword]       = useState('');
  const [showPassword,   setShowPassword]   = useState(false);
  const [errors,         setErrors]         = useState({});
  const [isLoading,      setIsLoading]      = useState(false);
  const [serverError,    setServerError]    = useState('');

  // ── Validation ────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!username.trim()) e.username = 'Username is required.';
    if (!password.trim()) e.password = 'Password is required.';
    else if (password.length < 4) e.password = 'Password must be at least 4 characters.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Submit ────────────────────────────────────────────────
  const handleLogin = async () => {
    setServerError('');
    if (!validate()) return;

    setIsLoading(true);
    const result = await login(username.trim(), password);
    setIsLoading(false);

    if (!result.success) {
      setServerError(result.message);
    }
    // On success, AuthContext updates isLoggedIn → Navigator re-renders
  };

  // ── Demo hint ─────────────────────────────────────────────
  const fillDemo = () => {
    setUsername('student');
    setPassword('1234');
    setErrors({});
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#6C63FF' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Header ────────────────────────────────────── */}
        <View style={styles.headerSection}>
          <View style={styles.logoWrap}>
            <MaterialCommunityIcons name="school" size={52} color="#fff" />
          </View>
          <Text style={styles.appTitle}>Study Planner Pro</Text>
          <Text style={styles.subtitle}>Welcome back, let's get studying!</Text>
        </View>

        {/* ── Card ─────────────────────────────────────── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sign In</Text>

          {/* Username */}
          <TextInput
            label="Username"
            value={username}
            onChangeText={(t) => { setUsername(t); setErrors((e) => ({ ...e, username: '' })); }}
            mode="outlined"
            style={styles.input}
            left={<TextInput.Icon icon="account" />}
            error={!!errors.username}
            autoCapitalize="none"
          />
          <HelperText type="error" visible={!!errors.username}>
            {errors.username}
          </HelperText>

          {/* Password */}
          <TextInput
            label="Password"
            value={password}
            onChangeText={(t) => { setPassword(t); setErrors((e) => ({ ...e, password: '' })); }}
            mode="outlined"
            style={styles.input}
            secureTextEntry={!showPassword}
            left={<TextInput.Icon icon="lock" />}
            right={
              <TextInput.Icon
                icon={showPassword ? 'eye-off' : 'eye'}
                onPress={() => setShowPassword(!showPassword)}
              />
            }
            error={!!errors.password}
          />
          <HelperText type="error" visible={!!errors.password}>
            {errors.password}
          </HelperText>

          {/* Server-level error */}
          {serverError ? (
            <Text style={styles.serverError}>{serverError}</Text>
          ) : null}

          {/* Login button */}
          <Button
            mode="contained"
            onPress={handleLogin}
            loading={isLoading}
            disabled={isLoading}
            style={styles.loginBtn}
            contentStyle={styles.loginBtnContent}
            labelStyle={styles.loginBtnLabel}
          >
            Sign In
          </Button>

          {/* Demo credentials hint */}
          <TouchableOpacity onPress={fillDemo} style={styles.demoBtn}>
            <Text style={styles.demoText}>
              Tap here to fill demo credentials
            </Text>
          </TouchableOpacity>
        </View>

        {/* Footer note */}
        <Text style={styles.footer}>
          All data is stored locally on your device
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  headerSection: {
    alignItems: 'center',
    paddingTop: 70,
    paddingBottom: 40,
  },
  logoWrap: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  appTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#fff',
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 6,
  },
  card: {
    marginHorizontal: 20,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 20,
  },
  input: {
    marginBottom: 2,
    backgroundColor: '#fff',
  },
  serverError: {
    color: '#F44336',
    fontSize: 13,
    marginBottom: 8,
    textAlign: 'center',
  },
  loginBtn: {
    marginTop: 12,
    borderRadius: 12,
    backgroundColor: '#6C63FF',
  },
  loginBtnContent: {
    height: 50,
  },
  loginBtnLabel: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  demoBtn: {
    marginTop: 16,
    alignItems: 'center',
  },
  demoText: {
    color: '#6C63FF',
    fontSize: 13,
    textDecorationLine: 'underline',
  },
  footer: {
    textAlign: 'center',
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    marginTop: 28,
  },
});

export default LoginScreen;
