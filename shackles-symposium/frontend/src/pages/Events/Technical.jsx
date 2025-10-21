import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import SEO from '../../components/SEO/SEO';
import api from '../../services/api';
import { useFocusTrap } from '../../utils/focusManagement';
import '../../styles/Technical.css';
import ScrollToTop from '../../components/common/ScrollToTop';

// Updated: Oct 11, 2025 - Latest content changes
const Technical = () => {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [registeredEvents, setRegisteredEvents] = useState(new Set());
  const [loading, setLoading] = useState(true); // Show loading to prevent content flash
  // eslint-disable-next-line no-unused-vars
  const [registering, setRegistering] = useState(null);
  const [technicalEvents, setTechnicalEvents] = useState([]);
  // eslint-disable-next-line no-unused-vars
  const [usingFallback, setUsingFallback] = useState(false);
  const { isAuthenticated } = useAuth();
  const modalRef = useFocusTrap(!!selectedEvent);

  // Helper function to get consistent event ID
  const getEventId = (event) => {
    return event._id || event.id;
  };

  // Helper function to get symbol based on category
  const getSymbol = (category) => {
    const symbols = {
      'technical': '■',
      'non-technical': '○',
      'special': '△'
    };
    return symbols[category] || '■';
  };

  // Fallback static events (used if API fails)
  const staticTechnicalEvents = [
    {
      id: 'innovation-duel',
      name: 'INNOVATION DUEL',
      symbol: '■',
      description: "Paper presentation is a platform for aspiring mechanical engineers to showcase their innovative ideas, research insights, and technical prowess. This event aims to encourage analytical thinking, effective communication, and academic research among students. Present your ideas, defend your concepts, and engage in technical discourse with peers and experts in the field.",
      rules: [],
      rulesLink: 'https://drive.google.com/file/d/1PbNTv1__ETFxqKw7Ecx2srQwVJA2ErH4/view?usp=sharing',
      coordinator: {
        name: 'MOGITH',
        phone: '+91 6374763740',
      },
    },
    {
      id: 'brain-busters-arena',
      name: 'BRAIN BUSTERS ARENA',
      symbol: '■',
      description: "Brain busters arena is an exciting knowledge-based competition designed to test the core understanding, problem-solving ability, and quick thinking of participants in the field of Mechanical Engineering. The event aims to encourage students to showcase their technical skills, practical knowledge, and awareness of emerging trends in mechanical industries.",
      rules: [],
      rulesLink: 'https://drive.google.com/file/d/1dqhV_6NLaNNmowBuViQaomPZKmsQOCjL/view?usp=sharing',
      coordinator: {
        name: 'JEFFERY SHAKIL',
        phone: '+91 8778531340',
      },
    },
    {
      id: 'dimensions-forge',
      name: 'DIMENSIONS FORGE',
      symbol: '■',
      description: 'In CAD Modeling, the participants create detailed digital representations of objects or system using specialized software. This event involves designing in 3D to visualize and plan how something will look. This event will help to enhance your skills in 3D Modeling, Problem solving and time management. ',
      rules: [],
      rulesLink: 'https://drive.google.com/file/d/1mCSVpoRWhIXZJ_vSpDqT7srDUqiLEdxR/view?usp=sharing',
      coordinator: {
        name: 'KUMARAN',
        phone: '+91 9940518112',
      },
    },
    {
      id: 'sky-shot',
      name: 'SKY SHOT',
      symbol: '■',
      description: 'The Sky shot Challenge is an exciting event where teams of one or two participants design and launch rockets made from pressure-resistant plastic bottles. The rockets use only air pressure and water as their source of energy. Participants can add creative designs and accessories like fins and nose cones. Each bottle can hold up to 2.5 liters of water, and only safe materials are allowed (no glass, sharp objects, electronics, or explosives). Hand pumps and launching pads will be provided. The winner will be decided based on the longest distance covered by the rocket, with extra points for creativity and design.',
      rules: [],
      rulesLink: 'https://drive.google.com/file/d/1QKDu8oMk59nl64fSqCwN0eAYROMTnBpw/view?usp=sharing',
      coordinator: {
        name: 'MUTHUVEL',
        phone: '+91 7904876985',
      },
    },
    {
      id: 'engine-gamble',
      name: 'ENGINE GAMBLE',
      symbol: '■',
      description: 'Engine Gamble is an exciting hands-on event designed for budding mechanical minds! In teams of two, participants will assemble and dismantle an IC engine. The challenge isn\'t just about speed—it\'s about precision, teamwork, and smart handling of tools while following safety protocols. Once the practical task is done, a short viva will test your technical knowledge and understanding of the engine. It\'s the ultimate blend of skill, presence of mind, and mechanical passion!',
      rules: [],
      rulesLink: 'https://drive.google.com/file/d/1Yff445SBQxnlGhoptXNQ3M9mstMrqQtQ/view?usp=sharing',
      coordinator: {
        name: 'HARIPRASATH',
        phone: '+91 9626583898',
      },
    },
    {
      id: 'mech-showdown',
      name: 'MECH SHOWDOWN',
      symbol: '■',
      description: 'The Mech Showdown is a dynamic team-based challenge designed for mechanical minds! In teams of two, participants will tackle a series of mechanical engineering-themed puzzles, rapid-fire quizzes, and "odd one out" rounds that test your technical knowledge, logical reasoning, and problem-solving speed. From gears to thermodynamics, from materials to mechanisms — only the sharpest duos will make it to the top. Are you ready to outthink, outsmart, and outmatch the rest? ',
      rules: [],
      rulesLink: 'https://drive.google.com/file/d/1rP3dwNxFs7coFFPHwutfbD4D-06sqf1b/view?usp=sharing',
      coordinator: {
        name: 'ANEES AHAMED',
        phone: '+91 9486213899',
      },
    },
  ];

  // Use static events directly - no API calls
  useEffect(() => {
    console.log('✅ Using static technical events data');
    setTechnicalEvents(staticTechnicalEvents);
    setUsingFallback(true);
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch user's registered events only when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchRegisteredEvents();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const fetchRegisteredEvents = async () => {
    try {
      const { data } = await api.get('/event-registrations/my-registrations');
      const eventIds = new Set(data.data.map(reg => reg.event._id));
      setRegisteredEvents(eventIds);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    }
  };

  const handleRegisterEvent = async (event, e) => {
    e.stopPropagation(); // Prevent modal from opening
    
    if (!isAuthenticated) {
      alert('Please login to register for events');
      return;
    }

    // eslint-disable-next-line no-unused-vars
    const eventId = getEventId(event);

    // Static events don't have database IDs
    alert('⚠️ Event registration is currently unavailable.\n\nEvents are being set up in the database. Please check back later or contact the organizers for more information.');
    return;
  };

  const isEventRegistered = (eventId) => {
    if (!eventId) return false;
    return registeredEvents.has(eventId.toString());
  };

  return (
    <div className="technical-events">
      <SEO 
        title="Technical Events - Shackles | ACGCET"
        description="Participate in technical events including Code Hunt, Web Weaver, Paper Presentation, Innovation Expo, Debugging Challenge, and Mobile Maestro at Shackles 2025."
        keywords="technical events, coding competition, hackathon, debugging challenge, paper presentation, ACGCET"
        url="https://www.shackles.online/events/technical"
      />
      <main id="main-content">
        <section className="technical-hero">
          <div className="hero-symbol" aria-hidden="true">■</div>
        <h1 className="technical-title">Technical Events</h1>
        <p className="technical-subtitle">6 Challenging Events for Engineering Minds</p>
        <Link to="/events" className="btn-back">
          ← Back to Events
        </Link>
      </section>

      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading technical events...</p>
        </div>
      ) : (
        <>
          <section className="technical-grid">
            <div className="container">
              {technicalEvents.map((event) => {
                const eventId = getEventId(event);
                const symbol = event.symbol || getSymbol(event.category || 'technical');
                return (
                  <div 
                    key={eventId} 
                    className="event-card technical"
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedEvent(event)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedEvent(event);
                      }
                    }}
                  >
                    <div className="event-symbol">{symbol}</div>
                    <h3 className="event-name">{event.name}</h3>
                    <p className="event-description">{event.description}</p>
                    <div className="event-footer">
                      <div className="event-coordinator">
                        <span className="coordinator-icon">📞</span>
                        <div>
                          <p className="coordinator-name">
                            {event.coordinators?.[0]?.name || event.coordinator?.name || 'TBA'}
                          </p>
                          <a 
                            href={`tel:${event.coordinators?.[0]?.phone || event.coordinator?.phone || ''}`}
                            className="coordinator-phone"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {event.coordinators?.[0]?.phone || event.coordinator?.phone || 'TBA'}
                          </a>
                        </div>
                      </div>
                      <div className="event-actions">
                        <button className="btn-view-details btn-enhanced">View Details</button>
                        {isAuthenticated && (
                          <button 
                            className={`btn-register-event ${isEventRegistered(eventId) ? 'registered' : ''}`}
                            onClick={(e) => handleRegisterEvent(event, e)}
                            disabled={registering === eventId || isEventRegistered(eventId)}
                          >
                            {registering === eventId ? 'Registering...' : 
                             isEventRegistered(eventId) ? '✓ Registered' : 'Register Now'}
                          </button>
                        )}
                        {!isAuthenticated && (
                          <Link to="/login" className="btn-register-event" onClick={(e) => e.stopPropagation()}>
                            Login to Register
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {selectedEvent && (
        <div 
          className="event-modal" 
          role="button"
          tabIndex={-1}
          onClick={() => setSelectedEvent(null)}
          onKeyPress={(e) => {
            if (e.key === 'Escape') {
              setSelectedEvent(null);
            }
          }}
        >
          {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
          <div 
            ref={modalRef}
            className="modal-content" 
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              className="modal-close" 
              onClick={() => setSelectedEvent(null)}
              aria-label="Close event details"
            >
              ×
            </button>
            <div className="modal-header">
              <span className="modal-symbol" aria-hidden="true">{selectedEvent.symbol || getSymbol(selectedEvent.category || 'technical')}</span>
              <h2 id="modal-title">{selectedEvent.name}</h2>
            </div>
            <p className="modal-description">{selectedEvent.description}</p>
            
            <div className="modal-section">
              <h3>Rules & Regulations</h3>
              {selectedEvent.rules && selectedEvent.rules.length > 0 && (
                <ul className="modal-rules">
                  {selectedEvent.rules.map((rule, index) => (
                    <li key={index}>{rule}</li>
                  ))}
                </ul>
              )}
              {selectedEvent.rulesLink && (
                <a 
                  href={selectedEvent.rulesLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn-rules-regulations"
                  onClick={(e) => e.stopPropagation()}
                >
                  📄 View Rules & Regulations
                </a>
              )}
            </div>

            <div className="modal-section">
              <h3>Event Coordinator</h3>
              <div className="modal-coordinator">
                <p><strong>
                  {selectedEvent.coordinators?.[0]?.name || selectedEvent.coordinator?.name || 'TBA'}
                </strong></p>
                <a 
                  href={`tel:${selectedEvent.coordinators?.[0]?.phone || selectedEvent.coordinator?.phone || ''}`}
                  onClick={(e) => e.stopPropagation()}
                >
                  {selectedEvent.coordinators?.[0]?.phone || selectedEvent.coordinator?.phone || 'TBA'}
                </a>
              </div>
            </div>

            {isAuthenticated && (
              <button 
                className={`btn-register-modal ${isEventRegistered(getEventId(selectedEvent)) ? 'registered' : ''}`}
                onClick={(e) => handleRegisterEvent(selectedEvent, e)}
                disabled={registering === getEventId(selectedEvent) || isEventRegistered(getEventId(selectedEvent))}
              >
                {registering === getEventId(selectedEvent) ? 'Registering...' : 
                 isEventRegistered(getEventId(selectedEvent)) ? '✓ Already Registered' : 'Register for this Event'}
              </button>
            )}
            {!isAuthenticated && (
              <Link to="/login" className="btn-register-modal">
                Login to Register
              </Link>
            )}
          </div>
        </div>
      )}

      <section className="technical-cta">
        <h2>Ready to Compete?</h2>
        <p>Register now and get access to all events</p>
        <Link to="/register" className="btn-register-tech">
          Register Now
        </Link>
      </section>

      <ScrollToTop theme="technical" />

      <style>{`
        .event-card.technical .event-name {
          font-size: 2.6rem !important;
          font-weight: 800;
          letter-spacing: 1px;
          margin-bottom: 0.5rem;
        }

        .btn-enhanced {
          background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%) !important;
          border: 2px solid var(--tech-blue) !important;
          color: var(--tech-blue) !important;
          border-radius: 8px !important;
          padding: 10px 20px !important;
          font-weight: 600 !important;
          font-size: 0.9rem !important;
          transition: all 0.3s ease !important;
          position: relative !important;
          overflow: hidden !important;
        }

        .btn-enhanced::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(52, 152, 219, 0.3), transparent);
          transition: left 0.6s ease;
        }

        .btn-enhanced:hover::before {
          left: 100%;
        }

        .btn-enhanced:hover {
          background: var(--tech-blue) !important;
          color: white !important;
          transform: translateY(-2px) !important;
          box-shadow: 0 8px 25px rgba(52, 152, 219, 0.4) !important;
        }

        .modal-header {
          background: linear-gradient(135deg, rgba(52, 152, 219, 0.08) 0%, rgba(0, 0, 0, 0.95) 100%) !important;
          border-radius: 12px 12px 0 0 !important;
          padding: 2rem !important;
          border-bottom: 1px solid rgba(52, 152, 219, 0.2) !important;
        }
      `}</style>
      </main>
    </div>
  );
};

export default Technical;