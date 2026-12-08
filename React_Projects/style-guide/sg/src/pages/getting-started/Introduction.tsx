import {
  ArrowRight,
  Check,
  Download,
  FileText,
  Settings,
  Shield,
  Sparkles,
  Tag,
  Zap
} from "lucide-react";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import packageInfo from "../../../package.json";
import { Button } from "../../components/common/Button/Button";
import { Card } from "../../components/common/Card/Card";
import { Skeleton } from "../../components/common/Skeleton";
import { PageNavigation } from "../../components/PageNavigation";
import { SectionHeader } from "../../components/SectionHeader";

// Skeleton loading component for Introduction page
const IntroductionSkeleton: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      <div className="flex flex-col gap-8">
        <div className="flex-1 min-w-0">
          <section className="space-y-8">
            {/* Version Badge Skeleton */}
            <div className="flex items-center justify-center gap-4 mb-4">
              <Skeleton variant="rounded" width={100} height={36} className="rounded-full" />
            </div>

            {/* Hero Section Skeleton */}
            <div className="mb-16 text-center">
              <Skeleton variant="text" width="60%" height={56} className="mx-auto mb-6" />
              <Skeleton variant="text" width="80%" height={28} className="mx-auto mb-2" />
              <Skeleton variant="text" width="70%" height={28} className="mx-auto" />
              <div className="flex items-center justify-center gap-4 mt-8">
                <Skeleton variant="rounded" width={140} height={44} />
                <Skeleton variant="rounded" width={160} height={44} />
              </div>
            </div>

            {/* Feature Cards Skeleton */}
            <div className="grid grid-cols-1 gap-8 mb-16 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Skeleton variant="rounded" width={48} height={48} className="rounded-xl" />
                    <Skeleton variant="text" width={140} height={24} />
                  </div>
                  <Skeleton variant="text" width="90%" height={20} className="mb-4" />
                  <div className="space-y-2">
                    {[1, 2, 3, 4].map((j) => (
                      <div key={j} className="flex items-center gap-2">
                        <Skeleton variant="circular" width={16} height={16} />
                        <Skeleton variant="text" width={`${60 + Math.random() * 30}%`} height={18} />
                      </div>
                    ))}
                  </div>
                </Card>
              ))}
            </div>

            {/* Getting Started Section Skeleton */}
            <div className="mb-16">
              <div className="mb-6">
                <Skeleton variant="text" width={280} height={32} />
              </div>
              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="p-6 border-t-4 border-t-[--md-sys-color-outline-variant]">
                    <div className="flex items-center gap-3 mb-4">
                      <Skeleton variant="circular" width={40} height={40} />
                      <Skeleton variant="text" width={120} height={24} />
                    </div>
                    <Skeleton variant="text" width="95%" height={18} className="mb-2" />
                    <Skeleton variant="text" width="80%" height={18} className="mb-4" />
                    <Skeleton variant="rounded" width={160} height={40} />
                  </Card>
                ))}
              </div>
            </div>

            {/* Page Navigation Skeleton */}
            <div className="flex justify-end">
              <Skeleton variant="rounded" width={200} height={48} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

const Introduction: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Show skeleton for minimum 0.6 seconds on page load
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const version = packageInfo.version || "1.0.0";
  const features = [
    {
      title: "React MUI Integration",
      description: "Built on MUI components with M3 design standards",
      icon: Sparkles,
      details: [
        "MUI component library integration",
        "Customizable component variants",
        "Consistent M3 patterns",
      ],
    },
    {
      title: "Tailwind CSS Styling",
      description: "Enhanced styling with Tailwind CSS utilities",
      icon: Zap,
      details: [
        "Utility-first customization",
        "Responsive design patterns",
        "M3 color system utilities",
        "Flexible component styling",
      ],
    },
    {
      title: "Developer Experience",
      description: "Built for modern development workflows",
      icon: Shield,
      details: [
        "TypeScript support",
        "Auto dark mode",
        "WCAG 2.1 AA compliant",
        "Comprehensive documentation",
      ],
    },
  ];

  // Show skeleton while loading
  if (isLoading) {
    return <IntroductionSkeleton />;
  }

  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      <div className="flex flex-col gap-8">
        <div className="flex-1 min-w-0">
          <section className="space-y-8">
            {/* Version Info */}
            <div
              id="version-info"
              className="flex items-center justify-center gap-4 mb-4"
            >
              <div 
                data-testid="version-badge"
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container]"
              >
                <Tag className="w-4 h-4" />
                <span className="text-body-small font-medium">v{version}</span>
              </div>
            </div>

            {/* Hero Section */}
            <div id="hero" className="mb-16 text-center">
              <h1 className="text-display-large font-medium text-[--md-sys-color-on-surface] mb-6">
                ReactorCX Design System
              </h1>

              <p className="text-title-large text-[--md-sys-color-on-surface-variant] max-w-3xl mx-auto">
                A comprehensive implementation of Material Design 3 principles
                using React MUI components, enhanced with Tailwind CSS for
                flexible customization and modern styling capabilities.
              </p>
              <div className="flex items-center justify-center gap-4 mt-8">
                <Button
                  variant="filled"
                  color="primary"
                  size="medium"
                  onClick={() => navigate("/docs/getting-started/installation")}
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                >
                  Get Started
                </Button>
                <Button
                  variant="outlined"
                  size="medium"
                  color="primary"
                  onClick={() => navigate("/docs/components/avatars")}
                >
                  View Components
                </Button>
              </div>
            </div>

            {/* Key Features */}
            <div
              id="features"
              className="grid grid-cols-1 gap-8 mb-16 md:grid-cols-3"
            >
              {features.map((feature, index) => (
                <Card key={index} data-testid="feature-card" className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-primary-container] flex items-center justify-center">
                      <feature.icon className="w-6 h-6 text-[--md-sys-color-primary]" />
                    </div>
                    <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface]">
                      {feature.title}
                    </h3>
                  </div>
                  <p className="text-body-medium text-[--md-sys-color-on-surface-variant] mb-4">
                    {feature.description}
                  </p>
                  <ul className="space-y-2">
                    {feature.details.map((detail, idx) => (
                      <li
                        key={idx}
                        className="flex items-center gap-2 text-body-medium text-[--md-sys-color-on-surface-variant]"
                      >
                        <Check className="w-4 h-4 text-[--md-sys-color-primary]" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>

            {/* Getting Started Steps */}
            <div id="getting-started" className="mb-16">
              <SectionHeader title="Getting Started in 3 Steps" />
              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                <Card data-testid="step-card" className="p-6 border-t-4 border-t-[--md-sys-color-primary] border-[--md-sys-color-outline-variant]">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-[--md-sys-color-primary-container] flex items-center justify-center text-[--md-sys-color-on-primary-container] font-bold text-title-medium">
                      1
                    </div>
                    <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface]">
                      Installation
                    </h3>
                  </div>
                  <p className="text-body-medium text-[--md-sys-color-on-surface-variant] mb-4">
                    Install React MUI, Tailwind CSS, and the ReactorCX Design
                    System.
                  </p>
                  <Button
                    variant="outlined"
                    color="primary"
                    leftIcon={<Download className="w-4 h-4" />}
                    onClick={() =>
                      navigate("/docs/getting-started/installation")
                    }
                  >
                    Installation Guide
                  </Button>
                </Card>

                <Card data-testid="step-card" className="p-6 border-t-4 border-t-[--md-sys-color-primary]">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-[--md-sys-color-primary-container] flex items-center justify-center text-[--md-sys-color-on-primary-container] font-bold text-title-medium">
                      2
                    </div>
                    <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface]">
                      Configuration
                    </h3>
                  </div>
                  <p className="text-body-medium text-[--md-sys-color-on-surface-variant] mb-4">
                    Configure MUI theme and Tailwind CSS for M3 design system.
                  </p>
                  <Button
                    variant="outlined"
                    color="primary"
                    leftIcon={<Settings className="w-4 h-4" />}
                    onClick={() => navigate("/docs/customization/theming")}
                  >
                    Configuration Guide
                  </Button>
                </Card>

                <Card data-testid="step-card" className="p-6 border-t-4 border-t-[--md-sys-color-primary]">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-[--md-sys-color-primary-container] flex items-center justify-center text-[--md-sys-color-on-primary-container] font-bold text-title-medium">
                      3
                    </div>
                    <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface]">
                      Build
                    </h3>
                  </div>
                  <p className="text-body-medium text-[--md-sys-color-on-surface-variant] mb-4">
                    Start building with MUI components and Tailwind CSS
                    utilities.
                  </p>
                  <Button
                    variant="outlined"
                    color="primary"
                    leftIcon={<FileText className="w-4 h-4" />}
                    onClick={() =>
                      navigate("/docs/getting-started/quick-start")
                    }
                  >
                    Quick Start Guide
                  </Button>
                </Card>
              </div>
            </div>

            <PageNavigation
              data-testid="page-navigation"
              nextPage={{
                title: "Installation",
                path: "/docs/getting-started/installation",
              }}
            />
          </section>
        </div>
      </div>
    </div>
  );
};

export default Introduction;
