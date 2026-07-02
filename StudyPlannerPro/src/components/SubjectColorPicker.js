// ─────────────────────────────────────────────────────────────
// SubjectColorPicker.js
// A row of colour circles — user taps one to choose a colour
// for a subject.  Selected circle gets a tick icon.
// ─────────────────────────────────────────────────────────────

import React from 'react';
import { View, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SUBJECT_COLORS } from '../utils/constants';

const SubjectColorPicker = ({ selected, onSelect }) => {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={styles.row}>
        {SUBJECT_COLORS.map((color) => (
          <TouchableOpacity
            key={color}
            onPress={() => onSelect(color)}
            style={[
              styles.circle,
              { backgroundColor: color },
              selected === color && styles.selected,
            ]}
          >
            {selected === color && (
              <MaterialCommunityIcons name="check" size={16} color="#fff" />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingVertical: 4,
  },
  circle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selected: {
    borderWidth: 3,
    borderColor: '#fff',
  },
});

export default SubjectColorPicker;
