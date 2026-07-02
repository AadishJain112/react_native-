// ─────────────────────────────────────────────────────────────
// AuthContext.js
// Manages login / logout state locally (no server involved).
//
// The app just stores a boolean + user credentials in
// AsyncStorage.  On launch the Navigator reads isLoggedIn to
// decide whether to show the Login screen or the Main tabs.
// ─────────────────────────────────────────────────────────────

import React, { createContext, useContext, useState, useEffect } from 'react';
import { loadData, saveData, removeData } from '../storage/storage';
import { STORAGE_KEYS } from '../utils/constants';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isLoggedIn,    setIsLoggedIn]    = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true); // checking stored state

  // Check persisted login status once on mount
  useEffect(() => {
    (async () => {
      const stored = await loadData(STORAGE_KEYS.IS_LOGGED_IN, false);
      setIsLoggedIn(stored);
      setIsAuthLoading(false);
    })();
  }, []);

  /**
   * login(username, password)
   * We store a hard-coded credential for demo purposes.
   * In a real app this would call an API.
   * Returns { success, message }.
   */
  const login = async (username, password) => {
    // Simple local validation — accept any non-empty credentials
    if (!username.trim() || !password.trim()) {
      return { success: false, message: 'Please enter username and password.' };
    }
    if (password.length < 4) {
      return { success: false, message: 'Password must be at least 4 characters.' };
    }

    await saveData(STORAGE_KEYS.IS_LOGGED_IN, true);
    setIsLoggedIn(true);
    return { success: true };
  };

  /**
   * logout()
   * Clears the login flag and navigates back to the Login screen.
   */
  const logout = async () => {
    await removeData(STORAGE_KEYS.IS_LOGGED_IN);
    setIsLoggedIn(false);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, isAuthLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};
