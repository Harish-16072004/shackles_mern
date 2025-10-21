import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import SEO from '../../components/SEO/SEO';
import api from '../../services/api';
import { useFocusTrap } from '../../utils/focusManagement';
import '../../styles/Events.css';
import ScrollToTop from '../../components/common/ScrollToTop';

// Updated: Oct 11, 2025 - Latest content changes
const NonTechnical = () => {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [registeredEvents, setRegisteredEvents] = useState(new Set());
  const [loading, setLoading] = useState(true); // Show loading to prevent content flash
  // eslint-disable-next-line no-unused-vars
  const [registering, setRegistering] = useState(null);
  const [nonTechnicalEvents, setNonTechnicalEvents] = useState([]);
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
    return symbols[category] || '○';
  };

  // Fallback static events (used if API fails)
  const staticNonTechnicalEvents = [
    {
      id: 'survival-bid',
      name: 'SURVIVAL BID',
      symbol: '○',
      description: 'Experience the thrill of the Indian Premier League like never before! Step into the shoes of a franchise owner in this exciting IPL Auction event. With a fixed budget in hand, teams will bid for real-life IPL players to create their ultimate squad. Strategy, cricket knowledge, and smart bidding will be the key to victory. ',
      rules: [],
      rulesLink: 'https://drive.google.com/file/d/1KTQdrih_bUxXPmjdbSEpjhJNmmHq9Eq-/view?usp=sharing',
      coordinator: {
        name: 'SIVASH',
        phone: '+91 9360462604',
      },
 
    },
    {
      id: 'film-quest',
      name: 'FILM QUEST',
      symbol: '○',
      description: 'Dive deep into the vibrant world of Kollywood! We\'re testing everything: iconic dialogues, chart-busting music, legendary actors and actresses, cult-favorite directors, and unforgettable movie moments. Whether you grew up with the black-and-white era or are addicted to today\'s pan-Indian hits, this quiz is for you. Gather your friends, brush up on your cinema history, and get ready for a fun, thrilling, and nostalgic event! May the best cinephile win!',
      rules: [],
      rulesLink: 'https://drive.google.com/file/d/1-CyDq8UKic_NclmdLZyz0IEcN--tq6UV/view?usp=sharing',
      coordinator: {
        name: 'ILAKKIYA RAJAN KALAI',
        phone: '+91 9360644238',
      },
    },
    {
      id: 'red-light-green-light',
      name: 'RED LIGHT GREEN LIGHT',
      symbol: '○',
      description: 'Step into the thrilling world of Squid Game! In this fun-filled challenge, participants must reach the finish line — but beware! Move only on Green Light and freeze instantly on Red Light. Any movement caught during the red signal means elimination! Test your focus, reflexes, and nerves in this exciting survival-style event.',
      rules: [],
      rulesLink: 'https://drive.google.com/file/d/1OgSj86iz3-rMgmKIOgp36quxQqrklvbq/view?usp=sharing',
      coordinator: {
        name: 'THARUN RAJ',
        phone: '+91 6369516359',
      },
    },
    {
      id: 'dalgona-candy',
      name: 'DALGONA CANDY',
      symbol: '○',
      description: 'Put your patience and precision to the test in this sweet yet tricky challenge! Participants must carefully carve out the shape from the dalgona candy without cracking it. One wrong move and you\'re out! Can you keep your cool and complete the shape in time?',
      rules: [],
      rulesLink: 'https://drive.google.com/file/d/1mjwyhzVdWRutNSB2_ETfj7JGIQDwM0Cj/view?usp=sharing',
      coordinator: {
        name: 'JEYA PRAKASH',
        phone: '+91 6385237887',
      },
    },
  ];

  // Use static events directly - no API calls
  useEffect(() => {
    console.log('✅ Using static non-technical events data');
    setNonTechnicalEvents(staticNonTechnicalEvents);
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
    <div className="technical-events non-technical-page">
      <SEO 
        title="Non-Technical Events - Shackles | ACGCET"
        description="Join fun and creative non-technical events including Photography, Gaming, Treasure Hunt, and Quiz Competition at Shackles 2025."
        keywords="non-technical events, photography, gaming, treasure hunt, quiz, ACGCET, karaikudi"
        url="https://www.shackles.online/events/non-technical"
      />
      <main id="main-content">
        <section className="technical-hero">
          <div className="hero-symbol non-tech-symbol" aria-hidden="true">○</div>
          <h1 className="technical-title non-tech-title">Non-Technical Events</h1>
          <p className="technical-subtitle">4 Fun-Filled Events for Everyone</p>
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
          <div className="container">
            {nonTechnicalEvents.map((event) => {
            const symbol = event.symbol || getSymbol(event.category || 'non-technical');
            return (
            <div 
              key={event._id || event.id} 
              className="event-card non-technical"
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
                  <button className="btn-view-details btn-non-tech btn-enhanced">View Details</button>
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
              <span className="modal-symbol non-tech-modal-symbol" aria-hidden="true">{selectedEvent.symbol || getSymbol(selectedEvent.category || 'non-technical')}</span>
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
        <h2>Ready to Have Fun?</h2>
        <p>Register now and get access to all events</p>
        <Link to="/register" className="btn-register-tech">
          Register Now
        </Link>
      </section>

      <ScrollToTop theme="non-technical" />

      <style>{`
        .non-tech-symbol,
        .non-tech-title {
          color: rgba(0, 168, 232, 1) !important;
          text-shadow: 0 0 30px rgba(0, 168, 232, 0.8) !important;
        }

        .event-card.non-technical {
          border-color: rgba(0, 168, 232, 0.5);
          background: linear-gradient(135deg, rgba(0, 168, 232, 0.1) 0%, rgba(0, 0, 0, 0.8) 100%);
        }

        .event-card.non-technical::before {
          background: radial-gradient(circle, rgba(0, 168, 232, 0.2) 0%, transparent 70%);
        }

        .event-card.non-technical:hover {
          border-color: rgba(0, 168, 232, 0.8);
          box-shadow: 0 20px 60px rgba(0, 168, 232, 0.5);
        }

        .event-card.non-technical .event-symbol {
          color: rgba(0, 168, 232, 1);
        }

        .event-card.non-technical:hover .event-symbol {
          color: rgba(0, 168, 232, 1);
        }

        .event-card.non-technical .event-name {
          font-size: 2.6rem !important;
          font-weight: 800;
          letter-spacing: 1px;
          margin-bottom: 0.5rem;
        }

        .btn-enhanced {
          background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%) !important;
          border: 2px solid rgba(0, 168, 232, 1) !important;
          color: white !important;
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
          background: linear-gradient(90deg, transparent, rgba(0, 168, 232, 0.4), transparent);
          transition: left 0.6s ease;
        }

        .btn-enhanced:hover::before {
          left: 100%;
        }

        .btn-enhanced:hover {
          background: rgba(0, 168, 232, 1) !important;
          color: black !important;
          transform: translateY(-2px) !important;
          box-shadow: 0 8px 25px rgba(0, 168, 232, 0.5) !important;
        }

        .btn-non-tech {
          background: rgba(0, 168, 232, 1) !important;
          border-color: rgba(0, 168, 232, 1) !important;
        }

        .btn-non-tech:hover {
          background: transparent !important;
          color: rgba(0, 168, 232, 1) !important;
          box-shadow: 0 5px 20px rgba(0, 168, 232, 0.6) !important;
        }

        .non-tech-modal-symbol {
          color: rgba(0, 168, 232, 1) !important;
        }

        .modal-content {
          border-color: rgba(0, 168, 232, 1) !important;
        }

        .modal-header {
          background: linear-gradient(135deg, rgba(0, 168, 232, 0.1) 0%, rgba(0, 0, 0, 0.95) 100%) !important;
          border-radius: 12px 12px 0 0 !important;
          padding: 2rem !important;
          border-bottom: 1px solid rgba(0, 168, 232, 0.3) !important;
        }

        .modal-rules li::before {
          color: rgba(0, 168, 232, 1) !important;
        }
      `}</style>
      </main>
    </div>
  );
};

export default NonTechnical;