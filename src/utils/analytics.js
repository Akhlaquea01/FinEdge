/**
 * Keyword dictionary for automatic transaction categorization
 */
const CATEGORY_KEYWORDS = {
    'Food & Dining': [
        'food', 'restaurant', 'cafe', 'coffee', 'starbucks', 'swiggy', 'zomato', 'mcdonalds',
        'kfc', 'dominos', 'pizza', 'burger', 'dinner', 'lunch', 'breakfast', 'snack', 'groceries',
        'supermarket', 'instamart', 'blinkit', 'zepto', 'bakery', 'tea', 'chai'
    ],
    'Transportation': [
        'uber', 'ola', 'rapido', 'taxi', 'cab', 'metro', 'bus', 'train', 'flight', 'airline',
        'petrol', 'diesel', 'fuel', 'gas station', 'toll', 'parking', 'auto', 'railway', 'irctc'
    ],
    'Bills & Utilities': [
        'electricity', 'water bill', 'gas bill', 'wifi', 'broadband', 'internet', 'mobile recharge',
        'airtel', 'jio', 'vi', 'dth', 'maintenance', 'rent', 'piped gas', 'utility'
    ],
    'Entertainment': [
        'netflix', 'spotify', 'amazon prime', 'prime video', 'disney', 'hotstar', 'cinema',
        'movie', 'bookmyshow', 'theatre', 'gaming', 'steam', 'playstation', 'youtube premium'
    ],
    'Shopping': [
        'amazon', 'flipkart', 'myntra', 'zara', 'h&m', 'clothes', 'shoes', 'electronics',
        'mall', 'retail', 'ajio', 'meesho', 'shopping', 'store'
    ],
    'Healthcare': [
        'pharmacy', 'medicine', 'apollo', 'doctor', 'hospital', 'clinic', 'medical', 'dental',
        'lab test', 'health', '1mg', 'pharmeasy'
    ],
    'Education': [
        'course', 'udemy', 'coursera', 'books', 'college', 'tuition', 'school', 'exam fee',
        'library', 'training'
    ],
    'Investments': [
        'stock', 'mutual fund', 'crypto', 'bitcoin', 'groww', 'zerodha', 'upstox', 'fixed deposit',
        'sip', 'gold', 'share'
    ],
    'Income': [
        'salary', 'dividend', 'interest', 'bonus', 'freelance', 'client payout', 'refund',
        'cashback', 'stipend', 'royalty'
    ]
};

/**
 * Automatically determine category based on description keyword matching
 * @param {string} description - The transaction description
 * @returns {string} Suggested category
 */
export function autoCategorize(description = '') {
    if (!description || typeof description !== 'string') {
        return 'Miscellaneous';
    }

    const lowerDesc = description.toLowerCase();

    for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
        for (const keyword of keywords) {
            // Check if keyword is in the description
            const regex = new RegExp(`\\b${keyword}\\b`, 'i');
            if (regex.test(lowerDesc) || lowerDesc.includes(keyword)) {
                return category;
            }
        }
    }

    return 'Miscellaneous';
}

/**
 * Calculate comprehensive income, expense, and savings summary from transactions
 * @param {Array} transactions - Array of transaction objects
 * @returns {Object} Summary breakdown
 */
export function calculateIncomeExpenseSummary(transactions = []) {
    let totalIncome = 0;
    let totalExpense = 0;

    const categoryBreakdown = {};
    const monthlySummary = {};

    for (const txn of transactions) {
        const amount = Number(txn.amount) || 0;
        const type = (txn.type || '').toLowerCase();
        const category = txn.category || 'Uncategorized';

        // Parse date for monthly aggregation
        const dateObj = new Date(txn.date || Date.now());
        const monthKey = !isNaN(dateObj.getTime())
            ? `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}`
            : 'Unknown';

        if (!monthlySummary[monthKey]) {
            monthlySummary[monthKey] = { income: 0, expense: 0, netSavings: 0 };
        }

        if (type === 'income') {
            totalIncome += amount;
            monthlySummary[monthKey].income += amount;
        } else if (type === 'expense') {
            totalExpense += amount;
            monthlySummary[monthKey].expense += amount;

            // Category breakdown for expenses
            if (!categoryBreakdown[category]) {
                categoryBreakdown[category] = { amount: 0, count: 0, percentage: 0 };
            }
            categoryBreakdown[category].amount += amount;
            categoryBreakdown[category].count += 1;
        }

        monthlySummary[monthKey].netSavings = monthlySummary[monthKey].income - monthlySummary[monthKey].expense;
    }

    // Calculate percentage for each expense category
    if (totalExpense > 0) {
        for (const cat in categoryBreakdown) {
            categoryBreakdown[cat].percentage = Number(
                ((categoryBreakdown[cat].amount / totalExpense) * 100).toFixed(2)
            );
            categoryBreakdown[cat].amount = Number(categoryBreakdown[cat].amount.toFixed(2));
        }
    }

    // Sort top expense categories
    const topCategories = Object.entries(categoryBreakdown)
        .map(([category, data]) => ({ category, ...data }))
        .sort((a, b) => b.amount - a.amount);

    const netSavings = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? Number(((netSavings / totalIncome) * 100).toFixed(2)) : 0;

    return {
        totalIncome: Number(totalIncome.toFixed(2)),
        totalExpense: Number(totalExpense.toFixed(2)),
        netSavings: Number(netSavings.toFixed(2)),
        savingsRate: `${savingsRate}%`,
        transactionCount: transactions.length,
        categoryBreakdown,
        topCategories,
        monthlySummary
    };
}

export default {
    autoCategorize,
    calculateIncomeExpenseSummary
};
