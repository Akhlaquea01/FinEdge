import { cacheService } from '../services/cacheService.js';

export function cacheMiddleware(duration = 60) {
    return (req, res, next) => {
        // Only cache GET requests
        if (req.method !== 'GET') {
            return next();
        }

        const key = `__express__${req.originalUrl || req.url}__${req.user?.id || 'guest'}`;
        const cachedResponse = cacheService.get(key);

        if (cachedResponse) {
            res.setHeader('X-Cache', 'HIT');
            return res.status(200).json(cachedResponse);
        }

        res.setHeader('X-Cache', 'MISS');

        // Override res.json to capture the response
        const originalJson = res.json;
        res.json = function(body) {
            // Only cache successful responses
            if (res.statusCode >= 200 && res.statusCode < 300) {
                cacheService.set(key, body, duration);
            }
            return originalJson.call(this, body);
        };

        next();
    };
}
