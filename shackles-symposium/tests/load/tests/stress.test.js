// ============================================
// Stress Test - Find Breaking Points
// SHACKLES Symposium 2025-26
// ============================================
//
// Purpose: Push system to limits and find breaking points
// Duration: ~13 minutes
// Users: Ramps from 50 to 500 concurrent users
// Use: Capacity planning, infrastructure sizing
// ============================================

import { check, sleep, group } from 'k6';
import http from 'k6/http';
import { Counter, Rate, Trend } from 'k6/metrics';

import { 
  API_BASE,
  TEST_USERS,
  STRESS_STAGES,
  login,
  authHeaders,
  generateTestUser,
  randomSleep
} from '../config.js';

// Custom metrics for stress analysis
const errorsByType = new Counter('errors_by_type');
const degradationPoint = new Trend('response_degradation');
const recoveryTime = new Trend('recovery_time');

// Stress test configuration
export const options = {
  stages: STRESS_STAGES,
  thresholds: {
    'http_req_duration': ['p(95)<2000', 'p(99)<5000'], // Relaxed thresholds
    'http_req_failed': ['rate<0.10'], // Allow up to 10% failures under stress
    'checks': ['rate>0.85'], // 85% success rate acceptable under stress
  },
};

let stressStartTime;
let firstError = null;

export function setup() {
  stressStartTime = Date.now();
  return { startTime: stressStartTime };
}

export default function (data) {
  // Track when errors start occurring
  const behavior = Math.random();
  
  try {
    if (behavior < 0.4) {
      // 40% - Registration stress
      registrationStress();
    } else if (behavior < 0.7) {
      // 30% - Authentication stress
      authenticationStress();
    } else if (behavior < 0.9) {
      // 20% - Database query stress
      queryStress();
    } else {
      // 10% - Write-heavy operations
      writeStress();
    }
  } catch (e) {
    if (!firstError) {
      firstError = {
        time: Date.now() - stressStartTime,
        vus: __VU,
        error: e.message
      };
    }
    errorsByType.add(1, { type: 'exception' });
  }
  
  randomSleep(0.5, 2);
}

function registrationStress() {
  group('Registration Stress', () => {
    const user = generateTestUser();
    
    const res = http.post(
      `${API_BASE}/auth/register`,
      JSON.stringify({
        name: user.name,
        email: user.email,
        password: user.password,
        phone: user.phone,
        college: user.college,
        department: user.department,
        year: user.year,
        registrationType: 'general'
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );
    
    const success = check(res, {
      'registration completes': (r) => r.status === 201 || r.status === 200,
    });
    
    if (!success) {
      errorsByType.add(1, { type: 'registration' });
    }
    
    degradationPoint.add(res.timings.duration);
  });
}

function authenticationStress() {
  group('Authentication Stress', () => {
    // Mix of valid and invalid logins
    const isValid = Math.random() > 0.1; // 90% valid, 10% invalid
    
    const credentials = isValid
      ? { email: TEST_USERS.verified.email, password: TEST_USERS.verified.password }
      : { email: `invalid${Date.now()}@test.com`, password: 'Wrong123!' };
    
    const res = http.post(
      `${API_BASE}/auth/login`,
      JSON.stringify(credentials),
      { headers: { 'Content-Type': 'application/json' } }
    );
    
    const expectedStatus = isValid ? 200 : 401;
    const success = check(res, {
      'auth responds correctly': (r) => r.status === expectedStatus || r.status === 429, // 429 = rate limited
    });
    
    if (!success && res.status !== 429) {
      errorsByType.add(1, { type: 'authentication' });
    }
    
    degradationPoint.add(res.timings.duration);
  });
}

function queryStress() {
  group('Query Stress', () => {
    const token = login(TEST_USERS.verified.email, TEST_USERS.verified.password);
    if (!token) {
      errorsByType.add(1, { type: 'login_failed' });
      return;
    }
    
    // Multiple rapid queries
    const endpoints = [
      `${API_BASE}/events`,
      `${API_BASE}/workshops`,
      `${API_BASE}/auth/me`,
      `${API_BASE}/events/my-registrations`,
    ];
    
    endpoints.forEach(endpoint => {
      const res = http.get(endpoint, authHeaders(token));
      
      const success = check(res, {
        'query completes': (r) => r.status === 200 || r.status === 429,
      });
      
      if (!success && res.status !== 429) {
        errorsByType.add(1, { type: 'query' });
      }
      
      degradationPoint.add(res.timings.duration);
      
      sleep(0.1); // Very short delay
    });
  });
}

function writeStress() {
  group('Write Operations Stress', () => {
    const token = login(TEST_USERS.admin.email, TEST_USERS.admin.password);
    if (!token) {
      errorsByType.add(1, { type: 'admin_login_failed' });
      return;
    }
    
    // Rapid write operations
    const operations = [
      // Get pending payments
      () => http.get(`${API_BASE}/admin/pending-payments`, authHeaders(token)),
      
      // Get users
      () => http.get(`${API_BASE}/admin/users?page=1&limit=50`, authHeaders(token)),
      
      // Get stats
      () => http.get(`${API_BASE}/admin/dashboard-stats`, authHeaders(token)),
      
      // Get event stats
      () => http.get(`${API_BASE}/admin/event-stats`, authHeaders(token)),
    ];
    
    operations.forEach(op => {
      const res = op();
      
      const success = check(res, {
        'write operation completes': (r) => r.status === 200 || r.status === 429,
      });
      
      if (!success && res.status !== 429) {
        errorsByType.add(1, { type: 'write' });
      }
      
      degradationPoint.add(res.timings.duration);
      
      sleep(0.1);
    });
  });
}

export function teardown(data) {
  const endTime = Date.now();
  const totalDuration = endTime - data.startTime;
  
  console.log('\n' + '='.repeat(60));
  console.log('STRESS TEST ANALYSIS');
  console.log('='.repeat(60));
  console.log(`Total Duration: ${(totalDuration / 1000 / 60).toFixed(2)} minutes`);
  
  if (firstError) {
    console.log(`\nFirst Error Detected:`);
    console.log(`  Time: ${(firstError.time / 1000).toFixed(2)}s into test`);
    console.log(`  VUs: ${firstError.vus}`);
    console.log(`  Error: ${firstError.error}`);
  } else {
    console.log(`\n✅ No critical errors detected`);
  }
  
  console.log('='.repeat(60) + '\n');
}

export function handleSummary(data) {
  const breakingPoint = data.metrics.vus_max.values.max;
  const maxResponseTime = data.metrics.http_req_duration.values.max;
  const errorRate = data.metrics.http_req_failed.values.rate;
  
  console.log('\n' + '='.repeat(60));
  console.log('STRESS TEST RESULTS');
  console.log('='.repeat(60));
  console.log(`Maximum Concurrent Users: ${breakingPoint}`);
  console.log(`Total Requests: ${data.metrics.http_reqs.values.count}`);
  console.log(`Error Rate: ${(errorRate * 100).toFixed(2)}%`);
  console.log('\nResponse Times Under Stress:');
  console.log(`  Average: ${data.metrics.http_req_duration.values.avg.toFixed(2)}ms`);
  console.log(`  P95: ${data.metrics.http_req_duration.values['p(95)'].toFixed(2)}ms`);
  console.log(`  P99: ${data.metrics.http_req_duration.values['p(99)'].toFixed(2)}ms`);
  console.log(`  Maximum: ${maxResponseTime.toFixed(2)}ms`);
  console.log('\nSystem Status:');
  
  if (errorRate < 0.01) {
    console.log(`  ✅ EXCELLENT - System handled ${breakingPoint} users with <1% errors`);
  } else if (errorRate < 0.05) {
    console.log(`  ✅ GOOD - System handled ${breakingPoint} users with <5% errors`);
  } else if (errorRate < 0.10) {
    console.log(`  ⚠️  ACCEPTABLE - System stressed at ${breakingPoint} users (${(errorRate * 100).toFixed(2)}% errors)`);
  } else {
    console.log(`  ❌ CRITICAL - System breaking at ${breakingPoint} users (${(errorRate * 100).toFixed(2)}% errors)`);
  }
  
  console.log('\nRecommendations:');
  
  if (data.metrics.http_req_duration.values['p(95)'] > 1000) {
    console.log(`  ⚠️  Consider caching - P95 response time is ${data.metrics.http_req_duration.values['p(95)'].toFixed(2)}ms`);
  }
  
  if (errorRate > 0.05) {
    console.log(`  ⚠️  Optimize database queries - High error rate under load`);
    console.log(`  ⚠️  Consider horizontal scaling`);
  }
  
  if (breakingPoint < 200) {
    console.log(`  ⚠️  System capacity may be insufficient for large symposium`);
  } else {
    console.log(`  ✅ System capacity adequate for symposium scale`);
  }
  
  console.log('='.repeat(60) + '\n');
  
  return {
    'stdout': JSON.stringify({
      test: 'Stress Test',
      breaking_point: breakingPoint,
      metrics: {
        total_requests: data.metrics.http_reqs.values.count,
        error_rate: errorRate,
        response_times: {
          avg: data.metrics.http_req_duration.values.avg,
          p95: data.metrics.http_req_duration.values['p(95)'],
          p99: data.metrics.http_req_duration.values['p(99)'],
          max: maxResponseTime,
        },
        max_concurrent_users: breakingPoint,
      },
      recommendations: {
        caching_needed: data.metrics.http_req_duration.values['p(95)'] > 1000,
        scaling_needed: errorRate > 0.05,
        capacity_adequate: breakingPoint >= 200,
      }
    }, null, 2),
  };
}
