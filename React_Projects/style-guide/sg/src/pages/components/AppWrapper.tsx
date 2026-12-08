import {
  Layout,
  Settings,
  User,
  BarChart,
} from "lucide-react";
import React, { useState, useEffect } from "react";

import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion } from "../../components/common/Accordion/Accordion";
import type { NavigationItem } from "../../components/common/AppSwitcher";
import { AppWrapper, type Notification, type UserInfo } from "../../components/common/AppWrapper/AppWrapper";
import { Card } from "../../components/common/Card/Card";
import { SectionHeader } from "../../components/common/SectionHeader";
import { Skeleton } from "../../components/common/Skeleton";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";

// Skeleton loading component for AppWrapper demo content
const AppWrapperDemoSkeleton: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Welcome card skeleton */}
      <div className="bg-[--md-sys-color-surface] p-6 rounded border border-[--md-sys-color-outline-variant]">
        <Skeleton variant="text" width={280} height={28} className="mb-4" />
        <Skeleton variant="text" width="95%" height={20} className="mb-4" />
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-2">
              <Skeleton variant="circular" width={6} height={6} />
              <Skeleton variant="text" width={`${50 + Math.random() * 40}%`} height={18} />
            </div>
          ))}
        </div>
      </div>

      {/* Navigation state card skeleton */}
      <div className="bg-[--md-sys-color-surface] p-6 rounded border border-[--md-sys-color-outline-variant]">
        <Skeleton variant="text" width={200} height={24} className="mb-3" />
        <div className="flex items-center gap-2">
          <Skeleton variant="text" width={80} height={18} />
          <Skeleton variant="rounded" width={100} height={24} />
        </div>
      </div>

      {/* Header features card skeleton */}
      <div className="bg-[--md-sys-color-surface] p-6 rounded border border-[--md-sys-color-outline-variant]">
        <Skeleton variant="text" width={220} height={24} className="mb-3" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-2">
              <Skeleton variant="circular" width={6} height={6} />
              <Skeleton variant="text" width={`${60 + Math.random() * 30}%`} height={18} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Demo content component with loading state
const AppWrapperDemoContent: React.FC<{ activeItem: string }> = ({ activeItem }) => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate initial data loading - show skeleton for minimum 1 second
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <AppWrapperDemoSkeleton />;
  }

  return (
    <div className="space-y-6">
      <div className="bg-[--md-sys-color-surface] p-6 rounded border border-[--md-sys-color-outline-variant]">
        <h2 className="text-title-large font-semibold mb-4">
          Welcome to AppWrapper Demo
        </h2>
        <p className="text-[--md-sys-color-on-surface-variant] mb-4">
          This demonstrates how the AppWrapper component provides a complete
          application layout with:
        </p>
        <ul className="list-disc list-inside space-y-2 text-[--md-sys-color-on-surface-variant]">
          <li>Responsive sidebar navigation</li>
          <li>Built-in notification center with badge indicator</li>
          <li>User menu with profile, settings, and theme selection</li>
          <li>Light/Dark/System theme switcher</li>
          <li>Flexible main content area</li>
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
      </div>

      <div className="bg-[--md-sys-color-surface] p-6 rounded border border-[--md-sys-color-outline-variant]">
        <h3 className="text-title-large font-semibold mb-3">Try the Header Features</h3>
        <ul className="list-disc list-inside space-y-2 text-[--md-sys-color-on-surface-variant]">
          <li>Click the <strong>bell icon</strong> to see notifications</li>
          <li>Click your <strong>avatar</strong> to access the user menu</li>
          <li>Use the <strong>Theme</strong> option to switch between Light, Dark, and System modes</li>
        </ul>
      </div>
    </div>
  );
};

const AppWrapperPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [activeItem, setActiveItem] = useState("dashboard");
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      title: "New user registered",
      message: "John Smith just created an account and is ready to explore the platform.",
      time: "2 minutes ago",
      read: false,
      type: "info",
    },
    {
      id: "2",
      title: "Payment received",
      message: "You received a payment of $250.00 from Sarah Johnson.",
      time: "15 minutes ago",
      read: false,
      type: "success",
    },
    {
      id: "3",
      title: "Server maintenance",
      message: "Scheduled maintenance will begin at 2:00 AM EST.",
      time: "1 hour ago",
      read: true,
      type: "warning",
    },
    {
      id: "4",
      title: "Weekly report ready",
      message: "Your weekly analytics report is now available for download.",
      time: "3 hours ago",
      read: true,
      type: "info",
    },
  ]);

  // Sample user info
  const sampleUser: UserInfo = {
    name: "Jane Doe",
    email: "jane.doe@company.com",
    avatar: "https://randomuser.me/api/portraits/women/44.jpg",
    role: "Administrator",
  };

  const handleNavigationChange = (navItem: NavigationItem) => {
    setActiveItem(navItem.id);
    console.log("Navigation changed to:", navItem.id);
  };

  const handleNotificationClick = (notification: Notification) => {
    // Mark as read
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notification.id ? { ...n, read: true } : n
      )
    );
    console.log("Notification clicked:", notification.title);
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleLogout = () => {
    console.log("Logout clicked");
    alert("Logout clicked!");
  };

  const handleSettingsClick = () => {
    console.log("Settings clicked");
  };

  const handleProfileClick = () => {
    console.log("Profile clicked");
  };

  // Sample navigation items for demo
  const sampleNavigationItems: NavigationItem[] = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: Layout,
    },
    {
      id: "analytics",
      label: "Analytics",
      icon: BarChart,
    },
    {
      id: "users",
      label: "Users",
      icon: User,
    },
    {
      id: "settings",
      label: "Settings",
      icon: Settings,
    },
  ];

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
        title="AppWrapper"
        description="A comprehensive application layout wrapper that provides responsive navigation, header, and content areas with built-in mobile support."
        icon={<Layout />}
      />

      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0">
          {/* Variants Section */}
          <section id="variants" className="mb-12">
            <SectionHeader
              title="Default AppWrapper"
              variant="h2"
              description="Standard application layout with sidebar navigation and header."
            />

            <div
              className="border border-[--md-sys-color-outline-variant] rounded overflow-hidden"
              style={{ height: "600px" }}
            >
              <AppWrapper
                currentApp={{
                  id: "demo",
                  name: "Demo App",
                  description: "Demo application",
                  icon: <Layout className="w-8 h-8" />,
                  status: "active" as const,
                  defaultPath: "/dashboard",
                  navigationItems: sampleNavigationItems.map((item) => ({
                    ...item,
                    description: item.label,
                    path: `/${item.id}`,
                  })),
                }}
                mainContent={<AppWrapperDemoContent activeItem={activeItem} />}
                onNavigationChange={handleNavigationChange}
                showSideNav={true}
                // User menu props
                user={sampleUser}
                onLogout={handleLogout}
                onSettingsClick={handleSettingsClick}
                onProfileClick={handleProfileClick}
                // Notifications props
                notifications={notifications}
                onNotificationClick={handleNotificationClick}
                onMarkAllRead={handleMarkAllRead}
                onViewAllNotifications={() => console.log("View all notifications")}
              />
            </div>

            <Accordion
              title="Show Code"
              variant="code"
              defaultExpanded={false}
              className="mb-12 mt-6"
            >
              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add these imports at the top of your <code>App.tsx</code> page:
              </div>
              <CodeBlock
                language="tsx"
                code={`import { AppWrapper } from '@lm-org/rds';
import type { NavigationItem, Notification, UserInfo } from '@lm-org/rds';
import { Layout, User, Settings, BarChart } from 'lucide-react';
import { useState } from 'react';`}
              />

              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add this code above the &apos;return&apos; statement in your{" "}
                <code>App.tsx</code> page:
              </div>
              <CodeBlock
                language="tsx"
                code={`// State management
const [activeItem, setActiveItem] = useState("dashboard");
const [notifications, setNotifications] = useState<Notification[]>([
  {
    id: "1",
    title: "New user registered",
    message: "John Smith just created an account.",
    time: "2 minutes ago",
    read: false,
    type: "info",
  },
  {
    id: "2",
    title: "Payment received",
    message: "You received a payment of $250.00",
    time: "15 minutes ago",
    read: false,
    type: "success",
  },
]);

// User info
const user: UserInfo = {
  name: "Jane Doe",
  email: "jane.doe@company.com",
  avatar: "https://randomuser.me/api/portraits/women/44.jpg",
  role: "Administrator",
};

// App configuration
const currentApp = {
  id: "demo-app",
  name: "Demo Application",
  description: "A comprehensive demo application",
  icon: <Layout className="w-8 h-8" />,
  status: "active" as const,
  // Optional: Set custom sidebar width (default auto-sizes to fit content, min: 200px, max: 320px)
  // sideNavWidth: 280,
  navigationItems: [
    { id: "dashboard", label: "Dashboard", icon: Layout, path: "/dashboard" },
    { id: "analytics", label: "Analytics", icon: BarChart, path: "/analytics" },
    { id: "users", label: "Users", icon: User, path: "/users" },
    { id: "settings", label: "Settings", icon: Settings, path: "/settings" },
  ],
};

// Event handlers
const handleNavigationChange = (navItem: NavigationItem) => {
  setActiveItem(navItem.id);
};

const handleNotificationClick = (notification: Notification) => {
  setNotifications(prev =>
    prev.map(n => n.id === notification.id ? { ...n, read: true } : n)
  );
};

const handleMarkAllRead = () => {
  setNotifications(prev => prev.map(n => ({ ...n, read: true })));
};`}
              />

              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add this code inside your page, between the{" "}
                <code>&lt;ThemeProvider&gt;</code> tags:
              </div>
              <CodeBlock
                language="tsx"
                code={`<AppWrapper
  currentApp={currentApp}
  mainContent={<YourMainContent />}
  onNavigationChange={handleNavigationChange}
  showSideNav={true}
  // Search in navigation (default: true = hidden)
  hideSearch={false}
  // Hide notifications dropdown (default: false = shown)
  hideNotifications={false}
  // Hide user menu dropdown (default: false = shown)
  hideUserMenu={false}
  // User menu
  user={user}
  onLogout={() => console.log("Logout")}
  onSettingsClick={() => console.log("Settings")}
  onProfileClick={() => console.log("Profile")}
  // Notifications
  notifications={notifications}
  onNotificationClick={handleNotificationClick}
  onMarkAllRead={handleMarkAllRead}
  onViewAllNotifications={() => console.log("View all")}
/>`}
              />
              <div className="mt-4 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                <strong>Visibility Controls:</strong> You can control the visibility of UI elements:
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li><code>hideSearch={false}</code> - Show search input in navigation (default: true = hidden)</li>
                  <li><code>hideNotifications={true}</code> - Hide notifications dropdown (default: false = shown)</li>
                  <li><code>hideUserMenu={true}</code> - Hide user menu dropdown (default: false = shown)</li>
                </ul>
                <p className="mt-2">
                  <strong>Example:</strong> To hide notifications and user menu: <code>hideNotifications={true} hideUserMenu={true}</code>
                </p>
              </div>
            </Accordion>
          </section>

          {/* Usage Examples Section */}
          <section id="usage" className="mb-12">
            <SectionHeader
              title="Responsive Behavior"
              variant="h2"
              description="AppWrapper automatically adapts to different screen sizes with mobile-first responsive design."
            />
            {/* Responsive Behavior */}
            <Card className="mb-8">
              <div className="p-6">
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-[--md-sys-color-surface-container] rounded border border-[--md-sys-color-outline-variant]">
                    <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-2">
                      Desktop (&gt;1024px)
                    </h4>
                    <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                      Full expanded sidebar with labels visible. Click hamburger menu to collapse to icon-only mode.
                    </p>
                  </div>
                  <div className="text-center p-4 bg-[--md-sys-color-surface-container] rounded border border-[--md-sys-color-outline-variant]">
                    <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-2">
                      Tablet (768px-1024px)
                    </h4>
                    <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                      Sidebar starts collapsed by default. Expands on hover or hamburger click with overlay mode.
                    </p>
                  </div>
                  <div className="text-center p-4 bg-[--md-sys-color-surface-container] rounded border border-[--md-sys-color-outline-variant]">
                    <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-2">
                      Mobile (&lt;768px)
                    </h4>
                    <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                      Sidebar hidden by default. Opens as full-screen overlay when hamburger menu is clicked.
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </section>

          <section id="best-practices" className="mb-12">
            <SectionHeader
              title="Best Practices"
              variant="h2"
              description="Guidelines for implementing AppWrapper in your applications."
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
                  text: "Use the hamburger menu for consistent sidebar control",
                },
                {
                  text: "Ensure header content doesn't overwhelm the interface",
                },
              ]}
              dontItems={[
                { text: "Don't use too many top-level navigation items" },
                { text: "Avoid long navigation item labels that might wrap" },
                { text: "Don't place navigation items too close together" },
                {
                  text: "Don't add custom close buttons to the sidebar",
                },
                { text: "Don't use low-contrast color combinations" },
              ]}
            />
          </section>
        </div>
      </div>

      {/* Page Navigation */}
      <PageNavigation
        previousPage={{
          title: "Layout",
          path: "/docs/components/layout",
        }}
        nextPage={{
          title: "AppSwitcher",
          path: "/docs/components/app-switcher",
        }}
      />
    </div>
  );
};

export default AppWrapperPage;
