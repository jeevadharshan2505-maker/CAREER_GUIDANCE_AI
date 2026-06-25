import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Crown, Check, CreditCard, Loader, Shield, Sparkles, Star, Zap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function PaymentPage() {
  const navigate = useNavigate();
  const { user, upgradePlan } = useAuth();
  const [paymentStep, setPaymentStep] = useState('idle');
  const [selectedMethod, setSelectedMethod] = useState('upi');

  const handlePayment = async () => {
    setPaymentStep('processing');
    setTimeout(async () => {
      try {
        const success = await upgradePlan();
        setPaymentStep(success ? 'success' : 'failed');
      } catch {
        setPaymentStep('failed');
      }
    }, 2500);
  };

  const isPremium = user?.plan === 'premium';

  return (
    <div className="min-h-screen gradient-bg grid-mesh text-slate-800 dark:text-slate-100 transition-colors duration-300">
      {/* Header */}
      <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/30">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <div className="flex items-center gap-2 font-bold text-xl tracking-tight bg-gradient-to-r from-indigo-600 to-rose-500 bg-clip-text text-transparent">
          <Sparkles className="w-6 h-6 text-indigo-600 dark:text-rose-500" />
          <span>Career Compass AI</span>
        </div>
        <div className="w-16" />
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Page Title */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/30 rounded-full text-xs font-bold text-amber-600 dark:text-amber-400 mb-4">
            <Crown className="w-4 h-4" />
            <span>PREMIUM MEMBERSHIP</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-3">
            {isPremium ? 'Your Premium Plan' : 'Upgrade to '}
            {!isPremium && (
              <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 bg-clip-text text-transparent">
                Premium Pro
              </span>
            )}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
            {isPremium
              ? 'You have full access to all premium features. Enjoy your career guidance journey!'
              : 'Unlock the complete career guidance experience with unlimited AI counseling, roadmap exports, and more.'}
          </p>
        </div>

        <div className="grid md:grid-cols-5 gap-8">
          {/* Plan Details — Left Column */}
          <div className="md:col-span-3 space-y-6">
            <div className={`glass-card rounded-3xl p-6 border-2 ${isPremium ? 'border-emerald-500/50' : 'border-indigo-500/50'} relative overflow-hidden`}>
              {isPremium && (
                <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-extrabold px-4 py-1.5 rounded-bl-xl uppercase tracking-wider">
                  Active
                </div>
              )}
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isPremium ? 'bg-emerald-500/10 text-emerald-500' : 'bg-indigo-500/10 text-indigo-500'}`}>
                  <Crown className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">{isPremium ? 'Premium Pro' : 'Starter (Free)'}</h3>
                  <p className="text-xs text-slate-400">{isPremium ? 'Lifetime access' : 'Limited features'}</p>
                </div>
              </div>

              <div className="text-3xl font-extrabold mb-6">
                {isPremium ? '\u20B9499' : '\u20B90'}
                <span className="text-sm text-slate-400 font-normal ml-1">
                  {isPremium ? '/ lifetime (paid)' : '/ forever'}
                </span>
              </div>

              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>AI-powered career recommendations</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Interactive cutoff checklist</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className={`w-4 h-4 flex-shrink-0 ${isPremium ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-700'}`} />
                  <span className={!isPremium ? 'text-slate-400' : ''}>
                    {isPremium ? 'Unlimited AI counselor sessions' : 'Limited AI chatbot (8 responses)'}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className={`w-4 h-4 flex-shrink-0 ${isPremium ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-700'}`} />
                  <span className={!isPremium ? 'text-slate-400' : ''}>
                    Full 6-Month Placement Roadmap PDF Export
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className={`w-4 h-4 flex-shrink-0 ${isPremium ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-700'}`} />
                  <span className={!isPremium ? 'text-slate-400' : ''}>
                    Mock Interview Questions & Resume Parsing
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className={`w-4 h-4 flex-shrink-0 ${isPremium ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-700'}`} />
                  <span className={!isPremium ? 'text-slate-400' : ''}>
                    Deep Skill-Gap Matching Report
                  </span>
                </li>
              </ul>
            </div>

            {/* Premium Benefits */}
            {!isPremium && (
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Zap, title: 'Instant Results', desc: 'Get your full career roadmap in seconds', color: 'text-amber-500 bg-amber-500/10' },
                  { icon: Shield, title: 'Secure Payment', desc: 'Razorpay-powered checkout with SSL', color: 'text-emerald-500 bg-emerald-500/10' },
                  { icon: Star, title: 'Lifetime Access', desc: 'Pay once, access forever', color: 'text-purple-500 bg-purple-500/10' },
                  { icon: Crown, title: 'Priority Support', desc: 'Get help within 24 hours', color: 'text-rose-500 bg-rose-500/10' },
                ].map(({ icon: Icon, title, desc, color }) => (
                  <div key={title} className="glass-card rounded-2xl p-4 border border-slate-200/50 dark:border-slate-800/30">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2.5 ${color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <h4 className="text-sm font-bold mb-0.5">{title}</h4>
                    <p className="text-xs text-slate-400">{desc}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Payment / Status — Right Column */}
          <div className="md:col-span-2">
            {isPremium ? (
              <div className="glass-card rounded-3xl p-6 border border-emerald-500/30 text-center sticky top-8">
                <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
                  <Check className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-emerald-500 mb-2">Plan Active</h3>
                <p className="text-sm text-slate-400 mb-6">
                  Your Premium Pro subscription is active. All features are unlocked.
                </p>
                <div className="space-y-3 text-left text-sm mb-6">
                  <div className="flex justify-between py-2 border-b border-slate-200/30 dark:border-slate-800/30">
                    <span className="text-slate-400">Plan</span>
                    <span className="font-semibold">Premium Pro</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-200/30 dark:border-slate-800/30">
                    <span className="text-slate-400">Amount Paid</span>
                    <span className="font-semibold">\u20B9499</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-200/30 dark:border-slate-800/30">
                    <span className="text-slate-400">Validity</span>
                    <span className="font-semibold text-emerald-500">Lifetime</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-400">Member Since</span>
                    <span className="font-semibold">{new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-2xl shadow-md transition-all active:scale-95"
                >
                  Go to Dashboard
                </button>
              </div>
            ) : paymentStep === 'idle' ? (
              <div className="glass-card rounded-3xl p-6 border border-slate-200/50 dark:border-slate-800/30 sticky top-8">
                <h3 className="text-lg font-bold mb-1">Checkout</h3>
                <p className="text-xs text-slate-400 mb-5">Complete your purchase securely.</p>

                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-4 mb-5 border border-slate-200/50 dark:border-slate-800/30">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-500">Premium Pro Plan</span>
                    <span className="font-semibold">\u20B9499</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-500">GST (18%)</span>
                    <span className="font-semibold">\u20B989.82</span>
                  </div>
                  <div className="border-t border-slate-200 dark:border-slate-800 my-2" />
                  <div className="flex justify-between text-sm font-bold">
                    <span>Total</span>
                    <span className="text-indigo-600 dark:text-indigo-400">\u20B9588.82</span>
                  </div>
                </div>

                <h4 className="text-sm font-bold mb-3">Payment Method</h4>
                <div className="space-y-2.5 mb-6">
                  {[
                    { id: 'upi', label: 'UPI / Google Pay / PhonePe', icon: '\uD83D\uDCF1' },
                    { id: 'card', label: 'Credit / Debit Card', icon: '\uD83D\uDCB3' },
                    { id: 'netbanking', label: 'Net Banking', icon: '\uD83C\uDFE6' },
                  ].map(({ id, label, icon }) => (
                    <label
                      key={id}
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        selectedMethod === id
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={id}
                        checked={selectedMethod === id}
                        onChange={() => setSelectedMethod(id)}
                        className="accent-indigo-600"
                      />
                      <span className="text-lg">{icon}</span>
                      <span className="text-sm font-medium">{label}</span>
                    </label>
                  ))}
                </div>

                <button
                  onClick={handlePayment}
                  className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-rose-500 hover:from-indigo-700 hover:to-rose-600 text-white font-bold rounded-2xl shadow-lg hover:shadow-indigo-500/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <CreditCard className="w-5 h-5" />
                  <span>Pay \u20B9588.82</span>
                </button>

                <div className="flex items-center justify-center gap-1.5 mt-4 text-[10px] text-slate-400">
                  <Shield className="w-3 h-3" />
                  <span>Secured by Razorpay \u00B7 256-bit SSL Encryption</span>
                </div>
              </div>
            ) : paymentStep === 'processing' ? (
              <div className="glass-card rounded-3xl p-8 border border-slate-200/50 dark:border-slate-800/30 text-center sticky top-8">
                <Loader className="w-14 h-14 text-indigo-500 animate-spin mx-auto mb-5" />
                <h3 className="text-lg font-bold mb-2">Processing Payment...</h3>
                <p className="text-sm text-slate-400">Connecting to Razorpay gateway. Do not close this page.</p>
              </div>
            ) : paymentStep === 'success' ? (
              <div className="glass-card rounded-3xl p-8 border border-emerald-500/30 text-center sticky top-8">
                <div className="w-16 h-16 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-5 border border-emerald-500/20">
                  <Check className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-emerald-500 mb-2">Payment Successful!</h3>
                <p className="text-sm text-slate-400 mb-6">Welcome to Premium Pro. All features are now unlocked.</p>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-2xl shadow-md transition-all active:scale-95"
                >
                  Go to Dashboard
                </button>
              </div>
            ) : (
              <div className="glass-card rounded-3xl p-8 border border-rose-500/30 text-center sticky top-8">
                <div className="w-16 h-16 bg-rose-500/10 text-rose-400 rounded-full flex items-center justify-center mx-auto mb-5 border border-rose-500/20">
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                </div>
                <h3 className="text-xl font-bold text-rose-500 mb-2">Payment Failed</h3>
                <p className="text-sm text-slate-400 mb-6">Transaction could not be authorized. Please try again.</p>
                <button
                  onClick={() => setPaymentStep('idle')}
                  className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded-2xl shadow-md transition-all active:scale-95 mb-3"
                >
                  Retry Payment
                </button>
                <button
                  onClick={() => navigate(-1)}
                  className="w-full py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-semibold rounded-2xl transition-all"
                >
                  Go Back
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
