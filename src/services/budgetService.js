import { readData, writeData } from '../utils/fileHelper.js';
import { AppError } from '../middleware/errorHandler.js';

const BUDGETS_FILE = 'data/budgets.json';

// Ensure file exists
const initBudgets = async () => {
    try {
        await readData(BUDGETS_FILE);
    } catch {
        await writeData(BUDGETS_FILE, []);
    }
};

initBudgets();

export class BudgetService {
    static async getBudgetByUserId(userId) {
        const budgets = await readData(BUDGETS_FILE);
        return budgets.find(b => b.userId === userId) || null;
    }

    static async setBudget(userId, monthlyGoal, savingsTarget) {
        const budgets = await readData(BUDGETS_FILE);
        const index = budgets.findIndex(b => b.userId === userId);
        
        const newBudget = {
            userId,
            monthlyGoal: Number(monthlyGoal),
            savingsTarget: Number(savingsTarget),
            updatedAt: new Date().toISOString()
        };

        if (index >= 0) {
            budgets[index] = newBudget;
        } else {
            budgets.push(newBudget);
        }

        await writeData(BUDGETS_FILE, budgets);
        return newBudget;
    }
}
