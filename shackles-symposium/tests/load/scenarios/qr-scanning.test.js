// ============================================
// QR Code Scanning Load Test
// SHACKLES Symposium 2025-26
// ============================================

import { check, sleep, group } from 'k6';
import http from 'k6/http';
import { Rate, Counter, Trend } from 'k6/metrics';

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
const qrScanSuccess = new Rate('qr_scan_success');
const kitIssuanceSuccess = new Rate('kit_issuance_success');
const invalidQRRate = new Rate('invalid_qr_rate');
const scansPerformed = new Counter('scans_performed');
const scanDuration = new Trend('scan_duration');

// Test configuration
export const options = {
  stages: LOAD_STAGES,
  thresholds: {
    ...THRESHOLDS,
    'qr_scan_success': ['rate>0.95'],
    'kit_issuance_success': ['rate>0.95'],
    'http_req_duration{endpoint:qr-scan}': ['p(95)<100', 'p(99)<200'],
    'scan_duration': ['p(95)<150'],
  },
};

// Simulate QR token (in reality from QR code)
function generateQRToken(participantId) {
  // This would be scanned from actual QR code
  // For testing, we'll use the participantId
  return participantId;
}

export default function () {
  // Admin/Coordinator scanning QR codes
  const token = login(TEST_USERS.admin.email, TEST_USERS.admin.password);
  if (!token) return;
  
  randomSleep(1, 2);
  
  group('QR Code Scanning Flow', () => {
    // ============================================
    // 1. Scan Valid QR Code (Verified User)
    // ============================================
    
    group('Scan Valid QR Code', () => {
      const scanStart = Date.now();
      const qrToken = generateQRToken(TEST_USERS.verified.participantId);
      
      const scanPayload = JSON.stringify({
        qrToken: qrToken,
        participantId: TEST_USERS.verified.participantId
      });
      
      const scanRes = http.post(
        `${API_BASE}/qr-scan/scan-qr`,
        scanPayload,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          tags: { endpoint: 'qr-scan' }
        }
      );
      
      const scanSuccess = check(scanRes, {
        'qr scan status is 200': (r) => r.status === 200,
        'qr scan returns user': (r) => r.json('user') !== undefined,
        'user is verified': (r) => r.json('user.paymentStatus') === 'verified',
        'participant id matches': (r) => 
          r.json('user.participantId') === TEST_USERS.verified.participantId,
        'scan timestamp recorded': (r) => r.json('attendance') !== undefined,
      });
      
      qrScanSuccess.add(scanSuccess);
      scansPerformed.add(1);
      
      const scanEnd = Date.now();
      scanDuration.add(scanEnd - scanStart);
    });
    
    randomSleep(0.5, 1);
    
    // ============================================
    // 2. Scan Invalid QR Code
    // ============================================
    
    group('Scan Invalid QR Code', () => {
      const invalidQR = `INVALID${Date.now()}`;
      
      const scanPayload = JSON.stringify({
        qrToken: invalidQR,
        participantId: invalidQR
      });
      
      const scanRes = http.post(
        `${API_BASE}/qr-scan/scan-qr`,
        scanPayload,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          tags: { endpoint: 'qr-scan' }
        }
      );
      
      const invalidDetected = check(scanRes, {
        'invalid qr returns error': (r) => r.status === 404 || r.status === 400,
        'error message provided': (r) => r.json('message') !== undefined,
      });
      
      invalidQRRate.add(!invalidDetected);
      scansPerformed.add(1);
    });
    
    randomSleep(0.5, 1);
    
    // ============================================
    // 3. Issue Kit to Participant
    // ============================================
    
    group('Issue Kit', () => {
      const kitPayload = JSON.stringify({
        participantId: TEST_USERS.verified.participantId,
        kitType: 'events', // or 'workshop'
        items: [
          'ID Card',
          'T-Shirt',
          'Lunch Coupon',
          'Brochure'
        ]
      });
      
      const kitRes = http.post(
        `${API_BASE}/qr-scan/issue-kit`,
        kitPayload,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          tags: { endpoint: 'issue-kit' }
        }
      );
      
      const kitIssued = check(kitRes, {
        'kit issue status is 200': (r) => r.status === 200 || r.status === 400, // 400 if already issued
        'kit issue returns data': (r) => r.json('data') !== undefined || r.json('message') !== undefined,
      });
      
      kitIssuanceSuccess.add(kitIssued);
    });
    
    randomSleep(0.5, 1);
    
    // ============================================
    // 4. Check Duplicate Kit Issuance
    // ============================================
    
    group('Prevent Duplicate Kit', () => {
      const kitPayload = JSON.stringify({
        participantId: TEST_USERS.verified.participantId,
        kitType: 'events'
      });
      
      const duplicateRes = http.post(
        `${API_BASE}/qr-scan/issue-kit`,
        kitPayload,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          tags: { endpoint: 'issue-kit' }
        }
      );
      
      check(duplicateRes, {
        'duplicate kit prevented': (r) => 
          r.status === 400 && r.json('message').toLowerCase().includes('already'),
      });
    });
    
    randomSleep(1, 2);
    
    // ============================================
    // 5. Get Attendance Records
    // ============================================
    
    group('Get Attendance Records', () => {
      const attendanceRes = http.get(
        `${API_BASE}/admin/attendances`,
        authHeaders(token)
      );
      
      check(attendanceRes, {
        'attendance records status is 200': (r) => r.status === 200,
        'attendance records returned': (r) => Array.isArray(r.json('data')),
      });
    });
    
    randomSleep(0.5, 1);
    
    // ============================================
    // 6. Get Kit Distribution Stats
    // ============================================
    
    group('Get Kit Distribution Stats', () => {
      const kitStatsRes = http.get(
        `${API_BASE}/admin/kit-distribution-stats`,
        authHeaders(token)
      );
      
      check(kitStatsRes, {
        'kit stats status is 200': (r) => r.status === 200,
        'kit stats has data': (r) => r.json('data') !== undefined,
      });
    });
    
    randomSleep(1, 2);
    
    // ============================================
    // 7. Bulk QR Scanning Simulation
    // ============================================
    
    group('Bulk Scanning', () => {
      // Simulate rapid consecutive scans
      for (let i = 0; i < 5; i++) {
        const qrToken = `SHGN${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
        
        const scanPayload = JSON.stringify({
          qrToken: qrToken,
          participantId: qrToken
        });
        
        const scanRes = http.post(
          `${API_BASE}/qr-scan/scan-qr`,
          scanPayload,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            tags: { endpoint: 'qr-scan', type: 'bulk' }
          }
        );
        
        scansPerformed.add(1);
        
        // Minimal delay between scans (realistic rapid scanning)
        sleep(0.1);
      }
    });
  });
  
  // Realistic think time between scanning sessions
  randomSleep(1, 3);
}

export function handleSummary(data) {
  return {
    'stdout': JSON.stringify({
      test: 'QR Code Scanning Flow',
      metrics: {
        http_reqs: data.metrics.http_reqs.values.count,
        http_req_duration_p95: data.metrics.http_req_duration.values['p(95)'],
        http_req_failed: data.metrics.http_req_failed.values.rate,
        checks: data.metrics.checks.values.rate,
        qr_scan_success: data.metrics.qr_scan_success.values.rate,
        kit_issuance_success: data.metrics.kit_issuance_success.values.rate,
        invalid_qr_rate: data.metrics.invalid_qr_rate.values.rate,
        scans_performed: data.metrics.scans_performed.values.count,
        avg_scan_duration: data.metrics.scan_duration.values.avg,
        p95_scan_duration: data.metrics.scan_duration.values['p(95)'],
      }
    }, null, 2),
  };
}
