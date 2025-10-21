import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import SEO from '../../components/SEO/SEO';
import api from '../../services/api';
import { useFocusTrap } from '../../utils/focusManagement';
import '../../styles/Events.css';
import ScrollToTop from '../../components/common/ScrollToTop';

// Updated: Oct 11, 2025 - Latest content changes
const Special = () => {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [registeredEvents, setRegisteredEvents] = useState(new Set());
  const [loading, setLoading] = useState(true); // Show loading to prevent content flash
  // eslint-disable-next-line no-unused-vars
  const [registering, setRegistering] = useState(null);
  const [specialEvents, setSpecialEvents] = useState([]);
  const { isAuthenticated } = useAuth();

  // Focus trap for modal
  const modalRef = useFocusTrap(!!selectedEvent);

  // Helper function to get symbol based on category
  const getSymbol = (category) => {
    const symbols = {
      'technical': '■',
      'non-technical': '○',
      'special': '△'
    };
    return symbols[category] || '△';
  };

  // Fallback static events (used if API fails)
  const staticSpecialEvents = [
    {
      id: 'vision-trial',
      name: 'VISION TRIAL',
      symbol: '△',
      description: 'Vision trial empowers students to present innovative ideas with real-world impact. Participants will pitch their concepts to a panel of judges, focusing on innovation, feasibility, and execution. Whether it\'s a startup idea, tech solution, or social initiative, this event fosters creativity and entrepreneurship. Winners receive prizes and mentorship opportunities. Join us and turn your vision into reality!',
      rules: [],
      rulesLink: 'https://drive.google.com/file/d/1cpP-0Qq0JolVvMRuhgx2q8FZaj7GWC8m/view?usp=sharing',
      coordinator: {
        name: 'VIGNESH',
        phone: '+91 9787537488',
      },
    },
    {
      id: 'robo-rumble',
      name: 'ROBO RUMBLE',
      symbol: '△',
      description: 'Get ready for a showdown on wheels! Participants will bring their own soccer playing robot cars, each equipped with the necessary attachments to tackle a soccer game on a miniaturized soccer field. The aim? Score more goals than your opponent in a fast-paced, action-packed game of robot soccer. Robots must navigate, dribble, and score using their design and control skills. It\'s where strategy meets skill in the race for robotic glory!',
      rules: [],
      rulesLink: 'https://drive.google.com/file/d/1Nig1Hczr4GYHyjlEzGcmLYxmwfPQep0j/view?usp=sharing',
      coordinator: {
        name: 'SHYAM SUNDAR',
        phone: '+91 8072372844',
      },
    },
  ];

  // Use static events directly - no API calls
  useEffect(() => {
    console.log('✅ Using static special events data');
    setSpecialEvents(staticSpecialEvents);
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch user's registered events only when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchRegisteredEvents();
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
    e.stopPropagation();
    
    if (!isAuthenticated) {
      alert('Please login to register for events');
      return;
    }

    // Static events don't have database IDs
    alert('⚠️ Event registration is currently unavailable.\n\nEvents are being set up in the database. Please check back later or contact the organizers for more information.');
    return;
  };

  const isEventRegistered = (eventId) => {
    return registeredEvents.has(eventId.toString());
  };

  return (
    <div className="technical-events special-page">
      <SEO 
        title="Special Events - Shackles | ACGCET"
        description="Participate in premium special events including 24-Hour Hackathon and Robo Race at Shackles 2025. Challenge yourself with these exclusive competitions."
        keywords="hackathon, robo race, special events, coding marathon, robotics, ACGCET"
        url="https://www.shackles.online/events/special"
      />
      <main id="main-content">
        <section className="technical-hero">
          <div className="hero-symbol special-symbol" aria-hidden="true">△</div>
          <h1 className="technical-title special-title">Special Events</h1>
          <p className="technical-subtitle">2 Premium Challenging Events</p>
          <Link to="/events" className="btn-back">
            ← Back to Events
          </Link>
        </section>

        {loading ? (
          <div className="loading-container">
            <p>Loading events...</p>
          </div>
        ) : (
        <section className="technical-grid">
          <div className="container special-container">
            {specialEvents.map((event) => {
            const symbol = event.symbol || getSymbol(event.category || 'special');
            return (
            <div 
              key={event._id || event.id} 
              className="event-card special"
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
                  <button className="btn-view-details btn-special btn-enhanced">View Details</button>
                  {isAuthenticated && (
                    <button 
                      className={`btn-register-event ${isEventRegistered(event._id || event.id) ? 'registered' : ''}`}
                      onClick={(e) => handleRegisterEvent(event, e)}
                      disabled={registering === (event._id || event.id) || isEventRegistered(event._id || event.id)}
                    >
                      {registering === (event._id || event.id) ? 'Registering...' : 
                       isEventRegistered(event._id || event.id) ? '✓ Registered' : 'Register Now'}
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
              <span className="modal-symbol special-modal-symbol" aria-hidden="true">{selectedEvent.symbol}</span>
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
                className={`btn-register-modal ${isEventRegistered(selectedEvent._id || selectedEvent.id) ? 'registered' : ''}`}
                onClick={(e) => handleRegisterEvent(selectedEvent, e)}
                disabled={registering === (selectedEvent._id || selectedEvent.id) || isEventRegistered(selectedEvent._id || selectedEvent.id)}
              >
                {registering === (selectedEvent._id || selectedEvent.id) ? 'Registering...' : 
                 isEventRegistered(selectedEvent._id || selectedEvent.id) ? '✓ Already Registered' : 'Register for this Event'}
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
        <h2>Ready for the Ultimate Challenge?</h2>
        <p>Register now and compete in these premium events</p>
        <Link to="/register" className="btn-register-tech">
          REGISTER NOW
        </Link>
      </section>

      <ScrollToTop theme="special"/>

      <style>{`
        .special-symbol,
        .special-title {
          color: rgba(10, 215, 161, 1) !important;
          text-shadow: 0 0 30px rgba(10, 215, 161, 0.8) !important;
        }

        .special-container {
          grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)) !important;
          max-width: 1000px;
          margin: 0 auto;
        }

        .event-card.special {
          border-color: rgba(10, 215, 161, 0.5);
          background: linear-gradient(135deg, rgba(10, 215, 161, 0.05) 0%, rgba(0, 0, 0, 0.8) 100%);
        }

        .event-card.special::before {
          background: radial-gradient(circle, rgba(10, 215, 161, 0.1) 0%, transparent 70%);
        }

        .event-card.special:hover {
          border-color: rgba(10, 215, 161, 0.8);
          box-shadow: 0 20px 60px rgba(10, 215, 161, 0.5);
        }

        .event-card.special .event-symbol {
          color: rgba(10, 215, 161, 1);
        }

        .event-card.special:hover .event-symbol {
          color: rgba(10, 215, 161, 1);
        }

        .event-card.special .event-name {
          font-size: 2.6rem !important;
          font-weight: 800;
          letter-spacing: 1px;
          margin-bottom: 0.5rem;
        }

        .btn-enhanced {
          background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%) !important;
          border: 2px solid rgba(10, 215, 161, 0.8) !important;
          color: rgba(10, 215, 161, 1) !important;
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
          background: linear-gradient(90deg, transparent, rgba(10, 215, 161, 0.3), transparent);
          transition: left 0.6s ease;
        }

        .btn-enhanced:hover::before {
          left: 100%;
        }

        .btn-enhanced:hover {
          background: rgba(10, 215, 161, 1) !important;
          color: black !important;
          transform: translateY(-2px) !important;
          box-shadow: 0 8px 25px rgba(10, 215, 161, 0.4) !important;
        }

        .btn-special {
          background: rgba(10, 215, 161, 1) !important;
          border-color: rgba(10, 215, 161, 1) !important;
          color: var(--bg-primary) !important;
        }

        .btn-special:hover {
          background: transparent !important;
          color: rgba(10, 215, 161, 1) !important;
          box-shadow: 0 5px 20px rgba(10, 215, 161, 0.5) !important;
        }

        .special-modal-symbol {
          color: rgba(10, 215, 161, 1) !important;
        }

        .modal-content {
          border-color: rgba(10, 215, 161, 1) !important;
        }

        .modal-header {
          background: linear-gradient(135deg, rgba(10, 215, 161, 0.08) 0%, rgba(0, 0, 0, 0.95) 100%) !important;
          border-radius: 12px 12px 0 0 !important;
          padding: 2rem !important;
          border-bottom: 1px solid rgba(10, 215, 161, 0.2) !important;
        }

        .modal-rules li::before {
          color: rgba(10, 215, 161, 1) !important;
        }

        @media (max-width: 768px) {
          .special-container {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
      </main>
    </div>
  );
};

export default Special;