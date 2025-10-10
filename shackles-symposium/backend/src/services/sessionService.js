const cacheService = require('./cacheService');
const crypto = require('crypto');

/**
 * Session Management Service
 * Handles user sessions with Redis for instant logout and tracking
 */

class SessionService {
  constructor() {
    this.sessionPrefix = 'session:';
    this.userSessionsPrefix = 'user:sessions:';
    this.defaultExpiry = 7 * 24 * 60 * 60; // 7 days
  }

  /**
   * Generate unique session ID
   */
  generateSessionId() {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Create new session
   * @param {Object} user - User object
   * @param {string} token - JWT token
   * @returns {Promise<string>} Session ID
   */
  async createSession(user, token) {
    try {
      const sessionId = this.generateSessionId();
      
      const sessionData = {
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
        name: user.name,
        token: token,
        createdAt: new Date().toISOString(),
        lastActivity: new Date().toISOString(),
        ipAddress: user.ipAddress || 'unknown',
        userAgent: user.userAgent || 'unknown'
      };

      // Store session with 7-day expiry
      const sessionKey = `${this.sessionPrefix}${sessionId}`;
      await cacheService.set(sessionKey, sessionData, this.defaultExpiry);

      // Track user's active sessions
      const userSessionsKey = `${this.userSessionsPrefix}${user._id}`;
      await cacheService.addToSet(userSessionsKey, sessionId);
      await cacheService.expire(userSessionsKey, this.defaultExpiry);

      console.log(`✅ Session created for user: ${user.email}`);
      return sessionId;
    } catch (error) {
      console.error('Error creating session:', error.message);
      throw error;
    }
  }

  /**
   * Get session data
   * @param {string} sessionId - Session ID
   */
  async getSession(sessionId) {
    try {
      const sessionKey = `${this.sessionPrefix}${sessionId}`;
      const session = await cacheService.get(sessionKey);
      
      if (session) {
        // Update last activity
        session.lastActivity = new Date().toISOString();
        await cacheService.set(sessionKey, session, this.defaultExpiry);
      }
      
      return session;
    } catch (error) {
      console.error('Error getting session:', error.message);
      return null;
    }
  }

  /**
   * Delete session (logout)
   * @param {string} sessionId - Session ID
   */
  async deleteSession(sessionId) {
    try {
      const sessionKey = `${this.sessionPrefix}${sessionId}`;
      const session = await cacheService.get(sessionKey);
      
      if (session) {
        // Remove from user's session list
        const userSessionsKey = `${this.userSessionsPrefix}${session.userId}`;
        const allSessions = await cacheService.getSet(userSessionsKey);
        const remainingSessions = allSessions.filter(id => id !== sessionId);
        
        await cacheService.delete(userSessionsKey);
        if (remainingSessions.length > 0) {
          await cacheService.addToSet(userSessionsKey, remainingSessions);
        }
      }
      
      await cacheService.delete(sessionKey);
      console.log(`✅ Session deleted: ${sessionId}`);
      return true;
    } catch (error) {
      console.error('Error deleting session:', error.message);
      return false;
    }
  }

  /**
   * Delete all sessions for a user
   * @param {string} userId - User ID
   */
  async deleteUserSessions(userId) {
    try {
      const userSessionsKey = `${this.userSessionsPrefix}${userId}`;
      const sessions = await cacheService.getSet(userSessionsKey);
      
      // Delete each session
      for (const sessionId of sessions) {
        const sessionKey = `${this.sessionPrefix}${sessionId}`;
        await cacheService.delete(sessionKey);
      }
      
      // Delete user sessions set
      await cacheService.delete(userSessionsKey);
      
      console.log(`✅ All sessions deleted for user: ${userId}`);
      return true;
    } catch (error) {
      console.error('Error deleting user sessions:', error.message);
      return false;
    }
  }

  /**
   * Get all active sessions for a user
   * @param {string} userId - User ID
   */
  async getUserSessions(userId) {
    try {
      const userSessionsKey = `${this.userSessionsPrefix}${userId}`;
      const sessionIds = await cacheService.getSet(userSessionsKey);
      
      const sessions = [];
      for (const sessionId of sessionIds) {
        const sessionKey = `${this.sessionPrefix}${sessionId}`;
        const session = await cacheService.get(sessionKey);
        if (session) {
          sessions.push({
            sessionId,
            ...session
          });
        }
      }
      
      return sessions;
    } catch (error) {
      console.error('Error getting user sessions:', error.message);
      return [];
    }
  }

  /**
   * Check if session is valid
   * @param {string} sessionId - Session ID
   */
  async isValidSession(sessionId) {
    try {
      const sessionKey = `${this.sessionPrefix}${sessionId}`;
      return await cacheService.exists(sessionKey);
    } catch (error) {
      console.error('Error checking session validity:', error.message);
      return false;
    }
  }

  /**
   * Extend session expiry
   * @param {string} sessionId - Session ID
   */
  async extendSession(sessionId) {
    try {
      const sessionKey = `${this.sessionPrefix}${sessionId}`;
      await cacheService.expire(sessionKey, this.defaultExpiry);
      return true;
    } catch (error) {
      console.error('Error extending session:', error.message);
      return false;
    }
  }

  /**
   * Get active session count for user
   * @param {string} userId - User ID
   */
  async getSessionCount(userId) {
    try {
      const sessions = await this.getUserSessions(userId);
      return sessions.length;
    } catch (error) {
      console.error('Error getting session count:', error.message);
      return 0;
    }
  }
}

module.exports = new SessionService();
