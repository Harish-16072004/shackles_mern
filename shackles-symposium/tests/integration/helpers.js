const User = require('../../backend/src/models/User');

/**
 * Create a test user and return user object with JWT token
 */
exports.createUserWithToken = async (userData = {}) => {
  const defaultData = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'Test@123',
    phone: '9876543210',
    college: 'Test College',
    year: '3',
    department: 'Computer Science',
  };

  const user = await User.create({ ...defaultData, ...userData });
  const token = user.getSignedJwtToken();

  return { user, token };
};

/**
 * Create an admin user and return user object with JWT token
 */
exports.createAdminWithToken = async () => {
  return exports.createUserWithToken({
    name: 'Admin User',
    email: 'admin@test.com',
    role: 'admin',
  });
};

/**
 * Create a verified user (payment verified) and return user object with JWT token
 */
exports.createVerifiedUserWithToken = async () => {
  return exports.createUserWithToken({
    name: 'Verified User',
    email: 'verified@test.com',
    paymentStatus: 'verified',
    participantId: 'SHGN999',
  });
};
