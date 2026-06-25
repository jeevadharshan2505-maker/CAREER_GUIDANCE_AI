import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { Settings, MessageCircle, Bell, Shield, Save, Check } from 'lucide-react';

export default function SettingsTab() {
  const { user, updateWhatsAppSettings } = useAuth();
  
  const [enabled, setEnabled] = useState(user?.whatsappPreferences?.enabled || false);
  const [categories, setCategories] = useState(user?.whatsappPreferences?.categories || []);
  
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const availableCategories = [
    { id: 'college_alerts', label: 'College Recommendation Alerts', description: 'Get notified when new colleges matching your profile are found.' },
    { id: 'admission', label: 'Admission Notifications', description: 'Important dates and deadlines for college admissions.' },
    { id: 'scholarship', label: 'Scholarship Alerts', description: 'Updates on scholarships you may be eligible for.' },
    { id: 'daily_quiz', label: 'Daily Assessment Reminders', description: 'A gentle nudge to complete your daily skills quiz.' },
    { id: 'career_tips', label: 'Career Guidance Tips', description: 'Weekly insights and tips from our AI counselors.' }
  ];

  const handleToggleCategory = (catId) => {
    if (categories.includes(catId)) {
      setCategories(categories.filter(c => c !== catId));
    } else {
      setCategories([...categories, catId]);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    const success = await updateWhatsAppSettings(enabled, categories);
    setIsSaving(false);
    if (success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-600 dark:text-slate-300">
          <Settings className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Settings & Preferences</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Manage your account and notification settings.</p>
        </div>
      </div>

      <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center gap-3">
          <MessageCircle className="w-5 h-5 text-emerald-500" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">WhatsApp Integration</h3>
        </div>
        
        <div className="p-6 space-y-8">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-1">Enable WhatsApp Notifications</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl">
                Receive important updates directly on your registered mobile number: 
                <span className="font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded ml-2 text-slate-700 dark:text-slate-300">
                  {user?.phone || 'Not provided'}
                </span>
              </p>
            </div>
            
            <label className="relative inline-flex items-center cursor-pointer mt-1">
              <input 
                type="checkbox" 
                className="sr-only peer"
                checked={enabled}
                onChange={() => setEnabled(!enabled)}
                disabled={!user?.phone}
              />
              <div className={`w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 dark:peer-focus:ring-emerald-800 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-emerald-500 ${!user?.phone ? 'opacity-50 cursor-not-allowed' : ''}`}></div>
            </label>
          </div>

          <div className={`space-y-4 transition-opacity duration-300 ${enabled ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
            <h4 className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Bell className="w-4 h-4 text-slate-400" />
              Notification Categories
            </h4>
            
            <div className="grid md:grid-cols-2 gap-4">
              {availableCategories.map(cat => (
                <label 
                  key={cat.id}
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                    categories.includes(cat.id) 
                      ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/10' 
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="mt-0.5 relative flex items-center justify-center">
                    <input
                      type="checkbox"
                      className="w-4 h-4 border-slate-300 rounded text-emerald-600 focus:ring-emerald-500"
                      checked={categories.includes(cat.id)}
                      onChange={() => handleToggleCategory(cat.id)}
                    />
                  </div>
                  <div>
                    <div className="font-medium text-sm text-slate-800 dark:text-slate-200">{cat.label}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{cat.description}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
            <Shield className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Privacy First:</span> We only send notifications for the categories you select. Your phone number is stored securely and never shared with third parties. You can opt-out at any time.
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-white shadow-md transition-all active:scale-95 ${
                saveSuccess 
                  ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20' 
                  : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20'
              }`}
            >
              {isSaving ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : saveSuccess ? (
                <Check className="w-4 h-4" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {saveSuccess ? 'Saved!' : 'Save Preferences'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
