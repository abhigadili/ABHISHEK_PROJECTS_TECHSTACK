import { ListTree } from 'lucide-react';
import React, { useEffect, useState } from 'react';

interface OnThisPageProps {
  sections: {
    id: string;
    title: string;
    children?: {
      id: string;
      title: string;
    }[];
  }[];
}

export const OnThisPage: React.FC<OnThisPageProps> = ({ sections }) => {
  const [activeSection, setActiveSection] = useState<string>(sections[0]?.id || '');

  useEffect(() => {
    const sectionIds = sections.map(s => s.id);

    const observer = new IntersectionObserver(
      (entries) => {
        // Find all currently intersecting sections
        const intersecting = entries
          .filter(entry => entry.isIntersecting)
          .map(entry => entry.target.id);

        if (intersecting.length > 0) {
          // Pick the first one in document order (based on sections array order)
          const firstIntersecting = sectionIds.find(id => intersecting.includes(id));
          if (firstIntersecting) {
            setActiveSection(firstIntersecting);
          }
        }
      },
      {
        rootMargin: '-10% 0px -70% 0px',
        threshold: 0
      }
    );

    // Observe only main section elements
    sections.forEach((section) => {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [sections]);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    const element = document.getElementById(sectionId);
    if (element) {
      const headerOffset = 100;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="w-64 p-6 sticky top-24">
      <div className="flex items-center gap-2 text-sm font-medium text-[--md-sys-color-on-surface] mb-8">
        <ListTree className="w-4 h-4" />
        <span>On this page</span>
      </div>
      <nav className="flex flex-col space-y-1 border-l border-[--md-sys-color-outline-variant]">
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            onClick={(e) => handleClick(e, section.id)}
            className={`text-sm py-1.5 pl-4 -ml-px transition-colors duration-200 ease-in-out border-l-2 ${
              activeSection === section.id
                ? 'text-[--md-sys-color-primary] font-medium border-[--md-sys-color-primary]'
                : 'text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] border-transparent'
            }`}
          >
            {section.title}
          </a>
        ))}
      </nav>
    </div>
  );
}; 