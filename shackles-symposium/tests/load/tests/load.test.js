// ============================================
// Load Test - Realistic User Load
// SHACKLES Symposium 2025-26
// ============================================
//
// Purpose: Simulate realistic symposium day traffic
// Duration: ~7 minutes
// Users: Ramps from 10 to 100 concurrent users
// Use: Performance baseline, capacity planning
// ============================================

import { check, sleep, group } from 'k6';
import http from 'k6/http';
import { Counter, Rate, Trend } from 'k6/metrics';

import { 
  API_BASE,
  TEST_USERS,
  LOAD_STAGES,
  THRESHOLDS,
  login,
  authHeaders,
  generateTestUser,
  randomSleep
} from '../config.js';

// Custom metrics
const userRegistrations = new Counter('user_registrations');
const eventRegistrations = new Counter('event_registrations');
const paymentUploads = new Counter('payment_uploads');
const qrScans = new Counter('qr_scans');
const userSessions = new Trend('user_session_duration');

// Load test configuration
export const options = {
  stages: LOAD_STAGES,
  thresholds: THRESHOLDS,
};

export default function () {
  const sessionStart = Date.now();
  
  // Simulate different user behaviors based on probability
  const behavior = Math.random();
  
  if (behavior < 0.3) {
    // 30% - New user registration flow
    newUserFlow();
  } else if (behavior < 0.6) {
    // 30% - Existing user browsing events
    existingUserFlow();
  } else if (behavior < 0.8) {
    // 20% - Admin verification workflow
    adminFlow();
  } else {
    // 20% - QR scanning at event
    qrScanningFlow();
  }
  
  const sessionEnd = Date.now();
  userSessions.add(sessionEnd - sessionStart);
  
  randomSleep(1, 3);
}

// ============================================
// User Flow Functions
// ============================================

function newUserFlow() {
  group('New User Registration Flow', () => {
    const user = generateTestUser();
    
    // 1. Register
    const registerRes = http.post(
      `${API_BASE}/auth/register`,
      JSON.stringify({
        name: user.name,
        email: user.email,
        password: user.password,
        phone: user.phone,
        college: user.college,
        department: user.department,
        year: user.year,
        registrationType: user.registrationType,
        accommodationRequired: user.accommodationRequired
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );
    
    if (check(registerRes, { 'registration success': (r) => r.status === 201 })) {
      userRegistrations.add(1);
      const token = registerRes.json('token');
      
      randomSleep(2, 4);
      
      // 2. Browse events
      http.get(`${API_BASE}/events`, authHeaders(token));
      
      randomSleep(1, 2);
      
      // 3. Browse workshops
      http.get(`${API_BASE}/workshops`, authHeaders(token));
      
      randomSleep(2, 3);
      
      // 4. Upload payment (50% of new users)
      if (Math.random() > 0.5) {
        const paymentRes = http.post(
          `${API_BASE}/auth/upload-payment`,
          JSON.stringify({
            transactionId: `TXN${Date.now()}`,
            amount: 500,
            paymentProof: 'data:image/png;base64,test'
          }),
          authHeaders(token)
        );
        
        if (check(paymentRes, { 'payment upload success': (r) => r.status === 200 })) {
          paymentUploads.add(1);
        }
      }
    }
  });
}

function existingUserFlow() {
  group('Existing User Flow', () => {
    const token = login(TEST_USERS.verified.email, TEST_USERS.verified.password);
    if (!token) return;
    
    randomSleep(1, 2);
    
    // 1. Check profile
    http.get(`${API_BASE}/auth/me`, authHeaders(token));
    
    randomSleep(1, 2);
    
    // 2. Browse events by category
    const categories = ['technical', 'non-technical', 'special'];
    const category = categories[Math.floor(Math.random() * categories.length)];
    
    http.get(`${API_BASE}/events/category/${category}`, authHeaders(token));
    
    randomSleep(2, 3);
    
    // 3. View specific event
    const eventsRes = http.get(`${API_BASE}/events`, authHeaders(token));
    
    if (eventsRes.status === 200 && eventsRes.json('data').length > 0) {
      const events = eventsRes.json('data');
      const event = events[Math.floor(Math.random() * events.length)];
      
      http.get(`${API_BASE}/events/${event._id}`, authHeaders(token));
      
      randomSleep(2, 3);
      
      // 4. Register for event
      const registerRes = http.post(
        `${API_BASE}/events/register`,
        JSON.stringify({
          eventId: event._id,
          eventType: event.category
        }),
        authHeaders(token)
      );
      
      if (check(registerRes, { 'event registration success': (r) => r.status === 200 || r.status === 201 })) {
        eventRegistrations.add(1);
      }
    }
    
    randomSleep(1, 2);
    
    // 5. Check registrations
    http.get(`${API_BASE}/events/my-registrations`, authHeaders(token));
  });
}

function adminFlow() {
  group('Admin Verification Flow', () => {
    const token = login(TEST_USERS.admin.email, TEST_USERS.admin.password);
    if (!token) return;
    
    randomSleep(1, 2);
    
    // 1. Load dashboard
    http.get(`${API_BASE}/admin/dashboard-stats`, authHeaders(token));
    
    randomSleep(1, 2);
    
    // 2. Get pending payments
    const pendingRes = http.get(`${API_BASE}/admin/pending-payments`, authHeaders(token));
    
    if (pendingRes.status === 200) {
      const payments = pendingRes.json('data');
      
      if (payments.length > 0) {
        randomSleep(2, 3);
        
        // 3. Verify a payment
        const payment = payments[0];
        http.put(
          `${API_BASE}/admin/verify-payment/${payment._id}`,
          null,
          authHeaders(token)
        );
      }
    }
    
    randomSleep(1, 2);
    
    // 4. Check payment stats
    http.get(`${API_BASE}/admin/payment-stats`, authHeaders(token));
    
    randomSleep(1, 2);
    
    // 5. View users
    http.get(`${API_BASE}/admin/users?page=1&limit=20`, authHeaders(token));
  });
}

function qrScanningFlow() {
  group('QR Scanning Flow', () => {
    const token = login(TEST_USERS.admin.email, TEST_USERS.admin.password);
    if (!token) return;
    
    // Simulate rapid QR scanning
    for (let i = 0; i < 3; i++) {
      const scanRes = http.post(
        `${API_BASE}/qr-scan/scan-qr`,
        JSON.stringify({
          qrToken: TEST_USERS.verified.participantId,
          participantId: TEST_USERS.verified.participantId
        }),
        authHeaders(token)
      );
      
      if (check(scanRes, { 'qr scan success': (r) => r.status === 200 })) {
        qrScans.add(1);
      }
      
      sleep(0.5); // Quick successive scans
    }
    
    randomSleep(1, 2);
    
    // Check attendance records
    http.get(`${API_BASE}/admin/attendances`, authHeaders(token));
  });
}

export function handleSummary(data) {
  console.log('\n' + '='.repeat(60));
  console.log('LOAD TEST RESULTS');
  console.log('='.repeat(60));
  console.log(`Total Requests: ${data.metrics.http_reqs.values.count}`);
  console.log(`Success Rate: ${(data.metrics.checks.values.rate * 100).toFixed(2)}%`);
  console.log(`Failed Requests: ${(data.metrics.http_req_failed.values.rate * 100).toFixed(2)}%`);
  console.log('\nResponse Times:');
  console.log(`  Average: ${data.metrics.http_req_duration.values.avg.toFixed(2)}ms`);
  console.log(`  P95: ${data.metrics.http_req_duration.values['p(95)'].toFixed(2)}ms`);
  console.log(`  P99: ${data.metrics.http_req_duration.values['p(99)'].toFixed(2)}ms`);
  console.log(`  Max: ${data.metrics.http_req_duration.values.max.toFixed(2)}ms`);
  console.log('\nUser Activity:');
  console.log(`  Registrations: ${data.metrics.user_registrations?.values.count || 0}`);
  console.log(`  Event Registrations: ${data.metrics.event_registrations?.values.count || 0}`);
  console.log(`  Payment Uploads: ${data.metrics.payment_uploads?.values.count || 0}`);
  console.log(`  QR Scans: ${data.metrics.qr_scans?.values.count || 0}`);
  console.log(`  Avg Session: ${data.metrics.user_session_duration?.values.avg.toFixed(2)}ms`);
  console.log('\nConcurrency:');
  console.log(`  Max VUs: ${data.metrics.vus_max.values.max}`);
  console.log('='.repeat(60) + '\n');
  
  return {
    'stdout': JSON.stringify({
      test: 'Load Test',
      metrics: {
        total_requests: data.metrics.http_reqs.values.count,
        success_rate: data.metrics.checks.values.rate,
        failed_rate: data.metrics.http_req_failed.values.rate,
        response_times: {
          avg: data.metrics.http_req_duration.values.avg,
          p95: data.metrics.http_req_duration.values['p(95)'],
          p99: data.metrics.http_req_duration.values['p(99)'],
          max: data.metrics.http_req_duration.values.max,
        },
        user_activity: {
          registrations: data.metrics.user_registrations?.values.count || 0,
          event_registrations: data.metrics.event_registrations?.values.count || 0,
          payment_uploads: data.metrics.payment_uploads?.values.count || 0,
          qr_scans: data.metrics.qr_scans?.values.count || 0,
        },
        max_vus: data.metrics.vus_max.values.max,
      }
    }, null, 2),
  };
}
