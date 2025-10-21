// ============================================
// Payment Verification Load Test
// SHACKLES Symposium 2025-26
// ============================================

import { check, sleep, group } from 'k6';
import http from 'k6/http';
import { Rate, Trend, Counter } from 'k6/metrics';

import { 
  API_BASE, 
  TEST_USERS,
  LOAD_STAGES, 
  THRESHOLDS,
  login,
  authHeaders,
  generatePaymentData,
  randomSleep 
} from '../config.js';

// Custom metrics
const paymentUploadSuccess = new Rate('payment_upload_success');
const verificationSuccess = new Rate('verification_success');
const rejectionSuccess = new Rate('rejection_success');
const qrGenerationSuccess = new Rate('qr_generation_success');
const paymentsProcessed = new Counter('payments_processed');

// Test configuration
export const options = {
  stages: LOAD_STAGES,
  thresholds: {
    ...THRESHOLDS,
    'payment_upload_success': ['rate>0.95'],
    'verification_success': ['rate>0.99'],
    'http_req_duration{endpoint:payment}': ['p(95)<300'],
  },
};

export default function () {
  // Simulate different user types
  const isAdmin = Math.random() < 0.2; // 20% admin users
  const user = isAdmin ? TEST_USERS.admin : TEST_USERS.pending;
  
  // Login
  const token = login(user.email, user.password);
  if (!token) return;
  
  randomSleep(1, 2);
  
  if (isAdmin) {
    // ============================================
    // ADMIN WORKFLOW: Payment Verification
    // ============================================
    
    group('Admin Payment Verification', () => {
      // 1. Get Pending Payments
      group('Get Pending Payments', () => {
        const pendingRes = http.get(
          `${API_BASE}/admin/pending-payments`,
          authHeaders(token)
        );
        
        const hasPending = check(pendingRes, {
          'pending payments status is 200': (r) => r.status === 200,
          'pending payments returns list': (r) => Array.isArray(r.json('data')),
        });
        
        if (hasPending) {
          const payments = pendingRes.json('data');
          
          if (payments.length > 0) {
            randomSleep(1, 2);
            
            // Randomly verify or reject
            const payment = payments[0];
            const shouldVerify = Math.random() > 0.1; // 90% verify, 10% reject
            
            if (shouldVerify) {
              // 2a. Verify Payment
              group('Verify Payment', () => {
                const verifyRes = http.put(
                  `${API_BASE}/admin/verify-payment/${payment._id}`,
                  null,
                  authHeaders(token)
                );
                
                const verified = check(verifyRes, {
                  'verify payment status is 200': (r) => r.status === 200,
                  'verify returns success': (r) => r.json('success') === true,
                  'qr code generated': (r) => r.json('user.qrCode') !== undefined,
                });
                
                verificationSuccess.add(verified);
                qrGenerationSuccess.add(verified && verifyRes.json('user.qrCode') !== undefined);
                paymentsProcessed.add(1);
              });
            } else {
              // 2b. Reject Payment
              group('Reject Payment', () => {
                const rejectPayload = JSON.stringify({
                  rejectionReason: 'Payment proof unclear. Please upload a clear screenshot.',
                  transactionId: payment.transactionId || 'N/A'
                });
                
                const rejectRes = http.post(
                  `${API_BASE}/admin/reject-payment/${payment._id}`,
                  rejectPayload,
                  authHeaders(token)
                );
                
                const rejected = check(rejectRes, {
                  'reject payment status is 200': (r) => r.status === 200,
                  'reject returns success': (r) => r.json('success') === true,
                  'rejection email sent': (r) => r.json('message').includes('email'),
                });
                
                rejectionSuccess.add(rejected);
                paymentsProcessed.add(1);
              });
            }
          }
        }
      });
      
      randomSleep(1, 2);
      
      // 3. Get Payment Statistics
      group('Get Payment Stats', () => {
        const statsRes = http.get(
          `${API_BASE}/admin/payment-stats`,
          authHeaders(token)
        );
        
        check(statsRes, {
          'payment stats status is 200': (r) => r.status === 200,
          'stats returns data': (r) => r.json('data') !== undefined,
          'stats has total count': (r) => r.json('data.total') !== undefined,
        });
      });
      
      randomSleep(1, 2);
      
      // 4. Get Verified Payments List
      group('Get Verified Payments', () => {
        const verifiedRes = http.get(
          `${API_BASE}/admin/verified-payments`,
          authHeaders(token)
        );
        
        check(verifiedRes, {
          'verified payments status is 200': (r) => r.status === 200,
          'verified payments returns list': (r) => Array.isArray(r.json('data')),
        });
      });
    });
    
  } else {
    // ============================================
    // USER WORKFLOW: Payment Upload
    // ============================================
    
    group('User Payment Upload', () => {
      // 1. Get Current User (Check Payment Status)
      let currentUser;
      
      group('Check Payment Status', () => {
        const meRes = http.get(
          `${API_BASE}/auth/me`,
          authHeaders(token)
        );
        
        if (check(meRes, { 'get user success': (r) => r.status === 200 })) {
          currentUser = meRes.json('user');
        }
      });
      
      if (!currentUser) return;
      
      // Only upload if payment not verified
      if (currentUser.paymentStatus !== 'verified') {
        randomSleep(1, 2);
        
        // 2. Upload Payment Proof
        group('Upload Payment', () => {
          const paymentData = generatePaymentData(currentUser._id);
          const uploadPayload = JSON.stringify(paymentData);
          
          const uploadRes = http.post(
            `${API_BASE}/auth/upload-payment`,
            uploadPayload,
            authHeaders(token)
          );
          
          const uploaded = check(uploadRes, {
            'payment upload status is 200': (r) => r.status === 200,
            'payment upload returns success': (r) => r.json('success') === true,
            'payment status updated to pending': (r) => 
              r.json('user.paymentStatus') === 'pending' || 
              r.json('data.paymentStatus') === 'pending',
          });
          
          paymentUploadSuccess.add(uploaded);
        });
        
        randomSleep(1, 2);
        
        // 3. Verify Upload Successful
        group('Verify Upload', () => {
          const verifyRes = http.get(
            `${API_BASE}/auth/me`,
            authHeaders(token)
          );
          
          check(verifyRes, {
            'payment status is pending': (r) => 
              r.json('user.paymentStatus') === 'pending' ||
              r.json('user.paymentStatus') === 'verified',
            'payment proof exists': (r) => 
              r.json('user.paymentProof') !== undefined,
          });
        });
      } else {
        // User already verified - check QR code
        group('Check QR Code', () => {
          check(currentUser, {
            'verified user has qr code': () => currentUser.qrCode !== undefined,
            'verified user has participantId': () => currentUser.participantId !== undefined,
          });
        });
      }
    });
  }
  
  // Realistic think time
  randomSleep(2, 5);
}

export function handleSummary(data) {
  return {
    'stdout': JSON.stringify({
      test: 'Payment Verification Flow',
      metrics: {
        http_reqs: data.metrics.http_reqs.values.count,
        http_req_duration_p95: data.metrics.http_req_duration.values['p(95)'],
        http_req_failed: data.metrics.http_req_failed.values.rate,
        checks: data.metrics.checks.values.rate,
        payment_upload_success: data.metrics.payment_upload_success?.values.rate || 0,
        verification_success: data.metrics.verification_success?.values.rate || 0,
        rejection_success: data.metrics.rejection_success?.values.rate || 0,
        qr_generation_success: data.metrics.qr_generation_success?.values.rate || 0,
        payments_processed: data.metrics.payments_processed?.values.count || 0,
      }
    }, null, 2),
  };
}
