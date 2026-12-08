import {
  Book,
  Building2,
  Coffee,
  Gift,
  Globe,
  Star as LucideStar,
  Music,
  Plane,
  ShoppingBag,
  Sliders,
  Smartphone,
  Trophy,
  User,
} from "lucide-react";
import React, { useState, useEffect } from "react";

import { AccessibilitySection } from "../../../components/AccessibilitySection";
import { BestPractices } from "../../../components/BestPractices";
import { CodeBlock } from "../../../components/CodeBlock";
import { PageHeader } from "../../../components/PageHeader";
import { ComponentPageSkeleton } from "../../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../../components/PageNavigation";
import { Accordion, Card, FormLabel, SectionHeader, Select } from "../../../index";

const _countryOptions = [
  { value: "us", label: "United States" },
  { value: "ca", label: "Canada" },
  { value: "uk", label: "United Kingdom" },
  { value: "au", label: "Australia" },
  { value: "de", label: "Germany" },
  { value: "fr", label: "France" },
  { value: "jp", label: "Japan" },
  { value: "cn", label: "China" },
  { value: "in", label: "India" },
  { value: "br", label: "Brazil" },
];

const programOptions = [
  {
    value: "gold",
    label: "Gold Loyalty Program",
    icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" />,
  },
  {
    value: "silver",
    label: "Silver Loyalty Program",
    icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" />,
  },
  {
    value: "platinum",
    label: "Platinum Loyalty Program",
    icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" />,
  },
  {
    value: "bronze",
    label: "Bronze Loyalty Program",
    icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" />,
  },
  {
    value: "vip",
    label: "VIP Rewards",
    icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" />,
  },
  {
    value: "student",
    label: "Student Saver",
    icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" />,
  },
  {
    value: "family",
    label: "Family Rewards",
    icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" />,
  },
  {
    value: "business",
    label: "Business Advantage",
    icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" />,
  },
  {
    value: "travel",
    label: "Travel Points",
    icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" />,
  },
  {
    value: "partner",
    label: "Partner Perks",
    icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" />,
  },
];

const tierOptions = [
  {
    group: "Standard",
    value: "bronze",
    label: "Bronze Tier",
    icon: <Trophy className="w-4 h-4 text-[--md-sys-color-primary] mr-1" />,
  },
  {
    group: "Standard",
    value: "silver",
    label: "Silver Tier",
    icon: <Trophy className="w-4 h-4 text-[--md-sys-color-primary] mr-1" />,
  },
  {
    group: "Premium",
    value: "gold",
    label: "Gold Tier",
    icon: <Trophy className="w-4 h-4 text-[--md-sys-color-primary] mr-1" />,
  },
  {
    group: "Premium",
    value: "platinum",
    label: "Platinum Tier",
    icon: <Trophy className="w-4 h-4 text-[--md-sys-color-primary] mr-1" />,
  },
  {
    group: "Premium",
    value: "vip",
    label: "VIP Tier",
    icon: <Trophy className="w-4 h-4 text-[--md-sys-color-primary] mr-1" />,
  },
];

const benefitOptions = [
  {
    value: "points",
    label: "Bonus Points",
    icon: <Gift className="w-4 h-4 mr-1" />,
  },
  {
    value: "discounts",
    label: "Exclusive Discounts",
    icon: <Gift className="w-4 h-4 mr-1" />,
  },
  {
    value: "cashback",
    label: "Cashback Offers",
    icon: <Gift className="w-4 h-4 mr-1" />,
  },
  {
    value: "gifts",
    label: "Gift Redemptions",
    icon: <Gift className="w-4 h-4 mr-1" />,
  },
  {
    value: "priority",
    label: "Priority Service",
    icon: <Gift className="w-4 h-4 mr-1" />,
  },
  {
    value: "events",
    label: "Member Events",
    icon: <Gift className="w-4 h-4 mr-1" />,
  },
  {
    value: "travel",
    label: "Travel Upgrades",
    icon: <Gift className="w-4 h-4 mr-1" />,
  },
  {
    value: "birthday",
    label: "Birthday Rewards",
    icon: <Gift className="w-4 h-4 mr-1" />,
  },
  {
    value: "partner",
    label: "Partner Benefits",
    icon: <Gift className="w-4 h-4 mr-1" />,
  },
  {
    value: "support",
    label: "Dedicated Support",
    icon: <Gift className="w-4 h-4 mr-1" />,
  },
];

const categoryOptions = [
  {
    value: "personal",
    label: "Personal",
    icon: <User className="w-4 h-4" />,
  },
  {
    value: "business",
    label: "Business",
    icon: <Building2 className="w-4 h-4" />,
  },
  {
    value: "entertainment",
    label: "Entertainment",
    icon: <Music className="w-4 h-4" />,
  },
  {
    value: "travel",
    label: "Travel",
    icon: <Plane className="w-4 h-4" />,
  },
  {
    value: "shopping",
    label: "Shopping",
    icon: <ShoppingBag className="w-4 h-4" />,
  },
  {
    value: "lifestyle",
    label: "Lifestyle",
    icon: <Coffee className="w-4 h-4" />,
  },
  {
    value: "technology",
    label: "Technology",
    icon: <Smartphone className="w-4 h-4" />,
  },
  {
    value: "education",
    label: "Education",
    icon: <Book className="w-4 h-4" />,
  },
];

const _regionOptions = [
  {
    value: "north-america",
    label: "North America",
    icon: <Globe className="w-4 h-4" />,
  },
  {
    value: "europe",
    label: "Europe",
    icon: <Globe className="w-4 h-4" />,
  },
  {
    value: "asia-pacific",
    label: "Asia Pacific",
    icon: <Globe className="w-4 h-4" />,
  },
  {
    value: "south-america",
    label: "South America",
    icon: <Globe className="w-4 h-4" />,
  },
  {
    value: "africa",
    label: "Africa",
    icon: <Globe className="w-4 h-4" />,
  },
  {
    value: "middle-east",
    label: "Middle East",
    icon: <Globe className="w-4 h-4" />,
  },
];

const SelectInputs: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  // States for examples
  const [loyaltyProgramWithIcon, setLoyaltyProgramWithIcon] = useState("");
  const [loyaltyProgramNoIcon, setLoyaltyProgramNoIcon] = useState("");
  const [memberBenefits, setMemberBenefits] = useState<string[]>([]);
  const [memberBenefitsSearchable, setMemberBenefitsSearchable] = useState<
    string[]
  >([]);
  const [memberBenefitsChips, setMemberBenefitsChips] = useState<string[]>([]);
  const [rewardTierNoIcon, setRewardTierNoIcon] = useState("");
  const [rewardTierWithIcon, setRewardTierWithIcon] = useState("");
  const [categoryWithIcons, setCategoryWithIcons] = useState("");
  const [_regionWithPrefix, _setRegionWithPrefix] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto max-w-7xl">
      <PageHeader
        title="Select Inputs"
        description="Select components allow users to choose one or multiple options from a dropdown list. They're ideal for forms, filters, and settings interfaces."
        icon={<Sliders />}
      />

      {/* Basic Select: Loyalty Program */}
      <section className="mb-12 pt-6">
        <SectionHeader title="Variants" variant="h2" />
        <Card className="mb-8">
          <div className="p-6">
            <SectionHeader title="Basic Select" />
            <div className="flex flex-col gap-8 md:flex-row">
              {/* No Icon */}
              <div className="flex-1">
                <FormLabel
                  className="rcx-form-label"
                  helpText="Use for simple selections where visual icons aren't necessary. Ideal for clean, minimal interfaces or when space is limited."
                >
                  Loyalty Program (no icon)
                </FormLabel>
                <Select
                  id="loyalty-program-select-noicon"
                  label=""
                  options={programOptions.map(({ value, label }) => ({
                    value,
                    label,
                  }))}
                  value={loyaltyProgramNoIcon}
                  onChange={(value) => setLoyaltyProgramNoIcon(value as string)}
                  placeholder="Select a loyalty program..."
                  maxWidth={280}
                />
              </div>
              {/* With Icon */}
              <div className="flex-1">
                <FormLabel
                  className="rcx-form-label"
                  helpText="Use when visual cues help users quickly identify options. Great for categories, status indicators, or when options have distinct visual characteristics."
                >
                  Loyalty Program (with icon)
                </FormLabel>
                <Select
                  id="loyalty-program-select"
                  label=""
                  options={programOptions}
                  value={loyaltyProgramWithIcon}
                  onChange={(value) =>
                    setLoyaltyProgramWithIcon(value as string)
                  }
                  placeholder="Select a loyalty program..."
                  maxWidth={280}
                />
              </div>
            </div>
            <div className="mt-6">
              <Accordion
                title="Show Code"
                variant="code"
                defaultExpanded={false}
              >
                <div className="space-y-4">
                  <div>
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add these imports at the top of your <code>App.tsx</code>{" "}
                      page:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`import { Select } from '@lm-org/rds';
import { Star as LucideStar } from 'lucide-react';
import { useState } from 'react';`}
                    />
                  </div>
                  <div>
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add the following code above the &apos;return&apos;
                      statement in your <code>App.tsx</code> page:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`const programOptions = [
    { value: 'gold', label: 'Gold Loyalty Program', icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" /> },
    { value: 'silver', label: 'Silver Loyalty Program', icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" /> },
    { value: 'platinum', label: 'Platinum Loyalty Program', icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" /> },
    { value: 'bronze', label: 'Bronze Loyalty Program', icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" /> },
    { value: 'vip', label: 'VIP Rewards', icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" /> },
    { value: 'student', label: 'Student Saver', icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" /> },
    { value: 'family', label: 'Family Rewards', icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" /> },
    { value: 'business', label: 'Business Advantage', icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" /> },
    { value: 'travel', label: 'Travel Points', icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" /> },
    { value: 'partner', label: 'Partner Perks', icon: <LucideStar className="w-4 h-4 text-[--md-sys-color-primary] mr-1" /> },
  ];
  const [loyaltyProgramWithIcon, setLoyaltyProgramWithIcon] = useState('');
  const [loyaltyProgramNoIcon, setLoyaltyProgramNoIcon] = useState('');`}
                    />
                  </div>
                  <div>
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add this code inside your page, between the{" "}
                      <code>&lt;ThemeProvider&gt;</code> tags:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`<div className="flex flex-col gap-8 md:flex-row p-6">
    {/* Basic select without icons */}
    <div className="flex-1 max-w-[280px]">
      <Select
        id="loyalty-program-select-noicon"
        label="Loyalty Program (no icon)"
        options={programOptions.map(({ value, label }) => ({ value, label }))}
        value={loyaltyProgramNoIcon}
        onChange={value => setLoyaltyProgramNoIcon(value as string)}
        placeholder="Select a loyalty program..."
      />
    </div>
    {/* Basic select with icons */}
    <div className="flex-1 max-w-[280px]">
      <Select
        id="loyalty-program-select"
        label="Loyalty Program (with icon)"
        options={programOptions}
        value={loyaltyProgramWithIcon}
        onChange={value => setLoyaltyProgramWithIcon(value as string)}
        placeholder="Select a loyalty program..."
      />
    </div>
  </div>`}
                    />
                  </div>
                </div>
              </Accordion>
            </div>
          </div>
        </Card>

        {/* Grouped Dropdown: Reward Tier */}
        <Card className="mb-8">
          <div className="p-6">
            <SectionHeader title="Grouped Dropdown" />
            <div className="flex flex-col gap-8 md:flex-row">
              {/* No Icon */}
              <div className="flex-1">
                <FormLabel
                  className="rcx-form-label"
                  helpText="Use grouped dropdowns when you have many related options that can be logically categorized. Helps users find options faster in large datasets."
                >
                  Reward Tier (no icon)
                </FormLabel>
                <Select
                  id="reward-tier-select-noicon"
                  label=""
                  options={tierOptions.map(({ value, label, group }) => ({
                    value,
                    label,
                    group,
                  }))}
                  value={rewardTierNoIcon}
                  onChange={(value) => setRewardTierNoIcon(value as string)}
                  placeholder="Select a reward tier..."
                  maxWidth={280}
                />
              </div>
              {/* With Icon */}
              <div className="flex-1">
                <FormLabel
                  className="rcx-form-label"
                  helpText="Combine grouping with icons for enhanced visual hierarchy. Use when categories have distinct visual identities or when icons help distinguish between groups."
                >
                  Reward Tier (with icon)
                </FormLabel>
                <Select
                  id="reward-tier-select"
                  label=""
                  options={tierOptions}
                  value={rewardTierWithIcon}
                  onChange={(value) => setRewardTierWithIcon(value as string)}
                  placeholder="Select a reward tier..."
                  maxWidth={280}
                />
              </div>
            </div>
            <div className="mt-6">
              <Accordion
                title="Show Code"
                variant="code"
                defaultExpanded={false}
              >
                <div className="space-y-4">
                  <div>
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add these imports at the top of your <code>App.tsx</code>{" "}
                      page:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`import { Select } from '@lm-org/rds';
import { Trophy } from 'lucide-react';
import { useState } from 'react';`}
                    />
                  </div>
                  <div>
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add the following code above the &apos;return&apos;
                      statement in your <code>App.tsx</code> page:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`const tierOptions = [
    { group: 'Standard', value: 'bronze', label: 'Bronze Tier', icon: <Trophy className="w-4 h-4 text-[--md-sys-color-primary] mr-1" /> },
    { group: 'Standard', value: 'silver', label: 'Silver Tier', icon: <Trophy className="w-4 h-4 text-[--md-sys-color-primary] mr-1" /> },
    { group: 'Premium', value: 'gold', label: 'Gold Tier', icon: <Trophy className="w-4 h-4 text-[--md-sys-color-primary] mr-1" /> },
    { group: 'Premium', value: 'platinum', label: 'Platinum Tier', icon: <Trophy className="w-4 h-4 text-[--md-sys-color-primary] mr-1" /> },
    { group: 'Premium', value: 'vip', label: 'VIP Tier', icon: <Trophy className="w-4 h-4 text-[--md-sys-color-primary] mr-1" /> },
  ];
  const [rewardTierNoIcon, setRewardTierNoIcon] = useState('');
  const [rewardTierWithIcon, setRewardTierWithIcon] = useState('');`}
                    />
                  </div>
                  <div>
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add this code inside your page, between the{" "}
                      <code>&lt;ThemeProvider&gt;</code> tags:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`<div className="flex flex-col gap-8 md:flex-row p-6">
    {/* Grouped select without icons */}
    <div className="flex-1 max-w-[280px]">
      <Select
        id="reward-tier-select-noicon"
        label="Reward Tier (no icon)"
        options={tierOptions.map(({ value, label, group }) => ({ value, label, group }))}
        value={rewardTierNoIcon}
        onChange={value => setRewardTierNoIcon(value as string)}
        placeholder="Select a reward tier..."
      />
    </div>
    {/* Grouped select with icons */}
    <div className="flex-1 max-w-[280px]">
      <Select
        id="reward-tier-select"
        label="Reward Tier (with icon)"
        options={tierOptions}
        value={rewardTierWithIcon}
        onChange={value => setRewardTierWithIcon(value as string)}
        placeholder="Select a reward tier..."
      />
    </div>
  </div>`}
                    />
                  </div>
                </div>
              </Accordion>
            </div>
          </div>
        </Card>

        {/* Multi Select: Member Benefits & Multi Select with Search */}
        <Card className="mb-8">
          <div className="p-6">
            <SectionHeader title="Multi Select" />
            <div className="flex flex-col gap-8 md:flex-row">
              <div className="flex-1">
                <FormLabel
                  className="rcx-form-label"
                  helpText="Use searchable multi-select when you have many options (10+). Enables users to quickly find and select specific items from large datasets."
                >
                  Member Benefits (with filter)
                </FormLabel>
                <Select
                  id="benefits-search-select"
                  label=""
                  options={benefitOptions}
                  value={memberBenefitsSearchable}
                  onChange={(value) =>
                    setMemberBenefitsSearchable(value as string[])
                  }
                  multiple
                  searchable
                  placeholder="Search benefits"
                  maxWidth={280}
                />
              </div>
              <div className="flex-1">
                <FormLabel
                  className="rcx-form-label"
                  helpText="Use standard multi-select for shorter option lists where users can easily scan all choices. Ideal for 5-15 options that users are familiar with."
                >
                  Member Benefits
                </FormLabel>
                <Select
                  id="benefits-select"
                  label=""
                  options={benefitOptions}
                  value={memberBenefits}
                  onChange={(value) => setMemberBenefits(value as string[])}
                  multiple
                  placeholder="Select member benefits..."
                  maxWidth={280}
                />
              </div>
            </div>
            <div className="mt-6">
              <Accordion
                title="Show Code"
                variant="code"
                defaultExpanded={false}
              >
                <div className="space-y-4">
                  <div>
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add these imports at the top of your <code>App.tsx</code>{" "}
                      page:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`import { Select } from '@lm-org/rds';
import { Gift } from 'lucide-react';
import { useState } from 'react';`}
                    />
                  </div>
                  <div>
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add the following code above the &apos;return&apos;
                      statement in your <code>App.tsx</code> page:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`const benefitOptions = [
    { value: 'points', label: 'Bonus Points', icon: <Gift className="w-4 h-4 mr-1" /> },
    { value: 'discounts', label: 'Exclusive Discounts', icon: <Gift className="w-4 h-4 mr-1" /> },
    { value: 'cashback', label: 'Cashback Offers', icon: <Gift className="w-4 h-4 mr-1" /> },
    { value: 'gifts', label: 'Gift Redemptions', icon: <Gift className="w-4 h-4 mr-1" /> },
    { value: 'priority', label: 'Priority Service', icon: <Gift className="w-4 h-4 mr-1" /> },
    { value: 'events', label: 'Member Events', icon: <Gift className="w-4 h-4 mr-1" /> },
    { value: 'travel', label: 'Travel Upgrades', icon: <Gift className="w-4 h-4 mr-1" /> },
    { value: 'birthday', label: 'Birthday Rewards', icon: <Gift className="w-4 h-4 mr-1" /> },
    { value: 'partner', label: 'Partner Benefits', icon: <Gift className="w-4 h-4 mr-1" /> },
    { value: 'support', label: 'Dedicated Support', icon: <Gift className="w-4 h-4 mr-1" /> },
  ];
  const [memberBenefits, setMemberBenefits] = useState([]);
  const [memberBenefitsSearchable, setMemberBenefitsSearchable] = useState([]);`}
                    />
                  </div>
                  <div>
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add this code inside your page, between the{" "}
                      <code>&lt;ThemeProvider&gt;</code> tags:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`<div className="flex flex-col gap-8 md:flex-row p-6">
    {/* Standard multi-select */}
    <div className="flex-1 max-w-[280px]">
      <Select
        id="benefits-select"
        label="Member Benefits"
        options={benefitOptions}
        value={memberBenefits}
        onChange={value => setMemberBenefits(value as string[])}
        multiple
        placeholder="Select member benefits..."
        size="small"
      />
    </div>
    {/* Searchable multi-select */}
    <div className="flex-1 max-w-[280px]">
      <Select
        id="benefits-search-select"
        label="Member Benefits (with filter)"
        options={benefitOptions}
        value={memberBenefitsSearchable}
        onChange={value => setMemberBenefitsSearchable(value as string[])}
        multiple
        searchable
        placeholder="Search benefits"
        size="small"
      />
    </div>
  </div>`}
                    />
                  </div>
                </div>
              </Accordion>
            </div>
          </div>
        </Card>

        {/* Dynamic Prefix Icon with Dropdown Icons */}
        <Card className="mb-8">
          <div className="p-6">
            <SectionHeader title="Select with Dynamic Icons" />
            <div className="flex flex-col gap-8 md:flex-row">
              <div className="relative flex-1">
                <FormLabel
                  className="rcx-form-label"
                  helpText="Use dynamic icons when the selected option should show a visual indicator in the input field. Great for category selection, status indicators, or when the icon provides context about the selection."
                >
                  Category
                </FormLabel>
                <Select
                  id="category-with-dynamic-prefix"
                  label=""
                  options={categoryOptions}
                  value={categoryWithIcons}
                  onChange={(value) => setCategoryWithIcons(value as string)}
                  placeholder="Select a category..."
                  className="[&_.MuiOutlinedInput-input]:pl-2"
                  showIconsInDropdown={true}
                  maxWidth={280}
                />
              </div>
            </div>
            <div className="mt-6">
              <Accordion
                title="Show Code"
                variant="code"
                defaultExpanded={false}
              >
                <div className="space-y-4">
                  <div>
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add these imports at the top of your <code>App.tsx</code>{" "}
                      page:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`import { Select } from '@lm-org/rds';
import { User, Building2, Music, Plane, ShoppingBag, Coffee, Smartphone, Book } from 'lucide-react';
import { useState } from 'react';`}
                    />
                  </div>
                  <div>
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add the following code above the &apos;return&apos;
                      statement in your <code>App.tsx</code> page:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`const categoryOptions = [
    { value: 'personal', label: 'Personal', icon: <User className="w-4 h-4" /> },
    { value: 'business', label: 'Business', icon: <Building2 className="w-4 h-4" /> },
    { value: 'entertainment', label: 'Entertainment', icon: <Music className="w-4 h-4" /> },
    { value: 'travel', label: 'Travel', icon: <Plane className="w-4 h-4" /> },
    { value: 'shopping', label: 'Shopping', icon: <ShoppingBag className="w-4 h-4" /> },
    { value: 'lifestyle', label: 'Lifestyle', icon: <Coffee className="w-4 h-4" /> },
    { value: 'technology', label: 'Technology', icon: <Smartphone className="w-4 h-4" /> },
    { value: 'education', label: 'Education', icon: <Book className="w-4 h-4" /> },
  ];
  const [categoryWithIcons, setCategoryWithIcons] = useState('');`}
                    />
                  </div>
                  <div>
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add this code inside your page, between the{" "}
                      <code>&lt;ThemeProvider&gt;</code> tags:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`<div className="flex flex-col gap-8 md:flex-row p-6">
    <div className="flex-1 max-w-[280px]">
      <Select
        id="category-with-dynamic-prefix"
        label="Category"
        options={categoryOptions}
        value={categoryWithIcons}
        onChange={value => setCategoryWithIcons(value as string)}
        placeholder="Select a category..."
        showIconsInDropdown={true}
        size="small"
      />
    </div>
  </div>`}
                    />
                  </div>
                </div>
              </Accordion>
            </div>
          </div>
        </Card>

        {/* Multi Select with Chips */}
        <Card className="mb-8">
          <div className="p-6">
            <SectionHeader title="Multi Select with Chips" />
            <div className="w-full">
              <div className="flex items-center gap-2">
                <FormLabel
                  className="rcx-form-label"
                  helpText="Use chip variant when you need to clearly display multiple selections and allow easy removal of individual items. Perfect for tags, categories, or when users need to see all selected options at once."
                >
                  Member Benefits
                </FormLabel>
              </div>
              <Select
                id="benefits-chips-select"
                label=""
                options={benefitOptions}
                value={memberBenefitsChips}
                onChange={(value) => setMemberBenefitsChips(value as string[])}
                multiple
                searchable
                chipVariant
                placeholder="Search and select benefits..."
              />
            </div>
            <div className="mt-6">
              <Accordion
                title="Show Code"
                variant="code"
                defaultExpanded={false}
              >
                <div className="space-y-4">
                  <div>
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add these imports at the top of your <code>App.tsx</code>{" "}
                      page:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`import { Select } from '@lm-org/rds';
import { Gift } from 'lucide-react';
import { useState } from 'react';`}
                    />
                  </div>
                  <div>
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add the following code above the &apos;return&apos;
                      statement in your <code>App.tsx</code> page:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`const benefitOptions = [
    { value: 'points', label: 'Bonus Points', icon: <Gift className="w-4 h-4 mr-1" /> },
    { value: 'discounts', label: 'Exclusive Discounts', icon: <Gift className="w-4 h-4 mr-1" /> },
    { value: 'cashback', label: 'Cashback Offers', icon: <Gift className="w-4 h-4 mr-1" /> },
    { value: 'gifts', label: 'Gift Redemptions', icon: <Gift className="w-4 h-4 mr-1" /> },
    { value: 'priority', label: 'Priority Service', icon: <Gift className="w-4 h-4 mr-1" /> },
    { value: 'events', label: 'Member Events', icon: <Gift className="w-4 h-4 mr-1" /> },
    { value: 'travel', label: 'Travel Upgrades', icon: <Gift className="w-4 h-4 mr-1" /> },
    { value: 'birthday', label: 'Birthday Rewards', icon: <Gift className="w-4 h-4 mr-1" /> },
    { value: 'partner', label: 'Partner Benefits', icon: <Gift className="w-4 h-4 mr-1" /> },
    { value: 'support', label: 'Dedicated Support', icon: <Gift className="w-4 h-4 mr-1" /> },
  ];
  const [memberBenefitsChips, setMemberBenefitsChips] = useState<string[]>([]);`}
                    />
                  </div>
                  <div>
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add this code inside your page, between the{" "}
                      <code>&lt;ThemeProvider&gt;</code> tags:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`<div className="flex flex-col gap-8 md:flex-row p-6">
    <div className="flex-1">
      <Select
        id="benefits-chips-select"
        label="Member Benefits"
        options={benefitOptions}
        value={memberBenefitsChips}
        onChange={value => setMemberBenefitsChips(value as string[])}
        multiple
        searchable
        chipVariant
        placeholder="Search and select benefits..."
        size="small"
      />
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
      {/* Best Practices */}
      <section id="best-practices" className="mb-12">
            <SectionHeader
              title="Best Practices"
              description="Guidelines for using the select inputs with proper accessibility and user experience."
            />
            <BestPractices
              doItems={[
                {
                  text: "Use clear, descriptive labels for select options",
                },
                {
                  text: "Group related options using grouped select",
                },
                { text: "Enable search for lists with more than 7 options" },
                { text: "Use chip variant for multiple selections that need visibility" },
                { text: "Provide helpful placeholder text" },
              ]}
              dontItems={[
                {
                  text: "Use too many options in a single select",
                },
                {
                  text: "Forget to handle empty states",
                },
                { text: "Use unclear or technical option labels" },
                { text: "Ignore keyboard navigation support" },
                {
                  text: "Make the dropdown too wide or narrow",
                },
              ]}
            />
          </section>

      {/* Accessibility */}
      <section id="accessibility" className="mb-12">
            <AccessibilitySection
              componentName="Select Input"
              keyboardShortcuts={[
                { key: "Space", description: "Toggle select state" },
                { key: "Enter", description: "Submit form (when focused)" },
                { key: "Arrow Keys", description: "Navigate through options" },
                { key: "Escape", description: "Close select" },
                { key: "Tab", description: "Move focus to next element" },
              ]}
              ariaLabels={[
                "Use proper labels associated with select",
                "Provide fieldset and legend for select groups",
              ]}
              screenReaderFeatures={[
                "Select state (selected/unselected) is announced",
                "Group relationships are communicated",
              ]}
              additionalNotes={[
                "Group related selects with proper semantics",
                "Provide clear visual focus indicators",
              ]}
            />
          </section>
      
      <PageNavigation
        previousPage={{
          title: "Radio Buttons",
          path: "/docs/components/form-controls/radio-buttons",
        }}
        nextPage={{
          title: "Switches",
          path: "/docs/components/form-controls/switches",
        }}
      />
    </div>
  );
};

export default SelectInputs;
