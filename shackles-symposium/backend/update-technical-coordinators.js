require('dotenv').config();
const mongoose = require('mongoose');

// MongoDB connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

// Event Schema (simplified for update)
const eventSchema = new mongoose.Schema({
  name: String,
  category: String,
  coordinators: [{
    name: String,
    phone: String,
    email: String
  }]
}, { timestamps: true });

const Event = mongoose.model('Event', eventSchema);

// Coordinator updates mapping (case-insensitive matching)
const coordinatorUpdates = {
  'innovation duel': {
    name: 'MOGITH',
    phone: '+91 6374763740'
  },
  'brain busters arena': {
    name: 'JEFFERY SHAKIL',
    phone: '+91 8778531340'
  },
  'dimensions forge': {
    name: 'KUMARAN',
    phone: '+91 9940518112'
  },
  'sky shot': {
    name: 'MUTHUVEL',
    phone: '+91 7904876985'
  },
  'engine gamble': {
    name: 'HARIPRASATH',
    phone: '+91 9626583898'
  },
  'mech showdown': {
    name: 'ANEES AHAMED',
    phone: '+91 9486213899'
  }
};

// Update function
const updateCoordinators = async () => {
  try {
    await connectDB();
    
    console.log('\n📝 Updating Technical Event Coordinators...\n');
    
    for (const [eventName, coordinator] of Object.entries(coordinatorUpdates)) {
      const result = await Event.updateOne(
        { 
          name: { $regex: new RegExp(`^${eventName}$`, 'i') }, // Case-insensitive match
          category: 'technical'
        },
        {
          $set: {
            coordinators: [{
              name: coordinator.name,
              phone: coordinator.phone,
              email: '' // You can add email if needed
            }]
          }
        }
      );
      
      if (result.modifiedCount > 0) {
        console.log(`✅ Updated ${eventName.toUpperCase()} → ${coordinator.name} (${coordinator.phone})`);
      } else if (result.matchedCount > 0) {
        console.log(`ℹ️  ${eventName.toUpperCase()} already has correct coordinator`);
      } else {
        console.log(`⚠️  ${eventName.toUpperCase()} not found in database`);
      }
    }
    
    console.log('\n✅ All coordinator updates completed!\n');
    
    // Verify the updates
    console.log('📋 Verifying updates...\n');
    const events = await Event.find({ category: 'technical' }).sort({ name: 1 });
    
    events.forEach((event, index) => {
      console.log(`${index + 1}. ${event.name}`);
      console.log(`   → ${event.coordinators[0]?.name || 'No coordinator'} (${event.coordinators[0]?.phone || 'No phone'})`);
    });
    
  } catch (error) {
    console.error('❌ Error updating coordinators:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('\n✅ Database connection closed');
    process.exit(0);
  }
};

// Run the update
updateCoordinators();
