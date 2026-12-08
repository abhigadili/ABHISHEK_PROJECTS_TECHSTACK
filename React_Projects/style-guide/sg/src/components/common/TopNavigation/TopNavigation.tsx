import React, { useMemo } from "react";

import { type NavigationItem } from "../AppSwitcher/types";

// Safe hook to get location without requiring Router context
const useSafeLocation = () => {
  try {
    // Dynamic import to avoid bundling react-router-dom if not available
    const { useLocation } = require("react-router-dom");
    return useLocation();
  } catch (error) {
    // Fallback when react-router-dom is not available
    return { pathname: window.location.pathname };
  }
};

interface TopNavigationProps {
  items: NavigationItem[];
  activeItem?: string; // Made optional since we'll auto-detect from route
  onItemClick: (navItem: NavigationItem) => void;
  className?: string;
}

// Helper function to find active navigation item based on current path
const findActiveNavigationItem = (
  items: NavigationItem[],
  currentPath: string
): string | null => {
  for (const item of items) {
    // Check if current path matches this item's path
    if (item.path && currentPath === item.path) {
      return item.id;
    }

    // Check if current path starts with this item's path (for nested routes)
    if (item.path && currentPath.startsWith(item.path)) {
      return item.id;
    }

    // Check children recursively
    if (item.children) {
      const childActive = findActiveNavigationItem(item.children, currentPath);
      if (childActive) {
        return childActive;
      }
    }
  }
  return null;
};

export const TopNavigation: React.FC<TopNavigationProps> = ({
  items,
  activeItem: propActiveItem,
  onItemClick,
  className = "",
}) => {
  const location = useSafeLocation();

  // Auto-detect active item based on current route
  const autoDetectedActiveItem = useMemo(() => {
    return findActiveNavigationItem(items, location.pathname);
  }, [items, location.pathname]);

  // Use prop activeItem if provided, otherwise use auto-detected
  const activeItem =
    propActiveItem || autoDetectedActiveItem || items[0]?.id || "";
  return (
    <nav
      className={`bg-[--md-sys-color-surface] border-b border-[--md-sys-color-outline-variant] px-3 md:px-3 ${className}`}
      role="navigation"
      aria-label="Top navigation"
    >
      <div className="flex items-center space-x-8">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeItem === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onItemClick(item)}
              className={`flex items-center gap-2 px-3 py-4 text-sm font-medium transition-colors relative ${
                isActive
                  ? "text-[--md-sys-color-primary] border-b-2 border-[--md-sys-color-primary]"
                  : "text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high]"
              }`}
              aria-current={isActive ? "page" : undefined}
              aria-label={`Navigate to ${item.label}`}
            >
              {Icon && <Icon className="w-4 h-4" />}
              <span>{item.label}</span>
              {item.badge && (
                <span className="ml-2 px-2 py-1 text-xs bg-[--md-sys-color-error-container] text-[--md-sys-color-on-error-container] rounded-full">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
