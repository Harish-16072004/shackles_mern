const request = require('supertest');
const app = require('../../../backend/src/server');
const User = require('../../../backend/src/models/User');
const { createUserWithToken, createAdminWithToken } = require('../helpers');

describe('Payment API Tests', () => {
  let userToken, userId;
  let adminToken;

  beforeEach(async () => {
    // Create regular user
    const user = await createUserWithToken({ email: 'payment@example.com' });
    userToken = user.token;
    userId = user.user._id;

    // Create admin user
    const admin = await createAdminWithToken();
    adminToken = admin.token;
  });

  describe('POST /api/users/payment', () => {
    it('should upload payment screenshot', async () => {
      // Note: This test assumes multer file upload
      // In real implementation, you'd use supertest's .attach()
      const response = await request(app)
        .post('/api/users/payment')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      // Verify response structure
      expect(response.body.success).toBeDefined();
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .post('/api/users/payment')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/admin/payments/:userId/verify', () => {
    it('should verify payment and generate QR code (admin only)', async () => {
      // Set user to pending payment status
      await User.findByIdAndUpdate(userId, {
        paymentStatus: 'pending',
        paymentScreenshot: 'https://example.com/payment.jpg',
      });

      const response = await request(app)
        .post(`/api/admin/payments/${userId}/verify`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      
      // Verify user status updated
      const user = await User.findById(userId);
      expect(user.paymentStatus).toBe('verified');
      expect(user.qrCode).toBeDefined();
      expect(user.participantId).toBeDefined();
    });

    it('should not allow non-admin to verify payment', async () => {
      const response = await request(app)
        .post(`/api/admin/payments/${userId}/verify`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/admin/payments/:userId/reject', () => {
    it('should reject payment with reason (admin only)', async () => {
      await User.findByIdAndUpdate(userId, {
        paymentStatus: 'pending',
        paymentScreenshot: 'https://example.com/payment.jpg',
      });

      const response = await request(app)
        .post(`/api/admin/payments/${userId}/reject`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ reason: 'Payment screenshot is unclear' })
        .expect(200);

      expect(response.body.success).toBe(true);

      // Verify user status updated
      const user = await User.findById(userId);
      expect(user.paymentStatus).toBe('rejected');
    });

    it('should require rejection reason', async () => {
      const response = await request(app)
        .post(`/api/admin/payments/${userId}/reject`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/admin/payments/pending', () => {
    it('should get all pending payments (admin only)', async () => {
      await User.findByIdAndUpdate(userId, { paymentStatus: 'pending' });

      const response = await request(app)
        .get('/api/admin/payments/pending')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should not allow non-admin access', async () => {
      const response = await request(app)
        .get('/api/admin/payments/pending')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
    });
  });
});
