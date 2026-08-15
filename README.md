# FinEdge

A clean, fast API for personal finance and expense tracking. Built with Node.js, Express, and a focus on simplicity.

## What it does

FinEdge helps you log your income and expenses, but it tries to be smart about it:

*   **Auto-Categorization:** If you just write "Uber ride" or "Netflix", it automatically figures out the right category.
*   **AI Financial Advisor:** It connects to a local Ollama instance (like `qwen` or `llama3`) to look at your spending habits and give you personalized saving tips and a 50/30/20 budget breakdown. If Ollama isn't running, it falls back to basic statistical advice.
*   **Real-time Updates:** Uses Server-Sent Events (SSE) so any connected dashboards update instantly when a new transaction is logged.
*   **Solid Foundation:** JWT authentication, rate limiting (to prevent abuse), and structured logging (`pino`) are all baked in.

## Getting Started

1.  **Clone & Install:**
    ```bash
    npm install
    ```

2.  **Environment Variables:**
    Copy `.sample.env` to `.env` and adjust the values (like your JWT secret and Ollama URL).

    ```bash
    cp .sample.env .env
    ```

3.  **Run it:**
    ```bash
    npm start
    ```
    The server will start on `http://localhost:3000` (or whatever port you set).

## API Highlights

*   **Auth:** `POST /api/v1/user/login` (Returns a JWT)
*   **Transactions:** `GET / POST / PATCH / DELETE /api/v1/transaction` (Supports filtering by date, category, amount, etc.)
*   **Analytics:** 
    *   `GET /api/v1/analytics/summary` (Income vs Expense breakdown)
    *   `GET /api/v1/analytics/ai-tips` (Get advice from Ollama based on your spending)
    *   `GET /api/v1/analytics/stream` (Listen for live transaction updates)

*Note: All `/api/v1/transaction` and `/api/v1/analytics` routes require a `Bearer` token in the `Authorization` header.*
