import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';

// No auth in this MVP — instead the user picks which seeded account they are
// acting as from the nav. That identity drives posting, bidding, and messaging.
const UserContext = createContext(null);

const STORAGE_KEY = 'level.currentUserId';

export function UserProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? Number(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/profiles')
      .then((res) => {
        setUsers(res.data);
        setCurrentUserId((prev) => {
          if (prev && res.data.some((u) => u.id === prev)) return prev;
          return res.data[0]?.id ?? null;
        });
      })
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (currentUserId) localStorage.setItem(STORAGE_KEY, String(currentUserId));
  }, [currentUserId]);

  const currentUser = users.find((u) => u.id === currentUserId) || null;

  return (
    <UserContext.Provider
      value={{ users, currentUser, currentUserId, setCurrentUserId, loading }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within a UserProvider');
  return ctx;
}
