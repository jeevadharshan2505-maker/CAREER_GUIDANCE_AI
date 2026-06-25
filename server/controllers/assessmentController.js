import { Assessment } from '../config/db.js';
import { generateAssessmentReport, generateDynamicCollegesList } from '../services/geminiService.js';

// @desc    Submit student assessment & get AI guidance
// @route   POST /api/assessment/submit
// @access  Private
export const submitAssessment = async (req, res) => {
  const { educationType, academicInfo, subjectInterests, skills, careerInterests, stream, department } = req.body;
  const userId = req.user._id;

  if (!educationType) {
    return res.status(400).json({ message: 'Education type is required (school/college)' });
  }

  try {
    // Construct profile object for Gemini
    const studentProfile = {
      name: req.user.name,
      age: req.user.age,
      state: req.user.state,
      district: req.user.district,
      educationType,
      academicInfo,
      subjectInterests,
      skills,
      careerInterests,
      stream,
      department
    };

    console.log(`Generating AI guidance for user ${req.user.name} (${educationType})...`);
    
    // Call Gemini Service
    const aiResponse = await generateAssessmentReport(studentProfile);

    // Save to Database
    const assessment = await Assessment.create({
      userId,
      educationType,
      academicInfo,
      subjectInterests,
      skills,
      careerInterests,
      stream,
      department,
      aiResponse
    });

    res.status(201).json(assessment);
  } catch (err) {
    console.error('Assessment submission error:', err);
    res.status(500).json({ message: 'Server error generating assessment report' });
  }
};

// @desc    Get assessment history
// @route   GET /api/assessment/history
// @access  Private
export const getAssessmentHistory = async (req, res) => {
  try {
    const assessments = await Assessment.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(assessments);
  } catch (err) {
    console.error('Fetch assessment history error:', err);
    res.status(500).json({ message: 'Server error fetching assessment history' });
  }
};


// @desc    Get dynamically generated colleges based on filters
// @route   POST /api/assessment/colleges
// @access  Private
export const getDynamicColleges = async (req, res) => {
  const { state, stream, course } = req.body;

  if (!state || !stream) {
    return res.status(400).json({ message: 'State and stream are required.' });
  }

  try {
    console.log(`Generating dynamic colleges for State: ${state}, Stream: ${stream}, Course: ${course}`);
    const result = await generateDynamicCollegesList(state, stream, course);
    res.status(200).json(result);
  } catch (err) {
    console.error('Dynamic colleges generation error:', err);
    res.status(500).json({ message: 'Server error generating dynamic colleges' });
  }
};
