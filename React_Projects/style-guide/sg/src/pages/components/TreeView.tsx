import { GitBranch } from "lucide-react";
import React, { useState, useEffect } from "react";

import { AccessibilitySection } from "../../components/AccessibilitySection";
import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion } from "../../components/common/Accordion/Accordion";
import { Card } from "../../components/common/Card/Card";
import { SectionHeader } from "../../components/common/SectionHeader";
import {
  BasicTreeView,
  TreeNode,
} from "../../components/common/TreeView/TreeView";
import { OnThisPage } from "../../components/OnThisPage";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";

const TreeViewPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  // Sample tree data - Loyalty Management System
  const sampleTreeData: TreeNode[] = [
    {
      id: "1",
      label: "Member Management",
      type: "folder",
      children: [
        {
          id: "2",
          label: "Members",
          type: "user",
          children: [
            { id: "3", label: "Account", type: "settings", badge: "Core" },
            { id: "4", label: "Member", type: "user", badge: "Core" },
            { id: "5", label: "User", type: "user", badge: "Core" },
            {
              id: "6",
              label: "MemberPreference",
              type: "settings",
              badge: "Config",
            },
            { id: "7", label: "MemberSegment", type: "folder", badge: "Group" },
          ],
        },
        {
          id: "8",
          label: "Identification",
          type: "folder",
          children: [
            { id: "9", label: "LoyaltyCard", type: "settings", badge: "Core" },
            { id: "10", label: "LoyaltyID", type: "settings", badge: "Core" },
          ],
        },
        {
          id: "11",
          label: "Segmentation",
          type: "folder",
          children: [
            { id: "12", label: "Segment", type: "folder", badge: "Core" },
            { id: "13", label: "DMA", type: "settings", badge: "Geo" },
          ],
        },
      ],
    },
    {
      id: "14",
      label: "Rewards & Offers",
      type: "folder",
      children: [
        {
          id: "15",
          label: "Rewards",
          type: "star",
          children: [
            { id: "16", label: "Reward", type: "star", badge: "Core" },
            {
              id: "17",
              label: "RewardPolicy",
              type: "settings",
              badge: "Policy",
            },
            { id: "18", label: "Badge", type: "settings", badge: "Core" },
          ],
        },
        {
          id: "19",
          label: "Offers & Promotions",
          type: "folder",
          children: [
            { id: "20", label: "Offer", type: "star", badge: "Core" },
            { id: "21", label: "Referral", type: "settings", badge: "Core" },
          ],
        },
        {
          id: "22",
          label: "Goals & Streaks",
          type: "folder",
          children: [
            { id: "23", label: "Goal", type: "settings", badge: "Core" },
            {
              id: "24",
              label: "GoalPolicy",
              type: "settings",
              badge: "Policy",
            },
            { id: "25", label: "Streak", type: "settings", badge: "Core" },
            {
              id: "26",
              label: "StreakPolicy",
              type: "settings",
              badge: "Policy",
            },
          ],
        },
      ],
    },
    {
      id: "27",
      label: "Program Management",
      type: "folder",
      children: [
        {
          id: "28",
          label: "Programs",
          type: "folder",
          children: [
            { id: "29", label: "Program", type: "folder", badge: "Core" },
            { id: "30", label: "Tier", type: "settings", badge: "Core" },
            {
              id: "31",
              label: "TierPolicy",
              type: "settings",
              badge: "Policy",
            },
          ],
        },
        {
          id: "32",
          label: "Purse Management",
          type: "folder",
          children: [
            { id: "33", label: "Purse", type: "settings", badge: "Core" },
            {
              id: "34",
              label: "PursePolicy",
              type: "settings",
              badge: "Policy",
            },
          ],
        },
        {
          id: "35",
          label: "Partners",
          type: "folder",
          children: [
            { id: "36", label: "Partner", type: "settings", badge: "Core" },
          ],
        },
      ],
    },
    {
      id: "37",
      label: "Transaction & Activity",
      type: "folder",
      children: [
        {
          id: "38",
          label: "Transactions",
          type: "folder",
          children: [
            { id: "39", label: "LineItem", type: "settings", badge: "Core" },
            { id: "40", label: "TenderItem", type: "settings", badge: "Core" },
          ],
        },
        {
          id: "41",
          label: "Activity Tracking",
          type: "folder",
          children: [
            { id: "42", label: "Activity", type: "settings", badge: "Core" },
          ],
        },
      ],
    },
    {
      id: "43",
      label: "Product & Location",
      type: "folder",
      children: [
        {
          id: "44",
          label: "Products",
          type: "folder",
          children: [
            { id: "45", label: "Product", type: "settings", badge: "Core" },
          ],
        },
        {
          id: "46",
          label: "Locations",
          type: "folder",
          children: [
            { id: "47", label: "Location", type: "settings", badge: "Core" },
          ],
        },
      ],
    },
    {
      id: "48",
      label: "Rules & Configuration",
      type: "folder",
      children: [
        {
          id: "49",
          label: "Rules Engine",
          type: "folder",
          children: [
            { id: "50", label: "Rule", type: "settings", badge: "Core" },
            { id: "51", label: "RuleFolder", type: "folder", badge: "Core" },
          ],
        },
        {
          id: "52",
          label: "Custom Data",
          type: "folder",
          children: [
            { id: "53", label: "CustomData", type: "settings", badge: "Core" },
            {
              id: "54",
              label: "CustomExpression",
              type: "settings",
              badge: "Core",
            },
          ],
        },
        {
          id: "55",
          label: "Enumerations",
          type: "folder",
          children: [
            { id: "56", label: "Enum", type: "settings", badge: "Core" },
          ],
        },
      ],
    },
  ];

  const sections = [
    { id: "basic", title: "Basic Tree View" },
    { id: "best-practices", title: "Best Practices" },
    { id: "accessibility", title: "Accessibility" },
  ];

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
        title="Tree View"
        description="Explore hierarchical data with RCX-branded, Material 3-compliant Tree Views. Built with MUI X Tree View Pro for full functionality including expandable nodes, selection, and custom icons."
        icon={<GitBranch />}
      />

      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0 space-y-12">
          {/* Basic Tree View Section */}
          <section id="basic" className="space-y-6">
            <SectionHeader
              title="Default Tree View"
              description="Basic tree view component for displaying hierarchical data with expandable nodes."
            />

            <Card>
              <div className="p-6">
                <div className="flex flex-col gap-8 lg:flex-row">
                  {/* Tree View Demo */}
                  <div className="flex-1">
                    <BasicTreeView
                      data={sampleTreeData}
                      defaultExpanded={["1", "14", "27", "37"]}
                    />
                  </div>
                </div>

                {/* Code Example */}
                <div className="mt-8 space-y-6">
                  <Accordion
                    title="Show Code"
                    variant="code"
                    defaultExpanded={false}
                  >
                    <div className="space-y-4">
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add these imports at the top of your{" "}
                          <code>App.tsx</code> page:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`
import { BasicTreeView, type TreeNode } from '@lm-org/rds';
import { GitBranch } from 'lucide-react';`}
                        />
                      </div>

                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code above the &apos;return&apos; statement
                          in <code>App.tsx</code> page:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`const sampleTreeData: TreeNode[] = [
  {
    id: '1',
    label: 'Member Management',
    type: 'folder',
    children: [
      {
        id: '2',
        label: 'Members',
        type: 'user',
        children: [
          { id: '3', label: 'Account', type: 'settings', badge: 'Core' },
          { id: '4', label: 'Member', type: 'user', badge: 'Core' },
          { id: '5', label: 'User', type: 'user', badge: 'Core' },
          { id: '6', label: 'MemberPreference', type: 'settings', badge: 'Config' },
          { id: '7', label: 'MemberSegment', type: 'folder', badge: 'Group' },
        ],
      },
      {
        id: '8',
        label: 'Identification',
        type: 'folder',
        children: [
          { id: '9', label: 'LoyaltyCard', type: 'settings', badge: 'Core' },
          { id: '10', label: 'LoyaltyID', type: 'settings', badge: 'Core' },
        ],
      },
      {
        id: '11',
        label: 'Segmentation',
        type: 'folder',
        children: [
          { id: '12', label: 'Segment', type: 'folder', badge: 'Core' },
          { id: '13', label: 'DMA', type: 'settings', badge: 'Geo' },
        ],
      },
    ],
  },
  {
    id: '14',
    label: 'Rewards & Offers',
    type: 'folder',
    children: [
      {
        id: '15',
        label: 'Rewards',
        type: 'star',
        children: [
          { id: '16', label: 'Reward', type: 'star', badge: 'Core' },
          { id: '17', label: 'RewardPolicy', type: 'settings', badge: 'Policy' },
          { id: '18', label: 'Badge', type: 'settings', badge: 'Core' },
        ],
      },
      {
        id: '19',
        label: 'Offers & Promotions',
        type: 'folder',
        children: [
          { id: '20', label: 'Offer', type: 'star', badge: 'Core' },
          { id: '21', label: 'Referral', type: 'settings', badge: 'Core' },
        ],
      },
      {
        id: '22',
        label: 'Goals & Streaks',
        type: 'folder',
        children: [
          { id: '23', label: 'Goal', type: 'settings', badge: 'Core' },
          { id: '24', label: 'GoalPolicy', type: 'settings', badge: 'Policy' },
          { id: '25', label: 'Streak', type: 'settings', badge: 'Core' },
          { id: '26', label: 'StreakPolicy', type: 'settings', badge: 'Policy' },
        ],
      },
    ],
  },
  {
    id: '27',
    label: 'Program Management',
    type: 'folder',
    children: [
      {
        id: '28',
        label: 'Programs',
        type: 'folder',
        children: [
          { id: '29', label: 'Program', type: 'folder', badge: 'Core' },
          { id: '30', label: 'Tier', type: 'settings', badge: 'Core' },
          { id: '31', label: 'TierPolicy', type: 'settings', badge: 'Policy' },
        ],
      },
      {
        id: '32',
        label: 'Purse Management',
        type: 'folder',
        children: [
          { id: '33', label: 'Purse', type: 'settings', badge: 'Core' },
          { id: '34', label: 'PursePolicy', type: 'settings', badge: 'Policy' },
        ],
      },
      {
        id: '35',
        label: 'Partners',
        type: 'folder',
        children: [
          { id: '36', label: 'Partner', type: 'settings', badge: 'Core' },
        ],
      },
    ],
  },
  {
    id: '37',
    label: 'Transaction & Activity',
    type: 'folder',
    children: [
      {
        id: '38',
        label: 'Transactions',
        type: 'folder',
        children: [
          { id: '39', label: 'LineItem', type: 'settings', badge: 'Core' },
          { id: '40', label: 'TenderItem', type: 'settings', badge: 'Core' },
        ],
      },
      {
        id: '41',
        label: 'Activity Tracking',
        type: 'folder',
        children: [
          { id: '42', label: 'Activity', type: 'settings', badge: 'Core' },
        ],
      },
    ],
  },
  {
    id: '43',
    label: 'Product & Location',
    type: 'folder',
    children: [
      {
        id: '44',
        label: 'Products',
        type: 'folder',
        children: [
          { id: '45', label: 'Product', type: 'settings', badge: 'Core' },
        ],
      },
      {
        id: '46',
        label: 'Locations',
        type: 'folder',
        children: [
          { id: '47', label: 'Location', type: 'settings', badge: 'Core' },
        ],
      },
    ],
  },
  {
    id: '48',
    label: 'Rules & Configuration',
    type: 'folder',
    children: [
      {
        id: '49',
        label: 'Rules Engine',
        type: 'folder',
        children: [
          { id: '50', label: 'Rule', type: 'settings', badge: 'Core' },
          { id: '51', label: 'RuleFolder', type: 'folder', badge: 'Core' },
        ],
      },
      {
        id: '52',
        label: 'Custom Data',
        type: 'folder',
        children: [
          { id: '53', label: 'CustomData', type: 'settings', badge: 'Core' },
          { id: '54', label: 'CustomExpression', type: 'settings', badge: 'Core' },
        ],
      },
      {
        id: '55',
        label: 'Enumerations',
        type: 'folder',
        children: [
          { id: '56', label: 'Enum', type: 'settings', badge: 'Core' },
        ],
      },
    ],
  },
];`}
                        />
                      </div>

                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code inside your page, between the{" "}
                          <code>&lt;ThemeProvider&gt;</code> tags:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`<div className="p-6 mx-auto space-y-12 max-w-7xl">
  <div className="flex items-center gap-4">
    <div className="p-3 rounded-2xl bg-[--md-sys-color-primary-container]">
      <GitBranch className="w-8 h-8 text-[--md-sys-color-primary]" />
    </div>
    <div>
      <h1 className="text-display-medium font-medium text-[--md-sys-color-on-surface]">
        Tree View
      </h1>
      <p className="text-lg text-[--md-sys-color-on-surface-variant] mt-2">
        Explore hierarchical data with RCX-branded, Material 3-compliant Tree Views.
      </p>
    </div>
  </div>

  <div className="space-y-6">
    <h2 className="text-3xl font-bold text-[--md-sys-color-on-surface] mb-4">
      Default Tree View
    </h2>
    
    <div className="bg-[--md-sys-color-surface] rounded-xl border border-[--md-sys-color-outline-variant] overflow-hidden">
      <div className="p-6">
        <div className="flex flex-col gap-8 lg:flex-row">
          <div className="flex-1">
            <BasicTreeView
              data={sampleTreeData}
              defaultExpanded={['1', '14', '27', '37']}
              onNodeSelect={(nodeId) => console.log('Selected:', nodeId)}
              onNodeToggle={(nodeIds) => console.log('Expanded:', nodeIds)}
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</div>`}
                        />
                      </div>
                    </div>
                  </Accordion>
                </div>
              </div>
            </Card>
          </section>

          {/* Best Practices Section */}
          <section id="best-practices" className="space-y-6">
            <SectionHeader
              title="Best Practices"
              description="Guidelines for implementing tree views with proper hierarchy and user experience."
            />
            <BestPractices
              doItems={[
                { text: "Use clear, descriptive labels for tree nodes" },
                {
                  text: "Limit nesting depth to 3-4 levels for better usability",
                },
                { text: "Provide visual feedback for interactive elements" },
                { text: "Use consistent iconography throughout the tree" },
                { text: "Include loading states for dynamic tree data" },
                { text: "Provide search functionality for large trees" },
                { text: "Consider lazy loading for deep tree structures" },
                {
                  text: "Include expand/collapse all functionality when appropriate",
                },
              ]}
              dontItems={[
                { text: "Don't create overly deep nesting structures" },
                { text: "Don't use unclear or ambiguous node labels" },
                { text: "Don't forget keyboard navigation support" },
                { text: "Don't ignore loading states for dynamic content" },
                { text: "Don't use inconsistent icons or styling" },
                { text: "Don't overload trees with too many nodes at once" },
              ]}
            />
          </section>

          {/* Accessibility Section */}
          <section id="accessibility" className="space-y-6">
            <AccessibilitySection
              componentName="Tree View"
              keyboardShortcuts={[
                { key: "ArrowDown", description: "Move down" },
                { key: "ArrowUp", description: "Move up" },
                { key: "ArrowRight", description: "Expand node" },
                { key: "ArrowLeft", description: "Collapse node" },
                { key: "Enter", description: "Select node" },
              ]}
              additionalNotes={[
                "Full keyboard navigation support (Arrow keys, Enter, Space, Home, End)",
                "Proper ARIA labels and roles for tree structure",
                "Screen reader announcements for expand/collapse actions",
                "High contrast support with Material 3 color tokens",
                "Focus indicators for keyboard users",
                "Semantic HTML structure with proper tree roles",
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Toaster",
              path: "/docs/components/toaster",
            }}
            nextPage={{
              title: "Component Preview",
              path: "/docs/components/component-preview",
            }}
          />
        </div>

        <div className="hidden w-64 shrink-0 3xl:block">
          <OnThisPage sections={sections} />
        </div>
      </div>
    </div>
  );
};

export default TreeViewPage;
