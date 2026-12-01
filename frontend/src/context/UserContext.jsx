import { createContext, useContext, useEffect, useState } from 'react';

const UserContext = createContext(null);

const USER_KEY = 'jansathi_user';
const SAVED_KEY = 'jansathi_saved_schemes';

/**
 * Provides lightweight client-side citizen session and bookmarked schemes state.
 */
export function UserProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [savedIds, setSavedIds] = useState(() => {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      return raw ? JSON.parse(raw) : ['pm-kisan', 'ayushman-bharat'];
    } catch {
      return ['pm-kisan', 'ayushman-bharat'];
    }
  });

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(USER_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage errors
    }
  }, [savedIds]);

  const login = (profile) => setUser(profile);
  const logout = () => setUser(null);

  const toggleSavedScheme = (schemeId) => {
    setSavedIds((prev) =>
      prev.includes(schemeId)
        ? prev.filter((id) => id !== schemeId)
        : [...prev, schemeId]
    );
  };

  return (
    <UserContext.Provider
      value={{ user, login, logout, savedIds, toggleSavedScheme }}
    >
      {children}
    </UserContext.Provider>
  );
}

/**
 * Returns { user, login, logout, savedIds, toggleSavedScheme }.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return ctx;
}
