import React from 'react';
import { Search, Target, Sparkles, X, BookOpen, GraduationCap, MapPin, ChevronDown, ChevronUp, Loader2, AlertCircle, TrendingUp, Zap } from 'lucide-react';

// ── Admission Chance configuration
const CHANCE = {
  Safe:     { label: 'Safe Chance',     bg: 'bg-emerald-100 dark:bg-emerald-950/50',  text: 'text-emerald-700 dark:text-emerald-400', border: 'border-emerald-300 dark:border-emerald-700', dot: 'bg-emerald-500', emoji: '🟢', desc: 'Well above cutoff — very likely to get in' },
  High:     { label: 'High Chance',     bg: 'bg-amber-100 dark:bg-amber-950/50',     text: 'text-amber-700 dark:text-amber-400',   border: 'border-amber-300 dark:border-amber-700',   dot: 'bg-amber-500',   emoji: '🟡', desc: 'At cutoff — good chance of admission' },
  Moderate: { label: 'Moderate Chance', bg: 'bg-orange-100 dark:bg-orange-950/50',   text: 'text-orange-700 dark:text-orange-400', border: 'border-orange-300 dark:border-orange-700', dot: 'bg-orange-500',  emoji: '🟠', desc: 'Slightly below cutoff — borderline, worth trying' },
  Unknown:  { label: 'View Courses',    bg: 'bg-slate-100 dark:bg-slate-800',         text: 'text-slate-600 dark:text-slate-300',   border: 'border-slate-300 dark:border-slate-600',   dot: 'bg-slate-400',   emoji: '⚪', desc: 'Enter cutoff to see eligibility' },
};

function typeBadge(type) {
  if (!type) return 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700';
  const t = type.toLowerCase();
  if (t.includes('iit') || t.includes('nit') || t.includes('aiims') || t.includes('central')) return 'bg-yellow-100 dark:bg-yellow-950/40 text-yellow-700 dark:text-yellow-400 border-yellow-300 dark:border-yellow-700';
  if (t.includes('government') || t.includes('university')) return 'bg-green-100 dark:bg-green-950/40 text-green-700 dark:text-green-400 border-green-300 dark:border-green-700';
  if (t.includes('deemed') || t.includes('private')) return 'bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-700';
  if (t.includes('autonomous')) return 'bg-violet-100 dark:bg-violet-950/40 text-violet-700 dark:text-violet-400 border-violet-300 dark:border-violet-700';
  return 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700';
}

const TN_STREAMS = ['Engineering', 'Medicine', 'Architecture', 'Agriculture', 'Law', 'Arts & Science'];
const ALL_STATES = ['Tamil Nadu', 'Karnataka', 'Maharashtra', 'Delhi', 'Andhra Pradesh', 'Telangana', 'Kerala', 'Gujarat', 'Rajasthan', 'West Bengal'];

export default function CutoffFinderTab({ currentAssessment, searchCourseCutoffs, fetchCutoffMeta, explainCutoffRec }) {
  const [cutoffInput, setCutoffInput] = React.useState('');
  const [filterState, setFilterState] = React.useState('Tamil Nadu');
  const [filterStream, setFilterStream] = React.useState('Engineering');
  const [preferredCourse, setPreferredCourse] = React.useState('');
  const [filterType, setFilterType] = React.useState('');
  const [filterCity, setFilterCity] = React.useState('');
  const [filterBasis, setFilterBasis] = React.useState('');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [results, setResults] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [hasSearched, setHasSearched] = React.useState(false);
  const [totalCourses, setTotalCourses] = React.useState(0);
  const [totalColleges, setTotalColleges] = React.useState(0);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [meta, setMeta] = React.useState({ states: ALL_STATES, cities: [], types: [], admissionBases: [], courseNames: [] });
  const [expandedAI, setExpandedAI] = React.useState({});
  const [aiLoading, setAiLoading] = React.useState({});
  const [showFilters, setShowFilters] = React.useState(false);

  // Auto-populate from assessment
  React.useEffect(() => {
    if (currentAssessment) {
      const s = currentAssessment?.state || currentAssessment?.userInfo?.state || '';
      if (s) setFilterState(s);
      const marks = currentAssessment?.academicInfo?.marks || currentAssessment?.academicInfo?.cutoff || '';
      if (marks) setCutoffInput(String(marks));
    }
  }, [currentAssessment]);

  // Load meta
  React.useEffect(() => {
    if (fetchCutoffMeta) {
      fetchCutoffMeta().then(m => {
        if (m && m.states?.length) setMeta(prev => ({ ...prev, ...m }));
      });
    }
  }, [fetchCutoffMeta]);

  const handleSearch = async (page = 1) => {
    setLoading(true);
    setHasSearched(true);
    setCurrentPage(page);
    try {
      const data = await searchCourseCutoffs({
        cutoff: cutoffInput !== '' ? parseFloat(cutoffInput) : undefined,
        state: filterState,
        type: filterType,
        city: filterCity,
        course: preferredCourse,
        search: searchQuery,
        admissionBasis: filterBasis,
        page, limit: 10,
      });
      setResults(data.colleges || []);
      setTotalCourses(data.totalCourses || 0);
      setTotalColleges(data.totalColleges || 0);
      setTotalPages(data.totalPages || 1);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setCutoffInput(''); setFilterType(''); setFilterCity(''); setPreferredCourse(''); setSearchQuery(''); setFilterBasis('');
    setResults([]); setHasSearched(false); setTotalCourses(0); setTotalColleges(0);
  };

  const handleAI = async (college, course) => {
    const key = `${college.collegeId}_${course.branch}`;
    if (expandedAI[key]) {
      setExpandedAI(prev => { const n = { ...prev }; delete n[key]; return n; });
      return;
    }
    setAiLoading(prev => ({ ...prev, [key]: true }));
    try {
      const text = await explainCutoffRec({
        collegeName: college.collegeName, courseName: course.name, branch: course.branch,
        studentCutoff: parseFloat(cutoffInput) || 0, courseCutoff: course.cutoff,
        chance: course.chance, admissionBasis: college.admissionBasis,
      });
      setExpandedAI(prev => ({ ...prev, [key]: text }));
    } finally {
      setAiLoading(prev => ({ ...prev, [key]: false }));
    }
  };

  const hasActiveFilters = filterType || filterCity || preferredCourse || filterBasis;

  return (
    <div className="max-w-7xl mx-auto">
      {/* ── Hero Input Panel ── */}
      <div className="relative mb-6 rounded-3xl overflow-hidden border border-indigo-200/50 dark:border-indigo-800/30 bg-gradient-to-br from-indigo-50/80 via-violet-50/60 to-rose-50/40 dark:from-indigo-950/40 dark:via-violet-950/30 dark:to-slate-900/60 p-6 shadow-lg">
        <div className="absolute inset-0 opacity-5 dark:opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #6366f1 0%, transparent 60%), radial-gradient(circle at 80% 20%, #ec4899 0%, transparent 50%)' }} />
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md">
              <Target className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">Cutoff-Based Course Finder</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Enter your cutoff score to find courses you are eligible for across top Indian colleges</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
            {/* State */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">State</label>
              <select value={filterState} onChange={e => setFilterState(e.target.value)}
                className="w-full text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium">
                <option value="">All States</option>
                {(meta.states.length ? meta.states : ALL_STATES).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {/* Stream */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Stream</label>
              <select value={filterStream} onChange={e => setFilterStream(e.target.value)}
                className="w-full text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium">
                {TN_STREAMS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {/* Cutoff Score */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                Your Cutoff Score <span className="text-indigo-500">*</span>
              </label>
              <input
                type="number" value={cutoffInput}
                onChange={e => setCutoffInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch(1)}
                placeholder="e.g. 185 (TNEA) or 650 (NEET)"
                className="w-full text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-bold text-indigo-700 dark:text-indigo-300 placeholder:font-normal placeholder:text-slate-400"
              />
            </div>
            {/* Preferred Course */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Preferred Course (Optional)</label>
              <input
                type="text" value={preferredCourse}
                onChange={e => setPreferredCourse(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch(1)}
                placeholder="e.g. CSE, ECE, MBBS…"
                className="w-full text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          <div className="flex gap-3 flex-wrap">
            <button onClick={() => handleSearch(1)} disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl font-bold text-sm shadow-md active:scale-95 transition-all disabled:opacity-60">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Target className="w-4 h-4" />}
              {loading ? 'Searching…' : 'Find My Eligible Courses'}
            </button>
            <button onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm border transition-all ${hasActiveFilters ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-700 text-indigo-600' : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-500'}`}>
              <Search className="w-4 h-4" /> Advanced Filters {hasActiveFilters && <span className="w-2 h-2 bg-indigo-500 rounded-full" />}
            </button>
            {(hasSearched || hasActiveFilters) && (
              <button onClick={handleClear} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm text-rose-500 border border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-semibold transition-all">
                <X className="w-4 h-4" /> Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Advanced Filters ── */}
      {showFilters && (
        <div className="mb-5 p-4 bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider">College Type</label>
            <select value={filterType} onChange={e => setFilterType(e.target.value)}
              className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">All Types</option>
              {(meta.types.length ? meta.types : ['Government', 'Private', 'Autonomous', 'Deemed', 'Government University']).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider">City</label>
            <input value={filterCity} onChange={e => setFilterCity(e.target.value)} placeholder="e.g. Chennai, Pune…"
              className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider">Admission Basis</label>
            <select value={filterBasis} onChange={e => setFilterBasis(e.target.value)}
              className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">All</option>
              {(meta.admissionBases.length ? meta.admissionBases : ['TNEA', 'NEET', 'JEE Main', 'KCET', 'MHT-CET', 'VITEEE']).map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider">Search</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="College / Course / Branch…"
                className="w-full pl-7 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>
        </div>
      )}

      {/* ── Legend ── */}
      {!hasSearched && (
        <div className="mb-5 p-4 bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/30 rounded-2xl flex flex-wrap gap-4 text-xs items-center">
          <span className="font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5" /> How Admission Chances Work (TNEA)</span>
          {Object.entries(CHANCE).filter(([k]) => k !== 'Unknown').map(([key, val]) => (
            <span key={key} className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-semibold ${val.bg} ${val.text} ${val.border}`}>
              <span className={`w-2 h-2 rounded-full ${val.dot}`} /> {val.label}: {val.desc}
            </span>
          ))}
        </div>
      )}

      {/* ── Result Count Bar ── */}
      {hasSearched && !loading && (
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {totalCourses > 0 ? (
              <>Found <span className="font-extrabold text-indigo-600 dark:text-indigo-400">{totalCourses} eligible courses</span> across <span className="font-extrabold text-slate-700 dark:text-slate-200">{totalColleges} colleges</span>
              {cutoffInput && <> for cutoff <span className="font-extrabold text-violet-600 dark:text-violet-400">{cutoffInput}</span></>}</>
            ) : (
              <span className="text-rose-500 font-semibold">No eligible courses found. Try lowering your cutoff or adjusting filters.</span>
            )}
          </p>
          {totalPages > 1 && (
            <span className="text-xs text-slate-400">Page {currentPage} of {totalPages}</span>
          )}
        </div>
      )}

      {/* ── Loading ── */}
      {loading && (
        <div className="py-20 flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-indigo-500 animate-pulse">Finding eligible courses across colleges…</p>
        </div>
      )}

      {/* ── Results ── */}
      {!loading && results.length > 0 && (
        <div className="space-y-5 mb-6">
          {results.map((college) => (
            <div key={college.collegeId} className="bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all hover:border-indigo-300 dark:hover:border-indigo-700">
              {/* College Header */}
              <div className="p-5 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h4 className="font-extrabold text-base text-slate-800 dark:text-slate-100">{college.collegeName}</h4>
                      {college.naac && <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 border border-purple-300/50">NAAC {college.naac}</span>}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {college.city}, {college.state}</span>
                      <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${typeBadge(college.type)}`}>{college.type}</span>
                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 text-[10px] font-bold">{college.admissionBasis}</span>
                      {college.ranking && <span className="text-slate-400">{college.ranking}</span>}
                    </div>
                  </div>
                  <div className="flex gap-3 text-center">
                    <div className="text-center">
                      <p className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">{college.placementPercent}%</p>
                      <p className="text-[9px] text-slate-400">Placement</p>
                    </div>
                    {college.avgPackage && (
                      <div className="text-center">
                        <p className="text-sm font-extrabold text-amber-600 dark:text-amber-400">{college.avgPackage}</p>
                        <p className="text-[9px] text-slate-400">Avg Pkg</p>
                      </div>
                    )}
                    <div className="text-center">
                      <p className="text-base font-extrabold text-indigo-600 dark:text-indigo-400">{college.eligibleCount}</p>
                      <p className="text-[9px] text-slate-400">Eligible</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Eligible Courses */}
              <div className="p-5 pt-3">
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-3">
                  Eligible Courses for Your Cutoff {cutoffInput && <span className="text-indigo-500 normal-case">({cutoffInput})</span>}
                </p>
                <div className="space-y-2">
                  {college.courses.map((course) => {
                    const chance = CHANCE[course.chance] || CHANCE.Unknown;
                    const aiKey = `${college.collegeId}_${course.branch}`;
                    const aiText = expandedAI[aiKey];
                    const isAiLoading = aiLoading[aiKey];
                    return (
                      <div key={`${course.branch}_${course.name}`} className="rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden">
                        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-slate-50/80 dark:bg-slate-800/40 flex-wrap">
                          <div className="flex items-center gap-3 flex-wrap">
                            <span className="text-[10px] font-extrabold px-2.5 py-1 bg-indigo-500 text-white rounded-full shrink-0">{course.branch}</span>
                            <div>
                              <p className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-tight">{course.name}</p>
                              <p className="text-[10px] text-slate-400">{course.level} · {course.seats ? `${course.seats} seats` : ''} {course.note ? `· ${course.note}` : '· TNEA scale'}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0">
                            <div className="text-right">
                              <p className="text-[10px] text-slate-400">Prev. Cutoff</p>
                              <p className="text-sm font-extrabold text-slate-700 dark:text-slate-200">{course.cutoff}</p>
                            </div>
                            {course.diff !== undefined && cutoffInput && (
                              <div className="text-right">
                                <p className="text-[10px] text-slate-400">Difference</p>
                                <p className={`text-xs font-extrabold ${course.diff >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>{course.diff >= 0 ? '+' : ''}{course.diff}</p>
                              </div>
                            )}
                            <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border flex items-center gap-1 ${chance.bg} ${chance.text} ${chance.border}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${chance.dot}`} />
                              {chance.label}
                            </span>
                            <button onClick={() => handleAI(college, course)} disabled={isAiLoading}
                              className="flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-600 hover:to-indigo-600 text-white border-0 shadow-sm active:scale-95 transition-all disabled:opacity-60 shrink-0">
                              {isAiLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                              {aiText ? 'Hide AI' : 'Ask AI'}
                            </button>
                          </div>
                        </div>
                        {/* AI Explanation Panel */}
                        {aiText && (
                          <div className="px-4 py-3 bg-gradient-to-br from-violet-50/80 to-indigo-50/60 dark:from-violet-950/30 dark:to-indigo-950/20 border-t border-violet-100 dark:border-violet-900/30">
                            <div className="flex items-start gap-2">
                              <Sparkles className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
                              <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{aiText}</div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Pagination ── */}
      {!loading && totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mb-6">
          <button onClick={() => handleSearch(currentPage - 1)} disabled={currentPage === 1}
            className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 disabled:opacity-40 transition-all hover:bg-slate-50 dark:hover:bg-slate-800">← Prev</button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => handleSearch(p)}
              className={`w-8 h-8 rounded-xl text-xs font-bold transition-all ${currentPage === p ? 'bg-indigo-600 text-white shadow-md' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500'}`}>{p}</button>
          ))}
          <button onClick={() => handleSearch(currentPage + 1)} disabled={currentPage === totalPages}
            className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 disabled:opacity-40 transition-all hover:bg-slate-50 dark:hover:bg-slate-800">Next →</button>
        </div>
      )}

      {/* ── Empty State (searched but no results) ── */}
      {!loading && hasSearched && results.length === 0 && (
        <div className="py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 flex items-center justify-center mx-auto mb-4">
            <Target className="w-7 h-7 text-rose-400" />
          </div>
          <p className="font-extrabold text-slate-700 dark:text-slate-200 mb-2">No Eligible Courses Found</p>
          <p className="text-sm text-slate-400 mb-5 max-w-md mx-auto">
            {cutoffInput ? `No courses found for cutoff ${cutoffInput}. Try adjusting filters or checking other states.` : 'Enter your cutoff score above and click "Find My Eligible Courses".'}
          </p>
          {cutoffInput && <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold">💡 Tip: Management quota seats may be available below the cutoff. Contact colleges directly.</p>}
          <button onClick={handleClear} className="mt-4 text-xs text-indigo-500 hover:text-indigo-700 font-bold hover:underline">Reset All Filters</button>
        </div>
      )}

      {/* ── Initial State (not yet searched) ── */}
      {!hasSearched && !loading && (
        <div className="py-10 text-center">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-100 to-violet-100 dark:from-indigo-950/40 dark:to-violet-950/40 border border-indigo-200/50 dark:border-indigo-800/30 flex items-center justify-center mx-auto mb-5 shadow-inner">
            <GraduationCap className="w-9 h-9 text-indigo-500" />
          </div>
          <h4 className="font-extrabold text-slate-700 dark:text-slate-200 text-lg mb-2">Find Your Perfect Course</h4>
          <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">Enter your TNEA / NEET / JEE cutoff score above to instantly see which courses and colleges you are eligible for, ranked by admission chance.</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
            {[
              { icon: Target, label: 'Accurate Cutoffs', desc: 'Previous year cutoff data for 22+ top colleges', color: 'text-indigo-500' },
              { icon: TrendingUp, label: 'Chance Labels', desc: 'Safe / High / Moderate — know your odds instantly', color: 'text-amber-500' },
              { icon: Sparkles, label: 'AI Explanations', desc: 'Ask Gemini AI why a course suits you', color: 'text-violet-500' },
            ].map(({ icon: Icon, label, desc, color }) => (
              <div key={label} className="p-4 bg-white/60 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl text-left">
                <Icon className={`w-5 h-5 ${color} mb-2`} />
                <p className="font-bold text-slate-700 dark:text-slate-200 text-sm">{label}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Footer Note ── */}
      <div className="mt-4 pt-4 border-t border-slate-200/50 dark:border-slate-800/30 text-[10px] text-slate-400 text-center">
        Data based on previous year cutoffs (2022–23). Actual cutoffs may vary. Always verify with official counseling portals.
        Designed to support large CSV/PostgreSQL datasets for future expansion.
      </div>
    </div>
  );
}
