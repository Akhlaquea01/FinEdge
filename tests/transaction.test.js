import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { TransactionService } from '../src/services/transactionService.js';
import jwt from 'jsonwebtoken';

// Mock the entire TransactionService
vi.mock('../src/services/transactionService.js', () => ({
    TransactionService: {
        getAllTransactions: vi.fn(),
        getTransactionsByUserId: vi.fn(),
        getTransactionById: vi.fn(),
        createTransaction: vi.fn(),
        updateTransaction: vi.fn(),
        deleteTransaction: vi.fn()
    }
}));

const SECRET_KEY = process.env.JWT_SECRET || 'finedge_default_jwt_secret';
const generateTestToken = (payload) => jwt.sign(payload, SECRET_KEY, { expiresIn: '1h' });

describe('Transaction API Routes', () => {
    let token;
    
    beforeEach(() => {
        vi.clearAllMocks();
        token = generateTestToken({ id: 1, email: 'test@example.com', role: 'user' });
    });

    describe('GET /api/v1/transaction', () => {
        it('should return 401 if no token is provided', async () => {
            const response = await request(app).get('/api/v1/transaction');
            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });

        it('should return 200 and a list of transactions for authenticated user', async () => {
            const mockTxns = [
                { id: 1, amount: 100, category: 'Food', type: 'expense', userId: 1 },
                { id: 2, amount: 200, category: 'Transport', type: 'expense', userId: 1 }
            ];
            TransactionService.getTransactionsByUserId.mockResolvedValue(mockTxns);

            const response = await request(app)
                .get('/api/v1/transaction')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.count).toBe(2);
            expect(response.body.data).toEqual(mockTxns);
            expect(TransactionService.getTransactionsByUserId).toHaveBeenCalledWith(1);
        });
    });

    describe('POST /api/v1/transaction', () => {
        it('should create a transaction and return 201', async () => {
            const newTxn = { id: 3, amount: 50, category: 'Food & Dining', type: 'expense', userId: 1 };
            TransactionService.createTransaction.mockResolvedValue(newTxn);

            const response = await request(app)
                .post('/api/v1/transaction')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    amount: 50,
                    description: 'Pizza',
                    type: 'expense'
                });

            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data.id).toBe(3);
            
            // Should auto-categorize to Food & Dining because of 'Pizza' description
            expect(TransactionService.createTransaction).toHaveBeenCalledWith(expect.objectContaining({
                amount: 50,
                description: 'Pizza',
                category: 'Food & Dining',
                type: 'expense',
                userId: 1
            }));
        });
    });
});
