import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';
import '../../styles/Technical.css';

// Updated: Oct 11, 2025 - Latest content changes
const Special = () => {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [registeredEvents, setRegisteredEvents] = useState(new Set());
  const [loading, setLoading] = useState(true); // Show loading to prevent content flash
  const [registering, setRegistering] = useState(null);
  const [specialEvents, setSpecialEvents] = useState([]);
  const { isAuthenticated} = useAuth();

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
      description: 'Vision trial empowers students to present innovative ideas with real-world impact. Participants will pitch their concepts to a panel of judges, focusing on innovation, feasibility, and execution. Whether it’s a startup idea, tech solution, or social initiative, this event fosters creativity and entrepreneurship. Winners receive s and mentorship opportunities. Join us and turn your vision into reality! ',
      rules: [
        'TO BE ADDED'
      ],
      coordinator: {
        name: 'VIGNESH',
        phone: '+91 9787537488',
      },
    },
    {
      id: 'robo-rumble',
      name: 'ROBO RUMBLE',
      symbol: '△',
      description: 'Get ready for a showdown on wheels! Participants will bring their own soccer playing robot cars, each equipped with the necessary attachments to tackle a soccer game on a miniaturized soccer field. The aim? Score more goals than your opponent in a fast-paced, action-packed game of robot soccer. Robots must navigate, dribble, and score using their design and control skills. It\'s where strategy meets skill in the race for robotic glory! ',
      rules: [
        'TO BE ADDED'
      ],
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
      <section className="technical-hero">
        <div className="hero-symbol special-symbol">△</div>
        <h1 className="technical-title special-title">Special Events</h1>
        <p className="technical-subtitle">2 Premium Events with Bigger Prizes</p>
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
              onClick={() => setSelectedEvent(event)}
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
                    <p className="coordinator-phone">
                      {event.coordinators?.[0]?.phone || event.coordinator?.phone || 'TBA'}
                    </p>
                  </div>
                </div>
                <div className="event-actions">
                  <button className="btn-view-details btn-special">View Details</button>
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
        <div className="event-modal" onClick={() => setSelectedEvent(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedEvent(null)}>
              ×
            </button>
            <div className="modal-header">
              <span className="modal-symbol special-modal-symbol">{selectedEvent.symbol}</span>
              <h2>{selectedEvent.name}</h2>
            </div>
            <p className="modal-description">{selectedEvent.description}</p>
            
            <div className="modal-section">
              <h3>Rules & Regulations</h3>
              <ul className="modal-rules">
                {selectedEvent.rules.map((rule, index) => (
                  <li key={index}>{rule}</li>
                ))}
              </ul>
            </div>

            <div className="modal-section">
              <h3>Prizes</h3>
              <p className="modal-prizes special-prizes">
                {selectedEvent.prizes?.first 
                  ? `🥇 ${selectedEvent.prizes.first} | 🥈 ${selectedEvent.prizes.second || 'TBA'} | 🥉 ${selectedEvent.prizes.third || 'TBA'}`
                  : selectedEvent.prizes || 'To be announced'}
              </p>
            </div>

            <div className="modal-section">
              <h3>Event Coordinator</h3>
              <div className="modal-coordinator">
                <p><strong>
                  {selectedEvent.coordinators?.[0]?.name || selectedEvent.coordinator?.name || 'TBA'}
                </strong></p>
                <p>
                  {selectedEvent.coordinators?.[0]?.phone || selectedEvent.coordinator?.phone || 'TBA'}
                </p>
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
          Register Now
        </Link>
      </section>

      <style jsx>{`
        .special-symbol,
        .special-title {
          color: var(--vip-gold) !important;
          text-shadow: 0 0 30px rgba(255, 191, 0, 0.6) !important;
        }

        .special-container {
          grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)) !important;
          max-width: 1000px;
          margin: 0 auto;
        }

        .event-card.special {
          border-color: var(--vip-gold);
          background: linear-gradient(135deg, rgba(255, 191, 0, 0.05) 0%, rgba(0, 0, 0, 0.8) 100%);
        }

        .event-card.special::before {
          background: radial-gradient(circle, rgba(255, 191, 0, 0.1) 0%, transparent 70%);
        }

        .event-card.special:hover {
          border-color: var(--player-green);
          box-shadow: 0 20px 60px rgba(255, 191, 0, 0.5);
        }

        .event-card.special .event-symbol {
          color: var(--vip-gold);
        }

        .event-card.special:hover .event-symbol {
          color: var(--player-green);
        }

        .btn-special {
          background: var(--vip-gold) !important;
          border-color: var(--vip-gold) !important;
          color: var(--bg-primary) !important;
        }

        .btn-special:hover {
          background: transparent !important;
          color: var(--vip-gold) !important;
          box-shadow: 0 5px 20px rgba(255, 191, 0, 0.5) !important;
        }

        .special-modal-symbol {
          color: var(--vip-gold) !important;
        }

        .modal-content {
          border-color: var(--vip-gold) !important;
        }

        .modal-rules li::before {
          color: var(--vip-gold) !important;
        }

        .special-prizes {
          background: rgba(255, 191, 0, 0.15) !important;
          border-color: rgba(255, 191, 0, 0.4) !important;
        }

        @media (max-width: 768px) {
          .special-container {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Special;