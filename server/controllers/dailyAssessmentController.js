import { DailyQuiz, DailyResult } from '../config/db.js';
import { generateDailyQuiz, evaluateQuizAnswers } from '../services/geminiService.js';

// @desc    Generate a new daily quiz
// @route   POST /api/daily-assessment/generate
// @access  Private
export const generateQuiz = async (req, res) => {
  try {
    const { topic, difficulty = 'Intermediate', educationType = 'college', stream = '', department = '' } = req.body;
    const userId = req.user._id;

    if (!topic) {
      return res.status(400).json({ message: 'Topic is required' });
    }

    // Call Gemini API to generate quiz — now stream-aware
    const quizData = await generateDailyQuiz(topic, difficulty, educationType, stream, department);

    if (!quizData || !quizData.questions || quizData.questions.length === 0) {
      return res.status(500).json({ message: 'Failed to generate quiz questions' });
    }

    // Save quiz to DB
    const dailyQuiz = await DailyQuiz.create({
      userId,
      topic,
      difficulty,
      questions: quizData.questions
    });

    // Strip answers before sending to client
    const safeQuestions = quizData.questions.map(q => ({
      question: q.question,
      options: q.options
    }));

    res.status(201).json({
      quizId: dailyQuiz._id,
      topic,
      difficulty,
      questions: safeQuestions
    });
  } catch (error) {
    console.error('generateQuiz Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Submit quiz answers and evaluate
// @route   POST /api/daily-assessment/submit
// @access  Private
export const submitQuiz = async (req, res) => {
  try {
    const { quizId, answers } = req.body;
    const userId = req.user._id;

    if (!quizId || !answers || !Array.isArray(answers)) {
      return res.status(400).json({ message: 'Quiz ID and answers array are required' });
    }

    const quiz = await DailyQuiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    const existingResult = await DailyResult.findOne({ userId, quizId });
    if (existingResult) {
      return res.status(400).json({ message: 'Quiz already submitted', result: existingResult });
    }

    const evaluation = await evaluateQuizAnswers(quiz.topic, quiz.questions, answers, req.user.educationType || 'college');

    const result = await DailyResult.create({
      userId,
      quizId,
      topic: quiz.topic,
      score: evaluation.score,
      totalQuestions: evaluation.totalQuestions,
      answers,
      feedback: {
        detailed: evaluation.feedback,
        suggestions: evaluation.improvementSuggestions
      }
    });

    res.status(201).json(result);
  } catch (error) {
    console.error('submitQuiz Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user progress & past results
// @route   GET /api/daily-assessment/progress
// @access  Private
export const getProgress = async (req, res) => {
  try {
    const userId = req.user._id;
    
    let results = await DailyResult.find({ userId }).sort({ createdAt: -1 });
    
    if (results && typeof results.sort === 'function' && !results.exec) {
      results = results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (results && results.exec) {
      results = await results.exec();
    }

    if (!Array.isArray(results)) results = [];

    let currentStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let lastActiveDate = new Date();
    lastActiveDate.setHours(0, 0, 0, 0);

    const topicStats = {};
    let totalScore = 0;
    let totalQuestionsAll = 0;

    results.forEach(r => {
      const resultDate = new Date(r.createdAt);
      resultDate.setHours(0, 0, 0, 0);

      const diffTime = Math.abs(lastActiveDate - resultDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      
      if (diffDays === 0) {
        if (currentStreak === 0 && resultDate.getTime() === today.getTime()) {
           currentStreak = 1;
        }
      } else if (diffDays === 1) {
        currentStreak++;
        lastActiveDate = resultDate;
      }

      if (!topicStats[r.topic]) {
        topicStats[r.topic] = { totalQuestions: 0, score: 0, attempts: 0 };
      }
      topicStats[r.topic].totalQuestions += r.totalQuestions;
      topicStats[r.topic].score += r.score;
      topicStats[r.topic].attempts += 1;

      totalScore += r.score;
      totalQuestionsAll += r.totalQuestions;
    });

    const weakSubjects = Object.keys(topicStats).map(topic => {
      const stat = topicStats[topic];
      const accuracy = Math.round((stat.score / stat.totalQuestions) * 100);
      return { topic, accuracy, attempts: stat.attempts };
    }).sort((a, b) => a.accuracy - b.accuracy);

    res.json({
      results,
      stats: {
        totalTestsTaken: results.length,
        averageAccuracy: totalQuestionsAll > 0 ? Math.round((totalScore / totalQuestionsAll) * 100) : 0,
        currentStreak,
        weakSubjects: weakSubjects.slice(0, 3)
      }
    });
  } catch (error) {
    console.error('getProgress Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};