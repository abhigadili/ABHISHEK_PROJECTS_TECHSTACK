import React, { type ReactNode } from 'react';

export interface IApp {
  id: string;
  name: string;
  description: string;
  icon: ReactNode;
  isRemote?: boolean;
  navigationItems: NavigationItem[];
  defaultPath?: string;
  status: 'active' | 'inactive' | 'disabled';
  /** Width of the side navigation in pixels when expanded. If not provided, auto-sizes to fit content (min: 200px, max: 320px) */
  sideNavWidth?: number;
}

export interface NavigationItem {
  id: string;
  label: string;
  description?: string;
  icon: React.ComponentType<any>;
  path?: string;
  badge?: number;
  children?: NavigationItem[];
  active?: boolean;
}

export interface AppSwitcherProps extends React.HTMLAttributes<HTMLDivElement> {
  apps: IApp[];
  currentApp: IApp;
  onAppChange: (app: IApp) => void;
}

export interface AppSwitcherDropdownProps {
  apps: IApp[];
  currentApp: IApp;
  onAppChange: (app: IApp) => void;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}
