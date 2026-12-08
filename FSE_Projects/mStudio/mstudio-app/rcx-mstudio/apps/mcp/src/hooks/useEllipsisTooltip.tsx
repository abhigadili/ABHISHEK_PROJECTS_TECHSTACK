import React, { useEffect, useRef, useState } from 'react';

/**
 * React hook for showing tooltip when text is ellipsed
 * @param hideEllipsis - Whether to hide the ellipsis tooltip
 * @param delay - Delay in milliseconds before showing tooltip (default: 500)
 */
export const useEllipsisTooltip = (hideEllipsis: boolean = false, delay: number = 500) => {
  const elementRef = useRef<HTMLElement>(null);
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    if (elementRef.current) {
      elementRef.current.classList.add('text-truncate');
    }
  }, []);

  const isEllipsisActive = (): boolean => {
    if (!elementRef.current || hideEllipsis) {
      return false;
    }
    return elementRef.current.offsetWidth < elementRef.current.scrollWidth;
  };

  const showTooltipHandler = () => {
    if (isEllipsisActive()) {
      const timer = setTimeout(() => {
        setShowTooltip(true);
      }, delay);
      return () => clearTimeout(timer);
    }
  };

  const hideTooltipHandler = () => {
    setShowTooltip(false);
  };

  return {
    ref: elementRef,
    showTooltip,
    showTooltipHandler,
    hideTooltipHandler,
    isEllipsisActive
  };
};

/**
 * Component wrapper for ellipsis tooltip
 */
export const withEllipsisTooltip = <P extends object>(
  Component: React.ComponentType<P>,
  hideEllipsis: boolean = false
) => {
  return (props: P) => {
    const tooltipRef = useRef<HTMLDivElement>(null);
    const elementRef = useRef<HTMLElement>(null);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
      if (elementRef.current) {
        elementRef.current.classList.add('text-truncate');
      }
    }, []);

    const isEllipsisActive = (): boolean => {
      if (!elementRef.current || hideEllipsis) {
        return false;
      }
      return elementRef.current.offsetWidth < elementRef.current.scrollWidth;
    };

    const handleMouseEnter = () => {
      if (isEllipsisActive()) {
        timeoutRef.current = setTimeout(() => {
          if (!tooltipRef.current && elementRef.current) {
            const el = elementRef.current;
            const rect = el.getBoundingClientRect();
            const tooltip = document.createElement('div');
            tooltip.className = 'custom-ellipsis-tooltip';
            tooltip.textContent = el.innerText;
            const top = rect.bottom + window.scrollY + 8;
            const left = Math.min(
              rect.left + window.scrollX,
              window.innerWidth - 300
            );
            tooltip.style.cssText = `
              position: absolute;
              top: ${top}px;
              left: ${left}px;
              background: #333;
              color: white;
              padding: 8px;
              border-radius: 4px;
              z-index: 9999;
              max-width: 300px;
              box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            `;
            document.body.appendChild(tooltip);
            tooltipRef.current = tooltip;
          }
        }, 500);
      }
    };

    const handleMouseLeave = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (tooltipRef.current) {
        document.body.removeChild(tooltipRef.current);
        tooltipRef.current = null;
      }
    };

    useEffect(() => {
      return () => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        if (tooltipRef.current) {
          document.body.removeChild(tooltipRef.current);
        }
      };
    }, []);

    return (
      <div
        ref={elementRef as any}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <Component {...props} />
      </div>
    );
  };
};

/**
 * More practical hook version that returns props to spread
 */
export const useEllipsisTooltipProps = (hideEllipsis: boolean = false) => {
  const elementRef = useRef<HTMLElement>(null);
  const tooltipRef = useRef<HTMLElement | null>(null);
  const tooltipTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (elementRef.current) {
      elementRef.current.classList.add('text-truncate');
    }
  }, []);

  const isEllipsisActive = (): boolean => {
    if (!elementRef.current || hideEllipsis) {
      return false;
    }
    return elementRef.current.offsetWidth < elementRef.current.scrollWidth;
  };

  const handleMouseEnter = () => {
    if (isEllipsisActive()) {
      tooltipTimeout.current = setTimeout(() => {
        if (tooltipRef.current) return;
        
        const el = elementRef.current;
        if (!el) return;
        
        const rect = el.getBoundingClientRect();
        const tooltip = document.createElement('div');
        tooltip.className = 'custom-ellipsis-tooltip';
        tooltip.textContent = el.innerText;
        tooltip.style.cssText = `
          position: absolute;
          top: ${rect.bottom + window.scrollY + 8}px;
          left: ${Math.min(rect.left + window.scrollX, window.innerWidth - 300)}px;
          background: #333;
          color: white;
          padding: 8px;
          border-radius: 4px;
          z-index: 9999;
          max-width: 300px;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        `;
        document.body.appendChild(tooltip);
        tooltipRef.current = tooltip;
      }, 500);
    }
  };

  const handleMouseLeave = () => {
    if (tooltipTimeout.current) {
      clearTimeout(tooltipTimeout.current);
      tooltipTimeout.current = null;
    }
    if (tooltipRef.current) {
      document.body.removeChild(tooltipRef.current);
      tooltipRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (tooltipTimeout.current) {
        clearTimeout(tooltipTimeout.current);
      }
      if (tooltipRef.current) {
        document.body.removeChild(tooltipRef.current);
      }
    };
  }, []);

  return {
    ref: elementRef,
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave
  };
};

