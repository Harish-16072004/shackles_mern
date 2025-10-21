// ============================================
// Event Registration Load Test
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
  SAMPLE_EVENTS,
  SAMPLE_WORKSHOPS,
  login,
  authHeaders,
  randomSleep,
  checkResponse 
} from '../config.js';

// Custom metrics
const eventRegistrationSuccess = new Rate('event_registration_success');
const workshopRegistrationSuccess = new Rate('workshop_registration_success');
const eventsViewed = new Counter('events_viewed');
const workshopsViewed = new Counter('workshops_viewed');

// Test configuration
export const options = {
  stages: LOAD_STAGES,
  thresholds: {
    ...THRESHOLDS,
    'event_registration_success': ['rate>0.95'],
    'http_req_duration{endpoint:events}': ['p(95)<150'],
    'http_req_duration{endpoint:register-event}': ['p(95)<250'],
  },
};

export default function () {
  // Login as verified user (only verified users can register for events)
  const token = login(TEST_USERS.verified.email, TEST_USERS.verified.password);
  if (!token) return;
  
  randomSleep(1, 2);
  
  group('Event Browsing and Registration', () => {
    let allEvents = [];
    let allWorkshops = [];
    
    // ============================================
    // 1. Browse All Events
    // ============================================
    
    group('Get All Events', () => {
      const eventsRes = http.get(
        `${API_BASE}/events`,
        {
          headers: { 'Authorization': `Bearer ${token}` },
          tags: { endpoint: 'events' }
        }
      );
      
      const success = check(eventsRes, {
        'events status is 200': (r) => r.status === 200,
        'events returns list': (r) => Array.isArray(r.json('data')),
        'events list not empty': (r) => r.json('data').length > 0,
      });
      
      if (success) {
        allEvents = eventsRes.json('data');
        eventsViewed.add(allEvents.length);
      }
    });
    
    randomSleep(1, 2);
    
    // ============================================
    // 2. Browse Events by Category
    // ============================================
    
    const categories = ['technical', 'non-technical', 'special'];
    const randomCategory = categories[Math.floor(Math.random() * categories.length)];
    
    group(`Get ${randomCategory} Events`, () => {
      const categoryRes = http.get(
        `${API_BASE}/events/category/${randomCategory}`,
        {
          headers: { 'Authorization': `Bearer ${token}` },
          tags: { endpoint: 'events' }
        }
      );
      
      check(categoryRes, {
        'category events status is 200': (r) => r.status === 200,
        'category events returns list': (r) => Array.isArray(r.json('data')),
        'all events match category': (r) => {
          const events = r.json('data');
          return events.every(e => e.category === randomCategory);
        },
      });
    });
    
    randomSleep(1, 2);
    
    // ============================================
    // 3. View Single Event Details
    // ============================================
    
    if (allEvents.length > 0) {
      const randomEvent = allEvents[Math.floor(Math.random() * allEvents.length)];
      
      group('View Event Details', () => {
        const eventRes = http.get(
          `${API_BASE}/events/${randomEvent._id}`,
          {
            headers: { 'Authorization': `Bearer ${token}` },
            tags: { endpoint: 'events' }
          }
        );
        
        check(eventRes, {
          'event details status is 200': (r) => r.status === 200,
          'event data returned': (r) => r.json('data') !== undefined,
          'event id matches': (r) => r.json('data._id') === randomEvent._id,
        });
      });
      
      randomSleep(1, 2);
      
      // ============================================
      // 4. Register for Event
      // ============================================
      
      group('Register for Event', () => {
        const registerPayload = JSON.stringify({
          eventId: randomEvent._id,
          eventType: randomEvent.category
        });
        
        const registerRes = http.post(
          `${API_BASE}/events/register`,
          registerPayload,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            tags: { endpoint: 'register-event' }
          }
        );
        
        // Could be success or already registered
        const registered = check(registerRes, {
          'event registration response valid': (r) => 
            r.status === 200 || r.status === 201 || r.status === 400,
          'registration returns message': (r) => r.json('message') !== undefined,
        });
        
        eventRegistrationSuccess.add(registered);
      });
    }
    
    randomSleep(1, 2);
    
    // ============================================
    // 5. Browse Workshops
    // ============================================
    
    group('Get All Workshops', () => {
      const workshopsRes = http.get(
        `${API_BASE}/workshops`,
        {
          headers: { 'Authorization': `Bearer ${token}` },
          tags: { endpoint: 'workshops' }
        }
      );
      
      const success = check(workshopsRes, {
        'workshops status is 200': (r) => r.status === 200,
        'workshops returns list': (r) => Array.isArray(r.json('data')),
      });
      
      if (success) {
        allWorkshops = workshopsRes.json('data');
        workshopsViewed.add(allWorkshops.length);
      }
    });
    
    randomSleep(1, 2);
    
    // ============================================
    // 6. View Workshop Details and Register
    // ============================================
    
    if (allWorkshops.length > 0) {
      const randomWorkshop = allWorkshops[Math.floor(Math.random() * allWorkshops.length)];
      
      group('View Workshop Details', () => {
        const workshopRes = http.get(
          `${API_BASE}/workshops/${randomWorkshop._id}`,
          {
            headers: { 'Authorization': `Bearer ${token}` },
            tags: { endpoint: 'workshops' }
          }
        );
        
        check(workshopRes, {
          'workshop details status is 200': (r) => r.status === 200,
          'workshop data returned': (r) => r.json('data') !== undefined,
        });
      });
      
      randomSleep(1, 2);
      
      group('Register for Workshop', () => {
        const registerPayload = JSON.stringify({
          workshopId: randomWorkshop._id
        });
        
        const registerRes = http.post(
          `${API_BASE}/workshops/register`,
          registerPayload,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            tags: { endpoint: 'register-workshop' }
          }
        );
        
        const registered = check(registerRes, {
          'workshop registration response valid': (r) => 
            r.status === 200 || r.status === 201 || r.status === 400,
        });
        
        workshopRegistrationSuccess.add(registered);
      });
    }
    
    randomSleep(1, 2);
    
    // ============================================
    // 7. Get User's Registrations
    // ============================================
    
    group('Get My Registrations', () => {
      const myRegsRes = http.get(
        `${API_BASE}/events/my-registrations`,
        authHeaders(token)
      );
      
      check(myRegsRes, {
        'my registrations status is 200': (r) => r.status === 200,
        'my registrations returns list': (r) => Array.isArray(r.json('data')),
      });
    });
  });
  
  // Realistic think time
  randomSleep(2, 5);
}

export function handleSummary(data) {
  return {
    'stdout': JSON.stringify({
      test: 'Event Registration Flow',
      metrics: {
        http_reqs: data.metrics.http_reqs.values.count,
        http_req_duration_p95: data.metrics.http_req_duration.values['p(95)'],
        http_req_failed: data.metrics.http_req_failed.values.rate,
        checks: data.metrics.checks.values.rate,
        event_registration_success: data.metrics.event_registration_success.values.rate,
        workshop_registration_success: data.metrics.workshop_registration_success?.values.rate || 0,
        events_viewed: data.metrics.events_viewed.values.count,
        workshops_viewed: data.metrics.workshops_viewed?.values.count || 0,
      }
    }, null, 2),
  };
}
