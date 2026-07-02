// ─────────────────────────────────────────────────────────────
// ProfileScreen.js
// User profile: name, email, daily study goal, dark mode toggle.
// Also shows a logout button and some quick stats.
// ─────────────────────────────────────────────────────────────

import React, { useState } from 'react';
import {
  View, StyleSheet, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import {
  Text, TextInput, Button, Switch, HelperText, useTheme,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import SubjectColorPicker from '../components/SubjectColorPicker';
import { calcCompletionRate } from '../utils/helpers';
import { SUBJECT_COLORS } from '../utils/constants';

const ProfileScreen = () => {
  const theme = useTheme();
  const { userProfile, updateProfile, isDarkMode, toggleDarkMode, tasks, studyHours } = useAppContext();
  const { logout } = useAuth();

  // ── Local form state (mirrors userProfile) ────────────────
  const [name,     setName]     = useState(userProfile.name  || '');
  const [email,    setEmail]    = useState(userProfile.email || '');
  const [goalHrs,  setGoalHrs]  = useState(String(userProfile.dailyGoal || 4));
  const [avatarColor, setAvatarColor] = useState(userProfile.avatarColor || SUBJECT_COLORS[0]);
  const [errors,   setErrors]   = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [saved,    setSaved]    = useState(false);

  // ── Derived stats ─────────────────────────────────────────
  const completed   = tasks.filter((t) => t.completed).length;
  const taskRate    = calcCompletionRate(completed, tasks.length);

  // ── Validation ────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!name.trim()) e.name = 'Name is required.';
    const goal = parseInt(goalHrs, 10);
    if (isNaN(goal) || goal < 1 || goal > 24) e.goalHrs = 'Enter a valid goal between 1 and 24.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setIsSaving(true);
    await updateProfile({
      name:       name.trim(),
      email:      email.trim(),
      dailyGoal:  parseInt(goalHrs, 10),
      avatarColor,
    });
    setIsSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Avatar section ────────────────────────────── */}
      <View style={styles.avatarSection}>
        <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
          <Text style={styles.avatarLetter}>
            {(name || 'S').charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={[styles.avatarName, { color: theme.colors.onBackground }]}>
          {name || 'Student'}
        </Text>
        <Text style={[styles.avatarEmail, { color: theme.colors.textSecondary }]}>
          {email || 'No email set'}
        </Text>
      </View>

      {/* ── Quick stats ───────────────────────────────── */}
      <View style={styles.statsRow}>
        <View style={[styles.statBox, { backgroundColor: theme.colors.cardBg }]}>
          <Text style={[styles.statVal, { color: theme.colors.primary }]}>{completed}</Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Done</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: theme.colors.cardBg }]}>
          <Text style={[styles.statVal, { color: theme.colors.primary }]}>{taskRate}%</Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Rate</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: theme.colors.cardBg }]}>
          <Text style={[styles.statVal, { color: theme.colors.primary }]}>{studyHours.toFixed(1)}</Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Hours</Text>
        </View>
      </View>

      {/* ── Profile form ──────────────────────────────── */}
      <View style={[styles.card, { backgroundColor: theme.colors.cardBg }]}>
        <Text style={[styles.cardTitle, { color: theme.colors.onSurface }]}>Edit Profile</Text>

        <TextInput
          label="Display Name *"
          value={name}
          onChangeText={(t) => { setName(t); setErrors((e) => ({ ...e, name: '' })); }}
          mode="outlined"
          style={styles.input}
          error={!!errors.name}
          left={<TextInput.Icon icon="account" />}
        />
        <HelperText type="error" visible={!!errors.name}>{errors.name}</HelperText>

        <TextInput
          label="Email (optional)"
          value={email}
          onChangeText={setEmail}
          mode="outlined"
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
          left={<TextInput.Icon icon="email" />}
        />

        <TextInput
          label="Daily Study Goal (hours)"
          value={goalHrs}
          onChangeText={(t) => { setGoalHrs(t); setErrors((e) => ({ ...e, goalHrs: '' })); }}
          mode="outlined"
          style={styles.input}
          keyboardType="numeric"
          error={!!errors.goalHrs}
          left={<TextInput.Icon icon="target" />}
        />
        <HelperText type="error" visible={!!errors.goalHrs}>{errors.goalHrs}</HelperText>

        {/* Avatar colour */}
        <Text style={[styles.fieldLabel, { color: theme.colors.onSurface }]}>Avatar Colour</Text>
        <SubjectColorPicker selected={avatarColor} onSelect={setAvatarColor} />

        <Button
          mode="contained"
          onPress={handleSave}
          loading={isSaving}
          disabled={isSaving}
          style={styles.saveBtn}
          labelStyle={{ fontSize: 15 }}
          icon={saved ? 'check' : 'content-save'}
        >
          {saved ? 'Saved!' : 'Save Profile'}
        </Button>
      </View>

      {/* ── Settings card ─────────────────────────────── */}
      <View style={[styles.card, { backgroundColor: theme.colors.cardBg }]}>
        <Text style={[styles.cardTitle, { color: theme.colors.onSurface }]}>Settings</Text>

        {/* Dark mode toggle */}
        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            <MaterialCommunityIcons
              name={isDarkMode ? 'weather-night' : 'weather-sunny'}
              size={22}
              color={theme.colors.primary}
            />
            <Text style={[styles.settingLabel, { color: theme.colors.onSurface }]}>
              Dark Mode
            </Text>
          </View>
          <Switch value={isDarkMode} onValueChange={toggleDarkMode} />
        </View>
      </View>

      {/* ── Logout ────────────────────────────────────── */}
      <TouchableOpacity
        style={[styles.logoutBtn, { borderColor: '#F44336' }]}
        onPress={handleLogout}
      >
        <MaterialCommunityIcons name="logout" size={20} color="#F44336" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <View style={{ height: 60 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content:   { padding: 20 },

  avatarSection: { alignItems: 'center', marginBottom: 24 },
  avatar:        { width: 90, height: 90, borderRadius: 45, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarLetter:  { color: '#fff', fontSize: 38, fontWeight: '800' },
  avatarName:    { fontSize: 22, fontWeight: '700' },
  avatarEmail:   { fontSize: 14, marginTop: 4 },

  statsRow:   { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statBox:    { flex: 1, marginHorizontal: 4, borderRadius: 14, padding: 14, alignItems: 'center', elevation: 1 },
  statVal:    { fontSize: 20, fontWeight: '800' },
  statLabel:  { fontSize: 11, marginTop: 4 },

  card: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  cardTitle:  { fontSize: 16, fontWeight: '700', marginBottom: 16 },
  input:      { marginBottom: 4 },
  fieldLabel: { fontSize: 14, fontWeight: '600', marginTop: 12, marginBottom: 8 },
  saveBtn:    { marginTop: 16, borderRadius: 12 },

  settingRow:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  settingLabel: { fontSize: 15 },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  logoutText: { color: '#F44336', fontSize: 15, fontWeight: '700' },
});

export default ProfileScreen;
