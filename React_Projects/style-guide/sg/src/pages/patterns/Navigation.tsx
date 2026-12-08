import {
  Activity,
  Archive,
  Award,
  BarChart,
  BarChart3,
  Bell,
  CheckCircle,
  Code,
  CreditCard,
  Crown,
  Database,
  FileText,
  Gift,
  HeadphonesIcon,
  Home,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Navigation as NavigationIcon,
  Package,
  Percent,
  Puzzle,
  Rss,
  Search,
  Settings,
  Share,
  Shield,
  ShoppingCart,
  Smartphone,
  Target,
  TrendingUp,
  UserCheck,
  Users,
  Users2,
  Webhook,
  Zap,
} from "lucide-react";
import React, { useState, useEffect } from "react";

import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import type { Notification, UserInfo } from "../../components/common/AppWrapper/AppWrapper";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";
import {
  Accordion,
  AppSwitcher,
  AppWrapper,
  Button,
  Card,
  GlobalSearch,
  NavigationItem,
  SectionHeader,
  Skeleton,
  type IApp,
} from "../../index";

// Sample Apps Data
export const sampleApps: IApp[] = [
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
      { id: "rules", label: "Business Rules", icon: Zap, path: "/rules/rules" },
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

// Navigation Data (loyalty-focused)
export const navigationData: NavigationItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: Home,
    active: true,
  },
  {
    id: "loyalty-program",
    label: "Loyalty Program",
    icon: BarChart3,
    children: [
      { id: "program-overview", label: "Program Overview", icon: TrendingUp },
      { id: "tiers-benefits", label: "Tier & Benefits", icon: Crown },
      { id: "points-system", label: "Points System", icon: Target },
      { id: "rewards-catalog", label: "Rewards Catalog", icon: Gift },
    ],
  },
  {
    id: "members",
    label: "Members",
    icon: Users,
    children: [
      { id: "all-members", label: "All Members", icon: Users2 },
      { id: "member-segments", label: "Member Segments", icon: UserCheck },
      { id: "member-journey", label: "Member Journey", icon: TrendingUp },
      { id: "vip-members", label: "VIP Members", icon: Crown },
    ],
  },
  {
    id: "rewards",
    label: "Rewards",
    icon: Gift,
    children: [
      { id: "available-rewards", label: "Available Rewards", icon: Package },
      { id: "reward-redemptions", label: "Redemptions", icon: CheckCircle },
      { id: "reward-history", label: "Redemption History", icon: Archive },
      { id: "reward-analytics", label: "Reward Analytics", icon: BarChart },
    ],
  },
  {
    id: "campaigns",
    label: "Campaigns",
    icon: Target,
    children: [
      { id: "active-campaigns", label: "Active Campaigns", icon: Target },
      { id: "email-campaigns", label: "Email Campaigns", icon: Mail },
      { id: "promotional-offers", label: "Promotional Offers", icon: Zap },
      { id: "referral-program", label: "Referral Program", icon: Share },
    ],
  },
  {
    id: "transactions",
    label: "Transactions",
    icon: CreditCard,
    children: [
      { id: "point-earnings", label: "Point Earnings", icon: TrendingUp },
      { id: "point-spending", label: "Point Spending", icon: TrendingUp },
      {
        id: "transaction-history",
        label: "Transaction History",
        icon: FileText,
      },
      { id: "fraud-detection", label: "Fraud Detection", icon: Shield },
    ],
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: BarChart3,
    children: [
      { id: "member-insights", label: "Member Insights", icon: Users },
      {
        id: "program-performance",
        label: "Program Performance",
        icon: BarChart,
      },
      { id: "engagement-metrics", label: "Engagement Metrics", icon: Activity },
      {
        id: "retention-analysis",
        label: "Retention Analysis",
        icon: TrendingUp,
      },
    ],
  },
  {
    id: "integrations",
    label: "Integrations",
    icon: Zap,
    children: [
      { id: "pos-systems", label: "POS Systems", icon: CreditCard },
      {
        id: "ecommerce-platforms",
        label: "E-commerce Platforms",
        icon: ShoppingCart,
      },
      { id: "crm-systems", label: "CRM Systems", icon: Database },
      { id: "api-documentation", label: "API Documentation", icon: Code },
    ],
  },
  {
    id: "communications",
    label: "Communications",
    icon: MessageSquare,
    children: [
      { id: "member-notifications", label: "Member Notifications", icon: Bell },
      { id: "email-templates", label: "Email Templates", icon: Mail },
      { id: "sms-campaigns", label: "SMS Campaigns", icon: MessageSquare },
      {
        id: "push-notifications",
        label: "Push Notifications",
        icon: Smartphone,
      },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    children: [
      { id: "program-settings", label: "Program Settings", icon: Settings },
      { id: "billing", label: "Billing", icon: CreditCard },
      { id: "security", label: "Security", icon: Lock },
      { id: "team-management", label: "Team Management", icon: Users },
    ],
  },
];

// Sample notifications for demo
const sampleNotifications: Notification[] = [
  {
    id: "1",
    title: "New analytics report ready",
    message: "Your weekly analytics report is now available for download.",
    time: "5 minutes ago",
    read: false,
    type: "info",
  },
  {
    id: "2",
    title: "Tier upgrade detected",
    message: "15 members have been upgraded to Gold tier this week.",
    time: "1 hour ago",
    read: false,
    type: "success",
  },
  {
    id: "3",
    title: "System maintenance scheduled",
    message: "Scheduled maintenance will begin at 2:00 AM EST.",
    time: "3 hours ago",
    read: true,
    type: "warning",
  },
];

// Sample user for demo
const sampleUser: UserInfo = {
  name: "Jane Doe",
  email: "jane.doe@company.com",
  role: "Administrator",
};

// Skeleton loading component for navigation demo content
const NavigationDemoSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 p-4">
      {/* Welcome card skeleton */}
      <div className="bg-[--md-sys-color-surface] p-6 rounded border border-[--md-sys-color-outline-variant]">
        <Skeleton variant="text" width={280} height={28} className="mb-4" />
        <Skeleton variant="text" width="90%" height={20} className="mb-4" />
        <div className="space-y-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="flex items-center gap-2">
              <Skeleton variant="circular" width={6} height={6} />
              <Skeleton variant="text" width={`${60 + Math.random() * 30}%`} height={18} />
            </div>
          ))}
        </div>
      </div>

      {/* App details card skeleton */}
      <div className="bg-[--md-sys-color-surface] p-6 rounded border border-[--md-sys-color-outline-variant]">
        <Skeleton variant="text" width={180} height={24} className="mb-3" />
        <div className="grid grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-2">
              <Skeleton variant="text" width={80} height={16} />
              <Skeleton variant="text" width={100} height={16} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Navigation demo content with loading state
const NavigationDemoContent: React.FC<{ currentApp: IApp }> = ({ currentApp }) => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate data loading when app changes - show skeleton for minimum 1 second
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, [currentApp.id]);

  if (isLoading) {
    return <NavigationDemoSkeleton />;
  }

  return (
    <div className="space-y-6 p-4">
      <div className="bg-[--md-sys-color-surface] p-6 rounded border border-[--md-sys-color-outline-variant]">
        <h2 className="text-title-large font-semibold mb-4">
          Welcome to {currentApp.name}
        </h2>
        <p className="text-[--md-sys-color-on-surface-variant] mb-4">
          This demonstrates the app switching functionality
          with adaptive navigationItems:
        </p>
        <ul className="list-disc list-inside space-y-2 text-[--md-sys-color-on-surface-variant]">
          <li>
            Click the app switcher in the header to open the
            app selection modal
          </li>
          <li>
            Search applications by name or description using
            the search bar
          </li>
          <li>
            Filter by status: All, Active, or Disabled
            (Active selected by default)
          </li>
          <li>
            Switch between active apps like Analytics, Earn
            & Burn, Tier Management, etc.
          </li>
          <li>
            Request activation for disabled apps through
            administrator requests
          </li>
          <li>
            Enhanced UX with compact app cards and
            bottom-aligned action buttons
          </li>
        </ul>
      </div>

      <div className="bg-[--md-sys-color-surface] p-6 rounded border border-[--md-sys-color-outline-variant]">
        <h3 className="text-title-large font-semibold mb-3">
          Current App Details
        </h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-medium">App ID:</span>{" "}
            {currentApp.id}
          </div>
          <div>
            <span className="font-medium">
              Navigation Items:
            </span>{" "}
            {currentApp.navigationItems.length}
          </div>
          <div>
            <span className="font-medium">
              Navigation Style:
            </span>{" "}
            {currentApp.navigationItems.length < 3
              ? "Top Navigation"
              : "Sidebar Navigation"}
          </div>
          <div>
            <span className="font-medium">Type:</span>{" "}
            {currentApp.isRemote
              ? "Remote App"
              : "Local App"}
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Navigation Component
const Navigation: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [activeItem, setActiveItem] = useState("dashboard");
  const [isPinned, setIsPinned] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [search, setSearch] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // App switching state
  const [currentApp, setCurrentApp] = useState(sampleApps[0]);

  // Global search state
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);

  // Notifications state
  const [notifications, setNotifications] = useState<Notification[]>(sampleNotifications);

  const handleNotificationClick = (notification: Notification) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notification.id ? { ...n, read: true } : n
      )
    );
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // COMMENTED OUT: Unused helper functions and demo component for better test coverage
  // These were included for demonstration purposes but are not used in the actual component functionality

  // {
  //   /* Helper function to find the active item and its icon */
  // }
  // const getActiveItemData = () => {
  //   {
  //     /* First check if it's a top-level item */
  //   }
  //   let activeItemData = navigationData.find((item) => item.id === activeItem);

  //   {
  //     /* If not found, check in children */
  //   }
  //   if (!activeItemData) {
  //     for (const item of navigationData) {
  //       if (item.children) {
  //         const childItem = item.children.find(
  //           (child: NavigationItem) => child.id === activeItem
  //         );
  //         if (childItem) {
  //           activeItemData = childItem;
  //           break;
  //         }
  //       }
  //     }
  //   }

  //   return activeItemData;
  // };

  // {
  //   /* Helper function to get the display label */
  // }
  // const getDisplayLabel = (id: string) => {
  //   const item = getActiveItemData();
  //   return item ? item.label : id.replace("-", " ");
  // };

  // {
  //   /* Simulated main content component */
  // }
  // const MainContent: React.FC<{ variant: string }> = () => {
  //   const activeItemData = getActiveItemData();
  //   const displayLabel = getDisplayLabel(activeItem);

  //   return (
  //     <div className="flex flex-col flex-1 min-h-0">
  //       {/* Top Bar */}
  //       <div className="h-16 bg-[--md-sys-color-surface] border-b border-[--md-sys-color-outline-variant] flex items-center justify-between px-3 md:px-3">
  //         <div className="flex items-center gap-2">
  //           {/* Mobile Menu Button */}
  //           <Button
  //             size="icon"
  //             iconVariant="standard"
  //             className="md:!hidden lg:!hidden"
  //             onClick={() => setIsMobileMenuOpen(true)}
  //           >
  //             <Menu className="w-4 h-4" />
  //           </Button>
  //           <h2 className="text-lg md:text-title-large font-semibold text-[--md-sys-color-on-surface]">
  //             {displayLabel}
  //           </h2>
  //         </div>
  //         <div className="flex items-center gap-2">
  //           <Button
  //             size="icon"
  //             iconVariant="standard"
  //             className="hidden md:flex"
  //           >
  //             <Search className="w-4 h-4" />
  //           </Button>
  //           <Button size="icon" iconVariant="standard">
  //             <Bell className="w-4 h-4" />
  //           </Button>
  //           <div className="w-8 h-8 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
  //             <User className="w-4 h-4 text-[--md-sys-color-on-primary]" />
  //           </div>
  //         </div>
  //       </div>

  //       {/* Content Area */}
  //       <div className="flex-1 p-4 md:p-6 overflow-auto">
  //         <div className="h-full rounded border border-[--md-sys-color-outline-variant] flex flex-col">
  //           {/* Content Header */}
  //           <div className="p-4 md:p-6 border-b border-[--md-sys-color-outline-variant]">
  //             <div className="flex items-center justify-between">
  //               <div>
  //                 <h3 className="text-lg font-medium text-[--md-sys-color-on-surface]">
  //                   {displayLabel}
  //                 </h3>
  //                 <p className="text-body-small text-[--md-sys-color-on-surface-variant] mt-1">
  //                   Loyalty program management interface
  //                 </p>
  //               </div>
  //             </div>
  //           </div>

  //           {/* Main Content */}
  //           <div className="flex items-center justify-center flex-1 p-4 md:p-6 overflow-y-auto">
  //             <div className="max-w-md text-center">
  //               <div className="w-16 h-16 bg-[--md-sys-color-primary-container] rounded-full flex items-center justify-center mx-auto mb-4">
  //                 {activeItemData?.icon &&
  //                   React.createElement(activeItemData.icon, {
  //                     className: "w-8 h-8 text-[--md-sys-color-primary]",
  //                   })}
  //               </div>
  //               <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-2">
  //                 {displayLabel} Content
  //               </h3>
  //               <p className="text-[--md-sys-color-on-surface-variant] mb-4">
  //                 This is where the {displayLabel.toLowerCase()} content would
  //                 be displayed for loyalty program management.
  //               </p>
  //               <div className="flex flex-col sm:flex-row justify-center gap-2">
  //                 <Button variant="filled" size="medium">
  //                   Primary Action
  //                 </Button>
  //                 <Button variant="outlined" size="medium">
  //                   Secondary
  //                 </Button>
  //               </div>
  //             </div>
  //           </div>
  //         </div>
  //       </div>
  //     </div>
  //   );
  // };

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto max-w-7xl">
      {/* Header */}
      <PageHeader
        title="Navigation Patterns"
        description="Comprehensive navigation patterns for loyalty solutions with real-time interactive demos showcasing desktop and mobile scenarios, collapsible sidebars, and responsive behavior."
        icon={<NavigationIcon className="w-8 h-8" />}
      />

      <div className="flex flex-col gap-8">
        <div className="flex-1 min-w-0 mt-8">
          {/* App Switching Demo Section */}
          <section id="app-switching" className="mb-12">
            <Card className="p-6 mb-6">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface]">
                    App Switching & Adaptive Navigation Demo
                  </h3>
                </div>

                <div className="bg-[--md-sys-color-surface-container-lowest] rounded overflow-hidden border border-[--md-sys-color-outline-variant] relative">
                  <div className="h-[600px]">
                    <AppWrapper
                      isSidebarCollapsed={true}
                      currentApp={currentApp}
                      hideSearch={false}
                      headerContent={
                        <>
                          <AppSwitcher
                            apps={sampleApps}
                            currentApp={currentApp}
                            onAppChange={setCurrentApp}
                          />
                          {/* Global Search Button - visible on tablet and desktop */}
                          <Button
                            variant="outlined"
                            size="medium"
                            onClick={() => setIsGlobalSearchOpen(true)}
                            className="!hidden md:!flex !min-w-[280px] justify-start text-left !text-[--md-sys-color-on-surface-variant] !bg-[--md-sys-color-surface-container-lowest] !border-[--md-sys-color-outline-variant] hover:bg-[--md-sys-color-surface-container]"
                          >
                            <span className="flex-1 text-left">
                              Search across all apps...
                            </span>
                            <span className="text-xs bg-[--md-sys-color-surface-container-high] px-2 py-1 rounded border">
                              <Search className="w-4 h-4" />
                            </span>
                          </Button>
                          <div className="flex gap-2 items-center">
                            {/* Mobile Search Icon - only visible on mobile (< 768px) */}
                            <Button
                              size="icon"
                              iconVariant="standard"
                              className="!hidden sm:flex"
                              onClick={() => setIsGlobalSearchOpen(true)}
                            >
                              <Search className="w-4 h-4" />
                            </Button>
                          </div>
                        </>
                      }
                      user={sampleUser}
                      notifications={notifications}
                      onNotificationClick={handleNotificationClick}
                      onMarkAllRead={handleMarkAllRead}
                      onViewAllNotifications={() => console.log("View all notifications")}
                      onLogout={() => console.log("Logout")}
                      onSettingsClick={() => console.log("Settings")}
                      onProfileClick={() => console.log("Profile")}
                      mainContent={<NavigationDemoContent currentApp={currentApp} />}
                      onNavigationChange={(navItem) => {
                        // eslint-disable-next-line no-console
                        console.log("Navigation changed to:", navItem.id);
                        // You can add additional logic here to handle navigation changes
                        // For example, updating the active item state or routing
                      }}
                    />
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
                    code={`import { AppWrapper, type Notification, type UserInfo } from '@lm-org/rds';
import { AppSwitcher } from '@lm-org/rds';
import { GlobalSearch } from '@lm-org/rds';
import { Button } from '@lm-org/rds';
import {
  Search,
  BarChart3,
  Home,
  TrendingUp,
  Code,
  Settings,
  CreditCard,
  Award,
  Package,
  Database,
  MapPin,
  Percent,
  Shield,
  Puzzle,
  HeadphonesIcon,
  MessageSquare,
  Rss,
  Webhook,
  Zap,
  Users,
} from 'lucide-react';
import { useState } from 'react';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code above the 'return' statement in your{" "}
                    <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`  {/* Sample apps data - you can customize this */}
const sampleApps: any[] = [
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
      { id: "rules", label: "Business Rules", icon: Zap, path: "/rules/rules" },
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

{/* App switching state management with status support */}
const [currentApp, setCurrentApp] = useState<any>(sampleApps[0]);

{/* Global search modal state */}
const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);

{/* Sample notifications */}
const [notifications, setNotifications] = useState<Notification[]>([
  {
    id: "1",
    title: "New analytics report ready",
    message: "Your weekly analytics report is now available.",
    time: "5 minutes ago",
    read: false,
    type: "info",
  },
  {
    id: "2",
    title: "Tier upgrade detected",
    message: "15 members have been upgraded to Gold tier.",
    time: "1 hour ago",
    read: false,
    type: "success",
  },
]);

{/* Sample user */}
const user: UserInfo = {
  name: "Jane Doe",
  email: "jane.doe@company.com",
  role: "Administrator",
};

{/* Notification handlers */}
const handleNotificationClick = (notification: Notification) => {
  setNotifications(prev =>
    prev.map(n => n.id === notification.id ? { ...n, read: true } : n)
  );
};

const handleMarkAllRead = () => {
  setNotifications(prev => prev.map(n => ({ ...n, read: true })));
};

{/* Header content configuration (for AppSwitcher and GlobalSearch) */}
const headerContent = (
  <>
    <AppSwitcher
      apps={sampleApps}
      currentApp={currentApp}
      onAppChange={setCurrentApp}
    />
    {/* Global Search Button - visible on tablet and desktop */}
    <Button
      variant="outlined"
      size="medium"
      onClick={() => setIsGlobalSearchOpen(true)}
      className="!hidden md:!flex !min-w-[280px] justify-start text-left"
    >
      <span className="flex-1 text-left">Search across all apps...</span>
      <Search className="w-4 h-4" />
    </Button>
    <div className="flex gap-2 items-center">
      {/* Mobile Search Icon */}
      <Button
        size="icon"
        iconVariant="standard"
        className="!hidden sm:flex"
        onClick={() => setIsGlobalSearchOpen(true)}
      >
        <Search className="w-4 h-4" />
      </Button>
    </div>
  </>
)

{/* Main content configuration */}
const mainContent = (
  <div className="space-y-6">
    <div className="bg-[--md-sys-color-surface] p-6 rounded border border-[--md-sys-color-outline-variant]">
      <h2 className="text-title-large font-semibold mb-4">
        Welcome to {currentApp.name}
      </h2>
      <p className="text-[--md-sys-color-on-surface-variant] mb-4">
        This demonstrates the app switching functionality
        with adaptive navigationItems:
      </p>
      <ul className="list-disc list-inside space-y-2 text-[--md-sys-color-on-surface-variant]">
        <li>
          Click the app switcher in the header to open the
          app selection modal
        </li>
        <li>
          Search applications by name or description using
          the search bar
        </li>
        <li>
          Filter by status: All, Active, or Disabled
          (Active selected by default)
        </li>
        <li>
          Switch between active apps like Analytics, Earn
          & Burn, Tier Management, etc.
        </li>
        <li>
          Request activation for disabled apps through
          administrator requests
        </li>
        <li>
          Enhanced UX with compact app cards and
          bottom-aligned action buttons
        </li>
      </ul>
    </div>

    <div className="bg-[--md-sys-color-surface] p-6 rounded border border-[--md-sys-color-outline-variant]">
      <h3 className="text-title-large font-semibold mb-3">
        Current App Details
      </h3>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="font-medium">App ID:</span>{" "}
          {currentApp.id}
        </div>
        <div>
          <span className="font-medium">
            Navigation Items:
          </span>{" "}
          {currentApp.navigationItems.length}
        </div>
        <div>
          <span className="font-medium">
            Navigation Style:
          </span>{" "}
          {currentApp.navigationItems.length < 3
            ? "Top Navigation"
            : "Sidebar Navigation"}
        </div>
        <div>
          <span className="font-medium">Type:</span>{" "}
          {currentApp.isRemote
            ? "Remote App"
            : "Local App"}
        </div>
      </div>
    </div>
  </div>
);`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<AppWrapper
  currentApp={currentApp}
  headerContent={headerContent}
  mainContent={mainContent}
  // Show search in navigation (set to false to show, true to hide)
  hideSearch={false}
  // User menu props
  user={user}
  onLogout={() => console.log("Logout")}
  onSettingsClick={() => console.log("Settings")}
  onProfileClick={() => console.log("Profile")}
  // Notifications props
  notifications={notifications}
  onNotificationClick={handleNotificationClick}
  onMarkAllRead={handleMarkAllRead}
  onViewAllNotifications={() => console.log("View all")}
  // Navigation handler
  onNavigationChange={(navItem) => {
    console.log('Navigation changed to:', navItem.id);
    // Handle navigation logic here
  }}
/>

{/* Global Search Modal */}
<GlobalSearch
  apps={sampleApps}
  currentApp={currentApp}
  onAppChange={(app: any) => setCurrentApp(app)}
  onNavigationChange={(navItem) => {
    console.log('Navigation changed to:', navItem.id);
    // Handle navigation from global search
  }}
  isOpen={isGlobalSearchOpen}
  onClose={() => setIsGlobalSearchOpen(false)}
/>`}
                  />
                  <div className="mt-4 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    <strong>Search Feature:</strong> The navigation search appears at the top of the navigation sidebar and includes:
                    <ul className="list-disc list-inside mt-2 space-y-1">
                      <li>Real-time filtering of navigation items</li>
                      <li>Highlighted search matches in item labels</li>
                      <li>Results count display</li>
                      <li>Auto-expansion of parent items with matching children</li>
                      <li>Clear button to reset search</li>
                      <li>Empty state message when no results found</li>
                    </ul>
                    <p className="mt-2">
                      <strong>Note:</strong> Set <code>hideSearch={false}</code> to show the search input. The search is positioned at the top of the navigation items.
                    </p>
                  </div>
                </Accordion>

                <div className="mt-6 space-y-6">
                  {/* App Switching Features - Improved Readability */}
                  <div className="rounded-xl p-6 border border-[--md-sys-color-outline-variant]">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-[--md-sys-color-primary] rounded flex items-center justify-center">
                        <NavigationIcon className="w-6 h-6 text-[--md-sys-color-on-primary]" />
                      </div>
                      <div>
                        <h4 className="text-title-large font-semibold text-[--md-sys-color-on-surface]">
                          App Switching & Navigation Features
                        </h4>
                        <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                          Intelligent, responsive navigation system for modern
                          applications
                        </p>
                      </div>
                    </div>

                    {/* Feature Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-[--md-sys-color-surface] rounded p-5 border border-[--md-sys-color-outline-variant]">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-8 h-8 bg-[--md-sys-color-primary-container] rounded flex items-center justify-center">
                            <BarChart3 className="w-5 h-5 text-[--md-sys-color-primary]" />
                          </div>
                          <h5 className="font-semibold text-[--md-sys-color-on-surface]">
                            Intelligent Navigation
                          </h5>
                        </div>
                        <p className="text-body-small text-[--md-sys-color-on-surface-variant] leading-relaxed">
                          Automatically adapts between top navigation (≤2 items)
                          and sidebar navigation (≥3 items) based on app
                          complexity for optimal space utilization and user
                          experience.
                        </p>
                      </div>

                      <div className="bg-[--md-sys-color-surface] rounded p-5 border border-[--md-sys-color-outline-variant]">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-8 h-8 bg-[--md-sys-color-primary-container] rounded flex items-center justify-center">
                            <Smartphone className="w-5 h-5 text-[--md-sys-color-primary]" />
                          </div>
                          <h5 className="font-semibold text-[--md-sys-color-on-surface]">
                            Responsive Design
                          </h5>
                        </div>
                        <p className="text-body-small text-[--md-sys-color-on-surface-variant] leading-relaxed">
                          Mobile-first approach with hamburger menu (&lt;768px),
                          overlay sidebar (768px-1024px), and full functionality
                          on desktop (&gt;1024px) for seamless cross-device
                          experience.
                        </p>
                      </div>

                      <div className="bg-[--md-sys-color-surface] rounded p-5 border border-[--md-sys-color-outline-variant]">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-8 h-8 bg-[--md-sys-color-primary-container] rounded flex items-center justify-center">
                            <Settings className="w-5 h-5 text-[--md-sys-color-primary]" />
                          </div>
                          <h5 className="font-semibold text-[--md-sys-color-on-surface]">
                            App Management
                          </h5>
                        </div>
                        <p className="text-body-small text-[--md-sys-color-on-surface-variant] leading-relaxed">
                          Visual app selection modal with status indicators,
                          administrator requests, and rich app information for
                          efficient multi-application workflows.
                        </p>
                      </div>

                      <div className="bg-[--md-sys-color-surface] rounded p-5 border border-[--md-sys-color-outline-variant]">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-8 h-8 bg-[--md-sys-color-primary-container] rounded flex items-center justify-center">
                            <Search className="w-5 h-5 text-[--md-sys-color-primary]" />
                          </div>
                          <h5 className="font-semibold text-[--md-sys-color-on-surface]">
                            Global Search
                          </h5>
                        </div>
                        <p className="text-body-small text-[--md-sys-color-on-surface-variant] leading-relaxed">
                          Cross-application search with device-optimized
                          interface: compact search icon on mobile, full search
                          bar on larger screens.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </section>

          {/* Best Practices Section */}
          <section id="best-practices" className="mb-12">
            <SectionHeader
              title="Best Practices"
              description="Guidelines for using the navigation with proper accessibility and user experience."
            />

            <BestPractices
              variant="simple"
              doItems={[
                {
                  text: "Consistent Iconography",
                  description:
                    "Use consistent icons that clearly represent each section and maintain visual hierarchy.",
                },
                {
                  text: "Responsive Design",
                  description:
                    "Ensure navigation works seamlessly across desktop, tablet, and mobile devices.",
                },
                {
                  text: "Clear Labels",
                  description:
                    "Use descriptive, user-friendly labels that clearly indicate the content of each section.",
                },
                {
                  text: "Accessibility",
                  description:
                    "Implement proper ARIA labels, keyboard navigation, and screen reader support.",
                },
                {
                  text: "Visual Feedback",
                  description:
                    "Provide clear visual feedback for active states, hover effects, and loading states.",
                },
              ]}
              dontItems={[
                {
                  text: "Overcrowding",
                  description:
                    "Avoid too many navigation items that overwhelm users and make selection difficult.",
                },
                {
                  text: "Inconsistent Behavior",
                  description:
                    "Don't mix different navigation patterns without clear user expectations.",
                },
                {
                  text: "Hidden Navigation",
                  description:
                    "Avoid hiding critical navigation behind complex gestures or multiple clicks.",
                },
                {
                  text: "Poor Mobile Experience",
                  description:
                    "Don't ignore mobile users by not optimizing navigation for touch interactions.",
                },
                {
                  text: "Inconsistent Styling",
                  description:
                    "Avoid mixing different visual styles that break the design system consistency.",
                },
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Dashboard",
              path: "/docs/examples/dashboard",
            }}
            nextPage={{
              title: "Data Display",
              path: "/docs/patterns/data-display",
            }}
          />
        </div>
      </div>

      {/* Global Search Modal */}
      <GlobalSearch
        apps={sampleApps}
        currentApp={currentApp}
        onAppChange={setCurrentApp}
        onNavigationChange={(navItem) => {
          // eslint-disable-next-line no-console
          console.log("Navigation changed to:", navItem.id);
          // Handle navigation from global search
        }}
        isOpen={isGlobalSearchOpen}
        onClose={() => setIsGlobalSearchOpen(false)}
      />
    </div>
  );
};

export default Navigation;
