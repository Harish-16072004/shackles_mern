const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const User = require('./src/models/User');

async function removeUserAndResetCount() {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error('MONGODB_URI or MONGO_URI not found in environment variables');
    }
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Find and display the user
    const user = await User.findOne({ participantId: 'SHGN001' });
    if (user) {
      console.log('\n📋 User found:');
      console.log('  Email:', user.email);
      console.log('  Name:', user.name);
      console.log('  Participant ID:', user.participantId);
      console.log('  Registration Type:', user.registrationType);
      console.log('  Payment Status:', user.paymentStatus);

      // Delete the user
      await User.deleteOne({ participantId: 'SHGN001' });
      console.log('\n✅ User SHGN001 deleted successfully');
    } else {
      console.log('\n❌ User SHGN001 not found');
    }

    // Check how many SHGN users remain
    const shgnUsers = await User.find({ participantId: { $regex: '^SHGN' } }).select('participantId email name');
    console.log('\n📊 Remaining SHGN (Both) users:', shgnUsers.length);
    if (shgnUsers.length > 0) {
      console.log('Users:');
      shgnUsers.forEach(u => {
        console.log(`  - ${u.participantId}: ${u.name} (${u.email})`);
      });
    }

    // Check all participant ID types
    const allUsers = await User.find({ participantId: { $exists: true } }).select('participantId registrationType');
    const stats = {
      SHGN: allUsers.filter(u => u.participantId.startsWith('SHGN')).length,
      SHEN: allUsers.filter(u => u.participantId.startsWith('SHEN')).length,
      SHWK: allUsers.filter(u => u.participantId.startsWith('SHWK')).length
    };
    
    console.log('\n📈 Participant ID Statistics:');
    console.log('  SHGN (Both):', stats.SHGN);
    console.log('  SHEN (General):', stats.SHEN);
    console.log('  SHWK (Workshop):', stats.SHWK);
    console.log('  Total:', stats.SHGN + stats.SHEN + stats.SHWK);

    console.log('\n� Next "both" registration will get ID: SHGN' + String(stats.SHGN + 1).padStart(3, '0'));

    mongoose.connection.close();
    console.log('\n✅ Done!');
  } catch (error) {
    console.error('❌ Error:', error);
    mongoose.connection.close();
    process.exit(1);
  }
}

removeUserAndResetCount();
