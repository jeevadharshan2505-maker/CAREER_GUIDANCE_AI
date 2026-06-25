import React, { useState, useRef, useEffect } from 'react';
import { Bell, BellRing, Check, CheckCheck, GraduationCap, BookOpen, Briefcase, AlertTriangle, Info, X, ArrowRight } from 'lucide-react';
import { useNotifications } from '../contexts/NotificationContext.jsx';

const CATEGORY_ICONS = {
  Quiz: { icon: BookOpen, color: 'text-violet-500', bg: 'bg-violet-100 dark:bg-violet-900/40' },
  College: { icon: GraduationCap, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/40' },
  Career: { icon: Briefcase, color: 'text-emerald-500', bg: 'bg-emerald-100 dark:bg-emerald-900/40' },
  Admission: { icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-100 dark:bg-orange-900/40' },
  System: { icon: Info, color: 'text-slate-500', bg: 'bg-slate-100 dark:bg-slate-800' },
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
  if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
  return Math.floor(diff / 86400000) + 'd ago';
}

export default function NotificationBell({ onOpenPage }) {
  const [open, setOpen] = useState(false);
  const { notifications, recentNotifications, unreadCount, loading, markAsRead, markAllAsRead } = useNotifications();
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayedNotifs = recentNotifications;

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        id="notification-bell-btn"
        onClick={() => setOpen(prev => !prev)}
        className="relative p-2 rounded-xl transition-all duration-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
      >
        {unreadCount > 0 ? (
          <BellRing size={22} className="text-indigo-600 dark:text-indigo-400 animate-[wiggle_1s_ease-in-out]" />
        ) : (
          <Bell size={22} className="text-slate-500 dark:text-slate-400" />
        )}
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-[360px] max-h-[520px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden z-50 flex flex-col animate-[fadeSlideDown_0.2s_ease-out]"
          style={{ animation: 'fadeSlideDown 0.2s ease-out' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-950/40 dark:to-violet-950/40">
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-white text-sm">Notifications</h3>
              {unreadCount > 0 && (
                <p className="text-xs text-indigo-600 dark:text-indigo-400">{unreadCount} unread</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={() => markAllAsRead()}
                  className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  title="Mark all as read"
                >
                  <CheckCheck size={13} /> Mark all read
                </button>
              )}
              <button onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700">
                <X size={14} className="text-slate-400" />
              </button>
            </div>
          </div>

          {/* Notification List */}
          <div className="overflow-y-auto flex-1">
            {loading ? (
              <div className="py-10 text-center text-slate-400 text-sm">Loading...</div>
            ) : displayedNotifs.length === 0 ? (
              <div className="py-10 text-center">
                <Bell size={32} className="mx-auto mb-2 text-slate-300 dark:text-slate-700" />
                <p className="text-slate-500 dark:text-slate-400 text-sm">No notifications yet</p>
                <p className="text-slate-400 text-xs mt-1">Check back after your first quiz or assessment</p>
              </div>
            ) : (
              displayedNotifs.map(notif => {
                const cat = CATEGORY_ICONS[notif.category] || CATEGORY_ICONS.System;
                const Icon = cat.icon;
                return (
                  <div
                    key={notif._id}
                    onClick={() => { if (!notif.isRead) markAsRead(notif._id); }}
                    className={`flex gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 ${!notif.isRead ? 'bg-indigo-50/50 dark:bg-indigo-950/20' : ''}`}
                  >
                    <div className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${cat.bg}`}>
                      <Icon size={16} className={cat.color} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <p className={`text-xs font-semibold text-slate-800 dark:text-white leading-tight ${!notif.isRead ? 'text-indigo-800 dark:text-indigo-200' : ''}`}>
                          {notif.title}
                        </p>
                        {!notif.isRead && <span className="flex-shrink-0 w-2 h-2 rounded-full bg-indigo-500 mt-1" />}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2 leading-snug">
                        {notif.message}
                      </p>
                      <div className="flex items-center justify-between mt-1">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${cat.bg} ${cat.color}`}>
                          {notif.category}
                        </span>
                        <span className="text-[10px] text-slate-400">{timeAgo(notif.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          {displayedNotifs.length > 0 && (
            <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80">
              <button
                onClick={() => { setOpen(false); if (onOpenPage) onOpenPage(); }}
                className="w-full text-xs text-center text-indigo-600 dark:text-indigo-400 font-medium hover:underline flex items-center justify-center gap-1"
              >
                View all notifications <ArrowRight size={12} />
              </button>
            </div>
          )}
        </div>
      )}

      <style>{
        `@keyframes fadeSlideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes wiggle {
          0%,100% { transform: rotate(0); }
          20%     { transform: rotate(-15deg); }
          40%     { transform: rotate(15deg); }
          60%     { transform: rotate(-8deg); }
          80%     { transform: rotate(8deg); }
        }`
      }</style>
    </div>
  );
}
