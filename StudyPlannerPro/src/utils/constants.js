// ─────────────────────────────────────────────────────────────
// constants.js
// App-wide magic numbers and string keys in one place.
// Changing a value here updates every file that imports it.
// ─────────────────────────────────────────────────────────────

// AsyncStorage key names
export const STORAGE_KEYS = {
  USER_PROFILE: '@studyplanner_user',
  SUBJECTS:     '@studyplanner_subjects',
  ASSIGNMENTS:  '@studyplanner_assignments',
  TASKS:        '@studyplanner_tasks',
  EXAMS:        '@studyplanner_exams',
  NOTES:        '@studyplanner_notes',
  STUDY_HOURS:  '@studyplanner_study_hours',
  SETTINGS:     '@studyplanner_settings',
  IS_LOGGED_IN: '@studyplanner_logged_in',
};

// Pomodoro default durations (in seconds)
export const POMODORO = {
  WORK_DURATION:  25 * 60,  // 25 minutes
  BREAK_DURATION:  5 * 60,  // 5 minutes
};

// Priority levels used by assignments & tasks
export const PRIORITY = {
  LOW:    'Low',
  MEDIUM: 'Medium',
  HIGH:   'High',
};

// Color coding for each priority
export const PRIORITY_COLORS = {
  Low:    '#4CAF50',
  Medium: '#FF9800',
  High:   '#F44336',
};

// Subject color palette — user picks one when creating a subject
export const SUBJECT_COLORS = [
  '#6C63FF', '#FF6584', '#43E97B', '#FA8231',
  '#00C3FF', '#F7971E', '#12C2E9', '#C471ED',
  '#2980B9', '#E74C3C', '#1ABC9C', '#9B59B6',
];

// Status values for assignments / tasks
export const STATUS = {
  PENDING:    'Pending',
  IN_PROGRESS:'In Progress',
  COMPLETED:  'Completed',
};
