// ─────────────────────────────────────────────────────────────
// NotesScreen.js
// Create, view, edit, delete and search notes.
// Each note has a title, body text, and an optional subject tag.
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
import { formatDate, truncate } from '../utils/helpers';

// ── Note card ─────────────────────────────────────────────────
const NoteCard = ({ item, onEdit, onDelete }) => {
  const theme = useTheme();
  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.colors.cardBg }]}
      onPress={() => onEdit(item)}
      activeOpacity={0.85}
    >
      {/* Tag strip if subject set */}
      {item.subject ? (
        <View style={[styles.tagStrip, { backgroundColor: theme.colors.primary + '20' }]}>
          <Text style={[styles.tagText, { color: theme.colors.primary }]}>
            {item.subject}
          </Text>
        </View>
      ) : null}

      <View style={styles.cardBody}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.noteTitle, { color: theme.colors.onSurface }]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={[styles.notePreview, { color: theme.colors.textSecondary }]} numberOfLines={2}>
            {item.body || 'No content'}
          </Text>
          <Text style={[styles.noteDate, { color: theme.colors.textSecondary }]}>
            {formatDate(item.createdAt)}
          </Text>
        </View>

        <TouchableOpacity onPress={() => onDelete(item.id)} style={styles.deleteBtn}>
          <MaterialCommunityIcons name="delete-outline" size={20} color="#F44336" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

// ── Main screen ───────────────────────────────────────────────
const NotesScreen = () => {
  const theme = useTheme();
  const { notes, subjects, addNote, editNote, removeNote } = useAppContext();

  const [searchText,   setSearchText]   = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing,    setIsEditing]    = useState(false);

  const EMPTY_FORM = { title: '', body: '', subject: '' };
  const [form,   setForm]   = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  // ── Filtered list ─────────────────────────────────────────
  const filtered = useMemo(() => {
    if (!searchText.trim()) return notes;
    const q = searchText.toLowerCase();
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.body?.toLowerCase().includes(q) ||
        n.subject?.toLowerCase().includes(q)
    );
  }, [notes, searchText]);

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
    Alert.alert('Delete Note', 'Delete this note permanently?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => removeNote(id) },
    ]);
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    isEditing ? await editNote(form) : await addNote(form);
    setModalVisible(false);
  };

  // ── Render ────────────────────────────────────────────────
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Search */}
      <View style={styles.searchRow}>
        <TextInput
          placeholder="Search notes…"
          value={searchText}
          onChangeText={setSearchText}
          mode="outlined"
          style={styles.searchInput}
          left={<TextInput.Icon icon="magnify" />}
          right={searchText ? <TextInput.Icon icon="close" onPress={() => setSearchText('')} /> : null}
          dense
        />
      </View>

      {/* Notes count */}
      <Text style={[styles.countText, { color: theme.colors.textSecondary }]}>
        {filtered.length} note{filtered.length !== 1 ? 's' : ''}
      </Text>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <NoteCard item={item} onEdit={openEdit} onDelete={handleDelete} />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="note-text-outline"
            title="No Notes Yet"
            subtitle={searchText ? 'No notes match your search' : 'Tap + to write your first note'}
          />
        }
      />

      {/* Add/Edit Modal */}
      <FormModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={isEditing ? 'Edit Note' : 'New Note'}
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
          label="Note content"
          value={form.body}
          onChangeText={(t) => setForm({ ...form, body: t })}
          mode="outlined"
          style={styles.bodyInput}
          multiline
          numberOfLines={6}
        />

        {/* Subject tag */}
        <Text style={[styles.fieldLabel, { color: theme.colors.onSurface }]}>Tag a subject</Text>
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

        <Button
          mode="contained"
          onPress={handleSave}
          style={styles.saveBtn}
          labelStyle={{ fontSize: 15 }}
        >
          {isEditing ? 'Update Note' : 'Save Note'}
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
  searchRow:   { paddingHorizontal: 16, paddingTop: 12 },
  searchInput: { fontSize: 14 },
  countText:   { paddingHorizontal: 20, paddingTop: 6, fontSize: 12 },
  list:        { padding: 16, paddingBottom: 100 },

  card: {
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  tagStrip:    { paddingHorizontal: 14, paddingVertical: 4 },
  tagText:     { fontSize: 11, fontWeight: '700' },
  cardBody:    { flexDirection: 'row', padding: 14, alignItems: 'flex-start' },
  noteTitle:   { fontSize: 15, fontWeight: '700', marginBottom: 6 },
  notePreview: { fontSize: 13, lineHeight: 19 },
  noteDate:    { fontSize: 11, marginTop: 8 },
  deleteBtn:   { padding: 4, marginLeft: 8 },

  input:      { marginBottom: 4 },
  bodyInput:  { marginBottom: 4, minHeight: 120 },
  fieldLabel: { fontSize: 14, fontWeight: '600', marginTop: 12, marginBottom: 6 },
  chipRow:    { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip:       {},
  saveBtn:    { marginTop: 20, borderRadius: 12 },
  fab:        { position: 'absolute', right: 20, bottom: 20 },
});

export default NotesScreen;
