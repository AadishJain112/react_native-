// ─────────────────────────────────────────────────────────────
// AppContext.js
// The single global store for Study Planner Pro.
//
// HOW IT WORKS:
//   1. React.createContext() creates an empty context object.
//   2. AppProvider is a component that wraps the whole app.
//   3. Inside AppProvider we hold all state with useState.
//   4. Every screen can call useAppContext() to read or update
//      any piece of state — no prop drilling needed.
//
// STATE MANAGED HERE:
//   • isDarkMode          – boolean for dark/light theme
//   • userProfile         – name, email, avatar colour, study goal
//   • subjects            – array of subject objects
//   • assignments         – array of assignment objects
//   • tasks               – array of daily task objects
//   • exams               – array of exam objects
//   • notes               – array of note objects
//   • studyHours          – total hours logged via Pomodoro
//   • isLoading           – global loading flag (splash / init)
// ─────────────────────────────────────────────────────────────

import React, { createContext, useContext, useState, useEffect } from 'react';
import { loadData, saveData, addItem, updateItem, deleteItem } from '../storage/storage';
import { STORAGE_KEYS } from '../utils/constants';
import { generateId } from '../utils/helpers';

// ── Create the context ────────────────────────────────────────
const AppContext = createContext(null);

// ── Default profile (shown before user sets it up) ───────────
const DEFAULT_PROFILE = {
  name: 'Student',
  email: '',
  avatarColor: '#6C63FF',
  dailyGoal: 4, // study hours per day
  totalStudyHours: 0,
};

// ── Provider component ────────────────────────────────────────
export const AppProvider = ({ children }) => {
  // ── State declarations ──────────────────────────────────────
  const [isDarkMode,   setIsDarkMode]   = useState(false);
  const [userProfile,  setUserProfile]  = useState(DEFAULT_PROFILE);
  const [subjects,     setSubjects]     = useState([]);
  const [assignments,  setAssignments]  = useState([]);
  const [tasks,        setTasks]        = useState([]);
  const [exams,        setExams]        = useState([]);
  const [notes,        setNotes]        = useState([]);
  const [studyHours,   setStudyHours]   = useState(0);
  const [isLoading,    setIsLoading]    = useState(true);

  // ── Load persisted data on first mount ──────────────────────
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      const [
        profile, savedSubjects, savedAssignments,
        savedTasks, savedExams, savedNotes,
        savedHours, savedSettings,
      ] = await Promise.all([
        loadData(STORAGE_KEYS.USER_PROFILE,   DEFAULT_PROFILE),
        loadData(STORAGE_KEYS.SUBJECTS,       []),
        loadData(STORAGE_KEYS.ASSIGNMENTS,    []),
        loadData(STORAGE_KEYS.TASKS,          []),
        loadData(STORAGE_KEYS.EXAMS,          []),
        loadData(STORAGE_KEYS.NOTES,          []),
        loadData(STORAGE_KEYS.STUDY_HOURS,    0),
        loadData(STORAGE_KEYS.SETTINGS,       { darkMode: false }),
      ]);

      setUserProfile(profile);
      setSubjects(savedSubjects);
      setAssignments(savedAssignments);
      setTasks(savedTasks);
      setExams(savedExams);
      setNotes(savedNotes);
      setStudyHours(savedHours);
      setIsDarkMode(savedSettings.darkMode);
    } catch (err) {
      console.error('[AppContext] loadAllData error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Dark-mode toggle ─────────────────────────────────────────
  const toggleDarkMode = async () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    await saveData(STORAGE_KEYS.SETTINGS, { darkMode: next });
  };

  // ── Profile ──────────────────────────────────────────────────
  const updateProfile = async (profileData) => {
    const updated = { ...userProfile, ...profileData };
    setUserProfile(updated);
    await saveData(STORAGE_KEYS.USER_PROFILE, updated);
  };

  // ── Subjects ─────────────────────────────────────────────────
  const addSubject = async (subject) => {
    const newSubject = { ...subject, id: generateId(), createdAt: new Date().toISOString() };
    const updated = await addItem(STORAGE_KEYS.SUBJECTS, newSubject);
    setSubjects(updated);
  };

  const editSubject = async (subject) => {
    const updated = await updateItem(STORAGE_KEYS.SUBJECTS, subject);
    setSubjects(updated);
  };

  const removeSubject = async (id) => {
    const updated = await deleteItem(STORAGE_KEYS.SUBJECTS, id);
    setSubjects(updated);
  };

  // ── Assignments ──────────────────────────────────────────────
  const addAssignment = async (assignment) => {
    const newAssignment = {
      ...assignment,
      id: generateId(),
      createdAt: new Date().toISOString(),
      status: 'Pending',
    };
    const updated = await addItem(STORAGE_KEYS.ASSIGNMENTS, newAssignment);
    setAssignments(updated);
  };

  const editAssignment = async (assignment) => {
    const updated = await updateItem(STORAGE_KEYS.ASSIGNMENTS, assignment);
    setAssignments(updated);
  };

  const removeAssignment = async (id) => {
    const updated = await deleteItem(STORAGE_KEYS.ASSIGNMENTS, id);
    setAssignments(updated);
  };

  const toggleAssignmentStatus = async (id) => {
    const item = assignments.find((a) => a.id === id);
    if (!item) return;
    const next = item.status === 'Completed' ? 'Pending' : 'Completed';
    await editAssignment({ ...item, status: next });
  };

  // ── Tasks ────────────────────────────────────────────────────
  const addTask = async (task) => {
    const newTask = {
      ...task,
      id: generateId(),
      createdAt: new Date().toISOString(),
      completed: false,
    };
    const updated = await addItem(STORAGE_KEYS.TASKS, newTask);
    setTasks(updated);
  };

  const editTask = async (task) => {
    const updated = await updateItem(STORAGE_KEYS.TASKS, task);
    setTasks(updated);
  };

  const removeTask = async (id) => {
    const updated = await deleteItem(STORAGE_KEYS.TASKS, id);
    setTasks(updated);
  };

  const toggleTask = async (id) => {
    const item = tasks.find((t) => t.id === id);
    if (!item) return;
    await editTask({ ...item, completed: !item.completed });
  };

  // ── Exams ────────────────────────────────────────────────────
  const addExam = async (exam) => {
    const newExam = { ...exam, id: generateId(), createdAt: new Date().toISOString() };
    const updated = await addItem(STORAGE_KEYS.EXAMS, newExam);
    setExams(updated);
  };

  const editExam = async (exam) => {
    const updated = await updateItem(STORAGE_KEYS.EXAMS, exam);
    setExams(updated);
  };

  const removeExam = async (id) => {
    const updated = await deleteItem(STORAGE_KEYS.EXAMS, id);
    setExams(updated);
  };

  // ── Notes ────────────────────────────────────────────────────
  const addNote = async (note) => {
    const newNote = { ...note, id: generateId(), createdAt: new Date().toISOString() };
    const updated = await addItem(STORAGE_KEYS.NOTES, newNote);
    setNotes(updated);
  };

  const editNote = async (note) => {
    const updated = await updateItem(STORAGE_KEYS.NOTES, note);
    setNotes(updated);
  };

  const removeNote = async (id) => {
    const updated = await deleteItem(STORAGE_KEYS.NOTES, id);
    setNotes(updated);
  };

  // ── Study hours (incremented after each Pomodoro session) ────
  const addStudyHours = async (hours) => {
    const total = studyHours + hours;
    setStudyHours(total);
    await saveData(STORAGE_KEYS.STUDY_HOURS, total);
    // Also persist on the profile for the stats screen
    await updateProfile({ totalStudyHours: total });
  };

  // ── Expose everything via context value ──────────────────────
  const value = {
    // state
    isDarkMode,
    userProfile,
    subjects,
    assignments,
    tasks,
    exams,
    notes,
    studyHours,
    isLoading,

    // actions
    toggleDarkMode,
    updateProfile,

    addSubject,    editSubject,    removeSubject,
    addAssignment, editAssignment, removeAssignment, toggleAssignmentStatus,
    addTask,       editTask,       removeTask,       toggleTask,
    addExam,       editExam,       removeExam,
    addNote,       editNote,       removeNote,
    addStudyHours,

    // reload everything from disk
    refreshData: loadAllData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// ── Custom hook — shortcut for screens ───────────────────────
export const useAppContext = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside <AppProvider>');
  return ctx;
};
