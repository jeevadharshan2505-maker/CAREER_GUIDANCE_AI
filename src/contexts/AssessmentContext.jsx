import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth, API_URL } from './AuthContext.jsx';

const AssessmentContext = createContext();

export const AssessmentProvider = ({ children }) => {
  const { token, user } = useAuth();
  const [currentAssessment, setCurrentAssessment] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadHistory = async () => {
      if (!token) { setHistory([]); setCurrentAssessment(null); return; }
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/assessment/history`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setHistory(data);
          if (data.length > 0) setCurrentAssessment(data[0]);
        }
      } catch (err) {
        console.error('Fetch assessment history error:', err);
      } finally {
        setLoading(false);
      }
    };
    loadHistory();
  }, [token]);

  const submitAssessment = async (assessmentData) => {
    if (!token) throw new Error('Authentication required');
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/assessment/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(assessmentData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to generate guidance');
      setCurrentAssessment(data);
      setHistory(prev => [data, ...prev]);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const selectHistoryAssessment = (assessment) => setCurrentAssessment(assessment);

  // Legacy: AI-generated colleges (Gemini fallback)
  const fetchDynamicColleges = async (state, stream, course) => {
    if (!token) return [];
    try {
      const res = await fetch(`${API_URL}/assessment/colleges`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ state, stream, course })
      });
      if (!res.ok) throw new Error('Failed to fetch colleges');
      const data = await res.json();
      return data.recommendedColleges || [];
    } catch (err) {
      console.error('fetchDynamicColleges error:', err);
      return [];
    }
  };

  /**
   * searchColleges — queries the structured 180+ college database
   * @param {Object} params - { state, stream, course, specialization, search, page, limit }
   * @returns {Promise<{ colleges, total, page, totalPages, allStates, totalInDB }>}
   */
  const searchColleges = async (params = {}) => {
    if (!token) return { colleges: [], total: 0, page: 1, totalPages: 1, allStates: [], totalInDB: 0 };
    try {
      const query = new URLSearchParams();
      if (params.state)          query.set('state', params.state);
      if (params.stream)         query.set('stream', params.stream);
      if (params.course)         query.set('course', params.course);
      if (params.specialization) query.set('specialization', params.specialization);
      if (params.type)           query.set('type', params.type);
      if (params.search)         query.set('search', params.search);
      if (params.page)           query.set('page', params.page);
      if (params.limit)          query.set('limit', params.limit);

      console.log('[API Client] searchColleges requesting:', query.toString());

      const res = await fetch(`${API_URL}/colleges?${query.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to search colleges');
      return await res.json();
    } catch (err) {
      console.error('searchColleges error:', err);
      return { colleges: [], total: 0, page: 1, totalPages: 1, allStates: [], totalInDB: 0 };
    }
  };

  /**
   * fetchCollegeMeta — returns states, streams, total counts for filter dropdowns
   */
  const fetchCollegeMeta = async () => {
    if (!token) return { states: [], streams: [], totalColleges: 0 };
    try {
      const res = await fetch(`${API_URL}/colleges/meta`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch meta');
      return await res.json();
    } catch (err) {
      console.error('fetchCollegeMeta error:', err);
      return { states: [], streams: [], totalColleges: 0 };
    }
  };


  /**
   * searchCourseCutoffs — queries the course-wise cutoff database
   * @param {Object} params - { cutoff, state, type, city, course, search, page, limit }
   * @returns {Promise<{ colleges, totalColleges, totalCourses, page, totalPages }>}
   */
  const searchCourseCutoffs = async (params = {}) => {
    if (!token) return { colleges: [], totalColleges: 0, totalCourses: 0, page: 1, totalPages: 1 };
    try {
      const query = new URLSearchParams();
      if (params.cutoff !== undefined && params.cutoff !== '') query.set('cutoff', params.cutoff);
      if (params.state)          query.set('state', params.state);
      if (params.type)           query.set('type', params.type);
      if (params.city)           query.set('city', params.city);
      if (params.course)         query.set('course', params.course);
      if (params.search)         query.set('search', params.search);
      if (params.admissionBasis) query.set('admissionBasis', params.admissionBasis);
      if (params.page)           query.set('page', params.page);
      if (params.limit)          query.set('limit', params.limit);
      console.log('[API Client] searchCourseCutoffs:', query.toString());
      const res = await fetch(`${API_URL}/cutoff/search?${query.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to search course cutoffs');
      return await res.json();
    } catch (err) {
      console.error('searchCourseCutoffs error:', err);
      return { colleges: [], totalColleges: 0, totalCourses: 0, page: 1, totalPages: 1 };
    }
  };

  /**
   * fetchCutoffMeta — returns distinct states, cities, types, courseNames for filter dropdowns
   */
  const fetchCutoffMeta = async () => {
    if (!token) return { states: [], cities: [], types: [], courseNames: [], admissionBases: [] };
    try {
      const res = await fetch(`${API_URL}/cutoff/meta`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch cutoff meta');
      return await res.json();
    } catch (err) {
      console.error('fetchCutoffMeta error:', err);
      return { states: [], cities: [], types: [], courseNames: [], admissionBases: [] };
    }
  };

  /**
   * explainCutoffRec — calls Gemini AI to explain a course recommendation
   */
  const explainCutoffRec = async (params = {}) => {
    if (!token) return 'Authentication required.';
    try {
      const res = await fetch(`${API_URL}/cutoff/ai-explain`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(params),
      });
      if (!res.ok) throw new Error('AI explain failed');
      const data = await res.json();
      return data.explanation || 'No explanation available.';
    } catch (err) {
      console.error('explainCutoffRec error:', err);
      return 'AI explanation temporarily unavailable.';
    }
  };

  
  /**
   * importCutoffCSV — uploads an array of parsed CSV objects to the backend
   */
  const importCutoffCSV = async (records) => {
    if (!token) throw new Error('Authentication required');
    try {
      const res = await fetch(`${API_URL}/cutoff/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(records)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Import failed');
      return data;
    } catch (err) {
      console.error('importCutoffCSV error:', err);
      throw err;
    }
  };

  return (
    <AssessmentContext.Provider value={{
      currentAssessment, history, loading, error,
      submitAssessment, selectHistoryAssessment,
      fetchDynamicColleges, searchColleges, fetchCollegeMeta,
      searchCourseCutoffs, fetchCutoffMeta, explainCutoffRec, importCutoffCSV
    }}>
      {children}
    </AssessmentContext.Provider>
  );
};

export const useAssessment = () => useContext(AssessmentContext);
