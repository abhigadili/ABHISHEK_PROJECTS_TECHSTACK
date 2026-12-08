import {
  Book,
  BookOpen,
  Palette,
  Box,
  Layers,
  Settings,
  FileText,
  Code,
  Route,
} from "lucide-react";
import React from "react";

export interface NavItem {
  title: string;
  path: string;
  icon?: React.ComponentType<{ className?: string }>;
  children?: NavItem[];
}

export const docNavigationItems: NavItem[] = [
  {
    title: "Documentation",
    path: "/docs",
    icon: Book,
    children: [
      {
        title: "Introduction",
        path: "/docs/getting-started/introduction",
      },
      {
        title: "Getting Started",
        path: "/docs/getting-started/quick-start",
      },
      {
        title: "Installation",
        path: "/docs/getting-started/installation",
      },
    ],
  },
  {
    title: "Styles",
    path: "/docs/styles",
    icon: Palette,
    children: [
      {
        title: "Color System",
        path: "/docs/styles/color-system",
      },
      {
        title: "Color Roles",
        path: "/docs/styles/color-roles",
      },
      {
        title: "Color Schemes",
        path: "/docs/styles/color-schemes",
      },
      {
        title: "Custom Colors",
        path: "/docs/styles/custom-colors",
      },
      {
        title: "Logo Usage",
        path: "/docs/styles/logo-usage",
      },
      {
        title: "Typography",
        path: "/docs/styles/typography",
      },
      {
        title: "Icons",
        path: "/docs/styles/icons",
      },
      {
        title: "Layout",
        path: "/docs/styles/layout",
      },
    ],
  },
  {
    title: "Components",
    path: "/docs/components",
    icon: Box,
    children: [
      { title: "Avatars", path: "/docs/components/avatars" },
      { title: "Badges", path: "/docs/components/badges" },
      {
        title: "Breadcrumbs",
        path: "/docs/components/breadcrumbs",
        icon: Route,
      },
      { title: "Buttons", path: "/docs/components/buttons" },
      { title: "Button Groups", path: "/docs/components/button-groups" },
      { title: "Cards", path: "/docs/components/cards" },
      { title: "Chips", path: "/docs/components/chips" },
      { title: "Containers", path: "/docs/components/containers" },
      { title: "Data Tables", path: "/docs/components/data-tables" },
      { title: "Dialog", path: "/docs/components/dialog" },
      { title: "Dividers", path: "/docs/components/dividers" },
      {
        title: "Form Controls",
        path: "/docs/components/form-controls",
        children: [
          {
            title: "Checkboxes",
            path: "/docs/components/form-controls/checkboxes",
          },
          {
            title: "Date & Time Picker",
            path: "/docs/components/form-controls/date-time-picker",
          },
          {
            title: "Radio Buttons",
            path: "/docs/components/form-controls/radio-buttons",
          },
          {
            title: "Select Inputs",
            path: "/docs/components/form-controls/select-inputs",
          },
          {
            title: "Switches",
            path: "/docs/components/form-controls/switches",
          },
          {
            title: "Text Inputs",
            path: "/docs/components/form-controls/text-inputs",
          },
        ],
      },
      { title: "Lists", path: "/docs/components/lists" },
      { title: "Menus", path: "/docs/components/menus" },

      {
        title: "Progress Indicators",
        path: "/docs/components/progress-indicators",
      },
      { title: "Steppers", path: "/docs/components/steppers" },
      { title: "Tabs", path: "/docs/components/tabs" },
      { title: "Tree View", path: "/docs/components/tree-view" },
    ],
  },
  {
    title: "Examples",
    path: "/docs/examples",
    icon: Layers,
    children: [
      {
        title: "Dashboard",
        path: "/docs/examples/dashboard",
      },
    ],
  },
  {
    title: "Patterns",
    path: "/docs/patterns",
    icon: FileText,
    children: [
      {
        title: "Navigation",
        path: "/docs/patterns/navigation",
      },
      {
        title: "Data Display",
        path: "/docs/patterns/data-display",
      },
      {
        title: "Feedback",
        path: "/docs/patterns/feedback",
      },
      {
        title: "Forms",
        path: "/docs/patterns/forms",
      },
      {
        title: "Overlays",
        path: "/docs/patterns/overlays",
      },
      {
        title: "Notifications",
        path: "/docs/patterns/notifications",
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
      },
      {
        title: "Variables",
        path: "/docs/customization/variables",
      },
      {
        title: "Dynamic Color",
        path: "/docs/customization/dynamic-color",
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
      },
      {
        title: "Accessibility",
        path: "/docs/development/accessibility",
      },
      {
        title: "Performance",
        path: "/docs/development/performance",
      },
    ],
  },
  {
    title: "Changelog",
    path: "/docs/changelog",
    icon: BookOpen,
  },
];
