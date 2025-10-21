const request = require('supertest');
const app = require('../../../backend/src/server');
const Event = require('../../../backend/src/models/Event');
const EventRegistration = require('../../../backend/src/models/EventRegistration');
const { createUserWithToken, createVerifiedUserWithToken } = require('../helpers');

describe('Events API Tests', () => {
  let userToken, userId;
  let verifiedUserToken, verifiedUserId;
  let testEvent;

  beforeEach(async () => {
    // Create regular user (pending payment)
    const user = await createUserWithToken({ email: 'eventuser@example.com' });
    userToken = user.token;
    userId = user.user._id;

    // Create verified user
    const verifiedUser = await createVerifiedUserWithToken();
    verifiedUserToken = verifiedUser.token;
    verifiedUserId = verifiedUser.user._id;

    // Create test event
    testEvent = await Event.create({
      name: 'Test Technical Event',
      description: 'Test event description',
      category: 'technical',
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      registrationDeadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      venue: 'Test Venue',
      maxParticipants: 100,
      registeredParticipants: 0,
    });
  });

  describe('GET /api/events', () => {
    it('should get all events', async () => {
      const response = await request(app)
        .get('/api/events')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    it('should filter events by category', async () => {
      await Event.create({
        name: 'Non-Technical Event',
        description: 'Non-tech description',
        category: 'non-technical',
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        registrationDeadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        venue: 'Test Venue',
      });

      const response = await request(app)
        .get('/api/events?category=technical')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.every(e => e.category === 'technical')).toBe(true);
    });
  });

  describe('GET /api/events/:id', () => {
    it('should get event by ID', async () => {
      const response = await request(app)
        .get(`/api/events/${testEvent._id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(testEvent.name);
    });

    it('should return 404 for non-existent event', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .get(`/api/events/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/events/:id/register', () => {
    it('should register verified user for event', async () => {
      const response = await request(app)
        .post(`/api/events/${testEvent._id}/register`)
        .set('Authorization', `Bearer ${verifiedUserToken}`)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.event.toString()).toBe(testEvent._id.toString());
    });

    it('should not register user with pending payment', async () => {
      const response = await request(app)
        .post(`/api/events/${testEvent._id}/register`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    it('should not allow duplicate registration', async () => {
      // Register once
      await EventRegistration.create({
        user: verifiedUserId,
        event: testEvent._id,
      });

      // Try again
      const response = await request(app)
        .post(`/api/events/${testEvent._id}/register`)
        .set('Authorization', `Bearer ${verifiedUserToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .post(`/api/events/${testEvent._id}/register`)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/events/my-registrations', () => {
    it('should get user registered events', async () => {
      await EventRegistration.create({
        user: verifiedUserId,
        event: testEvent._id,
      });

      const response = await request(app)
        .get('/api/events/my-registrations')
        .set('Authorization', `Bearer ${verifiedUserToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .get('/api/events/my-registrations')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});
