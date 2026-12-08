import React from 'react';
import { useLocation } from 'react-router-dom';

interface ExampleLayoutProps {
  children: React.ReactNode;
}

const ExampleLayout: React.FC<ExampleLayoutProps> = ({ children }) => {
  const location = useLocation();
  const isExamplePage = location.pathname.startsWith('/docs/examples');

  return (
    <div className="flex-1 pl-80">
      <main className="min-h-screen ">
        <div className="h-16 border-b border-[--md-sys-color-outline-variant] flex items-center px-6">
          <h1 className="text-xl font-semibold text-[--md-sys-color-on-surface]">
            {location.pathname.split('/').pop()?.split('-').map(word =>
              word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' ')}
          </h1>
        </div>
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
};

export default ExampleLayout; 