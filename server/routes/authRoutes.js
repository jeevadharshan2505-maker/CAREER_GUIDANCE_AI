import express from 'express';
import { registerUser, loginUser, getMe, upgradeUserPlan, updateWhatsAppPreferences } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);
router.post('/upgrade', protect, upgradeUserPlan);
router.put('/preferences', protect, updateWhatsAppPreferences);

export default router;
