// ─────────────────────────────────────────────────────────────
// HomeScreen.js
// The main dashboard — the first screen after login.
//
// Shows:
//   • Greeting + date
//   • Today's study-goal progress card
//   • Quick stats row (tasks / assignments / exams)
//   • Upcoming exams list
//   • Pending assignments list
//   • Today's tasks checklist
// ─────────────────────────────────────────────────────────────

import React, { useMemo } from 'react';
import {
  View, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { useAppContext } from '../context/AppContext';
import { formatDate, formatShortDate, daysUntil, calcCompletionRate } from '../utils/helpers';
import { PRIORITY_COLORS } from '../utils/constants';
import SectionHeader from '../components/SectionHeader';
import ProgressBar from '../components/ProgressBar';
import PriorityBadge from '../components/PriorityBadge';

// ── Small summary card at the top ────────────────────────────
const QuickCard = ({ icon, count, label, color, onPress }) => {
  const theme = useTheme();
  return (
    <TouchableOpacity
      style={[styles.quickCard, { backgroundColor: color + '15' }]}
      onPress={onPress}
    >
      <MaterialCommunityIcons name={icon} size={24} color={color} />
      <Text style={[styles.quickCount, { color }]}>{count}</Text>
      <Text style={[styles.quickLabel, { color: theme.colors.textSecondary }]}>{label}</Text>
    </TouchableOpacity>
  );
};

// ── Upcoming exam row ─────────────────────────────────────────
const ExamRow = ({ exam }) => {
  const theme = useTheme();
  const days  = daysUntil(exam.date);
  const urgent = days <= 3;
  return (
    <View style={[styles.examRow, { backgroundColor: theme.colors.cardBg }]}>
      <View style={[styles.examDot, { backgroundColor: exam.color || '#6C63FF' }]} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.examName, { color: theme.colors.onSurface }]} numberOfLines={1}>
          {exam.title}
        </Text>
        <Text style={[styles.examSub, { color: theme.colors.textSecondary }]}>
          {exam.subject} · {formatShortDate(exam.date)}
        </Text>
      </View>
      <Text style={[styles.examDays, { color: urgent ? '#F44336' : theme.colors.primary }]}>
        {days < 0 ? 'Past' : days === 0 ? 'Today!' : `${days}d`}
      </Text>
    </View>
  );
};

// ── Assignment card ───────────────────────────────────────────
const AssignmentCard = ({ assignment }) => {
  const theme = useTheme();
  return (
    <View style={[styles.assignCard, { backgroundColor: theme.colors.cardBg }]}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.assignTitle, { color: theme.colors.onSurface }]} numberOfLines={1}>
          {assignment.title}
        </Text>
        <Text style={[styles.assignSub, { color: theme.colors.textSecondary }]}>
          Due: {formatDate(assignment.dueDate)}
        </Text>
      </View>
      <PriorityBadge priority={assignment.priority} />
    </View>
  );
};

// ── Main screen ───────────────────────────────────────────────
const HomeScreen = () => {
  const theme      = useTheme();
  const navigation = useNavigation();
  const {
    userProfile, tasks, assignments, exams, studyHours,
  } = useAppContext();

  // ── Derived stats ─────────────────────────────────────────
  const todayTasks = useMemo(
    () => tasks.filter((t) => !t.completed),
    [tasks]
  );
  const completedTasks = useMemo(
    () => tasks.filter((t) => t.completed).length,
    [tasks]
  );
  const taskCompletion = useMemo(
    () => calcCompletionRate(completedTasks, tasks.length),
    [completedTasks, tasks.length]
  );

  const pendingAssignments = useMemo(
    () => assignments.filter((a) => a.status !== 'Completed').slice(0, 3),
    [assignments]
  );

  const upcomingExams = useMemo(
    () =>
      exams
        .filter((e) => daysUntil(e.date) >= 0)
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 3),
    [exams]
  );

  // Study-goal progress
  const goalHours    = userProfile.dailyGoal || 4;
  const todayHours   = Math.min(studyHours % 24, goalHours); // rough daily proxy
  const goalPercent  = Math.round((todayHours / goalHours) * 100);

  // Greeting by time of day
  const hour     = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      {/* ── Header greeting ────────────────────────────── */}
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.greeting, { color: theme.colors.textSecondary }]}>
            {greeting} 👋
          </Text>
          <Text style={[styles.userName, { color: theme.colors.onBackground }]}>
            {userProfile.name || 'Student'}
          </Text>
          <Text style={[styles.dateText, { color: theme.colors.textSecondary }]}>
            {formatDate(new Date())}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('Profile')}
          style={[styles.avatar, { backgroundColor: userProfile.avatarColor || '#6C63FF' }]}
        >
          <Text style={styles.avatarText}>
            {(userProfile.name || 'S').charAt(0).toUpperCase()}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── Study goal card ────────────────────────────── */}
      <View style={[styles.goalCard, { backgroundColor: theme.colors.primary }]}>
        <View style={styles.goalTop}>
          <Text style={styles.goalTitle}>Today's Study Goal</Text>
          <Text style={styles.goalHours}>{goalHours}h target</Text>
        </View>
        <ProgressBar percent={goalPercent} color="#fff" showLabel height={10} />
        <Text style={styles.goalSub}>
          {studyHours.toFixed(1)} total hours logged · Keep going!
        </Text>
      </View>

      {/* ── Quick stats ────────────────────────────────── */}
      <View style={styles.quickRow}>
        <QuickCard
          icon="checkbox-marked-circle-outline"
          count={completedTasks}
          label="Done"
          color="#4CAF50"
          onPress={() => navigation.navigate('Tasks')}
        />
        <QuickCard
          icon="clipboard-text-outline"
          count={pendingAssignments.length}
          label="Pending"
          color="#FF9800"
          onPress={() => navigation.navigate('Assignments')}
        />
        <QuickCard
          icon="calendar-clock"
          count={upcomingExams.length}
          label="Exams"
          color="#F44336"
          onPress={() => navigation.navigate('Exams')}
        />
      </View>

      {/* ── Task completion ring summary ───────────────── */}
      <View style={[styles.progressCard, { backgroundColor: theme.colors.cardBg }]}>
        <Text style={[styles.progressTitle, { color: theme.colors.onSurface }]}>
          Tasks Progress
        </Text>
        <Text style={[styles.progressSub, { color: theme.colors.textSecondary }]}>
          {completedTasks} of {tasks.length} tasks completed
        </Text>
        <ProgressBar percent={taskCompletion} showLabel />
      </View>

      {/* ── Upcoming Exams ─────────────────────────────── */}
      <SectionHeader
        title="Upcoming Exams"
        onSeeAll={() => navigation.navigate('Exams')}
      />
      {upcomingExams.length === 0 ? (
        <Text style={[styles.emptyNote, { color: theme.colors.textSecondary }]}>
          No upcoming exams — great job!
        </Text>
      ) : (
        upcomingExams.map((e) => <ExamRow key={e.id} exam={e} />)
      )}

      {/* ── Pending Assignments ────────────────────────── */}
      <SectionHeader
        title="Pending Assignments"
        onSeeAll={() => navigation.navigate('Assignments')}
      />
      {pendingAssignments.length === 0 ? (
        <Text style={[styles.emptyNote, { color: theme.colors.textSecondary }]}>
          All assignments done — you're on fire! 🔥
        </Text>
      ) : (
        pendingAssignments.map((a) => <AssignmentCard key={a.id} assignment={a} />)
      )}

      {/* ── Today's Tasks ──────────────────────────────── */}
      <SectionHeader
        title="Today's Tasks"
        onSeeAll={() => navigation.navigate('Tasks')}
      />
      {todayTasks.length === 0 ? (
        <Text style={[styles.emptyNote, { color: theme.colors.textSecondary }]}>
          No pending tasks — relax or add more!
        </Text>
      ) : (
        todayTasks.slice(0, 3).map((t) => (
          <View key={t.id} style={[styles.taskRow, { backgroundColor: theme.colors.cardBg }]}>
            <MaterialCommunityIcons
              name="checkbox-blank-circle-outline"
              size={20}
              color={theme.colors.primary}
            />
            <Text style={[styles.taskText, { color: theme.colors.onSurface }]} numberOfLines={1}>
              {t.title}
            </Text>
          </View>
        ))
      )}

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

// ── Styles ────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1 },
  content:   { padding: 20 },

  // Greeting
  headerRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  greeting:    { fontSize: 13 },
  userName:    { fontSize: 22, fontWeight: '800', marginTop: 2 },
  dateText:    { fontSize: 12, marginTop: 2 },
  avatar:      { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  avatarText:  { color: '#fff', fontSize: 20, fontWeight: '700' },

  // Goal card
  goalCard:     { borderRadius: 20, padding: 20, marginBottom: 20 },
  goalTop:      { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  goalTitle:    { color: '#fff', fontSize: 16, fontWeight: '700' },
  goalHours:    { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  goalSub:      { color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 8 },

  // Quick cards
  quickRow:    { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  quickCard:   { flex: 1, marginHorizontal: 4, borderRadius: 16, padding: 14, alignItems: 'center' },
  quickCount:  { fontSize: 22, fontWeight: '800', marginTop: 6 },
  quickLabel:  { fontSize: 11, marginTop: 2 },

  // Progress
  progressCard:  { borderRadius: 16, padding: 16, marginBottom: 20, elevation: 1 },
  progressTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  progressSub:   { fontSize: 12, marginBottom: 10 },

  // Exam rows
  examRow:  { flexDirection: 'row', alignItems: 'center', borderRadius: 12, padding: 12, marginBottom: 8, elevation: 1 },
  examDot:  { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  examName: { fontSize: 14, fontWeight: '600' },
  examSub:  { fontSize: 12, marginTop: 2 },
  examDays: { fontSize: 13, fontWeight: '700', marginLeft: 8 },

  // Assignments
  assignCard:  { flexDirection: 'row', alignItems: 'center', borderRadius: 12, padding: 12, marginBottom: 8, elevation: 1 },
  assignTitle: { fontSize: 14, fontWeight: '600' },
  assignSub:   { fontSize: 12, marginTop: 2 },

  // Tasks
  taskRow:  { flexDirection: 'row', alignItems: 'center', borderRadius: 12, padding: 12, marginBottom: 8, gap: 10, elevation: 1 },
  taskText: { flex: 1, fontSize: 14 },

  emptyNote: { fontSize: 13, fontStyle: 'italic', marginBottom: 16 },
});

export default HomeScreen;
