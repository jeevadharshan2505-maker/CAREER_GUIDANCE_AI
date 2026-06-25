import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Moon, Sun, LogIn, UserPlus, LogOut, Check, ArrowRight, ShieldCheck, CreditCard, Loader } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useTheme } from '../contexts/ThemeContext.jsx';

export default function LandingPage({ onStartAssessment, onViewDashboard }) {
  const { user, logout, login, register, upgradePlan } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({
    name: '', email: '', password: '', age: '', state: '', district: '', phone: ''
  });
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Razorpay Checkout Mock states
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentStep, setPaymentStep] = useState('idle'); // 'idle' | 'processing' | 'success'

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      if (isRegister) {
        if (!authForm.name || !authForm.email || !authForm.password || !authForm.age || !authForm.state || !authForm.district || !authForm.phone) {
          throw new Error('Please fill in all fields');
        }
        await register(
          authForm.name,
          authForm.email,
          authForm.password,
          authForm.age,
          authForm.state,
          authForm.district,
          authForm.phone
        );
      } else {
        if (!authForm.email || !authForm.password) {
          throw new Error('Please enter email and password');
        }
        await login(authForm.email, authForm.password);
      }
      setShowAuthModal(false);
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const triggerUpgradePayment = () => {
    if (!user) {
      setIsRegister(true);
      setShowAuthModal(true);
      return;
    }
    setShowPaymentModal(true);
    setPaymentStep('processing');
    
    // Simulate Razorpay Gateway loading and success
    setTimeout(async () => {
      try {
        const success = await upgradePlan();
        if (success) {
          setPaymentStep('success');
        } else {
          setPaymentStep('failed');
        }
      } catch (err) {
        setPaymentStep('failed');
      }
    }, 2500);
  };

  const handleStartAssessmentClick = () => {
    if (!user) {
      setIsRegister(true);
      setShowAuthModal(true);
    } else {
      onStartAssessment();
    }
  };

  return (
    <div className="min-h-screen gradient-bg grid-mesh text-slate-800 dark:text-slate-100 transition-colors duration-300">
      {/* Navigation */}
      <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/30">
        <div className="flex items-center gap-2 font-bold text-xl tracking-tight bg-gradient-to-r from-indigo-600 to-rose-500 bg-clip-text text-transparent">
          <Sparkles className="w-6 h-6 text-indigo-600 dark:text-rose-500" />
          <span>Career Compass AI</span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl bg-white/40 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/30 hover:scale-105 transition-all text-slate-600 dark:text-slate-300"
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-3 py-1.5 rounded-xl border border-indigo-100 dark:border-indigo-900/30">
                Hi, {user.name} ({user.plan === 'premium' ? 'ðŸ‘‘ Premium' : 'Free'})
              </span>
              <button
                onClick={logout}
                className="flex items-center gap-1.5 px-4 py-2 text-sm bg-rose-500 hover:bg-rose-600 text-white rounded-xl shadow-md transition-all active:scale-95"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setIsRegister(false);
                setAuthError('');
                setShowAuthModal(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md transition-all active:scale-95"
            >
              <LogIn className="w-4 h-4" />
              <span>Login</span>
            </button>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <header className="max-w-5xl mx-auto text-center px-6 pt-20 pb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/30 rounded-full text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Gen Guidance Powered by Gemini 2.5</span>
        </div>

        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
          Find Your Perfect College &{' '}
          <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-500 bg-clip-text text-transparent">
            Dream Career Path
          </span>
        </h1>

        <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          AI-driven academic assessments, skill gap analysis, scholarships, and a personalized 6-month roadmap tailored specifically to your marks and career aspirations.
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          <button
            onClick={handleStartAssessmentClick}
            className="flex items-center gap-2 px-7 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-2xl shadow-lg hover:shadow-indigo-500/20 transition-all active:scale-95 group"
          >
            <span>Start AI Career Assessment</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>

          {user && (
            <button
              onClick={onViewDashboard}
              className="px-7 py-3.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 rounded-2xl font-semibold transition-all active:scale-95"
            >
              Go to Dashboard
            </button>
          )}
        </div>
      </header>

      {/* Feature Cards Grid */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <h2 className="text-center text-3xl font-bold mb-12">Platform Capabilities</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="glass-card p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/30">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-2">School Student Assessment</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Dynamically analyzes secondary marks, subject interests, and preferences to suggest matching courses, admission probability, and colleges.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/30">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-2">College Placement Prep</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Performs skill gap analysis, identifies missing certifications, maps out internship plans, and drafts a 6-month engineering roadmap.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/30">
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-4">
              <LogIn className="w-6 h-6 text-rose-500" />
            </div>
            <h3 className="text-xl font-bold mb-2">24/7 AI Counselor Chat</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              An interactive chatbot trained on your assessment data to address specific queries like "Can I get CSE?" or "How to prepare for interviews?"
            </p>
          </div>
        </div>
      </section>

      {/* Pricing / Monetization */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-center text-3xl font-bold mb-4">Flexible Plans</h2>
        <p className="text-center text-slate-500 dark:text-slate-400 mb-12">Upgrade to unlock full-length personalized roadmap exports and advanced AI recommendations.</p>

        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {/* Free Card */}
          <div className="glass-card p-8 rounded-3xl border border-slate-200 dark:border-slate-800 relative overflow-hidden flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-bold mb-2">Starter</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-6">Basic guidance for testing student career directions.</p>
              <div className="text-3xl font-extrabold mb-6">â‚¹0 <span className="text-sm text-slate-400 font-normal">/ forever</span></div>

              <ul className="space-y-3.5 text-sm mb-8">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <span>Basic career recommendations</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <span>Interactive cutoff checklist</span>
                </li>
                <li className="flex items-center gap-2 text-slate-400">
                  <Check className="w-4 h-4 text-slate-300 dark:text-slate-700 flex-shrink-0" />
                  <span>Limited AI chatbot Counselor (8 responses)</span>
                </li>
                <li className="flex items-center gap-2 text-slate-400">
                  <Check className="w-4 h-4 text-slate-300 dark:text-slate-700 flex-shrink-0" />
                  <span>No deep skill-gap matching report</span>
                </li>
              </ul>
            </div>
            <button
              onClick={handleStartAssessmentClick}
              className="w-full py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-semibold rounded-2xl transition-all"
            >
              Get Started Free
            </button>
          </div>

          {/* Premium Card */}
          <div className="glass-card p-8 rounded-3xl border-2 border-indigo-500 relative overflow-hidden flex flex-col justify-between shadow-indigo-500/10 shadow-lg">
            <span className="absolute top-4 right-4 bg-indigo-600 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
              Popular
            </span>
            <div>
              <h3 className="text-xl font-bold mb-2">Premium Pro</h3>
              <p className="text-xs text-indigo-400/90 mb-6">End-to-end guidance, roadmap outputs, and unlimited counselor assistance.</p>
              <div className="text-3xl font-extrabold mb-6">â‚¹499 <span className="text-sm text-slate-400 font-normal">/ lifetime access</span></div>

              <ul className="space-y-3.5 text-sm mb-8">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <span>All Basic Features</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">Unlimited AI counselor sessions</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <span>Full 6-Month Placement Roadmap PDF Export</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <span>Mock Interview Questions & Resume parsing</span>
                </li>
              </ul>
            </div>
            
            {user?.plan === 'premium' ? (
              <button
                disabled
                className="w-full py-3 bg-emerald-500 text-white font-semibold rounded-2xl cursor-default"
              >
                ðŸ‘‘ Current Plan Active
              </button>
            ) : (
              <button
                onClick={() => navigate('/payment')}
                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-rose-500 hover:from-indigo-700 hover:to-rose-650 text-white font-semibold rounded-2xl shadow-md transition-all active:scale-95"
              >
                Upgrade to Premium
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-3xl p-8 border border-white/20 shadow-2xl relative">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-200"
            >
              <XIcon />
            </button>

            <h3 className="text-2xl font-bold text-center mb-6">
              {isRegister ? 'Create Your Account' : 'Welcome Back'}
            </h3>

            {authError && (
              <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-500 rounded-xl text-sm text-center">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {isRegister && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="John Doe"
                      value={authForm.name}
                      onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                      className="w-full text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Age</label>
                      <input
                        type="number"
                        required
                        placeholder="18"
                        value={authForm.age}
                        onChange={(e) => setAuthForm({ ...authForm, age: e.target.value })}
                        className="w-full text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">State</label>
                      <input
                        type="text"
                        required
                        placeholder="Tamil Nadu"
                        value={authForm.state}
                        onChange={(e) => setAuthForm({ ...authForm, state: e.target.value })}
                        className="w-full text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">District</label>
                    <input
                      type="text"
                      required
                      placeholder="Chennai"
                      value={authForm.district}
                      onChange={(e) => setAuthForm({ ...authForm, district: e.target.value })}
                      className="w-full text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </>
              )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Phone Number</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium select-none">+91</span>
                      <input
                        id="phone-input"
                        type="tel"
                        name="phone"
                        required
                        placeholder="Enter your phone number"
                        maxLength={10}
                        pattern="[0-9]{10}"
                        title="Please enter a valid 10-digit phone number"
                        value={authForm.phone}
                        onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value.replace(/\D/g, '') })}
                        className="w-full text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-12 pr-3.5 py-2.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                      />
                    </div>
                  </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="john@example.com"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  className="w-full text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Password</label>
                <input
                  type="password"
                  required
                  placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  className="w-full text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-2xl shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                {authLoading && <Loader className="w-4 h-4 animate-spin" />}
                <span>{isRegister ? 'Sign Up' : 'Log In'}</span>
              </button>
            </form>

            <div className="text-center mt-6 text-xs text-slate-400">
              {isRegister ? 'Already have an account?' : "Don't have an account yet?"}{' '}
              <button
                onClick={() => {
                  setIsRegister(!isRegister);
                  setAuthError('');
                }}
                className="text-indigo-500 hover:underline font-semibold"
              >
                {isRegister ? 'Log In' : 'Sign Up'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Gateway Modal (Razorpay Simulation) */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 text-white w-full max-w-sm rounded-3xl overflow-hidden border border-slate-800 shadow-2xl">
            {/* Razorpay simulation header */}
            <div className="bg-slate-950 px-6 py-5 flex items-center justify-between border-b border-slate-850">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-indigo-500" />
                <span className="font-extrabold tracking-wider text-xs uppercase text-slate-400">Razorpay Secure</span>
              </div>
              <div className="text-emerald-400 font-bold text-xs">â‚¹499.00</div>
            </div>

            {paymentStep === 'processing' && (
              <div className="p-10 text-center flex flex-col items-center justify-center">
                <Loader className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
                <h4 className="font-semibold text-lg mb-1">Connecting Payment Gateway...</h4>
                <p className="text-xs text-slate-400">Do not refresh or close this modal. Authorizing checkout.</p>
              </div>
            )}

            {paymentStep === 'success' && (
              <div className="p-8 text-center flex flex-col items-center justify-center">
                <div className="w-14 h-14 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mb-4 border border-emerald-500/30">
                  <Check className="w-8 h-8" />
                </div>
                <h4 className="font-semibold text-xl mb-1 text-emerald-400">Payment Successful!</h4>
                <p className="text-xs text-slate-400 mb-6">Subscription: Career Compass AI Premium Pro</p>
                <button
                  onClick={() => {
                    setShowPaymentModal(false);
                    setPaymentStep('idle');
                  }}
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-sm font-semibold transition-all"
                >
                  Go to Dashboard
                </button>
              </div>
            )}

            {paymentStep === 'failed' && (
              <div className="p-8 text-center flex flex-col items-center justify-center">
                <div className="w-14 h-14 bg-rose-500/10 text-rose-400 rounded-full flex items-center justify-center mb-4 border border-rose-500/30">
                  <XIcon />
                </div>
                <h4 className="font-semibold text-xl mb-1 text-rose-400">Payment Failed</h4>
                <p className="text-xs text-slate-400 mb-6">Could not authorize the transaction. Please try again.</p>
                <button
                  onClick={() => {
                    setShowPaymentModal(false);
                    setPaymentStep('idle');
                  }}
                  className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-sm font-semibold transition-all"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Utility SVGs inline to prevent dependency creep
function XIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-x">
      <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
    </svg>
  );
}
