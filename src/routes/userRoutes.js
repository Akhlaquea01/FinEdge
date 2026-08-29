import express from 'express';
import { handleCreateUser, handleGetUsers, handleGetUserById, logIn } from '../controllers/userController.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/', authLimiter, handleCreateUser);
router.get('/', handleGetUsers);
router.get('/:id', handleGetUserById);
router.post('/login', authLimiter, logIn);

export default router;
