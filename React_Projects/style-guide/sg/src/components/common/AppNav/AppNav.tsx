import { ChevronDown, Search, X } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { NavigationItem } from "../AppSwitcher";
import { TextField } from "../TextField";

// Safe hook to get location without requiring Router context
const useSafeLocation = () => {
  try {
    // Dynamic import to avoid bundling react-router-dom if not available
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { useLocation } = require("react-router-dom");
    return useLocation();
  } catch {
    // Fallback when react-router-dom is not available
    return { pathname: window.location.pathname };
  }
};

export interface SidebarProps {
  variant: "expanded" | "collapsed";
  items: NavigationItem[];
  onItemClick: (navItem: NavigationItem) => void;
  collapsed?: boolean;
  minHeight?: string;
  search?: string;
  onSearchChange?: (value: string) => void;
  currentApp?: { name: string; icon?: React.ReactNode };
  /** Width of the sidebar in pixels when expanded. If not provided, auto-sizes to fit content */
  width?: number;
  /** Hide the search box. Default: true */
  hideSearch?: boolean;
}

// Helper function to highlight search matches (highlights all occurrences)
const highlightSearchMatch = (text: string, searchQuery: string): React.ReactNode => {
  if (!searchQuery.trim()) {
    return text;
  }

  const query = searchQuery.toLowerCase();
  const lowerText = text.toLowerCase();
  
  // Find all match indices
  const matches: Array<{ start: number; end: number }> = [];
  let searchIndex = 0;
  
  while (searchIndex < lowerText.length) {
    const index = lowerText.indexOf(query, searchIndex);
    if (index === -1) break;
    matches.push({ start: index, end: index + searchQuery.length });
    searchIndex = index + 1;
  }

  if (matches.length === 0) {
    return text;
  }

  // Build highlighted text with all matches
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;

  matches.forEach((match) => {
    // Add text before match
    if (match.start > lastIndex) {
      parts.push(text.substring(lastIndex, match.start));
    }
    // Add highlighted match
    parts.push(
      <mark
        key={`match-${match.start}`}
        className="bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] px-0.5 rounded font-medium"
      >
        {text.substring(match.start, match.end)}
      </mark>
    );
    lastIndex = match.end;
  });

  // Add remaining text after last match
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return <>{parts}</>;
};

// Navigation Item Component
const NavigationItemComponent: React.FC<{
  item: NavigationItem;
  activeItem: string;
  collapsed: boolean;
  level: number;
  onItemClick: (navItem: NavigationItem) => void;
  expandedItems: Set<string>;
  onToggleExpanded: (id: string) => void;
  searchQuery?: string;
}> = ({
  item,
  activeItem,
  collapsed,
  level,
  onItemClick,
  expandedItems,
  onToggleExpanded,
  searchQuery = "",
}) => {
    const [isChildHovered, setIsChildHovered] = useState(false);
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.has(item.id);
    const Icon = item.icon;
    const isDescendantActive = (item: NavigationItem): boolean => {
      if (!item.children) return false;
      return item.children.some(
        (child) =>
          child.id === activeItem || (child.children && isDescendantActive(child))
      );
    };

    const isParentActive = (item: NavigationItem): boolean => {
      if (!item.children) return false;
      return item.children.some(
        (child) =>
          child.id === activeItem || (child.children && isParentActive(child))
      );
    };
    const isActive = activeItem === item.id;

    const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        // For keyboard navigation, navigate to path or first child
        handleMenuItemClick();
      }
    };

    const handleMenuItemClick = () => {
      // If item has a path, navigate to it
      if (item.path) {
        onItemClick(item);
        return;
      }

      // If item has children, navigate to first child's path
      if (hasChildren && item.children && item.children.length > 0) {
        const firstChild = item.children[0];
        if (firstChild.path) {
          onItemClick(firstChild);
          return;
        }
      }

      // Fallback: just click the item
      onItemClick(item);
    };

    const handleChevronClick = (e: React.MouseEvent) => {
      e.stopPropagation(); // Prevent menu item click
      onToggleExpanded(item.id);
    };

    return (
      <div
        className={`w-full mt-1 mb-1 relative${isActive
          ? " ui-sidenav-item-active"
          : ""
          } ${hasChildren ? "ui-sidenav-item-parent" : ""} ${isExpanded ? "expanded" : ""
          }`}
      >
        {/* Only the active item gets background; parents intentionally have no bg/hover bg (design: active item only). */}
        <div
          className={`group flex items-center w-full transition-colors duration-150 relative ${
            isActive
              ? "app-nav-item-active-bg"
              : isParentActive(item)
                ? ""
                : isChildHovered
                  ? "bg-[--md-sys-color-secondary-container-low] dark:bg-[--md-sys-color-surface-container-highest]"
                  : "hover:bg-[--md-sys-color-secondary-container-low] dark:hover:bg-[--md-sys-color-surface-container-highest]"
          }`}
        >
          {isActive && (
            <span className="absolute left-0 top-0 bottom-0 w-1 bg-[--md-sys-color-secondary] dark:bg-[--md-sys-color-primary]"></span>
          )}

          <button
            role="menuitem"
            tabIndex={0}
            aria-expanded={hasChildren ? isExpanded : undefined}
            onClick={handleMenuItemClick}
            onKeyDown={handleKeyDown}
            className={`flex items-start gap-3 py-3 text-sm flex-1 transition-colors duration-150 pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--md-sys-color-secondary] focus-visible:z-10`}
            style={{ paddingLeft: level === 0 ? '1.375rem' : `${1.375 + (level * 2)}rem` }}
          >
            <div
              className={`flex-shrink-0 w-5 h-5 flex items-start justify-center transition-colors ${isActive || isParentActive(item)
                ? "text-[--md-sys-color-secondary] dark:text-[--md-sys-color-primary]"
                : "text-[--md-sys-color-on-surface-variant]"
                }`}
              aria-hidden="true"
            >
              <Icon className="w-5 h-5" />
            </div>
            <span
              className={`flex-1 min-w-0 text-left font-medium transition-opacity duration-300 ease-in-out ${
                collapsed 
                  ? 'opacity-0' 
                  : 'opacity-100'
              } ${isActive || isParentActive(item)
                ? "text-[--md-sys-color-secondary] dark:text-[--md-sys-color-primary] font-semibold"
                : "text-[--md-sys-color-on-surface]"
                }`}
              style={{
                maxWidth: '150px',
                lineHeight: '1.5',
                wordWrap: 'break-word',
                overflowWrap: 'break-word',
                transform: collapsed ? 'scaleX(0)' : 'scaleX(1)',
                transformOrigin: 'left center',
                transition: 'opacity 300ms ease-in-out, transform 300ms ease-in-out'
              }}
            >
              {highlightSearchMatch(item.label, searchQuery)}
            </span>
          </button>
          {hasChildren && !collapsed && (
            <button
              type="button"
              className={`p-3 flex-shrink-0 transition-colors cursor-pointer ${isActive || isParentActive(item)
                ? "text-[--md-sys-color-secondary] dark:text-[--md-sys-color-primary]"
                : "text-[--md-sys-color-on-surface-variant]"
                }`}
              onClick={handleChevronClick}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  handleChevronClick(e as any);
                }
              }}
              aria-label={isExpanded ? "Collapse" : "Expand"}
            >
              <ChevronDown
                className={`w-4 h-4 transition-transform pointer-events-none ${isExpanded ? "rotate-180" : ""
                  }`}
              />
            </button>
          )}
          {item.badge && !collapsed && (
            <span className="ml-2 mr-2 px-2 py-1 text-xs bg-[--md-sys-color-error-container] text-[--md-sys-color-on-error-container] rounded-full">
              {item.badge}
            </span>
          )}
        </div>

        {/* Nested Navigation Items */}
        {hasChildren && isExpanded && !collapsed && (
          <div
            role="menu"
            onMouseEnter={() => setIsChildHovered(true)}
            onMouseLeave={() => setIsChildHovered(false)}
          >
            {item.children &&
              item.children.map((child) => (
                <NavigationItemComponent
                  key={child.id}
                  item={child}
                  activeItem={activeItem}
                  collapsed={collapsed}
                  level={level + 1}
                  onItemClick={onItemClick}
                  expandedItems={expandedItems}
                  onToggleExpanded={onToggleExpanded}
                  searchQuery={searchQuery}
                />
              ))}
          </div>
        )}
      </div>
    );
  };

// Helper function to find active navigation item based on current path
const findActiveNavigationItem = (
  items: NavigationItem[],
  currentPath: string
): string | null => {
  for (const item of items) {
    // First, check children recursively to find the most specific match
    if (item.children) {
      const childActive = findActiveNavigationItem(item.children, currentPath);
      if (childActive) {
        return childActive;
      }
    }

    // Only check parent item if no children matched
    // Check if current path exactly matches this item's path
    if (item.path && currentPath === item.path) {
      return item.id;
    }

    // Check if current path starts with this item's path (for nested routes)
    // But only if this item has no children or children didn't match
    if (
      item.path &&
      currentPath.startsWith(item.path) &&
      (!item.children || item.children.length === 0)
    ) {
      return item.id;
    }
  }
  return null;
};

// Enhanced AppNav Component
const AppNav: React.FC<SidebarProps> = ({
  variant,
  items,
  onItemClick,
  collapsed: externalCollapsed,
  minHeight = "100vh",
  search,
  onSearchChange,
  currentApp: _currentApp,
  width,
  hideSearch = true,
}) => {
  const [internalCollapsed, setInternalCollapsed] = useState(true);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [internalSearch, setInternalSearch] = useState(search || "");
  const [hasScrollbar, setHasScrollbar] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const navContainerRef = useRef<HTMLDivElement>(null);
  const location = useSafeLocation();

  const isCollapsed =
    externalCollapsed !== undefined ? externalCollapsed : internalCollapsed;

  // Function to check if scrollbar is present
  const checkScrollbar = useCallback(() => {
    if (navContainerRef.current) {
      const element = navContainerRef.current;
      const hasVerticalScrollbar = element.scrollHeight > element.clientHeight;
      setHasScrollbar(hasVerticalScrollbar);
    }
  }, []);

  // Auto-detect active item based on current route
  const autoDetectedActiveItem = useMemo(() => {
    return findActiveNavigationItem(items, location.pathname);
  }, [items, location.pathname]);

  // Use prop activeItem if provided, otherwise use auto-detected
  // Only highlight if there's an actual match, don't fallback to first item
  const activeItem = autoDetectedActiveItem ?? "";

  useEffect(() => {
    setInternalCollapsed(variant === "collapsed");
    // Close all expanded items when collapsing
    if (variant === "collapsed") {
      setExpandedItems(new Set());
    } else if (variant === "expanded" && activeItem) {
      // When expanding, re-expand parent items if a child is active
      const findParentIds = (
        items: NavigationItem[],
        targetId: string,
        parentIds: string[] = []
      ): string[] => {
        for (const item of items) {
          if (item.id === targetId) {
            return parentIds;
          }
          if (item.children) {
            const found = findParentIds(item.children, targetId, [
              ...parentIds,
              item.id,
            ]);
            if (found.length > 0) {
              return found;
            }
          }
        }
        return [];
      };

      const parentIds = findParentIds(items, activeItem);
      if (parentIds.length > 0) {
        setExpandedItems(new Set(parentIds));
      }
    }
  }, [variant, activeItem, items]);

  const toggleExpanded = (id: string) => {
    setExpandedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  // Enhanced positioning logic
  const getSidebarWidth = (): string => {
    if (isCollapsed) {
      return '64px'; // 16 * 4 = 64px (w-16)
    }
    // If width is provided, use it; otherwise auto-size to fit content
    return width ? `${width}px` : 'fit-content';
  };

  // Filtering logic
  function filterItems(
    items: NavigationItem[],
    query: string
  ): { filteredItems: NavigationItem[]; parentIdsToExpand: Set<string> } {
    if (!query.trim())
      return { filteredItems: items, parentIdsToExpand: new Set() };

    const q = query.toLowerCase();
    const parentIdsToExpand = new Set<string>();

    function match(item: NavigationItem): boolean {
      if (item.label.toLowerCase().includes(q)) return true;
      if (item.children) {
        return item.children.some(match);
      }
      return false;
    }

    function collectParentIds(items: NavigationItem[], _parentId?: string) {
      items.forEach((item) => {
        if (item.children) {
          const hasMatchingChildren = item.children.some(match);
          if (hasMatchingChildren) {
            parentIdsToExpand.add(item.id);
          }
          collectParentIds(item.children, item.id);
        }
      });
    }

    const filteredItems = items
      .map((item) => {
        if (item.label.toLowerCase().includes(q)) return item;
        if (item.children) {
          const filteredChildren = item.children.filter(match);
          if (filteredChildren.length > 0) {
            return { ...item, children: filteredChildren };
          }
        }
        return null;
      })
      .filter(Boolean) as NavigationItem[];

    // Collect parent IDs that need to be expanded
    collectParentIds(filteredItems);

    return { filteredItems, parentIdsToExpand };
  }

  const { filteredItems, parentIdsToExpand } = useMemo(
    () => filterItems(items, internalSearch),
    [items, internalSearch]
  );

  // Auto-expand parent items when searching
  useEffect(() => {
    if (internalSearch.trim()) {
      setExpandedItems((prev) => {
        const newSet = new Set(prev);
        parentIdsToExpand.forEach((id) => newSet.add(id));
        return newSet;
      });
    }
  }, [internalSearch, parentIdsToExpand]);

  // Auto-expand parent items when a child is active
  useEffect(() => {
    if (activeItem) {
      const findParentIds = (
        items: NavigationItem[],
        targetId: string,
        parentIds: string[] = []
      ): string[] => {
        for (const item of items) {
          if (item.id === targetId) {
            return parentIds;
          }
          if (item.children) {
            const found = findParentIds(item.children, targetId, [
              ...parentIds,
              item.id,
            ]);
            if (found.length > 0) {
              return found;
            }
          }
        }
        return [];
      };

      const parentIds = findParentIds(items, activeItem);
      if (parentIds.length > 0) {
        setExpandedItems((prev) => {
          const newSet = new Set(prev);
          parentIds.forEach((id) => newSet.add(id));
          return newSet;
        });
      }
    }
  }, [activeItem, items]);

  // Check scrollbar on mount and when items change
  useEffect(() => {
    checkScrollbar();
  }, [checkScrollbar, filteredItems, expandedItems]);

  // Use ResizeObserver to detect changes in container size
  useEffect(() => {
    if (!navContainerRef.current) return;

    const resizeObserver = new ResizeObserver(() => {
      checkScrollbar();
    });

    resizeObserver.observe(navContainerRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, [checkScrollbar]);

  return (
    <div
      className="border-r border-[--md-sys-color-outline-variant] transition-all duration-300 ease-in-out flex flex-col bg-[--md-sys-color-surface-container-lowest]"
      style={{ minHeight, height: '100%', width: getSidebarWidth(), minWidth: isCollapsed ? '64px' : '200px', maxWidth: isCollapsed ? '64px' : '320px' }}
    >
      {/* Search Bar */}
      {!isCollapsed && !hideSearch && (
        <div className="p-3 border-b border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container-lowest]">
          <div className="relative">
            <TextField
              ref={searchInputRef}
              id="search-input"
              label=""
              type="text"
              placeholder="Search navigation..."
              value={internalSearch}
              onChange={(e) => {
                setInternalSearch(e.target.value);
                onSearchChange?.(e.target.value);
              }}
              size="small"
              prefix={
                <Search className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
              }
              suffix={
                internalSearch ? (
                  <button
                    onClick={() => {
                      setInternalSearch("");
                      onSearchChange?.("");
                      searchInputRef.current?.focus();
                    }}
                    className="p-1 hover:bg-[--md-sys-color-surface-container] rounded-full transition-colors flex items-center justify-center"
                    aria-label="Clear search"
                    type="button"
                  >
                    <X className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                  </button>
                ) : undefined
              }
              className="w-full"
            />
          </div>
          {/* Search Results Count */}
          {internalSearch.trim() && (
            <div className="mt-2 px-1">
              <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                {filteredItems.length === 0 ? (
                  <span className="flex items-center gap-1">
                    <span>No results found</span>
                  </span>
                ) : (
                  <span>
                    {filteredItems.length} {filteredItems.length === 1 ? 'result' : 'results'}
                  </span>
                )}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Navigation Items */}
      <nav
        aria-label="Sidebar Navigation"
        className="flex flex-col flex-1 overflow-hidden"
        role="menu"
      >
        <div
          ref={navContainerRef}
          className="flex-1 overflow-y-auto overflow-x-hidden app-navbar"
        >
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => (
              <NavigationItemComponent
                key={item.id}
                item={item}
                activeItem={activeItem}
                collapsed={isCollapsed}
                level={0}
                onItemClick={onItemClick}
                expandedItems={expandedItems}
                onToggleExpanded={toggleExpanded}
                searchQuery={internalSearch}
              />
            ))
          ) : internalSearch.trim() ? (
            <div className="flex flex-col items-center justify-center py-12 px-4">
              <Search className="w-12 h-12 text-[--md-sys-color-on-surface-variant] opacity-50 mb-4" />
              <p className="text-body-medium text-[--md-sys-color-on-surface-variant] text-center">
                No navigation items found
              </p>
              <p className="text-body-small text-[--md-sys-color-on-surface-variant] text-center mt-2">
                Try a different search term
              </p>
            </div>
          ) : null}
        </div>
      </nav>
    </div>
  );
};

export default AppNav;
