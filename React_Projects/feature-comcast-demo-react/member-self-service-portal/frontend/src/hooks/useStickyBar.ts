import { useEffect, useState } from 'react';

/**
 * The app bar's current height. It wraps onto two rows on narrow screens,
 * so anything that sticks directly under it measures rather than assumes.
 */
export function useAppBarHeight(fallback = 84): number {
  const [height, setHeight] = useState(fallback);
  useEffect(() => {
    const bar = document.querySelector('header');
    if (!bar) return;
    const measure = () => setHeight(Math.round(bar.getBoundingClientRect().height));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(bar);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, []);
  return height;
}

/** True once the page has scrolled past `threshold` px - for a divider under a sticky bar. */
export function useScrolled(threshold = 24): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);
  return scrolled;
}
