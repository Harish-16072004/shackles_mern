// ============================================
// Smoke Test - Quick System Validation
// SHACKLES Symposium 2025-26
// ============================================
// 
// Purpose: Quick health check of all critical endpoints
// Duration: ~1 minute
// Users: 1-2 concurrent
// Use: Pre-deployment validation, CI/CD pipeline
// ============================================

import { check, sleep, group } from 'k6';
import http from 'k6/http';

import { 
  API_BASE,
  BASE_URL,
  TEST_USERS,
  SMOKE_STAGES,
  login,
  authHeaders,
  generateTestUser
} from '../config.js';

// Smoke test configuration - minimal load
export const options = {
  stages: SMOKE_STAGES,
  thresholds: {
    'http_req_duration': ['p(95)<1000'], // Relaxed for smoke test
    'http_req_failed': ['rate<0.05'],     // Allow 5% failures
    'checks': ['rate>0.95'],              // 95% checks pass
  },
};

export default function () {
  group('Smoke Test - Critical Endpoints', () => {
    // ============================================
    // 1. Server Health Check
    // ============================================
    
    group('Server Health', () => {
      const healthRes = http.get(BASE_URL);
      
      check(healthRes, {
        'server is running': (r) => r.status === 200,
        'server responds quickly': (r) => r.timings.duration < 500,
      });
    });
    
    sleep(1);
    
    // ============================================
    // 2. User Registration
    // ============================================
    
    let newUserToken;
    
    group('User Registration', () => {
      const user = generateTestUser();
      const payload = JSON.stringify({
        name: user.name,
        email: user.email,
        password: user.password,
        phone: user.phone,
        college: user.college,
        department: user.department,
        year: user.year,
        registrationType: 'general'
      });
      
      const res = http.post(
        `${API_BASE}/auth/register`,
        payload,
        { headers: { 'Content-Type': 'application/json' } }
      );
      
      const success = check(res, {
        'registration succeeds': (r) => r.status === 201,
        'returns token': (r) => r.json('token') !== undefined,
      });
      
      if (success) {
        newUserToken = res.json('token');
      }
    });
    
    sleep(1);
    
    // ============================================
    // 3. User Login
    // ============================================
    
    let token;
    
    group('User Login', () => {
      const res = http.post(
        `${API_BASE}/auth/login`,
        JSON.stringify({
          email: TEST_USERS.verified.email,
          password: TEST_USERS.verified.password
        }),
        { headers: { 'Content-Type': 'application/json' } }
      );
      
      const success = check(res, {
        'login succeeds': (r) => r.status === 200,
        'returns token': (r) => r.json('token') !== undefined,
      });
      
      if (success) {
        token = res.json('token');
      }
    });
    
    if (!token) return; // Stop if login fails
    
    sleep(1);
    
    // ============================================
    // 4. Get Current User
    // ============================================
    
    group('Get User Profile', () => {
      const res = http.get(`${API_BASE}/auth/me`, authHeaders(token));
      
      check(res, {
        'profile loads': (r) => r.status === 200,
        'has user data': (r) => r.json('user') !== undefined,
      });
    });
    
    sleep(1);
    
    // ============================================
    // 5. Events List
    // ============================================
    
    group('Get Events', () => {
      const res = http.get(`${API_BASE}/events`, authHeaders(token));
      
      check(res, {
        'events load': (r) => r.status === 200,
        'has events': (r) => Array.isArray(r.json('data')),
      });
    });
    
    sleep(1);
    
    // ============================================
    // 6. Workshops List
    // ============================================
    
    group('Get Workshops', () => {
      const res = http.get(`${API_BASE}/workshops`, authHeaders(token));
      
      check(res, {
        'workshops load': (r) => r.status === 200,
        'has workshops': (r) => r.json('data') !== undefined,
      });
    });
    
    sleep(1);
    
    // ============================================
    // 7. Admin Login & Dashboard
    // ============================================
    
    group('Admin Access', () => {
      const adminToken = login(TEST_USERS.admin.email, TEST_USERS.admin.password);
      
      if (adminToken) {
        const dashRes = http.get(
          `${API_BASE}/admin/dashboard-stats`,
          authHeaders(adminToken)
        );
        
        check(dashRes, {
          'admin dashboard loads': (r) => r.status === 200,
          'has stats': (r) => r.json('data') !== undefined,
        });
      }
    });
    
    sleep(1);
    
    // ============================================
    // 8. QR Scanning Endpoint
    // ============================================
    
    group('QR Scanning', () => {
      const adminToken = login(TEST_USERS.admin.email, TEST_USERS.admin.password);
      
      if (adminToken) {
        const qrRes = http.post(
          `${API_BASE}/qr-scan/scan-qr`,
          JSON.stringify({
            qrToken: TEST_USERS.verified.participantId,
            participantId: TEST_USERS.verified.participantId
          }),
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${adminToken}`
            }
          }
        );
        
        check(qrRes, {
          'qr scan endpoint works': (r) => r.status === 200 || r.status === 400,
        });
      }
    });
    
    sleep(1);
    
    // ============================================
    // 9. Contact Form
    // ============================================
    
    group('Contact Form', () => {
      const contactRes = http.post(
        `${API_BASE}/contact`,
        JSON.stringify({
          name: 'Smoke Test',
          email: 'smoke@test.com',
          subject: 'Smoke Test',
          message: 'Automated smoke test message'
        }),
        { headers: { 'Content-Type': 'application/json' } }
      );
      
      check(contactRes, {
        'contact form works': (r) => r.status === 200 || r.status === 201,
      });
    });
  });
}

export function handleSummary(data) {
  const passed = data.metrics.checks.values.rate >= 0.95;
  
  console.log('\n' + '='.repeat(60));
  console.log('SMOKE TEST RESULTS');
  console.log('='.repeat(60));
  console.log(`Status: ${passed ? '✅ PASSED' : '❌ FAILED'}`);
  console.log(`Requests: ${data.metrics.http_reqs.values.count}`);
  console.log(`Success Rate: ${(data.metrics.checks.values.rate * 100).toFixed(2)}%`);
  console.log(`Avg Duration: ${data.metrics.http_req_duration.values.avg.toFixed(2)}ms`);
  console.log(`P95 Duration: ${data.metrics.http_req_duration.values['p(95)'].toFixed(2)}ms`);
  console.log(`Failed Requests: ${(data.metrics.http_req_failed.values.rate * 100).toFixed(2)}%`);
  console.log('='.repeat(60) + '\n');
  
  return {
    'stdout': JSON.stringify({
      test: 'Smoke Test',
      passed: passed,
      metrics: {
        requests: data.metrics.http_reqs.values.count,
        success_rate: data.metrics.checks.values.rate,
        avg_duration: data.metrics.http_req_duration.values.avg,
        p95_duration: data.metrics.http_req_duration.values['p(95)'],
        failed_rate: data.metrics.http_req_failed.values.rate,
      }
    }, null, 2),
  };
}
