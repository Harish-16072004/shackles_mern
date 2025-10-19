const mongoose = require('mongoose');
require('dotenv').config();

// MongoDB connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

// User Schema
const userSchema = new mongoose.Schema({}, { strict: false });
const User = mongoose.model('User', userSchema);

// Registration Schema
const registrationSchema = new mongoose.Schema({}, { strict: false });
const Registration = mongoose.model('Registration', registrationSchema);

// Event Registration Schema
const eventRegistrationSchema = new mongoose.Schema({}, { strict: false });
const EventRegistration = mongoose.model('EventRegistration', eventRegistrationSchema);

// Accommodation Schema
const accommodationSchema = new mongoose.Schema({}, { strict: false });
const Accommodation = mongoose.model('Accommodation', accommodationSchema);

// Clear all registrations
const clearRegistrations = async () => {
  try {
    await connectDB();

    console.log('\n🗑️  Starting database cleanup...\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    // Count before deletion
    const userCount = await User.countDocuments({ role: { $ne: 'admin' } });
    const registrationCount = await Registration.countDocuments();
    const eventRegCount = await EventRegistration.countDocuments();
    const accommodationCount = await Accommodation.countDocuments();

    console.log('\n📊 Current Database Status:');
    console.log(`   Users (non-admin): ${userCount}`);
    console.log(`   Registrations: ${registrationCount}`);
    console.log(`   Event Registrations: ${eventRegCount}`);
    console.log(`   Accommodations: ${accommodationCount}`);
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    // Confirm deletion
    console.log('\n⚠️  WARNING: This will DELETE all registrations!');
    console.log('   Admin users will be preserved.\n');

    // Delete all non-admin users
    const deletedUsers = await User.deleteMany({ role: { $ne: 'admin' } });
    console.log(`✅ Deleted ${deletedUsers.deletedCount} non-admin users`);

    // Delete all registrations
    const deletedRegistrations = await Registration.deleteMany({});
    console.log(`✅ Deleted ${deletedRegistrations.deletedCount} registrations`);

    // Delete all event registrations
    const deletedEventRegs = await EventRegistration.deleteMany({});
    console.log(`✅ Deleted ${deletedEventRegs.deletedCount} event registrations`);

    // Delete all accommodations
    const deletedAccommodations = await Accommodation.deleteMany({});
    console.log(`✅ Deleted ${deletedAccommodations.deletedCount} accommodations`);

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n🎉 Database Cleanup Complete!');
    console.log('\n📊 New Database Status:');
    
    // Count after deletion
    const remainingUsers = await User.countDocuments();
    const remainingAdmins = await User.countDocuments({ role: 'admin' });
    
    console.log(`   Total Users: ${remainingUsers} (${remainingAdmins} admins)`);
    console.log(`   Registrations: 0`);
    console.log(`   Event Registrations: 0`);
    console.log(`   Accommodations: 0`);
    
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n✨ Your production website is ready for fresh registrations!');
    console.log('\n🔐 Admin accounts preserved:');
    
    // List admin users
    const admins = await User.find({ role: 'admin' }, 'name email');
    admins.forEach(admin => {
      console.log(`   • ${admin.name} (${admin.email})`);
    });
    
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error during cleanup:', error.message);
    process.exit(1);
  }
};

// Run the cleanup
clearRegistrations();
