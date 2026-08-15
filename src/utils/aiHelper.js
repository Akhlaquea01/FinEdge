const BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const MODEL = process.env.OLLAMA_CHAT_MODEL || 'qwen2.5:3b-instruct';

/**
 * Generate saving tips & budget suggestions using Local Ollama
 */
export async function generateSavingTipsWithOllama(summary) {
    const prompt = `You are a financial advisor. Based on this user spending summary:
- Income: $${summary.totalIncome}
- Expenses: $${summary.totalExpense}
- Savings: $${summary.netSavings} (${summary.savingsRate})
- Top Expenses: ${JSON.stringify(summary.topCategories || [])}

Provide:
1. 3 practical money-saving tips.
2. 50/30/20 budget recommendation.
3. Quick summary of financial health.
Keep it concise and clear.`;

    try {
        const response = await fetch(`${BASE_URL}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: MODEL,
                prompt,
                stream: false
            })
        });

        if (!response.ok) {
            throw new Error(`Ollama error: ${response.statusText}`);
        }

        const data = await response.json();
        return {
            source: 'ollama',
            model: MODEL,
            advice: data.response
        };
    } catch (error) {
        // Simple fallback when Ollama is offline
        return {
            source: 'fallback',
            message: `Ollama unavailable (${error.message}). Showing basic tips.`,
            tips: [
                'Follow the 50/30/20 rule: 50% Needs, 30% Wants, 20% Savings.',
                'Cut down on your highest expense category.',
                'Review and cancel unused monthly subscriptions.'
            ]
        };
    }
}

export default { generateSavingTipsWithOllama };
