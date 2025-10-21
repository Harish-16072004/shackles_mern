// ============================================
// K6 Load Test Configuration
// SHACKLES Symposium 2025-26
// ============================================

// Base URL - Change for different environments
export const BASE_URL = __ENV.BASE_URL || 'http://localhost:5000';
export const API_BASE = `${BASE_URL}/api/v1`;

// Test User Credentials
export const TEST_USERS = {
  admin: {
    email: __ENV.ADMIN_EMAIL || 'admin@shackles.com',
    password: __ENV.ADMIN_PASSWORD || 'Admin@123'
  },
  verified: {
    email: 'harish.test@shackles.com',
    password: 'Test@123',
    participantId: 'SHGN456'
  },
  pending: {
    email: 'test1@example.com',
    password: 'Test@123'
  }
};

// Performance Thresholds
// These define what "passing" means for each test
export const THRESHOLDS = {
  // HTTP request duration
  http_req_duration: ['p(95)<500', 'p(99)<1000'], // 95% < 500ms, 99% < 1s
  
  // HTTP request failures
  http_req_failed: ['rate<0.01'], // < 1% failure rate
  
  // Check success rate
  checks: ['rate>0.99'], // > 99% check success
  
  // Specific endpoint thresholds
  'http_req_duration{endpoint:login}': ['p(95)<200'],
  'http_req_duration{endpoint:register}': ['p(95)<300'],
  'http_req_duration{endpoint:events}': ['p(95)<150'],
  'http_req_duration{endpoint:qr-scan}': ['p(95)<100'],
  'http_req_duration{endpoint:payment}': ['p(95)<250'],
};

// Load Test Stages (VUs over time)
export const LOAD_STAGES = [
  { duration: '30s', target: 10 },   // Ramp up to 10 users
  { duration: '1m', target: 10 },    // Stay at 10 users
  { duration: '30s', target: 50 },   // Ramp up to 50 users
  { duration: '2m', target: 50 },    // Stay at 50 users
  { duration: '30s', target: 100 },  // Ramp up to 100 users
  { duration: '2m', target: 100 },   // Stay at 100 users
  { duration: '1m', target: 0 },     // Ramp down
];

// Stress Test Stages (Push to limits)
export const STRESS_STAGES = [
  { duration: '1m', target: 50 },    // Warm up
  { duration: '2m', target: 100 },   // Normal load
  { duration: '2m', target: 200 },   // High load
  { duration: '2m', target: 300 },   // Very high load
  { duration: '2m', target: 400 },   // Extreme load
  { duration: '3m', target: 500 },   // Maximum load
  { duration: '2m', target: 0 },     // Recovery
];

// Spike Test Stages (Sudden traffic surge)
export const SPIKE_STAGES = [
  { duration: '30s', target: 20 },   // Normal baseline
  { duration: '1m', target: 20 },    // Stable
  { duration: '10s', target: 500 },  // Sudden spike!
  { duration: '2m', target: 500 },   // Sustained spike
  { duration: '10s', target: 20 },   // Spike ends
  { duration: '1m', target: 20 },    // Recovery
  { duration: '30s', target: 0 },    // Ramp down
];

// Smoke Test Stages (Quick validation)
export const SMOKE_STAGES = [
  { duration: '30s', target: 1 },    // Single user
  { duration: '30s', target: 0 },
];

// ============================================
// Helper Functions
// ============================================

import { check, sleep } from 'k6';
import http from 'k6/http';

/**
 * Generate random test user data
 */
export function generateTestUser() {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  
  return {
    name: `Test User ${random}`,
    email: `loadtest.${timestamp}.${random}@example.com`,
    password: 'LoadTest@123',
    phone: `98765${String(random).padStart(5, '0')}`,
    college: 'Sri Sairam Engineering College',
    department: 'Computer Science',
    year: '3',
    registrationType: 'general',
    accommodationRequired: Math.random() > 0.5
  };
}

/**
 * Generate random payment data
 */
export function generatePaymentData(userId) {
  return {
    userId: userId,
    transactionId: `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`,
    amount: 500,
    paymentMethod: 'UPI',
    // In real test, this would be base64 encoded image
    paymentProof: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
  };
}

/**
 * Login helper
 */
export function login(email, password) {
  const payload = JSON.stringify({ email, password });
  const params = {
    headers: { 'Content-Type': 'application/json' },
    tags: { endpoint: 'login' }
  };
  
  const res = http.post(`${API_BASE}/auth/login`, payload, params);
  
  check(res, {
    'login status is 200': (r) => r.status === 200,
    'login returns token': (r) => r.json('token') !== undefined,
  });
  
  return res.json('token');
}

/**
 * Create authenticated request headers
 */
export function authHeaders(token) {
  return {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  };
}

/**
 * Random sleep between min and max seconds
 */
export function randomSleep(min = 1, max = 3) {
  sleep(min + Math.random() * (max - min));
}

/**
 * Check response helper
 */
export function checkResponse(response, statusCode = 200, name = 'request') {
  return check(response, {
    [`${name} status is ${statusCode}`]: (r) => r.status === statusCode,
    [`${name} success is true`]: (r) => r.json('success') === true,
    [`${name} has data`]: (r) => r.json('data') !== undefined || r.json('user') !== undefined,
  });
}

/**
 * Error rate calculation
 */
export function calculateErrorRate(responses) {
  const total = responses.length;
  const errors = responses.filter(r => r.status >= 400).length;
  return (errors / total) * 100;
}

/**
 * Print test summary
 */
export function printSummary(testName, data) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`${testName} - Summary`);
  console.log('='.repeat(60));
  
  for (const [key, value] of Object.entries(data)) {
    console.log(`${key}: ${value}`);
  }
  
  console.log('='.repeat(60));
}

// ============================================
// Test Data
// ============================================

export const SAMPLE_EVENTS = [
  { id: '1', name: 'Project Expo', category: 'technical' },
  { id: '2', name: 'Paper Presentation', category: 'technical' },
  { id: '3', name: 'Quiz Competition', category: 'non-technical' },
  { id: '4', name: 'Cultural Performance', category: 'non-technical' },
  { id: '5', name: 'Keynote Address', category: 'special' },
];

export const SAMPLE_WORKSHOPS = [
  { id: '1', name: 'CAD/CAM Workshop' },
  { id: '2', name: 'Robotics Workshop' },
  { id: '3', name: '3D Printing Workshop' },
  { id: '4', name: 'IoT Workshop' },
];
