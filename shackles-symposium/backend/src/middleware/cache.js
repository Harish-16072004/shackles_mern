const cacheService = require('../services/cacheService');

/**
 * Cache Middleware
 * Caches GET requests to reduce database load
 */

/**
 * Generic cache middleware
 * @param {number} ttl - Time to live in seconds (default: 300)
 * @param {Function} keyGenerator - Custom key generator function
 */
const cacheMiddleware = (ttl = 300, keyGenerator = null) => {
  return async (req, res, next) => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    try {
      // Generate cache key
      const cacheKey = keyGenerator 
        ? keyGenerator(req) 
        : `cache:${req.originalUrl}`;

      // Check cache
      const cachedData = await cacheService.get(cacheKey);
      
      if (cachedData) {
        console.log(`✅ Cache HIT: ${cacheKey}`);
        return res.status(200).json(cachedData);
      }

      console.log(`❌ Cache MISS: ${cacheKey}`);

      // Store original res.json
      const originalJson = res.json.bind(res);

      // Override res.json to cache response
      res.json = (data) => {
        // Cache successful responses only
        if (res.statusCode >= 200 && res.statusCode < 300) {
          cacheService.set(cacheKey, data, ttl).catch(err => {
            console.error('Failed to cache response:', err.message);
          });
        }
        return originalJson(data);
      };

      next();
    } catch (error) {
      console.error('Cache middleware error:', error.message);
      next();
    }
  };
};

/**
 * Cache events list (5 minutes)
 */
const cacheEvents = cacheMiddleware(300, (req) => 'cache:events:all');

/**
 * Cache workshops list (5 minutes)
 */
const cacheWorkshops = cacheMiddleware(300, (req) => 'cache:workshops:all');

/**
 * Cache user profile (2 minutes)
 */
const cacheUserProfile = cacheMiddleware(120, (req) => `cache:user:${req.user?.id}`);

/**
 * Cache dashboard stats (3 minutes)
 */
const cacheDashboard = cacheMiddleware(180, (req) => 'cache:dashboard:stats');

/**
 * Invalidate cache by pattern
 */
const invalidateCache = (pattern) => {
  return async (req, res, next) => {
    try {
      await cacheService.deletePattern(pattern);
      console.log(`✅ Cache invalidated: ${pattern}`);
    } catch (error) {
      console.error('Cache invalidation error:', error.message);
    }
    next();
  };
};

/**
 * Clear all cache
 */
const clearAllCache = async (req, res, next) => {
  try {
    await cacheService.flushAll();
    console.log('✅ All cache cleared');
  } catch (error) {
    console.error('Cache clear error:', error.message);
  }
  next();
};

module.exports = {
  cacheMiddleware,
  cacheEvents,
  cacheWorkshops,
  cacheUserProfile,
  cacheDashboard,
  invalidateCache,
  clearAllCache
};
