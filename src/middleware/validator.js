import { AppError } from './errorHandler.js';

export function validateTransaction(req, res, next) {
    const { type, amount } = req.body;

    if (!type || amount === undefined || amount === null) {
        return next(new AppError('type and amount are required', 400));
    }

    if (!['income', 'expense'].includes(type)) {
        return next(new AppError('type must be either income or expense', 400));
    }

    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
        return next(new AppError('amount must be a valid number greater than 0', 400));
    }

    next();
}

export function validateTransactionUpdate(req, res, next) {
    const { type, amount } = req.body;

    if (type !== undefined && !['income', 'expense'].includes(type)) {
        return next(new AppError('type must be either income or expense', 400));
    }

    if (amount !== undefined) {
        const numericAmount = Number(amount);
        if (isNaN(numericAmount) || numericAmount <= 0) {
            return next(new AppError('amount must be a valid number greater than 0', 400));
        }
    }

    next();
}

export default validateTransaction;