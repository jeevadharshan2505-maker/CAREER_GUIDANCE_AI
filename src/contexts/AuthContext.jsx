import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();

export const API_URL = window.location.origin.includes('localhost') || window.location.origin.includes('127.0.0.1')
  ? 'http://localhost:5000/api'
  : '/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_URL}/auth/me`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (res.ok) {
          const userData = await res.json();
          setUser(userData);
        } else {
          // Token expired or invalid
          logout();
        }
      } catch (err) {
        console.error('Fetch user error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    setError(null);
    try {
      const loginRes = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await loginRes.json();
      if (!loginRes.ok) {
        throw new Error(data.message || 'Login failed');
      }

      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser({
        _id: data._id,
        name: data.name,
        email: data.email,
        age: data.age,
        state: data.state,
        district: data.district,
        educationType: data.educationType || null,
        plan: data.plan
      });
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const register = async (name, email, password, age, state, district, phone) => {
    setError(null);
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, age, state, district, phone })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser({
        _id: data._id,
        name: data.name,
        email: data.email,
        age: data.age,
        state: data.state,
        district: data.district,
        educationType: data.educationType || null,
        plan: data.plan
      });
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  
  const updateWhatsAppSettings = async (enabled, categories) => {
    if (!token) return false;
    try {
      const res = await fetch(`${API_URL}/auth/preferences`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ enabled, categories })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(prev => prev ? { ...prev, whatsappPreferences: data.whatsappPreferences } : null);
        return true;
      }
    } catch (err) {
      console.error('Update preferences error:', err);
    }
    return false;
  };

  const upgradePlan = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/auth/upgrade`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(prev => prev ? { ...prev, plan: data.plan } : null);
        return true;
      }
    } catch (err) {
      console.error('Upgrade plan error:', err);
    }
    return false;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, error, login, register, logout, upgradePlan, updateWhatsAppSettings }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);