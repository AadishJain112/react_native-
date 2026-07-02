// ─────────────────────────────────────────────────────────────
// TasksScreen.js
// Daily study tasks — add, complete, delete, search, filter.
// Tasks are simpler than assignments: just title, subject,
// priority, and a completed boolean.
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
import { PRIORITY } from '../utils/constants';

// ── Task list item ────────────────────────────────────────────
const TaskItem = ({ item, onToggle, onEdit, onDelete }) => {
  const theme = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.colors.cardBg }]}>
      {/* Tap to toggle completion */}
      <TouchableOpacity onPress={() => onToggle(item.id)} style={styles.checkWrap}>
        <MaterialCommunityIcons
          name={item.completed ? 'checkbox-marked-circle' : 'checkbox-blank-circle-outline'}
          size={26}
          color={item.completed ? '#4CAF50' : theme.colors.outline}
        />
      </TouchableOpacity>

      <View style={{ flex: 1 }}>
        <Text
          style={[
            styles.title,
            { color: theme.colors.onSurface },
            item.completed && styles.strikeThrough,
          ]}
          numberOfLines={1}
        >
          {item.title}
        </Text>
        {item.subject ? (
          <Text style={[styles.subject, { color: theme.colors.textSecondary }]}>
            {item.subject}
          </Text>
        ) : null}
        <PriorityBadge priority={item.priority} />
      </View>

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
const TasksScreen = () => {
  const theme = useTheme();
  const { tasks, subjects, addTask, editTask, removeTask, toggleTask } = useAppContext();

  const [searchText,   setSearchText]   = useState('');
  const [filterStatus, setFilterStatus] = useState('All'); // All | Pending | Completed
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing,    setIsEditing]    = useState(false);

  const EMPTY_FORM = { title: '', subject: '', priority: PRIORITY.MEDIUM };
  const [form,   setForm]   = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  // ── Filtered list ─────────────────────────────────────────
  const filtered = useMemo(() => {
    let list = tasks;
    if (filterStatus === 'Pending')   list = list.filter((t) => !t.completed);
    if (filterStatus === 'Completed') list = list.filter((t) => t.completed);
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      list = list.filter(
        (t) => t.title.toLowerCase().includes(q) || t.subject?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [tasks, filterStatus, searchText]);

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
    Alert.alert('Delete Task', 'Remove this task?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => removeTask(id) },
    ]);
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Task title is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    isEditing ? await editTask(form) : await addTask(form);
    setModalVisible(false);
  };

  // Completion count
  const doneCount = tasks.filter((t) => t.completed).length;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Progress summary */}
      <View style={[styles.summary, { backgroundColor: theme.colors.primary }]}>
        <Text style={styles.summaryText}>
          {doneCount} / {tasks.length} tasks completed
        </Text>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <TextInput
          placeholder="Search tasks…"
          value={searchText}
          onChangeText={setSearchText}
          mode="outlined"
          style={styles.searchInput}
          left={<TextInput.Icon icon="magnify" />}
          right={searchText ? <TextInput.Icon icon="close" onPress={() => setSearchText('')} /> : null}
          dense
        />
      </View>

      {/* Filters */}
      <View style={styles.filtersRow}>
        {['All', 'Pending', 'Completed'].map((f) => (
          <Chip
            key={f}
            selected={filterStatus === f}
            onPress={() => setFilterStatus(f)}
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
          <TaskItem
            item={item}
            onToggle={toggleTask}
            onEdit={openEdit}
            onDelete={handleDelete}
          />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="check-circle-outline"
            title="No Tasks Found"
            subtitle={searchText ? 'Try a different keyword' : 'Tap + to create your first task'}
          />
        }
      />

      {/* Add/Edit Modal */}
      <FormModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={isEditing ? 'Edit Task' : 'New Task'}
      >
        <TextInput
          label="Task Title *"
          value={form.title}
          onChangeText={(t) => setForm({ ...form, title: t })}
          mode="outlined"
          style={styles.input}
          error={!!errors.title}
        />
        <HelperText type="error" visible={!!errors.title}>{errors.title}</HelperText>

        {/* Subject picker */}
        <Text style={[styles.fieldLabel, { color: theme.colors.onSurface }]}>Subject (optional)</Text>
        <View style={styles.chipRow}>
          <Chip
            selected={!form.subject}
            onPress={() => setForm({ ...form, subject: '' })}
            style={styles.chip}
            textStyle={{ fontSize: 12 }}
          >
            None
          </Chip>
          {subjects.map((s) => (
            <Chip
              key={s.id}
              selected={form.subject === s.name}
              onPress={() => setForm({ ...form, subject: s.name })}
              style={styles.chip}
              textStyle={{ fontSize: 12 }}
            >
              {s.name}
            </Chip>
          ))}
        </View>

        {/* Priority */}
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
          {isEditing ? 'Update Task' : 'Add Task'}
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
  container:   { flex: 1 },
  summary:     { padding: 14, alignItems: 'center' },
  summaryText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  searchRow:   { paddingHorizontal: 16, paddingTop: 12 },
  searchInput: { fontSize: 14 },
  filtersRow:  { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 8, gap: 6 },
  chip:        { marginRight: 4 },
  list:        { padding: 16, paddingBottom: 100 },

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
  checkWrap:     { marginRight: 10, paddingTop: 2 },
  title:         { fontSize: 15, fontWeight: '600' },
  strikeThrough: { textDecorationLine: 'line-through', opacity: 0.6 },
  subject:       { fontSize: 12, marginTop: 3, marginBottom: 6 },
  actions:       { justifyContent: 'center', gap: 4 },
  iconBtn:       { padding: 5 },

  input:      { marginBottom: 4 },
  fieldLabel: { fontSize: 14, fontWeight: '600', marginTop: 12, marginBottom: 6 },
  chipRow:    { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  saveBtn:    { marginTop: 20, borderRadius: 12 },
  fab:        { position: 'absolute', right: 20, bottom: 20 },
});

export default TasksScreen;
