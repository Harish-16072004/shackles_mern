import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';
import '../../styles/Technical.css';

// Updated: Oct 11, 2025 - Latest content changes
const Technical = () => {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [registeredEvents, setRegisteredEvents] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(null);
  const [technicalEvents, setTechnicalEvents] = useState([]);
  const [usingFallback, setUsingFallback] = useState(false);
  const { isAuthenticated } = useAuth();

  // Helper function to get consistent event ID
  const getEventId = (event) => {
    return event._id || event.id;
  };

  // Fallback static events (used if API fails)
  const staticTechnicalEvents = [
    {
      id: 'innovation-duel',
      name: 'INNOVATION DUEL',
      symbol: '■',
      description: "Paper presentation is a platform for aspiring mechanical engineers to showcase their innovative ideas, research insights, and technical prowess. This event aims to encourage analytical thinking, effective communication, and academic research among students. Present your ideas, defend your concepts, and engage in technical discourse with peers and experts in the field.",
      rules: [
        'To be added'
      ],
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
      rules: [
        'TO BE ADDED'
      ],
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
      rules: [
        'TO BE ADDED'
      ],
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
      rules: [
        'TO BE ADDED'
      ],
      coordinator: {
        name: 'MUTHUVEL',
        phone: '+91 7904876985',
      },
    },
    {
      id: 'engine-gamble',
      name: 'ENGINE GAMBLE',
      symbol: '■',
      description: 'Engine Gamble is an exciting hands-on event designed for budding mechanical minds! In teams of two, participants will assemble and dismantle an IC engine. The challenge isn’t just about speed—it’s about precision, teamwork, and smart handling of tools while following safety protocols. Once the practical task is done, a short viva will test your technical knowledge and understanding of the engine. It’s the ultimate blend of skill, presence of mind, and mechanical passion! ',
      rules: [
        'TO BE ADDED',
      ],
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
      rules: [
        'TO BE ADDED',
      ],
      coordinator: {
        name: 'ANEES AHAMED',
        phone: '+91 9486213899',
      },
    },
  ];

  // Fetch events from API
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get('/events?category=technical');
        const { data } = response;
        
        if (data && data.data && Array.isArray(data.data) && data.data.length > 0) {
          console.log(`✅ Loaded ${data.data.length} technical events from database`);
          setTechnicalEvents(data.data);
          setUsingFallback(false);
        } else {
          console.log('⚠️ No events in database, using static fallback');
          setTechnicalEvents(staticTechnicalEvents);
          setUsingFallback(true);
        }
      } catch (error) {
        console.error('❌ Error fetching events:', error.message);
        setTechnicalEvents(staticTechnicalEvents);
        setUsingFallback(true);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  // Fetch user's registered events on mount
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
    e.stopPropagation(); // Prevent modal from opening
    
    if (!isAuthenticated) {
      alert('Please login to register for events');
      return;
    }

    const eventId = getEventId(event);

    // Check if this is a real event from database (has _id) or static fallback
    if (!event._id) {
      alert('⚠️ Event registration is currently unavailable.\n\nEvents are being set up in the database. Please check back later or contact the organizers for more information.');
      return;
    }

    if (registeredEvents.has(eventId)) {
      alert('You are already registered for this event');
      return;
    }

    setRegistering(eventId);
    try {
      const { data } = await api.post(`/event-registrations/${eventId}/register`, {
        isTeamEvent: event.teamSize ? true : false,
        teamMembers: [] // For now, empty. Can add team member modal later
      });

      alert(`✅ Successfully registered for ${event.name}!`);
      setRegisteredEvents(new Set([...registeredEvents, eventId]));
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      alert(`❌ ${message}`);
    } finally {
      setRegistering(null);
    }
  };

  const isEventRegistered = (eventId) => {
    if (!eventId) return false;
    return registeredEvents.has(eventId.toString());
  };

  return (
    <div className="technical-events">
      <section className="technical-hero">
        <div className="hero-symbol">■</div>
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
          {usingFallback && (
            <div className="fallback-notice">
              <div className="fallback-icon">⚠️</div>
              <div className="fallback-content">
                <h3>Preview Mode</h3>
                <p>You're viewing event information. Registration will be available once the database setup is complete.</p>
              </div>
            </div>
          )}
          
          <section className="technical-grid">
            <div className="container">
              {technicalEvents.map((event) => {
                const eventId = getEventId(event);
                return (
                  <div 
                    key={eventId} 
                    className="event-card technical"
                    onClick={() => setSelectedEvent(event)}
                  >
                    <div className="event-symbol">{event.symbol}</div>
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
                        <button className="btn-view-details">View Details</button>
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
        <div className="event-modal" onClick={() => setSelectedEvent(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedEvent(null)}>
              ×
            </button>
            <div className="modal-header">
              <span className="modal-symbol">{selectedEvent.symbol}</span>
              <h2>{selectedEvent.name}</h2>
            </div>
            <p className="modal-description">{selectedEvent.description}</p>
            
            <div className="modal-section">
              <h3>Rules & Regulations</h3>
              <ul className="modal-rules">
                {selectedEvent.rules?.map((rule, index) => (
                  <li key={index}>{rule}</li>
                )) || <li>Rules to be announced</li>}
              </ul>
            </div>

            <div className="modal-section">
              <h3>Prizes</h3>
              <p className="modal-prizes">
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
        <p>Register now for ₹299 and get access to all events</p>
        <Link to="/register" className="btn-register-tech">
          Register Now
        </Link>
      </section>
    </div>
  );
};

export default Technical;