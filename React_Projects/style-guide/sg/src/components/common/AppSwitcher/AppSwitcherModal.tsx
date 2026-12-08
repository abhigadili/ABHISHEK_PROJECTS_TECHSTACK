import { Check, Lock, Search, X } from "lucide-react";
import React, { useMemo, useState } from "react";

import { useTheme } from "../../../theme/ThemeContext";
import { Button } from "../Button/Button";
import { Chip } from "../Chip/Chip";
import { TextField } from "../TextField/TextField";

import { type IApp } from "./types";

interface AppSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  apps: IApp[];
  currentApp: IApp;
  onAppChange: (app: IApp) => void;
  /**
   * Callback invoked when user requests access/activation for a disabled app.
   * Use this to handle activation requests (e.g., redirect to admin panel, send email, etc.)
   *
   * @param app - The app for which activation is requested
   * @example
   * ```tsx
   * <AppSwitcherModal
   *   onActivationRequest={async (app) => {
   *     await requestAppActivation(app.id);
   *     showNotification(`Access requested for ${app.name}`);
   *   }}
   * />
   * ```
   */
  onActivationRequest?: (app: IApp) => void | Promise<void>;
}

export const AppSwitcherModal: React.FC<AppSwitcherModalProps> = ({
  isOpen,
  onClose,
  apps,
  currentApp,
  onAppChange,
  onActivationRequest,
}) => {
  const { isDarkMode } = useTheme();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "disabled"
  >("active");

  // Filter apps based on search and status
  const filteredApps = useMemo(() => {
    const filtered = apps.filter((app) => {
      const matchesSearch =
        app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || app.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    // When "All" is selected, group active apps first, then disabled apps
    if (statusFilter === "all") {
      filtered.sort((a, b) => {
        // Active apps come first
        if (a.status === "active" && b.status !== "active") return -1;
        if (a.status !== "active" && b.status === "active") return 1;
        // Within each group, maintain original order
        return 0;
      });
    }

    return filtered;
  }, [apps, searchTerm, statusFilter]);

  // Get counts for each status
  const statusCounts = useMemo(() => {
    return {
      all: apps.length,
      active: apps.filter((app) => app.status === "active").length,
      disabled: apps.filter((app) => app.status === "disabled").length,
    };
  }, [apps]);

  const getStatusIcon = (status: string) => {
    if (status === "disabled") {
      return <Lock className="w-4 h-4 text-[--md-sys-color-error]" />;
    }
    return null;
  };

  const getStatusText = (status: string) => {
    if (status === "disabled") {
      return "Disabled";
    }
    return "";
  };

  const getStatusColor = (status: string) => {
    if (status === "disabled") {
      return "text-[--md-sys-color-error] bg-[--md-sys-color-error-container]";
    }
    return "";
  };

  if (!isOpen) return null;

  const handleAppSelect = (app: IApp) => {
    if (app.status === "active") {
      onAppChange(app);
      onClose();
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        data-testid="backdrop"
        className="fixed inset-0 z-40 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 p-4 pointer-events-none">
        <div
          className={`bg-[--md-sys-color-surface-container-lowest] rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-hidden pointer-events-auto ${
            isDarkMode
              ? "border border-[--md-sys-color-outline-variant] dark:border-[--md-sys-color-outline]"
              : "border border-[--md-sys-color-outline-variant]"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-4 border-b border-[--md-sys-color-outline-variant]">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
                  Switch Application
                </h2>
                <p className="text-xs text-[--md-sys-color-on-surface-variant] mt-1">
                  Select an application to switch to. Contact your administrator
                  to activate disabled apps.
                </p>
              </div>
              <Button
                size="icon"
                iconVariant="standard"
                onClick={onClose}
                className="ml-4"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
            {/* Search and Filters */}
            <div className="mb-6">
              {/* Search and Filters Row */}
              <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-end justify-between">
                {/* Status Filter Section */}
                <div className="flex-shrink-0">
                  <label className="block text-xs font-medium text-[--md-sys-color-on-surface] mb-1">
                    Filter by Status
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <Chip
                      label={`All (${statusCounts.all})`}
                      variant={statusFilter === "all" ? "filled" : "outlined"}
                      color="primary"
                      size="large"
                      icon={
                        statusFilter === "all" ? (
                          <Check className="w-4 h-4" />
                        ) : undefined
                      }
                      onClick={() => setStatusFilter("all")}
                    />
                    <Chip
                      label={`Active (${statusCounts.active})`}
                      variant={
                        statusFilter === "active" ? "filled" : "outlined"
                      }
                      color="primary"
                      size="large"
                      icon={
                        statusFilter === "active" ? (
                          <Check className="w-4 h-4" />
                        ) : undefined
                      }
                      onClick={() => setStatusFilter("active")}
                    />
                    <Chip
                      label={`Disabled (${statusCounts.disabled})`}
                      variant={
                        statusFilter === "disabled" ? "filled" : "outlined"
                      }
                      color="primary"
                      size="large"
                      icon={
                        statusFilter === "disabled" ? (
                          <Check className="w-4 h-4" />
                        ) : undefined
                      }
                      onClick={() => setStatusFilter("disabled")}
                    />
                  </div>
                </div>
                <TextField
                  id="search-input"
                  label="Search Input"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search..."
                  className="w-[300px]"
                  prefix={<Search className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />}
                />
              </div>
            </div>

            {/* Apps Grid */}
            {filteredApps.length === 0 ? (
              <div className="text-center py-8 text-[--md-sys-color-on-surface-variant]">
                <Search className="w-12 h-12 mx-auto mb-3 text-[--md-sys-color-outline-variant]" />
                <p className="text-sm">
                  No applications found matching your search criteria.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredApps.map((app) => {
                  const isCurrentApp = app.id === currentApp.id;
                  const isClickable = app.status === "active";

                  return (
                    <div
                      key={app.id}
                      data-testid="app-card"
                      className={`relative rounded-lg border transition-all duration-200 flex flex-col h-full ${
                        isCurrentApp
                          ? isDarkMode
                            ? "border-2 border-[--md-sys-color-primary] bg-gradient-to-br from-[--md-sys-color-primary-container] to-[--md-sys-color-primary-container-high] shadow-lg dark:shadow-2xl"
                            : "border-2 border-[--md-sys-color-secondary] bg-gradient-to-br from-[--md-sys-color-primary-container] to-[--md-sys-color-primary-container-high] shadow-lg"
                          : isClickable
                          ? isDarkMode
                            ? "border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface] hover:border-[--md-sys-color-primary] hover:shadow-md hover:shadow-lg dark:hover:shadow-xl cursor-pointer"
                            : "border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface] hover:border-[--md-sys-color-primary] hover:shadow-md cursor-pointer"
                          : isDarkMode
                          ? "border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container-lowest] dark:bg-[--md-sys-color-surface-container]"
                          : "border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container-lowest]"
                      }`}
                      onClick={() => handleAppSelect(app)}
                    >
                      {/* Status Badge - Only show for disabled */}
                      {app.status === "disabled" && (
                        <div className="absolute top-2 right-2 flex items-center gap-1">
                          {getStatusIcon(app.status)}
                          <span
                            className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(
                              app.status
                            )}`}
                          >
                            {getStatusText(app.status)}
                          </span>
                        </div>
                      )}

                      {/* Current App Badge - Enhanced styling */}
                      {isCurrentApp && (
                        <div className="absolute top-2 left-2">
                          <span className={`text-xs px-2 py-1 rounded-full font-medium shadow-sm ${
                            isDarkMode
                              ? "bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary] dark:shadow-md"
                              : "bg-[--md-sys-color-secondary] text-[--md-sys-color-on-primary]"
                          }`}>
                            ✓ Current
                          </span>
                        </div>
                      )}

                      <div className="p-3 flex flex-col h-full">
                        {/* App Icon */}
                        <div
                          className={`flex items-center justify-center mb-3 mx-auto  ${
                            isCurrentApp
                              ? isDarkMode
                                ? "text-[--md-sys-color-primary] dark:drop-shadow-sm"
                                : "text-[--md-sys-color-secondary]"
                              : isDarkMode
                              ? "text-[--md-sys-color-on-surface] dark:text-[--md-sys-color-on-surface-variant]"
                              : "text-[--md-sys-color-on-surface]"
                          }`}
                          >
                          {app.icon}
                        </div>

                        {/* App Info */}
                        <div className="text-center mb-3 flex-shrink-0">
                          <h4
                            className={` mb-1 !text-medium ${
                              isCurrentApp
                                ? "text-[--md-sys-color-on-surface] font-semibold"
                                : "text-[--md-sys-color-on-surface]"
                            }`}
                          >
                            {app.name}
                          </h4>
                          <p
                            className={`text-xs leading-tight ${
                              isCurrentApp
                                ? "text-[--md-sys-color-on-surface]"
                                : "text-[--md-sys-color-on-surface-variant]"
                            }`}
                          >
                            {app.description}
                          </p>
                        </div>

                        {/* Action Button - Pushed to bottom */}
                        <div className="mt-auto pt-3">
                          {app.status === "active" ? (
                            isCurrentApp ? (
                              <Button
                                variant={isDarkMode ? "outlined" : "filled"}
                                size="medium"
                                color={isDarkMode ? "primary" : "secondary"}
                                className="w-full text-xs py-1"
                              >
                                Currently Active
                              </Button>
                            ) : (
                              <Button
                                variant="filled"
                                size="medium"
                                className="w-full text-xs py-1"
                                onClick={() => handleAppSelect(app)}
                              >
                                Switch to App
                              </Button>
                            )
                          ) : (
                            <Button
                              variant="outlined"
                              size="medium"
                              className="w-full text-xs py-1"
                              onClick={(e) => {
                                e.stopPropagation();
                                onActivationRequest?.(app);
                              }}
                            >
                              Request Access
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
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
