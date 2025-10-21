// ============================================
// Admin Dashboard Load Test
// SHACKLES Symposium 2025-26
// ============================================

import { check, sleep, group } from 'k6';
import http from 'k6/http';
import { Rate, Counter } from 'k6/metrics';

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
const dashboardLoadSuccess = new Rate('dashboard_load_success');
const exportSuccess = new Rate('export_success');
const bulkOperationSuccess = new Rate('bulk_operation_success');
const dataQueriesExecuted = new Counter('data_queries_executed');

// Test configuration
export const options = {
  stages: LOAD_STAGES,
  thresholds: {
    ...THRESHOLDS,
    'dashboard_load_success': ['rate>0.99'],
    'export_success': ['rate>0.95'],
    'http_req_duration{endpoint:dashboard}': ['p(95)<300'],
  },
};

export default function () {
  // Login as admin
  const token = login(TEST_USERS.admin.email, TEST_USERS.admin.password);
  if (!token) return;
  
  randomSleep(1, 2);
  
  group('Admin Dashboard Operations', () => {
    // ============================================
    // 1. Load Dashboard Statistics
    // ============================================
    
    group('Load Dashboard', () => {
      const dashboardRes = http.get(
        `${API_BASE}/admin/dashboard-stats`,
        {
          headers: { 'Authorization': `Bearer ${token}` },
          tags: { endpoint: 'dashboard' }
        }
      );
      
      const success = check(dashboardRes, {
        'dashboard status is 200': (r) => r.status === 200,
        'dashboard returns stats': (r) => r.json('data') !== undefined,
        'has total users': (r) => r.json('data.totalUsers') !== undefined,
        'has payment stats': (r) => r.json('data.paymentStats') !== undefined,
        'has event stats': (r) => r.json('data.eventStats') !== undefined,
      });
      
      dashboardLoadSuccess.add(success);
      dataQueriesExecuted.add(1);
    });
    
    randomSleep(1, 2);
    
    // ============================================
    // 2. Get All Users with Pagination
    // ============================================
    
    group('Get Users List', () => {
      const page = Math.floor(Math.random() * 5) + 1; // Random page 1-5
      const limit = 20;
      
      const usersRes = http.get(
        `${API_BASE}/admin/users?page=${page}&limit=${limit}`,
        authHeaders(token)
      );
      
      check(usersRes, {
        'users list status is 200': (r) => r.status === 200,
        'users list returns array': (r) => Array.isArray(r.json('data')),
        'pagination info present': (r) => r.json('pagination') !== undefined,
      });
      
      dataQueriesExecuted.add(1);
    });
    
    randomSleep(1, 2);
    
    // ============================================
    // 3. Search/Filter Users
    // ============================================
    
    group('Search Users', () => {
      const searchTerms = ['verified', 'pending', 'Computer', 'Engineering'];
      const searchTerm = searchTerms[Math.floor(Math.random() * searchTerms.length)];
      
      const searchRes = http.get(
        `${API_BASE}/admin/users?search=${searchTerm}`,
        authHeaders(token)
      );
      
      check(searchRes, {
        'search status is 200': (r) => r.status === 200,
        'search returns results': (r) => r.json('data') !== undefined,
      });
      
      dataQueriesExecuted.add(1);
    });
    
    randomSleep(1, 2);
    
    // ============================================
    // 4. Get Event Registrations
    // ============================================
    
    group('Get Event Registrations', () => {
      const regsRes = http.get(
        `${API_BASE}/admin/event-registrations`,
        authHeaders(token)
      );
      
      check(regsRes, {
        'event registrations status is 200': (r) => r.status === 200,
        'registrations list returned': (r) => Array.isArray(r.json('data')),
      });
      
      dataQueriesExecuted.add(1);
    });
    
    randomSleep(1, 2);
    
    // ============================================
    // 5. Get Accommodation Requests
    // ============================================
    
    group('Get Accommodations', () => {
      const accomRes = http.get(
        `${API_BASE}/admin/accommodations`,
        authHeaders(token)
      );
      
      check(accomRes, {
        'accommodations status is 200': (r) => r.status === 200,
        'accommodations list returned': (r) => r.json('data') !== undefined,
      });
      
      dataQueriesExecuted.add(1);
    });
    
    randomSleep(1, 2);
    
    // ============================================
    // 6. Get Contact Messages
    // ============================================
    
    group('Get Contact Messages', () => {
      const contactRes = http.get(
        `${API_BASE}/admin/contacts`,
        authHeaders(token)
      );
      
      check(contactRes, {
        'contacts status is 200': (r) => r.status === 200,
        'contacts list returned': (r) => r.json('data') !== undefined,
      });
      
      dataQueriesExecuted.add(1);
    });
    
    randomSleep(1, 2);
    
    // ============================================
    // 7. Export Data (CSV/Excel)
    // ============================================
    
    // Only 10% of admin sessions export data
    if (Math.random() < 0.1) {
      group('Export Data', () => {
        const exportType = Math.random() > 0.5 ? 'excel' : 'csv';
        const dataType = ['users', 'registrations', 'payments'][Math.floor(Math.random() * 3)];
        
        const exportRes = http.post(
          `${API_BASE}/admin/export/${exportType}`,
          JSON.stringify({ type: dataType }),
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            tags: { endpoint: 'export' }
          }
        );
        
        const exported = check(exportRes, {
          'export status is 200': (r) => r.status === 200,
          'export returns file': (r) => r.body.length > 0,
        });
        
        exportSuccess.add(exported);
      });
      
      randomSleep(2, 3);
    }
    
    // ============================================
    // 8. Bulk Email Operation
    // ============================================
    
    // Only 5% of admin sessions send bulk email
    if (Math.random() < 0.05) {
      group('Send Bulk Email', () => {
        const bulkEmailPayload = JSON.stringify({
          recipients: 'verified', // or 'all', 'pending'
          subject: 'Important Update - SHACKLES 2025-26',
          message: 'This is a test bulk email message.',
          isHTML: false
        });
        
        const bulkEmailRes = http.post(
          `${API_BASE}/admin/bulk-email`,
          bulkEmailPayload,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            tags: { endpoint: 'bulk-email' }
          }
        );
        
        const emailSent = check(bulkEmailRes, {
          'bulk email status is 200': (r) => r.status === 200,
          'email sent confirmation': (r) => r.json('success') === true,
        });
        
        bulkOperationSuccess.add(emailSent);
      });
      
      randomSleep(2, 3);
    }
    
    // ============================================
    // 9. Cache Management
    // ============================================
    
    group('Check Cache Stats', () => {
      const cacheRes = http.get(
        `${API_BASE}/admin/cache/stats`,
        authHeaders(token)
      );
      
      check(cacheRes, {
        'cache stats status is 200': (r) => r.status === 200,
        'cache stats returned': (r) => r.json('data') !== undefined,
      });
    });
    
    randomSleep(1, 2);
    
    // ============================================
    // 10. Multiple Stats Endpoints (Parallel Load)
    // ============================================
    
    group('Load All Stats', () => {
      const statsEndpoints = [
        `${API_BASE}/admin/payment-stats`,
        `${API_BASE}/admin/event-stats`,
        `${API_BASE}/admin/kit-distribution-stats`,
      ];
      
      statsEndpoints.forEach(endpoint => {
        const res = http.get(endpoint, authHeaders(token));
        check(res, { 'stats endpoint success': (r) => r.status === 200 });
        dataQueriesExecuted.add(1);
        sleep(0.5);
      });
    });
  });
  
  // Realistic admin session think time
  randomSleep(3, 7);
}

export function handleSummary(data) {
  return {
    'stdout': JSON.stringify({
      test: 'Admin Dashboard Operations',
      metrics: {
        http_reqs: data.metrics.http_reqs.values.count,
        http_req_duration_p95: data.metrics.http_req_duration.values['p(95)'],
        http_req_failed: data.metrics.http_req_failed.values.rate,
        checks: data.metrics.checks.values.rate,
        dashboard_load_success: data.metrics.dashboard_load_success.values.rate,
        export_success: data.metrics.export_success?.values.rate || 0,
        bulk_operation_success: data.metrics.bulk_operation_success?.values.rate || 0,
        data_queries_executed: data.metrics.data_queries_executed.values.count,
      }
    }, null, 2),
  };
}
