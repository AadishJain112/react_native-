// ─────────────────────────────────────────────────────────────
// StatisticsScreen.js
// Shows a visual summary of the student's progress:
//   • Stat cards for completed/pending tasks, study hours, %
//   • Assignment completion donut-style breakdown
//   • Per-subject task counts
// ─────────────────────────────────────────────────────────────

import React, { useMemo } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { useAppContext } from '../context/AppContext';
import StatCard from '../components/StatCard';
import ProgressBar from '../components/ProgressBar';
import { calcCompletionRate } from '../utils/helpers';

const StatisticsScreen = () => {
  const theme = useTheme();
  const { tasks, assignments, studyHours, subjects, exams } = useAppContext();

  // ── Compute stats ─────────────────────────────────────────
  const stats = useMemo(() => {
    const completedTasks  = tasks.filter((t) => t.completed).length;
    const pendingTasks    = tasks.filter((t) => !t.completed).length;
    const taskRate        = calcCompletionRate(completedTasks, tasks.length);

    const completedAssign = assignments.filter((a) => a.status === 'Completed').length;
    const pendingAssign   = assignments.filter((a) => a.status !== 'Completed').length;
    const assignRate      = calcCompletionRate(completedAssign, assignments.length);

    // Per-subject breakdown
    const subjectStats = subjects.map((s) => {
      const sTasks = tasks.filter((t) => t.subject === s.name);
      const done   = sTasks.filter((t) => t.completed).length;
      return {
        name:    s.name,
        color:   s.color,
        done,
        total:   sTasks.length,
        rate:    calcCompletionRate(done, sTasks.length),
      };
    });

    return {
      completedTasks, pendingTasks, taskRate,
      completedAssign, pendingAssign, assignRate,
      subjectStats,
      totalHours: studyHours.toFixed(1),
      totalExams: exams.length,
    };
  }, [tasks, assignments, studyHours, subjects, exams]);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Tasks overview ────────────────────────────── */}
      <Text style={[styles.sectionTitle, { color: theme.colors.onBackground }]}>
        Tasks Overview
      </Text>
      <View style={styles.cardRow}>
        <StatCard icon="check-circle-outline" value={stats.completedTasks} label="Completed" color="#4CAF50" />
        <StatCard icon="clock-outline"        value={stats.pendingTasks}   label="Pending"   color="#FF9800" />
      </View>
      <View style={styles.cardRow}>
        <StatCard icon="clock-fast"   value={`${stats.totalHours}h`} label="Study Hours" color="#6C63FF" />
        <StatCard icon="percent"      value={`${stats.taskRate}%`}   label="Task Rate"   color="#2196F3" />
      </View>

      {/* ── Task completion bar ───────────────────────── */}
      <View style={[styles.barCard, { backgroundColor: theme.colors.cardBg }]}>
        <Text style={[styles.barTitle, { color: theme.colors.onSurface }]}>
          Task Completion Rate
        </Text>
        <ProgressBar percent={stats.taskRate} showLabel />
      </View>

      {/* ── Assignments overview ───────────────────────── */}
      <Text style={[styles.sectionTitle, { color: theme.colors.onBackground }]}>
        Assignments
      </Text>
      <View style={styles.cardRow}>
        <StatCard icon="clipboard-check-outline" value={stats.completedAssign} label="Completed" color="#4CAF50" />
        <StatCard icon="clipboard-text-outline"  value={stats.pendingAssign}   label="Pending"   color="#F44336" />
      </View>
      <View style={[styles.barCard, { backgroundColor: theme.colors.cardBg }]}>
        <Text style={[styles.barTitle, { color: theme.colors.onSurface }]}>
          Assignment Completion Rate
        </Text>
        <ProgressBar percent={stats.assignRate} showLabel color="#F44336" />
      </View>

      {/* ── Additional counters ────────────────────────── */}
      <View style={styles.cardRow}>
        <StatCard icon="calendar-clock"        value={stats.totalExams}     label="Exams"    color="#FF6584" />
        <StatCard icon="book-open-page-variant" value={subjects.length}     label="Subjects" color="#12C2E9" />
      </View>

      {/* ── Per-subject breakdown ──────────────────────── */}
      {stats.subjectStats.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { color: theme.colors.onBackground }]}>
            Progress by Subject
          </Text>
          {stats.subjectStats.map((s) => (
            <View key={s.name} style={[styles.subjectRow, { backgroundColor: theme.colors.cardBg }]}>
              <View style={[styles.subjectDot, { backgroundColor: s.color }]} />
              <View style={{ flex: 1 }}>
                <View style={styles.subjectHeader}>
                  <Text style={[styles.subjectName, { color: theme.colors.onSurface }]}>{s.name}</Text>
                  <Text style={[styles.subjectCount, { color: theme.colors.textSecondary }]}>
                    {s.done}/{s.total}
                  </Text>
                </View>
                <ProgressBar percent={s.rate} color={s.color} showLabel={false} height={6} />
              </View>
            </View>
          ))}
        </>
      )}

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content:   { padding: 16 },

  sectionTitle: { fontSize: 17, fontWeight: '700', marginTop: 16, marginBottom: 8 },
  cardRow:      { flexDirection: 'row', marginBottom: 4 },

  barCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  barTitle: { fontSize: 14, fontWeight: '600', marginBottom: 10 },

  subjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    elevation: 1,
  },
  subjectDot:    { width: 12, height: 12, borderRadius: 6, marginRight: 12 },
  subjectHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  subjectName:   { fontSize: 14, fontWeight: '600' },
  subjectCount:  { fontSize: 12 },
});

export default StatisticsScreen;
