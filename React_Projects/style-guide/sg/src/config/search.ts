import { BookOpen, Palette, Type, Layout, Box, Layers, Settings, Code, Circle, Image, Hash, FileText, Zap, PanelLeft, Table, BarChart, UserCircle, BadgeCheck, Loader, Bell, FormInput, MessageSquare, List, Menu, ShieldCheck, Lightbulb, Gauge, ChevronRight, Maximize2, Divide, Grid, Route } from 'lucide-react';
import React from 'react';

import { docNavigationItems, NavItem } from '../components/DocNavigation';

export interface SearchItem {
  id: string;
  title: string;
  path: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  iconColor?: string;
  category: string;
  type: 'page' | 'section' | 'component' | 'subsection';
  content?: string;
  sectionTitle?: string;
  parentPage?: string;
  anchorId?: string;
}

// Interface for page sections
export interface PageSection {
  id: string;
  title: string;
  path: string;
  parentPage: string;
  category: string;
  icon?: React.ComponentType<{ className?: string }>;
  content?: string;
  subsections?: PageSubsection[];
}

// Interface for subsections within sections
export interface PageSubsection {
  id: string;
  title: string;
  parentSection: string;
  parentPage: string;
  category: string;
  icon?: React.ComponentType<{ className?: string }>;
  content?: string;
}

// Page sections configuration - sections within pages
export const pageSections: PageSection[] = [
  // Button sections
  {
    id: 'button-variants',
    title: 'Button Variants',
    path: '/docs/components/buttons#variants',
    parentPage: 'Buttons',
    category: 'Components',
    icon: Circle,
    content: 'Different button variants including filled, outlined, text, and elevated buttons for various use cases.',
    subsections: [
      {
        id: 'filled-buttons',
        title: 'Filled Buttons',
        parentSection: 'Button Variants',
        parentPage: 'Buttons',
        category: 'Components',
        content: 'High-emphasis buttons for primary actions with solid background colors.'
      },
      {
        id: 'outlined-buttons',
        title: 'Outlined Buttons',
        parentSection: 'Button Variants',
        parentPage: 'Buttons',
        category: 'Components',
        content: 'Medium-emphasis buttons with outlined borders for secondary actions.'
      },
      {
        id: 'text-buttons',
        title: 'Text Buttons',
        parentSection: 'Button Variants',
        parentPage: 'Buttons',
        category: 'Components',
        content: 'Low-emphasis buttons with minimal styling for tertiary actions.'
      }
    ]
  },
  {
    id: 'button-sizes',
    title: 'Button Sizes',
    path: '/docs/components/buttons#sizes',
    parentPage: 'Buttons',
    category: 'Components',
    icon: Circle,
    content: 'Different button sizes including small, medium, and large for various interface contexts.',
    subsections: [
      {
        id: 'small-buttons',
        title: 'Small Buttons',
        parentSection: 'Button Sizes',
        parentPage: 'Buttons',
        category: 'Components',
        content: 'Compact buttons for dense interfaces and limited space scenarios.'
      },
      {
        id: 'medium-buttons',
        title: 'Medium Buttons',
        parentSection: 'Button Sizes',
        parentPage: 'Buttons',
        category: 'Components',
        content: 'Standard button size for most common use cases and interfaces.'
      },
      {
        id: 'large-buttons',
        title: 'Large Buttons',
        parentSection: 'Button Sizes',
        parentPage: 'Buttons',
        category: 'Components',
        content: 'Prominent buttons for important actions and touch-friendly interfaces.'
      }
    ]
  },

  // Card sections
  {
    id: 'card-variants',
    title: 'Card Variants',
    path: '/docs/components/cards#variants',
    parentPage: 'Cards',
    category: 'Components',
    icon: Box,
    content: 'Different card variants including basic, elevated, and outlined cards for various content types.',
    subsections: [
      {
        id: 'basic-cards',
        title: 'Basic Cards',
        parentSection: 'Card Variants',
        parentPage: 'Cards',
        category: 'Components',
        content: 'Simple cards with minimal styling for basic content display.'
      },
      {
        id: 'elevated-cards',
        title: 'Elevated Cards',
        parentSection: 'Card Variants',
        parentPage: 'Cards',
        category: 'Components',
        content: 'Cards with shadow effects to create visual hierarchy and depth.'
      },
      {
        id: 'outlined-cards',
        title: 'Outlined Cards',
        parentSection: 'Card Variants',
        parentPage: 'Cards',
        category: 'Components',
        content: 'Cards with border outlines for subtle content separation.'
      }
    ]
  },

  // Form sections
  {
    id: 'form-controls-overview',
    title: 'Form Controls Overview',
    path: '/docs/components/form-controls#overview',
    parentPage: 'Form Controls',
    category: 'Components',
    icon: FormInput,
    content: 'Comprehensive overview of form control components for data input and user interaction.',
    subsections: [
      {
        id: 'text-inputs',
        title: 'Text Inputs',
        parentSection: 'Form Controls Overview',
        parentPage: 'Form Controls',
        category: 'Components',
        content: 'Text input fields for single-line and multi-line text entry with validation support.'
      },
      {
        id: 'select-inputs',
        title: 'Select Inputs',
        parentSection: 'Form Controls Overview',
        parentPage: 'Form Controls',
        category: 'Components',
        content: 'Dropdown select components for choosing from predefined options.'
      },
      {
        id: 'checkboxes',
        title: 'Checkboxes',
        parentSection: 'Form Controls Overview',
        parentPage: 'Form Controls',
        category: 'Components',
        content: 'Checkbox components for multiple selection and binary choices.'
      },
      {
        id: 'radio-buttons',
        title: 'Radio Buttons',
        parentSection: 'Form Controls Overview',
        parentPage: 'Form Controls',
        category: 'Components',
        content: 'Radio button components for single selection from multiple options.'
      },
      {
        id: 'switches',
        title: 'Switches',
        parentSection: 'Form Controls Overview',
        parentPage: 'Form Controls',
        category: 'Components',
        content: 'Toggle switch components for binary state changes.'
      }
    ]
  },

  // Menu sections
  {
    id: 'menu-variants',
    title: 'Menu Variants',
    path: '/docs/components/menus#variants',
    parentPage: 'Menus',
    category: 'Components',
    icon: Menu,
    content: 'Different menu variants including basic, nested, context, and user profile menus.',
    subsections: [
      {
        id: 'basic-menus',
        title: 'Basic Menus',
        parentSection: 'Menu Variants',
        parentPage: 'Menus',
        category: 'Components',
        content: 'Simple dropdown menus for basic navigation and selection.'
      },
      {
        id: 'nested-menus',
        title: 'Nested Menus',
        parentSection: 'Menu Variants',
        parentPage: 'Menus',
        category: 'Components',
        content: 'Hierarchical menus with submenu support for complex navigation structures.'
      },
      {
        id: 'context-menus',
        title: 'Context Menus',
        parentSection: 'Menu Variants',
        parentPage: 'Menus',
        category: 'Components',
        content: 'Right-click context menus for contextual actions and options.'
      },
      {
        id: 'user-profile-menus',
        title: 'User Profile Menus',
        parentSection: 'Menu Variants',
        parentPage: 'Menus',
        category: 'Components',
        content: 'Specialized menus for user account management and profile actions.'
      }
    ]
  },

  // Pattern sections
  {
    id: 'forms-patterns',
    title: 'Form Patterns',
    path: '/docs/patterns/forms#patterns',
    parentPage: 'Forms',
    category: 'Patterns',
    icon: FormInput,
    content: 'Common form patterns and best practices for user data entry and validation.',
    subsections: [
      {
        id: 'single-step-forms',
        title: 'Single Step Forms',
        parentSection: 'Form Patterns',
        parentPage: 'Forms',
        category: 'Patterns',
        content: 'Simple forms that collect all information in a single step for straightforward data entry.'
      },
      {
        id: 'multi-step-forms',
        title: 'Multi-Step Forms',
        parentSection: 'Form Patterns',
        parentPage: 'Forms',
        category: 'Patterns',
        content: 'Complex forms broken into logical steps to improve user experience and reduce cognitive load.'
      },
      {
        id: 'interactive-features',
        title: 'Interactive Features',
        parentSection: 'Form Patterns',
        parentPage: 'Forms',
        category: 'Patterns',
        content: 'Advanced form features including real-time validation, password strength indicators, and dynamic content.'
      }
    ]
  },

  {
    id: 'overlays-patterns',
    title: 'Overlay Patterns',
    path: '/docs/patterns/overlays#patterns',
    parentPage: 'Overlays',
    category: 'Patterns',
    icon: Maximize2,
    content: 'Overlay patterns for focused user interactions including modals, dialogs, and drawers.',
    subsections: [
      {
        id: 'modals',
        title: 'Modals',
        parentSection: 'Overlay Patterns',
        parentPage: 'Overlays',
        category: 'Patterns',
        content: 'Modal dialogs for focused user interactions and important confirmations.'
      },
      {
        id: 'dialogs',
        title: 'Dialogs',
        parentSection: 'Overlay Patterns',
        parentPage: 'Overlays',
        category: 'Patterns',
        content: 'Dialog components for user input, confirmations, and detailed information display.'
      },
      {
        id: 'drawers',
        title: 'Drawers',
        parentSection: 'Overlay Patterns',
        parentPage: 'Overlays',
        category: 'Patterns',
        content: 'Sliding drawer panels for navigation, settings, and supplementary content.'
      }
    ]
  },

  {
    id: 'data-display-patterns',
    title: 'Data Display Patterns',
    path: '/docs/patterns/data-display#patterns',
    parentPage: 'Data Display',
    category: 'Patterns',
    icon: BarChart,
    content: 'Patterns for effectively displaying and organizing data in various formats.',
    subsections: [
      {
        id: 'tables',
        title: 'Tables',
        parentSection: 'Data Display Patterns',
        parentPage: 'Data Display',
        category: 'Patterns',
        content: 'Tabular data display with sorting, filtering, and pagination capabilities.'
      },
      {
        id: 'cards',
        title: 'Cards',
        parentSection: 'Data Display Patterns',
        parentPage: 'Data Display',
        category: 'Patterns',
        content: 'Card-based layouts for displaying related information in organized sections.'
      },
      {
        id: 'lists',
        title: 'Lists',
        parentSection: 'Data Display Patterns',
        parentPage: 'Data Display',
        category: 'Patterns',
        content: 'List-based data display for sequential or hierarchical information.'
      }
    ]
  },

  // Best practices sections
  {
    id: 'accessibility-best-practices',
    title: 'Accessibility Best Practices',
    path: '/docs/development/accessibility#best-practices',
    parentPage: 'Accessibility',
    category: 'Development',
    icon: BadgeCheck,
    content: 'Essential accessibility guidelines and best practices for inclusive design.',
    subsections: [
      {
        id: 'semantic-html',
        title: 'Semantic HTML',
        parentSection: 'Accessibility Best Practices',
        parentPage: 'Accessibility',
        category: 'Development',
        content: 'Using semantic HTML elements to provide meaningful structure and improve screen reader support.'
      },
      {
        id: 'keyboard-navigation',
        title: 'Keyboard Navigation',
        parentSection: 'Accessibility Best Practices',
        parentPage: 'Accessibility',
        category: 'Development',
        content: 'Ensuring all interactive elements are accessible via keyboard navigation.'
      },
      {
        id: 'color-contrast',
        title: 'Color Contrast',
        parentSection: 'Accessibility Best Practices',
        parentPage: 'Accessibility',
        category: 'Development',
        content: 'Maintaining sufficient color contrast ratios for text readability and visual accessibility.'
      }
    ]
  },

  {
    id: 'performance-best-practices',
    title: 'Performance Best Practices',
    path: '/docs/development/performance#best-practices',
    parentPage: 'Performance',
    category: 'Development',
    icon: Zap,
    content: 'Performance optimization techniques and best practices for fast, responsive applications.',
    subsections: [
      {
        id: 'component-optimization',
        title: 'Component Optimization',
        parentSection: 'Performance Best Practices',
        parentPage: 'Performance',
        category: 'Development',
        content: 'Techniques for optimizing React components including memoization and lazy loading.'
      },
      {
        id: 'bundle-optimization',
        title: 'Bundle Optimization',
        parentSection: 'Performance Best Practices',
        parentPage: 'Performance',
        category: 'Development',
        content: 'Strategies for reducing bundle size and improving loading performance.'
      },
      {
        id: 'rendering-optimization',
        title: 'Rendering Optimization',
        parentSection: 'Performance Best Practices',
        parentPage: 'Performance',
        category: 'Development',
        content: 'Optimizing rendering performance through efficient state management and rendering strategies.'
      }
    ]
  }
];

// Base configuration for searchable items
export const searchConfig: SearchItem[] = [
  // Getting Started
  {
    id: 'intro',
    title: 'Introduction',
    path: '/docs/getting-started/introduction',
    description: 'Get started with ReactorCX Design System',
    icon: BookOpen,
    category: 'Getting Started',
    type: 'page',
    content: 'A comprehensive implementation of Material Design 3 principles using Tailwind CSS, providing a modern, accessible, and customizable design system for React applications.'
  },
  {
    id: 'install',
    title: 'Installation',
    path: '/docs/getting-started/installation',
    description: 'Install and set up the design system',
    icon: FileText,
    category: 'Getting Started',
    type: 'page',
    content: 'Learn how to install and configure the ReactorCX Design System in your project with npm and Tailwind CSS.'
  },
  {
    id: 'quick-start',
    title: 'Quick Start',
    path: '/docs/getting-started/quick-start',
    description: 'Quickly get up and running with examples',
    icon: Zap,
    category: 'Getting Started',
    type: 'page',
    content: 'Start building with ReactorCX components using practical examples and patterns.'
  },
  
  // Foundations
  {
    id: 'color-system',
    title: 'Color System',
    path: '/docs/foundations/color-system',
    description: 'Learn about the color system',
    icon: Palette,
    category: 'Foundations',
    type: 'page',
    content: 'Our color system is built on Material Design 3 principles, providing a comprehensive set of colors that work together to create consistent, accessible, and beautiful interfaces.'
  },
  {
    id: 'elevation',
    title: 'Elevation',
    path: '/docs/foundations/elevation',
    description: 'Understanding elevation in the design system',
    icon: Layers,
    category: 'Foundations',
    type: 'page',
    content: 'Elevation helps establish hierarchy and relationships between elements through the use of shadows and layering.'
  },
  {
    id: 'layout-grid',
    title: 'Layout Grid',
    path: '/docs/foundations/layout-grid',
    description: 'Learn about the layout grid system',
    icon: Grid,
    category: 'Foundations',
    type: 'page',
    content: 'The layout grid provides a consistent structure for organizing content and creating responsive layouts.'
  },
  {
    id: 'shape-motion',
    title: 'Shape & Motion',
    path: '/docs/foundations/shape-motion',
    description: 'Understanding shape and motion principles',
    icon: Circle,
    category: 'Foundations',
    type: 'page',
    content: 'Shape and motion principles guide the design of components and interactions to create intuitive user experiences.'
  },

  // Styles
  {
    id: 'color-roles',
    title: 'Color Roles',
    path: '/docs/styles/color-roles',
    description: 'Understanding color roles and their usage',
    icon: Palette,
    category: 'Styles',
    type: 'page',
    content: 'Color roles define the semantic meaning of colors in the interface, ensuring consistent and accessible color usage across components.'
  },
  {
    id: 'color-schemes',
    title: 'Color Schemes',
    path: '/docs/styles/color-schemes',
    description: 'Light and dark color schemes',
    icon: Palette,
    category: 'Styles',
    type: 'page',
    content: 'Color schemes provide consistent theming across light and dark modes, with automatic color adaptation for optimal readability.'
  },
  {
    id: 'custom-colors',
    title: 'Custom Colors',
    path: '/docs/styles/custom-colors',
    description: 'Creating and using custom colors',
    icon: Palette,
    category: 'Styles',
    type: 'page',
    content: 'Learn how to create and implement custom color palettes that integrate seamlessly with the design system.'
  },
  {
    id: 'typography',
    title: 'Typography',
    path: '/docs/styles/typography',
    description: 'Typography system and text styles',
    icon: Type,
    category: 'Styles',
    type: 'page',
    content: 'Our typography system provides consistent text styles and hierarchy, ensuring readable and accessible content across all interfaces.'
  },
  {
    id: 'icons',
    title: 'Icons',
    path: '/docs/styles/icons',
    description: 'Icon system and usage guidelines',
    icon: Image,
    category: 'Styles',
    type: 'page',
    content: 'The icon system provides a comprehensive set of scalable icons that maintain consistency and clarity across different sizes and contexts.'
  },
  {
    id: 'layout',
    title: 'Layout',
    path: '/docs/styles/layout',
    description: 'Layout principles and spacing',
    icon: Layout,
    category: 'Styles',
    type: 'page',
    content: 'Layout principles guide the organization of content, providing consistent spacing, alignment, and visual hierarchy.'
  },
  {
    id: 'logo-usage',
    title: 'Logo Usage',
    path: '/docs/styles/logo-usage',
    description: 'Logo guidelines and usage rules',
    icon: Hash,
    category: 'Styles',
    type: 'page',
    content: 'Logo usage guidelines ensure consistent brand representation across all applications and platforms.'
  },

  // Components
  {
    id: 'buttons',
    title: 'Buttons',
    path: '/docs/components/buttons',
    description: 'Button components and variants',
    icon: Circle,
    category: 'Components',
    type: 'page',
    content: 'Button components provide interactive elements for user actions, with multiple variants and states for different use cases.'
  },
  {
    id: 'button-groups',
    title: 'Button Groups',
    path: '/docs/components/button-groups',
    description: 'Grouped button components',
    icon: Circle,
    category: 'Components',
    type: 'page',
    content: 'Button groups organize related actions together, providing clear visual relationships and improved user experience.'
  },
  {
    id: 'cards',
    title: 'Cards',
    path: '/docs/components/cards',
    description: 'Card components for content display',
    icon: Box,
    category: 'Components',
    type: 'page',
    content: 'Card components provide flexible containers for displaying content, with various layouts and interaction patterns.'
  },
  {
    id: 'chips',
    title: 'Chips',
    path: '/docs/components/chips',
    description: 'Chip components for tags and labels',
    icon: BadgeCheck,
    category: 'Components',
    type: 'page',
    content: 'Chip components represent small pieces of information, such as tags, labels, or contact information.'
  },
  {
    id: 'containers',
    title: 'Containers',
    path: '/docs/components/containers',
    description: 'Container components for layout',
    icon: Box,
    category: 'Components',
    type: 'page',
    content: 'Container components provide structured layouts for organizing content and maintaining consistent spacing.'
  },
  {
    id: 'data-tables',
    title: 'Data Tables',
    path: '/docs/components/data-tables',
    description: 'Data table components',
    icon: Table,
    category: 'Components',
    type: 'page',
    content: 'Data table components provide powerful tools for displaying and interacting with tabular data, including sorting, filtering, and pagination.'
  },
  {
    id: 'dialog',
    title: 'Dialog',
    path: '/docs/components/dialog',
    description: 'Dialog and modal components',
    icon: MessageSquare,
    category: 'Components',
    type: 'page',
    content: 'Dialog components provide modal interfaces for focused user interactions, such as confirmations, forms, or detailed information.'
  },
  {
    id: 'dividers',
    title: 'Dividers',
    path: '/docs/components/dividers',
    description: 'Divider components for separation',
    icon: Divide,
    category: 'Components',
    type: 'page',
    content: 'Divider components create visual separation between content sections, improving readability and organization.'
  },
  {
    id: 'form-controls',
    title: 'Form Controls',
    path: '/docs/components/form-controls',
    description: 'Form input components',
    icon: FormInput,
    category: 'Components',
    type: 'page',
    content: 'Form control components provide consistent input elements for user data entry, with validation and accessibility features.'
  },
  {
    id: 'lists',
    title: 'Lists',
    path: '/docs/components/lists',
    description: 'List components for data display',
    icon: List,
    category: 'Components',
    type: 'page',
    content: 'List components organize related information in structured formats, supporting various content types and interaction patterns.'
  },
  {
    id: 'menus',
    title: 'Menus',
    path: '/docs/components/menus',
    description: 'Menu components for navigation',
    icon: Menu,
    category: 'Components',
    type: 'page',
    content: 'Menu components provide navigation and selection interfaces, with support for nested items and various interaction patterns.'
  },

  {
    id: 'progress-indicators',
    title: 'Progress Indicators',
    path: '/docs/components/progress-indicators',
    description: 'Progress and loading indicators',
    icon: Loader,
    category: 'Components',
    type: 'page',
    content: 'Progress indicator components show the status of ongoing operations, providing visual feedback for loading states and progress tracking.'
  },
  {
    id: 'steppers',
    title: 'Steppers',
    path: '/docs/components/steppers',
    description: 'Step-by-step navigation components',
    icon: Gauge,
    category: 'Components',
    type: 'page',
    content: 'Stepper components guide users through multi-step processes, providing clear progress indication and navigation controls.'
  },
  {
    id: 'tabs',
    title: 'Tabs',
    path: '/docs/components/tabs',
    description: 'Tab navigation components',
    icon: PanelLeft,
    category: 'Components',
    type: 'page',
    content: 'Tab components organize content into logical sections, allowing users to switch between different views or categories.'
  },
  {
    id: 'tree-view',
    title: 'Tree View',
    path: '/docs/components/tree-view',
    description: 'Hierarchical data display components',
    icon: ChevronRight,
    category: 'Components',
    type: 'page',
    content: 'Tree view components display hierarchical data structures, providing expandable and collapsible navigation for complex information.'
  },
  {
    id: 'avatars',
    title: 'Avatars',
    path: '/docs/components/avatars',
    description: 'Avatar components for user representation',
    icon: UserCircle,
    category: 'Components',
    type: 'page',
    content: 'Avatar components represent users or entities with images, initials, or icons, providing visual identification in interfaces.'
  },
  {
    id: 'badges',
    title: 'Badges',
    path: '/docs/components/badges',
    description: 'Badge components for status indicators',
    icon: BadgeCheck,
    category: 'Components',
    type: 'page',
    content: 'Badge components display small pieces of information, such as notifications, status indicators, or counts.'
  },
  {
    id: 'breadcrumbs',
    title: 'Breadcrumbs',
    path: '/docs/components/breadcrumbs',
    description: 'Breadcrumb navigation components',
    icon: Route,
    category: 'Components',
    type: 'page',
    content: 'Breadcrumb components provide hierarchical navigation context, helping users understand their location within an application.'
  },

  // Patterns
  {
    id: 'navigation-patterns',
    title: 'Navigation',
    path: '/docs/patterns/navigation',
    description: 'Navigation patterns and layouts',
    icon: PanelLeft,
    category: 'Patterns',
    type: 'page',
    content: 'Navigation patterns provide consistent ways to move through applications, including sidebars, top navigation, and mobile navigation.'
  },
  {
    id: 'data-display-patterns',
    title: 'Data Display',
    path: '/docs/patterns/data-display',
    description: 'Data display and visualization patterns',
    icon: BarChart,
    category: 'Patterns',
    type: 'page',
    content: 'Data display patterns help organize and present information effectively, including tables, cards, lists, and charts.'
  },
  {
    id: 'feedback-patterns',
    title: 'Feedback',
    path: '/docs/patterns/feedback',
    description: 'User feedback and interaction patterns',
    icon: Lightbulb,
    category: 'Patterns',
    type: 'page',
    content: 'Feedback patterns provide ways to communicate with users, including forms, confirmations, and status updates.'
  },
  {
    id: 'forms-patterns',
    title: 'Forms',
    path: '/docs/patterns/forms',
    description: 'Form design and interaction patterns',
    icon: FormInput,
    category: 'Patterns',
    type: 'page',
    content: 'Form patterns guide the design of data entry interfaces, ensuring usability, accessibility, and validation feedback.'
  },
  {
    id: 'overlays-patterns',
    title: 'Overlays',
    path: '/docs/patterns/overlays',
    description: 'Overlay and modal patterns',
    icon: Maximize2,
    category: 'Patterns',
    type: 'page',
    content: 'Overlay patterns provide focused interaction contexts, including modals, tooltips, and context menus.'
  },
  {
    id: 'notification-patterns',
    title: 'Notification Patterns',
    path: '/docs/patterns/notification-patterns',
    description: 'Notification and alert patterns',
    icon: Bell,
    category: 'Patterns',
    type: 'page',
    content: 'Notification patterns provide systematic ways to communicate important information to users without disrupting their workflow.'
  },

  // Examples
  {
    id: 'dashboard-example',
    title: 'Dashboard',
    path: '/docs/examples/dashboard',
    description: 'Dashboard example with data visualization',
    icon: BarChart,
    category: 'Examples',
    type: 'page',
    content: 'Dashboard example demonstrates how to create comprehensive data visualization interfaces using ReactorCX components.'
  },

  // Customization
  {
    id: 'theming',
    title: 'Theming',
    path: '/docs/customization/theming',
    description: 'Theme customization and configuration',
    icon: Settings,
    category: 'Customization',
    type: 'page',
    content: 'Theming system allows customization of colors, typography, and other design tokens to match brand requirements.'
  },
  {
    id: 'variables',
    title: 'Variables',
    path: '/docs/customization/variables',
    description: 'CSS custom properties and variables',
    icon: Code,
    category: 'Customization',
    type: 'page',
    content: 'CSS custom properties provide flexible theming capabilities, allowing dynamic changes to design tokens.'
  },
  {
    id: 'dynamic-color',
    title: 'Dynamic Color',
    path: '/docs/customization/dynamic-color',
    description: 'Dynamic color system implementation',
    icon: Palette,
    category: 'Customization',
    type: 'page',
    content: 'Dynamic color system adapts to user preferences and system settings, providing personalized color experiences.'
  },

  // Development
  {
    id: 'best-practices',
    title: 'Best Practices',
    path: '/docs/development/best-practices',
    description: 'Development best practices and guidelines',
    icon: ShieldCheck,
    category: 'Development',
    type: 'page',
    content: 'Best practices guide developers in creating accessible, performant, and maintainable applications using ReactorCX.'
  },
  {
    id: 'accessibility',
    title: 'Accessibility',
    path: '/docs/development/accessibility',
    description: 'Accessibility guidelines and implementation',
    icon: BadgeCheck,
    category: 'Development',
    type: 'page',
    content: 'Accessibility guidelines ensure that applications are usable by people with diverse abilities and assistive technologies.'
  },
  {
    id: 'performance',
    title: 'Performance',
    path: '/docs/development/performance',
    description: 'Performance optimization guidelines',
    icon: Zap,
    category: 'Development',
    type: 'page',
    content: 'Performance guidelines help developers create fast, responsive applications that provide excellent user experiences.'
  }
];

// Function to add a new search item
export const addSearchItem = (item: SearchItem) => {
  if (!searchConfig.find(i => i.id === item.id)) {
    searchConfig.push(item);
  }
};

// Helper to flatten docNavigationItems tree into SearchItem[]
function flattenNavItems(items: NavItem[], parentCategory: string | null = null): SearchItem[] {
  const result: SearchItem[] = [];
  for (const item of items) {
    // Generate a unique id from path
    const id = item.path.replace(/\//g, '-').replace(/^-+|-+$/g, '');
    
    // Try to find matching static config item
    const staticMatch = searchConfig.find((s) => s.path === item.path);
    
    // Get icon from nav item or from static config
    let icon = undefined;
    if (item.icon && typeof item.icon === 'function') {
      icon = item.icon;
    } else if (staticMatch && staticMatch.icon) {
      icon = staticMatch.icon;
    }
    
    // Merge all fields from static config if available
    result.push({
      id,
      title: staticMatch?.title || item.title, // Prefer static config title if available
      path: item.path,
      icon,
      category: parentCategory || item.title,
      type: item.children && item.children.length > 0 ? 'section' : 'page',
      description: staticMatch?.description || '',
      content: staticMatch?.content || '',
      sectionTitle: parentCategory || undefined
    });
    if (item.children && item.children.length > 0) {
      result.push(...flattenNavItems(item.children, item.title));
    }
  }
  return result;
}

// Function to get all search items (dynamic from nav)
export const getSearchItems = () => {
  // Flatten nav items
  const navSearchItems = flattenNavItems(docNavigationItems);
  // Add sections from pageSections
  const sectionSearchItems: SearchItem[] = pageSections.map(section => ({
    id: section.id,
    title: section.title,
    path: section.path,
    description: section.content,
    icon: section.icon,
    category: section.category,
    type: 'section',
    content: section.content,
    sectionTitle: section.parentPage,
    parentPage: section.parentPage,
    anchorId: section.path.split('#')[1]
  }));

  // Add subsections from pageSections
  const subsectionSearchItems: SearchItem[] = pageSections.flatMap(section => 
    (section.subsections || []).map(subsection => ({
      id: subsection.id,
      title: subsection.title,
      path: `${section.path.split('#')[0]}#${subsection.id}`,
      description: subsection.content,
      icon: subsection.icon || section.icon,
      category: subsection.category,
      type: 'subsection',
      content: subsection.content,
      sectionTitle: section.title,
      parentPage: subsection.parentPage,
      anchorId: subsection.id
    }))
  );

  // Merge all items
  const allItems = [...navSearchItems, ...sectionSearchItems, ...subsectionSearchItems];
  
  // Optionally merge with static searchConfig items not in nav
  const navPaths = new Set(navSearchItems.map(i => i.path));
  const extraStaticItems = searchConfig.filter((i: SearchItem) => !navPaths.has(i.path));
  
  return [...allItems, ...extraStaticItems];
};

// Utility function to verify search coverage
export const verifySearchCoverage = () => {
  const allSearchItems = getSearchItems();
  const searchPaths = new Set(allSearchItems.map(item => item.path));
  
  // All routes from App.tsx that should be searchable
  const expectedRoutes = [
    '/docs/getting-started/introduction',
    '/docs/getting-started/installation',
    '/docs/getting-started/quick-start',
    '/docs/styles/color-system',
    '/docs/styles/color-roles',
    '/docs/styles/color-schemes',
    '/docs/styles/custom-colors',
    '/docs/styles/typography',
    '/docs/styles/icons',
    '/docs/styles/layout',
    '/docs/styles/logo-usage',
    '/docs/components/buttons',
    '/docs/components/button-groups',
    '/docs/components/cards',
    '/docs/components/chips',
    '/docs/components/dialog',
    '/docs/components/data-tables',
    '/docs/components/avatars',
    '/docs/components/badges',
    '/docs/components/progress-indicators',

    '/docs/components/form-controls',
    '/docs/components/form-controls/text-inputs',
    '/docs/components/form-controls/checkboxes',
    '/docs/components/form-controls/radio-buttons',
    '/docs/components/form-controls/switches',
    '/docs/components/form-controls/select-inputs',
    '/docs/components/form-controls/date-time-picker',
    '/docs/components/lists',
    '/docs/components/menus',
    '/docs/components/tabs',
    '/docs/components/steppers',
    '/docs/components/breadcrumbs',
    '/docs/components/containers',
    '/docs/components/dividers',
    '/docs/examples/dashboard',
    '/docs/patterns/navigation',
    '/docs/patterns/data-display',
    '/docs/patterns/feedback',
    '/docs/patterns/forms',
    '/docs/patterns/overlays',
    '/docs/patterns/notifications',
    '/docs/customization/theming',
    '/docs/customization/variables',
    '/docs/customization/dynamic-color',
    '/docs/development/best-practices',
    '/docs/development/accessibility',
    '/docs/development/performance'
  ];

  const missingRoutes = expectedRoutes.filter(route => !searchPaths.has(route));
  const extraRoutes = Array.from(searchPaths).filter(route => !expectedRoutes.includes(route));

  // Count sections and subsections
  const sections = allSearchItems.filter(item => item.type === 'section');
  const subsections = allSearchItems.filter(item => item.type === 'subsection');
  const pages = allSearchItems.filter(item => item.type === 'page');
  const components = allSearchItems.filter(item => item.type === 'component');

  return {
    totalSearchItems: allSearchItems.length,
    totalExpectedRoutes: expectedRoutes.length,
    missingRoutes,
    extraRoutes,
    coverage: ((expectedRoutes.length - missingRoutes.length) / expectedRoutes.length * 100).toFixed(1) + '%',
    breakdown: {
      pages: pages.length,
      sections: sections.length,
      subsections: subsections.length,
      components: components.length
    }
  };
};