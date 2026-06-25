import cron from 'node-cron';
import { Notification, Assessment, User } from '../config/db.js';

// Helper to create a notification safely
async function createNotif(userId, title, message, category, icon = null, link = null) {
  try {
    await Notification.create({ userId, title, message, category, icon, link });
  } catch (err) {
    console.error('Failed to create notification for user', userId, err.message);
  }
}

// Resolve the .sort() chain that can return a promise or array
async function resolveQuery(result) {
  if (!result) return [];
  if (Array.isArray(result)) return result;
  if (typeof result.sort === 'function') {
    const sorted = result.sort({ createdAt: -1 });
    return Array.isArray(sorted) ? sorted : await sorted;
  }
  return [];
}

// Stream-specific college update messages
const COLLEGE_UPDATES = {
  Engineering: [
    { title: '🤖 AI/ML courses updated', message: 'Top IITs and NITs have updated their AI/ML specialization seats for the next admission cycle.' },
    { title: '💻 B.Tech CSE seats released', message: 'Several top engineering colleges have released new B.Tech CSE intake capacities.' },
    { title: '🏗️ New Civil Engineering colleges listed', message: 'Updated list of top Civil Engineering colleges across India is now available.' },
  ],
  Medicine: [
    { title: '🏥 MBBS seats updated', message: 'New AIIMS and medical college MBBS seat allocation has been released. Check availability now.' },
    { title: '🧬 Biotechnology colleges added', message: 'New Biotechnology and Biomedical Engineering colleges have been added to our database.' },
    { title: '💊 Pharmacy courses updated', message: 'Top pharmacy colleges have updated their B.Pharm and M.Pharm program details.' },
  ],
  Commerce: [
    { title: '📊 B.Com colleges updated', message: 'Top B.Com and MBA colleges have refreshed their admission information and fee structures.' },
    { title: '📈 CA Foundation colleges listed', message: 'Colleges offering CA Foundation integration programs have been updated.' },
    { title: '🏦 Finance & Banking courses added', message: 'New Finance and Banking specialization programs are now listed across top universities.' },
  ],
  Arts: [
    { title: '🎨 Fine Arts colleges listed', message: 'New Fine Arts and Design colleges have been added to the database.' },
    { title: '📰 Mass Communication programs updated', message: 'Top journalism and mass communication colleges have updated their course details.' },
    { title: '⚖️ Law college rankings updated', message: 'NIRF law college rankings have been updated. Explore top law schools now.' },
  ],
};

// Detect stream from assessment
function getUserStream(assessment) {
  if (!assessment) return null;
  const s = (assessment.stream || assessment.academicInfo?.stream || '').toLowerCase();
  const d = (assessment.department || assessment.academicInfo?.department || '').toLowerCase();
  const combined = s + ' ' + d;
  if (combined.includes('pcb') || combined.includes('medic') || combined.includes('bio')) return 'Medicine';
  if (combined.includes('commerce') || combined.includes('bcom') || combined.includes('mba')) return 'Commerce';
  if (combined.includes('arts') || combined.includes('humanit') || combined.includes('law')) return 'Arts';
  return 'Engineering';
}

// Generate daily personalized notifications for all users
async function generateDailyCollegeUpdates() {
  console.log('📬 [Cron] Generating daily college update notifications...');
  try {
    const usersResult = User.find ? User.find({}) : null;
    if (!usersResult) return;

    // Fallback DB: User.find is not a thing — we read all assessments instead
    const assessments = await resolveQuery(Assessment.find ? Assessment.find({}) : { sort: () => [] });

    // Group latest assessment per user
    const latestByUser = {};
    assessments.forEach(a => {
      if (!latestByUser[a.userId] || new Date(a.createdAt) > new Date(latestByUser[a.userId].createdAt)) {
        latestByUser[a.userId] = a;
      }
    });

    let count = 0;
    for (const [userId, assessment] of Object.entries(latestByUser)) {
      const stream = getUserStream(assessment);
      const updates = stream ? COLLEGE_UPDATES[stream] : COLLEGE_UPDATES.Engineering;
      const update = updates[Math.floor(Math.random() * updates.length)];

      const stateNote = assessment.state ? ` in ${assessment.state}` : '';
      await createNotif(
        userId,
        update.title,
        update.message.replace('across India', stateNote ? `in ${assessment.state}` : 'across India'),
        'College',
        '🎓',
        '/colleges'
      );
      count++;
    }
    console.log(`📬 [Cron] Created ${count} college update notifications.`);
  } catch (err) {
    console.error('Cron error (college updates):', err.message);
  }
}

// Generate daily quiz reminder
async function generateDailyQuizReminders() {
  console.log('📝 [Cron] Generating daily quiz reminders...');
  try {
    const assessments = await resolveQuery(Assessment.find ? Assessment.find({}) : { sort: () => [] });

    const userIds = [...new Set(assessments.map(a => a.userId))];
    let count = 0;

    for (const userId of userIds) {
      await createNotif(
        userId,
        "⏰ Your Daily Quiz is Ready!",
        "Don't miss today's skill assessment quiz. Take it now to track your progress and improve your career readiness score.",
        'Quiz',
        '📝',
        '/dashboard'
      );
      count++;
    }
    console.log(`📝 [Cron] Created ${count} quiz reminders.`);
  } catch (err) {
    console.error('Cron error (quiz reminders):', err.message);
  }
}

// Generate admission deadline alerts
async function generateAdmissionAlerts() {
  console.log('🚨 [Cron] Generating admission alerts...');
  const alerts = [
    { title: "📅 JEE Advanced registration open", message: "JEE Advanced 2025 registrations are now open. Eligible JEE Main qualifiers should apply before the deadline.", link: '/colleges' },
    { title: "🏥 NEET UG counselling update", message: "NEET UG 2025 counselling schedule has been updated. Check state-wise seat allotment details.", link: '/colleges' },
    { title: "📊 CAT 2025 registration open", message: "CAT 2025 registration window is open. Apply now for admission to top IIMs and business schools.", link: '/colleges' },
    { title: "🎓 CUET admission window open", message: "Common University Entrance Test (CUET) application process is live. Apply for central university programs.", link: '/colleges' },
  ];

  try {
    const assessments = await resolveQuery(Assessment.find ? Assessment.find({}) : { sort: () => [] });
    const latestByUser = {};
    assessments.forEach(a => {
      if (!latestByUser[a.userId]) latestByUser[a.userId] = a;
    });

    let count = 0;
    for (const [userId, assessment] of Object.entries(latestByUser)) {
      const stream = getUserStream(assessment);
      let relevantAlerts = alerts;
      if (stream === 'Medicine') relevantAlerts = alerts.filter(a => a.title.includes('NEET') || a.title.includes('CUET'));
      if (stream === 'Engineering') relevantAlerts = alerts.filter(a => a.title.includes('JEE') || a.title.includes('CUET'));
      if (stream === 'Commerce') relevantAlerts = alerts.filter(a => a.title.includes('CAT') || a.title.includes('CUET'));

      const alert = relevantAlerts[Math.floor(Math.random() * relevantAlerts.length)] || alerts[0];
      await createNotif(userId, alert.title, alert.message, 'Admission', '🚨', alert.link);
      count++;
    }
    console.log(`🚨 [Cron] Created ${count} admission alerts.`);
  } catch (err) {
    console.error('Cron error (admission alerts):', err.message);
  }
}

// Generate career guidance tips
async function generateCareerGuidanceTips() {
  const tips = [
    { title: "💡 Career Tip: Build Your Portfolio", message: "Start building a project portfolio this week. Employers and colleges value practical work over textbook knowledge." },
    { title: "🤝 Career Tip: LinkedIn Profile", message: "Set up a LinkedIn profile and connect with alumni from your target colleges. Networking opens doors early." },
    { title: "📚 Career Tip: Read Industry News", message: "Spend 10 minutes daily reading news related to your target industry. Stay ahead of the curve." },
    { title: "🎯 Career Tip: Set Weekly Goals", message: "Break your career goals into weekly milestones. Use your roadmap on the dashboard to track progress." },
  ];

  try {
    const assessments = await resolveQuery(Assessment.find ? Assessment.find({}) : { sort: () => [] });
    const userIds = [...new Set(assessments.map(a => a.userId))];

    for (const userId of userIds) {
      const tip = tips[Math.floor(Math.random() * tips.length)];
      await createNotif(userId, tip.title, tip.message, 'Career', '💡', '/dashboard');
    }
    console.log(`💡 [Cron] Career tips sent to ${userIds.length} users.`);
  } catch (err) {
    console.error('Cron error (career tips):', err.message);
  }
}

// ---- Seed initial notifications for new users on first assessment ----
export async function seedNotificationsForUser(userId, assessment) {
  const stream = getUserStream(assessment);
  const stateInfo = assessment.state ? ` in ${assessment.state}` : '';

  const seeds = [
    {
      title: `🎉 Welcome to Career Compass AI!`,
      message: `Your personalized career dashboard is ready. Explore college recommendations, take daily quizzes, and follow your 6-month roadmap to success.`,
      category: 'System', icon: '🎉', link: '/dashboard'
    },
    {
      title: `🎓 Colleges matched for you${stateInfo}`,
      message: `We've found ${stream === 'Medicine' ? 'medical' : stream === 'Commerce' ? 'commerce' : 'engineering'} colleges tailored to your stream and location. Check the Colleges tab.`,
      category: 'College', icon: '🎓', link: '/colleges'
    },
    {
      title: `📝 Your first Daily Quiz awaits!`,
      message: `Start tracking your knowledge with a personalized daily quiz. It only takes 5 minutes and helps us improve your roadmap.`,
      category: 'Quiz', icon: '📝', link: '/dashboard'
    },
  ];

  for (const s of seeds) {
    await createNotif(userId, s.title, s.message, s.category, s.icon, s.link);
  }
}

// ---- Initialize all cron jobs ----
export function initNotificationCron() {
  console.log('⏰ Initializing notification cron jobs...');

  // Daily quiz reminder at 8:00 AM
  cron.schedule('0 8 * * *', generateDailyQuizReminders, { timezone: 'Asia/Kolkata' });

  // College updates at 10:00 AM
  cron.schedule('0 10 * * *', generateDailyCollegeUpdates, { timezone: 'Asia/Kolkata' });

  // Admission alerts every Monday at 9:00 AM
  cron.schedule('0 9 * * 1', generateAdmissionAlerts, { timezone: 'Asia/Kolkata' });

  // Career tips on Wednesday and Friday at 11:00 AM
  cron.schedule('0 11 * * 3,5', generateCareerGuidanceTips, { timezone: 'Asia/Kolkata' });

  console.log('✅ Cron jobs registered: Quiz (8AM), College (10AM), Admission (Mon 9AM), Career (Wed/Fri 11AM)');
}
