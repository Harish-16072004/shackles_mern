const { getRedisClient } = require('../config/redis');

/**
 * Cache Service
 * Provides caching functionality with fallback support
 */

class CacheService {
  constructor() {
    this.redis = getRedisClient();
    this.defaultTTL = 300; // 5 minutes default
  }

  /**
   * Get value from cache
   * @param {string} key - Cache key
   * @returns {Promise<any|null>}
   */
  async get(key) {
    try {
      if (!this.redis) return null;
      
      const data = await this.redis.get(key);
      if (!data) return null;
      
      return JSON.parse(data);
    } catch (error) {
      console.error(`Cache GET error for key ${key}:`, error.message);
      return null;
    }
  }

  /**
   * Set value in cache
   * @param {string} key - Cache key
   * @param {any} value - Value to cache
   * @param {number} ttl - Time to live in seconds (default: 300)
   */
  async set(key, value, ttl = this.defaultTTL) {
    try {
      if (!this.redis) return false;
      
      const data = JSON.stringify(value);
      await this.redis.setex(key, ttl, data);
      return true;
    } catch (error) {
      console.error(`Cache SET error for key ${key}:`, error.message);
      return false;
    }
  }

  /**
   * Delete key from cache
   * @param {string} key - Cache key
   */
  async delete(key) {
    try {
      if (!this.redis) return false;
      
      await this.redis.del(key);
      return true;
    } catch (error) {
      console.error(`Cache DELETE error for key ${key}:`, error.message);
      return false;
    }
  }

  /**
   * Delete multiple keys by pattern
   * @param {string} pattern - Key pattern (e.g., 'user:*')
   */
  async deletePattern(pattern) {
    try {
      if (!this.redis) return false;
      
      const keys = await this.redis.keys(pattern);
      if (keys.length > 0) {
        await this.redis.del(...keys);
      }
      return true;
    } catch (error) {
      console.error(`Cache DELETE PATTERN error for ${pattern}:`, error.message);
      return false;
    }
  }

  /**
   * Check if key exists
   * @param {string} key - Cache key
   */
  async exists(key) {
    try {
      if (!this.redis) return false;
      
      const result = await this.redis.exists(key);
      return result === 1;
    } catch (error) {
      console.error(`Cache EXISTS error for key ${key}:`, error.message);
      return false;
    }
  }

  /**
   * Increment counter (atomic operation)
   * @param {string} key - Counter key
   * @param {number} amount - Amount to increment (default: 1)
   */
  async increment(key, amount = 1) {
    try {
      if (!this.redis) return null;
      
      const result = await this.redis.incrby(key, amount);
      return result;
    } catch (error) {
      console.error(`Cache INCREMENT error for key ${key}:`, error.message);
      return null;
    }
  }

  /**
   * Decrement counter (atomic operation)
   * @param {string} key - Counter key
   * @param {number} amount - Amount to decrement (default: 1)
   */
  async decrement(key, amount = 1) {
    try {
      if (!this.redis) return null;
      
      const result = await this.redis.decrby(key, amount);
      return result;
    } catch (error) {
      console.error(`Cache DECREMENT error for key ${key}:`, error.message);
      return null;
    }
  }

  /**
   * Add item to set
   * @param {string} key - Set key
   * @param {string|string[]} members - Members to add
   */
  async addToSet(key, members) {
    try {
      if (!this.redis) return false;
      
      const items = Array.isArray(members) ? members : [members];
      await this.redis.sadd(key, ...items);
      return true;
    } catch (error) {
      console.error(`Cache ADD TO SET error for key ${key}:`, error.message);
      return false;
    }
  }

  /**
   * Check if member exists in set
   * @param {string} key - Set key
   * @param {string} member - Member to check
   */
  async isInSet(key, member) {
    try {
      if (!this.redis) return false;
      
      const result = await this.redis.sismember(key, member);
      return result === 1;
    } catch (error) {
      console.error(`Cache IS IN SET error for key ${key}:`, error.message);
      return false;
    }
  }

  /**
   * Get all members of a set
   * @param {string} key - Set key
   */
  async getSet(key) {
    try {
      if (!this.redis) return [];
      
      const members = await this.redis.smembers(key);
      return members;
    } catch (error) {
      console.error(`Cache GET SET error for key ${key}:`, error.message);
      return [];
    }
  }

  /**
   * Set expiry on existing key
   * @param {string} key - Cache key
   * @param {number} ttl - Time to live in seconds
   */
  async expire(key, ttl) {
    try {
      if (!this.redis) return false;
      
      await this.redis.expire(key, ttl);
      return true;
    } catch (error) {
      console.error(`Cache EXPIRE error for key ${key}:`, error.message);
      return false;
    }
  }

  /**
   * Get cache statistics
   */
  async getStats() {
    try {
      if (!this.redis) return null;
      
      const info = await this.redis.info('stats');
      return info;
    } catch (error) {
      console.error('Cache STATS error:', error.message);
      return null;
    }
  }

  /**
   * Clear all cache (use with caution!)
   */
  async flushAll() {
    try {
      if (!this.redis) return false;
      
      await this.redis.flushall();
      return true;
    } catch (error) {
      console.error('Cache FLUSH ALL error:', error.message);
      return false;
    }
  }
}

// Export singleton instance
module.exports = new CacheService();
