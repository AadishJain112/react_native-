// ─────────────────────────────────────────────────────────────
// helpers.js
// Pure utility functions — no React, no side-effects.
// Import these anywhere you need date formatting, ID generation,
// or validation logic.
// ─────────────────────────────────────────────────────────────

import { format, formatDistanceToNow, isPast, differenceInDays } from 'date-fns';

// ── ID Generation ─────────────────────────────────────────────
/**
 * Creates a unique string ID using timestamp + random number.
 * We avoid the uuid package to keep the bundle small.
 */
export const generateId = () =>
  `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// ── Date Helpers ──────────────────────────────────────────────
/**
 * Format a date string or Date object as "Jan 15, 2025"
 */
export const formatDate = (date) => {
  if (!date) return '';
  try {
    return format(new Date(date), 'MMM dd, yyyy');
  } catch {
    return '';
  }
};

/**
 * Format as "Mon, Jan 15"
 */
export const formatShortDate = (date) => {
  if (!date) return '';
  try {
    return format(new Date(date), 'EEE, MMM dd');
  } catch {
    return '';
  }
};

/**
 * "3 days ago" / "in 2 days" — human-readable relative time
 */
export const timeAgo = (date) => {
  if (!date) return '';
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  } catch {
    return '';
  }
};

/**
 * Returns how many days remain until a date (positive = future)
 */
export const daysUntil = (date) => {
  if (!date) return 0;
  try {
    return differenceInDays(new Date(date), new Date());
  } catch {
    return 0;
  }
};

/**
 * Returns true if the given date is in the past
 */
export const isOverdue = (date) => {
  if (!date) return false;
  try {
    return isPast(new Date(date));
  } catch {
    return false;
  }
};

/**
 * Format seconds as MM:SS string (used by Pomodoro timer)
 */
export const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

// ── Statistics Helpers ────────────────────────────────────────
/**
 * Returns completion percentage (0-100) given completed/total counts
 */
export const calcCompletionRate = (completed, total) => {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
};

// ── Validation ────────────────────────────────────────────────
/**
 * Validates a simple profile/task form.
 * Returns an object with field-level error messages.
 */
export const validateRequired = (fields) => {
  const errors = {};
  Object.entries(fields).forEach(([key, value]) => {
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      errors[key] = `${key.charAt(0).toUpperCase() + key.slice(1)} is required`;
    }
  });
  return errors;
};

/**
 * Simple email format check
 */
export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// ── String helpers ────────────────────────────────────────────
/**
 * Capitalise the first letter of a string
 */
export const capitalize = (str = '') =>
  str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

/**
 * Truncate a long string to maxLen characters and add "…"
 */
export const truncate = (str = '', maxLen = 60) =>
  str.length > maxLen ? str.substring(0, maxLen) + '…' : str;
