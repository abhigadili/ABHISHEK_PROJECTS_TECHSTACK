import {
  BadgeCheck,
  Check,
  Crown,
  Gift,
  Heart,
  Info,
  Layout,
  MoreVertical,
  Settings,
  Star,
  TrendingUp,
  Type,
  Wallet,
  X,
} from "lucide-react";
import React, { useState, useEffect } from "react";

import { AccessibilitySection } from "../../components/AccessibilitySection";
import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion } from "../../components/common/Accordion/Accordion";
import { Button } from "../../components/common/Button/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/common/Card/Card";
import { SectionHeader } from "../../components/common/SectionHeader";
import { Tooltip } from "../../components/common/Tooltip/Tooltip";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";

const Cards: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  // Sample member data
  const memberData = {
    name: "John Smith",
    tier: "Gold",
    points: 2500,
    pointsToNextTier: 1500,
    streak: {
      current: 5,
      best: 12,
      rewards: ["10% Bonus", "25 Extra Points"],
    },
    recentActivity: [
      { date: "2024-03-15", type: "Purchase", points: 150 },
      { date: "2024-03-14", type: "Review", points: 50 },
    ],
    stats: {
      totalPoints: 12500,
      rewardsRedeemed: 8,
      averageSpend: 75.5,
      visitFrequency: "2.5 times/week",
    },
  };

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
        title="Cards"
        description="Cards contain content and actions about a single subject in loyalty applications."
        icon={<Layout />}
      />

      <div className="flex flex-col gap-8 2xl:flex-row">
        <div className="flex-1 min-w-0">
          {/* Basic Cards */}
          <section className="mb-12">
            <SectionHeader title="Variants" variant="h2" />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {/* Outlined Card */}
              <Card>
                <CardContent>
                  <SectionHeader
                    title="Outlined Card"
                    description="Use for simple, lightweight content or when grouping related information."
                  />
                  <CardDescription className="mt-5">
                    Card with an outline border.
                  </CardDescription>
                </CardContent>
              </Card>
              {/* Filled Card */}
              <Card sx={{ bgcolor: "var(--md-sys-color-surface-container-highest) !important" }}>
                <CardContent>
                  <SectionHeader
                    title="Filled Card"
                    description="Use for emphasis or to highlight important content."
                  />
                  <CardDescription className="mt-5">
                    Card with a filled background color.
                  </CardDescription>
                </CardContent>
              </Card>

              {/* Interactive Card */}
              <Card
                sx={{
                  cursor: "pointer",
                  "&:hover": {
                    bgcolor: "var(--md-sys-color-surface-container-high)",
                  },
                  transition: "background-color 0.3s",
                }}
              >
                <CardContent>
                  <div className="flex justify-between mb-4">
                    <SectionHeader
                      title="Interactive Card"
                      description="Use when the card contains actions or is clickable."
                    />
                  </div>
                  <CardDescription>
                    Card with interactive elements and hover state.
                  </CardDescription>
                </CardContent>
              </Card>

              {/* Card with Actions */}
              <Card>
                <CardContent>
                  <SectionHeader
                    title="Card with Actions"
                    description="Use when the card includes primary/primary actions."
                  />
                  <CardDescription className="mb-4">
                    Card with action buttons.
                  </CardDescription>
                  <div className="flex justify-end gap-2 mt-10">
                    <Button variant="text">Cancel</Button>
                    <Button variant="filled">Confirm</Button>
                  </div>
                </CardContent>
              </Card>

              {/* Card with Header */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between w-full">
                    <div className="flex gap-2">
                      <span className="text-title-large font-semibold text-[--md-sys-color-on-surface]">
                        Card with Header
                      </span>
                      <Tooltip
                        title="Use for cards that need a title, icon, or actions in the header."
                        className="mt-1.5"
                      >
                        <Info className="w-4 h-4 text-[--md-sys-color-on-surface-variant] cursor-help" />
                      </Tooltip>
                    </div>
                    <Button
                      variant="text"
                      size="icon"
                      aria-label="More options"
                    >
                      <MoreVertical className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                    Card with a distinct header section.
                  </p>
                </CardContent>
              </Card>
            </div>
            <Accordion
              title="Show Code"
              variant="code"
              defaultExpanded={false}
              className="mt-4"
            >
              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add these imports at the top of your <code>App.tsx</code> page:
              </div>
              <CodeBlock
                language="tsx"
                code={`import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@lm-org/rds';
import { MoreVertical } from 'lucide-react';
import { useState } from 'react';
`}
              />
              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add this code above the &apos;return&apos; statement in{" "}
                <code>App.tsx</code> page:
              </div>
              <CodeBlock
                language="tsx"
                code={`const [liked, setLiked] = useState(false);`}
              />

              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add this code inside your page, between the{" "}
                <code>&lt;ThemeProvider&gt;</code> tags:
              </div>
              <CodeBlock
                language="tsx"
                code={`<div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2 lg:grid-cols-3">
  {/* Outlined Card */}
  <Card tabIndex={0}>
    <CardContent>
      <div className="flex gap-2">
        <CardTitle>Outlined Card</CardTitle>

      </div>
      <CardDescription className="mt-5">
        Card with an outline border.
      </CardDescription>
    </CardContent>
  </Card>
  {/* Filled Card */}
  <Card tabIndex={0} sx={{ bgcolor: 'var(--md-sys-color-surface-container)' }}>
    <CardContent>
      <div className="flex gap-2">
        <CardTitle>Filled Card</CardTitle>

      </div>
      <CardDescription className="mt-5">
        Card with a filled background color.
      </CardDescription>
    </CardContent>
  </Card>

  {/* Interactive Card */}
  <Card
    tabIndex={0} 
    role="button" 
    aria-pressed={liked}
    onClick={() => setLiked(!liked)} 
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setLiked((prev) => !prev);
      }
    }}
    sx={{
      cursor: 'pointer',
      outline: 'none',
      '&:focus': {
        boxShadow: '0 0 0 2px var(--md-sys-color-primary)', 
      },
      '&:hover': {
        bgcolor: 'var(--md-sys-color-surface-container-high)',
      },
      transition: 'background-color 0.3s',
    }}
  >
    <CardContent>
      <div className="flex justify-between">
        <div className="flex gap-2">
          <CardTitle>Interactive Card</CardTitle>
        </div>
      </div>
      <CardDescription>
        Card with interactive elements and hover/keyboard state.
      </CardDescription>
    </CardContent>
  </Card>


  {/* Card with Actions */}
  <Card tabIndex={0}>
    <CardContent>
      <div className="flex gap-2">
        <CardTitle>Card with Actions</CardTitle>

      </div>
      <CardDescription className="mb-4">
        Card with action buttons.
      </CardDescription>
      <div className="flex justify-end gap-2 mt-10">
        <Button variant="text" tabIndex={0} className="focus:!bg-[#D6E3F3]">Cancel</Button>
        <Button variant="filled" tabIndex={0}>Confirm</Button>
      </div>
    </CardContent>
  </Card>

  {/* Card with Header */}
  <Card tabIndex={0}>
    <CardHeader>
      <div className='flex items-center justify-between w-full'>
        <div className="flex gap-2">
          <span className="text-title-large font-semibold text-[--md-sys-color-on-surface]">Card with Header</span>
        </div>
        <Button
          variant="text"
          size="icon"
          aria-label="More options"
        >
          <MoreVertical className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
        </Button>
      </div>
    </CardHeader>
    <CardContent>
      <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
        Card with a distinct header section.
      </p>
    </CardContent>
  </Card>
</div>`}
              />
            </Accordion>
          </section>

          {/* Interactive Cards with Hover Effects */}
          <section className="mb-12">
            <h2 className="text-headline-medium font-semibold text-[--md-sys-color-on-surface] mb-6">
              Interactive Cards
            </h2>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
              {/* Hover Zoom Card */}
              <Card className="cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-elevation-3">
                <CardContent>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-primary-container] flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-[--md-sys-color-primary]" />
                    </div>
                    <div>
                      <CardTitle>Hover to Zoom</CardTitle>
                      <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                        Interactive Card
                      </p>
                    </div>
                  </div>
                  <CardDescription>
                    This card has a subtle zoom effect on hover, providing
                    visual feedback to users.
                  </CardDescription>
                </CardContent>
              </Card>

              {/* Hover with Icon Animation */}
              <Card className="cursor-pointer transition-all duration-300 hover:shadow-elevation-2 group">
                <CardContent>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-secondary-container] flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Heart className="w-6 h-6 text-[--md-sys-color-secondary]" />
                    </div>
                    <div>
                      <CardTitle>Icon Animation</CardTitle>
                      <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                        Subtle Effects
                      </p>
                    </div>
                  </div>
                  <CardDescription>
                    The icon scales slightly on hover while the card gets
                    elevated shadow.
                  </CardDescription>
                </CardContent>
              </Card>

              {/* Hover with Background Change */}
              <Card className="cursor-pointer transition-all duration-300 hover:!bg-[--md-sys-color-surface-container] group">
                <CardContent>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-success-container] flex items-center justify-center">
                      <Gift className="w-6 h-6 text-[--md-sys-color-success]" />
                    </div>
                    <div>
                      <CardTitle className="transition-colors">
                        Background Change
                      </CardTitle>
                      <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                        Color Transition
                      </p>
                    </div>
                  </div>
                  <CardDescription>
                    The background color changes subtly on hover with smooth
                    transitions.
                  </CardDescription>
                </CardContent>
              </Card>
            </div>

            <Accordion title="Show Code" variant="code" defaultExpanded={false}>
              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add these imports at the top of your <code>App.tsx</code> page:
              </div>
              <CodeBlock
                language="tsx"
                code={`import { Card, CardContent, CardDescription, CardTitle } from '@lm-org/rds';
import { TrendingUp, Heart, Gift } from 'lucide-react';`}
              />
              <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                Add this code inside your page, between the{" "}
                <code>&lt;ThemeProvider&gt;</code> tags:
              </div>
              <CodeBlock
                language="tsx"
                code={`<div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8 p-6">
  {/* Hover Zoom Card */}
  <Card className="cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-elevation-3">
    <CardContent>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-primary-container] flex items-center justify-center">
          <TrendingUp className="w-6 h-6 text-[--md-sys-color-primary]" />
        </div>
        <div>
          <CardTitle>Hover to Zoom</CardTitle>
          <p className="text-body-small text-[--md-sys-color-on-surface-variant]">Interactive Card</p>
        </div>
      </div>
      <CardDescription>
        This card has a subtle zoom effect on hover, providing visual feedback to users.
      </CardDescription>
    </CardContent>
  </Card>

  {/* Hover with Icon Animation */}
  <Card className="cursor-pointer transition-all duration-300 hover:shadow-elevation-2 group">
    <CardContent>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-secondary-container] flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
          <Heart className="w-6 h-6 text-[--md-sys-color-secondary]" />
        </div>
        <div>
          <CardTitle>Icon Animation</CardTitle>
          <p className="text-body-small text-[--md-sys-color-on-surface-variant]">Subtle Effects</p>
        </div>
      </div>
      <CardDescription>
        The icon scales slightly on hover while the card gets elevated shadow.
      </CardDescription>
    </CardContent>
  </Card>
  {/* Hover with Background change */}
  <Card className="cursor-pointer transition-all duration-300 hover:!bg-[--md-sys-color-surface-container] group">
    <CardContent>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-success-container] flex items-center justify-center">
          <Gift className="w-6 h-6 text-[--md-sys-color-success]" />
        </div>
        <div>
          <CardTitle className="transition-colors">
            Background Change
          </CardTitle>
          <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
            Color Transition
          </p>
        </div>
      </div>
      <CardDescription>
        The background color changes subtly on hover with smooth
        transitions.
      </CardDescription>
    </CardContent>
  </Card>
</div>`}
              />
            </Accordion>
          </section>

          {/* Dashboard Examples */}
          <section className="mb-4">
            <h2 className="text-headline-medium font-semibold text-[--md-sys-color-on-surface] mb-6">
              Dashboard Examples
            </h2>

            {/* Quick Stats Row */}
            <div className="grid grid-cols-1 gap-6 mb-6 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardContent>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-primary-container] flex items-center justify-center">
                      <Star className="w-6 h-6 text-[--md-sys-color-primary]" />
                    </div>
                    <div>
                      <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                        Total Points
                      </p>
                      <p className="text-headline-medium font-semibold text-[--md-sys-color-on-surface]">
                        {memberData.stats.totalPoints}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-primary-container] flex items-center justify-center">
                      <Gift className="w-6 h-6 text-[--md-sys-color-primary]" />
                    </div>
                    <div>
                      <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                        Rewards Redeemed
                      </p>
                      <p className="text-headline-medium font-semibold text-[--md-sys-color-on-surface]">
                        {memberData.stats.rewardsRedeemed}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-primary-container] flex items-center justify-center">
                      <Wallet className="w-6 h-6 text-[--md-sys-color-primary]" />
                    </div>
                    <div>
                      <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                        Average Spend
                      </p>
                      <p className="text-headline-medium font-semibold text-[--md-sys-color-on-surface]">
                        ${memberData.stats.averageSpend}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Dashboard Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
              {/* Large Points Overview Card */}
              <Card className="lg:col-span-3">
                <CardHeader
                  icon={
                    <TrendingUp className="w-6 h-6 text-[--md-sys-color-primary]" />
                  }
                >
                  <div className="flex justify-between w-full">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="text-title-large font-semibold text-[--md-sys-color-on-surface]">
                          Points Overview
                        </span>
                      </div>
                      <div className="text-body-small text-[--md-sys-color-on-surface-variant]">
                        Last 30 days activity
                      </div>
                    </div>
                    <Button
                      variant="text"
                      size="icon"
                      aria-label="More options"
                      className="mt-5"
                    >
                      <MoreVertical className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                          Total Points
                        </p>
                        <p className="text-headline-large font-semibold text-[--md-sys-color-on-surface]">
                          {memberData.points}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                          Points to Next Tier
                        </p>
                        <p className="text-headline-large font-semibold text-[--md-sys-color-on-surface]">
                          {memberData.pointsToNextTier}
                        </p>
                      </div>
                    </div>

                    <div className="h-2 bg-[--md-sys-color-surface-container-highest] rounded-full">
                      <div
                        className="h-2 bg-[--md-sys-color-primary] rounded-full"
                        style={{ width: "62.5%" }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-6">
                      {memberData.recentActivity.map((activity, index) => (
                        <div
                          key={index}
                          className="bg-[--md-sys-color-surface-container] p-4 rounded"
                        >
                          <div className="flex items-center gap-3">
                            <BadgeCheck className="w-5 h-5 text-[--md-sys-color-primary]" />
                            <div>
                              <p className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                                {activity.type}
                              </p>
                              <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                                +{activity.points} points
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Tier Status Card */}
              <Card className="lg:col-span-2">
                <CardHeader
                  icon={
                    <Crown className="w-6 h-6 text-[--md-sys-color-primary]" />
                  }
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-title-large font-semibold text-[--md-sys-color-on-surface]">
                        Tier Status
                      </span>
                    </div>
                    <div className="px-3 py-1 rounded-full bg-[--md-sys-color-secondary] text-[--md-sys-color-on-secondary] text-label-large font-medium">
                      {memberData.tier}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div>
                      <p className="text-body-medium text-[--md-sys-color-on-surface-variant] mb-2">
                        Progress to Next Tier
                      </p>
                      <div className="h-2 bg-[--md-sys-color-surface-container-highest] rounded-full">
                        <div
                          className="h-2 bg-[--md-sys-color-primary] rounded-full"
                          style={{ width: "62.5%" }}
                        />
                      </div>
                      <p className="text-body-small text-[--md-sys-color-on-surface-variant] mt-2">
                        {memberData.pointsToNextTier} points to Platinum
                      </p>
                    </div>

                    <div>
                      <h4 className="text-title-medium font-medium text-[--md-sys-color-on-surface] mb-3">
                        Current Benefits
                      </h4>
                      <ul className="space-y-2">
                        <li className="flex items-center gap-2 text-body-medium text-[--md-sys-color-on-surface-variant]">
                          <Check className="w-4 h-4 text-[--md-sys-color-secondary]" />
                          <span>5% Bonus Points</span>
                        </li>
                        <li className="flex items-center gap-2 text-body-medium text-[--md-sys-color-on-surface-variant]">
                          <Check className="w-4 h-4 text-[--md-sys-color-secondary]" />
                          <span>Priority Support</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Dashboard Code Snippet */}
          <Accordion
            title="Show Dashboard Code"
            variant="code"
            defaultExpanded={false}
            className="mb-12"
          >
            <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
              Add these imports at the top of your <code>App.tsx</code> page:
            </div>
            <CodeBlock
              language="tsx"
              code={`import { Button, Card, CardContent, CardHeader } from '@lm-org/rds';
import { BadgeCheck, Check, Crown, Gift, MoreVertical, Star, TrendingUp, Wallet } from 'lucide-react';
`}
            />
            <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
              Add this code above the &apos;return&apos; statement on your{" "}
              <code>App.tsx</code> page:
            </div>
            <CodeBlock
              language="tsx"
              code={`const memberData = {
    name: "John Smith",
    tier: "Gold",
    points: 2500,
    pointsToNextTier: 1500,
    stats: {
      totalPoints: 12500,
      rewardsRedeemed: 8,
      averageSpend: 75.50,
      visitFrequency: '2.5 times/week'
    },
    recentActivity: [
      { date: '2024-03-15', type: 'Purchase', points: 150 },
      { date: '2024-03-14', type: 'Review', points: 50 }
    ]
  };
`}
            />

            <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
              Add this code inside your page, between the{" "}
              <code>&lt;ThemeProvider&gt;</code> tags:
            </div>
            <CodeBlock
              language="tsx"
              code={`{/* Quick Stats Row */}
<div className="grid grid-cols-1 gap-6 p-6 mb-6 md:grid-cols-2 lg:grid-cols-3">
  <Card>
    <CardContent>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-primary-container] flex items-center justify-center">
          <Star className="w-6 h-6 text-[--md-sys-color-primary]" />
        </div>
        <div>
          <p className="text-[--md-sys-color-on-surface-variant] text-sm">Total Points</p>
          <p className="text-headline-medium font-semibold text-[--md-sys-color-on-surface]">{memberData.stats.totalPoints}</p>
        </div>
      </div>
    </CardContent>
  </Card>

  <Card>
    <CardContent>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-primary-container] flex items-center justify-center">
          <Gift className="w-6 h-6 text-[--md-sys-color-primary]" />
        </div>
        <div>
          <p className="text-[--md-sys-color-on-surface-variant] text-sm">Rewards Redeemed</p>
          <p className="text-headline-medium font-semibold text-[--md-sys-color-on-surface]">{memberData.stats.rewardsRedeemed}</p>
        </div>
      </div>
    </CardContent>
  </Card>

  <Card>
    <CardContent>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-primary-container] flex items-center justify-center">
          <Wallet className="w-6 h-6 text-[--md-sys-color-primary]" />
        </div>
        <div>
          <p className="text-[--md-sys-color-on-surface-variant] text-sm">Average Spend</p>
          <p className="text-headline-medium font-semibold text-[--md-sys-color-on-surface]">$75.5</p>
        </div>
      </div>
    </CardContent>
  </Card>
</div>

{/* Main Dashboard Grid */}
<div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-5">
  {/* Large Points Overview Card */}
  <Card className="lg:col-span-3">
    <CardHeader icon={<TrendingUp className="w-6 h-6 text-[--md-sys-color-primary]" />}>
      <div className='flex justify-between w-full'>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-title-large font-semibold text-[--md-sys-color-on-surface]">Points Overview</span>
          </div>
          <div className="text-body-small text-[--md-sys-color-on-surface-variant]">Last 30 days activity</div>
        </div>
        <Button
          variant="text"
          size="icon"
          aria-label="More options"
          className="mt-5"
        >
          <MoreVertical className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
        </Button>
      </div>
    </CardHeader>
    <CardContent>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">Total Points</p>
            <p className="text-headline-large font-semibold text-[--md-sys-color-on-surface]">{memberData.points}</p>
          </div>
          <div className="text-right">
            <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">Points to Next Tier</p>
            <p className="text-headline-large font-semibold text-[--md-sys-color-on-surface]">{memberData.pointsToNextTier}</p>
          </div>
        </div>

        <div className="h-2 bg-[--md-sys-color-surface-container-highest] rounded-full">
          <div
            className="h-2 bg-[--md-sys-color-primary] rounded-full"
            style={{ width: '62.5%' }}
          ></div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-6">
          {memberData.recentActivity.map((activity, index) => (
            <div key={index} className="bg-[--md-sys-color-surface-container] p-4 rounded">
              <div className="flex items-center gap-3">
                <BadgeCheck className="w-5 h-5 text-[--md-sys-color-primary]" />
                <div>
                  <p className="text-body-large font-medium text-[--md-sys-color-on-surface]">{activity.type}</p>
                  <p className="text-body-small text-[--md-sys-color-on-surface-variant]">+{activity.points} points</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </CardContent>
  </Card>

  {/* Tier Status Card */}
  <Card className="lg:col-span-2">
    <CardHeader icon={<Crown className="w-6 h-6 text-[--md-sys-color-primary]" />}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-title-large font-semibold text-[--md-sys-color-on-surface]">Tier Status</span>
        </div>
        <div className="px-3 py-1 rounded-full bg-[--md-sys-color-secondary] text-[--md-sys-color-on-secondary] text-body-small font-medium">
          {memberData.tier}
        </div>
      </div>
    </CardHeader>
    <CardContent>
      <div className="space-y-6">
        <div>
          <p className="text-[--md-sys-color-on-surface-variant] mb-2">Progress to Next Tier</p>
          <div className="h-2 bg-[--md-sys-color-surface-container-highest] rounded-full">
            <div
              className="h-2 bg-[--md-sys-color-primary] rounded-full"
              style={{ width: '62.5%' }}
            ></div>
          </div>
          <p className="text-body-small text-[--md-sys-color-on-surface-variant] mt-2">
            {memberData.pointsToNextTier} points to Platinum
          </p>
        </div>

        <div>
          <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-3">Current Benefits</h4>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[--md-sys-color-on-surface-variant]">
              <Check className="w-4 h-4 text-[--md-sys-color-secondary]" />
              <span>5% Bonus Points</span>
            </div>
            <div className="flex items-center gap-2 text-[--md-sys-color-on-surface-variant]">
              <Check className="w-4 h-4 text-[--md-sys-color-secondary]" />
              <span>Priority Support</span>
            </div>
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
</div>`}
            />
          </Accordion>

          {/* Best Practices */}
          <section id="best-practices" className="mb-12">
            <SectionHeader
              title="Best Practices"
              description="Guidelines for using the cards with proper accessibility and user experience."
            />
            <BestPractices
              doItems={[
                { text: "Clear visual hierarchy with consistent spacing" },
                { text: "Important information prominently displayed" },
                { text: "Clear progress indicators and context" },
                { text: "Use appropriate hover states" },
                { text: "Provide feedback on interaction" },
              ]}
              dontItems={[
                { text: "Overcrowded with too much information" },
                { text: "Inconsistent spacing and text sizes" },
                { text: "Poor visual hierarchy and readability" },
              ]}
            />
          </section>

          {/* Accessibility */}
          <section id="accessibility" className="mb-12">
            <AccessibilitySection
              componentName="Card"
              keyboardShortcuts={[
                { key: "Enter", description: "Activate card (if interactive)" },
                { key: "Space", description: "Activate card (if interactive)" },
              ]}
              ariaLabels={[
                'Use role="article" for content cards',
                "Include proper heading structure",
              ]}
              screenReaderFeatures={[
                "Alternative text for card images",
                "Clear content hierarchy",
              ]}
              additionalNotes={[
                "Use semantic HTML for card structure",
                "Ensure interactive cards have focus indicators",
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Button Groups",
              path: "/docs/components/button-groups",
            }}
            nextPage={{
              title: "Chips",
              path: "/docs/components/chips",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Cards;
