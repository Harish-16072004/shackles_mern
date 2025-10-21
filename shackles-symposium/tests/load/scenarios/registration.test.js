// ============================================
// Registration Flow Load Test
// SHACKLES Symposium 2025-26
// ============================================

import { check, sleep } from 'k6';
import http from 'k6/http';
import { Rate } from 'k6/metrics';

import { 
  API_BASE, 
  LOAD_STAGES, 
  THRESHOLDS,
  generateTestUser,
  randomSleep,
  checkResponse 
} from '../config.js';

// Custom metrics
const registrationSuccessRate = new Rate('registration_success');
const duplicateEmailRate = new Rate('duplicate_email_errors');

// Test configuration
export const options = {
  stages: LOAD_STAGES,
  thresholds: {
    ...THRESHOLDS,
    'registration_success': ['rate>0.95'], // 95% success rate
    'http_req_duration{scenario:registration}': ['p(95)<500'],
  },
};

export default function () {
  // Generate unique test user
  const user = generateTestUser();
  
  // ============================================
  // 1. User Registration
  // ============================================
  
  const registerPayload = JSON.stringify({
    name: user.name,
    email: user.email,
    password: user.password,
    phone: user.phone,
    college: user.college,
    department: user.department,
    year: user.year,
    registrationType: user.registrationType,
    accommodationRequired: user.accommodationRequired
  });
  
  const registerParams = {
    headers: { 'Content-Type': 'application/json' },
    tags: { 
      scenario: 'registration',
      endpoint: 'register'
    }
  };
  
  const registerRes = http.post(
    `${API_BASE}/auth/register`,
    registerPayload,
    registerParams
  );
  
  const registerSuccess = check(registerRes, {
    'registration status is 201': (r) => r.status === 201,
    'registration returns success': (r) => r.json('success') === true,
    'registration returns user': (r) => r.json('user') !== undefined,
    'registration returns token': (r) => r.json('token') !== undefined,
    'user has participant ID': (r) => r.json('user.participantId') !== undefined,
    'user email matches': (r) => r.json('user.email') === user.email,
  });
  
  registrationSuccessRate.add(registerSuccess);
  
  if (!registerSuccess) {
    console.log(`Registration failed for ${user.email}: ${registerRes.body}`);
  }
  
  // ============================================
  // 2. Verify Duplicate Email Protection
  // ============================================
  
  randomSleep(0.5, 1);
  
  const duplicateRes = http.post(
    `${API_BASE}/auth/register`,
    registerPayload,
    registerParams
  );
  
  const duplicateCheck = check(duplicateRes, {
    'duplicate registration is rejected': (r) => r.status === 400,
    'duplicate error message correct': (r) => {
      const body = r.json();
      return body.success === false && 
             (body.message.includes('already registered') || 
              body.message.includes('already exists'));
    }
  });
  
  duplicateEmailRate.add(!duplicateCheck);
  
  // ============================================
  // 3. Login with New User
  // ============================================
  
  if (registerSuccess) {
    randomSleep(0.5, 1);
    
    const loginPayload = JSON.stringify({
      email: user.email,
      password: user.password
    });
    
    const loginParams = {
      headers: { 'Content-Type': 'application/json' },
      tags: { 
        scenario: 'registration',
        endpoint: 'login'
      }
    };
    
    const loginRes = http.post(
      `${API_BASE}/auth/login`,
      loginPayload,
      loginParams
    );
    
    check(loginRes, {
      'login status is 200': (r) => r.status === 200,
      'login returns token': (r) => r.json('token') !== undefined,
      'login returns user': (r) => r.json('user') !== undefined,
    });
    
    const token = loginRes.json('token');
    
    // ============================================
    // 4. Get Current User Profile
    // ============================================
    
    if (token) {
      randomSleep(0.5, 1);
      
      const profileParams = {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        tags: { 
          scenario: 'registration',
          endpoint: 'profile'
        }
      };
      
      const profileRes = http.get(`${API_BASE}/auth/me`, profileParams);
      
      check(profileRes, {
        'profile status is 200': (r) => r.status === 200,
        'profile returns user': (r) => r.json('user') !== undefined,
        'profile email matches': (r) => r.json('user.email') === user.email,
        'profile has participantId': (r) => r.json('user.participantId') !== undefined,
      });
    }
  }
  
  // Realistic user behavior - random think time
  randomSleep(1, 3);
}

export function handleSummary(data) {
  return {
    'stdout': JSON.stringify({
      test: 'Registration Flow',
      metrics: {
        http_reqs: data.metrics.http_reqs.values.count,
        http_req_duration_p95: data.metrics.http_req_duration.values['p(95)'],
        http_req_duration_p99: data.metrics.http_req_duration.values['p(99)'],
        http_req_failed: data.metrics.http_req_failed.values.rate,
        checks: data.metrics.checks.values.rate,
        registration_success: data.metrics.registration_success.values.rate,
        vus_max: data.metrics.vus_max.values.max,
      }
    }, null, 2),
  };
}
