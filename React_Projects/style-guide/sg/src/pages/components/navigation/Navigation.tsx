import {
  Activity,
  BarChart3,
  Bell,
  ChevronLeft,
  ChevronRight,
  Database,
  FileText,
  Gift,
  Home,
  Mail,
  Menu,
  Moon,
  MoreHorizontal,
  Navigation,
  Package,
  Search,
  Settings,
  ShoppingCart,
  Smartphone,
  Star,
  Store,
  Sun,
  Target,
  TrendingUp,
  Trophy,
  User,
  Users,
} from "lucide-react";
import React, { useState } from "react";

import { BestPractices } from "../../../components/BestPractices";
import { CodeBlock } from "../../../components/CodeBlock";
import { Button } from "../../../components/common/Button";
import { Card } from "../../../components/common/Card";
import { PageNavigation } from "../../../components/PageNavigation";
import { SectionHeader } from "../../../components/SectionHeader";

// Enhanced Dashboard Layout Components
interface DashboardLayoutProps {
  children: React.ReactNode;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  variant?: "desktop" | "tablet" | "mobile";
}

interface NavigationItem {
  id: string;
  title?: string;
  icon?: React.ReactNode;
  segment?: string;
  badge?: number;
  children?: NavigationItem[];
  kind?: "item" | "header" | "divider";
  pattern?: string;
  action?: React.ReactNode;
}

const loyaltyNavigationData: NavigationItem[] = [
  {
    id: "dashboard",
    title: "Dashboard",
    icon: <Home className="w-5 h-5" />,
    segment: "dashboard",
    kind: "item",
  },
  {
    id: "loyalty-programs",
    title: "Loyalty Programs",
    icon: <Star className="w-5 h-5" />,
    segment: "loyalty",
    badge: 3,
    kind: "item",
    children: [
      {
        id: "rewards-program",
        title: "Rewards Program",
        icon: <Gift className="w-4 h-4" />,
        segment: "rewards",
        kind: "item",
      },
      {
        id: "tier-management",
        title: "Tier Management",
        icon: <Trophy className="w-4 h-4" />,
        segment: "tiers",
        kind: "item",
      },
      {
        id: "point-system",
        title: "Point System",
        icon: <Target className="w-4 h-4" />,
        segment: "points",
        kind: "item",
      },
    ],
  },
  {
    id: "header-customers",
    title: "Customer Management",
    kind: "header",
  },
  {
    id: "customers",
    title: "Customers",
    icon: <Users className="w-5 h-5" />,
    segment: "customers",
    badge: 1247,
    kind: "item",
    pattern: "customers{/:customerId}*",
  },
  {
    id: "segments",
    title: "Customer Segments",
    icon: <Database className="w-5 h-5" />,
    segment: "segments",
    kind: "item",
  },
  {
    id: "divider-1",
    kind: "divider",
  },
  {
    id: "campaigns",
    title: "Campaigns",
    icon: <Mail className="w-5 h-5" />,
    segment: "campaigns",
    kind: "item",
    children: [
      {
        id: "email-campaigns",
        title: "Email Campaigns",
        icon: <Mail className="w-4 h-4" />,
        segment: "email",
        kind: "item",
      },
      {
        id: "push-notifications",
        title: "Push Notifications",
        icon: <Smartphone className="w-4 h-4" />,
        segment: "push",
        kind: "item",
      },
    ],
  },
  {
    id: "analytics",
    title: "Analytics",
    icon: <BarChart3 className="w-5 h-5" />,
    segment: "analytics",
    kind: "item",
    children: [
      {
        id: "performance",
        title: "Performance",
        icon: <TrendingUp className="w-4 h-4" />,
        segment: "performance",
        kind: "item",
      },
      {
        id: "engagement",
        title: "Engagement",
        icon: <Activity className="w-4 h-4" />,
        segment: "engagement",
        kind: "item",
      },
    ],
  },
  {
    id: "header-commerce",
    title: "Commerce",
    kind: "header",
  },
  {
    id: "orders",
    title: "Orders",
    icon: <ShoppingCart className="w-5 h-5" />,
    segment: "orders",
    badge: 28,
    kind: "item",
    pattern: "orders{/:orderId}*",
  },
  {
    id: "products",
    title: "Products",
    icon: <Package className="w-5 h-5" />,
    segment: "products",
    kind: "item",
  },
  {
    id: "stores",
    title: "Store Locations",
    icon: <Store className="w-5 h-5" />,
    segment: "stores",
    kind: "item",
  },
  {
    id: "divider-2",
    kind: "divider",
  },
  {
    id: "reports",
    title: "Reports",
    icon: <FileText className="w-5 h-5" />,
    segment: "reports",
    kind: "item",
  },
  {
    id: "settings",
    title: "Settings",
    icon: <Settings className="w-5 h-5" />,
    segment: "settings",
    kind: "item",
  },
];

const Logo: React.FC<{ collapsed: boolean; variant?: "light" | "dark" }> = ({
  collapsed,
  variant = "light",
}) => {
  const logoSrc = collapsed
    ? `/assets/logos/rcx-short-${variant === "dark" ? "white" : "color"}.svg`
    : `/assets/logos/rcx-full-${variant === "dark" ? "white" : "color"}.svg`;

  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <img
        src={logoSrc}
        alt="RCX Logo"
        className={`transition-all duration-300 ${collapsed ? "w-8 h-8" : "h-8 w-auto max-w-[120px]"
          }`}
      />
    </div>
  );
};

const NavigationItemComponent: React.FC<{
  item: NavigationItem;
  collapsed: boolean;
  active?: boolean;
  level?: number;
  onItemClick?: (item: NavigationItem) => void;
}> = ({ item, collapsed, active = false, level = 0, onItemClick }) => {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = item.children && item.children.length > 0;
  const isNested = level > 0;

  if (item.kind === "header") {
    if (collapsed) return null;
    return (
      <div className="px-4 py-2 mt-6 first:mt-0">
        <h3 className="text-xs font-semibold text-[--md-sys-color-on-surface-variant] uppercase tracking-wider">
          {item.title}
        </h3>
      </div>
    );
  }

  if (item.kind === "divider") {
    if (collapsed) return null;
    return (
      <div className="mx-4 my-2">
        <div className="h-px bg-[--md-sys-color-outline-variant]" />
      </div>
    );
  }

  const handleClick = () => {
    if (hasChildren) {
      setExpanded(!expanded);
    }
    onItemClick?.(item);
  };

  return (
    <div>
      <button
        onClick={handleClick}
        className={`
          w-full flex items-center gap-3 px-4 py-3 text-left transition-all duration-200
          hover:bg-[--md-sys-color-secondary-container] hover:text-[--md-sys-color-on-secondary-container]
          ${active
            ? "bg-[--md-sys-color-secondary-container] text-[--md-sys-color-on-secondary-container] font-medium"
            : "text-[--md-sys-color-on-surface]"
          }
          ${isNested ? "pl-12" : ""}
          ${collapsed && hasChildren ? "justify-center" : ""}
          group relative
        `}
      >
        <div className="flex-shrink-0">{item.icon}</div>

        {!collapsed && (
          <>
            <span className="flex-1 text-body-small font-medium">{item.title}</span>

            {item.badge && (
              <span className="px-2 py-1 text-label-small font-medium bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary] rounded-full min-w-[20px] text-center">
                {item.badge > 99 ? "99+" : item.badge}
              </span>
            )}

            {item.action && <div className="flex-shrink-0">{item.action}</div>}

            {hasChildren && (
              <ChevronRight
                className={`w-4 h-4 transition-transform duration-200 ${expanded ? "rotate-90" : ""
                  }`}
              />
            )}
          </>
        )}

        {collapsed && item.badge && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-[--md-sys-color-error] rounded-full" />
        )}
      </button>

      {hasChildren && expanded && !collapsed && (
        <div>
          {item.children?.map((child) => (
            <NavigationItemComponent
              key={child.id}
              item={child}
              collapsed={false}
              level={level + 1}
              onItemClick={onItemClick}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const DashboardSidebar: React.FC<{
  collapsed: boolean;
  onToggleCollapse: () => void;
  navigation: NavigationItem[];
  activeItem?: string;
  onItemClick?: (item: NavigationItem) => void;
}> = ({ collapsed, onToggleCollapse, navigation, activeItem, onItemClick }) => {
  return (
    <div
      className={`
      bg-[--md-sys-color-surface] border-r border-[--md-sys-color-outline-variant]
      transition-all duration-300 ease-in-out flex flex-col h-full
      ${collapsed ? "w-16" : "w-72"}
    `}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[--md-sys-color-outline-variant]">
        <Logo collapsed={collapsed} />
        <Button
          variant="text"
          size="medium"
          onClick={onToggleCollapse}
          className="ml-auto"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        {navigation.map((item) => (
          <NavigationItemComponent
            key={item.id}
            item={item}
            collapsed={collapsed}
            active={activeItem === item.id}
            onItemClick={onItemClick}
          />
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-[--md-sys-color-outline-variant] p-4">
        <div
          className={`
          flex items-center gap-3
          ${collapsed ? "justify-center" : ""}
        `}
        >
          <div className="w-8 h-8 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-[--md-sys-color-on-primary]" />
          </div>
          {!collapsed && (
            <div className="flex-1">
              <p className="text-body-small font-medium text-[--md-sys-color-on-surface]">
                Sarah Johnson
              </p>
              <p className="text-xs text-[--md-sys-color-on-surface-variant]">
                Loyalty Manager
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const DashboardHeader: React.FC<{
  collapsed: boolean;
  onToggleCollapse: () => void;
  onThemeToggle?: () => void;
  isDark?: boolean;
}> = ({ onToggleCollapse, onThemeToggle, isDark = false }) => {
  return (
    <header className="bg-[--md-sys-color-surface] border-b border-[--md-sys-color-outline-variant] px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="text"
            size="medium"
            onClick={onToggleCollapse}
            className="lg:hidden"
          >
            <Menu className="w-5 h-5" />
          </Button>
          <h1 className="text-title-large font-semibold text-[--md-sys-color-on-surface]">
            Loyalty Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="text" size="medium">
            <Search className="w-5 h-5" />
          </Button>
          <Button variant="text" size="medium">
            <Bell className="w-5 h-5" />
          </Button>
          <Button variant="text" size="medium" onClick={onThemeToggle}>
            {isDark ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </Button>
          <Button variant="text" size="medium">
            <MoreHorizontal className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </header>
  );
};

const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  collapsed = false,
  onToggleCollapse,
}) => {
  const [internalCollapsed, setInternalCollapsed] = useState(collapsed);
  const [activeItem, setActiveItem] = useState("dashboard");
  const [isDark, setIsDark] = useState(false);

  const handleToggleCollapse = () => {
    const newCollapsed = !internalCollapsed;
    setInternalCollapsed(newCollapsed);
    onToggleCollapse?.();
  };

  const handleItemClick = (item: NavigationItem) => {
    setActiveItem(item.id);
  };

  const handleThemeToggle = () => {
    setIsDark(!isDark);
  };

  return (
    <div
      className={`flex h-screen bg-[--md-sys-color-background] ${isDark ? "dark" : ""
        }`}
    >
      {/* Sidebar */}
      <DashboardSidebar
        collapsed={internalCollapsed}
        onToggleCollapse={handleToggleCollapse}
        navigation={loyaltyNavigationData}
        activeItem={activeItem}
        onItemClick={handleItemClick}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader
          collapsed={internalCollapsed}
          onToggleCollapse={handleToggleCollapse}
          onThemeToggle={handleThemeToggle}
          isDark={isDark}
        />

        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
};

// Demo Content Component
const DemoContent: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            title: "Total Members",
            value: "125,430",
            change: "+12%",
            icon: <Users className="w-6 h-6" />,
          },
          {
            title: "Active Campaigns",
            value: "24",
            change: "+3",
            icon: <Mail className="w-6 h-6" />,
          },
          {
            title: "Points Redeemed",
            value: "2.4M",
            change: "+18%",
            icon: <Star className="w-6 h-6" />,
          },
          {
            title: "Revenue Impact",
            value: "$1.2M",
            change: "+25%",
            icon: <TrendingUp className="w-6 h-6" />,
          },
        ].map((metric, index) => (
          <Card key={index} className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                  {metric.title}
                </p>
                <p className="text-2xl font-bold text-[--md-sys-color-on-surface] mt-2">
                  {metric.value}
                </p>
                <p className="text-body-small text-[--md-sys-color-primary] mt-1">
                  {metric.change}
                </p>
              </div>
              <div className="p-3 bg-[--md-sys-color-primary-container] rounded">
                <div className="text-[--md-sys-color-primary]">
                  {metric.icon}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-6">
        <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-4">
          Recent Activity
        </h3>
        <div className="space-y-4">
          {[
            'New loyalty tier "Platinum Elite" created',
            'Campaign "Summer Rewards" launched to 50K members',
            "Point system updated with bonus multipliers",
            'Customer segment "High Spenders" analyzed',
          ].map((activity, index) => (
            <div key={index} className="flex items-start gap-3">
              <div className="w-2 h-2 bg-[--md-sys-color-primary] rounded-full mt-2" />
              <p className="text-body-small text-[--md-sys-color-on-surface]">
                {activity}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

// Mobile Navigation Demo
const MobileNavDemo: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-[--md-sys-color-surface] rounded border border-[--md-sys-color-outline-variant] overflow-hidden">
      <div className="bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary] p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/assets/logos/rcx-short-white.svg"
            alt="RCX"
            className="w-6 h-6"
          />
          <span className="font-semibold">RCX Loyalty</span>
        </div>
        <Button
          variant="text"
          size="medium"
          onClick={() => setIsOpen(!isOpen)}
          className="text-[--md-sys-color-on-primary]"
        >
          <Menu className="w-5 h-5" />
        </Button>
      </div>

      {isOpen && (
        <div className="bg-[--md-sys-color-surface] border-t border-[--md-sys-color-outline-variant]">
          {loyaltyNavigationData.slice(0, 8).map((item) =>
            item.kind === "item" ? (
              <button
                key={item.id}
                className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[--md-sys-color-secondary-container] transition-colors"
              >
                {item.icon}
                <span className="text-body-small font-medium text-[--md-sys-color-on-surface]">
                  {item.title}
                </span>
                {item.badge && (
                  <span className="ml-auto px-2 py-1 text-label-small bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary] rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            ) : null
          )}
        </div>
      )}
    </div>
  );
};

const NavigationPage: React.FC = () => {
  const [selectedDemo, setSelectedDemo] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const navigationBestPractices = [
    {
      title: "Consistent Visual Hierarchy",
      description:
        "Use consistent spacing, typography, and color schemes throughout navigation elements to create a cohesive experience.",
    },
    {
      title: "Clear Active States",
      description:
        "Provide clear visual feedback for the current page/section with distinct active states and proper contrast ratios.",
    },
    {
      title: "Responsive Design",
      description:
        "Adapt navigation patterns for different screen sizes - collapsible sidebar for desktop, bottom navigation for mobile.",
    },
    {
      title: "Keyboard Navigation",
      description:
        "Ensure all navigation elements are accessible via keyboard with proper focus indicators and tab order.",
    },
    {
      title: "Logical Information Architecture",
      description:
        "Group related items together and use clear, descriptive labels that match user mental models.",
    },
    {
      title: "Progressive Disclosure",
      description:
        "Use nested navigation and expandable sections to prevent overwhelming users with too many options at once.",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-12">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-[--md-sys-color-secondary-container]">
            <Navigation className="w-8 h-8 text-[--md-sys-color-secondary]" />
          </div>
          <div>
            <h1 className="text-display-medium font-medium text-[--md-sys-color-on-surface]">
              Advanced Navigation Patterns
            </h1>
            <p className="text-lg text-[--md-sys-color-on-surface-variant] mt-2">
              Modern dashboard navigation inspired by Material Design 3 with RCX
              branding and loyalty solutions focus.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col 3xl:flex-row gap-8">
        <div className="flex-1 min-w-0">
          {/* Dashboard Layout */}
          <section id="dashboard-layout" className="mb-12">
            <SectionHeader title="Dashboard Layout" />

            <Card className="p-6 mb-6">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface]">
                    Interactive Dashboard Demo
                  </h3>
                  <div className="flex gap-2">
                    <Button
                      variant={
                        selectedDemo === "desktop" ? "tonal" : "outlined"
                      }
                      size="medium"
                      onClick={() => setSelectedDemo("desktop")}
                    >
                      Desktop
                    </Button>
                    <Button
                      variant={selectedDemo === "mobile" ? "tonal" : "outlined"}
                      size="medium"
                      onClick={() => setSelectedDemo("mobile")}
                    >
                      Mobile
                    </Button>
                  </div>
                </div>

                <div className="bg-[--md-sys-color-surface-container] rounded p-4 min-h-[600px]">
                  {selectedDemo === "desktop" ? (
                    <DashboardLayout>
                      <DemoContent />
                    </DashboardLayout>
                  ) : (
                    <div className="max-w-sm mx-auto">
                      <MobileNavDemo />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-semibold text-[--md-sys-color-on-surface]">
                      Key Features
                    </h4>
                    <ul className="space-y-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                      <li className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-[--md-sys-color-primary] rounded-full mt-2" />
                        Collapsible sidebar with smooth animations
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-[--md-sys-color-primary] rounded-full mt-2" />
                        RCX logo adaptation for collapsed/expanded states
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-[--md-sys-color-primary] rounded-full mt-2" />
                        Nested navigation with proper hierarchy
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-[--md-sys-color-primary] rounded-full mt-2" />
                        Badge notifications and action items
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-[--md-sys-color-primary] rounded-full mt-2" />
                        Material Design 3 color system integration
                      </li>
                    </ul>
                  </div>
                  <div className="space-y-4">
                    <h4 className="font-semibold text-[--md-sys-color-on-surface]">
                      Loyalty Solutions Data
                    </h4>
                    <ul className="space-y-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                      <li className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-[--md-sys-color-secondary] rounded-full mt-2" />
                        Loyalty program management sections
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-[--md-sys-color-secondary] rounded-full mt-2" />
                        Customer segmentation tools
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-[--md-sys-color-secondary] rounded-full mt-2" />
                        Campaign management interface
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-[--md-sys-color-secondary] rounded-full mt-2" />
                        Analytics and reporting modules
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-[--md-sys-color-secondary] rounded-full mt-2" />
                        Commerce integration sections
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </Card>

            <CodeBlock
              language="tsx"
              code={`// Advanced Dashboard Layout with RCX Branding
import React, { useState } from 'react';
import { Home, Users, Star, Trophy, BarChart3 } from 'lucide-react';

const loyaltyNavigationData = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    icon: <Home className="w-5 h-5" />,
    segment: 'dashboard'
  },
  {
    id: 'loyalty-programs',
    title: 'Loyalty Programs',
    icon: <Star className="w-5 h-5" />,
    segment: 'loyalty',
    badge: 3,
    children: [
      {
        id: 'rewards-program',
        title: 'Rewards Program',
        icon: <Gift className="w-4 h-4" />,
        segment: 'rewards'
      },
      {
        id: 'tier-management',
        title: 'Tier Management',
        icon: <Trophy className="w-4 h-4" />,
        segment: 'tiers'
      }
    ]
  },
  {
    id: 'customers',
    title: 'Customers',
    icon: <Users className="w-5 h-5" />,
    segment: 'customers',
    badge: 1247,
    pattern: 'customers{/:customerId}*'
  }
];

const DashboardLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [activeItem, setActiveItem] = useState('dashboard');

      <DashboardSidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        navigation={loyaltyNavigationData}
        activeItem={activeItem}
        onItemClick={(item) => setActiveItem(item.id)}
      />
      <div className="flex-1 flex flex-col">
        <DashboardHeader
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed(!collapsed)}
        />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
};`}
            />
          </section>

          {/* Mobile Navigation */}
          <section id="mobile-navigation" className="mb-12">
            <SectionHeader title="Mobile Navigation" />

            <Card className="p-6 mb-6">
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-[--md-sys-color-on-surface]">
                  Mobile Navigation Demo
                </h3>
                <div className="flex justify-center">
                  <div className="w-full max-w-sm">
                    <MobileNavDemo />
                  </div>
                </div>
                <p className="text-body-small text-[--md-sys-color-on-surface-variant] text-center">
                  Mobile navigation with collapsible menu for loyalty solutions.
                  Optimized for touch interaction and smaller screens.
                </p>
              </div>
            </Card>

            <CodeBlock
              language="tsx"
              code={`// Mobile Navigation with RCX Branding
const MobileNavDemo = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-[--md-sys-color-surface] rounded border overflow-hidden">
      <div className="bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary] p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/assets/logos/rcx-short-white.svg" alt="RCX" className="w-6 h-6" />
            <span className="font-semibold">RCX Loyalty</span>
          </div>
          <Button onClick={() => setIsOpen(!isOpen)}>
            <Menu className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {isOpen && (
        <div className="bg-[--md-sys-color-surface]">
          {loyaltyNavigationData.map((item) => (
            item.kind === 'item' && (
              <button
                key={item.id}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[--md-sys-color-secondary-container]"
              >
                {item.icon}
                <span>{item.title}</span>
                {item.badge && <span className="badge">{item.badge}</span>}
              </button>
            )
          ))}
        </div>
      )}
    </div>
  );
};`}
            />
          </section>

          {/* Navigation Patterns */}
          <section id="navigation-patterns" className="mb-12">
            <SectionHeader title="Navigation Patterns" />

            <Card className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface]">
                    Navigation Structure
                  </h3>
                  <div className="bg-[--md-sys-color-surface-container] rounded p-4">
                    <div className="space-y-2 text-sm">
                      <div className="text-body-large font-medium text-[--md-sys-color-primary]">
                        • Dashboard
                      </div>
                      <div className="text-body-large font-medium text-[--md-sys-color-primary]">
                        • Loyalty Programs
                      </div>
                      <div className="ml-4 text-[--md-sys-color-on-surface-variant]">
                        ├─ Rewards Program
                      </div>
                      <div className="ml-4 text-[--md-sys-color-on-surface-variant]">
                        ├─ Tier Management
                      </div>
                      <div className="ml-4 text-[--md-sys-color-on-surface-variant]">
                        └─ Point System
                      </div>
                      <div className="text-body-large font-medium text-[--md-sys-color-on-surface-variant] text-label-small uppercase tracking-wide mt-3">
                        Customer Management
                      </div>
                      <div className="text-body-large font-medium text-[--md-sys-color-primary]">
                        • Customers
                      </div>
                      <div className="text-body-large font-medium text-[--md-sys-color-primary]">
                        • Customer Segments
                      </div>
                      <div className="border-t border-[--md-sys-color-outline-variant] pt-2 mt-2" />
                      <div className="text-body-large font-medium text-[--md-sys-color-primary]">
                        • Campaigns
                      </div>
                      <div className="text-body-large font-medium text-[--md-sys-color-primary]">
                        • Analytics
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface]">
                    Design Principles
                  </h3>
                  <div className="space-y-3">
                    {[
                      {
                        title: "Material Design 3",
                        desc: "Following M3 color system and component guidelines",
                      },
                      {
                        title: "RCX Branding",
                        desc: "Consistent logo usage and brand color integration",
                      },
                      {
                        title: "Responsive Layout",
                        desc: "Adaptive design for desktop, tablet, and mobile",
                      },
                      {
                        title: "Accessibility",
                        desc: "Keyboard navigation and screen reader support",
                      },
                    ].map((principle, index) => (
                      <div
                        key={index}
                        className="p-3 bg-[--md-sys-color-surface-container] rounded"
                      >
                        <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface] text-sm">
                          {principle.title}
                        </h4>
                        <p className="text-xs text-[--md-sys-color-on-surface-variant] mt-1">
                          {principle.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </section>

          {/* Best Practices */}
          <section id="best-practices">
            <SectionHeader title="Best Practices" variant="h2" />
            <BestPractices
              doItems={navigationBestPractices.map((practice) => ({
                text: practice.title + ": " + practice.description,
              }))}
              dontItems={[
                {
                  text: "Don't overcrowd navigation with too many top-level items",
                },
                {
                  text: "Avoid unclear or ambiguous navigation labels that don't match user expectations",
                },
                {
                  text: "Don't hide critical navigation paths without clear visual indicators",
                },
                {
                  text: "Avoid inconsistent navigation patterns across different sections",
                },
                {
                  text: "Don't use navigation items that lead to empty or non-functional pages",
                },
                {
                  text: "Avoid poor contrast ratios that make navigation difficult to read",
                },
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Menus",
              path: "/components/menus",
            }}
            nextPage={{
              title: "Pagination",
              path: "/components/pagination",
            }}
          />
        </div>
        <div className="w-64 shrink-0 hidden 3xl:block" />
      </div>
    </div>
  );
};

export default NavigationPage;
