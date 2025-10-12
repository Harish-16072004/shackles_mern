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

// All coordinator updates mapping
const coordinatorUpdates = {
  // Non-Technical Events
  'survival bid': {
    name: 'SIVASH',
    phone: '+91 9360462604',
    category: 'non-technical'
  },
  'film quest': {
    name: 'ILAKKIYA RAJAN KALAI',
    phone: '+91 9360644238',
    category: 'non-technical'
  },
  'red light green light': {
    name: 'THARUN RAJ',
    phone: '+91 6369516359',
    category: 'non-technical'
  },
  'dalgona candy': {
    name: 'JEYA PRAKASH',
    phone: '+91 6385237887',
    category: 'non-technical'
  },
  
  // Special Events
  'vision trial': {
    name: 'VIGNESH',
    phone: '+91 9787537488',
    category: 'special'
  },
  'robo rumble': {
    name: 'SHYAM SUNDAR',
    phone: '+91 8072372844',
    category: 'special'
  }
};

// Update function
const updateCoordinators = async () => {
  try {
    await connectDB();
    
    console.log('\n📝 Updating Non-Technical and Special Event Coordinators...\n');
    
    let updatedCount = 0;
    let notFoundCount = 0;
    
    for (const [eventName, data] of Object.entries(coordinatorUpdates)) {
      const result = await Event.updateOne(
        { 
          name: { $regex: new RegExp(`^${eventName}$`, 'i') },
          category: data.category
        },
        {
          $set: {
            coordinators: [{
              name: data.name,
              phone: data.phone,
              email: ''
            }]
          }
        }
      );
      
      if (result.modifiedCount > 0) {
        console.log(`✅ Updated ${eventName.toUpperCase()} (${data.category}) → ${data.name} (${data.phone})`);
        updatedCount++;
      } else if (result.matchedCount > 0) {
        console.log(`ℹ️  ${eventName.toUpperCase()} (${data.category}) already has correct coordinator`);
      } else {
        console.log(`⚠️  ${eventName.toUpperCase()} (${data.category}) not found in database`);
        notFoundCount++;
      }
    }
    
    console.log(`\n✅ Updates completed! ${updatedCount} events updated, ${notFoundCount} not found\n`);
    
    // Verify the updates
    console.log('📋 Verifying Non-Technical Events...\n');
    const nonTechEvents = await Event.find({ category: 'non-technical' }).sort({ name: 1 });
    
    nonTechEvents.forEach((event, index) => {
      console.log(`${index + 1}. ${event.name}`);
      console.log(`   → ${event.coordinators[0]?.name || 'No coordinator'} (${event.coordinators[0]?.phone || 'No phone'})`);
    });
    
    console.log('\n📋 Verifying Special Events...\n');
    const specialEvents = await Event.find({ category: 'special' }).sort({ name: 1 });
    
    specialEvents.forEach((event, index) => {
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
