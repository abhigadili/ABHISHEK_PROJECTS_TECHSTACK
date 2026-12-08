import { ArrowRight, Check, Crown, Download, Star, Zap } from "lucide-react";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { CodeBlock } from "../../components/CodeBlock";
import { Button } from "../../components/common/Button/Button";
import { Card } from "../../components/common/Card/Card";
import { Skeleton } from "../../components/common/Skeleton";
import { PageHeader } from "../../components/PageHeader";
import { PageNavigation } from "../../components/PageNavigation";
import { SectionHeader } from "../../components/SectionHeader";

import CodeQuickStart from "./CodeQuickStart";

// Page-level skeleton for QuickStart page
const QuickStartSkeleton: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      <section className="space-y-8">
        {/* Page Header Skeleton */}
        <div className="flex items-center gap-4 mb-8">
          <Skeleton variant="rounded" width={48} height={48} />
          <div>
            <Skeleton variant="text" width={180} height={36} className="mb-2" />
            <Skeleton variant="text" width={400} height={20} />
          </div>
        </div>

        {/* Section Title */}
        <div className="mb-8">
          <Skeleton variant="text" width={300} height={32} className="mb-4" />
          <Skeleton variant="text" width="90%" height={20} />
        </div>

        {/* Prerequisites Card Skeleton */}
        <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container] mb-8">
          <div className="flex items-start gap-4">
            <Skeleton variant="circular" width={24} height={24} />
            <div className="flex-1">
              <Skeleton variant="text" width={140} height={24} className="mb-2" />
              <Skeleton variant="text" width="80%" height={18} className="mb-4" />
              <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Skeleton variant="circular" width={6} height={6} />
                    <Skeleton variant="text" width={`${50 + Math.random() * 40}%`} height={16} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Example Card Skeleton */}
        <Card className="p-6">
          <Skeleton variant="text" width={220} height={28} className="mb-4" />
          <Skeleton variant="text" width="85%" height={18} className="mb-6" />

          <div className="space-y-8">
            {/* Code Block Skeleton */}
            <div className="space-y-4">
              <Skeleton variant="text" width={280} height={16} className="mb-4" />
              <Skeleton variant="rounded" width="100%" height={200} />
            </div>

            {/* Live Preview Skeleton */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Skeleton variant="text" width={180} height={24} />
                <Skeleton variant="rounded" width={100} height={28} />
              </div>
              <Skeleton variant="text" width="70%" height={16} className="mb-4" />
              <Skeleton variant="rounded" width="100%" height={500} />
            </div>
          </div>
        </Card>

        {/* Next Steps Section Skeleton */}
        <div className="mt-12 space-y-4">
          <Skeleton variant="text" width={140} height={28} className="mb-4" />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {[1, 2].map((i) => (
              <Card key={i} className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Skeleton variant="circular" width={24} height={24} />
                  <Skeleton variant="text" width={160} height={24} />
                </div>
                <Skeleton variant="text" width="90%" height={18} className="mb-2" />
                <Skeleton variant="text" width="75%" height={18} className="mb-4" />
                <Skeleton variant="rounded" width={160} height={40} />
              </Card>
            ))}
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

const QuickStart: React.FC = () => {
  const navigate = useNavigate();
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
    return <QuickStartSkeleton />;
  }

  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      <section className="space-y-8">
        <PageHeader
          title="Quick Start"
          description="Start building with ReactorCX components using practical examples and patterns."
          icon={<Zap className="w-8 h-8 text-[--md-sys-color-primary]" />}
        />

        <div className="mb-8">
          <h2 className="text-headline-medium font-semibold text-[--md-sys-color-on-surface] mb-4">
            Creating a Loyalty Dashboard
          </h2>
          <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
            Let&apos;s start by adding a sidebar navigation to your app using
            the AppWrapper component. This sidebar supports search, nested
            navigation, and expands on hover.
          </p>
        </div>

        <div
          id="prerequisites"
          className="bg-[--md-sys-color-primary-container]/20 p-6 rounded-xl border border-[--md-sys-color-primary-container] mb-8"
        >
          <div className="flex items-start gap-4">
            <Check className="w-6 h-6 text-[--md-sys-color-primary] mt-1" />
            <div>
              <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-2">
                Prerequisites
              </h3>
              <p className="text-[--md-sys-color-on-surface-variant] mb-4">
                Before you begin, make sure you have:
              </p>
              <ul className="list-disc list-inside space-y-2 text-[--md-sys-color-on-surface-variant]">
                <li>
                  Completed the{" "}
                  <a
                    href="/docs/getting-started/installation"
                    className="text-[--md-sys-color-primary] hover:underline"
                  >
                    installation steps
                  </a>
                </li>
                <li>Set up Tailwind CSS with the ReactorCX configuration</li>
                <li>Added the ThemeProvider to your application</li>
                <li>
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
                    className="w-fit !mt-2 !ml-4"
                  >
                    Download Assets
                  </Button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div id="dashboard-example">
          <Card className="p-6">
            <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
              Add Dashboard Content
            </h3>
            <p className="text-[--md-sys-color-on-surface-variant] mb-6">
              Now let&apos;s enhance our App by adding a dashboard with metrics,
              charts, and insights.
            </p>
            <div className="space-y-8">
              {/* Code Example */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-body-small text-[--md-sys-color-on-surface-variant] mb-4">
                    Override the <em>App.tsx</em> with the below code.
                  </p>
                </div>

                <CodeBlock
                  language="tsx"
                  code={`import {
  AppWrapper,
  Badge,
  Button,
  Card,
  Chip,
  ProgressIndicator,
  Table,
  type IApp,
  type Notification,
  type UserInfo,
} from "@lm-org/rds";
import {
  Activity,
  BarChart3,
  Crown,
  Flame,
  Gift,
  Globe,
  Home,
  Send,
  Settings,
  Shield,
  Target,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import React from "react";

import { ThemeProvider } from "@lm-org/rds";
import '@lm-org/rds/lib/rds.css';

function App() {

  {/* Sample app for the demo */}
  const sampleApp: IApp = {
    id: 'loyalty-dashboard',
    name: 'Loyalty Dashboard',
    description: 'Complete loyalty program management',
    icon: <BarChart3 className="w-8 h-8" />,
    status: 'active',
    defaultPath: '/dashboard',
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
          { id: "program-overview", label: "Program Overview", description: "Program statistics", icon: TrendingUp, path: "/loyalty-program/overview" },
          { id: "tiers-benefits", label: "Tier & Benefits", description: "Configure tiers", icon: Crown, path: "/loyalty-program/tiers" },
          { id: "points-system", label: "Points System", description: "Points configuration", icon: Target, path: "/loyalty-program/points" },
          { id: "rewards-catalog", label: "Rewards Catalog", description: "Manage rewards", icon: Gift, path: "/loyalty-program/rewards" },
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

  {/* Sample notifications */}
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
      title: "New member joined",
      message: "Sarah Johnson just enrolled in your loyalty program.",
      time: "5 minutes ago",
      read: false,
      type: "info",
    },
  ];

  {/* Sample user */}
  const user: UserInfo = {
    name: "John Doe",
    email: "john.doe@example.com",
    role: "Administrator",
  };

  {/* Main content component */}
  const MainContent: React.FC = () => {
    return (
      <>
        <main className="flex flex-col h-full gap-6 p-4 rounded w-full overflow-auto">
          <div className="mb-8 space-y-6">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <h1 className="text-xl lg:text-3xl font-bold text-[--md-sys-color-on-surface]">
                    Loyalty Dashboard
                  </h1>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-body-small text-[--md-sys-color-on-surface-variant]">
                      Live
                    </span>
                  </div>
                </div>
                <p className="text-base text-[--md-sys-color-on-surface-variant] flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  Welcome back!
                </p>
              </div>
            </div>
          </div>
          <div className="flex flex-col w-full gap-8 xl:flex-row">
            {/* Main Content (3/4 width) */}
            <div className="flex flex-col flex-1 gap-8">
              {/* Metrics Grid */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                <Card className="flex flex-col items-start gap-2 p-4">
                  <BarChart3 className="w-6 h-6 text-[--md-sys-color-primary] mb-2" />
                  <span className="font-semibold text-lg text-[--md-sys-color-on-surface]">
                    2.4M
                  </span>
                  <span className="text-body-small text-[--md-sys-color-on-surface-variant]">
                    Points Issued
                  </span>
                  <Chip label="+18.5%" color="success" size="small" />
                </Card>
                <Card className="flex flex-col items-start gap-2 p-4">
                  <Users className="w-6 h-6 text-[--md-sys-color-secondary] mb-2" />
                  <span className="font-semibold text-lg text-[--md-sys-color-on-surface]">
                    47.8K
                  </span>
                  <span className="text-body-small text-[--md-sys-color-on-surface-variant]">
                    Active Members
                  </span>
                  <Chip label="+12.3%" color="primary" size="small" />
                </Card>
                <Card className="flex flex-col items-start gap-2 p-4">
                  <Gift className="w-6 h-6 text-[--md-sys-color-success] mb-2" />
                  <span className="font-semibold text-lg text-[--md-sys-color-on-surface]">
                    $186K
                  </span>
                  <span className="text-body-small text-[--md-sys-color-on-surface-variant]">
                    Rewards Redeemed
                  </span>
                  <Chip label="+8.7%" color="success" size="small" />
                </Card>
                <Card className="flex flex-col items-start gap-2 p-4">
                  <Crown className="w-6 h-6 text-[--md-sys-color-error] mb-2" />
                  <span className="font-semibold text-lg text-[--md-sys-color-on-surface]">
                    98.5%
                  </span>
                  <span className="text-body-small text-[--md-sys-color-on-surface-variant]">
                    Satisfaction
                  </span>
                  <Chip label="+2.1%" color="error" size="small" />
                </Card>
              </div>

              {/* Program Performance Card */}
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
                      Real-time insights into member behavior, campaign
                      performance, and program growth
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

              {/* Recent Activity Table */}
              <Card className="p-6">
                <div className="flex flex-col gap-2 mb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-[--md-sys-color-on-surface]">
                      Recent Member Activity
                    </h2>
                    <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                      Latest loyalty program interactions
                    </p>
                  </div>
                  <Button variant="outlined" size="medium">
                    View All
                  </Button>
                </div>
                <div className="rounded-xl border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container] overflow-x-auto">
                  <Table
                    data={[
                      {
                        id: 1,
                        name: "Sarah Johnson",
                        email: "sarah.j@email.com",
                        action: "Tier Promotion",
                        points: "+2,500",
                        date: "2m ago",
                        timestamp: 2,
                        tier: "Platinum",
                        status: "Completed",
                      },
                      {
                        id: 2,
                        name: "Marcus Chen",
                        email: "marcus.c@email.com",
                        action: "Reward Claimed",
                        points: "-1,500",
                        date: "5m ago",
                        timestamp: 5,
                        tier: "Gold",
                        status: "Processing",
                      },
                      {
                        id: 3,
                        name: "Emma Rodriguez",
                        email: "emma.r@email.com",
                        action: "Welcome Bonus",
                        points: "+1,000",
                        date: "8m ago",
                        timestamp: 8,
                        tier: "Silver",
                        status: "Completed",
                      },
                      {
                        id: 4,
                        name: "James Wilson",
                        email: "james.w@email.com",
                        action: "Purchase Points",
                        points: "+750",
                        date: "12m ago",
                        timestamp: 12,
                        tier: "Gold",
                        status: "Completed",
                      },
                      {
                        id: 5,
                        name: "Olivia Taylor",
                        email: "olivia.t@email.com",
                        action: "Birthday Reward",
                        points: "+500",
                        date: "18m ago",
                        timestamp: 18,
                        tier: "Diamond",
                        status: "Completed",
                      },
                    ]}
                    columns={[
                      {
                        id: "name",
                        label: "Member",
                        render: (v, row) => (
                          <div className="min-w-[120px] flex flex-col items-start">
                            <span className="font-semibold text-[--md-sys-color-on-surface] text-sm">
                              {row.name}
                            </span>
                            <span className="text-xs text-[--md-sys-color-on-surface-variant] opacity-80">
                              {row.email}
                            </span>
                          </div>
                        ),
                        align: "left",
                      },
                      {
                        id: "action",
                        label: "Activity",
                        render: (v, row) => (
                          <span className="text-[--md-sys-color-on-surface-variant] text-sm">
                            {row.action}
                          </span>
                        ),
                        align: "left",
                      },
                      {
                        id: "points",
                        label: "Points",
                        // Custom accessor for proper numeric sorting of points strings
                        accessor: (row) => {
                          // Extract numeric value from points string for proper sorting
                          const pointsStr = row.points.replace(/[+,]/g, '');
                          return parseInt(pointsStr, 10);
                        },
                        render: (v, row) => (
                          <div className="flex justify-center">
                            <Chip
                              label={row.points}
                              color={
                                row.points.includes("+") ? "success" : "error"
                              }
                              size="small"
                            />
                          </div>
                        ),
                        align: "center",
                      },
                      {
                        id: "tier",
                        label: "Tier",
                        render: (v, row) => (
                          <div className="flex justify-center">
                            <Chip
                              label={row.tier}
                              color={
                                row.tier === "Diamond"
                                  ? "primary"
                                  : row.tier === "Platinum"
                                    ? "secondary"
                                    : row.tier === "Gold"
                                      ? "error"
                                      : "success"
                              }
                              size="small"
                            />
                          </div>
                        ),
                        align: "center",
                      },
                      {
                        id: "status",
                        label: "Status",
                        render: (v, row) => (
                          <div className="flex justify-center">
                            <Badge
                              content={row.status}
                              color={
                                row.status === "Completed"
                                  ? "success"
                                  : "secondary"
                              }
                            >
                              <span />
                            </Badge>
                          </div>
                        ),
                        align: "center",
                      },
                      {
                        id: "date",
                        label: "When",
                        accessor: "timestamp",
                        render: (v, row) => (
                          <span className="text-xs text-[--md-sys-color-on-surface-variant] text-left block min-w-[70px]">
                            {row.date}
                          </span>
                        ),
                        align: "left",
                      },
                    ]}
                    pagination={false}
                    sortable={true}
                    className="border-0"
                  />
                </div>
              </Card>
            </div>

            {/* Sidebar (1/4 width) */}
            <div className="flex-shrink-0 w-full space-y-6 xl:w-80 pr-4">
              {/* Quick Actions */}
              <div className="space-y-4">
                <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Quick Actions
                </h3>
                <div className="grid grid-cols-1 gap-3">
                  <Card className="flex flex-col gap-2 p-4">
                    <div className="flex items-center gap-2">
                      <Users className="w-6 h-6 text-[--md-sys-color-primary]" />
                      <span className="font-semibold">Add Members</span>
                    </div>
                    <span className="text-xs text-[--md-sys-color-on-surface-variant]">
                      Bulk import or individual enrollment
                    </span>
                    <Button variant="outlined" size="medium">
                      Add Now
                    </Button>
                  </Card>
                  <Card className="flex flex-col gap-2 p-4">
                    <div className="flex items-center gap-2">
                      <Gift className="w-6 h-6 text-[--md-sys-color-secondary]" />
                      <span className="font-semibold">Create Reward</span>
                    </div>
                    <span className="text-xs text-[--md-sys-color-on-surface-variant]">
                      Design new rewards and incentives
                    </span>
                    <Button variant="outlined" size="medium">
                      Create
                    </Button>
                  </Card>
                  <Card className="flex flex-col gap-2 p-4">
                    <div className="flex items-center gap-2">
                      <Send className="w-6 h-6 text-[--md-sys-color-success]" />
                      <span className="font-semibold">Send Campaign</span>
                    </div>
                    <span className="text-xs text-[--md-sys-color-on-surface-variant]">
                      Launch targeted marketing campaigns
                    </span>
                    <Button variant="outlined" size="medium">
                      Launch
                    </Button>
                  </Card>
                </div>
              </div>

              {/* Insights */}
              <div className="space-y-4">
                <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Program Insights
                </h3>
                <div className="grid grid-cols-1 gap-3">
                  <Card className="flex flex-col gap-2 p-4">
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-[--md-sys-color-success]" />
                      <span className="font-semibold">Member Retention</span>
                    </div>
                    <span className="text-xs text-[--md-sys-color-on-surface-variant]">
                      30-day retention rate
                    </span>
                    <ProgressIndicator
                      value={94}
                      color="success"
                      showLabel
                      label="Retention"
                    />
                  </Card>
                  <Card className="flex flex-col gap-2 p-4">
                    <div className="flex items-center gap-2">
                      <Flame className="w-5 h-5 text-[--md-sys-color-primary]" />
                      <span className="font-semibold">Engagement Score</span>
                    </div>
                    <span className="text-xs text-[--md-sys-color-on-surface-variant]">
                      Weekly engagement rate
                    </span>
                    <ProgressIndicator
                      value={87}
                      color="primary"
                      showLabel
                      label="Engagement"
                    />
                  </Card>
                  <Card className="flex flex-col gap-2 p-4">
                    <div className="flex items-center gap-2">
                      <Crown className="w-5 h-5 text-[--md-sys-color-secondary]" />
                      <span className="font-semibold">Tier Distribution</span>
                    </div>
                    <span className="text-xs text-[--md-sys-color-on-surface-variant]">
                      Member tier balance
                    </span>
                    <ProgressIndicator
                      value={76}
                      color="secondary"
                      showLabel
                      label="Tier Balance"
                    />
                  </Card>
                </div>
              </div>
            </div>
          </div>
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

              {/* Live Demo */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-medium text-[--md-sys-color-on-surface]">
                    Complete Dashboard
                  </h4>
                  <div className="text-body-small text-[--md-sys-color-on-surface-variant]">
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded-full">
                      <span className="w-2 h-2 rounded-full bg-[--md-sys-color-primary]" />
                      Live Preview
                    </span>
                  </div>
                </div>
                <p className="text-body-small text-[--md-sys-color-on-surface-variant] mb-4">
                  Complete dashboard example with navigation sidebar, metrics,
                  and insights.
                </p>
                <div className="h-[850px] w-full overflow-y-auto overflow-x-auto">
                  <Card className="h-full w-full">
                    <CodeQuickStart />
                  </Card>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div id="next-steps" className="mt-12 space-y-4">
          <SectionHeader title="Next Steps" />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <Star className="w-6 h-6 text-[--md-sys-color-primary]" />
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
                  Explore Components
                </h3>
              </div>
              <p className="text-[--md-sys-color-on-surface-variant] mb-4">
                Discover the full range of ReactorCX components and how to use
                them in your application.
              </p>
              <Button
                variant="outlined"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => navigate("/docs/components/avatars")}
              >
                View Components
              </Button>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <Crown className="w-6 h-6 text-[--md-sys-color-primary]" />
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
                  Learn Design Patterns
                </h3>
              </div>
              <p className="text-[--md-sys-color-on-surface-variant] mb-4">
                Explore common design patterns and best practices for building
                loyalty applications.
              </p>
              <Button
                variant="outlined"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => navigate("/docs/examples/dashboard")}
              >
                View Patterns
              </Button>
            </Card>
          </div>
        </div>

        <PageNavigation
          previousPage={{
            title: "Installation",
            path: "/docs/getting-started/installation",
          }}
          nextPage={{
            title: "Color System",
            path: "/docs/styles/color-system",
          }}
        />
      </section>
    </div>
  );
};

export default QuickStart;
