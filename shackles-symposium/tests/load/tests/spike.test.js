// ============================================
// Spike Test - Sudden Traffic Surge
// SHACKLES Symposium 2025-26
// ============================================
//
// Purpose: Test system recovery from viral traffic spikes
// Duration: ~6 minutes
// Users: 20 → 500 (sudden spike) → 20
// Use: Social media viral scenarios, registration opening
// ============================================

import { check, sleep, group } from 'k6';
import http from 'k6/http';
import { Counter, Rate, Trend } from 'k6/metrics';

import { 
  API_BASE,
  TEST_USERS,
  SPIKE_STAGES,
  login,
  authHeaders,
  generateTestUser,
  randomSleep
} from '../config.js';

// Custom metrics for spike analysis
const spikeErrors = new Counter('spike_errors');
const responseTimeSpike = new Trend('response_time_during_spike');
const recoveryMetric = new Trend('recovery_performance');
const requestsPerSecond = new Rate('requests_per_second');

// Spike test configuration
export const options = {
  stages: SPIKE_STAGES,
  thresholds: {
    'http_req_duration': ['p(95)<3000'], // Relaxed during spike
    'http_req_failed': ['rate<0.15'],     // Allow 15% failures during spike
    'checks': ['rate>0.80'],              // 80% success rate during spike
  },
};

let spikeStarted = false;
let spikeStartTime = 0;
let recoveryStartTime = 0;

export default function () {
  const currentVUs = __VU;
  
  // Detect spike start (when VUs jump significantly)
  if (!spikeStarted && currentVUs > 100) {
    spikeStarted = true;
    spikeStartTime = Date.now();
    console.log(`🔥 SPIKE STARTED at ${new Date().toISOString()}`);
  }
  
  // Detect recovery start (when VUs drop significantly)
  if (spikeStarted && currentVUs < 50 && recoveryStartTime === 0) {
    recoveryStartTime = Date.now();
    console.log(`📉 RECOVERY STARTED at ${new Date().toISOString()}`);
  }
  
  const behavior = Math.random();
  
  if (behavior < 0.5) {
    // 50% - New registrations (typical spike scenario)
    rapidRegistration();
  } else if (behavior < 0.8) {
    // 30% - Login attempts
    rapidLogin();
  } else {
    // 20% - Event browsing
    rapidBrowsing();
  }
  
  requestsPerSecond.add(1);
  randomSleep(0.2, 1); // Shorter delays during spike
}

function rapidRegistration() {
  group('Spike: Rapid Registration', () => {
    const user = generateTestUser();
    const startTime = Date.now();
    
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
      { 
        headers: { 'Content-Type': 'application/json' },
        timeout: '60s' // Longer timeout during spike
      }
    );
    
    const duration = Date.now() - startTime;
    
    const success = check(res, {
      'registration completes': (r) => r.status === 201 || r.status === 200,
      'response within 5s': (r) => r.timings.duration < 5000,
    });
    
    if (!success) {
      spikeErrors.add(1, { type: 'registration' });
    }
    
    if (spikeStarted && !recoveryStartTime) {
      responseTimeSpike.add(duration);
    } else if (recoveryStartTime) {
      recoveryMetric.add(duration);
    }
  });
}

function rapidLogin() {
  group('Spike: Rapid Login', () => {
    const startTime = Date.now();
    
    const res = http.post(
      `${API_BASE}/auth/login`,
      JSON.stringify({
        email: TEST_USERS.verified.email,
        password: TEST_USERS.verified.password
      }),
      { 
        headers: { 'Content-Type': 'application/json' },
        timeout: '60s'
      }
    );
    
    const duration = Date.now() - startTime;
    
    const success = check(res, {
      'login completes': (r) => r.status === 200 || r.status === 429,
      'response within 3s': (r) => r.timings.duration < 3000,
    });
    
    if (!success && res.status !== 429) {
      spikeErrors.add(1, { type: 'login' });
    }
    
    if (spikeStarted && !recoveryStartTime) {
      responseTimeSpike.add(duration);
    } else if (recoveryStartTime) {
      recoveryMetric.add(duration);
    }
    
    // If login successful, make a few quick requests
    if (res.status === 200 && res.json('token')) {
      const token = res.json('token');
      
      sleep(0.1);
      
      // Quick profile check
      http.get(`${API_BASE}/auth/me`, authHeaders(token));
      
      sleep(0.1);
      
      // Quick events check
      http.get(`${API_BASE}/events`, authHeaders(token));
    }
  });
}

function rapidBrowsing() {
  group('Spike: Rapid Browsing', () => {
    const token = login(TEST_USERS.verified.email, TEST_USERS.verified.password);
    if (!token) {
      spikeErrors.add(1, { type: 'auth_failed' });
      return;
    }
    
    // Rapid-fire requests
    const endpoints = [
      `${API_BASE}/events`,
      `${API_BASE}/workshops`,
      `${API_BASE}/events/category/technical`,
      `${API_BASE}/events/category/non-technical`,
    ];
    
    endpoints.forEach(endpoint => {
      const startTime = Date.now();
      
      const res = http.get(endpoint, {
        headers: { 'Authorization': `Bearer ${token}` },
        timeout: '60s'
      });
      
      const duration = Date.now() - startTime;
      
      const success = check(res, {
        'browse completes': (r) => r.status === 200 || r.status === 429,
      });
      
      if (!success && res.status !== 429) {
        spikeErrors.add(1, { type: 'browse' });
      }
      
      if (spikeStarted && !recoveryStartTime) {
        responseTimeSpike.add(duration);
      } else if (recoveryStartTime) {
        recoveryMetric.add(duration);
      }
      
      sleep(0.1);
    });
  });
}

export function handleSummary(data) {
  const spikePerformance = data.metrics.response_time_during_spike?.values.avg || 0;
  const recoveryPerformance = data.metrics.recovery_performance?.values.avg || 0;
  const errorRate = data.metrics.http_req_failed.values.rate;
  const maxVUs = data.metrics.vus_max.values.max;
  
  console.log('\n' + '='.repeat(60));
  console.log('SPIKE TEST RESULTS');
  console.log('='.repeat(60));
  console.log(`Peak Concurrent Users: ${maxVUs}`);
  console.log(`Total Requests: ${data.metrics.http_reqs.values.count}`);
  console.log(`Overall Error Rate: ${(errorRate * 100).toFixed(2)}%`);
  console.log(`Total Spike Errors: ${data.metrics.spike_errors?.values.count || 0}`);
  
  console.log('\nResponse Times:');
  console.log(`  Baseline (pre-spike): ${data.metrics.http_req_duration.values.avg.toFixed(2)}ms avg`);
  console.log(`  During Spike: ${spikePerformance.toFixed(2)}ms avg`);
  console.log(`  After Recovery: ${recoveryPerformance.toFixed(2)}ms avg`);
  console.log(`  P95: ${data.metrics.http_req_duration.values['p(95)'].toFixed(2)}ms`);
  console.log(`  P99: ${data.metrics.http_req_duration.values['p(99)'].toFixed(2)}ms`);
  console.log(`  Max: ${data.metrics.http_req_duration.values.max.toFixed(2)}ms`);
  
  console.log('\nSpike Analysis:');
  
  const degradation = spikePerformance / data.metrics.http_req_duration.values.avg;
  console.log(`  Performance Degradation: ${degradation.toFixed(2)}x slower during spike`);
  
  const recovered = recoveryPerformance < (spikePerformance * 1.2);
  console.log(`  Recovery Status: ${recovered ? '✅ System recovered' : '⚠️ Slow recovery'}`);
  
  if (errorRate < 0.05) {
    console.log(`  ✅ EXCELLENT - System handled spike with <5% errors`);
  } else if (errorRate < 0.10) {
    console.log(`  ✅ GOOD - System handled spike with <10% errors`);
  } else if (errorRate < 0.15) {
    console.log(`  ⚠️  ACCEPTABLE - System stressed during spike (${(errorRate * 100).toFixed(2)}% errors)`);
  } else {
    console.log(`  ❌ CRITICAL - System overwhelmed by spike (${(errorRate * 100).toFixed(2)}% errors)`);
  }
  
  console.log('\nRecommendations:');
  
  if (degradation > 5) {
    console.log(`  ⚠️  High degradation (${degradation.toFixed(2)}x) - Consider auto-scaling`);
  }
  
  if (!recovered) {
    console.log(`  ⚠️  Slow recovery - Check for resource leaks or queue buildup`);
  }
  
  if (errorRate > 0.10) {
    console.log(`  ⚠️  Implement queue system for registration bursts`);
    console.log(`  ⚠️  Add CDN for static assets`);
    console.log(`  ⚠️  Increase connection pool sizes`);
  }
  
  if (maxVUs >= 500 && errorRate < 0.10) {
    console.log(`  ✅ System can handle viral traffic scenarios`);
  }
  
  console.log('='.repeat(60) + '\n');
  
  return {
    'stdout': JSON.stringify({
      test: 'Spike Test',
      peak_users: maxVUs,
      metrics: {
        total_requests: data.metrics.http_reqs.values.count,
        error_rate: errorRate,
        spike_errors: data.metrics.spike_errors?.values.count || 0,
        response_times: {
          baseline: data.metrics.http_req_duration.values.avg,
          during_spike: spikePerformance,
          after_recovery: recoveryPerformance,
          p95: data.metrics.http_req_duration.values['p(95)'],
          p99: data.metrics.http_req_duration.values['p(99)'],
          max: data.metrics.http_req_duration.values.max,
        },
        degradation_factor: degradation,
        recovered: recovered,
      },
      recommendations: {
        needs_autoscaling: degradation > 5,
        needs_queue_system: errorRate > 0.10,
        can_handle_viral: maxVUs >= 500 && errorRate < 0.10,
      }
    }, null, 2),
  };
}
