const mongoose = require('mongoose');
const Event = require('./src/models/Event');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log('✅ Connected to MongoDB'))
.catch(err => {
  console.error('❌ MongoDB connection error:', err);
  process.exit(1);
});

async function checkEvents() {
  try {
    console.log('\n🔍 Checking Technical Events in Database:\n');
    const technical = await Event.find({ category: 'technical', isActive: true });
    console.log(`Found ${technical.length} technical events:\n`);
    technical.forEach((event, index) => {
      console.log(`${index + 1}. ${event.name}`);
      console.log(`   Description: ${event.description.substring(0, 60)}...`);
      console.log(`   Coordinator: ${event.coordinators[0]?.name || 'N/A'} - ${event.coordinators[0]?.phone || 'N/A'}`);
      console.log('');
    });

    console.log('\n🔍 Checking Non-Technical Events in Database:\n');
    const nonTechnical = await Event.find({ category: 'non-technical', isActive: true });
    console.log(`Found ${nonTechnical.length} non-technical events:\n`);
    nonTechnical.forEach((event, index) => {
      console.log(`${index + 1}. ${event.name}`);
      console.log(`   Description: ${event.description.substring(0, 60)}...`);
      console.log(`   Coordinator: ${event.coordinators[0]?.name || 'N/A'} - ${event.coordinators[0]?.phone || 'N/A'}`);
      console.log('');
    });

    console.log('\n🔍 Checking Special Events in Database:\n');
    const special = await Event.find({ category: 'special', isActive: true });
    console.log(`Found ${special.length} special events:\n`);
    special.forEach((event, index) => {
      console.log(`${index + 1}. ${event.name}`);
      console.log(`   Description: ${event.description.substring(0, 60)}...`);
      console.log(`   Coordinator: ${event.coordinators[0]?.name || 'N/A'} - ${event.coordinators[0]?.phone || 'N/A'}`);
      console.log('');
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkEvents();
