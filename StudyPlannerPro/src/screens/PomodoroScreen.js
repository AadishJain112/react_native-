// ─────────────────────────────────────────────────────────────
// PomodoroScreen.js
// Classic 25-minute work / 5-minute break Pomodoro timer.
//
// HOW IT WORKS:
//   • useRef holds the interval ID so we can clear it on pause.
//   • Animated.Value drives the circular ring around the timer.
//   • When a work session finishes, studyHours in context is
//     incremented (25 min = 0.417 hours) and Break mode starts.
// ─────────────────────────────────────────────────────────────

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, StyleSheet, Animated, Vibration } from 'react-native';
import { Text, Button, useTheme, Chip } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAppContext } from '../context/AppContext';
import { formatTime } from '../utils/helpers';
import { POMODORO } from '../utils/constants';

const PomodoroScreen = () => {
  const theme = useTheme();
  const { addStudyHours } = useAppContext();

  // Timer modes
  const MODE_WORK  = 'WORK';
  const MODE_BREAK = 'BREAK';

  // State
  const [mode,        setMode]        = useState(MODE_WORK);
  const [timeLeft,    setTimeLeft]    = useState(POMODORO.WORK_DURATION);
  const [isRunning,   setIsRunning]   = useState(false);
  const [sessionCount, setSessionCount] = useState(0); // completed pomodoros
  const [customWork,  setCustomWork]  = useState(25);
  const [customBreak, setCustomBreak] = useState(5);

  const intervalRef = useRef(null);

  // Animated ring progress (0 → 1)
  const progress = useRef(new Animated.Value(1)).current;

  // Total duration for current mode
  const totalDuration = mode === MODE_WORK
    ? customWork  * 60
    : customBreak * 60;

  // ── Core tick ──────────────────────────────────────────────
  const tick = useCallback(() => {
    setTimeLeft((prev) => {
      if (prev <= 1) {
        // Session ended
        clearInterval(intervalRef.current);
        setIsRunning(false);
        Vibration.vibrate([0, 300, 200, 300]); // buzz pattern

        if (mode === MODE_WORK) {
          // Log study time (25 min = 25/60 hours)
          addStudyHours(customWork / 60);
          setSessionCount((c) => c + 1);
          // Switch to break
          setMode(MODE_BREAK);
          setTimeLeft(customBreak * 60);
        } else {
          // Switch back to work
          setMode(MODE_WORK);
          setTimeLeft(customWork * 60);
        }
        return 0;
      }
      return prev - 1;
    });
  }, [mode, customWork, customBreak, addStudyHours]);

  // ── Start / Pause ──────────────────────────────────────────
  const handleStartPause = () => {
    if (isRunning) {
      clearInterval(intervalRef.current);
      setIsRunning(false);
    } else {
      intervalRef.current = setInterval(tick, 1000);
      setIsRunning(true);
    }
  };

  // ── Reset ──────────────────────────────────────────────────
  const handleReset = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setMode(MODE_WORK);
    setTimeLeft(customWork * 60);
    progress.setValue(1);
  };

  // ── Update ring animation whenever timeLeft changes ────────
  useEffect(() => {
    const pct = totalDuration > 0 ? timeLeft / totalDuration : 1;
    Animated.timing(progress, {
      toValue: pct,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [timeLeft, totalDuration]);

  // Clean up interval on unmount
  useEffect(() => () => clearInterval(intervalRef.current), []);

  // ── Ring circumference math ────────────────────────────────
  const RADIUS = 110;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const ringColor = mode === MODE_WORK ? theme.colors.primary : '#4CAF50';

  // ── Render ────────────────────────────────────────────────
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Mode toggle chips */}
      <View style={styles.modeRow}>
        <Chip
          selected={mode === MODE_WORK}
          onPress={() => { handleReset(); setMode(MODE_WORK); }}
          style={styles.chip}
        >
          Work
        </Chip>
        <Chip
          selected={mode === MODE_BREAK}
          onPress={() => { handleReset(); setMode(MODE_BREAK); setTimeLeft(customBreak * 60); }}
          style={styles.chip}
        >
          Break
        </Chip>
      </View>

      {/* Circular timer */}
      <View style={styles.timerWrap}>
        {/* SVG-style ring via border animation trick */}
        <View style={[styles.ring, { borderColor: theme.colors.outline + '40' }]}>
          <Animated.View
            style={[
              styles.ringFill,
              {
                borderColor: ringColor,
                borderWidth: 8,
                transform: [
                  {
                    rotate: progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', '360deg'],
                    }),
                  },
                ],
              },
            ]}
          />

          {/* Center content */}
          <View style={styles.ringCenter}>
            <Text style={[styles.modeLabel, { color: theme.colors.textSecondary }]}>
              {mode === MODE_WORK ? '🎯 Focus' : '☕ Break'}
            </Text>
            <Text style={[styles.timerText, { color: theme.colors.onBackground }]}>
              {formatTime(timeLeft)}
            </Text>
            <Text style={[styles.sessionText, { color: theme.colors.textSecondary }]}>
              Session #{sessionCount + 1}
            </Text>
          </View>
        </View>
      </View>

      {/* Completed sessions */}
      <View style={styles.pomsRow}>
        {Array.from({ length: Math.min(sessionCount, 8) }).map((_, i) => (
          <MaterialCommunityIcons key={i} name="circle" size={12} color={theme.colors.primary} style={{ margin: 3 }} />
        ))}
      </View>
      <Text style={[styles.pomLabel, { color: theme.colors.textSecondary }]}>
        {sessionCount} pomodoro{sessionCount !== 1 ? 's' : ''} completed today
      </Text>

      {/* Control buttons */}
      <View style={styles.btnRow}>
        <Button
          mode="outlined"
          onPress={handleReset}
          style={styles.resetBtn}
          icon="refresh"
        >
          Reset
        </Button>
        <Button
          mode="contained"
          onPress={handleStartPause}
          style={[styles.startBtn, { backgroundColor: ringColor }]}
          contentStyle={styles.startBtnContent}
          labelStyle={styles.startBtnLabel}
          icon={isRunning ? 'pause' : 'play'}
        >
          {isRunning ? 'Pause' : 'Start'}
        </Button>
      </View>

      {/* Duration presets */}
      <View style={[styles.presets, { backgroundColor: theme.colors.surfaceVariant }]}>
        <Text style={[styles.presetsTitle, { color: theme.colors.onSurface }]}>
          Quick Presets
        </Text>
        <View style={styles.presetRow}>
          {[
            { w: 25, b: 5,  label: '25/5' },
            { w: 50, b: 10, label: '50/10' },
            { w: 90, b: 15, label: '90/15' },
          ].map((p) => (
            <Chip
              key={p.label}
              selected={customWork === p.w}
              onPress={() => {
                handleReset();
                setCustomWork(p.w);
                setCustomBreak(p.b);
                setTimeLeft(p.w * 60);
              }}
              style={styles.presetChip}
              textStyle={{ fontSize: 13 }}
            >
              {p.label}
            </Chip>
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 20,
    paddingHorizontal: 20,
  },
  modeRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  chip:    { minWidth: 80 },

  timerWrap: { marginBottom: 20 },
  ring: {
    width: 260,
    height: 260,
    borderRadius: 130,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringFill: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
  },
  ringCenter: { alignItems: 'center' },
  modeLabel:   { fontSize: 15, marginBottom: 8 },
  timerText:   { fontSize: 54, fontWeight: '800', fontVariant: ['tabular-nums'] },
  sessionText: { fontSize: 13, marginTop: 6 },

  pomsRow:    { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 },
  pomLabel:   { fontSize: 13, marginBottom: 24 },

  btnRow:          { flexDirection: 'row', gap: 16, marginBottom: 32 },
  resetBtn:        { borderRadius: 12, paddingHorizontal: 8 },
  startBtn:        { borderRadius: 12, elevation: 4 },
  startBtnContent: { paddingHorizontal: 24, height: 48 },
  startBtnLabel:   { fontSize: 17, fontWeight: '700' },

  presets:      { width: '100%', borderRadius: 16, padding: 16 },
  presetsTitle: { fontSize: 14, fontWeight: '700', marginBottom: 10 },
  presetRow:    { flexDirection: 'row', gap: 10 },
  presetChip:   {},
});

export default PomodoroScreen;
