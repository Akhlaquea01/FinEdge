import { readData, writeData } from '../utils/fileHelper.js';
import { AppError } from '../middleware/errorHandler.js';

const TXNS_FILE = '../data/transactions.json';

class TransactionModel {
    constructor({ id, amount, category, description, type, userId, date }) {
        this.id = id;
        this.amount = amount;
        this.category = category;
        this.description = description;
        this.type = type;
        this.userId = userId;
        this.date = date;
    }

    // Read all transactions
    static async findAll() {
        return await readData(TXNS_FILE);
    }

    // Find transaction by ID
    static async findById(id) {
        const txns = await readData(TXNS_FILE);
        return txns.find(t => t.id === Number(id));
    }

    // Find transactions by User ID
    static async findByUserId(userId) {
        const txns = await readData(TXNS_FILE);
        return txns.filter(t => t.userId === Number(userId));
    }

    // Create and persist a new transaction
    static async create(txnData) {
        const txns = await readData(TXNS_FILE);

        const newTxn = new TransactionModel({
            id: txns.length > 0 ? txns[txns.length - 1].id + 1 : 1,
            ...txnData
        });

        txns.push(newTxn);
        await writeData(TXNS_FILE, txns);
        return newTxn;
    }

    // Update and persist a transaction
    static async update(id, txnData) {
        const txns = await readData(TXNS_FILE);
        const index = txns.findIndex(t => t.id === Number(id));
        if (index === -1) {
            throw new AppError('Transaction not found', 404);
        }
        txns[index] = { ...txns[index], ...txnData, id: Number(id) };
        await writeData(TXNS_FILE, txns);
        return txns[index];
    }

    // Delete and persist a transaction
    static async delete(id) {
        const txns = await readData(TXNS_FILE);
        const index = txns.findIndex(t => t.id === Number(id));
        if (index === -1) {
            throw new AppError('Transaction not found', 404);
        }
        txns.splice(index, 1);
        await writeData(TXNS_FILE, txns);
        return true;
    }
}

export default TransactionModel;