// Quick Database Check Script
// Run: node backend/check-events.js

const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB Connected\n');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const eventSchema = new mongoose.Schema({
  name: String,
  description: String,
  category: String,
  coordinators: [{
    name: String,
    phone: String,
    email: String
  }],
  coordinator: {
    name: String,
    phone: String
  }
}, { timestamps: true });

const Event = mongoose.model('Event', eventSchema);

const checkEvents = async () => {
  try {
    console.log('📊 Checking Technical Events in Database...\n');
    
    const events = await Event.find({ category: 'technical' });
    
    if (events.length === 0) {
      console.log('⚠️  NO TECHNICAL EVENTS FOUND IN DATABASE');
      console.log('   This means the frontend is using static fallback data.\n');
      return;
    }
    
    console.log(`Found ${events.length} technical events:\n`);
    
    events.forEach((event, index) => {
      console.log(`${index + 1}. ${event.name}`);
      
      // Check both coordinator formats
      if (event.coordinators && event.coordinators.length > 0) {
        console.log(`   Coordinator: ${event.coordinators[0].name} (${event.coordinators[0].phone})`);
      } else if (event.coordinator) {
        console.log(`   Coordinator: ${event.coordinator.name} (${event.coordinator.phone})`);
      } else {
        console.log(`   Coordinator: NOT SET`);
      }
      console.log('');
    });
    
    console.log('\n🔍 Expected coordinators (from screenshot):');
    console.log('   1. MECH SHOWDOWN → Shobith (+91 8098726547)');
    console.log('   2. BRAIN BUSTERS ARENA → Jeffery Shakil (+91 8778531340)');
    console.log('   3. DIMENSIONS FORGE → Praveen (+91 9514585887)');
    console.log('   4. SKY SHOT → Vignesh (+91 9361428799)');
    
  } catch (error) {
    console.error('❌ Error checking events:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
};

const main = async () => {
  await connectDB();
  await checkEvents();
};

main();
