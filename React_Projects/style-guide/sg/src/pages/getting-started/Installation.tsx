import {
  AlertCircle,
  BarChart3,
  Check,
  Crown,
  Download,
  FileText,
  Gift,
  Globe,
  Home,
  Package,
  Settings,
  Target,
  Terminal,
  TrendingUp,
  Wrench,
} from "lucide-react";
import React, { useState, useEffect } from "react";

import { CodeBlock } from "../../components/CodeBlock";
import { type IApp } from "../../components/common/AppSwitcher";
import { AppWrapper, type Notification, type UserInfo } from "../../components/common/AppWrapper/AppWrapper";
import { Button } from "../../components/common/Button/Button";
import { Card } from "../../components/common/Card/Card";
import { Chip } from "../../components/common/Chip";
import { SectionHeader } from "../../components/common/SectionHeader";
import { Skeleton } from "../../components/common/Skeleton";
import { PageHeader } from "../../components/PageHeader";
import { PageNavigation } from "../../components/PageNavigation";

// Page-level skeleton for Installation page
const InstallationSkeleton: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      <section className="space-y-8">
        {/* Page Header Skeleton */}
        <div className="flex items-center gap-4 mb-8">
          <Skeleton variant="rounded" width={48} height={48} />
          <Skeleton variant="text" width={200} height={40} />
        </div>

        {/* Choose Installation Method Section */}
        <div className="mb-10">
          <Skeleton variant="text" width={320} height={32} className="mb-4" />
          <Skeleton variant="text" width="80%" height={20} className="mb-6" />

          {/* Alert Box Skeleton */}
          <div className="p-4 mb-8 rounded border-l-4 border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container]">
            <div className="flex items-start gap-3">
              <Skeleton variant="circular" width={24} height={24} />
              <div className="flex-1">
                <Skeleton variant="text" width={140} height={20} className="mb-2" />
                <Skeleton variant="text" width="90%" height={16} />
              </div>
            </div>
          </div>

          {/* Installation Method Cards */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {[1, 2].map((i) => (
              <Card key={i} className="p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2 mb-1">
                  <Skeleton variant="circular" width={20} height={20} />
                  <Skeleton variant="text" width={140} height={24} />
                </div>
                <Skeleton variant="text" width="95%" height={16} />
                <Skeleton variant="text" width="80%" height={16} />
              </Card>
            ))}
          </div>
        </div>

        {/* Steps Skeleton */}
        {[1, 2, 3].map((step) => (
          <Card key={step} className="p-6">
            <Skeleton variant="text" width={200} height={28} className="mb-6" />
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <Skeleton variant="circular" width={24} height={24} />
                <Skeleton variant="text" width={180} height={24} />
              </div>
              <Skeleton variant="text" width="90%" height={18} className="mb-4" />
              <Skeleton variant="rounded" width="100%" height={80} />
            </div>
          </Card>
        ))}

        {/* Dashboard Preview Skeleton */}
        <div>
          <Skeleton variant="text" width={160} height={24} className="mb-4" />
          <div className="p-8 rounded border border-[--md-sys-color-outline-variant]">
            <Skeleton variant="rounded" width="100%" height={400} />
          </div>
        </div>

        {/* Page Navigation Skeleton */}
        <div className="flex justify-between">
          <Skeleton variant="rounded" width={180} height={48} />
          <Skeleton variant="rounded" width={180} height={48} />
        </div>
      </section>
    </div>
  );
};

// Sample app for the installation demo
const sampleApp: IApp = {
  id: "loyalty-dashboard",
  name: "Loyalty Dashboard",
  description: "Complete loyalty program management",
  icon: <BarChart3 className="w-8 h-8" />,
  status: "active",
  defaultPath: "/dashboard",
  navigationItems: [
    {
      id: "dashboard",
      label: "Dashboard",
      description: "Main dashboard overview",
      icon: Home,
      path: "/dashboard",
    },
    {
      id: "loyalty-program",
      label: "Loyalty Program",
      description: "Manage loyalty program settings",
      icon: BarChart3,
      path: "/loyalty-program",
      children: [
        {
          id: "program-overview",
          label: "Program Overview",
          description: "Program statistics",
          icon: TrendingUp,
          path: "/loyalty-program/overview",
        },
        {
          id: "tiers-benefits",
          label: "Tier & Benefits",
          description: "Configure tiers",
          icon: Crown,
          path: "/loyalty-program/tiers",
        },
        {
          id: "points-system",
          label: "Points System",
          description: "Points configuration",
          icon: Target,
          path: "/loyalty-program/points",
        },
        {
          id: "rewards-catalog",
          label: "Rewards Catalog",
          description: "Manage rewards",
          icon: Gift,
          path: "/loyalty-program/rewards",
        },
      ],
    },
    {
      id: "analytics",
      label: "Analytics",
      description: "Performance metrics and reports",
      icon: TrendingUp,
      path: "/analytics",
    },
    {
      id: "settings",
      label: "Settings",
      description: "System configuration",
      icon: Settings,
      path: "/settings",
    },
  ],
};

// Sample notifications for demo
const sampleNotifications: Notification[] = [
  {
    id: "1",
    title: "Welcome to the app!",
    message: "Your account has been set up successfully.",
    time: "Just now",
    read: false,
    type: "success",
  },
  {
    id: "2",
    title: "New features available",
    message: "Check out the latest dashboard improvements.",
    time: "5 minutes ago",
    read: false,
    type: "info",
  },
];

// Sample user for demo
const sampleUser: UserInfo = {
  name: "John Doe",
  email: "john.doe@example.com",
  role: "Administrator",
};

// Skeleton loading component for dashboard content
const MainContentSkeleton: React.FC = () => {
  return (
    <main className="flex flex-col h-full gap-6 p-4 rounded w-full">
      {/* Header skeleton */}
      <div className="mb-8 space-y-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <Skeleton variant="text" width={220} height={32} />
            <div className="flex items-center gap-2">
              <Skeleton variant="circular" width={16} height={16} />
              <Skeleton variant="text" width={120} height={20} />
            </div>
          </div>
        </div>
      </div>

      {/* Card skeleton */}
      <Card className="flex flex-col gap-4 p-6">
        <div className="flex flex-col gap-4 mb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <Skeleton variant="text" width={200} height={28} />
            <Skeleton variant="text" width={320} height={20} />
          </div>
          <Skeleton variant="rounded" width={80} height={36} />
        </div>

        {/* Chart area skeleton */}
        <div className="h-64 rounded-2xl flex flex-col items-center justify-center gap-4 border border-[--md-sys-color-outline-variant]">
          <Skeleton variant="circular" width={64} height={64} />
          <div className="space-y-2 text-center w-full max-w-md">
            <Skeleton variant="text" width="60%" height={24} className="mx-auto" />
            <Skeleton variant="text" width="80%" height={16} className="mx-auto" />
            <Skeleton variant="text" width="70%" height={16} className="mx-auto" />
          </div>
          {/* Chip skeletons */}
          <div className="flex flex-wrap justify-center gap-2 mt-2">
            <Skeleton variant="rounded" width={100} height={24} />
            <Skeleton variant="rounded" width={80} height={24} />
            <Skeleton variant="rounded" width={110} height={24} />
            <Skeleton variant="rounded" width={90} height={24} />
          </div>
        </div>
      </Card>
    </main>
  );
};

// Main content component with loading state
const MainContent: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate data loading - show skeleton for minimum 1 second
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <MainContentSkeleton />;
  }

  return (
    <>
      <main className="flex flex-col h-full gap-6 p-4 rounded w-full">
        <div className="mb-8 space-y-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h1 className="text-xl lg:text-3xl font-bold text-[--md-sys-color-on-surface]">
                  Loyalty Dashboard
                </h1>
              </div>
              <p className="text-base text-[--md-sys-color-on-surface-variant] flex items-center gap-2">
                <Globe className="w-4 h-4" />
                Welcome back!
              </p>
            </div>
          </div>
        </div>
        <Card className="flex flex-col gap-4 p-6">
          <div className="flex flex-col gap-4 mb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[--md-sys-color-on-surface]">
                Program Performance
              </h2>
              <p className="text-base text-[--md-sys-color-on-surface-variant]">
                Real-time analytics and member engagement trends
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outlined" size="medium">
                Export
              </Button>
            </div>
          </div>
          <div className="h-64 rounded-2xl flex items-center justify-center relative overflow-hidden border border-[--md-sys-color-outline-variant]">
            <div className="z-10 space-y-2 text-center">
              <BarChart3 className="w-16 h-16 text-[--md-sys-color-primary] mx-auto" />
              <p className="text-lg font-bold text-[--md-sys-color-on-surface]">
                Advanced Analytics Dashboard
              </p>
              <p className="text-base text-[--md-sys-color-on-surface-variant] max-w-md mx-auto">
                Real-time insights into member behavior, campaign performance,
                and program growth
              </p>
              <div className="flex flex-wrap justify-center gap-2 mt-2">
                <Chip label="Real-time Updates" size="small" color="success" />
                <Chip label="AI-Powered" size="small" color="primary" />
                <Chip
                  label="Interactive Charts"
                  size="small"
                  color="secondary"
                />
                <Chip label="Export Ready" size="small" color="error" />
              </div>
            </div>
          </div>
        </Card>
      </main>
    </>
  );
};

// Dashboard Preview Component
const DashboardPreview: React.FC = () => {
  return (
    <AppWrapper
      currentApp={sampleApp}
      mainContent={<MainContent />}
      user={sampleUser}
      notifications={sampleNotifications}
      onLogout={() => console.log("Logout")}
      onSettingsClick={() => console.log("Settings")}
      onProfileClick={() => console.log("Profile")}
      onNotificationClick={(n) => console.log("Notification clicked:", n.title)}
      onMarkAllRead={() => console.log("Mark all read")}
      onViewAllNotifications={() => console.log("View all notifications")}
    />
  );
};

const Installation: React.FC = () => {
  const [installMethod, setInstallMethod] = useState<"standard" | "zip">("zip");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Show skeleton for minimum 0.6 seconds on page load
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  // Show skeleton while loading
  if (isLoading) {
    return <InstallationSkeleton />;
  }

  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      <section className="space-y-8">
        <PageHeader
          title="Installation"
          description=""
          icon={<FileText className="w-8 h-8 text-[--md-sys-color-primary]" />}
        />

        {/* Choose Installation Method */}
        <div className="mb-10">
          <h2 className="text-headline-medium font-semibold text-[--md-sys-color-on-surface] mb-4">
            Choose Your Installation Method
          </h2>
          <p className="text-[--md-sys-color-on-surface-variant] mb-6">
            You can get started in two ways.{" "}
            <span className="font-semibold text-[--md-sys-color-primary]">
              Pick the method that best fits your needs:
            </span>
          </p>
          <div className="p-4 mb-8 rounded border-l-4 border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container]/20">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-[--md-sys-color-primary] mt-0.5" />
              <div>
                <h3 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-1">
                  Before you begin
                </h3>
                <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                  Make sure you have Node.js &ge; 20.19 or &ge; 22.12 and npm
                  7.x or later installed on your system.
                </p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* Quick Start ZIP */}
            <Card
              className={`p-4 flex flex-col gap-2 border cursor-pointer select-none transition-all duration-200
                ${
                  installMethod === "zip"
                    ? "!bg-[--md-sys-color-primary] !text-[--md-sys-color-on-primary] !shadow-xl !border-[--md-sys-color-primary]"
                    : "bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] border-[--md-sys-color-outline-variant] hover:bg-[--md-sys-color-primary-container]/40 hover:shadow-lg hover:scale-[1.01]"
                }
              `}
              onClick={() => setInstallMethod("zip")}
              tabIndex={0}
              role="button"
              aria-pressed={installMethod === "zip"}
            >
              <div className="flex items-center gap-2 mb-1">
                <Download
                  className={`w-5 h-5 transition-colors duration-200 ${
                    installMethod === "zip"
                      ? "text-[--md-sys-color-on-primary]"
                      : "text-[--md-sys-color-primary]"
                  }`}
                />
                <h3
                  className={`text-title-large font-semibold transition-colors duration-200 ${
                    installMethod === "zip"
                      ? "text-[--md-sys-color-on-primary]"
                      : "text-[--md-sys-color-on-surface]"
                  }`}
                >
                  Quick Start ZIP
                </h3>
              </div>
              <p
                className={`text-sm transition-colors duration-200 ${
                  installMethod === "zip"
                    ? "text-[--md-sys-color-on-primary-variant]"
                    : "text-[--md-sys-color-on-surface-variant]"
                }`}
              >
                Download a pre-configured starter project. All dependencies,
                ThemeProvider, and example pages are included.{" "}
              </p>
            </Card>
            {/* Standard Installation */}
            <Card
              className={`p-4 flex flex-col gap-2 border cursor-pointer select-none transition-all duration-200
                ${
                  installMethod === "standard"
                    ? "!bg-[--md-sys-color-primary] !text-[--md-sys-color-on-primary] !shadow-xl !border-[--md-sys-color-primary]"
                    : "bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] border-[--md-sys-color-outline-variant] hover:bg-[--md-sys-color-primary-container]/40 hover:shadow-lg hover:scale-[1.01]"
                }
              `}
              onClick={() => setInstallMethod("standard")}
              tabIndex={0}
              role="button"
              aria-pressed={installMethod === "standard"}
            >
              <div className="flex items-center gap-2 mb-1">
                <Package
                  className={`w-5 h-5 transition-colors duration-200 ${
                    installMethod === "standard"
                      ? "text-[--md-sys-color-on-primary]"
                      : "text-[--md-sys-color-primary]"
                  }`}
                />
                <h3
                  className={`text-title-large font-semibold transition-colors duration-200 ${
                    installMethod === "standard"
                      ? "text-[--md-sys-color-on-primary]"
                      : "text-[--md-sys-color-on-surface]"
                  }`}
                >
                  Standard Installation
                </h3>
              </div>
              <p
                className={`text-sm transition-colors duration-200 ${
                  installMethod === "standard"
                    ? "text-[--md-sys-color-on-primary-variant]"
                    : "text-[--md-sys-color-on-surface-variant]"
                }`}
              >
                Follow the step-by-step guide below to set up everything from
                scratch.
              </p>
            </Card>
          </div>
        </div>

        {/* Conditionally render the selected method's content */}
        {installMethod === "standard" && (
          <>
            <div id="step-1">
              <Card className="p-6">
                <SectionHeader title="Step 1: Create a New Project" />

                <div className="space-y-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Terminal className="w-6 h-6 text-[--md-sys-color-primary]" />
                    <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
                      Create a React Project
                    </h3>
                  </div>
                  <p className="text-[--md-sys-color-on-surface-variant] mb-4">
                    Start by creating a new React project using Vite. The design
                    system is built for React and leverages MUI components
                    styled with Tailwind CSS:
                  </p>
                  <div className="space-y-4">
                    <div>
                      <CodeBlock
                        language="bash"
                        code="npm create vite@latest my-app -- --template react-ts"
                      />
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            <div id="step-2">
              <Card className="p-6">
                <SectionHeader title="Step 2: Install Dependencies" />

                <div className="space-y-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Package className="w-6 h-6 text-[--md-sys-color-primary]" />
                    <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
                      Install Required Packages
                    </h3>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 p-4 bg-[--md-sys-color-error-container]/20 border border-[--md-sys-color-error] rounded">
                      <AlertCircle className="w-5 h-5 text-[--md-sys-color-error] mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-[--md-sys-color-on-surface] font-medium mb-1">
                          Important
                        </p>
                        <div className="text-[--md-sys-color-on-surface-variant] text-sm">
                          Before installing npm packages, create a new file{" "}
                          <em>.npmrc</em> at the root level of the project and
                          add the following content:
                          <CodeBlock
                            language="bash"
                            code={`//registry.npmjs.org/:_authToken=`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-[--md-sys-color-on-surface-variant] mb-4">
                    Navigate to your project directory (
                    <span className="font-mono">cd my-app</span>) and install
                    the required dependencies, including MUI, Tailwind CSS, and
                    ReactorCX Design System:
                  </p>

                  <CodeBlock
                    language="bash"
                    code={`npm install @lm-org/rds tailwindcss@3 postcss autoprefixer lucide-react deepmerge @emotion/styled @emotion/react @mui/material`}
                  />
                </div>
              </Card>
            </div>

            <div id="step-3">
              <Card className="p-6">
                <SectionHeader title="Step 3: Configure Tailwind CSS" />

                <div className="space-y-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Wrench className="w-6 h-6 text-[--md-sys-color-primary]" />
                    <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
                      Initialize and Configure Tailwind
                    </h3>
                  </div>
                  <div className="space-y-4">
                    <CodeBlock language="bash" code="npx tailwindcss init -p" />
                    <div>
                      <h4 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-2">
                        Overwrite the{" "}
                        <span className="font-mono">tailwind.config.js</span>
                      </h4>
                      <CodeBlock
                        language="javascript"
                        title="tailwind.config.js"
                        fileName="tailwind.config.js"
                        downloadable={true}
                        code={`/** @type {import('tailwindcss').Config} */
import merge from 'deepmerge';
import libraryConfig from '@lm-org/rds/lib/tailwind.config';

const appConfig = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],

  plugins: [],
};

export default merge(libraryConfig, appConfig);`}
                      />
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            <div id="step-4">
              <Card className="p-6">
                <SectionHeader title="Step 4: Import Styles" />

                <div className="space-y-6">
                  <div className="flex items-center gap-3 mb-4">
                    <FileText className="w-6 h-6 text-[--md-sys-color-primary]" />
                    <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
                      Setup CSS styles
                    </h3>
                  </div>
                  <p className="text-[--md-sys-color-on-surface-variant] mb-4">
                    Overwrite the <em>index.css</em> with the following Tailwind
                    imports.
                  </p>
                  <CodeBlock
                    language="css"
                    title="index.css"
                    fileName="index.css"
                    code={`@tailwind base;
@tailwind components;
@tailwind utilities;`}
                  />
                  <div className="flex items-start gap-3 p-4 bg-[--md-sys-color-surface-container] rounded">
                    <Check className="w-5 h-5 text-[--md-sys-color-primary] mt-0.5" />
                    <div>
                      <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                        <span className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                          Next step:
                        </span>{" "}
                        Remove default styles by clearing the contents of{" "}
                        <span className="font-mono">src/App.css</span>.
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            <div id="step-5">
              <Card className="p-6">
                <SectionHeader title="Step 5: Use the ThemeProvider" />
                <div className="space-y-6">
                  <p className="text-[--md-sys-color-on-surface-variant] mb-4">
                    To get started, open your main app file (
                    <span className="font-mono">App.tsx</span>), import
                    ThemeProvider, and wrap your components with it. You can
                    overwrite <span className="font-mono">src/App.tsx</span>{" "}
                    with the example below, which uses components from our
                    design system:
                  </p>
                  <p>
                    Download and extract the assets to the &apos;public&apos;
                    folder. This contains the logos. <br />
                    <Button
                      variant="filled"
                      leftIcon={<Download className="w-4 h-4" />}
                      onClick={() => {
                        const link = document.createElement("a");
                        link.href = "/assets/assets.zip";
                        link.download = "assets.zip";
                        link.click();
                      }}
                      size="medium"
                      className="w-fit !mt-2"
                    >
                      Download Assets
                    </Button>
                  </p>

                  <CodeBlock
                    language="tsx"
                    title="App.tsx"
                    fileName="App.tsx"
                    code={`import { AppWrapper, Button, Card, Chip, type IApp, type Notification, type UserInfo } from "@lm-org/rds";
import {
  BarChart3,
  Crown,
  Gift,
  Globe,
  Home,
  Settings2,
  Target,
  TrendingUp,
} from "lucide-react";
import React from "react";

import { ThemeProvider } from "@lm-org/rds";
import "@lm-org/rds/lib/rds.css";

function App() {
  {
    /* Sample app for the demo */
  }
  const sampleApp: IApp = {
    id: "loyalty-dashboard",
    name: "Loyalty Dashboard",
    description: "Complete loyalty program management",
    icon: <BarChart3 className="w-8 h-8" />,
    status: "active",
    defaultPath: "/dashboard",
    navigationItems: [
      {
        id: "dashboard",
        label: "Dashboard",
        description: "Main dashboard overview",
        icon: Home,
        path: "/dashboard",
      },
      {
        id: "loyalty-program",
        label: "Loyalty Program",
        description: "Manage loyalty program settings",
        icon: BarChart3,
        path: "/loyalty-program",
        children: [
          {
            id: "program-overview",
            label: "Program Overview",
            description: "Program statistics",
            icon: TrendingUp,
            path: "/loyalty-program/overview",
          },
          {
            id: "tiers-benefits",
            label: "Tier & Benefits",
            description: "Configure tiers",
            icon: Crown,
            path: "/loyalty-program/tiers",
          },
          {
            id: "points-system",
            label: "Points System",
            description: "Points configuration",
            icon: Target,
            path: "/loyalty-program/points",
          },
          {
            id: "rewards-catalog",
            label: "Rewards Catalog",
            description: "Manage rewards",
            icon: Gift,
            path: "/loyalty-program/rewards",
          },
        ],
      },
      {
        id: "analytics",
        label: "Analytics",
        description: "Performance metrics and reports",
        icon: TrendingUp,
        path: "/analytics",
      },
      {
        id: "settings",
        label: "Settings",
        description: "System configuration",
        icon: Settings2,
        path: "/settings",
      },
    ],
  };

  {
    /* Sample notifications */
  }
  const notifications: Notification[] = [
    {
      id: "1",
      title: "Welcome to the app!",
      message: "Your account has been set up successfully.",
      time: "Just now",
      read: false,
      type: "success",
    },
    {
      id: "2",
      title: "New features available",
      message: "Check out the latest dashboard improvements.",
      time: "5 minutes ago",
      read: false,
      type: "info",
    },
  ];

  {
    /* Sample user */
  }
  const user: UserInfo = {
    name: "John Doe",
    email: "john.doe@example.com",
    role: "Administrator",
  };

  {
    /* Main content component */
  }
  const MainContent: React.FC = () => {
    return (
      <>
        <main className="flex flex-col h-full gap-6 p-4 rounded w-full">
          <div className="mb-8 space-y-6">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <h1 className="text-xl lg:text-3xl font-bold text-[--md-sys-color-on-surface]">
                    Loyalty Dashboard
                  </h1>
                </div>
                <p className="text-base text-[--md-sys-color-on-surface-variant] flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  Welcome back!
                </p>
              </div>
            </div>
          </div>
          <Card className="flex flex-col gap-4 p-6">
            <div className="flex flex-col gap-4 mb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-[--md-sys-color-on-surface]">
                  Program Performance
                </h2>
                <p className="text-base text-[--md-sys-color-on-surface-variant]">
                  Real-time analytics and member engagement trends
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="outlined" size="medium">
                  Export
                </Button>
              </div>
            </div>
            <div className="h-64 rounded-2xl flex items-center justify-center relative overflow-hidden border border-[--md-sys-color-outline-variant]">
              <div className="z-10 space-y-2 text-center">
                <BarChart3 className="w-16 h-16 text-[--md-sys-color-primary] mx-auto" />
                <p className="text-lg font-bold text-[--md-sys-color-on-surface]">
                  Advanced Analytics Dashboard
                </p>
                <p className="text-base text-[--md-sys-color-on-surface-variant] max-w-md mx-auto">
                  Real-time insights into member behavior, campaign performance,
                  and program growth
                </p>
                <div className="flex flex-wrap justify-center gap-2 mt-2">
                  <Chip
                    label="Real-time Updates"
                    size="small"
                    color="success"
                  />
                  <Chip label="AI-Powered" size="small" color="primary" />
                  <Chip
                    label="Interactive Charts"
                    size="small"
                    color="secondary"
                  />
                  <Chip label="Export Ready" size="small" color="error" />
                </div>
              </div>
            </div>
          </Card>
        </main>
      </>
    );
  };

  return (
    <ThemeProvider>
      <AppWrapper
        currentApp={sampleApp}
        mainContent={<MainContent />}
        user={user}
        notifications={notifications}
        onLogout={() => console.log("Logout")}
        onSettingsClick={() => console.log("Settings")}
        onProfileClick={() => console.log("Profile")}
        onNotificationClick={(n) => console.log("Notification clicked:", n.title)}
        onMarkAllRead={() => console.log("Mark all read")}
        onViewAllNotifications={() => console.log("View all notifications")}
      />
    </ThemeProvider>
  );
}

export default App;
`}
                  />
                </div>
              </Card>
            </div>
          </>
        )}
        {installMethod === "zip" && (
          <div className="mt-8">
            <Card className="p-6 flex flex-col gap-4 bg-[--md-sys-color-surface-container] border border-[--md-sys-color-outline-variant]">
              <div className="flex items-center gap-3 mb-2">
                <Download className="w-6 h-6 text-[--md-sys-color-primary]" />
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
                  Quick Start ZIP
                </h3>
              </div>
              <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                Get started quickly with a pre-built starter project—complete
                with all dependencies, a ThemeProvider setup, and an example
                dashboard page.
              </p>
              <Button
                variant="filled"
                leftIcon={<Download className="w-4 h-4" />}
                onClick={() => {
                  const link = document.createElement("a");
                  link.href = "/assets/my-app.zip";
                  link.download = "my-app.zip";
                  link.click();
                }}
                size="medium"
                className="w-fit"
              >
                Download Quick Start ZIP
              </Button>
              <div className="bg-[--md-sys-color-surface-container-high] rounded p-4 mt-2">
                <p className="text-xs text-[--md-sys-color-on-surface-variant] mb-2">
                  After extracting the ZIP, run:
                </p>
                <CodeBlock language="bash" code={`cd my-app \nnpm install`} />
              </div>
            </Card>
          </div>
        )}

        <div className="flex items-start gap-3 p-4 bg-[--md-sys-color-surface-container] rounded">
          <Check className="w-5 h-5 text-[--md-sys-color-primary] mt-0.5" />
          <div>
            <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
              <span className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                Next step:
              </span>{" "}
              Run <span className="font-mono">npm run dev</span> to start the
              development server and see your app in the browser.
            </p>
          </div>
        </div>
        <div>
          <h4 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
            Expected Result
          </h4>
          <div className="p-8 rounded border border-[--md-sys-color-outline-variant]">
            <Card>
              <DashboardPreview />
            </Card>
          </div>
        </div>

        <PageNavigation
          previousPage={{
            title: "Introduction",
            path: "/docs/getting-started/introduction",
          }}
          nextPage={{
            title: "Quick Start",
            path: "/docs/getting-started/quick-start",
          }}
        />
      </section>
    </div>
  );
};

export default Installation;
