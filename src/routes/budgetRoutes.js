import express from 'express';
import { getBudget, setBudget } from '../controllers/budgetController.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateUser);

router.get('/', getBudget);
router.post('/', setBudget);
router.patch('/', setBudget); // Allow patch to also just set the budget

export default router;
