import express from 'express';
import { getTodayReminders } from '../controllers/reminder.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/today', getTodayReminders);

export default router;
