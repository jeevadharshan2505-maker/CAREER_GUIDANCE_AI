import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Calendar, BookOpen, GraduationCap, Map, Award, CheckCircle, ListCollapse, FileDown, ArrowRight, ArrowLeft, RefreshCw, Layers, Search, X, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { useAssessment } from '../contexts/AssessmentContext.jsx';
import NotificationBell from '../components/NotificationBell.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import DailyAssessmentTab from '../components/DailyAssessmentTab.jsx';
import CutoffFinderTab from './CutoffFinderTab.jsx';

// ============================================================
// CollegesTab — 180+ India College Database with Smart Search
// Server-side filtering + pagination via /api/colleges
// ============================================================
const PAGE_SIZE = 12;
const QUICK_SEARCHES = ['Anna University', 'PSG', 'MBBS', 'B.Com', 'Computer Science', 'Nursing', 'IIT', 'NIT', 'AIIMS', 'Law', 'MBA', 'B.Tech'];

function calcMatchScore(college, stream, course) {
  let score = college.placementPercent || 70;
  if (stream && stream !== 'All Streams' && college.streams && college.streams.some(s => s.toLowerCase().includes(stream.toLowerCase()))) score += 5;
  if (course && [...(college.ugCourses || []), ...(college.pgCourses || [])].some(c => c.toLowerCase().includes(course.toLowerCase()))) score += 8;
  const prob = college.admissionProbability === 'High' ? 5 : college.admissionProbability === 'Medium' ? 2 : 0;
  return Math.min(100, Math.round(score * 0.8 + prob + 5));
}

function typeBadgeStyle(type) {
  if (!type) return 'bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700';
  const t = type.toLowerCase();
  if (t.includes('iit') || t.includes('nit') || t.includes('aiims') || t.includes('central')) return 'bg-yellow-100 dark:bg-yellow-950/40 text-yellow-700 dark:text-yellow-400 border border-yellow-300 dark:border-yellow-700';
  if (t.includes('government')) return 'bg-green-100 dark:bg-green-950/40 text-green-700 dark:text-green-400 border border-green-300 dark:border-green-700';
  if (t.includes('deemed') || t.includes('private')) return 'bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-300 dark:border-blue-700';
  if (t.includes('autonomous')) return 'bg-violet-100 dark:bg-violet-950/40 text-violet-700 dark:text-violet-400 border border-violet-300 dark:border-violet-700';
  return 'bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700';
}

function CollegesTab({ user, isSchool, currentAssessment, fetchDynamicColleges, searchColleges, fetchCollegeMeta }) {
  const [filterState, setFilterState] = React.useState('');
  const [filterStream, setFilterStream] = React.useState('');
  const [filterCourse, setFilterCourse] = React.useState('');
  const [filterSpec, setFilterSpec] = React.useState('');
  const [filterType, setFilterType] = React.useState('');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [currentPage, setCurrentPage] = React.useState(1);
  const [showFilters, setShowFilters] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [colleges, setColleges] = React.useState([]);
  const [total, setTotal] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(1);
  const [totalInDB, setTotalInDB] = React.useState(0);
  const [allStates, setAllStates] = React.useState([]);
  const debounceTimer = React.useRef(null);
  const searchRef = React.useRef(null);

  const autoStream = React.useMemo(() => {
    if (isSchool) {
      const s = currentAssessment?.stream || currentAssessment?.academicInfo?.stream || '';
      if (s.includes('PCB') || s.includes('Medicine')) return 'Medicine';
      if (s.includes('Commerce')) return 'Commerce';
      if (s.includes('Arts') || s.includes('Humanities')) return 'Arts';
      return 'Engineering';
    }
    const d = currentAssessment?.department || currentAssessment?.academicInfo?.department || '';
    if (d.includes('Medicine') || d.includes('Biology') || d.includes('Biotech')) return 'Medicine';
    if (d.includes('Commerce') || d.includes('Management')) return 'Commerce';
    if (d.includes('Arts') || d.includes('Law')) return 'Arts';
    return 'Engineering';
  }, [currentAssessment, isSchool]);

  React.useEffect(() => {
    if (!fetchCollegeMeta) return;
    fetchCollegeMeta().then(meta => {
      if (meta?.states?.length) setAllStates(meta.states);
      if (meta?.totalColleges) setTotalInDB(meta.totalColleges);
    });
  }, [fetchCollegeMeta]);

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => { setDebouncedSearch(val); setCurrentPage(1); }, 300);
  };

  React.useEffect(() => {
    if (!searchColleges) return;
    let cancelled = false;
    setLoading(true);
    
    const appliedFilters = { state: filterState, stream: filterStream || autoStream, course: filterCourse, specialization: filterSpec, type: filterType, search: debouncedSearch, page: currentPage, limit: PAGE_SIZE };
    console.log('[Frontend] Applying Filters:', appliedFilters);
    
    searchColleges(appliedFilters)
      .then(data => {
        if (cancelled) return;
        setColleges(data.colleges || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        if (data.totalInDB) setTotalInDB(data.totalInDB);
        if (data.allStates?.length) setAllStates(prev => prev.length ? prev : data.allStates);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [filterState, filterStream, filterCourse, filterSpec, filterType, debouncedSearch, currentPage, searchColleges]);

  const clearAll = () => {
    setFilterState(''); setFilterStream(''); setFilterCourse('');
    setFilterSpec(''); setFilterType('');
    setSearchQuery(''); setDebouncedSearch(''); setCurrentPage(1);
    searchRef.current?.focus();
  };

  const hasActiveFilters = filterState || filterStream || filterCourse || filterSpec || filterType;
  const hasSearch = debouncedSearch.trim().length > 0;
  const activeStreamLabel = filterStream || autoStream || 'All Streams';

  const highlight = (text) => {
    if (!debouncedSearch.trim() || !text) return text;
    const q = debouncedSearch.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${q})`, 'gi');
    const parts = String(text).split(regex);
    return parts.map((part, idx) =>
      regex.test(part)
        ? <mark key={idx} style={{ background: 'rgba(99,102,241,0.22)', color: 'inherit', borderRadius: '3px', padding: '0 2px' }}>{part}</mark>
        : part
    );
  };

  const STREAM_OPTIONS = ['Engineering', 'Commerce', 'Arts', 'Medicine', 'Science', 'Management', 'Law', 'Design', 'Agriculture'];

  return (
    <div className="glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/30 max-w-7xl mx-auto overflow-hidden">
      {/* Header */}
      <div className="mb-5">
        <div className="flex items-start justify-between gap-4 mb-1">
          <div>
            <h3 className="text-xl font-bold mb-0.5">College Search &amp; Comparison</h3>
            <p className="text-xs text-slate-400">
              Explore <strong className="text-indigo-600 dark:text-indigo-400">{totalInDB > 0 ? totalInDB : '180+'}  colleges</strong> across all Indian states &amp; UTs — Govt, Private, IITs, NITs, AIIMS &amp; more.
            </p>
          </div>
          <button
            id="college-filter-toggle"
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all shrink-0 ${showFilters || hasActiveFilters ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-700 text-indigo-600 dark:text-indigo-400' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-700'}`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />Filters
            {hasActiveFilters && <span className="w-2 h-2 bg-indigo-500 rounded-full" />}
          </button>
        </div>
      </div>

      {/* Search Box */}
      <div className="relative group mb-3">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
        <input
          ref={searchRef} type="text" id="college-search-input"
          placeholder='Search by college, course, city, specialization... e.g. "PSG", "MBBS", "B.Com", "Nursing"'
          value={searchQuery} onChange={e => handleSearchChange(e.target.value)}
          className="w-full pl-11 pr-10 py-3.5 text-sm bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 rounded-2xl focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-500 transition-all shadow-sm placeholder:text-slate-400"
        />
        {searchQuery && (
          <button onClick={clearAll} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Quick Pills */}
      <div className="flex flex-wrap gap-2 mb-4">
        <span className="text-[10px] text-slate-400 font-medium self-center">Quick:</span>
        {QUICK_SEARCHES.map(ex => (
          <button key={ex} onClick={() => handleSearchChange(ex)}
            className="text-[10px] px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:text-indigo-600 dark:hover:text-indigo-400 text-slate-500 dark:text-slate-400 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-200 transition-all font-medium"
          >{ex}</button>
        ))}
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="mb-5 p-4 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Filter Colleges</p>
          <div className="flex flex-wrap gap-3 items-end">
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-1">State / UT</label>
              <select value={filterState} onChange={e => { setFilterState(e.target.value); setCurrentPage(1); }}
                className="text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all max-w-[180px]">
                <option value="">All States</option>
                {allStates.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-1">Stream</label>
              <select value={filterStream} onChange={e => { setFilterStream(e.target.value); setCurrentPage(1); }}
                className="text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500 transition-all">
                <option value="">Auto-detect</option>
                <option value="All Streams">All Streams</option>
                {STREAM_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-1">Course</label>
              <input type="text" placeholder="e.g. B.Tech, MBBS..." value={filterCourse}
                onChange={e => { setFilterCourse(e.target.value); setCurrentPage(1); }}
                className="text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all w-40" />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-1">Specialization</label>
              <input type="text" placeholder="e.g. AI, VLSI..." value={filterSpec}
                onChange={e => { setFilterSpec(e.target.value); setCurrentPage(1); }}
                className="text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all w-40" />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-1">Type</label>
              <select value={filterType} onChange={e => { setFilterType(e.target.value); setCurrentPage(1); }}
                className="text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all">
                <option value="">Any Type</option>
                {['Government','Private','Deemed','IIT','NIT','AIIMS','Central University','Autonomous'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            {(hasActiveFilters || hasSearch) && (
              <button onClick={clearAll} className="text-xs px-3 py-2 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 rounded-xl hover:bg-rose-100 transition-all font-semibold">Clear All</button>
            )}
          </div>
        </div>
      )}

      {/* Active Chips */}
      {(hasActiveFilters || hasSearch) && !showFilters && (
        <div className="flex flex-wrap gap-2 mb-4">
          {hasSearch && (
            <span className="flex items-center gap-1.5 text-[11px] px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 rounded-full font-medium">
              <Search className="w-3 h-3" />&ldquo;{debouncedSearch}&rdquo;
              <button onClick={clearAll} className="hover:opacity-70"><X className="w-3 h-3" /></button>
            </span>
          )}
          {filterState && <span className="text-[11px] px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-full font-medium">📍 {filterState}</span>}
          {filterStream && <span className="text-[11px] px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-full font-medium">🎓 {filterStream}</span>}
          {filterCourse && <span className="text-[11px] px-2.5 py-1 bg-violet-50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400 border border-violet-200 dark:border-violet-800 rounded-full font-medium">📚 {filterCourse}</span>}
          {filterSpec && <span className="text-[11px] px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full font-medium">🔬 {filterSpec}</span>}
          {filterType && <span className="text-[11px] px-2.5 py-1 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800 rounded-full font-medium">🏛 {filterType}</span>}
        </div>
      )}

      {/* Results Bar */}
      {!loading && (
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs text-slate-400">
            {hasSearch
              ? <><span className="font-semibold text-slate-600 dark:text-slate-300">{total}</span> result{total !== 1 ? 's' : ''} for <span className="text-indigo-600 dark:text-indigo-400 font-semibold">&ldquo;{debouncedSearch}&rdquo;</span></>
              : hasActiveFilters 
                ? <>Showing <span className="font-semibold text-slate-600 dark:text-slate-300">{total}</span> colleges matching your filters</>
                : <><span className="font-semibold text-slate-600 dark:text-slate-300">{total}</span> college{total !== 1 ? 's' : ''} found</>}
            {totalInDB > 0 && <span className="ml-2 text-slate-300 dark:text-slate-600">· {totalInDB} total in DB</span>}
          </p>
          {totalPages > 1 && <span className="text-[10px] text-slate-400">Page {currentPage} of {totalPages}</span>}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="py-16 text-center flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-indigo-500">Searching {totalInDB || '180+'}  colleges...</p>
        </div>
      )}

      {/* Results Grid */}
      {!loading && colleges.length > 0 && (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
          {colleges.map((c, i) => {
            const score = calcMatchScore(c, filterStream || autoStream, filterCourse);
            return (
              <div key={c.id || i} className="bg-white/60 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:shadow-lg transition-all hover:border-indigo-300 dark:hover:border-indigo-700 group flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1 pr-2">
                    <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 leading-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors mb-1">{highlight(c.name)}</h4>
                    <span className="text-[10px] text-slate-500">📍 {highlight(c.city)}, {c.state}</span>
                  </div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 ${c.admissionProbability === 'High' ? 'bg-green-100 dark:bg-green-950/40 text-green-700 dark:text-green-400 border border-green-300/50' : c.admissionProbability === 'Medium' ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-300/50' : 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-300/50'}`}>{c.admissionProbability} Chance</span>
                </div>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full ${typeBadgeStyle(c.type)}`}>{c.type}</span>
                  {c.naac && <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 border border-purple-300/50">NAAC {c.naac}</span>}
                  {c.ranking && <span className="text-[9px] text-slate-400 font-medium self-center">{c.ranking}</span>}
                </div>
                <div className="mb-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] text-slate-400 font-medium">Match Score</span>
                    <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">{score}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-700" style={{ width: `${score}%` }} />
                  </div>
                </div>
                <div className="flex gap-2 mb-3 text-[10px]">
                  <div className="flex-1 bg-slate-50 dark:bg-slate-900/60 rounded-xl p-2 text-center">
                    <p className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">{c.placementPercent}%</p>
                    <p className="text-slate-400">Placement</p>
                  </div>
                  <div className="flex-1 bg-slate-50 dark:bg-slate-900/60 rounded-xl p-2 text-center">
                    <p className="font-bold text-violet-600 dark:text-violet-400 text-xs leading-tight">{c.fees}</p>
                    <p className="text-slate-400">Fees/yr</p>
                  </div>
                  {c.avgPackage && (
                    <div className="flex-1 bg-slate-50 dark:bg-slate-900/60 rounded-xl p-2 text-center">
                      <p className="font-bold text-amber-600 dark:text-amber-400 text-xs leading-tight">{c.avgPackage}</p>
                      <p className="text-slate-400">Avg Pkg</p>
                    </div>
                  )}
                </div>
                {c.ugCourses && c.ugCourses.length > 0 && (
                  <div className="mb-2">
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">UG Courses</p>
                    <div className="flex flex-wrap gap-1.5">
                      {c.ugCourses.slice(0, 6).map((course, ci) => {
                        const isMatch = hasSearch && String(course).toLowerCase().includes(debouncedSearch.toLowerCase());
                        return <span key={ci} className={`text-[9px] px-2 py-0.5 rounded-full font-medium border ${isMatch ? 'bg-indigo-500 text-white border-indigo-600' : 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800/60'}`}>{highlight(course)}</span>;
                      })}
                      {c.ugCourses.length > 6 && <span className="text-[9px] text-slate-400 font-medium">+{c.ugCourses.length - 6} more</span>}
                    </div>
                  </div>
                )}
                {c.pgCourses && c.pgCourses.length > 0 && (
                  <div className="mb-2">
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">PG Courses</p>
                    <div className="flex flex-wrap gap-1.5">
                      {c.pgCourses.slice(0, 4).map((course, ci) => (
                        <span key={ci} className="text-[9px] px-2 py-0.5 rounded-full font-medium border bg-teal-50 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400 border-teal-200 dark:border-teal-800/60">{highlight(course)}</span>
                      ))}
                      {c.pgCourses.length > 4 && <span className="text-[9px] text-slate-400 font-medium">+{c.pgCourses.length - 4} more</span>}
                    </div>
                  </div>
                )}
                {c.specializations && c.specializations.length > 0 && (
                  <div className="mt-auto pt-2">
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Specializations</p>
                    <div className="flex flex-wrap gap-1.5">
                      {c.specializations.slice(0, 4).map((sp, si) => (
                        <span key={si} className="text-[9px] px-2 py-0.5 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 rounded-full font-medium">{highlight(sp)}</span>
                      ))}
                      {c.specializations.length > 4 && <span className="text-[9px] text-slate-400 font-medium">+{c.specializations.length - 4} more</span>}
                    </div>
                  </div>
                )}
                {c.admissionBasis && c.admissionBasis.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-[9px] text-slate-400 font-medium">Entry: </span>
                    <span className="text-[9px] text-slate-600 dark:text-slate-300 font-semibold">{c.admissionBasis.join(' · ')}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {!loading && totalPages > 1 && colleges.length > 0 && (
        <div className="flex items-center justify-center gap-2 mb-6">
          <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
            className="flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 hover:text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
            <ChevronLeft className="w-3.5 h-3.5" /> Prev
          </button>
          <div className="flex gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
              .reduce((acc, p, idx, arr) => { if (idx > 0 && arr[idx - 1] !== p - 1) acc.push('...'); acc.push(p); return acc; }, [])
              .map((p, idx) => p === '...'
                ? <span key={`e${idx}`} className="px-2 py-2 text-xs text-slate-400">…</span>
                : <button key={p} onClick={() => setCurrentPage(p)} className={`w-8 h-8 rounded-xl text-xs font-bold transition-all ${currentPage === p ? 'bg-indigo-600 text-white shadow-md' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>{p}</button>
              )
            }
          </div>
          <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
            className="flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 hover:text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
            Next <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && colleges.length === 0 && (
        <div className="py-12 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
            <Search className="w-7 h-7 text-slate-300 dark:text-slate-600" />
          </div>
          {hasSearch ? (
            <>
              <p className="font-bold text-slate-600 dark:text-slate-300 mb-1">No results for &ldquo;{debouncedSearch}&rdquo;</p>
              <p className="text-xs text-slate-400 mb-5">Try a different keyword, or remove some filters.</p>
              <button onClick={clearAll} className="text-xs text-indigo-500 hover:text-indigo-700 font-semibold hover:underline">Clear all filters &amp; search</button>
            </>
          ) : (
            <>
              <p className="font-bold text-slate-600 dark:text-slate-300 mb-1">No colleges found</p>
              <p className="text-xs text-slate-400">Try changing State, Stream or removing filters.</p>
              <button onClick={clearAll} className="mt-4 text-xs text-indigo-500 hover:text-indigo-700 font-semibold hover:underline">Reset all filters</button>
            </>
          )}
        </div>
      )}

      {/* Footer */}
      {!loading && colleges.length > 0 && (
        <div className="mt-3 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-4 text-xs text-slate-400">
          <span>📍 <strong className="text-slate-600 dark:text-slate-300">{filterState || 'All States'}</strong></span>
          <span>🎓 <strong className="text-slate-600 dark:text-slate-300">{activeStreamLabel}</strong></span>
          {filterCourse && <span>📚 <strong className="text-violet-600 dark:text-violet-400">{filterCourse}</strong></span>}
          {hasSearch && <span>🔍 <strong className="text-indigo-600 dark:text-indigo-400">&ldquo;{debouncedSearch}&rdquo;</strong></span>}
          <span>🏫 Showing <strong className="text-indigo-600 dark:text-indigo-400">{(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, total)} of {total}</strong></span>
        </div>
      )}
    </div>
  );
}

export default function Dashboard({ onBackToHome, onRetakeAssessment, onViewNotifications }) {
  const navigate = useNavigate();
  const { user, upgradePlan } = useAuth();
  const { currentAssessment, history, selectHistoryAssessment, fetchDynamicColleges, searchColleges, fetchCollegeMeta, searchCourseCutoffs, fetchCutoffMeta, explainCutoffRec } = useAssessment();
  const [activeTab, setActiveTab] = useState('overview');
  const [isUpgrading, setIsUpgrading] = useState(false);

  if (!currentAssessment) {
    return (
      <div className="min-h-screen gradient-bg flex flex-col justify-center items-center p-6 text-center">
        <GraduationCap className="w-16 h-16 text-indigo-500 mb-4 animate-bounce" />
        <h3 className="text-2xl font-bold mb-2">No Assessment Found</h3>
        <p className="text-slate-500 dark:text-slate-400 max-w-sm mb-6">
          You haven't completed a career assessment yet. Let's start now to generate your roadmap!
        </p>
        <button
          onClick={onRetakeAssessment}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-2xl shadow-lg transition-all"
        >
          Take Assessment
        </button>
      </div>
    );
  }

  const { educationType, academicInfo, aiResponse, createdAt } = currentAssessment;
  const isSchool = educationType === 'school';

  const readiness = isSchool ? (aiResponse?.readinessScore || 70) : (aiResponse?.skillGapAnalysis?.readinessPercentage || 60);
  const courses = aiResponse?.suitableCourses || [];
  const careers = aiResponse?.careerRecommendations || [];
  const colleges = aiResponse?.recommendedColleges || [];
  const scholarships = aiResponse?.scholarships || [];
  const roadmap = aiResponse?.roadmap || [];

  const currentSkills = isSchool ? (aiResponse?.requiredSkills?.slice(0, 2) || []) : (aiResponse?.skillGapAnalysis?.currentSkills || []);
  const requiredSkills = isSchool ? (aiResponse?.requiredSkills || []) : (aiResponse?.skillGapAnalysis?.requiredSkills || []);
  const missingSkills = isSchool ? (aiResponse?.requiredSkills?.slice(2) || []) : (aiResponse?.skillGapAnalysis?.missingSkills || []);

  const handleExportRoadmap = () => {
    if (user?.plan !== 'premium') {
      alert('🔒 PDF Roadmap Export is a Premium feature. Please upgrade on the Homepage or checkout our Premium Plan!');
      return;
    }
    window.print();
  };

  const handleDashboardUpgrade = async () => {
    setIsUpgrading(true);
    const success = await upgradePlan();
    setIsUpgrading(false);
    if (success) {
      alert('👑 Upgraded to Premium successfully!');
    }
  };

  return (
    <div className="min-h-screen gradient-bg grid-mesh text-slate-800 dark:text-slate-100 transition-colors duration-300 pb-20">
      {/* Header */}
      <header className="max-w-7xl mx-auto px-6 pt-8 pb-4 flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-200/50 dark:border-slate-800/30 gap-4">
        <div>
          <button
            onClick={onBackToHome}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight">Student Dashboard</h1>
            <span className="text-xs font-semibold px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-full border border-indigo-100 dark:border-indigo-900/30 uppercase">
              {educationType}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Generated on {new Date(createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
          </p>
        </div>

        <div className="flex gap-3">
          <NotificationBell onOpenPage={onViewNotifications} />
          <button
            onClick={onRetakeAssessment}
            className="flex items-center gap-1.5 px-4 py-2.5 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl font-semibold transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retake Assessment</span>
          </button>
          {user?.plan !== 'premium' && (
            <button
              onClick={handleDashboardUpgrade}
              disabled={isUpgrading}
              className="flex items-center gap-1.5 px-4 py-2.5 text-sm bg-gradient-to-r from-indigo-600 to-rose-500 text-white hover:from-indigo-700 hover:to-rose-600 rounded-xl font-semibold shadow-md transition-all"
            >
              👑 {isUpgrading ? 'Upgrading...' : 'Go Premium'}
            </button>
          )}
        </div>
      </header>

      {/* Tabs bar */}
      <section className="max-w-7xl mx-auto px-6 mt-6">
        <div className="flex overflow-x-auto gap-2 bg-slate-100/50 dark:bg-slate-900/40 p-1.5 rounded-2xl border border-slate-200/50 dark:border-slate-800/30 scrollbar-none">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 px-4.5 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-white dark:bg-slate-850 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/20'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" />
            Overview
          </button>
          <button
            onClick={() => setActiveTab('daily')}
            className={`flex items-center gap-2 px-4.5 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'daily'
                ? 'bg-gradient-to-r from-indigo-600 to-rose-500 text-white shadow-md border-transparent'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Daily Test
          </button>

          <button
            onClick={() => setActiveTab('skills')}
            className={`flex items-center gap-2 px-4.5 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'skills'
                ? 'bg-white dark:bg-slate-850 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/20'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
            }`}
          >
            <CheckCircle className="w-4 h-4" />
            Skill Gap Analysis
          </button>

          <button
            onClick={() => setActiveTab('roadmap')}
            className={`flex items-center gap-2 px-4.5 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'roadmap'
                ? 'bg-white dark:bg-slate-850 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/20'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
            }`}
          >
            <Map className="w-4 h-4" />
            6-Month Roadmap
          </button>

          <button
            onClick={() => setActiveTab('colleges')}
            className={`flex items-center gap-2 px-4.5 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'colleges'
                ? 'bg-white dark:bg-slate-850 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/20'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            Colleges Comparison
          </button>


          <button
            onClick={() => setActiveTab('cutoff')}
            className={`flex items-center gap-2 px-4.5 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'cutoff'
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md border-transparent'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
            }`}
          >
            🎯 Cutoff Finder
          </button>

          <button
            onClick={() => setActiveTab('scholarships')}
            className={`flex items-center gap-2 px-4.5 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'scholarships'
                ? 'bg-white dark:bg-slate-850 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/20'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
            }`}
          >
            <Award className="w-4 h-4" />
            Scholarships
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-4.5 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'history'
                ? 'bg-white dark:bg-slate-850 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/20'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4" />
            History ({history.length})
          </button>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-6 mt-8">
        {/* DAILY ASSESSMENT TAB */}
        {activeTab === 'daily' && (
          <DailyAssessmentTab />
        )}

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Score Radial Card */}
            <div className="glass-card p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/30 flex flex-col items-center justify-center text-center">
              <h3 className="text-lg font-bold mb-6">Career Readiness Score</h3>
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" stroke="currentColor" strokeWidth="6" className="text-slate-200 dark:text-slate-800" fill="transparent" />
                  <circle cx="50" cy="50" r="42" stroke="url(#scoreGradient)" strokeWidth="6" strokeDasharray={263.89} strokeDashoffset={263.89 - (readiness / 100) * 263.89} strokeLinecap="round" fill="transparent" />
                  <defs>
                    <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#f43f5e" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute text-center">
                  <span className="text-4xl font-extrabold bg-gradient-to-tr from-indigo-500 to-rose-500 bg-clip-text text-transparent">{readiness}%</span>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-6 leading-relaxed">
                Your profile indicates a strong foundation. Explore the <strong>Skill Gap</strong> tab to increase this score to 95%+.
              </p>
            </div>

            {/* AI Recommendations List */}
            <div className="lg:col-span-2 glass-card p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/30">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-500" />
                <span>AI Recommended Paths</span>
              </h3>

              {isSchool ? (
                <div className="space-y-4">
                  {courses.map((c, i) => (
                    <div key={i} className="p-4 bg-white/50 dark:bg-slate-900/50 border border-slate-200/30 dark:border-slate-800/50 rounded-2xl hover:scale-[1.01] transition-transform">
                      <div className="flex justify-between items-start mb-1.5">
                        <h4 className="font-bold text-base text-indigo-600 dark:text-indigo-400">{c.course}</h4>
                        <span className="text-[10px] font-semibold px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded border border-indigo-100 dark:border-indigo-900/30">
                          {c.duration}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{c.reason}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {careers.map((c, i) => (
                    <div key={i} className="p-4 bg-white/50 dark:bg-slate-900/50 border border-slate-200/30 dark:border-slate-800/50 rounded-2xl hover:scale-[1.01] transition-transform">
                      <div className="flex justify-between items-center mb-1.5">
                        <h4 className="font-bold text-base text-rose-600 dark:text-rose-400">{c.path}</h4>
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg">
                          Suitability: {c.suitabilityScore}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
                        <div className="h-full bg-gradient-to-r from-rose-500 to-indigo-500" style={{ width: `${c.suitabilityScore}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Additional details */}
            <div className="lg:col-span-3 grid md:grid-cols-2 gap-8">
              {/* Job expectations */}
              <div className="glass-card p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/30">
                <h3 className="text-lg font-bold mb-4">Job Expectations &amp; Salary</h3>
                <div className="space-y-4">
                  {(aiResponse?.jobRoles || []).map((j, i) => (
                    <div key={i} className="flex items-center justify-between border-b border-slate-200/30 dark:border-slate-800/30 pb-3 last:border-0 last:pb-0">
                      <div>
                        <h4 className="font-semibold text-sm">{j.role || j.title}</h4>
                        <p className="text-[10px] text-slate-400">Demand: {j.industryDemand || j.demandLevel}</p>
                      </div>
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{j.salaryExpectation || j.averageSalary}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Trends Card */}
              <div className="glass-card p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/30">
                <h3 className="text-lg font-bold mb-4">Industry Insights</h3>
                {isSchool ? (
                  <ul className="space-y-3">
                    {(aiResponse?.industryTrends || []).map((t, i) => (
                      <li key={i} className="flex gap-2.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 flex-shrink-0"></span>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="space-y-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {aiResponse?.industryDemandDescription}
                    </p>
                    <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200/30 dark:border-slate-850 rounded-2xl flex items-center justify-between">
                      <span className="text-xs text-slate-400">Expected Salary Range</span>
                      <span className="text-sm font-bold text-indigo-500">{aiResponse?.expectedSalaryRange}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SKILL GAP TAB */}
        {activeTab === 'skills' && (
          <div className="grid md:grid-cols-3 gap-8">
            <div className="glass-card p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/30 flex flex-col justify-center items-center text-center">
              <h3 className="text-lg font-bold mb-6">Skills Readiness Gauge</h3>
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" stroke="currentColor" strokeWidth="5" className="text-slate-200 dark:text-slate-800" fill="transparent" />
                  <circle cx="50" cy="50" r="42" stroke="url(#skillsGradient)" strokeWidth="5" strokeDasharray={263.89} strokeDashoffset={263.89 - (readiness / 100) * 263.89} strokeLinecap="round" fill="transparent" />
                  <defs>
                    <linearGradient id="skillsGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#a855f7" />
                      <stop offset="100%" stopColor="#4f46e5" />
                    </linearGradient>
                  </defs>
                </svg>
                <span className="absolute text-3xl font-extrabold text-indigo-500">{readiness}%</span>
              </div>
              <p className="text-xs text-slate-400 mt-6 leading-relaxed">
                Matches the list of competencies we found in your profile against industry-standard requirements.
              </p>
            </div>

            <div className="md:col-span-2 glass-card p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/30 space-y-6">
              <h3 className="text-lg font-bold">Skill Competency Breakdowns</h3>

              <div>
                <h4 className="text-xs font-semibold text-slate-400 mb-2.5 uppercase tracking-wider">Current Skills ({currentSkills.length})</h4>
                <div className="flex flex-wrap gap-2">
                  {currentSkills.length > 0 ? currentSkills.map(s => (
                    <span key={s} className="px-3.5 py-1.5 text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-full font-medium">
                      {s}
                    </span>
                  )) : <span className="text-xs text-slate-400 italic">No skills listed yet. Retake assessment to add skills.</span>}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-400 mb-2.5 uppercase tracking-wider">Required Skills ({requiredSkills.length})</h4>
                <div className="flex flex-wrap gap-2">
                  {requiredSkills.map(s => (
                    <span key={s} className="px-3.5 py-1.5 text-xs bg-indigo-500/5 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/15 rounded-full font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-400 mb-2.5 uppercase tracking-wider">Skill Gap (Missing Competencies) ({missingSkills.length})</h4>
                <div className="flex flex-wrap gap-2">
                  {missingSkills.length > 0 ? missingSkills.map(s => (
                    <span key={s} className="px-3.5 py-1.5 text-xs bg-rose-500/10 text-rose-500 rounded-full border border-rose-500/25 font-semibold">
                      {s}
                    </span>
                  )) : <span className="text-xs text-emerald-500 font-bold">🎉 No skill gaps detected! You are fully prepared.</span>}
                </div>
              </div>

              {!isSchool && aiResponse?.certifications && (
                <div className="pt-4 border-t border-slate-200/30 dark:border-slate-800/30">
                  <h4 className="text-xs font-semibold text-slate-400 mb-2.5 uppercase tracking-wider">Recommended Certifications</h4>
                  <ul className="space-y-2">
                    {aiResponse.certifications.map((c, i) => (
                      <li key={i} className="text-xs text-slate-500 dark:text-slate-400 flex gap-2">
                        <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5"></span>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ROADMAP TAB */}
        {activeTab === 'roadmap' && (
          <div className="glass-card p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/30 max-w-4xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 border-b border-slate-200/30 dark:border-slate-800/30 pb-4 gap-4">
              <div>
                <h3 className="text-xl font-bold">Personalized Learning Roadmap</h3>
                <p className="text-xs text-slate-400 mt-1">A step-by-step 6-month checklist to bridge skill gaps and prepare for milestones.</p>
              </div>
              <button
                onClick={handleExportRoadmap}
                className="flex items-center gap-1.5 py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-md active:scale-95 transition-all w-fit"
              >
                <FileDown className="w-4 h-4" />
                <span>Export Roadmap PDF</span>
              </button>
            </div>

            {/* Vertical timeline */}
            <div className="relative border-l border-slate-200 dark:border-slate-800 pl-6 ml-4 space-y-8">
              {roadmap.map((r, i) => (
                <div key={i} className="relative group">
                  <span className="absolute -left-10 top-0.5 w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-500 border-2 border-indigo-500 flex items-center justify-center text-xs font-bold shadow-md">
                    {i + 1}
                  </span>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2 py-0.5 rounded text-indigo-500">
                      {r.month}
                    </span>
                    <h4 className="font-bold text-base mt-1.5 text-slate-800 dark:text-slate-100">{r.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed bg-white/30 dark:bg-slate-900/30 p-3 border border-slate-100 dark:border-slate-850 rounded-xl">
                      {r.details}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {!isSchool && (
              <div className="mt-12 grid md:grid-cols-2 gap-8 border-t border-slate-200/30 dark:border-slate-800/30 pt-8">
                <div>
                  <h4 className="font-bold text-sm mb-4">Placement Preparation Checklist</h4>
                  <div className="space-y-3.5">
                    {(aiResponse?.placementPrep || []).map((p, i) => (
                      <div key={i} className="p-3.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200/30 dark:border-slate-850 rounded-2xl">
                        <span className="text-[10px] font-bold text-indigo-500 uppercase">{p.area}</span>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">{p.tasks}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-bold text-sm mb-4">Internship Strategy Plan</h4>
                  <div className="space-y-3.5">
                    {(aiResponse?.internships || []).map((n, i) => (
                      <div key={i} className="p-3.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200/30 dark:border-slate-850 rounded-2xl">
                        <span className="text-[10px] font-bold text-rose-500 uppercase">{n.companyType}</span>
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-1">Role: {n.role}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">{n.strategy}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* COLLEGES TAB */}
        {activeTab === 'colleges' && (
          <CollegesTab
            user={user}
            isSchool={isSchool}
            currentAssessment={currentAssessment}
            fetchDynamicColleges={fetchDynamicColleges}
            searchColleges={searchColleges}
            fetchCollegeMeta={fetchCollegeMeta}

          />
        )}


        {/* CUTOFF FINDER TAB */}

        {activeTab === 'cutoff' && (
          <CutoffFinderTab
            currentAssessment={currentAssessment}
            searchCourseCutoffs={searchCourseCutoffs}
            fetchCutoffMeta={fetchCutoffMeta}
            explainCutoffRec={explainCutoffRec}
          />
        )}

        {/* SCHOLARSHIPS TAB */}
        {activeTab === 'scholarships' && (
          <div className="max-w-5xl mx-auto">
            <h3 className="text-xl font-bold mb-1">Scholarships &amp; Financial Aid Finder</h3>
            <p className="text-xs text-slate-400 mb-8">Discovered based on state profile (<strong>{user?.state}</strong>) and marks (<strong>{academicInfo?.marks || academicInfo?.cgpa}</strong>).</p>

            <div className="grid md:grid-cols-2 gap-6">
              {scholarships.map((s, i) => (
                <div key={i} className="glass-card p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/30 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-4 mb-3">
                      <h4 className="font-bold text-base text-indigo-600 dark:text-indigo-400 leading-tight">{s.name}</h4>
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 whitespace-nowrap">
                        {s.amount}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">{s.details}</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-900/60 p-3 rounded-2xl border border-slate-200/30 dark:border-slate-800/50 text-[10px] text-slate-400">
                    <span className="font-bold text-slate-500 dark:text-slate-300">Eligibility:</span> {s.criteria}
                  </div>
                </div>
              ))}
              {scholarships.length === 0 && (
                <div className="col-span-2 text-center py-10 glass-card rounded-3xl text-slate-400 italic">
                  No direct scholarships found. Try retaking assessment with updated cutoff scores.
                </div>
              )}
            </div>
          </div>
        )}

        {/* HISTORY TAB */}
        {activeTab === 'history' && (
          <div className="glass-card p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/30 max-w-3xl mx-auto">
            <h3 className="text-xl font-bold mb-2">Assessment Log</h3>
            <p className="text-xs text-slate-400 mb-6">Reload past assessments to restore previously generated recommendations.</p>

            <div className="space-y-3.5">
              {history.map((h, i) => {
                const isSelected = h._id === currentAssessment._id;
                return (
                  <button
                    key={h._id}
                    onClick={() => selectHistoryAssessment(h)}
                    className={`w-full flex items-center justify-between p-4 rounded-2xl border text-left transition-all ${
                      isSelected
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div>
                      <h4 className="font-bold text-sm">
                        {h.educationType === 'school' ? 'School Assessment' : 'College Assessment'}
                      </h4>
                      <p className={`text-[10px] mt-1 ${isSelected ? 'text-indigo-200' : 'text-slate-400'}`}>
                        {new Date(h.createdAt).toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2.5 py-1 rounded-lg ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}>
                        Cutoff: {h.academicInfo?.marks || h.academicInfo?.cgpa}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
