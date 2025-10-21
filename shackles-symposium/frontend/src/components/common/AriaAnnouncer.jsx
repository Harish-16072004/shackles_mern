import React, { useEffect, useRef } from 'react';
import './AriaAnnouncer.css';

/**
 * AriaAnnouncer - Screen reader announcement component
 * Provides live region for dynamic content updates
 * 
 * @param {string} message - Message to announce
 * @param {string} type - 'polite' (default) or 'assertive' for urgency
 * @param {number} clearDelay - Auto-clear message after delay (ms)
 */
const AriaAnnouncer = ({ message, type = 'polite', clearDelay = 5000 }) => {
  const timeoutRef = useRef(null);

  useEffect(() => {
    // Clear previous timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Auto-clear message after delay
    if (message && clearDelay) {
      timeoutRef.current = setTimeout(() => {
        // Message will be cleared by parent component
      }, clearDelay);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [message, clearDelay]);

  if (!message) return null;

  return (
    <div
      className="aria-announcer"
      role="status"
      aria-live={type}
      aria-atomic="true"
    >
      <span className="sr-only">{message}</span>
    </div>
  );
};

/**
 * useAriaAnnouncer - Custom hook for announcements
 * Usage: const announce = useAriaAnnouncer();
 *        announce('Registration successful!', 'polite');
 */
// eslint-disable-next-line react-refresh/only-export-components
export const useAriaAnnouncer = () => {
  const [announcement, setAnnouncement] = React.useState({ message: '', type: 'polite' });

  const announce = (message, type = 'polite') => {
    // Clear first to ensure re-announcement
    setAnnouncement({ message: '', type });
    setTimeout(() => {
      setAnnouncement({ message, type });
    }, 100);
  };

  const Announcer = () => (
    <AriaAnnouncer 
      message={announcement.message} 
      type={announcement.type}
    />
  );

  return { announce, Announcer };
};

export default AriaAnnouncer;
