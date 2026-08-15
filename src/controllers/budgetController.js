import { BudgetService } from '../services/budgetService.js';
import { AppError } from '../middleware/errorHandler.js';

export const getBudget = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const budget = await BudgetService.getBudgetByUserId(userId);
        
        if (!budget) {
            return res.status(200).json({
                success: true,
                message: 'No budget set for this user',
                data: null
            });
        }
        
        res.status(200).json({
            success: true,
            data: budget
        });
    } catch (error) {
        next(error);
    }
};

export const setBudget = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { monthlyGoal, savingsTarget } = req.body;
        
        if (monthlyGoal === undefined || savingsTarget === undefined) {
            throw new AppError('monthlyGoal and savingsTarget are required', 400);
        }
        
        const budget = await BudgetService.setBudget(userId, monthlyGoal, savingsTarget);
        
        res.status(200).json({
            success: true,
            message: 'Budget saved successfully',
            data: budget
        });
    } catch (error) {
        next(error);
    }
};
