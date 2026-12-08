import { useEffect, RefObject } from 'react';

/**
 * React hook for auto-focusing an element when it becomes visible
 * @param ref - Ref object for the element to focus
 * @param hasAutoFocus - Whether to auto-focus
 * @param delay - Delay in milliseconds before focusing (default: 600)
 */
export const useAutoFocus = (
  ref: RefObject<HTMLElement>,
  hasAutoFocus: boolean = true,
  delay: number = 600
): void => {
  useEffect(() => {
    if (!hasAutoFocus || !ref.current) {
      return;
    }

    const timer = setTimeout(() => {
      ref.current?.focus();
      if (ref.current && 'autofocus' in ref.current) {
        (ref.current as any).autofocus = true;
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [ref, hasAutoFocus, delay]);
};

