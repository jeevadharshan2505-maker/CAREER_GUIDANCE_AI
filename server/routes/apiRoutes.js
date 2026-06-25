import express from 'express';
import { submitAssessment, getAssessmentHistory, getDynamicColleges } from '../controllers/assessmentController.js';
import { sendChatMessage, getChatHistory, clearChatHistory } from '../controllers/chatbotController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Assessment Routes
router.post('/assessment/submit', protect, submitAssessment);
router.get('/assessment/history', protect, getAssessmentHistory);
router.post('/assessment/colleges', protect, getDynamicColleges);

// Chatbot Routes
router.post('/chat', protect, sendChatMessage);
router.get('/chat/history', protect, getChatHistory);
router.delete('/chat/clear', protect, clearChatHistory);

export default router;
