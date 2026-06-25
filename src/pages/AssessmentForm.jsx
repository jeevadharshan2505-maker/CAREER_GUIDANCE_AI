import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowLeft, GraduationCap, School, Check, Loader, ChevronRight, RefreshCw } from 'lucide-react';
import { useAssessment } from '../contexts/AssessmentContext.jsx';

// ─────────────────────────────────────────────────────────────────────────────
// Stream → Skills + Jobs mapping (school)
// ─────────────────────────────────────────────────────────────────────────────
const SCHOOL_STREAM_DATA = {
  'Science (PCM - Engineering)': {
    skills: ['Mathematics', 'Physics', 'Chemistry', 'Problem Solving', 'Logical Reasoning', 'Programming Basics'],
    careers: ['Engineering', 'Architecture', 'Data Science', 'Artificial Intelligence', 'Research & Development', 'Defence Services', 'Entrepreneurship'],
  },
  'Science (PCB - Medicine)': {
    skills: ['Biology', 'Genetics', 'Human Anatomy', 'Biotechnology', 'Laboratory Techniques', 'Chemistry'],
    careers: ['Doctor (MBBS)', 'Nurse', 'Pharmacist', 'Biotechnologist', 'Research Scientist', 'Physiotherapist', 'Veterinarian', 'Dentist'],
  },
  'Commerce': {
    skills: ['Accounting', 'Economics', 'Finance', 'Taxation', 'Business Management', 'Statistics'],
    careers: ['Chartered Accountant', 'Financial Analyst', 'Auditor', 'Banker', 'Business Consultant', 'Investment Analyst', 'Civil Services'],
  },
  'Arts / Humanities': {
    skills: ['History', 'Geography', 'Literature', 'Psychology', 'Sociology', 'Communication', 'Political Science'],
    careers: ['Teacher', 'Journalist', 'Content Writer', 'Psychologist', 'Civil Services (IAS/IPS)', 'Social Worker', 'Lawyer', 'Librarian'],
  },
  'Vocational / Other': {
    skills: ['Practical Skills', 'Industry-Specific Training', 'Communication', 'Teamwork', 'Problem Solving'],
    careers: ['Technician', 'Entrepreneur', 'Skilled Trades', 'Self-Employment', 'Government Jobs'],
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Department → Skills + Jobs mapping (college)
// ─────────────────────────────────────────────────────────────────────────────
const COLLEGE_DEPT_DATA = {
  'Engineering / Computer Science (CSE/IT)': {
    skills: ['Programming', 'Data Structures & Algorithms', 'Database Management', 'Web Development', 'Cloud Computing', 'AI/ML', 'System Design'],
    careers: ['Software Engineer', 'Full Stack Developer', 'Data Scientist', 'AI Engineer', 'Cloud Engineer', 'DevOps Engineer', 'Product Manager'],
  },
  'Engineering / Electronics (ECE/EEE)': {
    skills: ['Circuit Design', 'Embedded Systems', 'VLSI', 'Signal Processing', 'Microcontrollers', 'IoT', 'PCB Design'],
    careers: ['Electronics Engineer', 'Embedded Systems Engineer', 'VLSI Design Engineer', 'IoT Developer', 'Telecom Engineer', 'Hardware Engineer'],
  },
  'Engineering / Mechanical': {
    skills: ['CAD/CAM', 'Thermodynamics', 'Manufacturing Processes', 'Fluid Mechanics', 'Machine Design', 'AutoCAD', 'Robotics'],
    careers: ['Mechanical Engineer', 'Design Engineer', 'Production Manager', 'Quality Control Engineer', 'Robotics Engineer', 'R&D Engineer'],
  },
  'Engineering / Civil': {
    skills: ['Structural Analysis', 'AutoCAD', 'Construction Planning', 'Material Science', 'Geotechnical Engineering', 'Project Management'],
    careers: ['Civil Engineer', 'Structural Engineer', 'Project Manager', 'Urban Planner', 'Site Supervisor', 'Environmental Engineer'],
  },
  'Medicine / Biology / Biotech': {
    skills: ['Biology', 'Genetics', 'Human Anatomy', 'Biotechnology', 'Laboratory Techniques', 'Pharmacology', 'Clinical Research'],
    careers: ['Doctor', 'Nurse', 'Pharmacist', 'Biotechnologist', 'Research Scientist', 'Physiotherapist', 'Medical Lab Technician', 'Bioinformatics Analyst'],
  },
  'Commerce / Management / MBA': {
    skills: ['Accounting', 'Economics', 'Finance', 'Taxation', 'Business Management', 'Marketing', 'Supply Chain Management'],
    careers: ['Chartered Accountant', 'Financial Analyst', 'Auditor', 'Banker', 'Business Consultant', 'Marketing Manager', 'HR Manager', 'Investment Analyst'],
  },
  'Arts / Humanities / Social Sciences': {
    skills: ['History', 'Geography', 'Literature', 'Psychology', 'Sociology', 'Communication', 'Research Methods', 'Political Science'],
    careers: ['Teacher', 'Journalist', 'Content Writer', 'Psychologist', 'Civil Services (IAS/IPS)', 'Social Worker', 'Lawyer', 'UX Researcher'],
  },
  'Design / Architecture': {
    skills: ['UI/UX Design', 'Graphic Design', 'CAD Tools', 'Adobe Suite', '3D Modelling', 'User Research', 'Prototyping'],
    careers: ['UI/UX Designer', 'Graphic Designer', 'Architect', 'Product Designer', 'Motion Designer', 'Interior Designer'],
  },
  'Law': {
    skills: ['Legal Research', 'Drafting', 'Litigation', 'Corporate Law', 'Criminal Law', 'Constitutional Law', 'Communication'],
    careers: ['Advocate', 'Corporate Lawyer', 'Legal Advisor', 'Judicial Services', 'Legal Analyst', 'Public Prosecutor'],
  },
  'Other / General': {
    skills: ['Communication', 'Problem Solving', 'Critical Thinking', 'Research', 'Teamwork', 'Leadership'],
    careers: ['Government Services', 'Entrepreneur', 'Consultant', 'Researcher', 'Trainer', 'Administrator'],
  },
};

export default function AssessmentForm({ onBack, onSubmitSuccess }) {
  const { submitAssessment } = useAssessment();
  const [eduType, setEduType] = useState(null);
  const [step, setStep] = useState(1);
  const [loadingText, setLoadingText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // School state
  const [schoolData, setSchoolData] = useState({
    class: '12th',
    board: 'CBSE',
    marks: '',
    preferredLocation: '',
    stream: 'Science (PCM - Engineering)',
    subjectInterests: [],
    careerInterests: [],
  });

  // College state
  const [collegeData, setCollegeData] = useState({
    degree: '',
    specialization: '',
    department: 'Engineering / Computer Science (CSE/IT)',
    currentYear: '3rd Year',
    cgpa: '',
    collegeName: '',
    skills: [],
    careerInterests: [],
  });

  // ── When school stream changes, reset selections ──────────────────────────
  useEffect(() => {
    setSchoolData(prev => ({ ...prev, subjectInterests: [], careerInterests: [] }));
  }, [schoolData.stream]);

  // ── When college dept changes, reset selections ───────────────────────────
  useEffect(() => {
    setCollegeData(prev => ({ ...prev, skills: [], careerInterests: [] }));
  }, [collegeData.department]);

  // ── Derived options based on current stream/dept ──────────────────────────
  const currentSchoolData = SCHOOL_STREAM_DATA[schoolData.stream] || SCHOOL_STREAM_DATA['Science (PCM - Engineering)'];
  const currentCollegeData = COLLEGE_DEPT_DATA[collegeData.department] || COLLEGE_DEPT_DATA['Engineering / Computer Science (CSE/IT)'];

  const toggleItem = (listKey, item, setter) => {
    setter(prev => {
      const current = prev[listKey];
      return {
        ...prev,
        [listKey]: current.includes(item) ? current.filter(i => i !== item) : [...current, item]
      };
    });
  };

  const handleBack = () => {
    if (step === 2) setStep(1);
    else onBack();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const loadingPhases = [
      'Gemini is analyzing your profile and stream...',
      'Matching your skills with industry demand...',
      'Evaluating career fit based on your department...',
      'Detecting skill gaps & building roadmaps...',
      'Formatting your personalized career report...',
    ];

    let phaseIndex = 0;
    setLoadingText(loadingPhases[0]);
    const timer = setInterval(() => {
      phaseIndex++;
      if (phaseIndex < loadingPhases.length) setLoadingText(loadingPhases[phaseIndex]);
    }, 1800);

    try {
      if (eduType === 'school') {
        await submitAssessment({
          educationType: 'school',
          academicInfo: {
            class: schoolData.class,
            board: schoolData.board,
            marks: schoolData.marks,
            preferredLocation: schoolData.preferredLocation,
            stream: schoolData.stream,
          },
          subjectInterests: schoolData.subjectInterests,
          careerInterests: schoolData.careerInterests,
          stream: schoolData.stream,
        });
      } else {
        await submitAssessment({
          educationType: 'college',
          academicInfo: {
            degree: collegeData.degree,
            specialization: collegeData.specialization,
            department: collegeData.department,
            currentYear: collegeData.currentYear,
            cgpa: collegeData.cgpa,
            collegeName: collegeData.collegeName,
          },
          skills: collegeData.skills,
          careerInterests: collegeData.careerInterests,
          department: collegeData.department,
        });
      }
      clearInterval(timer);
      onSubmitSuccess();
    } catch (err) {
      console.error(err);
      alert('AI assessment generation failed. Please check inputs and try again.');
      clearInterval(timer);
      setIsSubmitting(false);
    }
  };

  // ── Chip component ────────────────────────────────────────────────────────
  const Chip = ({ label, selected, onClick, color = 'indigo' }) => (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 text-xs rounded-full border transition-all font-medium flex items-center gap-1.5 ${
        selected
          ? color === 'rose'
            ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
            : 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:bg-indigo-50/50'
      }`}
    >
      {selected && <Check className="w-3 h-3 flex-shrink-0" />}
      {label}
    </button>
  );

  // ── Select styling ────────────────────────────────────────────────────────
  const selectCls = "w-full text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-500 transition-colors";
  const inputCls = "w-full text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-500 transition-colors";
  const labelCls = "block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5";
  const sectionLabelCls = "block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2";

  return (
    <div className="min-h-screen gradient-bg grid-mesh py-12 px-6 flex flex-col justify-center items-center">
      {/* ── Full-screen loading overlay ───────────────────────────────────── */}
      {isSubmitting && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex flex-col justify-center items-center text-white">
          <div className="glass-card max-w-sm w-full p-8 text-center border border-white/10 rounded-3xl flex flex-col items-center">
            <Loader className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
            <h3 className="text-xl font-bold mb-2">Generating AI Report</h3>
            <p className="text-sm text-slate-400 leading-relaxed min-h-[40px] transition-all duration-300">{loadingText}</p>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-6">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-rose-500 w-[70%] animate-pulse"></div>
            </div>
          </div>
        </div>
      )}

      <div className="w-full max-w-2xl">
        <button
          onClick={handleBack}
          className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        {/* ── STEP 1: Choose education type ──────────────────────────────── */}
        {step === 1 && (
          <div className="text-center animate-in fade-in zoom-in-95 duration-300">
            <h2 className="text-4xl font-extrabold tracking-tight mb-3">Select Your Education Level</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-10">
              We personalize your career roadmap based on whether you are selecting a college or preparing for placements.
            </p>
            <div className="grid md:grid-cols-2 gap-6 max-w-lg mx-auto">
              <button
                onClick={() => { setEduType('school'); setStep(2); }}
                className="glass-card group p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/30 text-center flex flex-col items-center hover:border-indigo-500 hover:scale-[1.02] active:scale-95 transition-all shadow-md"
              >
                <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <School className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-2">School Student</h3>
                <p className="text-xs text-slate-400 leading-relaxed">Class 10, 11, or 12. Get course recommendations, matching colleges, cutoffs, and roadmaps based on your stream.</p>
                <ChevronRight className="w-5 h-5 text-indigo-500 mt-6 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>

              <button
                onClick={() => { setEduType('college'); setStep(2); }}
                className="glass-card group p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/30 text-center flex flex-col items-center hover:border-rose-500 hover:scale-[1.02] active:scale-95 transition-all shadow-md"
              >
                <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <GraduationCap className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-2">College Student</h3>
                <p className="text-xs text-slate-400 leading-relaxed">Degree, PG or Engineering. Get skill gap reports, placement roadmaps, and interview prep tailored to your department.</p>
                <ChevronRight className="w-5 h-5 text-rose-500 mt-6 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 2: School Form ─────────────────────────────────────────── */}
        {step === 2 && eduType === 'school' && (
          <form onSubmit={handleSubmit} className="glass-card p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/30 shadow-xl space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex items-center gap-2 mb-2">
              <School className="w-6 h-6 text-indigo-600" />
              <h3 className="text-2xl font-bold">School Student Assessment</h3>
            </div>

            {/* Academic Info */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Current Class</label>
                <select value={schoolData.class} onChange={e => setSchoolData(p => ({ ...p, class: e.target.value }))} className={selectCls}>
                  <option value="10th">Class 10th</option>
                  <option value="11th">Class 11th</option>
                  <option value="12th">Class 12th</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Board Type</label>
                <select value={schoolData.board} onChange={e => setSchoolData(p => ({ ...p, board: e.target.value }))} className={selectCls}>
                  <option value="CBSE">CBSE</option>
                  <option value="State Board">State Board</option>
                  <option value="ICSE">ICSE</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Marks % or Cutoff (e.g. 90% or 185)</label>
                <input type="text" required placeholder="92% or 191" value={schoolData.marks} onChange={e => setSchoolData(p => ({ ...p, marks: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Preferred College Location</label>
                <input type="text" required placeholder="Chennai, Bangalore, or Tamil Nadu" value={schoolData.preferredLocation} onChange={e => setSchoolData(p => ({ ...p, preferredLocation: e.target.value }))} className={inputCls} />
              </div>
            </div>

            {/* ── Stream Selector (KEY FEATURE) ─── */}
            <div className="bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/40 rounded-2xl p-4">
              <label className="block text-sm font-bold text-indigo-700 dark:text-indigo-300 mb-3 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-xs flex items-center justify-center font-bold">★</span>
                Select Your Stream
                <span className="text-xs font-normal text-indigo-500 ml-1">(Skills & Jobs update automatically)</span>
              </label>
              <select
                value={schoolData.stream}
                onChange={e => setSchoolData(p => ({ ...p, stream: e.target.value }))}
                className="w-full text-sm font-medium bg-white dark:bg-slate-900 border-2 border-indigo-300 dark:border-indigo-700 rounded-xl px-3.5 py-3 focus:outline-none focus:border-indigo-500 transition-colors"
              >
                {Object.keys(SCHOOL_STREAM_DATA).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {/* Subject Interests — stream-specific */}
            <div>
              <label className={sectionLabelCls}>
                Current Skills in your Stream
                <span className="ml-auto text-indigo-500 text-[10px] normal-case font-normal">{schoolData.stream}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {currentSchoolData.skills.map(sk => (
                  <Chip
                    key={sk}
                    label={sk}
                    selected={schoolData.subjectInterests.includes(sk)}
                    onClick={() => toggleItem('subjectInterests', sk, setSchoolData)}
                  />
                ))}
              </div>
              {schoolData.subjectInterests.length === 0 && (
                <p className="text-xs text-amber-500 mt-2">⚠ Select at least one skill to get better recommendations.</p>
              )}
            </div>

            {/* Career Interests — stream-specific */}
            <div>
              <label className={sectionLabelCls}>
                Target Career Areas
                <span className="ml-auto text-indigo-500 text-[10px] normal-case font-normal">{schoolData.stream}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {currentSchoolData.careers.map(car => (
                  <Chip
                    key={car}
                    label={car}
                    selected={schoolData.careerInterests.includes(car)}
                    onClick={() => toggleItem('careerInterests', car, setSchoolData)}
                  />
                ))}
              </div>
              {schoolData.careerInterests.length === 0 && (
                <p className="text-xs text-amber-500 mt-2">⚠ Select at least one career interest for personalized recommendations.</p>
              )}
            </div>

            <button type="submit" className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all hover:shadow-indigo-500/25 hover:shadow-xl">
              <Sparkles className="w-5 h-5" />
              Generate AI College & Course Suggestions
            </button>
          </form>
        )}

        {/* ── STEP 2: College Form ────────────────────────────────────────── */}
        {step === 2 && eduType === 'college' && (
          <form onSubmit={handleSubmit} className="glass-card p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/30 shadow-xl space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex items-center gap-2 mb-2">
              <GraduationCap className="w-6 h-6 text-rose-600" />
              <h3 className="text-2xl font-bold">College Student Assessment</h3>
            </div>

            {/* ── Department Selector (KEY FEATURE) ─── */}
            <div className="bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 rounded-2xl p-4">
              <label className="block text-sm font-bold text-rose-700 dark:text-rose-300 mb-3 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-rose-600 text-white text-xs flex items-center justify-center font-bold">★</span>
                Select Your Department / Field
                <span className="text-xs font-normal text-rose-500 ml-1">(Skills & Jobs update automatically)</span>
              </label>
              <select
                value={collegeData.department}
                onChange={e => setCollegeData(p => ({ ...p, department: e.target.value }))}
                className="w-full text-sm font-medium bg-white dark:bg-slate-900 border-2 border-rose-300 dark:border-rose-700 rounded-xl px-3.5 py-3 focus:outline-none focus:border-rose-500 transition-colors"
              >
                {Object.keys(COLLEGE_DEPT_DATA).map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            {/* Academic Info */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Degree Type</label>
                <input type="text" required placeholder="B.E, B.Tech, B.Sc, B.Com, MBBS, LLB..." value={collegeData.degree} onChange={e => setCollegeData(p => ({ ...p, degree: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Specialization / Branch</label>
                <input type="text" placeholder="e.g. CSE, Genetics, Accounting..." value={collegeData.specialization} onChange={e => setCollegeData(p => ({ ...p, specialization: e.target.value }))} className={inputCls} />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className={labelCls}>Current Year</label>
                <select value={collegeData.currentYear} onChange={e => setCollegeData(p => ({ ...p, currentYear: e.target.value }))} className={selectCls}>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Current CGPA</label>
                <input type="number" step="0.01" min="0" max="10" required placeholder="8.5" value={collegeData.cgpa} onChange={e => setCollegeData(p => ({ ...p, cgpa: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>College Name</label>
                <input type="text" required placeholder="Anna University" value={collegeData.collegeName} onChange={e => setCollegeData(p => ({ ...p, collegeName: e.target.value }))} className={inputCls} />
              </div>
            </div>

            {/* Skills — dept-specific */}
            <div>
              <label className={sectionLabelCls}>
                Current Skills
                <span className="ml-auto text-rose-500 text-[10px] normal-case font-normal">{collegeData.department}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {currentCollegeData.skills.map(sk => (
                  <Chip
                    key={sk}
                    label={sk}
                    selected={collegeData.skills.includes(sk)}
                    onClick={() => toggleItem('skills', sk, setCollegeData)}
                    color="rose"
                  />
                ))}
              </div>
              {collegeData.skills.length === 0 && (
                <p className="text-xs text-amber-500 mt-2">⚠ Select your current skills for accurate gap analysis.</p>
              )}
            </div>

            {/* Target Jobs — dept-specific */}
            <div>
              <label className={sectionLabelCls}>
                Target Job Profiles
                <span className="ml-auto text-rose-500 text-[10px] normal-case font-normal">{collegeData.department}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {currentCollegeData.careers.map(car => (
                  <Chip
                    key={car}
                    label={car}
                    selected={collegeData.careerInterests.includes(car)}
                    onClick={() => toggleItem('careerInterests', car, setCollegeData)}
                    color="rose"
                  />
                ))}
              </div>
              {collegeData.careerInterests.length === 0 && (
                <p className="text-xs text-amber-500 mt-2">⚠ Select your target jobs for tailored placement roadmap.</p>
              )}
            </div>

            <button type="submit" className="w-full py-3.5 bg-gradient-to-r from-rose-500 to-indigo-600 text-white font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all hover:shadow-rose-500/25 hover:shadow-xl">
              <Sparkles className="w-5 h-5" />
              Generate AI Career & Placement Roadmap
            </button>
          </form>
        )}
      </div>
    </div>
  );
}