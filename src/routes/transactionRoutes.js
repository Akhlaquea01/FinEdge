import express from 'express';
import {
    handleCreateTxn,
    handleGetTxns,
    handleGetTxnById,
    handleUpdateTxn,
    handleDeleteTxn
} from '../controllers/transactionController.js';
import { validateTransaction, validateTransactionUpdate } from '../middleware/validator.js';
import authenticateUser from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateUser);
router.post('/', validateTransaction, handleCreateTxn);
router.get('/', handleGetTxns);
router.get('/:id', handleGetTxnById);
router.patch('/:id', validateTransactionUpdate, handleUpdateTxn);
router.delete('/:id', handleDeleteTxn);

export default router;
