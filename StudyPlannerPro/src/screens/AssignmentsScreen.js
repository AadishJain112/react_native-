// ─────────────────────────────────────────────────────────────
// AssignmentsScreen.js
// Full CRUD for assignments.
// Features: add/edit/delete, mark complete, filter by status,
//           search by title, FlatList with empty state.
// ─────────────────────────────────────────────────────────────

import React, { useState, useMemo } from 'react';
import {
  View, FlatList, StyleSheet, TouchableOpacity, Alert,
} from 'react-native';
import {
  Text, TextInput, Button, FAB, Chip, HelperText, useTheme,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAppContext } from '../context/AppContext';
import FormModal from '../components/FormModal';
import EmptyState from '../components/EmptyState';
import PriorityBadge from '../components/PriorityBadge';
import { formatDate, isOverdue } from '../utils/helpers';
import { PRIORITY, STATUS } from '../utils/constants';

// ── Assignment list item ──────────────────────────────────────
const AssignmentItem = ({ item, onEdit, onDelete, onToggle }) => {
  const theme    = useTheme();
  const overdue  = isOverdue(item.dueDate) && item.status !== 'Completed';
  const isDone   = item.status === 'Completed';

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.colors.cardBg },
        isDone && styles.doneCard,
      ]}
    >
      {/* Checkbox */}
      <TouchableOpacity onPress={() => onToggle(item.id)} style={styles.checkbox}>
        <MaterialCommunityIcons
          name={isDone ? 'checkbox-marked-circle' : 'checkbox-blank-circle-outline'}
          size={26}
          color={isDone ? '#4CAF50' : theme.colors.outline}
        />
      </TouchableOpacity>

      {/* Content */}
      <View style={{ flex: 1 }}>
        <Text
          style={[
            styles.title,
            { color: theme.colors.onSurface },
            isDone && styles.doneText,
          ]}
          numberOfLines={1}
        >
          {item.title}
        </Text>
        <View style={styles.metaRow}>
          <Text style={[styles.meta, { color: overdue ? '#F44336' : theme.colors.textSecondary }]}>
            📅 {overdue && !isDone ? 'Overdue · ' : ''}{formatDate(item.dueDate)}
          </Text>
          {item.subject ? (
            <Text style={[styles.meta, { color: theme.colors.textSecondary }]}>
              · {item.subject}
            </Text>
          ) : null}
        </View>
        {item.description ? (
          <Text style={[styles.desc, { color: theme.colors.textSecondary }]} numberOfLines={1}>
            {item.description}
          </Text>
        ) : null}
        <PriorityBadge priority={item.priority} />
      </View>

      {/* Edit / Delete */}
      <View style={styles.actions}>
        <TouchableOpacity onPress={() => onEdit(item)} style={styles.iconBtn}>
          <MaterialCommunityIcons name="pencil-outline" size={19} color={theme.colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onDelete(item.id)} style={styles.iconBtn}>
          <MaterialCommunityIcons name="delete-outline" size={19} color="#F44336" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ── Main screen ───────────────────────────────────────────────
const AssignmentsScreen = () => {
  const theme = useTheme();
  const { assignments, subjects, addAssignment, editAssignment, removeAssignment, toggleAssignmentStatus } = useAppContext();

  // Filters
  const [searchText,     setSearchText]     = useState('');
  const [activeFilter,   setActiveFilter]   = useState('All');

  // Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing,    setIsEditing]    = useState(false);

  // Form
  const EMPTY_FORM = { title: '', description: '', dueDate: '', subject: '', priority: PRIORITY.MEDIUM };
  const [form,   setForm]   = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  // ── Filtered list ─────────────────────────────────────────
  const filtered = useMemo(() => {
    let list = assignments;
    if (activeFilter !== 'All') {
      list = list.filter((a) => a.status === activeFilter);
    }
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      list = list.filter(
        (a) => a.title.toLowerCase().includes(q) || a.subject?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [assignments, activeFilter, searchText]);

  // ── Handlers ──────────────────────────────────────────────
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
    Alert.alert(
      'Delete Assignment',
      'Delete this assignment permanently?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => removeAssignment(id) },
      ]
    );
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required.';
    if (!form.dueDate.trim()) e.dueDate = 'Due date is required (YYYY-MM-DD).';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    isEditing ? await editAssignment(form) : await addAssignment(form);
    setModalVisible(false);
  };

  const filters = ['All', STATUS.PENDING, STATUS.IN_PROGRESS, STATUS.COMPLETED];

  // ── Render ────────────────────────────────────────────────
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Search bar */}
      <View style={styles.searchRow}>
        <TextInput
          placeholder="Search assignments…"
          value={searchText}
          onChangeText={setSearchText}
          mode="outlined"
          style={styles.searchInput}
          left={<TextInput.Icon icon="magnify" />}
          right={searchText ? <TextInput.Icon icon="close" onPress={() => setSearchText('')} /> : null}
          dense
        />
      </View>

      {/* Filter chips */}
      <View style={styles.filtersRow}>
        {filters.map((f) => (
          <Chip
            key={f}
            selected={activeFilter === f}
            onPress={() => setActiveFilter(f)}
            style={styles.chip}
            textStyle={{ fontSize: 12 }}
          >
            {f}
          </Chip>
        ))}
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <AssignmentItem
            item={item}
            onEdit={openEdit}
            onDelete={handleDelete}
            onToggle={toggleAssignmentStatus}
          />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="clipboard-text-outline"
            title="No Assignments Found"
            subtitle={searchText ? 'Try a different search term' : 'Tap + to add an assignment'}
          />
        }
      />

      {/* Add/Edit Modal */}
      <FormModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={isEditing ? 'Edit Assignment' : 'New Assignment'}
      >
        <TextInput
          label="Title *"
          value={form.title}
          onChangeText={(t) => setForm({ ...form, title: t })}
          mode="outlined"
          style={styles.input}
          error={!!errors.title}
        />
        <HelperText type="error" visible={!!errors.title}>{errors.title}</HelperText>

        <TextInput
          label="Description"
          value={form.description}
          onChangeText={(t) => setForm({ ...form, description: t })}
          mode="outlined"
          style={styles.input}
          multiline
          numberOfLines={2}
        />

        <TextInput
          label="Due Date * (YYYY-MM-DD)"
          value={form.dueDate}
          onChangeText={(t) => setForm({ ...form, dueDate: t })}
          mode="outlined"
          style={styles.input}
          error={!!errors.dueDate}
          placeholder="2025-12-31"
        />
        <HelperText type="error" visible={!!errors.dueDate}>{errors.dueDate}</HelperText>

        {/* Subject picker */}
        <Text style={[styles.fieldLabel, { color: theme.colors.onSurface }]}>Subject</Text>
        <View style={styles.chipRow}>
          {subjects.map((s) => (
            <Chip
              key={s.id}
              selected={form.subject === s.name}
              onPress={() => setForm({ ...form, subject: s.name })}
              style={[styles.chip, { borderColor: s.color }]}
              textStyle={{ fontSize: 12 }}
            >
              {s.name}
            </Chip>
          ))}
        </View>

        {/* Priority picker */}
        <Text style={[styles.fieldLabel, { color: theme.colors.onSurface }]}>Priority</Text>
        <View style={styles.chipRow}>
          {Object.values(PRIORITY).map((p) => (
            <Chip
              key={p}
              selected={form.priority === p}
              onPress={() => setForm({ ...form, priority: p })}
              style={styles.chip}
              textStyle={{ fontSize: 12 }}
            >
              {p}
            </Chip>
          ))}
        </View>

        <Button
          mode="contained"
          onPress={handleSave}
          style={styles.saveBtn}
          labelStyle={{ fontSize: 15 }}
        >
          {isEditing ? 'Update' : 'Add Assignment'}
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
  searchRow: { paddingHorizontal: 16, paddingTop: 12 },
  searchInput: { fontSize: 14 },
  filtersRow: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 8, gap: 6 },
  chip: { marginRight: 4 },
  list: { padding: 16, paddingBottom: 100 },

  card: {
    flexDirection: 'row',
    borderRadius: 16,
    marginBottom: 12,
    padding: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  doneCard: { opacity: 0.65 },
  checkbox: { marginRight: 10, paddingTop: 2 },
  title:    { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  doneText: { textDecorationLine: 'line-through' },
  metaRow:  { flexDirection: 'row', marginBottom: 4 },
  meta:     { fontSize: 12 },
  desc:     { fontSize: 12, marginBottom: 6 },
  actions:  { justifyContent: 'center', gap: 4 },
  iconBtn:  { padding: 5 },

  input:       { marginBottom: 4 },
  fieldLabel:  { fontSize: 14, fontWeight: '600', marginTop: 12, marginBottom: 6 },
  chipRow:     { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  saveBtn:     { marginTop: 20, borderRadius: 12 },
  fab:         { position: 'absolute', right: 20, bottom: 20 },
});

export default AssignmentsScreen;
