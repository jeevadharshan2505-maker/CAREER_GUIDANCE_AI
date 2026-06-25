import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { ThemeProvider } from './contexts/ThemeContext.jsx'
import { AuthProvider } from './contexts/AuthContext.jsx'
import { AssessmentProvider } from './contexts/AssessmentContext.jsx'
import { DailyAssessmentProvider } from './contexts/DailyAssessmentContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <AssessmentProvider>
          <DailyAssessmentProvider>
            <App />
          </DailyAssessmentProvider>
        </AssessmentProvider>
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>,
)
