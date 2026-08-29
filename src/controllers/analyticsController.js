import { TransactionService } from '../services/transactionService.js';
import { calculateIncomeExpenseSummary, autoCategorize } from '../utils/analytics.js';
import { generateSavingTipsWithOllama } from '../utils/aiHelper.js';
import { transactionEvents, EVENTS } from '../utils/eventEmitter.js';

/**
 * Get comprehensive Income vs Expense summary and category breakdowns
 */
export const getSummary = async (req, res, next) => {
    try {
        let transactions;
        if (req.user?.role === 'admin') {
            transactions = await TransactionService.getAllTransactions();
        } else {
            transactions = await TransactionService.getTransactionsByUserId(req.user.id);
        }

        const { category, startDate, endDate, date } = req.query;

        if (category) {
            transactions = transactions.filter(t => t.category?.toLowerCase() === category.toLowerCase());
        }

        if (date) {
            transactions = transactions.filter(t => t.date && t.date.startsWith(date));
        }

        if (startDate) {
            const start = new Date(startDate).getTime();
            transactions = transactions.filter(t => new Date(t.date).getTime() >= start);
        }

        if (endDate) {
            const end = new Date(endDate).getTime();
            transactions = transactions.filter(t => new Date(t.date).getTime() <= end);
        }

        const summary = calculateIncomeExpenseSummary(transactions);

        return res.status(200).json({
            success: true,
            data: summary
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Generate AI-powered saving tips and budget recommendations via Local Ollama
 */
export const getAiTips = async (req, res, next) => {
    try {
        let transactions;
        if (req.user?.role === 'admin') {
            transactions = await TransactionService.getAllTransactions();
        } else {
            transactions = await TransactionService.getTransactionsByUserId(req.user.id);
        }

        const summary = calculateIncomeExpenseSummary(transactions);
        const aiResponse = await generateSavingTipsWithOllama(summary);

        return res.status(200).json({
            success: true,
            data: aiResponse
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Auto-categorize a transaction description using keyword dictionary
 */
export const categorizeExpense = async (req, res, next) => {
    try {
        const { description } = req.body;
        const suggestedCategory = autoCategorize(description);

        return res.status(200).json({
            success: true,
            description: description || '',
            suggestedCategory
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Server-Sent Events (SSE) endpoint for real-time transaction updates
 */
export const streamUpdates = (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    // Initial connection acknowledgement
    res.write(`data: ${JSON.stringify({ event: 'connected', message: 'Real-time transaction stream active' })}\n\n`);

    const userId = req.user.id;
    const role = req.user.role;

    // Handler for new/updated transactions
    const onTransactionEvent = (type) => (data) => {
        // Filter events for this user unless admin
        if (role === 'admin' || data.userId === Number(userId)) {
            res.write(`data: ${JSON.stringify({ event: type, data })}\n\n`);
        }
    };

    const handleCreated = onTransactionEvent(EVENTS.TRANSACTION_CREATED);
    const handleUpdated = onTransactionEvent(EVENTS.TRANSACTION_UPDATED);
    const handleDelete = onTransactionEvent(EVENTS.TRANSACTION_DELETED);

    transactionEvents.on(EVENTS.TRANSACTION_CREATED, handleCreated);
    transactionEvents.on(EVENTS.TRANSACTION_UPDATED, handleUpdated);
    transactionEvents.on(EVENTS.TRANSACTION_DELETED, handleDelete);

    // Clean up listeners on client disconnect
    req.on('close', () => {
        transactionEvents.off(EVENTS.TRANSACTION_CREATED, handleCreated);
        transactionEvents.off(EVENTS.TRANSACTION_UPDATED, handleUpdated);
        transactionEvents.off(EVENTS.TRANSACTION_DELETED, handleDelete);
        res.end();
    });
};
