import { Calendar, Check, MapPin, ShoppingBag, Tag, Users } from "lucide-react";
import React, { useState, useEffect } from "react";

import { AccessibilitySection } from "../../components/AccessibilitySection";
import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion } from "../../components/common/Accordion/Accordion";
import { Card } from "../../components/common/Card/Card";
import { Chip } from "../../components/common/Chip/Chip";
import { SectionHeader } from "../../components/common/SectionHeader";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";

const Chips: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [selectedFilters, setSelectedFilters] = useState<string>("Today");
  const timeframes = ["Today", "This Week", "This Month", "This Year"];

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-4 mx-auto max-w-7xl sm:p-6">
      <div className="flex flex-col gap-8 2xl:flex-row">
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="mb-8 space-y-4">
            <PageHeader
              title="Chips"
              description="Chips help users make selections, filter content, and trigger actions in loyalty applications."
              icon={<Tag />}
            />
          </div>
          <SectionHeader title="Variants" variant="h2" />
          {/* Filled Chips */}
          <Card className="mb-8">
            <div className="p-6">
              <SectionHeader
                title="Filled Chips"
                description="Use for primary actions, selections, or highlighting key options."
              />
              <div className="flex flex-wrap gap-3 mb-4">
                <Chip label="Primary" color="primary" size="large" />
                <Chip label="Secondary" color="secondary" size="large" />
                <Chip label="Success" color="success" size="large" />
                <Chip label="Error" color="error" size="large" />
              </div>
              <Accordion
                title="Show Code"
                variant="code"
                defaultExpanded={false}
                className="mt-4"
              >
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add these imports at the top of your <code>App.tsx</code>{" "}
                  page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`import { Chip } from '@lm-org/rds';`}
                />

                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code inside your page, between the{" "}
                  <code>&lt;ThemeProvider&gt;</code> tags:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`<div className="flex flex-wrap gap-3 p-6 mb-4">
  <Chip label="Primary" color="primary" size="large" />
  <Chip label="Secondary" color="secondary" size="large" />
  <Chip label="Success" color="success" size="large" />
  <Chip label="Error" color="error" size="large" />
</div>`}
                />
              </Accordion>
            </div>
          </Card>

          {/* Outlined Chips */}
          <Card className="mb-8">
            <div className="p-6">
              <SectionHeader
                title="Outlined Chips"
                description="Use for secondary or less prominent options, or when grouping related filters."
              />
              <div className="flex flex-wrap gap-3 mb-4">
                <Chip
                  label="Primary"
                  color="primary"
                  variant="outlined"
                  size="large"
                />
                <Chip
                  label="Secondary"
                  color="secondary"
                  variant="outlined"
                  size="large"
                />
                <Chip
                  label="Success"
                  color="success"
                  variant="outlined"
                  size="large"
                />
                <Chip
                  label="Error"
                  color="error"
                  variant="outlined"
                  size="large"
                />
              </div>
              <Accordion
                title="Show Code"
                variant="code"
                defaultExpanded={false}
                className="mt-4"
              >
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add these imports at the top of your <code>App.tsx</code>{" "}
                  page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`import { Chip } from '@lm-org/rds';`}
                />

                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code inside your page, between the{" "}
                  <code>&lt;ThemeProvider&gt;</code> tags:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`<div className="flex flex-wrap gap-3 p-6 mb-4">
  <Chip label="Primary" color="primary" variant="outlined" size="large" />
  <Chip label="Secondary" color="secondary" variant="outlined" size="large" />
  <Chip label="Success" color="success" variant="outlined" size="large" />
  <Chip label="Error" color="error" variant="outlined" size="large" />
</div>`}
                />
              </Accordion>
            </div>
          </Card>

          {/* Chips with Icons */}
          <Card className="mb-8">
            <div className="p-6">
              <SectionHeader
                title="Chips with Icons"
                description="Use when an icon helps clarify the chip's meaning or action."
              />
              <div className="flex flex-wrap gap-3 mb-4">
                <Chip
                  label="Shopping"
                  icon={<ShoppingBag className="w-4 h-4" />}
                  color="primary"
                  size="large"
                />
                <Chip
                  label="Calendar"
                  icon={<Calendar className="w-4 h-4" />}
                  color="secondary"
                  size="large"
                />
                <Chip
                  label="Location"
                  icon={<MapPin className="w-4 h-4" />}
                  color="success"
                  size="large"
                />
                <Chip
                  label="Group"
                  icon={<Users className="w-4 h-4" />}
                  color="primary"
                  size="large"
                />
              </div>
              <Accordion
                title="Show Code"
                variant="code"
                defaultExpanded={false}
                className="mt-4"
              >
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add these imports at the top of your <code>App.tsx</code>{" "}
                  page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`import { Chip } from '@lm-org/rds';
import { ShoppingBag, Calendar, MapPin, Users } from 'lucide-react';`}
                />

                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code inside your page, between the{" "}
                  <code>&lt;ThemeProvider&gt;</code> tags:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`<div className="flex flex-wrap gap-3 p-6 mb-4">
  <Chip label="Shopping" icon={<ShoppingBag className="w-4 h-4" />} color="primary" size="large" />
  <Chip label="Calendar" icon={<Calendar className="w-4 h-4" />} color="secondary" size="large" />
  <Chip label="Location" icon={<MapPin className="w-4 h-4" />} color="success" size="large" />
  <Chip label="Group" icon={<Users className="w-4 h-4" />} color="primary" size="large" />
</div>`}
                />
              </Accordion>
            </div>
          </Card>

          {/* Filter Chips */}
          <Card className="mb-8">
            <div className="p-6">
              <SectionHeader
                title="Filter Chips"
                description="Use for single or multi-select filters. Selected chip appears filled with a checkmark."
              />
              <div className="flex flex-wrap gap-3 mb-4">
                {timeframes.map((timeframe) => (
                  <Chip
                    key={timeframe}
                    label={timeframe}
                    icon={
                      selectedFilters === timeframe ? (
                        <Check className="w-4 h-4" />
                      ) : undefined
                    }
                    color="primary"
                    variant={
                      selectedFilters === timeframe ? "filled" : "outlined"
                    }
                    size="large"
                    onClick={() => setSelectedFilters(timeframe)}
                  />
                ))}
              </div>
              <Accordion
                title="Show Code"
                variant="code"
                defaultExpanded={false}
                className="mt-4"
              >
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add these imports at the top of your <code>App.tsx</code>{" "}
                  page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`import { Chip } from '@lm-org/rds';
import { useState } from 'react';
import { Check } from 'lucide-react';
`}
                />
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add the following code above the &apos;return&apos; statement
                  in <code>App.tsx</code> page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`const [selectedFilters, setSelectedFilters] = useState<string>('Today');
const timeframes = ['Today', 'This Week', 'This Month', 'This Year'];`}
                />

                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code inside your page, between the{" "}
                  <code>&lt;ThemeProvider&gt;</code> tags:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`<div className="flex flex-wrap gap-3 p-6 mb-4">
  {timeframes.map((timeframe) => (
    <Chip
      key={timeframe}
      label={timeframe}
      icon={selectedFilters === timeframe ? <Check className="w-4 h-4" /> : undefined}
      color="primary"
      variant={selectedFilters === timeframe ? "filled" : "outlined"}
      size="large"
      onClick={() => setSelectedFilters(timeframe)}
    />
  ))}
</div>`}
                />
              </Accordion>
            </div>
          </Card>

          {/* Best Practices */}

          <section id="best-practices" className="mb-12">
            <SectionHeader
              title="Best Practices"
              description="Guidelines for implementing chips with proper accessibility and user experience."
            />
            <BestPractices
              doItems={[
                { text: "Use clear, concise labels" },
                { text: "Include relevant icons for better recognition" },
                { text: "Provide visual feedback for selection" },
                { text: "Group related chips together" },
                { text: "Use appropriate colors for different states" },
              ]}
              dontItems={[
                { text: "Don't use overly long labels" },
                { text: "Mix too many different colors" },
                { text: "Use chips for navigation" },
                { text: "Overcrowd the interface" },
                { text: "Use chips for primary actions" },
              ]}
            />
          </section>

          {/* Accessibility */}
          <section id="accessibility" className="mb-12">
            <AccessibilitySection
              componentName="Chip"
              keyboardShortcuts={[
                { key: "Enter", description: "Activate chip action" },
                { key: "Space", description: "Activate chip action" },
                { key: "Delete", description: "Remove chip (if deletable)" },
              ]}
              ariaLabels={[
                "Use aria-label for chip purpose when not obvious",
                "Include aria-pressed for toggle chips",
              ]}
              screenReaderFeatures={[
                "Chip content and purpose are announced",
                "Selection state is communicated for filter chips",
              ]}
              additionalNotes={[
                "Group related chips with proper landmarks",
                "Provide clear visual focus indicators",
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{ title: "Cards", path: "/docs/components/cards" }}
            nextPage={{
              title: "Containers",
              path: "/docs/components/containers",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Chips;
