import { ChevronUp } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import { useTheme } from "../../theme";
import { OnThisPage } from "../OnThisPage";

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
  const [_activeHeading, setActiveHeading] = useState<string>("");
  const [showScrollTop, setShowScrollTop] = useState(false);
  const { theme: _theme, setTheme: _setTheme } = useTheme();
  const location = useLocation();

  // Extract h1 and h2 headings from the page content
  useEffect(() => {
    // Reset headings when location changes
    setHeadings([]);
    setActiveHeading("");

    const extractHeadings = () => {
      const mainContent = document.querySelector(".page-content");
      if (mainContent) {
        // Select h1 and h2 elements
        const headingElements = mainContent.querySelectorAll("h1, h2");
        const headingsData: HeadingInfo[] = Array.from(headingElements).map(
          (heading) => {
            // If heading doesn't have an id, create one from its text
            if (!heading.id) {
              heading.id =
                heading.textContent?.toLowerCase().replace(/\s+/g, "-") || "";
            }
            return {
              id: heading.id,
              text: heading.textContent || "",
              level: parseInt(heading.tagName[1]), // 1 for h1, 2 for h2
            };
          },
        );
        return headingsData;
      }
      return [];
    };

    // Try to extract headings with multiple attempts for initial page load
    let attempts = 0;
    const maxAttempts = 5;

    const attemptExtraction = () => {
      const headingsData = extractHeadings();
      if (headingsData.length > 0) {
        setHeadings(headingsData);
      } else if (attempts < maxAttempts) {
        attempts++;
        // Retry with increasing delay for initial page load
        setTimeout(attemptExtraction, 100 * attempts);
      }
    };

    // Use requestAnimationFrame to ensure DOM has been painted
    requestAnimationFrame(() => {
      setTimeout(attemptExtraction, 50);
    });

    return () => {
      attempts = maxAttempts; // Stop retries on cleanup
    };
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
        rootMargin: "-20% 0px -60% 0px", // Adjust the root margin to trigger earlier
      },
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

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Add smooth scroll behavior when clicking navigation items
  const _handleNavClick = (headingId: string) => {
    const element = document.getElementById(headingId);
    if (element) {
      const headerOffset = 100; // Adjust this value based on your header height
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition =
        elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Global smooth scroll and highlight to anchor on hash change or route change
  useEffect(() => {
    // Wait for DOM update
    setTimeout(() => {
      if (window.location.hash) {
        const id = window.location.hash.replace('#', '');
        const el = document.getElementById(id);
        if (el) {
          // Scroll smoothly to the element, offset for header
          const headerOffset = 100;
          const elementPosition = el.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
        }
      }
    }, 200);
  }, [location.hash, location.pathname, children]);

  return (
    <div className="relative min-h-screen">
      {/* Main content */}
      <div
        className={`ml-10 flex-1 page-content w-full ${!location.pathname.includes("/docs/examples/dashboard") && !location.pathname.includes("/docs/patterns/") && !location.pathname.includes("/docs/components/data-tables") ? "max-w-6xl" : ""} mx-auto`}
      >
        {children}
      </div>

      {/* On This Page navigation - Hidden for Dashboard, Patterns, Data Tables, and Introduction */}
      {headings.length > 0 &&
        !location.pathname.includes("/docs/examples/dashboard") &&
        !location.pathname.includes("/docs/patterns/") &&
        !location.pathname.includes("/docs/components/data-tables") &&
        !location.pathname.includes("/docs/getting-started/introduction") && (
          <div className="hidden show-on-1690 fixed top-12 left-[1500px] w-64 z-10">
            <OnThisPage
              sections={headings.map((heading) => ({
                id: heading.id,
                title: heading.text,
                level: heading.level,
              }))}
            />
          </div>
        )}

      {/* Scroll to top button */}
      <button
        onClick={scrollToTop}
        className={`fixed bottom-24 right-8 p-3 bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary] rounded-full shadow-elevation-2 transition-all duration-300 ${showScrollTop
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-10"
          }`}
      >
        <ChevronUp className="w-5 h-5" />
      </button>
    </div>
  );
};

export default PageLayout;
