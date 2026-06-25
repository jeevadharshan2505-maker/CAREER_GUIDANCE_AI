import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage.jsx';
import AssessmentForm from './pages/AssessmentForm.jsx';
import Dashboard from './pages/Dashboard.jsx';
import PaymentPage from './pages/PaymentPage.jsx';
import NotificationsPage from './pages/NotificationsPage.jsx';
import Chatbot from './components/Chatbot.jsx';
import { useAuth } from './contexts/AuthContext.jsx';
import { NotificationProvider } from './contexts/NotificationContext.jsx';
import { useAssessment } from './contexts/AssessmentContext.jsx';

function AppRoutes() {
  const { user } = useAuth();
  const { currentAssessment } = useAssessment();
  const navigate = useNavigate();

  // Auto-redirect to dashboard if user has an assessment
  useEffect(() => {
    if (user && currentAssessment && window.location.pathname === '/') {
      navigate('/dashboard', { replace: true });
    }
  }, [user, currentAssessment]);

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={
            <LandingPage
              onStartAssessment={() => navigate('/assessment')}
              onViewDashboard={() => navigate('/dashboard')}
            />
          }
        />
        <Route
          path="/assessment"
          element={
            <AssessmentForm
              onBack={() => navigate('/')}
              onSubmitSuccess={() => navigate('/dashboard')}
            />
          }
        />
        <Route
          path="/dashboard"
          element={
            <Dashboard
              onBackToHome={() => navigate('/')}
              onRetakeAssessment={() => navigate('/assessment')}
              onViewNotifications={() => navigate('/notifications')}
            />
          }
        />
        <Route
          path="/notifications"
          element={<NotificationsPage onBack={() => navigate('/dashboard')} />}
        />
        <Route path="/payment" element={<PaymentPage />} />
      </Routes>
      <Chatbot />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <div className="min-h-screen transition-colors duration-300">
          <AppRoutes />
        </div>
      </NotificationProvider>
    </BrowserRouter>
  );
}
