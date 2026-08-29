import TransactionModel from '../models/transactionModel.js';

export class TransactionService {

    static async createTransaction(txnData) {
        return await TransactionModel.create(txnData);
    }

    static async getAllTransactions() {
        return await TransactionModel.findAll();
    }

    static async getTransactionsByUserId(userId) {
        return await TransactionModel.findByUserId(userId);
    }

    static async getTransactionById(id) {
        return await TransactionModel.findById(id);
    }

    static async updateTransaction(id, txnData) {
        return await TransactionModel.update(id, txnData);
    }

    static async deleteTransaction(id) {
        return await TransactionModel.delete(id);
    }
}