// ============================================
// Authentication Flow Load Test
// SHACKLES Symposium 2025-26
// ============================================

import { check, sleep, group } from 'k6';
import http from 'k6/http';
import { Rate, Trend } from 'k6/metrics';

import { 
  API_BASE, 
  TEST_USERS,
  LOAD_STAGES, 
  THRESHOLDS,
  login,
  authHeaders,
  randomSleep 
} from '../config.js';

// Custom metrics
const loginSuccessRate = new Rate('login_success');
const logoutSuccessRate = new Rate('logout_success');
const sessionDuration = new Trend('session_duration');

// Test configuration
export const options = {
  stages: LOAD_STAGES,
  thresholds: {
    ...THRESHOLDS,
    'login_success': ['rate>0.99'], // 99% success rate
    'logout_success': ['rate>0.99'],
    'http_req_duration{endpoint:login}': ['p(95)<200', 'p(99)<400'],
  },
};

export default function () {
  const sessionStart = Date.now();
  
  // ============================================
  // Test different user scenarios
  // ============================================
  
  const userScenarios = [
    { user: TEST_USERS.verified, name: 'verified_user' },
    { user: TEST_USERS.pending, name: 'pending_user' },
  ];
  
  const scenario = userScenarios[Math.floor(Math.random() * userScenarios.length)];
  const { email, password } = scenario.user;
  
  group('Authentication Flow', () => {
    // ============================================
    // 1. Login
    // ============================================
    
    let token;
    
    group('Login', () => {
      const loginPayload = JSON.stringify({ email, password });
      const loginParams = {
        headers: { 'Content-Type': 'application/json' },
        tags: { endpoint: 'login', user_type: scenario.name }
      };
      
      const loginRes = http.post(
        `${API_BASE}/auth/login`,
        loginPayload,
        loginParams
      );
      
      const loginSuccess = check(loginRes, {
        'login status is 200': (r) => r.status === 200,
        'login success is true': (r) => r.json('success') === true,
        'login returns token': (r) => r.json('token') !== undefined,
        'login returns user': (r) => r.json('user') !== undefined,
        'token is JWT format': (r) => {
          const token = r.json('token');
          return token && token.split('.').length === 3;
        },
      });
      
      loginSuccessRate.add(loginSuccess);
      
      if (loginSuccess) {
        token = loginRes.json('token');
      } else {
        console.log(`Login failed for ${email}: ${loginRes.body}`);
      }
    });
    
    if (!token) return; // Skip rest if login failed
    
    // ============================================
    // 2. Get Current User (Verify Token)
    // ============================================
    
    randomSleep(0.5, 1);
    
    group('Get Current User', () => {
      const meRes = http.get(
        `${API_BASE}/auth/me`,
        authHeaders(token)
      );
      
      check(meRes, {
        'get user status is 200': (r) => r.status === 200,
        'get user returns data': (r) => r.json('user') !== undefined,
        'user email matches': (r) => r.json('user.email') === email,
      });
    });
    
    // ============================================
    // 3. Update Profile
    // ============================================
    
    randomSleep(0.5, 1);
    
    group('Update Profile', () => {
      const updatePayload = JSON.stringify({
        phone: `98765${Math.floor(Math.random() * 100000)}`,
        year: '3'
      });
      
      const updateRes = http.put(
        `${API_BASE}/auth/update-profile`,
        updatePayload,
        authHeaders(token)
      );
      
      check(updateRes, {
        'update profile status is 200': (r) => r.status === 200,
        'update returns success': (r) => r.json('success') === true,
      });
    });
    
    // ============================================
    // 4. Password Reset Flow (10% of users)
    // ============================================
    
    if (Math.random() < 0.1) {
      randomSleep(1, 2);
      
      group('Password Reset Request', () => {
        const forgotPayload = JSON.stringify({ email });
        const forgotParams = {
          headers: { 'Content-Type': 'application/json' },
          tags: { endpoint: 'forgot-password' }
        };
        
        const forgotRes = http.post(
          `${API_BASE}/auth/forgot-password`,
          forgotPayload,
          forgotParams
        );
        
        check(forgotRes, {
          'forgot password status is 200': (r) => r.status === 200,
          'forgot password returns message': (r) => r.json('message') !== undefined,
        });
      });
    }
    
    // ============================================
    // 5. Token Refresh/Validation
    // ============================================
    
    randomSleep(0.5, 1);
    
    group('Token Validation', () => {
      const validateRes = http.get(
        `${API_BASE}/auth/me`,
        authHeaders(token)
      );
      
      check(validateRes, {
        'token still valid': (r) => r.status === 200,
      });
    });
    
    // ============================================
    // 6. Logout
    // ============================================
    
    randomSleep(1, 2);
    
    group('Logout', () => {
      const logoutRes = http.get(
        `${API_BASE}/auth/logout`,
        authHeaders(token)
      );
      
      const logoutSuccess = check(logoutRes, {
        'logout status is 200': (r) => r.status === 200,
        'logout returns success': (r) => r.json('success') === true,
      });
      
      logoutSuccessRate.add(logoutSuccess);
    });
    
    // ============================================
    // 7. Verify Token Invalidated
    // ============================================
    
    randomSleep(0.5, 1);
    
    group('Verify Logout', () => {
      const afterLogoutRes = http.get(
        `${API_BASE}/auth/me`,
        authHeaders(token)
      );
      
      check(afterLogoutRes, {
        'token invalidated after logout': (r) => r.status === 401,
      });
    });
  });
  
  // Track session duration
  const sessionEnd = Date.now();
  sessionDuration.add(sessionEnd - sessionStart);
  
  // Realistic think time between sessions
  randomSleep(2, 5);
}

export function handleSummary(data) {
  return {
    'stdout': JSON.stringify({
      test: 'Authentication Flow',
      metrics: {
        http_reqs: data.metrics.http_reqs.values.count,
        http_req_duration_p95: data.metrics.http_req_duration.values['p(95)'],
        http_req_failed: data.metrics.http_req_failed.values.rate,
        checks: data.metrics.checks.values.rate,
        login_success: data.metrics.login_success.values.rate,
        logout_success: data.metrics.logout_success.values.rate,
        avg_session_duration: data.metrics.session_duration.values.avg,
      }
    }, null, 2),
  };
}
