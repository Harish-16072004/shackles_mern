import { useEffect, useRef, useCallback } from 'react';

/**
 * useFocusTrap - Trap focus within a modal/dialog
 * @param {boolean} isActive - Whether trap is active
 * @returns {ref} - Ref to attach to container element
 */
export const useFocusTrap = (isActive = false) => {
  const containerRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isActive || !containerRef.current) return;

    // Store currently focused element
    previousFocusRef.current = document.activeElement;

    // Get all focusable elements
    const focusableElements = containerRef.current.querySelectorAll(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    // Focus first element
    if (firstElement) {
      firstElement.focus();
    }

    // Trap focus
    const handleTabKey = (e) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        // Shift + Tab
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        }
      } else {
        // Tab
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    };

    document.addEventListener('keydown', handleTabKey);

    return () => {
      document.removeEventListener('keydown', handleTabKey);
      
      // Restore focus when modal closes
      if (previousFocusRef.current && previousFocusRef.current.focus) {
        previousFocusRef.current.focus();
      }
    };
  }, [isActive]);

  return containerRef;
};

/**
 * useFocusOnMount - Focus element on mount
 * @param {boolean} shouldFocus - Whether to auto-focus
 * @returns {ref} - Ref to attach to element
 */
export const useFocusOnMount = (shouldFocus = true) => {
  const elementRef = useRef(null);

  useEffect(() => {
    if (shouldFocus && elementRef.current) {
      elementRef.current.focus();
    }
  }, [shouldFocus]);

  return elementRef;
};

/**
 * useRestoreFocus - Restore focus when component unmounts
 */
export const useRestoreFocus = () => {
  const previousFocusRef = useRef(null);

  const storeFocus = useCallback(() => {
    previousFocusRef.current = document.activeElement;
  }, []);

  const restoreFocus = useCallback(() => {
    if (previousFocusRef.current && previousFocusRef.current.focus) {
      previousFocusRef.current.focus();
    }
  }, []);

  useEffect(() => {
    storeFocus();
    return () => {
      restoreFocus();
    };
  }, [storeFocus, restoreFocus]);

  return { storeFocus, restoreFocus };
};

/**
 * skipToContent - Skip navigation to main content
 */
export const skipToContent = () => {
  const mainContent = document.getElementById('main-content');
  if (mainContent) {
    mainContent.setAttribute('tabindex', '-1');
    mainContent.focus();
    mainContent.removeAttribute('tabindex');
  }
};

export default {
  useFocusTrap,
  useFocusOnMount,
  useRestoreFocus,
  skipToContent
};
