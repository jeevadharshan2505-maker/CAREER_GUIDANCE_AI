import React, { useState, useEffect } from 'react';
import { useDailyAssessment } from '../contexts/DailyAssessmentContext.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useAssessment } from '../contexts/AssessmentContext.jsx';
import {
  Play, Trophy, AlertTriangle, CheckCircle2, XCircle,
  ArrowRight, BookOpen, Clock, Loader, Sparkles,
  FlaskConical, Calculator, Globe, Atom, Pen, Brain,
  Database, Code, BarChart2, Cpu, Layers, TrendingUp, Briefcase, FileText, PieChart
} from 'lucide-react';

// Subject metadata: icon, color, subtitle
const SUBJECT_META = {
  // School - Biology
  'Biology': { icon: Brain, color: 'emerald', sub: 'Cells, Organisms, Evolution' },
  'Genetics': { icon: Atom, color: 'purple', sub: 'DNA, Inheritance, Traits' },
  'Human Anatomy': { icon: Brain, color: 'rose', sub: 'Organs, Systems, Physiology' },
  'Biotechnology': { icon: FlaskConical, color: 'teal', sub: 'Bio-engineering, Applications' },
  'Ecology': { icon: Globe, color: 'green', sub: 'Environment, Ecosystems' },
  
  // School - Commerce
  'Accounting': { icon: Calculator, color: 'blue', sub: 'Ledgers, Balance Sheets' },
  'Economics': { icon: TrendingUp, color: 'amber', sub: 'Micro, Macro, Markets' },
  'Business Studies': { icon: Briefcase, color: 'indigo', sub: 'Management, Org Structure' },
  'Finance': { icon: BarChart2, color: 'green', sub: 'Money, Investments' },
  'Marketing': { icon: Globe, color: 'rose', sub: 'Branding, Sales, Consumers' },

  // School - Arts
  'History': { icon: BookOpen, color: 'amber', sub: 'Past Events, Civilizations' },
  'Geography': { icon: Globe, color: 'emerald', sub: 'Maps, Climate, Terrain' },
  'Literature': { icon: Pen, color: 'purple', sub: 'Books, Poetry, Analysis' },
  'Psychology': { icon: Brain, color: 'rose', sub: 'Mind, Behavior, Cognition' },
  'Sociology': { icon: Layers, color: 'blue', sub: 'Society, Culture, Relationships' },

  // School - Mathematics
  'Algebra': { icon: Calculator, color: 'indigo', sub: 'Equations, Variables' },
  'Geometry': { icon: Layers, color: 'teal', sub: 'Shapes, Angles, Spaces' },
  'Trigonometry': { icon: BarChart2, color: 'purple', sub: 'Triangles, Functions' },
  'Calculus': { icon: TrendingUp, color: 'rose', sub: 'Derivatives, Integrals' },
  'Statistics': { icon: PieChart, color: 'amber', sub: 'Data, Probability, Variance' },

  // College - Engineering
  'Programming': { icon: Code, color: 'indigo', sub: 'Python, Java, C++' },
  'Data Structures': { icon: Layers, color: 'violet', sub: 'Arrays, Trees, Graphs' },
  'Database Management Systems': { icon: Database, color: 'cyan', sub: 'SQL, NoSQL, Normalization' },
  'Web Development': { icon: Globe, color: 'teal', sub: 'React, Node, HTML/CSS' },
  'Artificial Intelligence': { icon: Cpu, color: 'pink', sub: 'Machine Learning, NLP' },
  'Cloud Computing': { icon: Cpu, color: 'blue', sub: 'AWS, Azure, Deployment' },

  // College - Commerce
  'Financial Accounting': { icon: Calculator, color: 'blue', sub: 'Corporate Accounts, Audits' },
  'Corporate Finance': { icon: TrendingUp, color: 'green', sub: 'Capital, Valuation' },
  'Taxation': { icon: FileText, color: 'amber', sub: 'Direct, Indirect, GST' },
  'Business Analytics': { icon: BarChart2, color: 'purple', sub: 'Data, Strategy, KPIs' },
  'Investment Management': { icon: Briefcase, color: 'teal', sub: 'Portfolios, Risk' },

  // College - Arts
  'Communication Skills': { icon: Pen, color: 'indigo', sub: 'Verbal, Written, Interpersonal' },
  'Journalism': { icon: BookOpen, color: 'rose', sub: 'Media, Reporting, Ethics' },
  'Public Administration': { icon: Briefcase, color: 'blue', sub: 'Policy, Governance' },
  'Research Methods': { icon: FlaskConical, color: 'amber', sub: 'Qualitative, Quantitative' },

  // College - Biology/Life Sciences
  'Microbiology': { icon: Atom, color: 'teal', sub: 'Bacteria, Viruses, Fungi' },
  'Human Physiology': { icon: Brain, color: 'rose', sub: 'Organ Systems, Functions' },
  'Molecular Biology': { icon: FlaskConical, color: 'indigo', sub: 'Proteins, RNA, Cell Functions' }
};

const COLOR_CLASSES = {
  blue:    { bg: 'bg-blue-500/10',    text: 'text-blue-500',    border: 'border-blue-500',    badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' },
  purple:  { bg: 'bg-purple-500/10',  text: 'text-purple-500',  border: 'border-purple-500',  badge: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300' },
  green:   { bg: 'bg-green-500/10',   text: 'text-green-500',   border: 'border-green-500',   badge: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300' },
  emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-500', border: 'border-emerald-500', badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' },
  rose:    { bg: 'bg-rose-500/10',    text: 'text-rose-500',    border: 'border-rose-500',    badge: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300' },
  amber:   { bg: 'bg-amber-500/10',   text: 'text-amber-500',   border: 'border-amber-500',   badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' },
  orange:  { bg: 'bg-orange-500/10',  text: 'text-orange-500',  border: 'border-orange-500',  badge: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300' },
  indigo:  { bg: 'bg-indigo-500/10',  text: 'text-indigo-500',  border: 'border-indigo-500',  badge: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300' },
  violet:  { bg: 'bg-violet-500/10',  text: 'text-violet-500',  border: 'border-violet-500',  badge: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300' },
  cyan:    { bg: 'bg-cyan-500/10',    text: 'text-cyan-500',    border: 'border-cyan-500',    badge: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300' },
  teal:    { bg: 'bg-teal-500/10',    text: 'text-teal-500',    border: 'border-teal-500',    badge: 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300' },
  pink:    { bg: 'bg-pink-500/10',    text: 'text-pink-500',    border: 'border-pink-500',    badge: 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300' },
  yellow:  { bg: 'bg-yellow-500/10',  text: 'text-yellow-600',  border: 'border-yellow-500',  badge: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300' },
  slate:   { bg: 'bg-slate-500/10',   text: 'text-slate-500',   border: 'border-slate-500',   badge: 'bg-slate-100 text-slate-700 dark:bg-slate-900/40 dark:text-slate-300' },
};

// Mappings for School streams to their subjects
const SCHOOL_STREAM_TOPICS = {
  'Biology': ['Biology', 'Genetics', 'Human Anatomy', 'Biotechnology', 'Ecology'],
  'Commerce': ['Accounting', 'Economics', 'Business Studies', 'Finance', 'Marketing'],
  'Arts': ['History', 'Geography', 'Literature', 'Psychology', 'Sociology'],
  'Mathematics': ['Algebra', 'Geometry', 'Trigonometry', 'Calculus', 'Statistics']
};

// Mappings for College departments to their subjects
const COLLEGE_DEPT_TOPICS = {
  'Engineering': ['Programming', 'Data Structures', 'Database Management Systems', 'Web Development', 'Artificial Intelligence', 'Cloud Computing'],
  'Commerce': ['Financial Accounting', 'Corporate Finance', 'Taxation', 'Business Analytics', 'Investment Management'],
  'Arts': ['Communication Skills', 'Journalism', 'Psychology', 'Public Administration', 'Research Methods'],
  'Biology': ['Genetics', 'Microbiology', 'Biotechnology', 'Human Physiology', 'Molecular Biology']
};

export default function DailyAssessmentTab() {
  const { user } = useAuth();
  const { currentAssessment } = useAssessment();
  const { loading, error, progressData, fetchProgress, generateQuiz, submitQuiz } = useDailyAssessment();

  const [view, setView] = useState('dashboard'); // 'dashboard', 'topic_select', 'quiz_active', 'results'
  const [selectedTopic, setSelectedTopic] = useState('');
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  const [quizResult, setQuizResult] = useState(null);
  const [generatingFor, setGeneratingFor] = useState(null); // track which subject is loading

  useEffect(() => {
    fetchProgress();
  }, []);

  // Determine which subjects to show based on the user's assessment profile stream/department
  let topics = [];
  let userStreamName = "Engineering"; // Fallback

  if (user?.educationType === 'school' || currentAssessment?.educationType === 'school') {
    const rawStream = currentAssessment?.stream || currentAssessment?.academicInfo?.stream || 'Science (PCM - Engineering)';
    if (rawStream.includes('PCB') || rawStream.includes('Medicine')) userStreamName = 'Biology';
    else if (rawStream.includes('Commerce')) userStreamName = 'Commerce';
    else if (rawStream.includes('Arts')) userStreamName = 'Arts';
    else userStreamName = 'Mathematics'; // default for engineering/science
    
    topics = SCHOOL_STREAM_TOPICS[userStreamName] || SCHOOL_STREAM_TOPICS['Mathematics'];
  } else {
    const rawDept = currentAssessment?.department || currentAssessment?.academicInfo?.department || 'Engineering / Computer Science (CSE/IT)';
    if (rawDept.includes('Commerce') || rawDept.includes('Management')) userStreamName = 'Commerce';
    else if (rawDept.includes('Arts') || rawDept.includes('Law')) userStreamName = 'Arts';
    else if (rawDept.includes('Medicine') || rawDept.includes('Biology') || rawDept.includes('Biotech')) userStreamName = 'Biology';
    else userStreamName = 'Engineering'; // default for engineering/it
    
    topics = COLLEGE_DEPT_TOPICS[userStreamName] || COLLEGE_DEPT_TOPICS['Engineering'];
  }

  const handleStartQuiz = async (topic) => {
    setGeneratingFor(topic);
    setSelectedTopic(topic);
    const rawStream = currentAssessment?.stream || currentAssessment?.academicInfo?.stream || '';
    const rawDept = currentAssessment?.department || currentAssessment?.academicInfo?.department || '';
    const eduType = currentAssessment?.educationType || user?.educationType || 'college';
    const quiz = await generateQuiz(topic, 'Intermediate', rawStream, rawDept, eduType);
    setGeneratingFor(null);
    if (quiz) {
      setCurrentQuiz(quiz);
      setUserAnswers(new Array(quiz.questions.length).fill(null));
      setCurrentQuestionIndex(0);
      setView('quiz_active');
    }
  };

  const handleAnswerSelect = (answer) => {
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestionIndex] = answer;
    setUserAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < currentQuiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleSubmitQuiz = async () => {
    const result = await submitQuiz(currentQuiz.quizId, userAnswers);
    if (result) {
      setQuizResult(result);
      setView('results');
    }
  };

  // ────────────────────────────────────────────────────────────
  // DASHBOARD
  // ────────────────────────────────────────────────────────────
  if (view === 'dashboard') {
    return (
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex justify-between items-center bg-gradient-to-r from-indigo-600 to-violet-600 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-3xl font-extrabold mb-2">Daily Learning Challenge</h2>
            <p className="text-indigo-100 max-w-md mb-6">Test your knowledge, build your streak, and improve your career readiness score daily.</p>
            <button
              onClick={() => setView('topic_select')}
              className="bg-white text-indigo-600 px-6 py-3 rounded-xl font-bold hover:bg-indigo-50 transition-colors flex items-center gap-2 shadow-md"
            >
              <Play className="w-5 h-5 fill-current" />
              Start Today's Test
            </button>
          </div>
          <div className="absolute top-[-50%] right-[-10%] w-64 h-64 rounded-full bg-white/10 blur-3xl"></div>
          <div className="absolute bottom-[-50%] right-[10%] w-48 h-48 rounded-full bg-white/10 blur-2xl"></div>
        </div>

        {loading && !progressData && (
          <div className="flex justify-center p-12"><Loader className="w-8 h-8 animate-spin text-indigo-500" /></div>
        )}

        {progressData && (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-slate-800 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
                <Trophy className="w-7 h-7" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-500">Current Streak</p>
                <h3 className="text-2xl font-extrabold">{progressData.stats?.currentStreak || 0} Days</h3>
              </div>
            </div>

            <div className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-slate-800 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-500">Avg Accuracy</p>
                <h3 className="text-2xl font-extrabold">{progressData.stats?.averageAccuracy || 0}%</h3>
              </div>
            </div>

            <div className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-slate-800 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <BookOpen className="w-7 h-7" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-500">Tests Taken</p>
                <h3 className="text-2xl font-extrabold">{progressData.stats?.totalTestsTaken || 0}</h3>
              </div>
            </div>
          </div>
        )}

        {progressData?.stats?.weakSubjects?.length > 0 && (
          <div className="glass-card p-8 rounded-3xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" /> Focus Areas
            </h3>
            <div className="space-y-4">
              {progressData.stats.weakSubjects.map((subject, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div>
                    <h4 className="font-bold">{subject.topic}</h4>
                    <p className="text-xs text-slate-500">Accuracy: {subject.accuracy}% across {subject.attempts} tests</p>
                  </div>
                  <button
                    onClick={() => handleStartQuiz(subject.topic)}
                    disabled={generatingFor === subject.topic}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition-colors disabled:opacity-60 flex items-center gap-1"
                  >
                    {generatingFor === subject.topic ? <Loader className="w-3 h-3 animate-spin" /> : null}
                    Practice Now
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ────────────────────────────────────────────────────────────
  // TOPIC SELECTION
  // ────────────────────────────────────────────────────────────
  if (view === 'topic_select') {
    return (
      <div className="glass-card p-8 rounded-3xl border border-slate-200 dark:border-slate-800 max-w-4xl mx-auto animate-in fade-in zoom-in-95 duration-300">
        <div className="flex justify-between items-center mb-2">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              Select a Subject <span className="text-sm bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-semibold">{userStreamName}</span>
            </h2>
          </div>
          <button onClick={() => setView('dashboard')} className="text-sm text-slate-500 hover:text-slate-800 dark:hover:text-white">Cancel</button>
        </div>
        <p className="text-sm text-slate-500 mb-8">Questions are generated strictly for the subject you pick — tailored to your stream.</p>

        {!currentAssessment && (
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-4 rounded-xl mb-6 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-amber-800 dark:text-amber-200">
              You haven't completed a Career Assessment yet. We are showing default {userStreamName} subjects. For the best personalized experience, please complete your Career Assessment from the dashboard!
            </p>
          </div>
        )}

        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {topics.map(topic => {
            const meta = SUBJECT_META[topic] || { icon: BookOpen, color: 'indigo', sub: '' };
            const colors = COLOR_CLASSES[meta.color] || COLOR_CLASSES.indigo;
            const Icon = meta.icon;
            const isGenerating = generatingFor === topic;

            return (
              <button
                key={topic}
                onClick={() => !generatingFor && handleStartQuiz(topic)}
                disabled={!!generatingFor}
                className={`p-5 text-left border-2 rounded-2xl bg-white dark:bg-slate-900 transition-all group relative overflow-hidden
                  ${isGenerating
                    ? `${colors.border} shadow-lg scale-[1.02]`
                    : `border-slate-200 dark:border-slate-700 hover:${colors.border} hover:shadow-lg`
                  }
                  ${generatingFor && !isGenerating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                `}
              >
                <div className={`absolute top-0 left-0 right-0 h-0.5 ${isGenerating ? `${colors.bg} h-1` : 'bg-transparent group-hover:' + colors.bg} transition-all`}></div>

                <div className={`w-10 h-10 rounded-xl ${colors.bg} flex items-center justify-center mb-3`}>
                  {isGenerating
                    ? <Loader className={`w-5 h-5 animate-spin ${colors.text}`} />
                    : <Icon className={`w-5 h-5 ${colors.text}`} />
                  }
                </div>

                <h3 className={`font-bold text-slate-800 dark:text-white mb-1 ${!generatingFor ? `group-hover:${colors.text}` : ''} transition-colors`}>
                  {topic}
                </h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">{meta.sub}</p>

                {isGenerating && (
                  <div className="mt-3">
                    <p className={`text-xs font-semibold ${colors.text}`}>Generating questions...</p>
                    <div className="mt-1.5 h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${colors.bg} animate-pulse`} style={{width: '60%'}}></div>
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ────────────────────────────────────────────────────────────
  // QUIZ ACTIVE
  // ────────────────────────────────────────────────────────────
  if (view === 'quiz_active' && currentQuiz) {
    const question = currentQuiz.questions[currentQuestionIndex];
    const isLastQuestion = currentQuestionIndex === currentQuiz.questions.length - 1;
    const allAnswered = userAnswers.every(a => a !== null);
    const meta = SUBJECT_META[selectedTopic] || { icon: BookOpen, color: 'indigo', sub: '' };
    const colors = COLOR_CLASSES[meta.color] || COLOR_CLASSES.indigo;
    const Icon = meta.icon;

    return (
      <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-right-8 duration-300">
        <div className="mb-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${colors.bg} flex items-center justify-center`}>
              <Icon className={`w-5 h-5 ${colors.text}`} />
            </div>
            <div>
              <h2 className="text-xl font-bold">{selectedTopic} Quiz</h2>
              <p className="text-slate-500 text-xs">{meta.sub} &bull; {userStreamName}</p>
            </div>
          </div>
          <div className={`px-4 py-1.5 rounded-full text-sm font-bold border ${colors.badge}`}>
            {userAnswers.filter(a => a !== null).length} / {currentQuiz.questions.length} Answered
          </div>
        </div>

        <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full mb-8 overflow-hidden">
          <div
            className={`h-full transition-all duration-500 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500`}
            style={{ width: `${((currentQuestionIndex + 1) / currentQuiz.questions.length) * 100}%` }}
          />
        </div>

        <div className="glass-card p-8 rounded-3xl border border-slate-200 dark:border-slate-800 mb-6 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${colors.badge}`}>
              Question {currentQuestionIndex + 1} of {currentQuiz.questions.length}
            </span>
            <span className="text-xs text-slate-400">{selectedTopic}</span>
          </div>
          <h3 className="text-xl font-medium mb-8 leading-relaxed">{question.question}</h3>

          <div className="space-y-3">
            {question.options.map((option, idx) => {
              const isSelected = userAnswers[currentQuestionIndex] === option;
              return (
                <button
                  key={idx}
                  onClick={() => handleAnswerSelect(option)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                    isSelected
                      ? `${colors.border} bg-indigo-50/50 dark:bg-indigo-900/20`
                      : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${
                      isSelected ? colors.border : 'border-slate-300 dark:border-slate-600'
                    }`}>
                      {isSelected && <div className={`w-2.5 h-2.5 rounded-full bg-indigo-500`} />}
                    </div>
                    <span className="text-sm">{option}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-between items-center">
          <button
            onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
            disabled={currentQuestionIndex === 0}
            className="px-6 py-3 font-semibold text-slate-500 disabled:opacity-30 hover:text-slate-800 dark:hover:text-white"
          >
            Previous
          </button>

          {isLastQuestion ? (
            <button
              onClick={handleSubmitQuiz}
              disabled={!allAnswered || loading}
              className="px-8 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? <Loader className="w-5 h-5 animate-spin" /> : 'Submit Quiz'}
            </button>
          ) : (
            <button
              onClick={handleNextQuestion}
              disabled={!userAnswers[currentQuestionIndex]}
              className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // ────────────────────────────────────────────────────────────
  // RESULTS
  // ────────────────────────────────────────────────────────────
  if (view === 'results' && quizResult) {
    const meta = SUBJECT_META[selectedTopic] || { icon: BookOpen, color: 'indigo', sub: '' };
    const colors = COLOR_CLASSES[meta.color] || COLOR_CLASSES.indigo;
    const percentage = Math.round((quizResult.score / quizResult.totalQuestions) * 100);
    const isExcellent = quizResult.score === quizResult.totalQuestions;
    const isPassing = percentage >= 60;

    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
        <div className="glass-card p-10 rounded-3xl border border-slate-200 dark:border-slate-800 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-violet-500/5 pointer-events-none"></div>
          <div className="inline-flex items-center justify-center w-28 h-28 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-white mb-6 shadow-xl relative">
            <div className="text-center">
              <span className="text-3xl font-black block">{quizResult.score}/{quizResult.totalQuestions}</span>
              <span className="text-xs font-semibold opacity-80">{percentage}%</span>
            </div>
          </div>
          <h2 className="text-3xl font-bold mb-2">
            {isExcellent ? '🎉 Perfect Score!' : isPassing ? '✅ Quiz Completed!' : '📚 Keep Practicing!'}
          </h2>
          <div className={`inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-4 ${colors.badge}`}>
            {selectedTopic}
          </div>
          <p className="text-slate-500 mb-8 max-w-lg mx-auto">
            {isExcellent
              ? `Outstanding! You've mastered today's ${selectedTopic} challenge.`
              : isPassing
              ? `Good work! Review the AI feedback below to improve your ${selectedTopic} score.`
              : `Don't give up! Each question you get wrong is a learning opportunity in ${selectedTopic}.`}
          </p>
          <button
            onClick={() => setView('dashboard')}
            className="px-8 py-3 bg-slate-800 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl shadow-md hover:opacity-90 transition-opacity"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Sparkles className="text-indigo-500 w-5 h-5" /> Question-by-Question Breakdown
          </h3>
          {quizResult.feedback?.detailed?.map((item, idx) => (
            <div key={idx} className={`p-6 rounded-2xl border-2 ${
              item.isCorrect
                ? 'bg-emerald-50/30 border-emerald-500/20 dark:bg-emerald-900/10 dark:border-emerald-500/10'
                : 'bg-rose-50/30 border-rose-500/20 dark:bg-rose-900/10 dark:border-rose-500/10'
            }`}>
              <div className="flex gap-4 items-start">
                <div className="mt-1 flex-shrink-0">
                  {item.isCorrect
                    ? <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                    : <XCircle className="w-6 h-6 text-rose-500" />}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-lg mb-3">{item.question}</h4>
                  <div className="flex flex-col sm:flex-row gap-4 mb-4 text-sm">
                    <div className="bg-white dark:bg-slate-900 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800">
                      <span className="text-slate-500 block text-[10px] uppercase font-bold mb-1">Your Answer</span>
                      <span className={item.isCorrect ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-rose-600 dark:text-rose-400 font-semibold'}>
                        {item.userAnswer}
                      </span>
                    </div>
                    {!item.isCorrect && (
                      <div className="bg-white dark:bg-slate-900 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800">
                        <span className="text-slate-500 block text-[10px] uppercase font-bold mb-1">Correct Answer</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{item.correctAnswer}</span>
                      </div>
                    )}
                  </div>
                  <div className="bg-white/50 dark:bg-slate-900/50 p-4 rounded-xl text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 mr-2">AI Explanation:</span>
                    {item.explanation}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {quizResult.feedback?.suggestions?.length > 0 && (
          <div className="glass-card p-8 rounded-3xl border border-indigo-200 dark:border-indigo-900/50 bg-indigo-50/30 dark:bg-indigo-950/20">
            <h3 className="text-lg font-bold mb-4 text-indigo-800 dark:text-indigo-300">
              📌 Personalized Study Suggestions for {selectedTopic}
            </h3>
            <ul className="space-y-2">
              {quizResult.feedback.suggestions.map((s, idx) => (
                <li key={idx} className="flex gap-3 text-indigo-900 dark:text-indigo-200 text-sm">
                  <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  return null;
}