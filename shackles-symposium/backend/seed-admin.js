const mongoose = require('mongoose');
const User = require('./src/models/User');
require('dotenv').config();

const adminUser = {
  name: 'Admin User',
  email: 'admin@shackles.com',
  password: 'admin@123', // Password
  phone: '9999999999',
  college: 'ACGCET',
  department: 'Mechanical',
  year: '4',
  collegeLocation: 'Karaikudi',
  role: 'admin',
  isVerified: true,
  registrationType: 'both',
  paymentStatus: 'verified', 
  transactionId: 'ADMIN_ACCESS_GRANT'
};

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Validating admin access...');

    const userExists = await User.findOne({ email: adminUser.email });
    if (userExists) {
      console.log('Admin user already exists.');
      // Update password just in case
      userExists.password = adminUser.password;
      await userExists.save();
      console.log('Admin credentials updated.');
    } else {
      await User.create(adminUser);
      console.log('Admin user created successfully.');
    }

    console.log('\nAdmin Access Credentials:');
    console.log('Email: ' + adminUser.email);
    console.log('Password: ' + adminUser.password);
    
    process.exit();
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();
