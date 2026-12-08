import {
  AppWindow,
  BadgeCheck,
  BarChart,
  Bell,
  BookOpen,
  Bot,
  Box,
  Calendar,
  Check,
  Circle,
  Code,
  Container,
  FileText,
  FormInput,
  Gauge,
  GitBranch,
  Home,
  Image,
  Layers,
  Layers3,
  Layout,
  Lightbulb,
  List,
  Loader,
  Maximize2,
  Menu,
  MessageSquare,
  Monitor,
  Moon,
  Palette,
  PanelLeft,
  Route,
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
  X,
  Eye,
  Zap,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useRouteChangeLoading } from "../../hooks/useRouteChangeLoading";
import { useTheme } from "../../theme";
import { NavigationItem, AppNav } from "@lm-org/rds";
import CommandPalette from "../CommandPalette";

import { Logo } from "./Logo";

import "./nav-highlight.css";

const DocLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  // Enable route change loading animation
  useRouteChangeLoading();

  // Get platform-specific keyboard shortcut
  const getKeyboardShortcut = () => {
    if (navigator.platform.includes("Mac")) {
      return "⌘K";
    } else if (navigator.platform.includes("Win")) {
      return "Ctrl+K";
    } else {
      return "Ctrl+K"; // Default to Ctrl+K for Linux and other platforms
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

  const navigationItems: NavigationItem[] = [
    {
      id: "getting-started",
      label: "Getting Started",
      path: "/docs/getting-started",
      icon: Home,
      children: [
        {
          id: "getting-started-introduction",
          label: "Introduction",
          path: "/docs/getting-started/introduction",
          icon: BookOpen,
        },
        {
          id: "getting-started-installation",
          label: "Installation",
          path: "/docs/getting-started/installation",
          icon: FileText,
        },
        {
          id: "getting-started-quick-start",
          label: "Quick Start",
          path: "/docs/getting-started/quick-start",
          icon: Zap,
        },
      ],
    },
    {
      id: "styles",
      label: "Styles",
      icon: Palette,
      children: [
        {
          id: "styles-color-system",
          label: "Color System",
          path: "/docs/styles/color-system",
          icon: Circle,
          children: [
            {
              id: "styles-color-roles",
              label: "Color Roles",
              path: "/docs/styles/color-roles",
              icon: Circle,
            },
            {
              id: "styles-color-schemes",
              label: "Color Schemes",
              path: "/docs/styles/color-schemes",
              icon: Circle,
            },
          ],
        },
        {
          id: "styles-logo-usage",
          label: "Logo Usage",
          path: "/docs/styles/logo-usage",
          icon: Maximize2,
        },
        { id: "styles-typography", label: "Typography", path: "/docs/styles/typography", icon: Type },
        { id: "styles-icons", label: "Icons", path: "/docs/styles/icons", icon: Image },
        { id: "styles-layout", label: "Layout", path: "/docs/styles/layout", icon: Layout },
      ],
    },
    {
      id: "components",
      label: "Components",
      icon: Box,
      children: [
        {
          id: "components-app-wrapper",
          label: "AppWrapper",
          path: "/docs/components/app-wrapper",
          icon: Layout,
        },
        {
          id: "components-app-switcher",
          label: "AppSwitcher",
          path: "/docs/components/app-switcher",
          icon: AppWindow,
        },
        {
          id: "components-avatars",
          label: "Avatars",
          path: "/docs/components/avatars",
          icon: UserCircle,
        },
        { id: "components-badges", label: "Badges", path: "/docs/components/badges", icon: BadgeCheck },
        {
          id: "components-breadcrumbs",
          label: "Breadcrumbs",
          path: "/docs/components/breadcrumbs",
          icon: Route,
        },
        { id: "components-buttons", label: "Buttons", path: "/docs/components/buttons", icon: Zap },
        {
          id: "components-button-groups",
          label: "Button Groups",
          path: "/docs/components/button-groups",
          icon: Layers3,
        },
        { id: "components-cards", label: "Cards", path: "/docs/components/cards", icon: PanelLeft },
        { id: "components-chips", label: "Chips", path: "/docs/components/chips", icon: BadgeCheck },
        {
          id: "components-containers",
          label: "Containers",
          path: "/docs/components/containers",
          icon: Container,
        },
        {
          id: "components-data-tables",
          label: "Data Tables",
          path: "/docs/components/data-tables",
          icon: Table,
        },
        {
          id: "components-dialog",
          label: "Dialog",
          path: "/docs/components/dialog",
          icon: MessageSquare,
        },
        {
          id: "components-dividers",
          label: "Dividers",
          path: "/docs/components/dividers",
          icon: SeparatorHorizontal,
        },
        {
          id: "components-form-controls",
          label: "Form Controls",
          path: "/docs/components/form-controls",
          icon: FormInput,
          children: [
            {
              id: "form-controls-checkboxes",
              label: "Checkboxes",
              path: "/docs/components/form-controls/checkboxes",
              icon: Check,
            },
            {
              id: "form-controls-date-time-picker",
              label: "Date & Time Picker",
              path: "/docs/components/form-controls/date-time-picker",
              icon: Calendar,
            },
            {
              id: "form-controls-radio-buttons",
              label: "Radio Buttons",
              path: "/docs/components/form-controls/radio-buttons",
              icon: List,
            },
            {
              id: "form-controls-select-inputs",
              label: "Select Inputs",
              path: "/docs/components/form-controls/select-inputs",
              icon: Sliders,
            },
            {
              id: "form-controls-switches",
              label: "Switches",
              path: "/docs/components/form-controls/switches",
              icon: ToggleLeft,
            },
            {
              id: "form-controls-text-inputs",
              label: "Text Inputs",
              path: "/docs/components/form-controls/text-inputs",
              icon: FormInput,
            },
          ],
        },
        { id: "components-lists", label: "Lists", path: "/docs/components/lists", icon: List },
        { id: "components-menus", label: "Menus", path: "/docs/components/menus", icon: Menu },
        {
          id: "components-progress",
          label: "Progress",
          path: "/docs/components/progress-indicators",
          icon: Loader,
        },
        {
          id: "components-search",
          label: "Search",
          path: "/docs/components/search",
          icon: Search,
        },
        { id: "components-steppers", label: "Steppers", path: "/docs/components/steppers", icon: Layers3 },
        { id: "components-tabs", label: "Tabs", path: "/docs/components/tabs", icon: Tabs },
        { id: "components-toaster", label: "Toaster", icon: Bell, path: "/docs/components/toaster" },
        {
          id: "components-tree-view",
          label: "Tree View",
          path: "/docs/components/tree-view",
          icon: GitBranch,
        },
        {
          id: "components-preview",
          label: "Component Preview",
          path: "/docs/components/component-preview",
          icon: Eye,
        },
      ],
    },
    {
      id: "patterns",
      label: "Patterns",
      icon: Layers,
      children: [
        {
          id: "patterns-dashboard",
          label: "Dashboard",
          path: "/docs/examples/dashboard",
          icon: BarChart,
        },
        { id: "patterns-navigation", label: "Navigation", path: "/docs/patterns/navigation", icon: Menu },
        {
          id: "patterns-data-display",
          label: "Data Display",
          path: "/docs/patterns/data-display",
          icon: Table,
        },
        {
          id: "patterns-feedback",
          label: "Feedback",
          path: "/docs/patterns/feedback",
          icon: MessageSquare,
        },
        { id: "patterns-forms", label: "Forms", path: "/docs/patterns/forms", icon: FormInput },
        { id: "patterns-overlays", label: "Overlays", path: "/docs/patterns/overlays", icon: Layout },
        {
          id: "patterns-notifications",
          label: "Notifications",
          path: "/docs/patterns/notifications",
          icon: Bell,
        },
      ],
    },
    {
      id: "customization",
      label: "Customization",
      icon: Settings,
      children: [
        {
          id: "customization-theming",
          label: "Theming",
          path: "/docs/customization/theming",
          icon: Palette,
        },
        {
          id: "customization-variables",
          label: "Variables",
          path: "/docs/customization/variables",
          icon: Code,
        },
        {
          id: "customization-dynamic-color",
          label: "Dynamic Color",
          path: "/docs/customization/dynamic-color",
          icon: Palette,
        },
      ],
    },
    {
      id: "development",
      label: "Development",
      icon: Code,
      children: [
        {
          id: "development-best-practices",
          label: "Best Practices",
          path: "/docs/development/best-practices",
          icon: Lightbulb,
        },
        {
          id: "development-accessibility",
          label: "Accessibility",
          path: "/docs/development/accessibility",
          icon: ShieldCheck,
        },
        {
          id: "development-performance",
          label: "Performance",
          path: "/docs/development/performance",
          icon: Gauge,
        },
      ],
    },
    {
      id: "changelog",
      label: "Changelog",
      path: "/docs/changelog",
      icon: BookOpen,
    },
    {
      id: "code-generator",
      label: "Code Generator",
      path: "/docs/code-generator",
      icon: Bot,
    },
  ];

  // Close mobile menu when navigating
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Handle navigation item click
  const handleNavItemClick = (navItem: NavigationItem) => {
    if (navItem.children && navItem.children.length > 0) {
      const firstChild = navItem.children[0];
      if (firstChild.path) {
        navigate(firstChild.path);
      }
      return;
    }
    if (navItem.path) {
      navigate(navItem.path);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-[--md-sys-color-background]">
      {/* Mobile Header with Hamburger */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 border-b border-[--md-sys-color-outline-variant]">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-lg hover:bg-[--md-sys-color-surface-container-high] transition-colors"
          >
            <Menu className="w-6 h-6 text-[--md-sys-color-on-surface]" />
          </button>
          <Logo isExpanded={true} />
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowCommandPalette(true)}
            className="p-2 rounded-lg hover:bg-[--md-sys-color-surface-container-high] transition-colors"
          >
            <Search className="w-5 h-5 text-[--md-sys-color-on-surface]" />
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          {/* Mobile Menu Drawer */}
          <div className="absolute left-0 top-0 h-full w-full bg-[--md-sys-color-surface] flex flex-col">
            <div className="flex-1 overflow-y-auto">
              {/* Mobile Menu Header */}
              <div className="flex items-center justify-between mb-6 px-4 pt-4">
                <Logo isExpanded={true} />
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 rounded hover:bg-[--md-sys-color-surface-container-high] transition-colors"
                >
                  <X className="w-6 h-6 text-[--md-sys-color-on-surface]" />
                </button>
              </div>

              {/* Mobile Search Bar */}
              <div className="relative mb-6 px-4" onClick={() => {
                setShowCommandPalette(true);
                setIsMobileMenuOpen(false);
              }}>
                <div className="absolute transform -translate-y-1/2 left-7 top-1/2">
                  <Search className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                </div>
                <input
                  type="text"
                  placeholder="Search"
                  className="w-full pl-10 pr-4 py-3 rounded border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] placeholder-[--md-sys-color-on-surface-variant] focus:outline-none focus:ring-2 focus:ring-[--md-sys-color-primary] focus:border-transparent transition-colors"

                />
                <div className="absolute transform -translate-y-1/2 right-7 top-1/2">
                  <kbd className="px-2 py-1 text-xs rounded-md bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface-variant] border border-[--md-sys-color-outline-variant]">
                    {getKeyboardShortcut()}
                  </kbd>
                </div>
              </div>

              {/* Mobile Navigation Items */}
              <div className="w-full">
                <AppNav
                  variant="expanded"
                  items={navigationItems}
                  onItemClick={handleNavItemClick}
                  minHeight="auto"
                  hideSearch={true}
                />
              </div>
            </div>

            {/* Mobile Theme Selector - fixed to bottom */}
            <div className="p-4 border-t border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container]">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[--md-sys-color-on-surface]">
                  Theme
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setTheme("light")}
                    className={`p-2 rounded ${theme === "light"
                      ? "bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container]"
                      : "text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-high]"
                      }`}
                  >
                    <Sun className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setTheme("dark")}
                    className={`p-2 rounded ${theme === "dark"
                      ? "bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container]"
                      : "text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-high]"
                      }`}
                  >
                    <Moon className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setTheme("system")}
                    className={`p-2 rounded ${theme === "system"
                      ? "bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container]"
                      : "text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-high]"
                      }`}
                  >
                    <Monitor className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Sidebar - Always visible on md+ screens */}
      <aside className="hidden md:block fixed top-0 left-0 max-w-[230px] h-screen border-r border-[--md-sys-color-outline-variant] flex flex-col flex-shrink-0 z-20">
        <div className="flex-1 overflow-y-auto">
          <div>
            {/* Centered Logo */}
            <div className="flex justify-center mb-6 px-4 pt-8">
              <Logo isExpanded={true} />
            </div>

            {/* Enhanced Search Bar */}
            <div className="relative mt-4 mb-6 px-4" onClick={() => setShowCommandPalette(true)}>
              <div className="absolute transform -translate-y-1/2 left-7 top-1/2">
                <Search className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
              </div>
              <input
                type="text"
                placeholder="Search"
                className="w-full pl-10 pr-4 py-3 rounded border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] placeholder-[--md-sys-color-on-surface-variant] focus:outline-none focus:ring-2 focus:ring-[--md-sys-color-primary] focus:border-transparent transition-colors"

              />
              <div className="absolute transform -translate-y-1/2 right-7 top-1/2">
                <kbd className="px-2 py-1 text-xs rounded-md bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface-variant] border border-[--md-sys-color-outline-variant]">
                  {getKeyboardShortcut()}
                </kbd>
              </div>
            </div>

            {/* Navigation Items */}
            <div className="h-[calc(100vh-229px)]">
              <AppNav
                variant="expanded"
                items={navigationItems}
                onItemClick={handleNavItemClick}
                minHeight="100%"
                hideSearch={true}
                width={231}
              />
            </div>
          </div>
        </div>

        {/* Theme selector - absolutely fixed to bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface] z-10">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[--md-sys-color-on-surface]">
              Theme
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setTheme("light")}
                className={`p-2 rounded ${theme === "light"
                  ? "bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container]"
                  : "text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-high]"
                  }`}
              >
                <Sun className="w-5 h-5" />
              </button>
              <button
                onClick={() => setTheme("dark")}
                className={`p-2 rounded ${theme === "dark"
                  ? "bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container]"
                  : "text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-high]"
                  }`}
              >
                <Moon className="w-5 h-5" />
              </button>
              <button
                onClick={() => setTheme("system")}
                className={`p-2 rounded ${theme === "system"
                  ? "bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container]"
                  : "text-[--md-sys-color-on-surface-variant] hover:bg-[--md-sys-color-surface-container-high]"
                  }`}
              >
                <Monitor className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Command Palette */}
      {showCommandPalette && (
        <CommandPalette onClose={() => setShowCommandPalette(false)} />
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto md:ml-56 lg:ml-64">
        {children}
      </main>
    </div>
  );
};

export default DocLayout;
