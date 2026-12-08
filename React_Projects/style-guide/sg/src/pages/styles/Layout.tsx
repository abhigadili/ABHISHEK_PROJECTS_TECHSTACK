import { Settings } from "lucide-react";
import React, { useState, useEffect } from "react";

import { Skeleton } from "../../components/common/Skeleton";

// Skeleton for Layout page
const LayoutSkeleton: React.FC = () => {
  return (
    <div className="max-w-6xl px-8 py-12">
      <div className="flex-1 min-w-0">
        {/* Header */}
        <header className="py-4">
          <nav className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Skeleton variant="rounded" width={32} height={32} />
              <Skeleton variant="text" width={100} height={24} />
            </div>
            <Skeleton variant="circular" width={40} height={40} />
          </nav>
        </header>

        {/* Main content */}
        <main className="py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} variant="rounded" width="100%" height={160} />
            ))}
          </div>
        </main>

        {/* Footer */}
        <footer className="py-4 border-t border-[--md-sys-color-outline-variant]">
          <Skeleton variant="text" width={250} height={16} />
        </footer>
      </div>
    </div>
  );
};

const Layout: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <LayoutSkeleton />;
  }

  return (
    <div className="max-w-6xl px-8 py-12">
      <div className="flex-1 min-w-0">
        <header className="py-4">
          <nav className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src="/logo.svg" alt="Logo" className="h-8" />
              <span className="text-lg font-medium">App Name</span>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-hover]">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </nav>
        </header>
        <main className="py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Content cards */}
          </div>
        </main>
        <footer className="py-4 border-t border-[--md-sys-color-outline-variant]">
          <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
            © 2024 Company Name. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Layout;
