class CacheService {
    constructor() {
        this.cache = new Map();
    }

    set(key, value, ttlSeconds = 60) {
        const expiresAt = Date.now() + ttlSeconds * 1000;
        this.cache.set(key, { value, expiresAt });

        // Auto cleanup
        setTimeout(() => {
            const item = this.cache.get(key);
            if (item && item.expiresAt <= Date.now()) {
                this.cache.delete(key);
            }
        }, ttlSeconds * 1000);
    }

    get(key) {
        const item = this.cache.get(key);
        if (!item) return null;

        if (item.expiresAt > Date.now()) {
            return item.value;
        }

        // Evict if expired
        this.cache.delete(key);
        return null;
    }

    delete(key) {
        this.cache.delete(key);
    }
    
    clear() {
        this.cache.clear();
    }
}

export const cacheService = new CacheService();
