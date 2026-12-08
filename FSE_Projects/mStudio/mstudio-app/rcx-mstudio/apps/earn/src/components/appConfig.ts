import {
  BarChart3,
  Crown,
  Gift,
  Home,
  Settings2,
  Target,
  TrendingUp,
} from "lucide-react";
import { type IApp } from "@lm-org/rds";
import React from "react";

export const sampleApp: IApp = {
  id: "loyalty-dashboard",
  name: "Loyalty Dashboard",
  description: "Complete loyalty program management",
  icon: React.createElement(BarChart3, { className: "w-8 h-8" }),
  status: "active",
  defaultPath: "/dashboard",
  navigationItems: [
    {
      id: "dashboard",
      label: "Dashboard",
      description: "Main dashboard overview",
      icon: Home,
      path: "/dashboard",
    },
    {
      id: "loyalty-program",
      label: "Loyalty Program",
      description: "Manage loyalty program settings",
      icon: BarChart3,
      path: "/loyalty-program",
      children: [
        {
          id: "program-overview",
          label: "Program Overview",
          description: "Program statistics",
          icon: TrendingUp,
          path: "/loyalty-program/overview",
        },
        {
          id: "tiers-benefits",
          label: "Tier & Benefits",
          description: "Configure tiers",
          icon: Crown,
          path: "/loyalty-program/tiers",
        },
        {
          id: "points-system",
          label: "Points System",
          description: "Points configuration",
          icon: Target,
          path: "/loyalty-program/points",
        },
        {
          id: "rewards-catalog",
          label: "Rewards Catalog",
          description: "Manage rewards",
          icon: Gift,
          path: "/loyalty-program/rewards",
        },
      ],
    },
    {
      id: "analytics",
      label: "Analytics",
      description: "Performance metrics and reports",
      icon: TrendingUp,
      path: "/analytics",
    },
    {
      id: "settings",
      label: "Settings",
      description: "System configuration",
      icon: Settings2,
      path: "/settings",
    },
  ],
};
