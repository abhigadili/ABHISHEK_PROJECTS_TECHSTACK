import {
  AppWindow,
  Award,
  BarChart3,
  Code,
  CreditCard,
  Database,
  Home,
  Package,
  Settings,
  TrendingUp,
} from "lucide-react";
import React, { useState, useEffect } from "react";

import { AccessibilitySection } from "../../components/AccessibilitySection";
import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion } from "../../components/common/Accordion/Accordion";
import { AppSwitcher, type IApp } from "../../components/common/AppSwitcher";
import { Card } from "../../components/common/Card/Card";
import { SectionHeader } from "../../components/common/SectionHeader";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";

const AppSwitcherPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  // Sample apps for demo
  const sampleApps: IApp[] = [
    {
      id: "dashboard-analytics",
      name: "Analytics",
      description: "Comprehensive analytics dashboard with real-time insights",
      icon: <BarChart3 className="w-8 h-8" />,
      status: "active",
      defaultPath: "/dashboard/analytics",
      navigationItems: [
        {
          id: "overview",
          label: "Overview",
          description: "Main dashboard overview",
          icon: Home,
          path: "/dashboard/overview",
        },
        {
          id: "analytics",
          label: "Analytics",
          description: "Advanced analytics tools",
          icon: BarChart3,
          path: "/dashboard/analytics",
        },
        {
          id: "reports",
          label: "Reports",
          description: "Custom reports and dashboards",
          icon: Code,
          path: "/dashboard/reports",
        },
        {
          id: "settings",
          label: "Settings",
          description: "Dashboard preferences",
          icon: Settings,
          path: "/dashboard/settings",
        },
      ],
    },
    {
      id: "earn-burn",
      name: "Earn & Burn",
      description:
        "Core loyalty program functionality for earning and burning points",
      icon: <CreditCard className="w-8 h-8" />,
      status: "active",
      defaultPath: "/earn-burn/dashboard",
      navigationItems: [
        {
          id: "dashboard",
          label: "Dashboard",
          description: "Earn and burn activities",
          icon: Home,
          path: "/earn-burn/dashboard",
        },
        {
          id: "earn-rules",
          label: "Earn Rules",
          description: "Point earning configuration",
          icon: TrendingUp,
          path: "/earn-burn/earn-rules",
        },
        {
          id: "burn-rules",
          label: "Burn Rules",
          description: "Point redemption rules",
          icon: CreditCard,
          path: "/earn-burn/burn-rules",
        },
        {
          id: "transactions",
          label: "Transactions",
          description: "All earn and burn transactions",
          icon: Database,
          path: "/earn-burn/transactions",
        },
        {
          id: "settings",
          label: "Settings",
          description: "System preferences",
          icon: Settings,
          path: "/earn-burn/settings",
        },
      ],
    },
    {
      id: "tier-management",
      name: "Tier Management",
      description: "Manage customer tiers and progression rules",
      icon: <Award className="w-8 h-8" />,
      status: "active",
      defaultPath: "/tiers/dashboard",
      navigationItems: [
        {
          id: "dashboard",
          label: "Dashboard",
          description: "Tier management metrics",
          icon: Home,
          path: "/tiers/dashboard",
        },
        {
          id: "tier-config",
          label: "Tier Configuration",
          description: "Configure tier levels",
          icon: Award,
          path: "/tiers/config",
        },
        {
          id: "progression",
          label: "Progression Rules",
          description: "Tier advancement rules",
          icon: TrendingUp,
          path: "/tiers/progression",
        },
        {
          id: "benefits",
          label: "Tier Benefits",
          description: "Benefits for each tier",
          icon: Package,
          path: "/tiers/benefits",
        },
        {
          id: "settings",
          label: "Settings",
          description: "Tier system preferences",
          icon: Settings,
          path: "/tiers/settings",
        },
      ],
    },
    {
      id: "rewards-catalog",
      name: "Rewards Catalog",
      description: "Comprehensive rewards and redemption management",
      icon: <Package className="w-8 h-8" />,
      status: "active",
      defaultPath: "/rewards/catalog",
      navigationItems: [
        {
          id: "catalog",
          label: "Catalog",
          description: "Manage rewards catalog",
          icon: Package,
          path: "/rewards/catalog",
        },
        {
          id: "redemptions",
          label: "Redemptions",
          description: "Track reward redemptions",
          icon: Award,
          path: "/rewards/redemptions",
        },
        {
          id: "inventory",
          label: "Inventory",
          description: "Reward inventory management",
          icon: Database,
          path: "/rewards/inventory",
        },
        {
          id: "settings",
          label: "Settings",
          description: "Reward system settings",
          icon: Settings,
          path: "/rewards/settings",
        },
      ],
    },
  ];

  const [currentApp, setCurrentApp] = useState<IApp>(sampleApps[0]);

  const sections = [
    { id: "overview", title: "Overview" },
    { id: "variants", title: "Variants" },
    { id: "usage", title: "Usage Examples" },
    { id: "accessibility", title: "Accessibility" },
    { id: "best-practices", title: "Best Practices" },
  ];

  const handleAppChange = (app: IApp) => {
    setCurrentApp(app);
    console.log("Switched to app:", app.name);
  };

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
        title="AppSwitcher"
        description="A component that allows users to switch between different applications or modules within a multi-app ecosystem, providing seamless navigation and context switching."
        icon={<AppWindow />}
      />

      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0">
          {/* Overview Section */}
          <section id="overview" className="mb-12">
            <SectionHeader
              title="Overview"
              description="The AppSwitcher component provides a user-friendly interface for switching between different applications or modules in a multi-application ecosystem."
            />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <AppWindow className="w-6 h-6 text-[--md-sys-color-primary]" />
                  <h3 className="text-title-large font-semibold">Multi-App Support</h3>
                </div>
                <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                  Seamlessly switch between different applications while
                  maintaining context and navigation state.
                </p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <BarChart3 className="w-6 h-6 text-[--md-sys-color-secondary]" />
                  <h3 className="text-title-large font-semibold">
                    Context Preservation
                  </h3>
                </div>
                <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                  Each app maintains its own navigation structure and user
                  preferences across sessions.
                </p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Settings className="w-6 h-6 text-[--md-sys-color-success]" />
                  <h3 className="text-title-large font-semibold">
                    Flexible Configuration
                  </h3>
                </div>
                <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                  Customize app icons, descriptions, and navigation structures
                  to match your ecosystem.
                </p>
              </Card>
            </div>
          </section>

          {/* Variants Section */}
          <section id="variants" className="mb-12">
            <SectionHeader
              title="Default AppSwitcher"
              description="Basic app switcher with current app display and dropdown functionality."
            />

            <div className="space-y-6">
              <div className="p-6 rounded border border-[--md-sys-color-outline-variant]">
                <h3 className="text-title-large font-semibold mb-4">Live Demo</h3>
                <div className="flex items-center gap-4">
                  <AppSwitcher
                    apps={sampleApps}
                    currentApp={currentApp}
                    onAppChange={handleAppChange}
                  />
                  <div className="text-body-small text-[--md-sys-color-on-surface-variant]">
                    Current app:{" "}
                    <span className="text-body-large font-medium text-[--md-sys-color-primary]">
                      {currentApp.name}
                    </span>
                  </div>
                </div>
              </div>

              <Accordion
                title="Show Code"
                variant="code"
                defaultExpanded={false}
              >
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add these imports at the top of your <code>App.tsx</code>{" "}
                  page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`import { AppSwitcher } from '@lm-org/rds';
import { BarChart3, CreditCard, Award, Package, Home, TrendingUp, Code, Settings, Database } from 'lucide-react';
import { useState } from 'react';`}
                />

                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code above the &apos;return&apos; statement in{" "}
                  <code>App.tsx</code> page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`{/* Sample apps data */}
const sampleApps = [
  {
    id: 'dashboard-analytics',
    name: 'Analytics',
    description: 'Comprehensive analytics dashboard with real-time insights',
    icon: <BarChart3 className="w-8 h-8" />,
    status: 'active' as const,
    defaultPath: '/dashboard/analytics',
    // Optional: Set custom sidebar width (default auto-sizes to fit content, min: 200px, max: 320px)
    // sideNavWidth: 280,
    navigationItems: [
      { id: 'overview', label: 'Overview', description: 'Main dashboard overview', icon: Home, path: '/dashboard/overview' },
      { id: 'analytics', label: 'Analytics', description: 'Advanced analytics tools', icon: BarChart3, path: '/dashboard/analytics' },
      { id: 'reports', label: 'Reports', description: 'Custom reports and dashboards', icon: Code, path: '/dashboard/reports' },
      { id: 'settings', label: 'Settings', description: 'Dashboard preferences', icon: Settings, path: '/dashboard/settings' },
    ],
  },
  {
    id: 'earn-burn',
    name: 'Earn & Burn',
    description: 'Core loyalty program functionality for earning and burning points',
    icon: <CreditCard className="w-8 h-8" />,
    status: 'active' as const,
    defaultPath: '/earn-burn/dashboard',
    navigationItems: [
      { id: 'dashboard', label: 'Dashboard', description: 'Earn and burn activities', icon: Home, path: '/earn-burn/dashboard' },
      { id: 'earn-rules', label: 'Earn Rules', description: 'Point earning configuration', icon: TrendingUp, path: '/earn-burn/earn-rules' },
      { id: 'burn-rules', label: 'Burn Rules', description: 'Point redemption rules', icon: CreditCard, path: '/earn-burn/burn-rules' },
      { id: 'transactions', label: 'Transactions', description: 'All earn and burn transactions', icon: Database, path: '/earn-burn/transactions' },
      { id: 'settings', label: 'Settings', description: 'System preferences', icon: Settings, path: '/earn-burn/settings' },
    ],
  },
  {
    id: 'tier-management',
    name: 'Tier Management',
    description: 'Manage customer tiers and progression rules',
    icon: <Award className="w-8 h-8" />,
    status: 'active' as const,
    defaultPath: '/tiers/dashboard',
    navigationItems: [
      { id: 'dashboard', label: 'Dashboard', description: 'Tier management metrics', icon: Home, path: '/tiers/dashboard' },
      { id: 'tier-config', label: 'Tier Configuration', description: 'Configure tier levels', icon: Award, path: '/tiers/config' },
      { id: 'progression', label: 'Progression Rules', description: 'Tier advancement rules', icon: TrendingUp, path: '/tiers/progression' },
      { id: 'benefits', label: 'Tier Benefits', description: 'Benefits for each tier', icon: Package, path: '/tiers/benefits' },
      { id: 'settings', label: 'Settings', description: 'Tier system preferences', icon: Settings, path: '/tiers/settings' },
    ],
  },
  {
    id: 'rewards-catalog',
    name: 'Rewards Catalog',
    description: 'Comprehensive rewards and redemption management',
    icon: <Package className="w-8 h-8" />,
    status: 'active' as const,
    defaultPath: '/rewards/catalog',
    navigationItems: [
      { id: 'catalog', label: 'Catalog', description: 'Manage rewards catalog', icon: Package, path: '/rewards/catalog' },
      { id: 'redemptions', label: 'Redemptions', description: 'Track reward redemptions', icon: Award, path: '/rewards/redemptions' },
      { id: 'inventory', label: 'Inventory', description: 'Reward inventory management', icon: Database, path: '/rewards/inventory' },
      { id: 'settings', label: 'Settings', description: 'Reward system settings', icon: Settings, path: '/rewards/settings' },
    ],
  },
];

const [currentApp, setCurrentApp] = useState(sampleApps[0]);

const handleAppChange = (app: any) => {
  setCurrentApp(app);
  {/* Handle app switching logic */}
};`}
                />

                <div className="mt-4 mb-1 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code inside your page, between the{" "}
                  <code>&lt;ThemeProvider&gt;</code> tags:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`<AppSwitcher
  apps={sampleApps}
  currentApp={currentApp}
  onAppChange={handleAppChange}
/>`}
                />
              </Accordion>
            </div>
          </section>

          {/* Best Practices */}
          <section id="best-practices" className="mb-12">
            <SectionHeader
              title="Best Practices"
              description="Guidelines for implementing app switcher with proper accessibility and user experience."
            />
            <BestPractices
              doItems={[
                { text: "Use consistent sizes across the app" },
                { text: "Provide fallback app names for missing images" },
                { text: "Include proper alt text for accessibility" },
                { text: "Use appropriate app icons" },
                { text: "Use app switcher groups for collaborative features" },
              ]}
              dontItems={[
                { text: "Use inconsistent border styles" },
                { text: "Overcrowd app switcher groups" },
                { text: "Forget loading states" },
                { text: "Use low-resolution images" },
                { text: "Neglect mobile optimization" },
                { text: "Use unclear or ambiguous app icons" },
              ]}
            />
          </section>

          {/* Accessibility */}
          <section id="accessibility" className="mb-12">
            <AccessibilitySection
              componentName="AppSwitcher"
              keyboardShortcuts={[
                {
                  key: "Enter",
                  description: "Activate app switcher (if interactive)",
                },
                {
                  key: "Space",
                  description: "Activate app switcher (if interactive)",
                },
                { key: "Tab", description: "Navigate between apps in modal" },
              ]}
              ariaLabels={[
                "Use alt text for app images",
                "Provide aria-label for app switcher",
              ]}
              screenReaderFeatures={[
                "Alternative text describes the app",
                "Status indicators are announced",
              ]}
              additionalNotes={["Provide fallback for failed image loads"]}
            />
          </section>
        </div>
      </div>

      {/* Page Navigation */}
      <PageNavigation
        previousPage={{
          title: "AppWrapper",
          path: "/docs/components/app-wrapper",
        }}
        nextPage={{
          title: "Avatars",
          path: "/docs/components/avatars",
        }}
      />
    </div>
  );
};

export default AppSwitcherPage;
