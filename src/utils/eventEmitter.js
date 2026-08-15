import { EventEmitter } from 'events';

class TransactionEventEmitter extends EventEmitter {}

export const transactionEvents = new TransactionEventEmitter();

// Event constants
export const EVENTS = {
    TRANSACTION_CREATED: 'transaction:created',
    TRANSACTION_UPDATED: 'transaction:updated',
    TRANSACTION_DELETED: 'transaction:deleted'
};

export default transactionEvents;
