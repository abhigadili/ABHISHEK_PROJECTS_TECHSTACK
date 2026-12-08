import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";

import PageLayout from "./PageLayout";

const ScrollableDocs: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const location = useLocation();

  // Scroll to top when route changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="min-h-screen ">
      <PageLayout>
        <div
          className={`${!location.pathname.includes("/docs/examples/dashboard") && !location.pathname.includes("/docs/components/data-tables") && !location.pathname.includes("/docs/patterns") ? "max-w-6xl" : "max-w-7xl"} mx-auto px-6 py-12`}
        >
          {children}
        </div>
      </PageLayout>
    </div>
  );
};

export default ScrollableDocs;
