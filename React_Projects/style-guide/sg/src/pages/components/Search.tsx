import {
  Search,
  BarChart3,
  CreditCard,
  Award,
  Package,
  Home,
  TrendingUp,
  Code,
  Settings,
  Database,
  Users,
  FileText,
  Bell,
  User,
  Gift,
  MapPin,
} from "lucide-react";
import React, { useState, useEffect } from "react";

import { AccessibilitySection } from "../../components/AccessibilitySection";
import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion } from "../../components/common/Accordion/Accordion";
import type { IApp, NavigationItem } from "../../components/common/AppSwitcher";
import { Button } from "../../components/common/Button/Button";
import { Card } from "../../components/common/Card/Card";
import { GlobalSearch } from "../../components/common/GlobalSearch/GlobalSearch";
import { SectionHeader } from "../../components/common/SectionHeader";
import { OnThisPage } from "../../components/OnThisPage";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";

const SearchPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const sections = [
    { id: "overview", title: "Overview" },
    { id: "variants", title: "Variants" },
    { id: "best-practices", title: "Best Practices" },
    { id: "accessibility", title: "Accessibility" },
  ];

  // Sample apps for demo (GlobalSearch uses App structure)
  const sampleApps: IApp[] = [
    {
      id: "dashboard-analytics",
      name: "Analytics",
      description: "Comprehensive analytics dashboard with real-time insights",
      icon: <BarChart3 className="w-8 h-8" />,
      status: "active" as const,
      defaultPath: "/dashboard/analytics",
      navigationItems: [
        {
          id: "overview",
          label: "Dashboard Overview",
          description:
            "Main dashboard with key metrics and performance indicators",
          icon: Home,
          path: "/dashboard/overview",
        },
        {
          id: "analytics",
          label: "Analytics Tools",
          description:
            "Advanced analytics, data visualization and reporting tools",
          icon: BarChart3,
          path: "/dashboard/analytics",
        },
        {
          id: "reports",
          label: "Reports & Insights",
          description: "Generate comprehensive reports and business insights",
          icon: FileText,
          path: "/dashboard/reports",
        },
        {
          id: "metrics",
          label: "Performance Metrics",
          description: "Track KPIs, conversion rates and user engagement",
          icon: TrendingUp,
          path: "/dashboard/metrics",
        },
        {
          id: "segments",
          label: "User Segments",
          description: "Analyze user behavior and create customer segments",
          icon: Users,
          path: "/dashboard/segments",
        },
        {
          id: "settings",
          label: "Dashboard Settings",
          description: "Configure dashboard preferences and display options",
          icon: Settings,
          path: "/dashboard/settings",
        },
      ],
    },
    {
      id: "user-management",
      name: "User Management",
      description: "Manage user accounts, permissions, and profiles",
      icon: <Users className="w-8 h-8" />,
      status: "active" as const,
      defaultPath: "/users",
      navigationItems: [
        {
          id: "users",
          label: "User Accounts",
          description: "Manage user accounts, profiles and basic information",
          icon: Users,
          path: "/users",
        },
        {
          id: "roles",
          label: "Roles & Permissions",
          description: "Configure user roles, access levels and permissions",
          icon: Settings,
          path: "/users/roles",
        },
        {
          id: "groups",
          label: "User Groups",
          description: "Organize users into groups for easier management",
          icon: Users,
          path: "/users/groups",
        },
        {
          id: "profile",
          label: "User Profile",
          description: "View and edit user profile information and preferences",
          icon: User,
          path: "/users/profile",
        },
        {
          id: "activity",
          label: "User Activity",
          description: "Monitor user login history and activity logs",
          icon: BarChart3,
          path: "/users/activity",
        },
        {
          id: "settings",
          label: "User Settings",
          description: "Configure user management options and policies",
          icon: Settings,
          path: "/users/settings",
        },
      ],
    },
    {
      id: "system-config",
      name: "System Configuration",
      description: "System-wide settings and configuration options",
      icon: <Settings className="w-8 h-8" />,
      status: "active" as const,
      defaultPath: "/settings",
      navigationItems: [
        {
          id: "general",
          label: "General Settings",
          description: "Basic system configuration and preferences",
          icon: Settings,
          path: "/settings/general",
        },
        {
          id: "notifications",
          label: "Notifications",
          description: "Manage notification preferences and alert settings",
          icon: Bell,
          path: "/settings/notifications",
        },
        {
          id: "security",
          label: "Security Settings",
          description: "Security policies, authentication and access control",
          icon: Settings,
          path: "/settings/security",
        },
        {
          id: "integrations",
          label: "Integrations",
          description: "Configure third-party integrations and APIs",
          icon: Code,
          path: "/settings/integrations",
        },
        {
          id: "backup",
          label: "Backup & Restore",
          description: "System backup configuration and data recovery",
          icon: Database,
          path: "/settings/backup",
        },
        {
          id: "advanced",
          label: "Advanced Options",
          description: "Advanced system configuration and developer settings",
          icon: Settings,
          path: "/settings/advanced",
        },
      ],
    },
    {
      id: "loyalty-program",
      name: "Loyalty Program",
      description: "Customer loyalty and rewards management system",
      icon: <Award className="w-8 h-8" />,
      status: "active" as const,
      defaultPath: "/loyalty",
      navigationItems: [
        {
          id: "dashboard",
          label: "Loyalty Dashboard",
          description: "Overview of loyalty program performance and metrics",
          icon: Home,
          path: "/loyalty/dashboard",
        },
        {
          id: "members",
          label: "Member Management",
          description: "Manage loyalty program members and their status",
          icon: Users,
          path: "/loyalty/members",
        },
        {
          id: "rewards",
          label: "Rewards Catalog",
          description: "Configure and manage available rewards and offers",
          icon: Gift,
          path: "/loyalty/rewards",
        },
        {
          id: "campaigns",
          label: "Campaigns",
          description: "Create and manage loyalty campaigns and promotions",
          icon: TrendingUp,
          path: "/loyalty/campaigns",
        },
        {
          id: "tiers",
          label: "Tier System",
          description: "Configure loyalty tiers and progression rules",
          icon: Award,
          path: "/loyalty/tiers",
        },
        {
          id: "analytics",
          label: "Loyalty Analytics",
          description:
            "Analyze loyalty program performance and member behavior",
          icon: BarChart3,
          path: "/loyalty/analytics",
        },
      ],
    },
    {
      id: "inventory-management",
      name: "Inventory Management",
      description: "Product inventory and stock management system",
      icon: <Package className="w-8 h-8" />,
      status: "active" as const,
      defaultPath: "/inventory",
      navigationItems: [
        {
          id: "overview",
          label: "Inventory Overview",
          description: "Current stock levels and inventory status",
          icon: Home,
          path: "/inventory/overview",
        },
        {
          id: "products",
          label: "Product Catalog",
          description: "Manage product information and specifications",
          icon: Package,
          path: "/inventory/products",
        },
        {
          id: "stock",
          label: "Stock Management",
          description: "Track stock levels, movements and adjustments",
          icon: Database,
          path: "/inventory/stock",
        },
        {
          id: "suppliers",
          label: "Supplier Management",
          description: "Manage supplier relationships and purchase orders",
          icon: Users,
          path: "/inventory/suppliers",
        },
        {
          id: "warehouses",
          label: "Warehouse Management",
          description: "Configure warehouse locations and storage",
          icon: MapPin,
          path: "/inventory/warehouses",
        },
        {
          id: "reports",
          label: "Inventory Reports",
          description: "Generate inventory reports and analytics",
          icon: FileText,
          path: "/inventory/reports",
        },
      ],
    },
  ];

  const [currentApp, setCurrentApp] = useState(sampleApps[0]);

  const handleAppChange = (app: any) => {
    setCurrentApp(app);
    console.log("Switched to app:", app.name);
  };

  const handleNavigationChange = (navItem: NavigationItem) => {
    console.log("Navigation changed to:", navItem.id);
    setIsSearchOpen(false);
  };

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto max-w-7xl">
      {/* Header */}
      <PageHeader
        title="Search"
        description="A powerful global search component that provides instant access to content, navigation, and actions across your application with intelligent filtering and keyboard navigation."
        icon={<Search />}
      />

      <div className="flex flex-col gap-8 3xl:flex-row mt-12">
        <div className="flex-1 min-w-0">
          {/* Overview Section */}
          <section id="overview" className="mb-12">
            <SectionHeader
              title="Overview"
              description="The GlobalSearch component provides a comprehensive search experience that allows users to quickly find and access content, navigate to different sections, and perform actions across your application."
            />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Search className="w-6 h-6 text-[--md-sys-color-primary]" />
                  <h3 className="text-title-large font-semibold">Instant Search</h3>
                </div>
                <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                  Real-time search results with intelligent filtering and
                  categorization for quick content discovery.
                </p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <BarChart3 className="w-6 h-6 text-[--md-sys-color-secondary]" />
                  <h3 className="text-title-large font-semibold">Smart Results</h3>
                </div>
                <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                  Context-aware search results with categories, tags, and
                  relevant metadata for better user experience.
                </p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Settings className="w-6 h-6 text-[--md-sys-color-success]" />
                  <h3 className="text-title-large font-semibold">Keyboard Navigation</h3>
                </div>
                <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                  Full keyboard support with shortcuts, arrow navigation, and
                  accessibility features for power users.
                </p>
              </Card>
            </div>
          </section>

          {/* Variants Section */}
          <section id="variants" className="mb-12">
            <SectionHeader
              title="Default GlobalSearch"
              description="Basic global search with search results display and keyboard navigation."
            />

            <div className="space-y-6">
              <div className="p-6 rounded border border-[--md-sys-color-outline-variant]">
                <h3 className="text-title-large font-semibold mb-4">Live Demo</h3>
                <div className="flex items-center gap-4">
                  <Button
                    variant="outlined"
                    leftIcon={<Search className="w-4 h-4" />}
                    onClick={() => setIsSearchOpen(true)}
                  >
                    Open Search
                  </Button>
                  <div className="text-body-small text-[--md-sys-color-on-surface-variant]">
                    Click to open the global search modal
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
                  code={`import { GlobalSearch, Button } from '@lm-org/rds';
import { Search, BarChart3, Users, FileText, Settings, Bell, User, Home, TrendingUp, Award, Gift } from 'lucide-react';
import { useState } from 'react';`}
                />

                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code above the &apos;return&apos; statement in{" "}
                  <code>App.tsx</code> page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`{/* Sample apps for GlobalSearch */}
const sampleApps = [
  {
    id: 'dashboard-analytics',
    name: 'Analytics',
    description: 'Comprehensive analytics dashboard with real-time insights',
    icon: <BarChart3 className="w-8 h-8" />,
    status: 'active' as const,
    defaultPath: '/dashboard/analytics',
    navigationItems: [
      { id: 'overview', label: 'Dashboard Overview', description: 'Main dashboard with key metrics and performance indicators', icon: Home, path: '/dashboard/overview' },
      { id: 'analytics', label: 'Analytics Tools', description: 'Advanced analytics, data visualization and reporting tools', icon: BarChart3, path: '/dashboard/analytics' },
      { id: 'reports', label: 'Reports & Insights', description: 'Generate comprehensive reports and business insights', icon: FileText, path: '/dashboard/reports' },
      { id: 'metrics', label: 'Performance Metrics', description: 'Track KPIs, conversion rates and user engagement', icon: TrendingUp, path: '/dashboard/metrics' },
      { id: 'segments', label: 'User Segments', description: 'Analyze user behavior and create customer segments', icon: Users, path: '/dashboard/segments' },
      { id: 'settings', label: 'Dashboard Settings', description: 'Configure dashboard preferences and display options', icon: Settings, path: '/dashboard/settings' },
    ],
  },
  {
    id: 'user-management',
    name: 'User Management',
    description: 'Manage user accounts, permissions, and profiles',
    icon: <Users className="w-8 h-8" />,
    status: 'active' as const,
    defaultPath: '/users',
    navigationItems: [
      { id: 'users', label: 'User Accounts', description: 'Manage user accounts, profiles and basic information', icon: Users, path: '/users' },
      { id: 'roles', label: 'Roles & Permissions', description: 'Configure user roles, access levels and permissions', icon: Settings, path: '/users/roles' },
      { id: 'groups', label: 'User Groups', description: 'Organize users into groups for easier management', icon: Users, path: '/users/groups' },
      { id: 'profile', label: 'User Profile', description: 'View and edit user profile information and preferences', icon: User, path: '/users/profile' },
      { id: 'activity', label: 'User Activity', description: 'Monitor user login history and activity logs', icon: BarChart3, path: '/users/activity' },
      { id: 'settings', label: 'User Settings', description: 'Configure user management options and policies', icon: Settings, path: '/users/settings' },
    ],
  },
  {
    id: 'loyalty-program',
    name: 'Loyalty Program',
    description: 'Customer loyalty and rewards management system',
    icon: <Award className="w-8 h-8" />,
    status: 'active' as const,
    defaultPath: '/loyalty',
    navigationItems: [
      { id: 'dashboard', label: 'Loyalty Dashboard', description: 'Overview of loyalty program performance and metrics', icon: Home, path: '/loyalty/dashboard' },
      { id: 'members', label: 'Member Management', description: 'Manage loyalty program members and their status', icon: Users, path: '/loyalty/members' },
      { id: 'rewards', label: 'Rewards Catalog', description: 'Configure and manage available rewards and offers', icon: Gift, path: '/loyalty/rewards' },
      { id: 'campaigns', label: 'Campaigns', description: 'Create and manage loyalty campaigns and promotions', icon: TrendingUp, path: '/loyalty/campaigns' },
      { id: 'tiers', label: 'Tier System', description: 'Configure loyalty tiers and progression rules', icon: Award, path: '/loyalty/tiers' },
      { id: 'analytics', label: 'Loyalty Analytics', description: 'Analyze loyalty program performance and member behavior', icon: BarChart3, path: '/loyalty/analytics' },
    ],
  },
  // ... more apps with similar structure
];

const [currentApp, setCurrentApp] = useState(sampleApps[0]);
const [isSearchOpen, setIsSearchOpen] = useState(false);

const handleAppChange = (app: any) => {
  setCurrentApp(app);
  console.log('Switched to app:', app.name);
};

const handleNavigationChange = (itemId: string) => {
  console.log('Navigation changed to:', itemId);
  setIsSearchOpen(false);
};`}
                />

                <div className="mt-4 mb-1 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code inside your page, between the{" "}
                  <code>&lt;ThemeProvider&gt;</code> tags:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`<Button 
  variant="outlined" 
  leftIcon={<Search className="w-4 h-4" />}
  onClick={() => setIsSearchOpen(true)}
>
  Open Search
</Button>

<GlobalSearch
  apps={sampleApps}
  currentApp={currentApp}
  onAppChange={handleAppChange}
  onNavigationChange={handleNavigationChange}
  isOpen={isSearchOpen}
  onClose={() => setIsSearchOpen(false)}
/>`}
                />
              </Accordion>
            </div>
          </section>

          {/* Best Practices */}
          <section id="best-practices" className="mb-12">
            <SectionHeader
              title="Best Practices"
              description="Guidelines for implementing global search with proper accessibility and user experience."
            />
            <BestPractices
              doItems={[
                {
                  text: "Use descriptive titles and descriptions for search results",
                },
                { text: "Implement proper keyboard navigation and shortcuts" },
                {
                  text: "Provide clear categories and tags for better organization",
                },
                { text: "Include relevant icons and visual indicators" },
                { text: "Optimize search performance with debouncing" },
                { text: "Handle empty states and no results gracefully" },
              ]}
              dontItems={[
                { text: "Overwhelm users with too many search results" },
                { text: "Forget to implement proper loading states" },
                { text: "Use unclear or ambiguous result descriptions" },
                { text: "Ignore mobile and touch device optimization" },
                { text: "Forget to handle search errors gracefully" },
                { text: "Use inconsistent result formatting" },
              ]}
            />
          </section>

          {/* Accessibility */}
          <section id="accessibility" className="mb-12">
            <AccessibilitySection
              componentName="GlobalSearch"
              keyboardShortcuts={[
                {
                  key: "Ctrl/Cmd + K",
                  description: "Open global search modal",
                },
                { key: "Escape", description: "Close search modal" },
                {
                  key: "Arrow Keys",
                  description: "Navigate through search results",
                },
                { key: "Enter", description: "Select highlighted result" },
                { key: "Tab", description: "Navigate between search elements" },
              ]}
              ariaLabels={[
                "Provide clear search input labels",
                "Include result descriptions for screen readers",
                "Announce search result count and navigation",
              ]}
              screenReaderFeatures={[
                "Announces search results as they appear",
                "Provides clear navigation instructions",
                "Reads result categories and descriptions",
              ]}
              additionalNotes={[
                "Ensure search modal has proper focus management",
                "Provide keyboard shortcuts for power users",
                "Include proper ARIA live regions for dynamic content",
              ]}
            />
          </section>
        </div>
      </div>

      {/* GlobalSearch Modal */}
      <GlobalSearch
        apps={sampleApps}
        currentApp={currentApp}
        onAppChange={handleAppChange}
        onNavigationChange={handleNavigationChange}
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      {/* Page Navigation */}
      <PageNavigation
        previousPage={{
          title: "AppSwitcher",
          path: "/docs/components/app-switcher",
        }}
        nextPage={{
          title: "Avatars",
          path: "/docs/components/avatars",
        }}
      />
    </div>
  );
};

export default SearchPage;
