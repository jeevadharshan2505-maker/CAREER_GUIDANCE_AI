import React, { useState, useEffect } from 'react';
import { Bell, BellRing, CheckCheck, GraduationCap, BookOpen, Briefcase, AlertTriangle, Info, ArrowLeft, Filter, RefreshCw } from 'lucide-react';
import { useNotifications } from '../contexts/NotificationContext.jsx';

const CATEGORIES = ['All', 'College', 'Quiz', 'Career', 'Admission', 'System'];

const CATEGORY_ICONS = {
  Quiz: { icon: BookOpen, color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-100 dark:bg-violet-900/40', border: 'border-violet-200 dark:border-violet-800' },
  College: { icon: GraduationCap, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-100 dark:bg-blue-900/40', border: 'border-blue-200 dark:border-blue-800' },
  Career: { icon: Briefcase, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-900/40', border: 'border-emerald-200 dark:border-emerald-800' },
  Admission: { icon: AlertTriangle, color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-100 dark:bg-orange-900/40', border: 'border-orange-200 dark:border-orange-800' },
  System: { icon: Info, color: 'text-slate-600 dark:text-slate-400', bg: 'bg-slate-100 dark:bg-slate-800', border: 'border-slate-200 dark:border-slate-700' },
  All: { icon: Bell, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-100 dark:bg-indigo-900/40', border: 'border-indigo-200 dark:border-indigo-800' },
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  const days = Math.floor(diff / 86400000);
  return days === 1 ? 'yesterday' : `${days}d ago`;
}

export default function NotificationsPage({ onBack }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const { notifications, unreadCount, loading, fetchNotifications, markAsRead, markAllAsRead } = useNotifications();

  useEffect(() => {
    fetchNotifications(activeCategory);
  }, [activeCategory]);

  const filtered = activeCategory === 'All'
    ? notifications
    : notifications.filter(n => n.category === activeCategory);

  const unreadFiltered = filtered.filter(n => !n.isRead).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/20 dark:from-slate-950 dark:via-indigo-950/20 dark:to-violet-950/10">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Go back"
            >
              <ArrowLeft size={20} className="text-slate-600 dark:text-slate-400" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-slate-800 dark:text-white">Notifications</h1>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 bg-rose-500 text-white text-xs font-bold rounded-full">
                    {unreadCount}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Stay updated on your career journey</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchNotifications(activeCategory)}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Refresh"
            >
              <RefreshCw size={16} className="text-slate-500" />
            </button>
            {unreadFiltered > 0 && (
              <button
                onClick={() => markAllAsRead(activeCategory)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-xs font-medium hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
              >
                <CheckCheck size={13} />
                Mark all read
              </button>
            )}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="max-w-3xl mx-auto px-4 pb-3">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            {CATEGORIES.map(cat => {
              const catInfo = CATEGORY_ICONS[cat];
              const Icon = catInfo.icon;
              const catCount = cat === 'All'
                ? notifications.filter(n => !n.isRead).length
                : notifications.filter(n => n.category === cat && !n.isRead).length;
              const isActive = activeCategory === cat;

              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 border ${
                    isActive
                      ? `${catInfo.bg} ${catInfo.color} ${catInfo.border} shadow-sm`
                      : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <Icon size={12} />
                  {cat}
                  {catCount > 0 && (
                    <span className="ml-0.5 w-4 h-4 bg-rose-500 text-white text-[9px] rounded-full flex items-center justify-center font-bold">
                      {catCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-6">
        {loading ? (
          <div className="flex flex-col items-center py-16 gap-3">
            <div className="w-8 h-8 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
            <p className="text-slate-500 text-sm">Loading notifications...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              <Bell size={36} className="text-slate-300 dark:text-slate-600" />
            </div>
            <h3 className="text-slate-700 dark:text-slate-300 font-semibold text-lg mb-1">
              {activeCategory === 'All' ? "No notifications yet" : `No ${activeCategory} notifications`}
            </h3>
            <p className="text-slate-400 text-sm max-w-xs mx-auto">
              {activeCategory === 'All'
                ? "Complete your assessment and daily quiz to start receiving personalized updates."
                : `${activeCategory} notifications will appear here when available.`}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(notif => {
              const cat = CATEGORY_ICONS[notif.category] || CATEGORY_ICONS.System;
              const Icon = cat.icon;
              return (
                <div
                  key={notif._id}
                  onClick={() => { if (!notif.isRead) markAsRead(notif._id); }}
                  className={`
                    group relative flex gap-4 p-4 rounded-2xl border cursor-pointer transition-all duration-200
                    ${!notif.isRead
                      ? 'bg-indigo-50/80 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100/60 dark:hover:bg-indigo-950/50'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'}
                  `}
                >
                  {/* Unread indicator */}
                  {!notif.isRead && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-indigo-500 rounded-r-full" />
                  )}

                  {/* Icon */}
                  <div className={`flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center border ${cat.bg} ${cat.border}`}>
                    <Icon size={20} className={cat.color} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className={`text-sm font-semibold leading-tight ${!notif.isRead ? 'text-indigo-900 dark:text-indigo-100' : 'text-slate-800 dark:text-white'}`}>
                        {notif.title}
                      </h4>
                      <div className="flex-shrink-0 flex items-center gap-2">
                        {!notif.isRead && <span className="w-2 h-2 rounded-full bg-indigo-500" />}
                        <span className="text-[10px] text-slate-400 whitespace-nowrap">{timeAgo(notif.createdAt)}</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      {notif.message}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-medium border ${cat.bg} ${cat.color} ${cat.border}`}>
                        <Icon size={9} />{notif.category}
                      </span>
                      {!notif.isRead && (
                        <span className="text-[10px] text-indigo-500 dark:text-indigo-400">● Unread — click to mark read</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
