// ─────────────────────────────────────────────────────────────
// SubjectsScreen.js
// Add, edit, and delete study subjects (e.g. Maths, Physics).
// Each subject has a name, colour, and optional description.
// A FAB opens the Add-Subject modal.
// ─────────────────────────────────────────────────────────────

import React, { useState } from 'react';
import {
  View, FlatList, StyleSheet, TouchableOpacity, Alert,
} from 'react-native';
import {
  Text, TextInput, Button, FAB, useTheme, HelperText,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAppContext } from '../context/AppContext';
import FormModal from '../components/FormModal';
import EmptyState from '../components/EmptyState';
import SubjectColorPicker from '../components/SubjectColorPicker';
import { SUBJECT_COLORS } from '../utils/constants';

// ── Single subject card ───────────────────────────────────────
const SubjectCard = ({ subject, onEdit, onDelete }) => {
  const theme = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.colors.cardBg }]}>
      {/* Colour indicator strip */}
      <View style={[styles.strip, { backgroundColor: subject.color }]} />

      <View style={styles.cardBody}>
        {/* Name + description */}
        <View style={{ flex: 1 }}>
          <Text style={[styles.cardName, { color: theme.colors.onSurface }]}>
            {subject.name}
          </Text>
          {subject.description ? (
            <Text style={[styles.cardDesc, { color: theme.colors.textSecondary }]} numberOfLines={1}>
              {subject.description}
            </Text>
          ) : null}
        </View>

        {/* Action buttons */}
        <TouchableOpacity onPress={() => onEdit(subject)} style={styles.iconBtn}>
          <MaterialCommunityIcons name="pencil-outline" size={20} color={theme.colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onDelete(subject.id)} style={styles.iconBtn}>
          <MaterialCommunityIcons name="delete-outline" size={20} color="#F44336" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ── Main screen ───────────────────────────────────────────────
const SubjectsScreen = () => {
  const theme = useTheme();
  const { subjects, addSubject, editSubject, removeSubject } = useAppContext();

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing,    setIsEditing]    = useState(false);

  // Form fields
  const [form,   setForm]   = useState({ name: '', description: '', color: SUBJECT_COLORS[0] });
  const [errors, setErrors] = useState({});

  // ── Helpers ──────────────────────────────────────────────
  const openAdd = () => {
    setForm({ name: '', description: '', color: SUBJECT_COLORS[0] });
    setErrors({});
    setIsEditing(false);
    setModalVisible(true);
  };

  const openEdit = (subject) => {
    setForm({ ...subject });
    setErrors({});
    setIsEditing(true);
    setModalVisible(true);
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Delete Subject',
      'Are you sure you want to delete this subject?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => removeSubject(id) },
      ]
    );
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Subject name is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    if (isEditing) {
      await editSubject(form);
    } else {
      await addSubject(form);
    }
    setModalVisible(false);
  };

  // ── Render ────────────────────────────────────────────────
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={subjects}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SubjectCard subject={item} onEdit={openEdit} onDelete={handleDelete} />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="book-open-blank-variant"
            title="No Subjects Yet"
            subtitle="Tap the + button to add your first subject"
          />
        }
      />

      {/* Add/Edit Modal */}
      <FormModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={isEditing ? 'Edit Subject' : 'Add Subject'}
      >
        <TextInput
          label="Subject Name *"
          value={form.name}
          onChangeText={(t) => setForm({ ...form, name: t })}
          mode="outlined"
          style={styles.input}
          error={!!errors.name}
        />
        <HelperText type="error" visible={!!errors.name}>{errors.name}</HelperText>

        <TextInput
          label="Description (optional)"
          value={form.description}
          onChangeText={(t) => setForm({ ...form, description: t })}
          mode="outlined"
          style={styles.input}
          multiline
          numberOfLines={2}
        />

        {/* Colour picker */}
        <Text style={[styles.label, { color: theme.colors.onSurface }]}>Pick a colour</Text>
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
          {isEditing ? 'Update Subject' : 'Add Subject'}
        </Button>
      </FormModal>

      {/* FAB */}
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
  strip:     { width: 6 },
  cardBody:  { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 14 },
  cardName:  { fontSize: 16, fontWeight: '700' },
  cardDesc:  { fontSize: 13, marginTop: 3 },
  iconBtn:   { padding: 6, marginLeft: 4 },
  input:     { marginBottom: 4 },
  label:     { fontSize: 14, fontWeight: '600', marginTop: 12, marginBottom: 8 },
  saveBtn:   { marginTop: 20, borderRadius: 12 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
  },
});

export default SubjectsScreen;
