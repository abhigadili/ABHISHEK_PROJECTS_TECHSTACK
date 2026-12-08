import {
  Search,
  Command,
  X,
  ChevronRight,
  Hash,
  FolderOpen,
  ExternalLink,
} from "lucide-react";
import React, { useState, useEffect, useMemo, useRef } from "react";

import { type IApp, type NavigationItem } from "../AppSwitcher/types";
import { Button } from "../Button/Button";
import { Chip } from "../Chip/Chip";
import { TextField } from "../TextField/TextField";

interface GlobalSearchProps {
  apps: IApp[];
  currentApp: IApp;
  onAppChange: (app: IApp) => void;
  onNavigationChange?: (navItem: NavigationItem) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

interface SearchResult {
  app: IApp;
  item: NavigationItem;
  path: string;
  tags: string[];
  relevance: number;
}

export const GlobalSearch: React.FC<GlobalSearchProps> = ({
  apps,
  currentApp,
  onAppChange,
  onNavigationChange,
  isOpen: externalIsOpen,
  onClose: externalOnClose,
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;
  const setIsOpen = externalOnClose ? externalOnClose : setInternalIsOpen;
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K to open search
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen(true);
      }

      // Escape to close search
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, setIsOpen]);

  // Focus search input when modal opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Search logic
  const searchResults = useMemo(() => {
    if (!searchTerm.trim()) return [];

    const results: SearchResult[] = [];
    const query = searchTerm.toLowerCase();

    try {
      apps.forEach((app) => {
        if (!app.navigationItems || !Array.isArray(app.navigationItems)) return;

        const processNavigationItems = (
          items: NavigationItem[],
          parentPath = ""
        ) => {
          items.forEach((item) => {
            if (!item || !item.label) return;

            const itemPath = parentPath
              ? `${parentPath} > ${item.label}`
              : item.label;
            const fullPath = `${app.name} > ${itemPath}`;

            // Calculate relevance score
            let relevance = 0;
            if (item.label.toLowerCase().includes(query)) relevance += 10;
            if (app.name.toLowerCase().includes(query)) relevance += 8;
            if (fullPath.toLowerCase().includes(query)) relevance += 5;

            // Boost current app results
            if (app.id === currentApp.id) relevance += 3;

            if (relevance > 0) {
              results.push({
                app,
                item,
                path: itemPath,
                tags: [
                  app.id === currentApp.id ? "Current App" : "Other App",
                  item.children && item.children.length > 0
                    ? "Has Children"
                    : "Single Item",
                  item.badge ? "Has Notifications" : "No Notifications",
                ].filter(Boolean),
                relevance,
              });
            }

            // Process children recursively
            if (item.children && Array.isArray(item.children)) {
              processNavigationItems(item.children, itemPath);
            }
          });
        };

        processNavigationItems(app.navigationItems);
      });

      // Sort by relevance
      return results.sort((a, b) => b.relevance - a.relevance).slice(0, 20); // Limit results for performance
    } catch (error) {
      console.error("Error processing search results:", error);
      return [];
    }
  }, [searchTerm, apps, currentApp]);

  // Reset selected index when search results change
  useEffect(() => {
    setSelectedIndex(0);
  }, [searchResults]);

  // Scroll active item into view when selectedIndex changes
  useEffect(() => {
    if (selectedIndex >= 0 && searchResults.length > 0) {
      const resultElement = document.getElementById(`result-${selectedIndex}`);
      if (resultElement) {
        resultElement.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'nearest'
        });
      }
    }
  }, [selectedIndex, searchResults.length]);

  const handleResultSelect = (result: SearchResult) => {
    // Switch to the app if it's different
    if (result.app.id !== currentApp.id) {
      onAppChange(result.app);
    }

    // Navigate to the item
    onNavigationChange?.(result.item);

    // Close the modal
    setIsOpen(false);
    setSearchTerm("");
    setSelectedIndex(0);
  };

  const handleKeyNavigation = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, searchResults.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (searchResults[selectedIndex]) {
        handleResultSelect(searchResults[selectedIndex]);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Modal */}
      <div
        className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-[20vh]"
        onClick={() => setIsOpen(false)}
      >
        <div
          className="w-full max-w-2xl bg-[--md-sys-color-surface] rounded-[4px] shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-4 border-b border-[--md-sys-color-outline-variant]">
            <div className="flex items-center gap-3">
              <Search className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleKeyNavigation}
                placeholder="Search across all applications and navigation items..."
                className="flex-1 bg-transparent border-none outline-none text-[--md-sys-color-on-surface] placeholder-[--md-sys-color-on-surface-variant]"
                autoFocus
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="p-1 hover:bg-[--md-sys-color-surface-container-high] rounded-full transition-colors"
                  title="Clear search"
                >
                  <X className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                </button>
              )}
              <kbd className="px-2 py-1 text-xs rounded bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface-variant] border border-[--md-sys-color-outline-variant]">
                ESC
              </kbd>
            </div>
          </div>

          {/* Results */}
          <div className="p-2">
            {searchResults.length === 0 ? (
              <div className="text-center py-8 text-[--md-sys-color-on-surface-variant]">
                {searchTerm.trim()
                  ? `No results found for "${searchTerm}"`
                  : "Start typing to search across all applications and navigation items..."}
              </div>
            ) : (
              <div 
                className="space-y-1 max-h-[400px] overflow-y-auto"
                role="listbox"
                aria-label="Search results"
                aria-activedescendant={`result-${selectedIndex}`}
              >
                {searchResults.map((result, index) => {
                  // Safety check to ensure result has required properties
                  if (!result || !result.app || !result.item) return null;

                  return (
                    <button
                      key={`${result.app.id}-${result.item.id}`}
                      id={`result-${index}`}
                      onClick={() => handleResultSelect(result)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleResultSelect(result);
                        }
                      }}
                      className={`w-full p-4 text-left hover:bg-[--md-sys-color-surface-container-high] transition-colors ${index === selectedIndex
                        ? "bg-[--md-sys-color-surface-container-high]"
                        : ""
                        }`}
                      tabIndex={index === selectedIndex ? 0 : -1}
                      role="option"
                      aria-selected={index === selectedIndex}
                      aria-label={`${result.item.label || "Unnamed Item"} in ${result.app.name}`}
                    >
                      <div className="flex items-center gap-3">
                        {/* App Icon */}
                        <div className="flex items-center justify-center w-8 h-8 rounded-[4px] bg-[--md-sys-color-surface-container]">
                          {result.app.icon &&
                            React.isValidElement(result.app.icon) ? (
                            React.cloneElement(
                              result.app.icon as React.ReactElement<any>,
                              {
                                className:
                                  "w-4 h-4 text-[--md-sys-color-on-surface-variant]",
                              }
                            )
                          ) : (
                            <div className="w-4 h-4 bg-[--md-sys-color-on-surface-variant] rounded" />
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 text-left">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium">
                              {result.item.label || "Unnamed Item"}
                            </span>
                            <span className="text-xs px-2 py-1 rounded-full bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary] font-medium">
                              {result.app.name}
                            </span>
                          </div>
                          <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                            {result.item.description ||
                              "No description available"}
                          </p>
                        </div>

                        {/* Action Arrow */}
                        <ChevronRight className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
