import React, { createContext, useContext, useState } from 'react';
import { useAuth, API_URL } from './AuthContext.jsx';

const DailyAssessmentContext = createContext();

export const useDailyAssessment = () => useContext(DailyAssessmentContext);

export const DailyAssessmentProvider = ({ children }) => {
  const { user, token } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [progressData, setProgressData] = useState(null);

  const fetchProgress = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/daily-assessment/progress`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch progress');
      setProgressData(data);
    } catch (err) {
      console.error('fetchProgress error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // stream & department are now explicit params so the backend can enforce subject isolation
  const generateQuiz = async (topic, difficulty = 'Intermediate', stream = '', department = '', eduType = 'college') => {
    setLoading(true);
    setError(null);
    try {
      const educationType = eduType || user?.educationType || 'college';
      const res = await fetch(`${API_URL}/daily-assessment/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ topic, difficulty, educationType, stream, department })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to generate quiz');
      return data;
    } catch (err) {
      console.error('generateQuiz error:', err);
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const submitQuiz = async (quizId, answers) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/daily-assessment/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ quizId, answers })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to submit quiz');
      await fetchProgress();
      return data;
    } catch (err) {
      console.error('submitQuiz error:', err);
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return (
    <DailyAssessmentContext.Provider value={{
      loading, error, progressData, fetchProgress, generateQuiz, submitQuiz
    }}>
      {children}
    </DailyAssessmentContext.Provider>
  );
};