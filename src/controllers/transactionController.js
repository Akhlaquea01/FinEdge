import { AppError } from '../middleware/errorHandler.js';
import { TransactionService } from '../services/transactionService.js';
import { autoCategorize } from '../utils/analytics.js';
import { transactionEvents, EVENTS } from '../utils/eventEmitter.js';

export const handleCreateTxn = async (req, res, next) => {
    try {
        const { amount, category, description, type, date = new Date().toISOString() } = req.body;
        
        // Auto-assign userId from authenticated user token, fallback to body
        const userId = req.user?.id || req.body.userId;

        if (!userId) {
            throw new AppError('User ID is required to create a transaction', 400);
        }

        // Auto-categorize if category is missing or set to 'auto'
        const finalCategory = (!category || category === 'auto')
            ? autoCategorize(description)
            : category;

        const newTxn = await TransactionService.createTransaction({
            amount: Number(amount),
            category: finalCategory,
            description: description || '',
            type,
            userId: Number(userId),
            date
        });

        // Broadcast real-time event
        transactionEvents.emit(EVENTS.TRANSACTION_CREATED, newTxn);

        return res.status(201).json({
            success: true,
            message: 'Transaction created successfully',
            data: newTxn
        });
    } catch (error) {
        next(error);
    }
};

export const handleGetTxns = async (req, res, next) => {
    try {
        // Retrieve transactions based on role/user
        let txns;
        if (req.user?.role === 'admin') {
            txns = await TransactionService.getAllTransactions();
        } else if (req.user?.id) {
            txns = await TransactionService.getTransactionsByUserId(req.user.id);
        } else {
            txns = await TransactionService.getAllTransactions();
        }

        const { category, type, startDate, endDate, date, minAmount, maxAmount } = req.query;

        // 1. Filter by category (case-insensitive)
        if (category) {
            txns = txns.filter(t => t.category?.toLowerCase() === category.toLowerCase());
        }

        // 2. Filter by type (income / expense)
        if (type) {
            txns = txns.filter(t => t.type?.toLowerCase() === type.toLowerCase());
        }

        // 3. Filter by exact date prefix (e.g. YYYY-MM-DD)
        if (date) {
            txns = txns.filter(t => t.date && t.date.startsWith(date));
        }

        // 4. Filter by date range (startDate & endDate)
        if (startDate) {
            const start = new Date(startDate).getTime();
            txns = txns.filter(t => new Date(t.date).getTime() >= start);
        }

        if (endDate) {
            const end = new Date(endDate).getTime();
            txns = txns.filter(t => new Date(t.date).getTime() <= end);
        }

        // 5. Filter by amount range
        if (minAmount !== undefined) {
            txns = txns.filter(t => Number(t.amount) >= Number(minAmount));
        }

        if (maxAmount !== undefined) {
            txns = txns.filter(t => Number(t.amount) <= Number(maxAmount));
        }

        return res.status(200).json({
            success: true,
            count: txns.length,
            data: txns
        });
    } catch (error) {
        next(error);
    }
};

export const handleGetTxnById = async (req, res, next) => {
    try {
        const txn = await TransactionService.getTransactionById(req.params.id);
        if (!txn) {
            throw new AppError('Transaction not found', 404);
        }

        // Ownership check: user can only view their own transaction unless admin
        if (req.user && req.user.role !== 'admin' && txn.userId !== Number(req.user.id)) {
            throw new AppError('You do not have permission to access this transaction', 403);
        }

        return res.status(200).json({
            success: true,
            data: txn
        });
    } catch (error) {
        next(error);
    }
};

export const handleUpdateTxn = async (req, res, next) => {
    try {
        const existingTxn = await TransactionService.getTransactionById(req.params.id);
        if (!existingTxn) {
            throw new AppError('Transaction not found', 404);
        }

        // Ownership check: user can only update their own transaction unless admin
        if (req.user && req.user.role !== 'admin' && existingTxn.userId !== Number(req.user.id)) {
            throw new AppError('You do not have permission to modify this transaction', 403);
        }

        const txn = await TransactionService.updateTransaction(req.params.id, req.body);

        // Broadcast real-time event
        transactionEvents.emit(EVENTS.TRANSACTION_UPDATED, txn);

        return res.status(200).json({
            success: true,
            message: 'Transaction updated successfully',
            data: txn
        });
    } catch (error) {
        next(error);
    }
};

export const handleDeleteTxn = async (req, res, next) => {
    try {
        const existingTxn = await TransactionService.getTransactionById(req.params.id);
        if (!existingTxn) {
            throw new AppError('Transaction not found', 404);
        }

        // Ownership check: user can only delete their own transaction unless admin
        if (req.user && req.user.role !== 'admin' && existingTxn.userId !== Number(req.user.id)) {
            throw new AppError('You do not have permission to delete this transaction', 403);
        }

        await TransactionService.deleteTransaction(req.params.id);

        // Broadcast real-time event
        transactionEvents.emit(EVENTS.TRANSACTION_DELETED, { id: Number(req.params.id), userId: existingTxn.userId });

        return res.status(200).json({
            success: true,
            message: 'Transaction deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};