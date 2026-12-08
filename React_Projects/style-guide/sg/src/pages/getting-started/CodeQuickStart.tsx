import {
  Activity,
  Award,
  BarChart3,
  Code,
  CreditCard,
  Crown,
  Database,
  Flame,
  Gift,
  Globe,
  HeadphonesIcon,
  Home,
  MapPin,
  MessageSquare,
  Package,
  Percent,
  Puzzle,
  Rss,
  Send,
  Settings,
  Shield,
  TrendingUp,
  Users,
  Webhook,
  Zap,
} from "lucide-react";
import React, { useState, useEffect } from "react";

import { type IApp } from "../../components/common/AppSwitcher";
import { AppWrapper, type Notification, type UserInfo } from "../../components/common/AppWrapper/AppWrapper";
import { Skeleton } from "../../components/common/Skeleton";
import {
  Badge,
  Button,
  Card,
  Chip,
  ProgressIndicator,
  Table,
} from "../../index";

function CodeQuickStart() {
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
          description: "Main dashboard overview with key metrics and summary",
          icon: Home,
          path: "/dashboard/overview",
        },
        {
          id: "analytics",
          label: "Analytics",
          description: "Advanced analytics and data visualization tools",
          icon: BarChart3,
          path: "/dashboard/analytics",
          children: [
            {
              id: "real-time",
              label: "Real-time Data",
              description: "Live data streaming and real-time analytics",
              icon: TrendingUp,
              path: "/dashboard/analytics/real-time",
            },
            {
              id: "historical",
              label: "Historical Data",
              description: "Historical data analysis and trend reporting",
              icon: BarChart3,
              path: "/dashboard/analytics/historical",
            },
            {
              id: "insights",
              label: "AI Insights",
              description: "AI-powered insights and predictive analytics",
              icon: Code,
              path: "/dashboard/analytics/insights",
            },
          ],
        },
        {
          id: "reports",
          label: "Reports",
          description: "Generate and manage custom reports and dashboards",
          icon: Code,
          path: "/dashboard/reports",
        },
        {
          id: "settings",
          label: "Settings",
          description: "Configure dashboard preferences and display options",
          icon: Settings,
          path: "/dashboard/settings",
        },
        {
          id: "monitoring",
          label: "Monitoring",
          description: "System health and performance monitoring",
          icon: Activity,
          path: "/dashboard/monitoring",
        },
      ],
    },
    {
      id: "base-earn-burn",
      name: "Earn & Burn",
      description:
        "Core loyalty program functionality for earning and burning points",
      icon: <CreditCard className="w-10 h-10" />,
      status: "active",
      defaultPath: "/earn-burn/dashboard",
      navigationItems: [
        {
          id: "dashboard",
          label: "Dashboard",
          description: "Overview of earn and burn activities and metrics",
          icon: Home,
          path: "/earn-burn/dashboard",
        },
        {
          id: "earn-rules",
          label: "Earn Rules",
          description: "Configure how customers earn loyalty points",
          icon: TrendingUp,
          path: "/earn-burn/earn-rules",
          children: [
            {
              id: "point-rules",
              label: "Point Rules",
              description: "Define point earning rates and conditions",
              icon: Award,
              path: "/earn-burn/earn-rules/points",
            },
            {
              id: "bonus-rules",
              label: "Bonus Rules",
              description: "Set up bonus point opportunities and multipliers",
              icon: TrendingUp,
              path: "/earn-burn/earn-rules/bonus",
            },
            {
              id: "campaign-rules",
              label: "Campaign Rules",
              description: "Create special earning campaigns and promotions",
              icon: Package,
              path: "/earn-burn/earn-rules/campaigns",
            },
          ],
        },
        {
          id: "burn-rules",
          label: "Burn Rules",
          description: "Configure point redemption rules and options",
          icon: CreditCard,
          path: "/earn-burn/burn-rules",
        },
        {
          id: "transactions",
          label: "Transactions",
          description: "View and manage all earn and burn transactions",
          icon: Database,
          path: "/earn-burn/transactions",
        },
        {
          id: "settings",
          label: "Settings",
          description: "Configure earn and burn system preferences",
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
          description:
            "Overview of tier management metrics and customer distribution",
          icon: Home,
          path: "/tiers/dashboard",
        },
        {
          id: "tier-config",
          label: "Tier Configuration",
          description:
            "Configure tier levels, requirements and progression rules",
          icon: Award,
          path: "/tiers/config",
          children: [
            {
              id: "bronze-tier",
              label: "Bronze Tier",
              description: "Configure bronze tier requirements and benefits",
              icon: Award,
              path: "/tiers/config/bronze",
            },
            {
              id: "silver-tier",
              label: "Silver Tier",
              description: "Configure silver tier requirements and benefits",
              icon: Award,
              path: "/tiers/config/silver",
            },
            {
              id: "gold-tier",
              label: "Gold Tier",
              description: "Configure gold tier requirements and benefits",
              icon: Award,
              path: "/tiers/config/gold",
            },
            {
              id: "platinum-tier",
              label: "Platinum Tier",
              description: "Configure platinum tier requirements and benefits",
              icon: Award,
              path: "/tiers/config/platinum",
            },
          ],
        },
        {
          id: "progression",
          label: "Progression Rules",
          description: "Set up rules for how customers advance between tiers",
          icon: TrendingUp,
          path: "/tiers/progression",
        },
        {
          id: "benefits",
          label: "Tier Benefits",
          description: "Define benefits and perks for each customer tier",
          icon: Package,
          path: "/tiers/benefits",
        },
        {
          id: "settings",
          label: "Settings",
          description: "Configure tier system preferences and general settings",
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
          description: "Browse and manage available rewards in the catalog",
          icon: Package,
          path: "/rewards/catalog",
        },
        {
          id: "redemptions",
          label: "Redemptions",
          description: "Track and manage customer reward redemptions",
          icon: CreditCard,
          path: "/rewards/redemptions",
        },
        {
          id: "inventory",
          label: "Inventory",
          description: "Manage reward stock levels and availability",
          icon: Database,
          path: "/rewards/inventory",
        },
        {
          id: "settings",
          label: "Settings",
          description: "Configure rewards catalog preferences and rules",
          icon: Settings,
          path: "/rewards/settings",
        },
      ],
    },
    {
      id: "reference-data",
      name: "Reference Data",
      description: "Manage products, locations and reference data",
      icon: <MapPin className="w-8 h-8" />,
      status: "disabled",
      defaultPath: "/reference/dashboard",
      navigationItems: [
        {
          id: "dashboard",
          label: "Dashboard",
          description: "Overview of reference data management and statistics",
          icon: Home,
          path: "/reference/dashboard",
        },
        {
          id: "products",
          label: "Products",
          description: "Manage product catalog and product information",
          icon: Package,
          path: "/reference/products",
        },
        {
          id: "locations",
          label: "Locations",
          description: "Manage store locations and geographic data",
          icon: MapPin,
          path: "/reference/locations",
        },
        {
          id: "settings",
          label: "Settings",
          description: "Configure reference data system preferences",
          icon: Settings,
          path: "/reference/settings",
        },
      ],
    },
    {
      id: "segments-audiences",
      name: "Segments & Audiences",
      description: "Customer segmentation and audience management",
      icon: <Users className="w-8 h-8" />,
      status: "disabled",
      defaultPath: "/segments/dashboard",
      navigationItems: [
        {
          id: "dashboard",
          label: "Dashboard",
          description: "Overview of customer segments and audience analytics",
          icon: Home,
          path: "/segments/dashboard",
        },
        {
          id: "segments",
          label: "Segments",
          description: "Create and manage customer segments based on behavior",
          icon: Users,
          path: "/segments/segments",
        },
        {
          id: "audiences",
          label: "Audiences",
          description: "Build targeted audiences for marketing campaigns",
          icon: Users,
          path: "/segments/audiences",
        },
        {
          id: "campaigns",
          label: "Campaigns",
          description: "Track campaign performance and audience engagement",
          icon: TrendingUp,
          path: "/segments/campaigns",
        },
        {
          id: "settings",
          label: "Settings",
          description: "Configure segmentation rules and audience preferences",
          icon: Settings,
          path: "/segments/settings",
        },
      ],
    },
    {
      id: "discounts",
      name: "Discounts",
      description: "Discount and promotion management system",
      icon: <Percent className="w-8 h-8" />,
      status: "disabled",
      defaultPath: "/discounts/dashboard",
      navigationItems: [
        {
          id: "dashboard",
          label: "Dashboard",
          description: "Overview of active promotions and discount performance",
          icon: Home,
          path: "/discounts/dashboard",
        },
        {
          id: "promotions",
          label: "Promotions",
          description: "Create and manage promotional campaigns and offers",
          icon: Percent,
          path: "/discounts/promotions",
        },
        {
          id: "coupons",
          label: "Coupons",
          description: "Generate and track coupon codes and usage",
          icon: CreditCard,
          path: "/discounts/coupons",
        },
        {
          id: "settings",
          label: "Settings",
          description: "Configure discount rules and promotional settings",
          icon: Settings,
          path: "/discounts/settings",
        },
      ],
    },
    {
      id: "security",
      name: "Security",
      description: "Security management and access control",
      icon: <Shield className="w-8 h-8" />,
      status: "disabled",
      defaultPath: "/security/dashboard",
      navigationItems: [
        {
          id: "dashboard",
          label: "Dashboard",
          description: "Security overview with access metrics and alerts",
          icon: Home,
          path: "/security/dashboard",
        },
        {
          id: "users",
          label: "Users",
          description: "Manage user accounts and access levels",
          icon: Users,
          path: "/security/users",
          children: [
            {
              id: "admin-users",
              label: "Admin Users",
              description: "Manage administrator accounts and privileges",
              icon: Shield,
              path: "/security/users/admin",
            },
            {
              id: "regular-users",
              label: "Regular Users",
              description: "Manage standard user accounts and access",
              icon: Users,
              path: "/security/users/regular",
            },
            {
              id: "guest-users",
              label: "Guest Users",
              description: "Manage guest and temporary user access",
              icon: Users,
              path: "/security/users/guest",
            },
          ],
        },
        {
          id: "permissions",
          label: "Permissions",
          description: "Configure user roles and permission settings",
          icon: Shield,
          path: "/security/permissions",
        },
        {
          id: "audit",
          label: "Audit Logs",
          description: "View security audit trails and access logs",
          icon: Database,
          path: "/security/audit",
        },
        {
          id: "settings",
          label: "Settings",
          description: "Configure security policies and system settings",
          icon: Settings,
          path: "/security/settings",
        },
      ],
    },
    {
      id: "extensions",
      name: "Extensions",
      description: "Third-party integrations and extensions",
      icon: <Puzzle className="w-8 h-8" />,
      status: "disabled",
      defaultPath: "/extensions/dashboard",
      navigationItems: [
        {
          id: "dashboard",
          label: "Dashboard",
          icon: Home,
          path: "/extensions/dashboard",
        },
        {
          id: "marketplace",
          label: "Marketplace",
          icon: Package,
          path: "/extensions/marketplace",
        },
        {
          id: "installed",
          label: "Installed",
          icon: Puzzle,
          path: "/extensions/installed",
        },
        {
          id: "settings",
          label: "Settings",
          icon: Settings,
          path: "/extensions/settings",
        },
      ],
    },
    {
      id: "member-care",
      name: "Member Care",
      description: "Customer service and member support tools",
      icon: <HeadphonesIcon className="w-8 h-8" />,
      status: "active",
      defaultPath: "/member-care/dashboard",
      navigationItems: [
        {
          id: "dashboard",
          label: "Dashboard",
          icon: Home,
          path: "/member-care/dashboard",
        },
        {
          id: "tickets",
          label: "Support Tickets",
          icon: MessageSquare,
          path: "/member-care/tickets",
        },
        {
          id: "members",
          label: "Member Profiles",
          icon: Users,
          path: "/member-care/members",
        },
        {
          id: "settings",
          label: "Settings",
          icon: Settings,
          path: "/member-care/settings",
        },
      ],
    },
    {
      id: "feedxchange",
      name: "FeedXChange",
      description: "Data feed management and syndication platform",
      icon: <Rss className="w-8 h-8" />,
      status: "active",
      defaultPath: "/feedxchange/dashboard",
      navigationItems: [
        {
          id: "dashboard",
          label: "Dashboard",
          icon: Home,
          path: "/feedxchange/dashboard",
        },
        {
          id: "feeds",
          label: "Data Feeds",
          icon: Rss,
          path: "/feedxchange/feeds",
        },
        {
          id: "mappings",
          label: "Data Mappings",
          icon: Code,
          path: "/feedxchange/mappings",
        },
        {
          id: "monitoring",
          label: "Monitoring",
          icon: BarChart3,
          path: "/feedxchange/monitoring",
        },
        {
          id: "settings",
          label: "Settings",
          icon: Settings,
          path: "/feedxchange/settings",
        },
      ],
    },
    {
      id: "event-webhook",
      name: "Event Webhook Management",
      description: "Manage event webhooks and API integrations",
      icon: <Webhook className="w-8 h-8" />,
      status: "disabled",
      defaultPath: "/webhooks/dashboard",
      navigationItems: [
        {
          id: "dashboard",
          label: "Dashboard",
          icon: Home,
          path: "/webhooks/events",
        },
        {
          id: "webhooks",
          label: "Webhooks",
          icon: Webhook,
          path: "/webhooks/webhooks",
        },
        { id: "events", label: "Events", icon: Zap, path: "/webhooks/events" },
        { id: "logs", label: "Logs", icon: Database, path: "/webhooks/logs" },
        {
          id: "settings",
          label: "Settings",
          icon: Settings,
          path: "/webhooks/settings",
        },
      ],
    },
    {
      id: "rules-management",
      name: "Rules Management",
      description: "Business rules engine and automation",
      icon: <Zap className="w-8 h-8" />,
      status: "disabled",
      defaultPath: "/rules/dashboard",
      navigationItems: [
        {
          id: "dashboard",
          label: "Dashboard",
          icon: Home,
          path: "/rules/dashboard",
        },
        {
          id: "rules",
          label: "Business Rules",
          icon: Zap,
          path: "/rules/rules",
        },
        {
          id: "automation",
          label: "Automation",
          icon: Settings,
          path: "/rules/automation",
        },
        {
          id: "triggers",
          label: "Triggers",
          icon: TrendingUp,
          path: "/rules/triggers",
        },
        {
          id: "settings",
          label: "Settings",
          icon: Settings,
          path: "/rules/settings",
        },
      ],
    },
  ];

  // Sample notifications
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
    {
      id: "3",
      title: "Points earned",
      message: "Marcus Chen earned 500 points from a recent purchase.",
      time: "15 minutes ago",
      read: true,
      type: "info",
    },
  ];

  // Sample user
  const user: UserInfo = {
    name: "John Doe",
    email: "john.doe@example.com",
    role: "Administrator",
  };

  // Skeleton loading component for the dashboard
  const MainContentSkeleton: React.FC = () => {
    return (
      <main className="flex flex-col h-full gap-6 p-4 rounded w-full overflow-auto">
        {/* Header skeleton */}
        <div className="mb-8 space-y-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Skeleton variant="text" width={220} height={32} />
                <div className="flex items-center gap-2">
                  <Skeleton variant="circular" width={12} height={12} />
                  <Skeleton variant="text" width={40} height={16} />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Skeleton variant="circular" width={16} height={16} />
                <Skeleton variant="text" width={100} height={20} />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col w-full gap-8 xl:flex-row">
          {/* Main Content skeleton */}
          <div className="flex flex-col flex-1 gap-8">
            {/* Metrics Grid skeleton */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="flex flex-col items-start gap-2 p-4">
                  <Skeleton variant="circular" width={24} height={24} />
                  <Skeleton variant="text" width={80} height={24} />
                  <Skeleton variant="text" width={100} height={16} />
                  <Skeleton variant="rounded" width={60} height={24} />
                </Card>
              ))}
            </div>

            {/* Program Performance Card skeleton */}
            <Card className="flex flex-col gap-4 p-6">
              <div className="flex flex-col gap-4 mb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-2">
                  <Skeleton variant="text" width={200} height={28} />
                  <Skeleton variant="text" width={300} height={20} />
                </div>
                <Skeleton variant="rounded" width={80} height={36} />
              </div>
              <div className="h-64 rounded-2xl flex flex-col items-center justify-center gap-4 border border-[--md-sys-color-outline-variant]">
                <Skeleton variant="circular" width={64} height={64} />
                <Skeleton variant="text" width="50%" height={24} />
                <Skeleton variant="text" width="60%" height={16} />
                <div className="flex gap-2">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} variant="rounded" width={90} height={24} />
                  ))}
                </div>
              </div>
            </Card>

            {/* Table skeleton */}
            <Card className="p-6">
              <div className="flex flex-col gap-2 mb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-2">
                  <Skeleton variant="text" width={200} height={24} />
                  <Skeleton variant="text" width={250} height={16} />
                </div>
                <Skeleton variant="rounded" width={80} height={36} />
              </div>
              <div className="rounded-xl border border-[--md-sys-color-outline-variant] p-4 space-y-3">
                {/* Table header skeleton */}
                <div className="flex gap-4 pb-3 border-b border-[--md-sys-color-outline-variant]">
                  {[120, 100, 80, 80, 80, 60].map((w, i) => (
                    <Skeleton key={i} variant="text" width={w} height={16} />
                  ))}
                </div>
                {/* Table rows skeleton */}
                {[1, 2, 3, 4, 5].map((row) => (
                  <div key={row} className="flex gap-4 py-2">
                    <div className="flex flex-col gap-1 min-w-[120px]">
                      <Skeleton variant="text" width={100} height={16} />
                      <Skeleton variant="text" width={80} height={12} />
                    </div>
                    <Skeleton variant="text" width={100} height={16} />
                    <Skeleton variant="rounded" width={60} height={24} />
                    <Skeleton variant="rounded" width={60} height={24} />
                    <Skeleton variant="rounded" width={70} height={24} />
                    <Skeleton variant="text" width={50} height={16} />
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Sidebar skeleton */}
          <div className="flex-shrink-0 w-full space-y-6 xl:w-80 pr-4">
            {/* Quick Actions skeleton */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Skeleton variant="circular" width={20} height={20} />
                <Skeleton variant="text" width={120} height={24} />
              </div>
              {[1, 2, 3].map((i) => (
                <Card key={i} className="flex flex-col gap-2 p-4">
                  <div className="flex items-center gap-2">
                    <Skeleton variant="circular" width={24} height={24} />
                    <Skeleton variant="text" width={100} height={20} />
                  </div>
                  <Skeleton variant="text" width="90%" height={14} />
                  <Skeleton variant="rounded" width="100%" height={36} />
                </Card>
              ))}
            </div>

            {/* Insights skeleton */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Skeleton variant="circular" width={20} height={20} />
                <Skeleton variant="text" width={140} height={24} />
              </div>
              {[1, 2, 3].map((i) => (
                <Card key={i} className="flex flex-col gap-2 p-4">
                  <div className="flex items-center gap-2">
                    <Skeleton variant="circular" width={20} height={20} />
                    <Skeleton variant="text" width={120} height={20} />
                  </div>
                  <Skeleton variant="text" width={100} height={14} />
                  <Skeleton variant="rounded" width="100%" height={8} />
                </Card>
              ))}
            </div>
          </div>
        </div>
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
                <div className="h-64 rounded-2xl flex items-center justify-center relative border border-[--md-sys-color-outline-variant]">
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
                        align: "center",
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
    <div className="h-full w-full">
      <AppWrapper
        currentApp={sampleApps[0]}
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
    </div>
  );
}

export default CodeQuickStart;
