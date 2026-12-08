import { ArrowUpRight } from "lucide-react";
import React, { useState } from "react";

import { Tooltip } from "../Tooltip/Tooltip";

import { AppSwitcherModal } from "./AppSwitcherModal";
import { type AppSwitcherProps, type IApp } from "./types";

export const AppSwitcher: React.FC<AppSwitcherProps> = ({
  apps,
  currentApp,
  onAppChange,
  className = "border border-[--md-sys-color-outline-variant] rounded",
  ...props
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleToggle = () => {
    setIsModalOpen(!isModalOpen);
  };

  const handleClose = () => {
    setIsModalOpen(false);
  };

  const handleAppChange = (app: IApp) => {
    onAppChange(app);
    setIsModalOpen(false);
  };

  return (
    <>
      <div className={className} {...props}>
        {/* Current App Display */}
        <Tooltip
          title="Switch Application - Click to open app switcher"
          placement="bottom"
          enterDelay={300}
        >
          <button
            onClick={handleToggle}
            className="group flex items-center gap-2 p-2 transition-all duration-200"
            aria-label={`Current app: ${currentApp.name}. Click to switch apps.`}
            aria-expanded={isModalOpen}
            aria-haspopup="dialog"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex-shrink-0 text-[--md-sys-color-primary] group-hover:scale-105 transition-transform duration-200">
                {React.cloneElement(
                  currentApp.icon as React.ReactElement<any>,
                  {
                    className: "w-5 h-5",
                  }
                )}
              </div>
              <div className="text-left min-w-0">
                <div className="text-[--md-sys-color-on-surface] text-sm">
                  {currentApp.name}
                </div>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-[--md-sys-color-on-surface-variant] transition-colors duration-200 group-hover:text-[--md-sys-color-primary]" />
          </button>
        </Tooltip>
      </div>

      {/* App Switcher Modal */}
      <AppSwitcherModal
        isOpen={isModalOpen}
        onClose={handleClose}
        apps={apps}
        currentApp={currentApp}
        onAppChange={handleAppChange}
      />
    </>
  );
};
