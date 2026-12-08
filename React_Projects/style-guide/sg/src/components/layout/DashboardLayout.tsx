import {
  BarChart,
  Bell,
  BookOpen,
  Box,
  Calendar,
  Check,
  ChevronRight,
  Circle,
  Code,
  Container,
  FormInput,
  Gauge,
  Hash,
  Home,
  Layers,
  Layers3,
  Layout,
  List,
  Loader,
  Menu,
  MessageSquare,
  Monitor,
  Moon,
  Palette,
  Search,
  SeparatorHorizontal,
  Settings,
  ShieldCheck,
  Sliders,
  Sun,
  Table,
  Table as Tabs,
  ToggleLeft,
  Type,
  UserCircle,
  Zap,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useTheme } from "../../theme";
import CommandPalette from "../CommandPalette";

import { Logo } from "./Logo";

interface DocItem {
  title: string;
  path: string;
  icon?: React.ComponentType<{ className?: string }>;
  children?: DocItem[];
}

const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  // Get platform-specific keyboard shortcut
  const getKeyboardShortcut = () => {
    if (navigator.platform.includes("Mac")) {
      return "⌘K";
    } else if (navigator.platform.includes("Win")) {
      return "Ctrl+K";
    } else {
      return "Ctrl+K";
    }
  };

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setShowCommandPalette(true);
      }
      if (e.key === "Escape") {
        setShowCommandPalette(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const docItems: DocItem[] = [
    {
      title: "Getting Started",
      path: "/docs",
      icon: Home,
      children: [
        {
          title: "Introduction",
          path: "/docs/getting-started/introduction",
          icon: BookOpen,
        },
        {
          title: "Installation",
          path: "/docs/getting-started/installation",
          icon: Code,
        },
        {
          title: "Quick Start",
          path: "/docs/getting-started/quick-start",
          icon: Zap,
        },
      ],
    },
    {
      title: "Foundations",
      path: "/docs/foundations",
      icon: Layers,
      children: [
        {
          title: "Color System",
          path: "/docs/foundations/color-system",
          icon: Palette,
        },
        {
          title: "Typography",
          path: "/docs/foundations/typography",
          icon: Type,
        },
        { title: "Spacing", path: "/docs/foundations/spacing", icon: Layout },
        { title: "Icons", path: "/docs/styles/icons", icon: Circle },
        { title: "Layout", path: "/docs/foundations/layout", icon: Box },
      ],
    },
    {
      title: "Components",
      path: "/docs/components",
      icon: Layers3,
      children: [
        { title: "Buttons", path: "/docs/components/buttons", icon: Circle },
        { title: "Cards", path: "/docs/components/cards", icon: Box },
        {
          title: "Data Tables",
          path: "/docs/components/data-tables",
          icon: Table,
        },
        {
          title: "Progress Indicators",
          path: "/docs/components/progress-indicators",
          icon: Loader,
        },

        {
          title: "Form Controls",
          path: "/docs/components/form-controls",
          icon: FormInput,
          children: [
            {
              title: "Checkboxes",
              path: "/docs/components/form-controls/checkboxes",
              icon: Check,
            },
            {
              title: "Date & Time Picker",
              path: "/docs/components/form-controls/date-time-picker",
              icon: Calendar,
            },
            {
              title: "Radio Buttons",
              path: "/docs/components/form-controls/radio-buttons",
              icon: List,
            },
            {
              title: "Select Inputs",
              path: "/docs/components/form-controls/select-inputs",
              icon: Sliders,
            },
            {
              title: "Switches",
              path: "/docs/components/form-controls/switches",
              icon: ToggleLeft,
            },
            {
              title: "Text Inputs",
              path: "/docs/components/form-controls/text-inputs",
              icon: FormInput,
            },
          ],
        },
        { title: "Lists", path: "/docs/components/lists", icon: List },
        { title: "Menus", path: "/docs/components/menus", icon: Menu },
        { title: "Tabs", path: "/docs/components/tabs", icon: Tabs },
        { title: "Steppers", path: "/docs/components/steppers", icon: Circle },
        {
          title: "Breadcrumbs",
          path: "/docs/components/breadcrumbs",
          icon: ChevronRight,
        },
        {
          title: "Containers",
          path: "/docs/components/containers",
          icon: Container,
        },
        {
          title: "Dividers",
          path: "/docs/components/dividers",
          icon: SeparatorHorizontal,
        },
      ],
    },
    {
      title: "Examples",
      path: "/docs/examples",
      icon: BarChart,
      children: [
        {
          title: "Dashboard",
          path: "/docs/examples/dashboard",
          icon: BarChart,
        },
      ],
    },
    {
      title: "Patterns",
      path: "/docs/patterns",
      icon: Hash,
      children: [
        { title: "Navigation", path: "/docs/patterns/navigation", icon: Menu },
        {
          title: "Data Display",
          path: "/docs/patterns/data-display",
          icon: Table,
        },
        {
          title: "Feedback",
          path: "/docs/patterns/feedback",
          icon: MessageSquare,
        },
        { title: "Forms", path: "/docs/patterns/forms", icon: FormInput },
        { title: "Overlays", path: "/docs/patterns/overlays", icon: Layout },
        {
          title: "Notifications",
          path: "/docs/patterns/notifications",
          icon: Bell,
        },
      ],
    },
    {
      title: "Customization",
      path: "/docs/customization",
      icon: Settings,
      children: [
        {
          title: "Theming",
          path: "/docs/customization/theming",
          icon: Palette,
        },
        {
          title: "CSS Variables",
          path: "/docs/customization/variables",
          icon: Code,
        },
        {
          title: "Dynamic Color",
          path: "/docs/customization/dynamic-color",
          icon: Circle,
        },
      ],
    },
    {
      title: "Development",
      path: "/docs/development",
      icon: Code,
      children: [
        {
          title: "Best Practices",
          path: "/docs/development/best-practices",
          icon: ShieldCheck,
        },
        {
          title: "Accessibility",
          path: "/docs/development/accessibility",
          icon: UserCircle,
        },
        {
          title: "Performance",
          path: "/docs/development/performance",
          icon: Gauge,
        },
      ],
    },
  ];

  const toggleExpanded = (itemTitle: string) => {
    setExpandedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(itemTitle)) {
        newSet.delete(itemTitle);
      } else {
        newSet.add(itemTitle);
      }
      return newSet;
    });
  };

  const isActiveItem = (path: string) => {
    return location.pathname === path;
  };

  const isParentActive = (item: DocItem): boolean => {
    if (isActiveItem(item.path)) return true;
    if (item.children) {
      return item.children.some((child) => isParentActive(child));
    }
    return false;
  };

  const renderDocItem = (item: DocItem, level = 0) => {
    const isExpanded = expandedItems.has(item.title);
    const isActive = isActiveItem(item.path);
    const hasActiveChild = isParentActive(item);
    const Icon = item.icon;

    return (
      <div key={item.title}>
        <div
          className={`flex items-center gap-3 px-3 py-2 mx-2 rounded cursor-pointer transition-colors ${
            isActive
              ? "bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container]"
              : hasActiveChild
              ? "bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface]"
              : "text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container] hover:text-[--md-sys-color-on-surface]"
          }`}
          style={{ paddingLeft: `${12 + level * 16}px` }}
          onClick={() => {
            if (item.children) {
              toggleExpanded(item.title);
            } else {
              navigate(item.path);
            }
          }}
        >
          {Icon && <Icon className="flex-shrink-0 w-4 h-4" />}
          <span className="flex-1 text-sm font-medium">{item.title}</span>
          {item.children && (
            <ChevronRight
              className={`w-4 h-4 transition-transform ${
                isExpanded ? "rotate-90" : ""
              }`}
            />
          )}
        </div>
        {item.children && isExpanded && (
          <div className="mt-1">
            {item.children.map((child) => renderDocItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  const cycleTheme = () => {
    const themes = ["light", "dark", "system"] as const;
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  const getThemeIcon = () => {
    switch (theme) {
      case "light":
        return <Sun className="w-4 h-4" />;
      case "dark":
        return <Moon className="w-4 h-4" />;
      case "system":
        return <Monitor className="w-4 h-4" />;
      default:
        return <Sun className="w-4 h-4" />;
    }
  };

  // Auto-expand active sections
  useEffect(() => {
    docItems.forEach((item) => {
      if (isParentActive(item) && item.children) {
        setExpandedItems((prev) => new Set([...Array.from(prev), item.title]));
      }
    });
  }, [location.pathname]);

  return (
    <div className="flex h-screen bg-[--md-sys-color-surface]">
      {/* Sidebar */}
      <div className="w-80 bg-[--md-sys-color-surface-container-low] border-r border-[--md-sys-color-outline-variant] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-[--md-sys-color-outline-variant]">
          <Link to="/" className="flex items-center gap-3">
            <Logo isExpanded={true} />
            <div>
              <h1 className="text-lg font-bold text-[--md-sys-color-on-surface]">
                ReactorCX
              </h1>
              <p className="text-xs text-[--md-sys-color-on-surface-variant]">
                Design System
              </p>
            </div>
          </Link>
        </div>

        {/* Search */}
        <div className="p-4">
          <button
            onClick={() => setShowCommandPalette(true)}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[--md-sys-color-on-surface-variant] bg-[--md-sys-color-surface-container] hover:bg-[--md-sys-color-surface-container-high] rounded transition-colors"
          >
            <Search className="w-4 h-4" />
            <span className="flex-1 text-left">Search documentation...</span>
            <kbd className="text-xs px-2 py-1 bg-[--md-sys-color-surface-container-highest] rounded">
              {getKeyboardShortcut()}
            </kbd>
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 px-2 pb-4 overflow-y-auto">
          {docItems.map((item) => renderDocItem(item))}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[--md-sys-color-outline-variant]">
          <div className="flex items-center justify-between">
            <button
              onClick={cycleTheme}
              className="flex items-center gap-2 px-3 py-2 text-sm text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container] rounded transition-colors"
              title={`Switch to ${
                theme === "light"
                  ? "dark"
                  : theme === "dark"
                  ? "system"
                  : "light"
              } theme`}
            >
              {getThemeIcon()}
              <span className="capitalize">{theme}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content - Full Width without right sidebar */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Main Content Area - Full Width */}
        <main className="flex-1 overflow-y-auto bg-[--md-sys-color-surface]">
          <div className="w-full h-full">{children}</div>
        </main>
      </div>

      {/* Command Palette */}
      {showCommandPalette && (
        <CommandPalette onClose={() => setShowCommandPalette(false)} />
      )}
    </div>
  );
};

export default DashboardLayout;
