import express from 'express';
import { searchCourseCutoffs, COURSE_CUTOFFS } from '../data/courseCutoffDatabase.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// GET /api/cutoff/search — cutoff-based course eligibility search
router.get('/search', protect, (req, res) => {
  try {
    const { cutoff, state, type, city, course, search, admissionBasis, page = 1, limit = 10 } = req.query;
    console.log('[Backend] /api/cutoff/search query:', req.query);

    const result = searchCourseCutoffs({
      cutoff: parseFloat(cutoff) || 0,
      state: state || '',
      type: type || '',
      city: city || '',
      course: course || '',
      search: search || '',
      admissionBasis: admissionBasis || '',
      page: parseInt(page, 10) || 1,
      limit: parseInt(limit, 10) || 10,
    });

    console.log(`[Backend] Cutoff search: ${result.totalCourses} eligible courses across ${result.totalColleges} colleges.`);
    res.json(result);
  } catch (err) {
    console.error('Cutoff search error:', err);
    res.status(500).json({ message: 'Error in cutoff-based search', error: err.message });
  }
});

// GET /api/cutoff/meta — distinct values for filter dropdowns
router.get('/meta', protect, (req, res) => {
  try {
    const allStates = [...new Set(COURSE_CUTOFFS.map(c => c.state))].sort();
    const allCities = [...new Set(COURSE_CUTOFFS.map(c => c.city))].sort();
    const allTypes = [...new Set(COURSE_CUTOFFS.map(c => c.type))].sort();
    const allAdmissionBases = [...new Set(COURSE_CUTOFFS.map(c => c.admissionBasis))].sort();
    const allCourseNames = [...new Set(COURSE_CUTOFFS.flatMap(c => c.courses.map(co => co.name)))].sort();
    res.json({
      totalCollegesInDB: COURSE_CUTOFFS.length,
      states: allStates,
      cities: allCities,
      types: allTypes,
      admissionBases: allAdmissionBases,
      courseNames: allCourseNames,
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching cutoff metadata' });
  }
});

// POST /api/cutoff/ai-explain — Gemini AI explanation for a course recommendation
router.post('/ai-explain', protect, async (req, res) => {
  try {
    const { collegeName, courseName, branch, studentCutoff, courseCutoff, chance, admissionBasis } = req.body;
    const GEMINI_KEY = process.env.GEMINI_API_KEY;

    if (!GEMINI_KEY) {
      return res.json({
        explanation: `**Why ${courseName} at ${collegeName}?**\n\nBased on your cutoff of ${studentCutoff}, you are ${chance === 'Safe' ? 'well above' : chance === 'High' ? 'at' : 'borderline for'} the previous year's cutoff of ${courseCutoff}.\n\n**Career Opportunities:** ${getCourseCareerInfo(branch)}\n\n*Note: AI explanation requires GEMINI_API_KEY to be configured.*`
      });
    }

    const prompt = `You are a helpful Indian college admissions expert. A student has a cutoff score of ${studentCutoff} (${admissionBasis} scale). They are considering ${courseName} (${branch}) at ${collegeName}. The previous year cutoff for this course was ${courseCutoff}. Their admission chance is categorized as "${chance}".

Please provide a concise explanation (3-4 sentences) covering:
1. Why this course is ${chance === 'Safe' ? 'a very safe choice' : chance === 'High' ? 'a good match' : 'worth trying (borderline)'} for the student
2. One or two career paths this course opens up in India
3. ${chance === 'Moderate' ? 'A specific tip to improve their chances (e.g. management quota, participating in later counseling rounds)' : 'What makes this college/course valuable'}

Keep it encouraging, practical, and specific to Indian engineering education context. Use bullet points.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 300, temperature: 0.7 }
        })
      }
    );
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Could not generate explanation. Please try again.';
    res.json({ explanation: text });
  } catch (err) {
    console.error('AI explain error:', err);
    res.status(500).json({ explanation: 'AI explanation temporarily unavailable.' });
  }
});

function getCourseCareerInfo(branch) {
  const careers = {
    CSE: 'Software Engineer, Full Stack Developer, Data Scientist, Product Manager',
    ECE: 'VLSI Design Engineer, Embedded Systems, Telecom Engineer, IoT Developer',
    IT: 'Software Developer, Network Engineer, Cybersecurity Analyst, Cloud Architect',
    Mech: 'Design Engineer, Automotive Engineer, Manufacturing Manager, R&D Engineer',
    Civil: 'Structural Engineer, Urban Planner, Construction Manager, Surveyor',
    EEE: 'Power Systems Engineer, Control Systems, Electrical Design, Energy Auditor',
    AIML: 'Machine Learning Engineer, AI Researcher, NLP Engineer, Computer Vision',
    DS: 'Data Analyst, Business Intelligence, Statistician, ML Engineer',
    MBBS: 'Doctor, Surgeon, Medical Researcher, Hospital Management',
    BDS: 'Dentist, Oral Surgeon, Orthodontist, Dental Researcher',
    Biotech: 'Bioinformatics Scientist, Pharmaceutical Research, Genetic Engineer',
  };
  return careers[branch] || 'Diverse career opportunities in engineering and technology sectors';
}


// POST /api/cutoff/import — bulk import course cutoffs
router.post('/import', protect, async (req, res) => {
  try {
    const rows = req.body;
    if (!Array.isArray(rows)) {
      return res.status(400).json({ message: 'Payload must be an array of objects.' });
    }
    
    // Import using the dynamically imported function
    const { importCourseCutoffs } = await import('../data/courseCutoffDatabase.js');
    const importedCount = importCourseCutoffs(rows);
    
    res.json({ success: true, message: `Successfully imported/updated ${importedCount} courses.`, importedCount });
  } catch (err) {
    console.error('Import cutoffs error:', err);
    res.status(500).json({ message: 'Error importing cutoffs', error: err.message });
  }
});

export default router;
