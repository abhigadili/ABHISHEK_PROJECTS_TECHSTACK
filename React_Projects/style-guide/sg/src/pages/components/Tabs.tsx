import {
  BarChart3,
  Bell,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Settings,
  User,
  Users,
} from "lucide-react";
import React, { useState, useEffect } from "react";

import AccessibilitySection from "../../components/AccessibilitySection";
import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion } from "../../components/common/Accordion";
import { Badge } from "../../components/common/Badge";
import { Box } from "../../components/common/Box";
import { Card } from "../../components/common/Card";
import { Paper } from "../../components/common/Paper";
import { SectionHeader } from "../../components/common/SectionHeader";
import {
  StyledTab,
  StyledTabs,
  Tab,
  TabPanel,
  Tabs,
} from "../../components/common/Tabs";
import { TypographyComponent as Typography } from "../../components/common/Typography";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";

const TabsPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [_primaryTabValue, _setPrimaryTabValue] = useState(0);
  const [_secondaryTabValue, _setSecondaryTabValue] = useState(0);
  const [_dashboardTabValue, _setDashboardTabValue] = useState(0);
  const [_portfolioTabValue, _setPortfolioTabValue] = useState(0);
  const [_settingsTabValue, _setSettingsTabValue] = useState(0);
  const [_contactTabValue, _setContactTabValue] = useState(0);
  const [scrollableTabValue, setScrollableTabValue] = useState(0);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto max-w-7xl">
      <div className="flex flex-col gap-8 2xl:flex-row">
        <div className="flex-1 min-w-0">
          <PageHeader
            title="Tabs"
            description="Enhanced tab components with meaningful variants following Material Design 3 guidelines. Organize content into sections and provide intuitive navigation."
            icon={<LayoutDashboard />}
          />

          {/* Normal Tabs */}
          <section id="normal-tabs" className="mb-8 pt-8">
            <SectionHeader title="Variants" variant="h2" />
            <Card className="mb-12">
              <div className="p-6">
                <div className="mb-6">
                  <SectionHeader
                    title="Normal Tabs"
                    description="Basic tabs without icons, scrollable by default for simple navigation."
                  />
                </div>

                <Paper
                  elevation={0}
                  sx={{ bgcolor: "var(--md-sys-color-surface)" }}
                >
                  <Tabs
                    value={tabValue}
                    onChange={(_, newValue) => setTabValue(newValue)}
                    sx={StyledTabs.scrollable}
                    variant="scrollable"
                    scrollButtons="auto"
                    allowScrollButtonsMobile
                    aria-label="Main navigation tabs"
                    role="tablist"
                  >
                    <Tab
                      label="Dashboard"
                      sx={StyledTab.primary}
                      aria-label="Dashboard tab"
                    />
                    <Tab
                      label="Analytics"
                      sx={StyledTab.primary}
                      aria-label="Analytics tab"
                    />
                    <Tab
                      label="Users"
                      sx={StyledTab.primary}
                      aria-label="Users management tab"
                    />
                    <Tab
                      label="Settings"
                      sx={StyledTab.primary}
                      aria-label="Settings configuration tab"
                    />
                    <Tab
                      label="Reports"
                      sx={StyledTab.primary}
                      aria-label="Reports and analytics tab"
                    />
                    <Tab
                      label="Notifications"
                      sx={StyledTab.primary}
                      aria-label="Notifications center tab"
                    />
                    <Tab
                      label="Profile"
                      sx={StyledTab.primary}
                      aria-label="User profile tab"
                    />
                    <Tab
                      label="Help"
                      sx={StyledTab.primary}
                      aria-label="Help and support tab"
                    />
                  </Tabs>

                  <TabPanel value={tabValue} index={0}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Dashboard Overview
                      </Typography>
                      <Typography color="text.secondary">
                        Welcome to your main dashboard. Here you can view key
                        metrics, recent activity, and quick actions.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={tabValue} index={1}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Analytics & Reports
                      </Typography>
                      <Typography color="text.secondary">
                        View detailed analytics, reports, and insights. You have
                        4 new reports ready for review.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={tabValue} index={2}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        User Management
                      </Typography>
                      <Typography color="text.secondary">
                        Manage user accounts, permissions, and access controls
                        for your organization.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={tabValue} index={3}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Settings & Configuration
                      </Typography>
                      <Typography color="text.secondary">
                        Configure system settings, preferences, and application
                        behavior.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={tabValue} index={4}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Reports & Analytics
                      </Typography>
                      <Typography color="text.secondary">
                        Generate and view comprehensive reports and analytics
                        data.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={tabValue} index={5}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Notifications Center
                      </Typography>
                      <Typography color="text.secondary">
                        Manage and view all system notifications and alerts.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={tabValue} index={6}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        User Profile
                      </Typography>
                      <Typography color="text.secondary">
                        View and edit your personal profile information and
                        preferences.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={tabValue} index={7}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Help & Support
                      </Typography>
                      <Typography color="text.secondary">
                        Access help documentation, tutorials, and support
                        resources.
                      </Typography>
                    </Box>
                  </TabPanel>
                </Paper>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="space-y-4">
                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add these imports at the top of your{" "}
                        <code>App.tsx</code> page:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`import React, { useState } from 'react';
import { TabPanel, StyledTabs, StyledTab, Tabs, Tab } from '@lm-org/rds';
import { TypographyComponent as Typography } from '@lm-org/rds';
import { Box } from '@lm-org/rds';
import { Paper } from '@lm-org/rds';
import { Badge } from '@lm-org/rds';`}
                      />
                    </div>
                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add this code above the &apos;return&apos; statement in{" "}
                        <code>App.tsx</code> page:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`const [tabValue, setTabValue] = useState(0);`}
                      />
                    </div>
                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add this code inside your page, between your{" "}
                        <code>&lt;ThemeProvider&gt;</code> tags:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`<Paper elevation={0} sx={{ bgcolor: "var(--md-sys-color-surface)" }}>
  <Tabs
    value={tabValue}
    onChange={(_, newValue) => setTabValue(newValue)}
    sx={StyledTabs.scrollable}
    variant="scrollable"
    scrollButtons="auto"
    allowScrollButtonsMobile
    aria-label="Main navigation tabs"
    role="tablist"
  >
    <Tab label="Dashboard" sx={StyledTab.primary} aria-label="Dashboard tab" />
    <Tab label="Analytics" sx={StyledTab.primary} aria-label="Analytics tab" />
    <Tab label="Users" sx={StyledTab.primary} aria-label="Users management tab" />
    <Tab label="Settings" sx={StyledTab.primary} aria-label="Settings configuration tab" />
    <Tab label="Reports" sx={StyledTab.primary} aria-label="Reports and analytics tab" />
    <Tab label="Notifications" sx={StyledTab.primary} aria-label="Notifications center tab" />
    <Tab label="Profile" sx={StyledTab.primary} aria-label="User profile tab" />
    <Tab label="Help" sx={StyledTab.primary} aria-label="Help and support tab" />
  </Tabs>

  <TabPanel value={tabValue} index={0}>
    <Box sx={{ p: 3, borderRadius: 2 }}>
      <Typography variant="h6" gutterBottom>
        Dashboard Overview
      </Typography>
      <Typography color="text.secondary">
        Welcome to your main dashboard. Here you can view key metrics, recent activity, and quick actions.
      </Typography>
    </Box>
  </TabPanel>

  <TabPanel value={tabValue} index={1}>
    <Box sx={{ p: 3, borderRadius: 2 }}>
      <Typography variant="h6" gutterBottom>
        Analytics & Reports
      </Typography>
      <Typography color="text.secondary">
        View detailed analytics, reports, and insights. You have 4 new reports ready for review.
      </Typography>
    </Box>
  </TabPanel>

  <TabPanel value={tabValue} index={2}>
    <Box sx={{ p: 3, borderRadius: 2 }}>
      <Typography variant="h6" gutterBottom>
        User Management
      </Typography>
      <Typography color="text.secondary">
        Manage user accounts, permissions, and access controls for your organization.
      </Typography>
    </Box>
  </TabPanel>

  <TabPanel value={tabValue} index={3}>
    <Box sx={{ p: 3, borderRadius: 2 }}>
      <Typography variant="h6" gutterBottom>
        Settings & Configuration
      </Typography>
      <Typography color="text.secondary">
        Configure system settings, preferences, and application behavior.
      </Typography>
    </Box>
  </TabPanel>

  <TabPanel value={tabValue} index={4}>
    <Box sx={{ p: 3, borderRadius: 2 }}>
      <Typography variant="h6" gutterBottom>
        Reports & Analytics
      </Typography>
      <Typography color="text.secondary">
        Generate and view comprehensive reports and analytics data.
      </Typography>
    </Box>
  </TabPanel>

  <TabPanel value={tabValue} index={5}>
    <Box sx={{ p: 3, borderRadius: 2 }}>
      <Typography variant="h6" gutterBottom>
        Notifications Center
      </Typography>
      <Typography color="text.secondary">
        Manage and view all system notifications and alerts.
      </Typography>
    </Box>
  </TabPanel>

  <TabPanel value={tabValue} index={6}>
    <Box sx={{ p: 3, borderRadius: 2 }}>
      <Typography variant="h6" gutterBottom>
        User Profile
      </Typography>
      <Typography color="text.secondary">
        View and edit your personal profile information and preferences.
      </Typography>
    </Box>
  </TabPanel>

  <TabPanel value={tabValue} index={7}>
    <Box sx={{ p: 3, borderRadius: 2 }}>
      <Typography variant="h6" gutterBottom>
        Help & Support
      </Typography>
      <Typography color="text.secondary">
        Access help documentation, tutorials, and support resources.
      </Typography>
    </Box>
  </TabPanel>
</Paper>`}
                      />
                    </div>
                  </div>
                </Accordion>
              </div>
            </Card>
          </section>

          {/* Tabs with Icons */}
          <section id="tabs-with-icons" className="mb-8">
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader
                  title="Tabs with Icons"
                  description="Tabs with icons for enhanced visual recognition, scrollable by default."
                />

                <Paper
                  elevation={0}
                  sx={{ bgcolor: "var(--md-sys-color-surface)" }}
                >
                  <Tabs
                    value={scrollableTabValue}
                    onChange={(_, newValue) => setScrollableTabValue(newValue)}
                    sx={StyledTabs.scrollable}
                    variant="scrollable"
                    scrollButtons="auto"
                    allowScrollButtonsMobile
                    aria-label="Main navigation tabs"
                    role="tablist"
                  >
                    <Tab
                      icon={<LayoutDashboard />}
                      label="Dashboard"
                      iconPosition="start"
                      sx={StyledTab.primary}
                      aria-label="Dashboard tab"
                    />
                    <Tab
                      icon={
                        <Badge content={4} color="primary">
                          <BarChart3 />
                        </Badge>
                      }
                      label="Analytics"
                      iconPosition="start"
                      sx={StyledTab.primary}
                      aria-label="Analytics tab with 4 new reports"
                    />
                    <Tab
                      icon={<Users />}
                      label="Users"
                      iconPosition="start"
                      sx={StyledTab.primary}
                      aria-label="Users management tab"
                    />
                    <Tab
                      icon={<Settings />}
                      label="Settings"
                      iconPosition="start"
                      sx={StyledTab.primary}
                      aria-label="Settings configuration tab"
                    />
                    <Tab
                      icon={<FileText />}
                      label="Reports"
                      iconPosition="start"
                      sx={StyledTab.primary}
                      aria-label="Reports and analytics tab"
                    />
                    <Tab
                      icon={<Bell />}
                      label="Notifications"
                      iconPosition="start"
                      sx={StyledTab.primary}
                      aria-label="Notifications center tab"
                    />
                    <Tab
                      icon={<User />}
                      label="Profile"
                      iconPosition="start"
                      sx={StyledTab.primary}
                      aria-label="User profile tab"
                    />
                    <Tab
                      icon={<HelpCircle />}
                      label="Help"
                      iconPosition="start"
                      sx={StyledTab.primary}
                      aria-label="Help and support tab"
                    />
                  </Tabs>

                  <TabPanel value={scrollableTabValue} index={0}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Dashboard Overview
                      </Typography>
                      <Typography color="text.secondary">
                        Welcome to your main dashboard. Here you can view key
                        metrics, recent activity, and quick actions.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={scrollableTabValue} index={1}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Analytics & Reports
                      </Typography>
                      <Typography color="text.secondary">
                        View detailed analytics, reports, and insights. You have
                        4 new reports ready for review.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={scrollableTabValue} index={2}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        User Management
                      </Typography>
                      <Typography color="text.secondary">
                        Manage user accounts, permissions, and access controls
                        for your organization.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={scrollableTabValue} index={3}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        System Settings
                      </Typography>
                      <Typography color="text.secondary">
                        Configure system preferences, integrations, and general
                        application settings.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={scrollableTabValue} index={4}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Reports
                      </Typography>
                      <Typography color="text.secondary">
                        Generate and view detailed reports and analytics.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={scrollableTabValue} index={5}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Notifications
                      </Typography>
                      <Typography color="text.secondary">
                        Manage your notification preferences and view recent
                        alerts.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={scrollableTabValue} index={6}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Profile
                      </Typography>
                      <Typography color="text.secondary">
                        Update your profile information and account settings.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={scrollableTabValue} index={7}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Help
                      </Typography>
                      <Typography color="text.secondary">
                        Access documentation, tutorials, and support resources.
                      </Typography>
                    </Box>
                  </TabPanel>
                </Paper>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="space-y-4">
                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add these imports at the top of your{" "}
                        <code>App.tsx</code> page:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`import React, { useState } from 'react';
import { TabPanel, StyledTabs, StyledTab, Tabs, Tab } from '@lm-org/rds';
import { TypographyComponent as Typography } from '@lm-org/rds';
import { Box } from '@lm-org/rds';
import { Paper } from '@lm-org/rds';
import { Badge } from '@lm-org/rds';
import { LayoutDashboard, BarChart3, Users, Settings, Bell, FileText, User, HelpCircle } from 'lucide-react';`}
                      />
                    </div>
                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add this code above the &apos;return&apos; statement in{" "}
                        <code>App.tsx</code> page:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`const [scrollableTabValue, setScrollableTabValue] = useState(0);`}
                      />
                    </div>
                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add this code inside your page, between the{" "}
                        <code>&lt;ThemeProvider&gt;</code> tags:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`<Paper
                elevation={0}
                sx={{ bgcolor: "var(--md-sys-color-surface)" }}
              >
                <Tabs
                  value={scrollableTabValue}
                  onChange={(_, newValue) => setScrollableTabValue(newValue)}
                  sx={StyledTabs.scrollable}
                  variant="scrollable"
                  scrollButtons="auto"
                  allowScrollButtonsMobile
                  aria-label="Main navigation tabs"
                  role="tablist"
                >
                    <Tab
                      icon={<LayoutDashboard />}
                      label="Dashboard"
                      iconPosition="start"
                      sx={StyledTab.primary}
                      aria-label="Dashboard tab"
                    />
                    <Tab
                      icon={
                        <Badge content={4} color="primary">
                          <BarChart3 />
                        </Badge>
                      }
                      label="Analytics"
                      iconPosition="start"
                      sx={StyledTab.primary}
                      aria-label="Analytics tab with 4 new reports"
                    />
                    <Tab
                      icon={<Users />}
                      label="Users"
                      iconPosition="start"
                      sx={StyledTab.primary}
                      aria-label="Users management tab"
                    />
                    <Tab
                      icon={<Settings />}
                      label="Settings"
                      iconPosition="start"
                      sx={StyledTab.primary}
                      aria-label="Settings configuration tab"
                    />
                    <Tab
                      icon={<FileText />}
                      label="Reports"
                      iconPosition="start"
                      sx={StyledTab.primary}
                      aria-label="Reports and analytics tab"
                    />
                    <Tab
                      icon={<Bell />}
                      label="Notifications"
                      iconPosition="start"
                      sx={StyledTab.primary}
                      aria-label="Notifications center tab"
                    />
                    <Tab
                      icon={<User />}
                      label="Profile"
                      iconPosition="start"
                      sx={StyledTab.primary}
                      aria-label="User profile tab"
                    />
                    <Tab
                      icon={<HelpCircle />}
                      label="Help"
                      iconPosition="start"
                      sx={StyledTab.primary}
                      aria-label="Help and support tab"
                    />
                </Tabs>

                <TabPanel value={scrollableTabValue} index={0}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Dashboard Overview
                      </Typography>
                      <Typography color="text.secondary">
                        Welcome to your main dashboard. Here you can view key
                        metrics, recent activity, and quick actions.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={scrollableTabValue} index={1}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Analytics & Reports
                      </Typography>
                      <Typography color="text.secondary">
                        View detailed analytics, reports, and insights. You have 4
                        new reports ready for review.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={scrollableTabValue} index={2}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        User Management
                      </Typography>
                      <Typography color="text.secondary">
                        Manage user accounts, permissions, and access controls for
                        your organization.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={scrollableTabValue} index={3}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        System Settings
                      </Typography>
                      <Typography color="text.secondary">
                        Configure system preferences, integrations, and general
                        application settings.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={scrollableTabValue} index={4}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Reports
                      </Typography>
                      <Typography color="text.secondary">
                        Generate and view detailed reports and analytics.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={scrollableTabValue} index={5}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Notifications
                      </Typography>
                      <Typography color="text.secondary">
                        Manage your notification preferences and view recent alerts.
                      </Typography>
                    </Box>
                  </TabPanel>

                  <TabPanel value={scrollableTabValue} index={6}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Profile
                      </Typography>
                  <Typography color="text.secondary">
                        Update your profile information and account settings.
                  </Typography>
                    </Box>
                </TabPanel>

                  <TabPanel value={scrollableTabValue} index={7}>
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 1,
                      }}
                  >
                      <Typography variant="h6" gutterBottom>
                        Help
                      </Typography>
                    <Typography color="text.secondary">
                        Access documentation, tutorials, and support resources.
                    </Typography>
                    </Box>
                  </TabPanel>
              </Paper>`}
                      />
                    </div>
                  </div>
                </Accordion>
              </div>
            </Card>
          </section>

          {/* Best Practices */}
          <section className="mb-12">
            <SectionHeader
              title="Best Practices"
              description="Guidelines for implementing tabs with proper navigation and user experience."
            />
            <BestPractices
              doItems={[
                {
                  text: "Use clear, concise labels that describe the content in each tab. Include icons when they enhance understanding.",
                },
                {
                  text: "Group related content together and ensure tabs represent the same level of hierarchy.",
                },
                {
                  text: "Use primary tabs for main navigation and secondary tabs for sub-navigation within sections.",
                },
                {
                  text: "Implement proper keyboard navigation and focus management for accessibility.",
                },
                {
                  text: "Use scrollable tabs when you have many options, especially on mobile devices.",
                },
                {
                  text: "Consider using badges or indicators to show important information like notifications or counts.",
                },
                {
                  text: "Maintain visual consistency across your application by using consistent tab styling.",
                },
                {
                  text: "Test your tab interface on different screen sizes to ensure proper responsive behavior.",
                },
              ]}
              dontItems={[
                {
                  text: "Don't use too many tabs (more than 7) as it can overwhelm users and hurt usability.",
                },
                {
                  text: "Don't nest tabs within tabs as it creates complex navigation that confuses users.",
                },
                {
                  text: "Don't use tabs for unrelated content that should be in separate sections or pages.",
                },
                {
                  text: "Don't hide critical functionality behind tabs that users need immediate access to.",
                },
                {
                  text: "Don't use inconsistent styling or behavior across different tab implementations.",
                },
                {
                  text: "Don't forget to provide proper loading states when tab content takes time to load.",
                },
                {
                  text: "Don't use tabs for linear processes - use steppers or wizards instead.",
                },
                {
                  text: "Don't make tabs too narrow on desktop or too wide on mobile devices.",
                },
              ]}
            />
          </section>
          {/* Accessibility */}
          <section id="accessibility" className="mb-12">
            <AccessibilitySection
              componentName="Tabs"
              overrideDefaultShortcuts={true}
              keyboardShortcuts={[
                { key: "Arrow Left", description: "Navigate to previous tab" },
                { key: "Arrow Right", description: "Navigate to next tab" },
                { key: "Enter", description: "Activate selected tab" },
                { key: "Space", description: "Activate selected tab" },
              ]}
              ariaLabels={[
                "Use alt text for tab images",
                "Provide aria-label for tab labels",
              ]}
              screenReaderFeatures={[
                "Alternative text describes the tab",
                "Status indicators are announced",
              ]}
              additionalNotes={[
                "Provide fallback for failed tab images",
                "Make status indicators distinguishable without color alone",
              ]}
            />
          </section>
          <PageNavigation
            previousPage={{
              title: "Steppers",
              path: "/docs/components/steppers",
            }}
            nextPage={{
              title: "Toaster",
              path: "/docs/components/toaster",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default TabsPage;
