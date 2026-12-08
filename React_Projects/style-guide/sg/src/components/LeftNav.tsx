import { ChevronDown, ChevronRight } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import { rcxLogo } from "../config/logo-urls";
import { useTheme } from "../theme";

import { docNavigationItems, NavItem } from "./DocNavigation";

interface NavItemProps {
  item: NavItem;
  level?: number;
  defaultOpen?: boolean;
}

const NavItemComponent: React.FC<NavItemProps> = ({
  item,
  level = 0,
  defaultOpen = false,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const location = useLocation();
  const isActive = location.pathname === item.path;
  const hasChildren = item.children && item.children.length > 0;
  const paddingLeft = `${level * 1.5}rem`;
  const navItemRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto-expand if the current path is a child of this item
    if (
      hasChildren &&
      item.children?.some((child) => location.pathname.startsWith(child.path))
    ) {
      setIsOpen(true);
    }
  }, [location.pathname, hasChildren, item.children]);

  // Scroll to active item when it becomes active
  useEffect(() => {
    if (isActive && navItemRef.current) {
      const navContainer = navItemRef.current.closest(".nav-container");
      if (navContainer) {
        const containerRect = navContainer.getBoundingClientRect();
        const itemRect = navItemRef.current.getBoundingClientRect();

        // Calculate if the item is outside the visible area
        const isAbove = itemRect.top < containerRect.top;
        const isBelow = itemRect.bottom > containerRect.bottom;

        if (isAbove || isBelow) {
          navItemRef.current.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
      }
    }
  }, [isActive]);

  const toggleOpen = () => {
    if (hasChildren) {
      setIsOpen(!isOpen);
    }
  };

  const sortedChildren = hasChildren ? item.children! : [];

  return (
    <div>
      <div
        ref={navItemRef}
        className={`flex items-center py-2 px-4 cursor-pointer hover:bg-[--md-sys-color-surface-container-high] transition-colors ${
          isActive ? "bg-[--md-sys-color-surface-container-high]" : ""
        }`}
        style={{ paddingLeft }}
        onClick={toggleOpen}
      >
        {item.icon && (
          <span className="mr-2">
            <item.icon />
          </span>
        )}
        <Link
          to={item.path}
          className={`flex-1 text-[--md-sys-color-on-surface] hover:text-[--md-sys-color-primary] transition-colors ${
            isActive ? "text-[--md-sys-color-primary]" : ""
          }`}
        >
          {item.title}
        </Link>
        {hasChildren && (
          <span className="text-[--md-sys-color-on-surface-variant]">
            {isOpen ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </span>
        )}
      </div>
      {hasChildren && isOpen && (
        <div>
          {sortedChildren.map((child, index) => (
            <NavItemComponent
              key={index}
              item={child}
              level={level + 1}
              defaultOpen={location.pathname.startsWith(child.path)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const LeftNav: React.FC = () => {
  const location = useLocation();
  const { theme } = useTheme();
  const logoSrc = theme === "dark" ? rcxLogo.fullWhite : rcxLogo.fullColor;

  return (
    <nav className="w-64 h-screen bg-[--md-sys-color-surface] border-r border-[--md-sys-color-outline-variant] overflow-y-auto">
      <div className="p-4">
        <Link to="/" className="block mb-6">
          <img
            src={logoSrc}
            alt="ReactorCX Logo"
            className="h-10 w-auto mx-auto transition-all duration-300"
            draggable={false}
          />
        </Link>
        <h1 className="text-xl font-semibold text-[--md-sys-color-on-surface] mb-4 text-center">
          Design System
        </h1>
        <div className="space-y-1 nav-container">
          {docNavigationItems.map((item, index) => (
            <NavItemComponent
              key={index}
              item={item}
              defaultOpen={location.pathname.startsWith(item.path)}
            />
          ))}
        </div>
      </div>
    </nav>
  );
};

export default LeftNav;
