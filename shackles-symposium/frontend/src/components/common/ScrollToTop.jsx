import React from 'react';
import { useScrollToTop } from '../../hooks/useScrollToTop';
import '../../styles/ScrollToTop.css';

const ScrollToTop = ({ 
  theme = 'default', 
  position = { bottom: '30px', right: '30px' },
  threshold = 300 
}) => {
  const { showScrollTop, scrollToTop } = useScrollToTop(threshold);

  if (!showScrollTop) return null;

  return (
    <button 
      className={`scroll-to-top scroll-to-top--${theme}`}
      onClick={scrollToTop}
      style={{
        bottom: position.bottom,
        right: position.right
      }}
      aria-label="Scroll to top"
    >
      ↑
    </button>
  );
};

export default ScrollToTop;