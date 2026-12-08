import {
  Layout,
  Menu,
  Settings,
  User,
  Bell,
  BarChart,
  FileText,
  Home,
} from "lucide-react";
import React, { useState, useEffect } from "react";

import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion } from "../../components/common/Accordion/Accordion";
import AppNav from "../../components/common/AppNav/AppNav";
import type { NavigationItem } from "../../components/common/AppSwitcher";
import { Button } from "../../components/common/Button/Button";
import { Card } from "../../components/common/Card/Card";
import { SectionHeader } from "../../components/common/SectionHeader";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";

const AppNavPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [search, setSearch] = useState("");
  const [activeItem, setActiveItem] = useState("dashboard");

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const handleNavigationChange = (navItem: NavigationItem) => {
    setActiveItem(navItem.id);
    // eslint-disable-next-line no-console
    console.log("Navigation changed to:", navItem.id);
  };

  // Sample navigation items for demo
  const sampleNavigationItems: NavigationItem[] = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: Home,
      path: "/dashboard",
    },
    {
      id: "analytics",
      label: "Analytics",
      icon: BarChart,
      path: "/analytics",
    },
    {
      id: "users",
      label: "Users",
      icon: User,
      path: "/users",
    },
    {
      id: "reports",
      label: "Reports",
      icon: FileText,
      children: [
        {
          id: "financial-reports",
          label: "Financial Reports",
          icon: FileText,
          path: "/reports/financial",
        },
        {
          id: "user-reports",
          label: "User Reports",
          icon: User,
          path: "/reports/users",
        },
        {
          id: "system-reports",
          label: "System Reports",
          icon: BarChart,
          path: "/reports/system",
        },
      ],
    },
    {
      id: "settings",
      label: "Settings",
      icon: Settings,
      children: [
        {
          id: "general-settings",
          label: "General",
          icon: Settings,
          path: "/settings/general",
        },
        {
          id: "security-settings",
          label: "Security",
          icon: User,
          path: "/settings/security",
        },
        {
          id: "notifications-settings",
          label: "Notifications",
          icon: Bell,
          path: "/settings/notifications",
        },
      ],
    },
  ];

  // Sample main content
  const sampleMainContent = (
    <div className="space-y-6">
      <div className="bg-[--md-sys-color-surface] p-6 rounded border border-[--md-sys-color-outline-variant]">
        <h2 className="text-title-large font-semibold mb-4">Welcome to AppNav Demo</h2>
        <p className="text-[--md-sys-color-on-surface-variant] mb-4">
          This demonstrates how the AppNav component provides a clean,
          streamlined sidebar navigation with:
        </p>
        <ul className="list-disc list-inside space-y-2 text-[--md-sys-color-on-surface-variant]">
          <li>Simple expand/collapse functionality</li>
          <li>Built-in search functionality</li>
          <li>Current app display</li>
          <li>Nested navigation support</li>
          <li>Clean, minimal design</li>
        </ul>
      </div>

      <div className="bg-[--md-sys-color-surface] p-6 rounded border border-[--md-sys-color-outline-variant]">
        <h3 className="text-title-large font-semibold mb-3">Current Navigation State</h3>
        <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
          Active item:{" "}
          <span className="text-body-large font-medium text-[--md-sys-color-primary]">
            {activeItem}
          </span>
        </p>
        <p className="text-[--md-sys-color-on-surface-variant] mt-2">
          Sidebar state:{" "}
          <span className="text-body-large font-medium text-[--md-sys-color-primary]">
            {sidebarCollapsed ? "Collapsed" : "Expanded"}
          </span>
        </p>
      </div>
    </div>
  );

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
        title="AppNav"
        description="A clean, streamlined sidebar navigation component with expand/collapse functionality, search, and nested navigation support."
        icon={<Menu />}
      />

      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0">
          {/* Variants Section */}
          <section id="variants" className="mb-12">
            <SectionHeader
              title="Default AppNav"
              variant="h2"
              description="Standard sidebar navigation with expand/collapse functionality."
            />

            <div className="flex gap-4 mb-6 flex-wrap">
              <Button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                variant="outlined"
              >
                {sidebarCollapsed ? "Expand" : "Collapse"} Sidebar
              </Button>
              <Button
                onClick={() => setActiveItem("dashboard")}
                variant="outlined"
                size="medium"
              >
                Set Dashboard Active
              </Button>
              <Button
                onClick={() => setActiveItem("financial-reports")}
                variant="outlined"
                size="medium"
              >
                Set Financial Reports Active
              </Button>
              <Button
                onClick={() => setActiveItem("security-settings")}
                variant="outlined"
                size="medium"
              >
                Set Security Settings Active
              </Button>
            </div>

            <div
              className="border border-[--md-sys-color-outline-variant] rounded overflow-hidden"
              style={{ height: "600px" }}
            >
              <div className="flex h-full">
                <AppNav
                  variant={sidebarCollapsed ? "collapsed" : "expanded"}
                  items={sampleNavigationItems}
                  activeItem={activeItem}
                  onItemClick={handleNavigationChange}
                  collapsed={sidebarCollapsed}
                  search={search}
                  onSearchChange={setSearch}
                  minHeight="100%"
                  currentApp={{
                    name: "Demo App",
                    icon: <Layout className="w-6 h-6" />,
                  }}
                />
                <div className="flex-1 p-4 overflow-auto">
                  {sampleMainContent}
                </div>
              </div>
            </div>

            <Accordion
              title="Show Code"
              variant="code"
              defaultExpanded={false}
              className="mb-12 mt-6"
            >
              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add these imports at the top of your component:
              </div>
              <CodeBlock
                language="tsx"
                code={`import { AppNav } from '@lm-org/rds';
import type { NavigationItem } from '@lm-org/rds';
import { Layout, Home, BarChart, User, FileText, Settings } from 'lucide-react';
import { useState } from 'react';`}
              />

              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add this code above the &apos;return&apos; statement in your
                component:
              </div>
              <CodeBlock
                language="tsx"
                code={`{/* State management */}
const [activeItem, setActiveItem] = useState("dashboard");
const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
const [search, setSearch] = useState("");

{/* Sample navigation items */}
const navigationItems: NavigationItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: Home,
    path: "/dashboard",
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: BarChart,
    path: "/analytics",
  },
  {
    id: "users",
    label: "Users",
    icon: User,
    path: "/users",
  },
  {
    id: "reports",
    label: "Reports",
    icon: FileText,
    children: [
      {
        id: "financial-reports",
        label: "Financial Reports",
        icon: FileText,
        path: "/reports/financial",
      },
      {
        id: "user-reports",
        label: "User Reports",
        icon: User,
        path: "/reports/users",
      },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    children: [
      {
        id: "general-settings",
        label: "General",
        icon: Settings,
        path: "/settings/general",
      },
      {
        id: "security-settings",
        label: "Security",
        icon: User,
        path: "/settings/security",
      },
    ],
  },
];

{/* Navigation handler */}
const handleNavigationChange = (navItem: NavigationItem) => {
  setActiveItem(navItem.id);
  console.log('Navigation changed to:', navItem.id);
};`}
              />

              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add this code inside your component&apos;s return statement:
              </div>
              <CodeBlock
                language="tsx"
                code={`<AppNav
  variant={sidebarCollapsed ? "collapsed" : "expanded"}
  items={navigationItems}
  activeItem={activeItem}
  onItemClick={handleNavigationChange}
  collapsed={sidebarCollapsed}
  search={search}
  onSearchChange={setSearch}
  minHeight="100%"
  currentApp={{
    name: "My App",
    icon: <Layout className="w-6 h-6" />,
  }}
/>

{/* 
  Note: Navigation item button text automatically wraps to the next line 
  when it exceeds 150px width, with a line height of 1.5 for optimal readability.
  The icon aligns with the first line of text when wrapping occurs.
*/}`}
              />
            </Accordion>
          </section>

          {/* Nested Navigation Demo Section */}
          <section id="nested-demo" className="mb-12">
            <SectionHeader
              title="Nested Navigation Demo"
              variant="h2"
              description="Demonstrates parent-child navigation highlighting and auto-expansion behavior."
            />

            <div className="bg-[--md-sys-color-surface-container] p-6 rounded border border-[--md-sys-color-outline-variant] mb-6">
              <h3 className="text-title-large font-semibold mb-3">Interactive Demo</h3>
              <p className="text-[--md-sys-color-on-surface-variant] mb-4">
                Click on the buttons above to test different navigation
                scenarios:
              </p>
              <ul className="list-disc list-inside space-y-2 text-[--md-sys-color-on-surface-variant]">
                <li>
                  <strong>Set Dashboard Active:</strong> Shows a top-level item
                  as active
                </li>
                <li>
                  <strong>Set Financial Reports Active:</strong> Shows how
                  parent &quot;Reports&quot; expands and highlights when a child
                  is active
                </li>
                <li>
                  <strong>Set Security Settings Active:</strong> Shows how
                  parent &quot;Settings&quot; expands and highlights when a
                  child is active
                </li>
              </ul>
              <p className="text-[--md-sys-color-on-surface-variant] mt-4">
                <strong>Current Active Item:</strong>{" "}
                <span className="text-body-large font-medium text-[--md-sys-color-primary]">
                  {activeItem}
                </span>
              </p>
            </div>
          </section>

          {/* Usage Examples Section */}
          <section id="usage" className="mb-12">
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader
                  title="Key Features"
                  description="AppNav provides essential navigation functionality with a clean, minimal design."
                />

                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded border border-[--md-sys-color-outline-variant]">
                    <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-2">
                      Expand/Collapse
                    </h4>
                    <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                      Simple toggle between collapsed (64px) and expanded
                      (288px) states
                    </p>
                  </div>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded border border-[--md-sys-color-outline-variant]">
                    <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-2">
                      Search Functionality
                    </h4>
                    <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                      Built-in search to filter navigation items
                    </p>
                  </div>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded border border-[--md-sys-color-outline-variant]">
                    <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-2">
                      Current App Display
                    </h4>
                    <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                      Shows current app name and icon when expanded
                    </p>
                  </div>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded border border-[--md-sys-color-outline-variant]">
                    <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-2">
                      Nested Navigation
                    </h4>
                    <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                      Support for hierarchical navigation items
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </section>

          <section id="best-practices" className="mb-12">
            <SectionHeader
              title="Best Practices"
              description="Guidelines for implementing AppNav in your applications."
            />
            <BestPractices
              doItems={[
                {
                  text: "Keep navigation items organized and logically grouped",
                },
                { text: "Use descriptive labels for navigation items" },
                { text: "Limit the number of top-level navigation items" },
                { text: "Provide clear visual feedback for active states" },
                {
                  text: "Use consistent iconography for navigation items",
                },
                {
                  text: "Implement search functionality for large navigation menus",
                },
              ]}
              dontItems={[
                { text: "Don't use too many top-level navigation items" },
                { text: "Avoid long navigation item labels that might wrap" },
                { text: "Don't place navigation items too close together" },
                {
                  text: "Don't use low-contrast color combinations",
                },
                { text: "Don't nest navigation items too deeply" },
              ]}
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
          title: "AppSwitcher",
          path: "/docs/components/app-switcher",
        }}
      />
    </div>
  );
};

export default AppNavPage;
