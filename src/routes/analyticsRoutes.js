import express from 'express';
import {
    getSummary,
    getAiTips,
    categorizeExpense,
    streamUpdates
} from '../controllers/analyticsController.js';
import { authenticateUser } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import { cacheMiddleware } from '../middleware/cacheMiddleware.js';

const router = express.Router();

// All analytics routes require authentication
router.use(authenticateUser);

// Cache summary for 60 seconds
router.get('/summary', cacheMiddleware(60), getSummary);
router.get('/ai-tips', aiLimiter, getAiTips);
router.post('/categorize', categorizeExpense);
router.get('/stream', streamUpdates);

export default router;
