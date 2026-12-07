const mongoose = require('mongoose');
const User = require('../backend/src/models/User');
const Event = require('../backend/src/models/Event');
const Workshop = require('../backend/src/models/Workshop');
const EventRegistration = require('../backend/src/models/EventRegistration');

require('dotenv').config({ path: '../backend/.env' });

/**
 * Database Seeding Script
 * 
 * This script allows you to seed your database with initial data.
 * 
 * Usage:
 * 1. Define your data in the arrays below (users, events, workshops)
 * 2. Run: node scripts/seed-db.js
 * 
 * Note: This will clear existing data before seeding.
 */

// Test Users Data
const users = [
  // Admin User
  {
    name: 'Admin User',
    email: 'admin@shackles.com',
    password: 'admin@123',
    phone: '9999999999',
    college: 'ACGCET',
    department: 'Mechanical',
    year: '4',
    collegeLocation: 'Karaikudi',
    role: 'admin',
    isVerified: true
  },
  // Dummy User: HARISH - SHGN456 (Pre-verified, Payment verified)
  {
    name: 'HARISH',
    email: 'harish.test@shackles.com',
    password: 'Test@123',
    phone: '9876543210',
    college: 'Sri Sairam Engineering College',
    department: 'Mechanical Engineering',
    year: '3',
    collegeLocation: 'Chennai',
    rollNumber: 'MECH2023456',
    registrationType: 'both',
    paymentAmount: 800,
    transactionId: 'TEST_TXN_SHGN456',
    paymentStatus: 'verified',
    verifiedAt: new Date(),
    participantId: 'SHGN456',
    termsAccepted: true,
    role: 'user',
    isVerified: true,
    kitIssued: false,
    qrScanCount: 0
  },
  // Additional test users (pending payment)
  {
    name: 'TEST USER 1',
    email: 'test1@example.com',
    password: 'Test@123',
    phone: '9876543211',
    college: 'Anna University',
    department: 'Computer Science',
    year: '2',
    collegeLocation: 'Chennai',
    registrationType: 'general',
    paymentAmount: 500,
    transactionId: 'TEST_TXN_001',
    paymentStatus: 'pending',
    termsAccepted: true,
    role: 'user',
    isVerified: true
  },
  {
    name: 'TEST USER 2',
    email: 'test2@example.com',
    password: 'Test@123',
    phone: '9876543212',
    college: 'SRM University',
    department: 'Electronics',
    year: '4',
    collegeLocation: 'Chennai',
    registrationType: 'workshop',
    paymentAmount: 400,
    transactionId: 'TEST_TXN_002',
    paymentStatus: 'pending',
    termsAccepted: true,
    role: 'user',
    isVerified: true
  }
];

// Technical Events Data (SHACKLES 2025-26)
const events = [
  // TECHNICAL EVENTS
  {
    name: 'INNOVATION DUEL',
    description: 'Paper presentation is a platform for aspiring mechanical engineers to showcase their innovative ideas, research insights, and technical prowess. This event aims to encourage analytical thinking, effective communication, and academic research among students.',
    category: 'technical',
    type: 'individual',
    isTeamEvent: false,
    venue: 'Main Auditorium',
    date: new Date('2026-02-15'),
    time: {
      start: '09:00 AM',
      end: '12:00 PM'
    },
    registrationFee: 0,
    maxParticipants: 100,
    currentParticipants: 0,
    coordinators: [
      { name: 'MOGITH', phone: '+916374763740', email: 'mogith@shackles.com' }
    ],
    rules: [
      'Paper presentation format required',
      'Maximum 10 minutes presentation time',
      'Questions and answers session will follow'
    ],
    prizes: {
      first: '₹5,000',
      second: '₹3,000',
      third: '₹2,000'
    },
    status: 'upcoming'
  },
  {
    name: 'BRAIN BUSTERS ARENA',
    description: 'Brain busters arena is an exciting knowledge-based competition designed to test the core understanding, problem-solving ability, and quick thinking of participants in the field of Mechanical Engineering.',
    category: 'technical',
    type: 'individual',
    isTeamEvent: false,
    venue: 'Seminar Hall',
    date: new Date('2026-02-15'),
    time: {
      start: '02:00 PM',
      end: '05:00 PM'
    },
    registrationFee: 0,
    maxParticipants: 150,
    currentParticipants: 0,
    coordinators: [
      { name: 'JEFFERY SHAKIL', phone: '+918778531340', email: 'jeffery@shackles.com' }
    ],
    rules: [
      'Quiz format with multiple rounds',
      'Questions from core mechanical engineering subjects',
      'Individual participation only'
    ],
    prizes: {
      first: '₹4,000',
      second: '₹2,500',
      third: '₹1,500'
    },
    status: 'upcoming'
  },
  {
    name: 'DIMENSIONS FORGE',
    description: 'In CAD Modeling, the participants create detailed digital representations of objects or system using specialized software. This event involves designing in 3D to visualize and plan how something will look.',
    category: 'technical',
    type: 'individual',
    isTeamEvent: false,
    venue: 'CAD Lab',
    date: new Date('2026-02-16'),
    time: {
      start: '09:00 AM',
      end: '12:00 PM'
    },
    registrationFee: 0,
    maxParticipants: 60,
    currentParticipants: 0,
    coordinators: [
      { name: 'KUMARAN', phone: '+919940518112', email: 'kumaran@shackles.com' }
    ],
    rules: [
      'CAD software will be provided',
      'Time limit: 3 hours',
      'Original designs only'
    ],
    prizes: {
      first: '₹5,000',
      second: '₹3,000',
      third: '₹2,000'
    },
    status: 'upcoming'
  },
  {
    name: 'SKY SHOT',
    description: 'The Sky shot Challenge is an exciting event where teams design and launch rockets made from pressure-resistant plastic bottles. The rockets use only air pressure and water as their source of energy.',
    category: 'technical',
    type: 'team',
    isTeamEvent: true,
    teamSize: {
      min: 1,
      max: 2
    },
    venue: 'Open Ground',
    date: new Date('2026-02-16'),
    time: {
      start: '02:00 PM',
      end: '05:00 PM'
    },
    registrationFee: 0,
    maxParticipants: 80,
    currentParticipants: 0,
    coordinators: [
      { name: 'MUTHUVEL', phone: '+917904876985', email: 'muthuvel@shackles.com' }
    ],
    rules: [
      'Only plastic bottles allowed (up to 2.5L)',
      'Air pressure and water only',
      'Safety equipment mandatory',
      'Winner based on distance covered'
    ],
    prizes: {
      first: '₹6,000',
      second: '₹4,000',
      third: '₹2,500'
    },
    status: 'upcoming'
  },
  {
    name: 'ENGINE GAMBLE',
    description: 'Engine Gamble is an exciting hands-on event designed for budding mechanical minds! In teams of two, participants will assemble and dismantle an IC engine. The challenge tests precision, teamwork, and smart handling of tools.',
    category: 'technical',
    type: 'team',
    isTeamEvent: true,
    teamSize: {
      min: 2,
      max: 2
    },
    venue: 'Workshop Lab',
    date: new Date('2026-02-17'),
    time: {
      start: '09:00 AM',
      end: '12:00 PM'
    },
    registrationFee: 0,
    maxParticipants: 60,
    currentParticipants: 0,
    coordinators: [
      { name: 'HARIPRASATH', phone: '+919626583898', email: 'hariprasath@shackles.com' }
    ],
    rules: [
      'Teams of exactly 2 members',
      'Time-based challenge',
      'Followed by technical viva',
      'Safety protocols must be followed'
    ],
    prizes: {
      first: '₹5,000',
      second: '₹3,000',
      third: '₹2,000'
    },
    status: 'upcoming'
  },
  {
    name: 'MECH SHOWDOWN',
    description: 'The Mech Showdown is a dynamic team-based challenge designed for mechanical minds! Teams tackle mechanical engineering-themed puzzles, rapid-fire quizzes, and "odd one out" rounds.',
    category: 'technical',
    type: 'team',
    isTeamEvent: true,
    teamSize: {
      min: 2,
      max: 2
    },
    venue: 'Seminar Hall',
    date: new Date('2026-02-17'),
    time: {
      start: '02:00 PM',
      end: '05:00 PM'
    },
    registrationFee: 0,
    maxParticipants: 100,
    currentParticipants: 0,
    coordinators: [
      { name: 'ANEES AHAMED', phone: '+919486213899', email: 'anees@shackles.com' }
    ],
    rules: [
      'Teams of exactly 2 members',
      'Multiple rounds: puzzles, quizzes, and odd-one-out',
      'Time-bound challenges',
      'Technical knowledge required'
    ],
    prizes: {
      first: '₹4,500',
      second: '₹3,000',
      third: '₹1,500'
    },
    status: 'upcoming'
  },
  // NON-TECHNICAL EVENTS
  {
    name: 'SHACKLES IDOL',
    description: 'Showcase your vocal talent in this singing competition! Open to all music genres and styles. Perform your best and compete for the title of Shackles Idol.',
    category: 'non-technical',
    type: 'individual',
    isTeamEvent: false,
    venue: 'Main Stage',
    date: new Date('2026-02-15'),
    time: {
      start: '04:00 PM',
      end: '07:00 PM'
    },
    registrationFee: 0,
    maxParticipants: 50,
    currentParticipants: 0,
    coordinators: [
      { name: 'CULTURAL TEAM', phone: '+919876543210', email: 'cultural@shackles.com' }
    ],
    rules: [
      'Solo performance only',
      'Maximum 5 minutes per performance',
      'Karaoke tracks allowed',
      'Any language, any genre'
    ],
    prizes: {
      first: '₹3,000',
      second: '₹2,000',
      third: '₹1,000'
    },
    status: 'upcoming'
  },
  {
    name: 'DANCE BATTLE',
    description: 'Show off your best moves in this electrifying dance competition! All dance forms welcome - solo or group performances.',
    category: 'non-technical',
    type: 'team',
    isTeamEvent: true,
    teamSize: {
      min: 1,
      max: 8
    },
    venue: 'Main Stage',
    date: new Date('2026-02-16'),
    time: {
      start: '04:00 PM',
      end: '07:00 PM'
    },
    registrationFee: 0,
    maxParticipants: 80,
    currentParticipants: 0,
    coordinators: [
      { name: 'CULTURAL TEAM', phone: '+919876543211', email: 'cultural@shackles.com' }
    ],
    rules: [
      'Solo or group (max 8 members)',
      'Maximum 7 minutes performance',
      'Own music track required',
      'All dance forms allowed'
    ],
    prizes: {
      first: '₹5,000',
      second: '₹3,000',
      third: '₹2,000'
    },
    status: 'upcoming'
  },
  {
    name: 'FASHION SHOW',
    description: 'Walk the ramp and showcase your style! Theme-based fashion show where creativity meets confidence.',
    category: 'non-technical',
    type: 'individual',
    isTeamEvent: false,
    venue: 'Main Stage',
    date: new Date('2026-02-17'),
    time: {
      start: '05:00 PM',
      end: '08:00 PM'
    },
    registrationFee: 0,
    maxParticipants: 40,
    currentParticipants: 0,
    coordinators: [
      { name: 'FASHION COMMITTEE', phone: '+919876543212', email: 'fashion@shackles.com' }
    ],
    rules: [
      'Theme will be announced on event day',
      'Own costumes and accessories',
      'No offensive content',
      'Ramp walk time: 3-5 minutes'
    ],
    prizes: {
      first: '₹4,000',
      second: '₹2,500',
      third: '₹1,500'
    },
    status: 'upcoming'
  },
  // SPECIAL EVENTS
  {
    name: 'TREASURE HUNT',
    description: 'An adventure-filled treasure hunt across the campus! Solve clues, complete challenges, and race to find the treasure.',
    category: 'special',
    type: 'team',
    isTeamEvent: true,
    teamSize: {
      min: 3,
      max: 5
    },
    venue: 'Campus Wide',
    date: new Date('2026-02-15'),
    time: {
      start: '10:00 AM',
      end: '01:00 PM'
    },
    registrationFee: 0,
    maxParticipants: 100,
    currentParticipants: 0,
    coordinators: [
      { name: 'EVENT COMMITTEE', phone: '+919876543213', email: 'events@shackles.com' }
    ],
    rules: [
      'Teams of 3-5 members',
      'Follow all clues in sequence',
      'No mobile phones allowed',
      'First team to reach wins'
    ],
    prizes: {
      first: '₹6,000',
      second: '₹4,000',
      third: '₹2,000'
    },
    status: 'upcoming'
  },
  {
    name: 'PHOTOGRAPHY CONTEST',
    description: 'Capture the essence of SHACKLES through your lens! Submit your best photographs based on given themes.',
    category: 'special',
    type: 'individual',
    isTeamEvent: false,
    venue: 'Online Submission',
    date: new Date('2026-02-18'),
    time: {
      start: '12:00 AM',
      end: '11:59 PM'
    },
    registrationFee: 0,
    maxParticipants: 200,
    currentParticipants: 0,
    coordinators: [
      { name: 'MEDIA TEAM', phone: '+919876543214', email: 'media@shackles.com' }
    ],
    rules: [
      'Maximum 3 submissions per participant',
      'Original photographs only',
      'DSLR/Smartphone - both allowed',
      'Submit by deadline'
    ],
    prizes: {
      first: '₹3,000',
      second: '₹2,000',
      third: '₹1,000'
    },
    status: 'upcoming'
  }
];

// Workshops Data (SHACKLES 2025-26)
const workshops = [
  {
    title: 'Advanced CAD/CAM Techniques',
    description: 'Learn industry-standard CAD/CAM software and advanced 3D modeling techniques. This hands-on workshop covers everything from basic modeling to complex assembly design and manufacturing simulations.',
    instructor: 'Dr. Rajesh Kumar',
    instructorBio: 'Senior CAD Engineer with 15+ years of industry experience in automotive and aerospace design.',
    duration: '2 Days',
    date: new Date('2026-02-14'),
    time: '09:00 AM - 05:00 PM',
    venue: 'CAD Lab - Block A',
    fee: 400,
    maxSeats: 50,
    registeredCount: 0,
    syllabus: [
      'Introduction to advanced CAD techniques',
      '3D modeling and parametric design',
      'Assembly design and constraints',
      'Manufacturing simulation and toolpath generation',
      'Industry case studies and best practices'
    ],
    prerequisites: ['Basic CAD knowledge', 'Laptop with CAD software (optional)'],
    certificateProvided: true,
    status: 'upcoming'
  },
  {
    title: 'Robotics and Automation',
    description: 'Dive into the world of robotics! Learn robot programming, sensor integration, and automation concepts. Build and program your own robot during this intensive workshop.',
    instructor: 'Prof. Anitha Menon',
    instructorBio: 'Robotics researcher and industry consultant specializing in industrial automation and AI-driven robotics.',
    duration: '2 Days',
    date: new Date('2026-02-15'),
    time: '09:00 AM - 05:00 PM',
    venue: 'Robotics Lab - Block B',
    fee: 400,
    maxSeats: 40,
    registeredCount: 0,
    syllabus: [
      'Introduction to robotics and automation',
      'Arduino and Raspberry Pi programming',
      'Sensor integration and motor control',
      'Path planning and obstacle avoidance',
      'Hands-on robot building project'
    ],
    prerequisites: ['Basic programming knowledge', 'Interest in electronics'],
    certificateProvided: true,
    status: 'upcoming'
  },
  {
    title: 'Additive Manufacturing & 3D Printing',
    description: 'Explore the future of manufacturing! Learn about various 3D printing technologies, design for additive manufacturing, and get hands-on experience with 3D printers.',
    instructor: 'Mr. Suresh Babu',
    instructorBio: '3D printing specialist with expertise in rapid prototyping and industrial 3D printing applications.',
    duration: '1 Day',
    date: new Date('2026-02-16'),
    time: '09:00 AM - 05:00 PM',
    venue: 'Manufacturing Lab - Block C',
    fee: 300,
    maxSeats: 35,
    registeredCount: 0,
    syllabus: [
      '3D printing technologies overview',
      'Design for additive manufacturing',
      'Slicing software and print preparation',
      'Material selection and post-processing',
      'Practical 3D printing session'
    ],
    prerequisites: ['Basic 3D modeling knowledge'],
    certificateProvided: true,
    status: 'upcoming'
  },
  {
    title: 'IoT in Mechanical Systems',
    description: 'Learn how to integrate Internet of Things (IoT) with mechanical systems. Build smart mechanical devices and monitor them remotely.',
    instructor: 'Dr. Karthik Venkatesan',
    instructorBio: 'IoT solutions architect with extensive experience in Industry 4.0 and smart manufacturing.',
    duration: '1 Day',
    date: new Date('2026-02-17'),
    time: '09:00 AM - 05:00 PM',
    venue: 'IoT Lab - Block D',
    fee: 300,
    maxSeats: 45,
    registeredCount: 0,
    syllabus: [
      'IoT fundamentals and protocols',
      'Sensor integration with mechanical systems',
      'Cloud connectivity and data analytics',
      'Building a smart monitoring system',
      'Industry applications and case studies'
    ],
    prerequisites: ['Basic electronics knowledge', 'Programming basics'],
    certificateProvided: true,
    status: 'upcoming'
  }
];

// Seed function
async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...\n');

    // Validate data
    if (users.length === 0 && events.length === 0 && workshops.length === 0) {
      console.log('⚠️  No data to seed. Please add data to the arrays in this file.\n');
      console.log('📝 Edit scripts/seed-db.js and add your data.\n');
      process.exit(0);
    }

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Clear existing data (optional - comment out if you don't want to clear)
    console.log('🗑️  Clearing existing data...');
    if (users.length > 0) await User.deleteMany({});
    if (events.length > 0) await Event.deleteMany({});
    if (workshops.length > 0) await Workshop.deleteMany({});
    await EventRegistration.deleteMany({}); // Always clear registrations
    console.log('✅ Existing data cleared\n');

    let createdUsers = [];
    let createdEvents = [];
    let createdWorkshops = [];

    // Seed Users
    if (users.length > 0) {
      console.log('👥 Seeding users...');
      createdUsers = await User.create(users);
      console.log(`✅ Created ${createdUsers.length} users\n`);
    }

    // Seed Events
    if (events.length > 0) {
      console.log('🎉 Seeding events...');
      createdEvents = await Event.create(events);
      console.log(`✅ Created ${createdEvents.length} events\n`);
    }

    // Seed Workshops
    if (workshops.length > 0) {
      console.log('📚 Seeding workshops...');
      createdWorkshops = await Workshop.create(workshops);
      console.log(`✅ Created ${createdWorkshops.length} workshops\n`);
    }

    // Register HARISH (SHGN456) for ALL events
    let createdRegistrations = [];
    if (createdUsers.length > 0 && createdEvents.length > 0) {
      console.log('🎯 Registering HARISH (SHGN456) for all events...');
      
      // Find HARISH user
      const harishUser = createdUsers.find(u => u.participantId === 'SHGN456');
      
      if (harishUser) {
        const registrations = createdEvents.map(event => ({
          user: harishUser._id,
          event: event._id,
          eventName: event.name,
          eventType: event.category,
          registeredAt: new Date(),
          status: 'registered',
          isTeamEvent: event.isTeamEvent || false,
          paymentRequired: false,
          paymentStatus: 'not-required'
        }));
        
        createdRegistrations = await EventRegistration.create(registrations);
        console.log(`✅ Registered HARISH for ${createdRegistrations.length} events\n`);
      } else {
        console.log('⚠️  HARISH user not found, skipping event registrations\n');
      }
    }

    // Summary
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ DATABASE SEEDING COMPLETE!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`\n📊 Summary:`);
    console.log(`   • Users:         ${createdUsers.length}`);
    console.log(`   • Events:        ${createdEvents.length}`);
    console.log(`   • Workshops:     ${createdWorkshops.length}`);
    console.log(`   • Registrations: ${createdRegistrations.length}`);
    console.log('\n💡 Test User Credentials:');
    console.log('   Email:    harish.test@shackles.com');
    console.log('   Password: Test@123');
    console.log('   ID:       SHGN456');
    console.log('   Status:   Payment Verified ✅');
    console.log('   Events:   Registered for ALL events ✅\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run seeder
seedDatabase();
