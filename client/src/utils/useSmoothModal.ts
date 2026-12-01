import { useState, useEffect, useCallback, useRef } from "react";

/**
 * Universal Hook for Smooth Modal Lifecycle (Apple-Style Top-In, Top-Out):
 * - Entering: Smoothly cascades down from the top (animate-popup-top-in)
 * - Exiting: Smoothly glides back up into the top (animate-popup-top-out)
 */
export function useSmoothModal(isOpen: boolean, onClose: () => void, exitDuration = 440) {
  const [isRendered, setIsRendered] = useState(isOpen);
  const [isExiting, setIsExiting] = useState(false);
  const isClosingRef = useRef(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevIsOpenRef = useRef(isOpen);

  // Clear pending timers on unmount
  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  // Sync external isOpen prop changes
  useEffect(() => {
    const wasOpen = prevIsOpenRef.current;
    prevIsOpenRef.current = isOpen;

    if (isOpen) {
      if (!wasOpen) {
        // Fresh opening: reset flags and render
        if (closeTimerRef.current) {
          clearTimeout(closeTimerRef.current);
          closeTimerRef.current = null;
        }
        setIsRendered(true);
        setIsExiting(false);
        isClosingRef.current = false;
      }
    } else if (wasOpen && !isOpen) {
      // Parent changed isOpen to false directly: trigger smooth exit
      if (!isClosingRef.current) {
        isClosingRef.current = true;
        setIsExiting(true);
        closeTimerRef.current = setTimeout(() => {
          setIsRendered(false);
          setIsExiting(false);
          isClosingRef.current = false;
          closeTimerRef.current = null;
        }, exitDuration);
      }
    }
  }, [isOpen, exitDuration]);

  // Imperative close trigger (called by close button, Escape, backdrop click)
  const triggerClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    setIsExiting(true);

    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setIsRendered(false);
      setIsExiting(false);
      isClosingRef.current = false;
      closeTimerRef.current = null;
      onClose();
    }, exitDuration);
  }, [onClose, exitDuration]);

  return {
    isRendered,
    isExiting,
    triggerClose,
    modalClass: isExiting ? "animate-popup-top-out" : "animate-popup-top-in",
    backdropClass: isExiting ? "animate-backdrop-out" : "animate-backdrop-in",
  };
}
