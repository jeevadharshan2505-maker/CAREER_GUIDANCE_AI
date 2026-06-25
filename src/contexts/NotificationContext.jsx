import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { useAuth, API_URL } from './AuthContext.jsx';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const { token, user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const pollRef = useRef(null);

  const authHeaders = useCallback(() => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  }), [token]);

  const fetchNotifications = useCallback(async (category = 'All') => {
    if (!token) return;
    setLoading(true);
    try {
      const url = category && category !== 'All'
        ? `${API_URL}/notifications?category=${category}&limit=50`
        : `${API_URL}/notifications?limit=50`;
      const res = await fetch(url, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (err) {
      console.error('Notification fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [token, authHeaders]);

  const fetchUnreadCount = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/notifications/unread-count`, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setUnreadCount(data.count || 0);
      }
    } catch (err) {
      // Silent failure for background polling
    }
  }, [token, authHeaders]);

  const markAsRead = useCallback(async (id) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/notifications/${id}/read`, {
        method: 'PUT',
        headers: authHeaders()
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('Mark as read error:', err);
    }
  }, [token, authHeaders]);

  const markAllAsRead = useCallback(async (category = 'All') => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/notifications/read-all`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ category })
      });
      if (res.ok) {
        setNotifications(prev =>
          prev.map(n => (category === 'All' || n.category === category) ? { ...n, isRead: true } : n)
        );
        setUnreadCount(0);
      }
    } catch (err) {
      console.error('Mark all as read error:', err);
    }
  }, [token, authHeaders]);

  // Load on login, poll every 3 minutes for new notifications
  useEffect(() => {
    if (!user || !token) {
      setNotifications([]);
      setUnreadCount(0);
      if (pollRef.current) clearInterval(pollRef.current);
      return;
    }

    fetchNotifications();

    pollRef.current = setInterval(() => {
      fetchUnreadCount();
    }, 3 * 60 * 1000); // poll every 3 minutes

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [user, token]);

  const recentNotifications = notifications.slice(0, 5);

  return (
    <NotificationContext.Provider value={{
      notifications,
      recentNotifications,
      unreadCount,
      loading,
      fetchNotifications,
      markAsRead,
      markAllAsRead
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
