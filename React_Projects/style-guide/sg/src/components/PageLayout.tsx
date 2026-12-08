import { ChevronUp } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

import { useTheme } from '../theme';

import { OnThisPage } from './OnThisPage';

interface PageLayoutProps {
  children: React.ReactNode;
}

interface HeadingInfo {
  id: string;
  text: string;
  level: number;
}

const PageLayout: React.FC<PageLayoutProps> = ({ children }) => {
  const [headings, setHeadings] = useState<HeadingInfo[]>([]);
  const [activeHeading, setActiveHeading] = useState<string>('');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const { theme, setTheme } = useTheme();
  const location = useLocation();

  // Extract h1 and h2 headings from the page content
  useEffect(() => {
    // Reset headings when location changes
    setHeadings([]);
    setActiveHeading('');

    // Use setTimeout to ensure DOM is updated after route change
    const timeoutId = setTimeout(() => {
      const mainContent = document.querySelector('.page-content');
      if (mainContent) {
        // Select h1 and h2 elements
        const headingElements = mainContent.querySelectorAll('h1, h2');
        const headingsData: HeadingInfo[] = Array.from(headingElements).map((heading) => {
          // If heading doesn't have an id, create one from its text
          if (!heading.id) {
            heading.id = heading.textContent?.toLowerCase().replace(/\s+/g, '-') || '';
          }
          return {
            id: heading.id,
            text: heading.textContent || '',
            level: parseInt(heading.tagName[1]), // 1 for h1, 2 for h2
          };
        });
        setHeadings(headingsData);
      }
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [location.pathname, children]); // Re-run when route or children change

  // Track active heading based on scroll position
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const headingId = entry.target.id;
            // Only update if the heading is more than 50% visible
            const intersectionRatio = entry.intersectionRatio;
            if (intersectionRatio > 0.5) {
              setActiveHeading(headingId);
            }
          }
        });
      },
      {
        threshold: [0, 0.25, 0.5, 0.75, 1],
        rootMargin: '-20% 0px -60% 0px' // Adjust the root margin to trigger earlier
      }
    );

    // Observe all headings
    headings.forEach((heading) => {
      const element = document.getElementById(heading.id);
      if (element) observer.observe(element);
    });

    // Cleanup
    return () => observer.disconnect();
  }, [headings]);

  // Show/hide scroll to top button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Add smooth scroll behavior when clicking navigation items
  const handleNavClick = (headingId: string) => {
    const element = document.getElementById(headingId);
    if (element) {
      const headerOffset = 100; // Adjust this value based on your header height
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <div className="flex relative min-h-screen">
      {/* Main content */}
      <div className="flex-1 page-content max-w-7xl">
        {children}
      </div>

      {/* On This Page navigation */}
      {headings.length > 0 &&
        location.pathname !== "/docs/components/data-tables" && (
          <div className="hidden 2xl:block w-64 sticky top-24 h-[calc(100vh-6rem)] overflow-y-auto pl-8">
            <OnThisPage sections={headings.map(heading => ({
              id: heading.id,
              title: heading.text,
              level: heading.level
            }))} />
          </div>
        )}

      {/* Scroll to top button */}
      <button
        onClick={scrollToTop}
        className={`fixed bottom-24 right-8 p-3 bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary] rounded-full shadow-elevation-2 transition-all duration-300 ${showScrollTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
      >
        <ChevronUp className="w-5 h-5" />
      </button>
    </div>
  );
};

export default PageLayout;