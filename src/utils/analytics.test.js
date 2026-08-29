import { describe, it, expect } from 'vitest';
import { autoCategorize, calculateIncomeExpenseSummary } from './analytics.js';

describe('Analytics Utility Tests', () => {
    describe('autoCategorize', () => {
        it('should correctly categorize "Uber"', () => {
            expect(autoCategorize('uber ride to work')).toBe('Transportation');
        });

        it('should correctly categorize "Netflix"', () => {
            expect(autoCategorize('netflix monthly subscription')).toBe('Entertainment');
        });

        it('should correctly categorize "Swiggy"', () => {
            expect(autoCategorize('lunch via swiggy')).toBe('Food & Dining');
        });

        it('should return "Miscellaneous" for unknown descriptions', () => {
            expect(autoCategorize('some random expense')).toBe('Miscellaneous');
        });

        it('should return "Miscellaneous" for empty or invalid descriptions', () => {
            expect(autoCategorize('')).toBe('Miscellaneous');
            expect(autoCategorize(null)).toBe('Miscellaneous');
        });
    });

    describe('calculateIncomeExpenseSummary', () => {
        const sampleTransactions = [
            { amount: 5000, type: 'income', category: 'Income', date: '2026-08-01' },
            { amount: 1000, type: 'expense', category: 'Food & Dining', date: '2026-08-05' },
            { amount: 500, type: 'expense', category: 'Transportation', date: '2026-08-10' },
            { amount: 200, type: 'expense', category: 'Food & Dining', date: '2026-08-15' }
        ];

        it('should calculate correct totals', () => {
            const summary = calculateIncomeExpenseSummary(sampleTransactions);
            
            expect(summary.totalIncome).toBe(5000);
            expect(summary.totalExpense).toBe(1700);
            expect(summary.netSavings).toBe(3300);
            // Savings rate: (3300 / 5000) * 100 = 66%
            expect(summary.savingsRate).toBe('66%');
            expect(summary.transactionCount).toBe(4);
        });

        it('should calculate correct category breakdown', () => {
            const summary = calculateIncomeExpenseSummary(sampleTransactions);
            
            const foodCategory = summary.categoryBreakdown['Food & Dining'];
            expect(foodCategory.amount).toBe(1200); // 1000 + 200
            expect(foodCategory.count).toBe(2);
            // Percentage: (1200 / 1700) * 100 = 70.59%
            expect(foodCategory.percentage).toBe(70.59);
            
            const transportCategory = summary.categoryBreakdown['Transportation'];
            expect(transportCategory.amount).toBe(500);
        });
        
        it('should sort top categories by amount', () => {
            const summary = calculateIncomeExpenseSummary(sampleTransactions);
            expect(summary.topCategories[0].category).toBe('Food & Dining');
            expect(summary.topCategories[1].category).toBe('Transportation');
        });
    });
});
