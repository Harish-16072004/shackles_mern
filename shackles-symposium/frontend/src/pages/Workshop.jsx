import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import '../styles/Workshop.css';
import '../styles/Home_NEW.css'; // Import for button styles

const Workshop = () => {
  const [registeredWorkshops, setRegisteredWorkshops] = useState(new Set());
  const [registering, setRegistering] = useState(null);
  const [loading, setLoading] = useState(true);
  const [workshops, setWorkshops] = useState([]);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Fallback static workshops (used if API fails)
  const staticWorkshops = [
    {
      id: 'additive-manufacturing',
      name: 'Additive Manufacturing Workshop',
      time: '10:00 AM - 1:00 PM',
      date: 'October 23, 2025',
      description: 'Learn about 3D printing technologies, CAD design for additive manufacturing, and hands-on experience with 3D printers.',
      topics: [
        'Introduction to Additive Manufacturing',
        'Types of 3D Printing Technologies',
        'CAD Design for 3D Printing',
        'Material Selection and Properties',
        'Hands-on 3D Printer Operation',
        'Post-Processing Techniques',
      ],
      trainer: 'Industry Expert from Leading 3D Printing Company',
      coordinator: {
        name: 'Workshop Team',
        phone: '+91 9514585887',
      },
    },
    {
      id: 'iot-workshop',
      name: 'IoT (Internet of Things) Workshop',
      time: '2:00 PM - 5:00 PM',
      date: 'October 23, 2025',
      description: 'Explore the world of IoT with hands-on projects using sensors, microcontrollers, and cloud integration.',
      topics: [
        'Introduction to IoT Architecture',
        'Arduino and ESP32 Programming',
        'Sensor Integration and Data Collection',
        'Cloud Platforms (ThingSpeak, Blynk)',
        'Building Smart Home Automation',
        'Real-world IoT Applications',
      ],
      trainer: 'Certified IoT Professional',
      coordinator: {
        name: 'Workshop Team',
        phone: '+91 9384583077',
      },
    },
  ];

  // Use static workshops directly - no API calls
  useEffect(() => {
    console.log('✅ Using static workshop data');
    setWorkshops(staticWorkshops);
    setLoading(false);
  }, []);

  // Fetch user's registered workshops on mount
  useEffect(() => {
    if (isAuthenticated) {
      fetchRegisteredWorkshops();
    }
  }, [isAuthenticated]);

  const fetchRegisteredWorkshops = async () => {
    try {
      // Fetch user's registrations (events & workshops)
      const { data } = await api.get('/registrations/my-registrations');

      // Collect workshop IDs from registration records
      const workshopIds = new Set();

      data.data.forEach(reg => {
        if (reg.type === 'workshop' && reg.workshop && reg.workshop._id) {
          workshopIds.add(reg.workshop._id.toString());
        }
        // Some previous code stored workshop under event when using generic eventRegistration collection
        if (reg.event && reg.event.category === 'workshop' && reg.event._id) {
          workshopIds.add(reg.event._id.toString());
        }
      });
      
      console.log('Registered workshop IDs:', Array.from(workshopIds));
      setRegisteredWorkshops(workshopIds);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    }
  };

  const handleRegisterWorkshop = async (workshop, e) => {
    e.stopPropagation();
    
    if (!isAuthenticated) {
      alert('Please login to register for workshops');
      navigate('/login');
      return;
    }

    // Static workshops don't have database IDs
    alert('⚠️ Workshop registration is currently unavailable.\n\nWorkshops are being set up in the database. Please check back later or contact the organizers for more information.');
    return;
  };

  const isWorkshopRegistered = (workshopId) => {
    return registeredWorkshops.has(workshopId.toString());
  };

  return (
    <div className="workshop">
      <section className="workshop-hero">
        <div className="workshop-symbol">◈</div>
        <h1 className="workshop-title">Workshops</h1>
        <p className="workshop-subtitle">Skill-Building Sessions by Industry Experts</p>
        <p className="workshop-date">October 23, 2025 | ACGCET Karaikudi</p>
      </section>

      {loading ? (
        <div className="loading-container">
          <p>Loading workshops...</p>
        </div>
      ) : (
      <section className="workshop-grid">
        <div className="workshop-container">
          {workshops.map((workshop) => (
            <div key={workshop._id || workshop.id} className="workshop-card">
              <div className="workshop-badge">
                <span className="badge-text">Workshop</span>
              </div>
              
              <h2 className="workshop-name">{workshop.name}</h2>
              
              <div className="workshop-timing">
                <div className="timing-item">
                  <span className="timing-icon">📅</span>
                  <span>{workshop.date}</span>
                </div>
                <div className="timing-item">
                  <span className="timing-icon">🕒</span>
                  <span>{workshop.time}</span>
                </div>
              </div>

              <p className="workshop-description">{workshop.description}</p>

              {workshop.topics && workshop.topics.length > 0 && (
                <div className="workshop-topics">
                  <h3>What You'll Learn:</h3>
                  <ul>
                    {workshop.topics.map((topic, index) => (
                      <li key={index}>{topic}</li>
                    ))}
                  </ul>
                </div>
              )}

              {workshop.rules && workshop.rules.length > 0 && !workshop.topics && (
                <div className="workshop-topics">
                  <h3>Details:</h3>
                  <ul>
                    {workshop.rules.map((rule, index) => (
                      <li key={index}>{rule}</li>
                    ))}
                  </ul>
                </div>
              )}

              {workshop.trainer && (
                <div className="workshop-trainer">
                  <h4>Trainer:</h4>
                  <p>{workshop.trainer}</p>
                </div>
              )}

              <div className="workshop-coordinator">
                <span className="coordinator-icon">📞</span>
                <div>
                  <p className="coordinator-name">
                    {workshop.coordinators?.[0]?.name || workshop.coordinator?.name || 'Workshop Team'}
                  </p>
                  <p className="coordinator-phone">
                    {workshop.coordinators?.[0]?.phone || workshop.coordinator?.phone || 'TBA'}
                  </p>
                </div>
              </div>

              <div className="workshop-actions">
                {isAuthenticated ? (
                  <button 
                    className={`btn-register-workshop ${isWorkshopRegistered(workshop._id || workshop.id) ? 'registered' : ''}`}
                    onClick={(e) => handleRegisterWorkshop(workshop, e)}
                    disabled={registering === (workshop._id || workshop.id) || isWorkshopRegistered(workshop._id || workshop.id)}
                  >
                    {registering === (workshop._id || workshop.id) ? 'Registering...' : 
                     isWorkshopRegistered(workshop._id || workshop.id) ? '✓ Registered' : 'Register Now'}
                  </button>
                ) : (
                  <button 
                    className="btn-register-workshop"
                    onClick={() => navigate('/login')}
                  >
                    Login to Register
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
      )}

      <section className="workshop-benefits">
        <h2>Why Attend Our Workshops?</h2>
        <div className="benefits-grid">
          <div className="benefit-card">
            <div className="benefit-icon">🎓</div>
            <h3>Expert Guidance</h3>
            <p>Learn from industry professionals with years of experience</p>
          </div>
          <div className="benefit-card">
            <div className="benefit-icon">🔧</div>
            <h3>Hands-On Experience</h3>
            <p>Practical sessions with real equipment and tools</p>
          </div>
          <div className="benefit-card">
            <div className="benefit-icon">📜</div>
            <h3>Certificates</h3>
            <p>Receive certificates for both workshops</p>
          </div>
          <div className="benefit-card">
            <div className="benefit-icon">💼</div>
            <h3>Career Boost</h3>
            <p>Add valuable skills to your resume</p>
          </div>
        </div>
      </section>

      <section className="workshop-cta">
        <h2>Ready to Learn & Grow?</h2>
        <p>Limited seats available - Register now!</p>
        <div className="cta-actions">
          <Link to="/register" className="btn-register-base btn-register-primary btn-register-large">
            REGISTER NOW
          </Link>
          <Link to="/contact" className="btn-register-base btn-register-secondary btn-register-large">
            HAVE QUESTIONS?
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Workshop;
