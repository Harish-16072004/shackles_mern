import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import SEO from '../components/SEO/SEO';
import api from '../services/api';
import '../styles/Workshop.css';
import '../styles/Home_NEW.css'; // Import for button styles
import ScrollToTop from '../components/common/ScrollToTop';

const Workshop = () => {
  const [registeredWorkshops, setRegisteredWorkshops] = useState(new Set());
  // eslint-disable-next-line no-unused-vars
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
      time: '2.00 P.M - 5:00 P.M',
      date: 'October 23, 2025',
      description: 'An additive manufacturing workshop introduces the process of building three-dimensional objects layer-by-layer directly from a digital model. It typically covers various AM technologies, materials (polymers, metals), design principles like Design for Additive Manufacturing (DfAM), and post-processing techniques. Participants learn how AM enables design complexity, rapid prototyping, and the production of customized or lightweight functional parts across multiple industries.',
      trainer: 'Dr.S.M.Sivagami',
      coordinator: {
        name: 'Workshop Team',
        phone: '+91 9342034079',
      },
    },
    {
      id: 'Smart Manufacturing',
      name: 'Smart Manufacturing Workshop',
      time: '10:00 A.M - 1:00 P.M',
      date: 'October 23, 2025',
      description: 'A Smart manufacturing workshop explores the integration of advanced technologies like AI, IoT, and data analytics into production systems. Participants will learn how to leverage these tools to optimize operations, enhance efficiency, improve quality control, and enable real-time decision-making, ultimately driving the shift towards a more connected and adaptive industrial landscape.',
      trainer: 'Certified Professional',
      coordinator: {
        name: 'Workshop Team',
        phone: '+91 9600463229',
      },
    },
  ];

  // Use static workshops directly - no API calls
  useEffect(() => {
    console.log('✅ Using static workshops data');
    setWorkshops(staticWorkshops);
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      <SEO 
        title="Workshops - Shackles | ACGCET"
        description="Join hands-on workshops on Additive Manufacturing and Web3 & Blockchain at Shackles 2025. Learn from industry experts and enhance your skills."
        keywords="workshops, additive manufacturing, web3, blockchain, industry experts, ACGCET, karaikudi"
        url="https://www.shackles.online/workshops"
      />
      <main id="main-content">
        <section className="workshop-hero">
          <div className="workshop-symbol" aria-hidden="true">◈</div>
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
                  <h3>What You&apos;ll Learn:</h3>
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
                  <a 
                    href={`tel:${workshop.coordinators?.[0]?.phone || workshop.coordinator?.phone || ''}`}
                    className="coordinator-phone"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {workshop.coordinators?.[0]?.phone || workshop.coordinator?.phone || 'TBA'}
                  </a>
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
      </main>
      
      <ScrollToTop theme="workshop" />
    </div>
  );
};

export default Workshop;
