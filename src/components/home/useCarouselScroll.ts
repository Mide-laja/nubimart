'use client';

import { useRef, useState, useEffect, useCallback } from 'react';

interface UseCarouselScrollOptions {
  autoPlayDelayMs?: number;
  minStepPx?: number;
}

/**
 * Provides horizontal carousel scroll controls and pause-on-hover autoplay behavior.
 */
export function useCarouselScroll({
  autoPlayDelayMs = 3500,
  minStepPx = 240,
}: UseCarouselScrollOptions = {}) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  const scroll = useCallback(
    (direction: 'left' | 'right') => {
      const el = scrollContainerRef.current;
      if (!el) return;
      const { scrollLeft, clientWidth, scrollWidth } = el;
      const step = Math.max(minStepPx, clientWidth * 0.65);

      if (direction === 'right') {
        if (scrollLeft + clientWidth >= scrollWidth - 16) {
          el.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          el.scrollTo({ left: scrollLeft + step, behavior: 'smooth' });
        }
      } else {
        if (scrollLeft <= 16) {
          el.scrollTo({ left: scrollWidth, behavior: 'smooth' });
        } else {
          el.scrollTo({ left: scrollLeft - step, behavior: 'smooth' });
        }
      }
    },
    [minStepPx]
  );

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      scroll('right');
    }, autoPlayDelayMs);
    return () => clearInterval(timer);
  }, [isPaused, autoPlayDelayMs, scroll]);

  return {
    scrollContainerRef,
    scroll,
    pauseHandlers: {
      onMouseEnter: () => setIsPaused(true),
      onMouseLeave: () => setIsPaused(false),
    },
  };
}
