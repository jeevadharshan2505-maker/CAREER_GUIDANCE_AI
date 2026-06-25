import express from 'express';
// Using import since the project is type: module
import { Router } from 'express';
import { generateQuiz, submitQuiz, getProgress } from '../controllers/dailyAssessmentController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/generate', protect, generateQuiz);
router.post('/submit', protect, submitQuiz);
router.get('/progress', protect, getProgress);

export default router;