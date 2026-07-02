// ─────────────────────────────────────────────────────────────
// ExamsScreen.js
// Manage upcoming exams with a countdown for each one.
// Shows days remaining, subject colour, and title.
// ─────────────────────────────────────────────────────────────

import React, { useState, useMemo } from 'react';
import {
  View, FlatList, StyleSheet, TouchableOpacity, Alert,
} from 'react-native';
import {
  Text, TextInput, Button, FAB, HelperText, Chip, useTheme,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAppContext } from '../context/AppContext';
import FormModal from '../components/FormModal';
import EmptyState from '../components/EmptyState';
import SubjectColorPicker from '../components/SubjectColorPicker';
import { formatDate, daysUntil } from '../utils/helpers';
import { SUBJECT_COLORS } from '../utils/constants';

// ── Countdown badge ───────────────────────────────────────────
const CountdownBadge = ({ date }) => {
  const days    = daysUntil(date);
  const urgent  = days >= 0 && days <= 3;
  const past    = days < 0;
  const bgColor = past ? '#9CA3AF' : urgent ? '#F44336' : '#4CAF50';

  return (
    <View style={[styles.badge, { backgroundColor: bgColor }]}>
      <Text style={styles.badgeDays}>{past ? 'Past' : days === 0 ? 'Today!' : `${days}d`}</Text>
      {!past && days !== 0 && <Text style={styles.badgeLabel}>left</Text>}
    </View>
  );
};

// ── Exam card ─────────────────────────────────────────────────
const ExamCard = ({ item, onEdit, onDelete }) => {
  const theme = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.colors.cardBg }]}>
      {/* Colour strip */}
      <View style={[styles.strip, { backgroundColor: item.color || theme.colors.primary }]} />

      <View style={styles.cardBody}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.examTitle, { color: theme.colors.onSurface }]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={[styles.examSub, { color: theme.colors.textSecondary }]}>
            {item.subject} · {formatDate(item.date)}
          </Text>
          {item.venue ? (
            <Text style={[styles.venue, { color: theme.colors.textSecondary }]}>
              📍 {item.venue}
            </Text>
          ) : null}
        </View>

        <CountdownBadge date={item.date} />

        <View style={styles.actions}>
          <TouchableOpacity onPress={() => onEdit(item)} style={styles.iconBtn}>
            <MaterialCommunityIcons name="pencil-outline" size={19} color={theme.colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onDelete(item.id)} style={styles.iconBtn}>
            <MaterialCommunityIcons name="delete-outline" size={19} color="#F44336" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

// ── Main screen ───────────────────────────────────────────────
const ExamsScreen = () => {
  const theme = useTheme();
  const { exams, subjects, addExam, editExam, removeExam } = useAppContext();

  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing,    setIsEditing]    = useState(false);

  const EMPTY_FORM = { title: '', subject: '', date: '', venue: '', color: SUBJECT_COLORS[0] };
  const [form,   setForm]   = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  // Sort by date ascending (nearest first)
  const sorted = useMemo(
    () => [...exams].sort((a, b) => new Date(a.date) - new Date(b.date)),
    [exams]
  );

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setIsEditing(false);
    setModalVisible(true);
  };

  const openEdit = (item) => {
    setForm({ ...item });
    setErrors({});
    setIsEditing(true);
    setModalVisible(true);
  };

  const handleDelete = (id) => {
    Alert.alert('Delete Exam', 'Remove this exam entry?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => removeExam(id) },
    ]);
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Exam title is required.';
    if (!form.date.trim())  e.date  = 'Date is required (YYYY-MM-DD).';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    isEditing ? await editExam(form) : await addExam(form);
    setModalVisible(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={sorted}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ExamCard item={item} onEdit={openEdit} onDelete={handleDelete} />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="calendar-check"
            title="No Exams Scheduled"
            subtitle="Tap + to add your first exam"
          />
        }
      />

      {/* Add/Edit Modal */}
      <FormModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={isEditing ? 'Edit Exam' : 'Add Exam'}
      >
        <TextInput
          label="Exam Title *"
          value={form.title}
          onChangeText={(t) => setForm({ ...form, title: t })}
          mode="outlined"
          style={styles.input}
          error={!!errors.title}
        />
        <HelperText type="error" visible={!!errors.title}>{errors.title}</HelperText>

        <TextInput
          label="Date * (YYYY-MM-DD)"
          value={form.date}
          onChangeText={(t) => setForm({ ...form, date: t })}
          mode="outlined"
          style={styles.input}
          error={!!errors.date}
          placeholder="2025-12-31"
        />
        <HelperText type="error" visible={!!errors.date}>{errors.date}</HelperText>

        <TextInput
          label="Venue (optional)"
          value={form.venue}
          onChangeText={(t) => setForm({ ...form, venue: t })}
          mode="outlined"
          style={styles.input}
        />

        {/* Subject picker */}
        <Text style={[styles.fieldLabel, { color: theme.colors.onSurface }]}>Subject</Text>
        <View style={styles.chipRow}>
          {subjects.map((s) => (
            <Chip
              key={s.id}
              selected={form.subject === s.name}
              onPress={() => setForm({ ...form, subject: s.name, color: s.color })}
              style={styles.chip}
              textStyle={{ fontSize: 12 }}
            >
              {s.name}
            </Chip>
          ))}
        </View>

        {/* Colour */}
        <Text style={[styles.fieldLabel, { color: theme.colors.onSurface }]}>Colour</Text>
        <SubjectColorPicker
          selected={form.color}
          onSelect={(c) => setForm({ ...form, color: c })}
        />

        <Button
          mode="contained"
          onPress={handleSave}
          style={styles.saveBtn}
          labelStyle={{ fontSize: 15 }}
        >
          {isEditing ? 'Update Exam' : 'Add Exam'}
        </Button>
      </FormModal>

      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        color="#fff"
        onPress={openAdd}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  list:      { padding: 16, paddingBottom: 100 },
  card: {
    flexDirection: 'row',
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  strip:      { width: 6 },
  cardBody:   { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 14 },
  examTitle:  { fontSize: 15, fontWeight: '700' },
  examSub:    { fontSize: 12, marginTop: 3 },
  venue:      { fontSize: 12, marginTop: 3 },
  actions:    { justifyContent: 'center', gap: 4 },
  iconBtn:    { padding: 5 },

  badge:      { borderRadius: 10, padding: 8, alignItems: 'center', minWidth: 50 },
  badgeDays:  { color: '#fff', fontWeight: '800', fontSize: 16 },
  badgeLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 10 },

  input:      { marginBottom: 4 },
  fieldLabel: { fontSize: 14, fontWeight: '600', marginTop: 12, marginBottom: 6 },
  chipRow:    { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  chip:       {},
  saveBtn:    { marginTop: 20, borderRadius: 12 },
  fab:        { position: 'absolute', right: 20, bottom: 20 },
});

export default ExamsScreen;
