import { Group } from "lucide-react";
import React, { useState, useEffect } from "react";

import { ButtonGroup, SplitButton } from "../..";
import { AccessibilitySection } from "../../components/AccessibilitySection";
import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion } from "../../components/common/Accordion/Accordion";
import { Card } from "../../components/common/Card/Card";
import { SectionHeader } from "../../components/common/SectionHeader";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";

const ButtonGroupsPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  // State for ButtonGroup variant examples - each with unique state
  const [statusSelection, setStatusSelection] = useState("active");
  const [statusOutline, setStatusOutline] = useState("active");
  const [colorPrimary, setColorPrimary] = useState("active");
  const [colorSecondary, setColorSecondary] = useState("active");
  const [colorSuccess, setColorSuccess] = useState("active");

  // Split Button state
  const [splitButtonValue, setSplitButtonValue] = useState("pdf");

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
        title="Button Groups"
        description="Button groups organize related actions and allow users to select from multiple options. They provide clear visual hierarchy and efficient space usage."
        icon={<Group />}
      />

      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0">
          {/* Variants Section */}
          <section id="variants" className="mb-12">
            <SectionHeader title="Variants" variant="h2" />

            {/* Outlined Button Group */}
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader
                  title="Filled"
                  description="A group of related actions where only one can be selected at a time. Use for status or mode selection."
                />
                <div className="mb-4">
                  <ButtonGroup
                    options={[
                      { label: "Active", value: "active" },
                      { label: "Inactive", value: "inactive" },
                      { label: "Pending", value: "pending" },
                      { label: "Suspended", value: "suspended" },
                    ]}
                    value={statusSelection}
                    onChange={(val) => setStatusSelection(val as string)}
                    variant="filled"
                    color="primary"
                    aria-label="Status selection"
                  />
                </div>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                >
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { ButtonGroup } from '@lm-org/rds';
import { useState } from 'react';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code above the &apos;return&apos; statement in{" "}
                    <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [statusSelection, setStatusSelection] = useState('active');`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="flex flex-wrap gap-4 p-6">
    <ButtonGroup
        options={[{ label: 'Active', value: 'active' }, { label: 'Inactive', value: 'inactive' }, { label: 'Pending', value: 'pending' }, { label: 'Suspended', value: 'suspended' }]}
        value={statusSelection}
        onChange={val => setStatusSelection(val as string)}
        variant="filled"
        color="primary"
        aria-label="Status selection"
    />
</div>`}
                  />
                </Accordion>
              </div>
              <div className="p-6">
                <SectionHeader
                  title="Outlined"
                  description="A group of related actions where only one can be selected at a time. Use for status or mode selection."
                />
                <div className="mb-4">
                  <ButtonGroup
                    options={[
                      { label: "Active", value: "active" },
                      { label: "Inactive", value: "inactive" },
                      { label: "Pending", value: "pending" },
                      { label: "Suspended", value: "suspended" },
                    ]}
                    value={statusOutline}
                    onChange={(val) => setStatusOutline(val as string)}
                    variant="outlined"
                    color="primary"
                    aria-label="Status selection"
                  />
                </div>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                >
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { ButtonGroup } from '@lm-org/rds';
import { useState } from 'react';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code above the &apos;return&apos; statement in{" "}
                    <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [statusSelection, setStatusSelection] = useState('active');`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="flex flex-wrap gap-4 p-6">
    <ButtonGroup
        options={[{ label: 'Active', value: 'active' }, { label: 'Inactive', value: 'inactive' }, { label: 'Pending', value: 'pending' }, { label: 'Suspended', value: 'suspended' }]}
        value={statusSelection}
        onChange={val => setStatusSelection(val as string)}
        variant="outlined"
        color="primary"
        aria-label="Status selection"
    />
</div>`}
                  />
                </Accordion>
              </div>
            </Card>

            {/* Color Options */}
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader
                  title="Color Options"
                  description="Change the color prop to switch the theme of the button group. Use for different semantic meanings (e.g., primary, secondary, success)."
                />
                <div className="mb-4 space-y-6">
                  <div>
                    <h4 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-2">
                      Primary (Default)
                    </h4>
                    <ButtonGroup
                      options={[
                        { label: "Active", value: "active" },
                        { label: "Inactive", value: "inactive" },
                        { label: "Pending", value: "pending" },
                        { label: "Suspended", value: "suspended" },
                      ]}
                      value={colorPrimary}
                      onChange={(val) => setColorPrimary(val as string)}
                      variant="outlined"
                      color="primary"
                      aria-label="Primary color options"
                    />
                  </div>
                  <Accordion
                    title="Show Code"
                    variant="code"
                    defaultExpanded={false}
                  >
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add these imports at the top of your <code>App.tsx</code>{" "}
                      page:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`import { ButtonGroup } from '@lm-org/rds';
import { useState } from 'react';`}
                    />

                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add this code above the &apos;return&apos; statement in{" "}
                      <code>App.tsx</code> page:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`const [statusSelection, setStatusSelection] = useState('active');`}
                    />

                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add this code inside your page, between the{" "}
                      <code>&lt;ThemeProvider&gt;</code> tags:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`<div className="flex flex-wrap gap-4 p-6">
    <ButtonGroup
        options={[{ label: 'Active', value: 'active' }, { label: 'Inactive', value: 'inactive' }, { label: 'Pending', value: 'pending' }, { label: 'Suspended', value: 'suspended' }]}
        value={statusSelection}
        onChange={val => setStatusSelection(val as string)}
        variant="outlined"
        color="primary"
        aria-label="Status selection"
    />
</div>`}
                    />
                  </Accordion>
                  <div>
                    <h4 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-2">
                      Secondary
                    </h4>
                    <ButtonGroup
                      options={[
                        { label: "Active", value: "active" },
                        { label: "Inactive", value: "inactive" },
                        { label: "Pending", value: "pending" },
                        { label: "Suspended", value: "suspended" },
                      ]}
                      value={colorSecondary}
                      onChange={(val) => setColorSecondary(val as string)}
                      variant="outlined"
                      color="secondary"
                      aria-label="Secondary color options"
                    />
                  </div>
                  <Accordion
                    title="Show Code"
                    variant="code"
                    defaultExpanded={false}
                  >
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add these imports at the top of your <code>App.tsx</code>{" "}
                      page:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`import { ButtonGroup } from '@lm-org/rds';
import { useState } from 'react';`}
                    />

                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add this code above the &apos;return&apos; statement in{" "}
                      <code>App.tsx</code> page:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`const [statusSelection, setStatusSelection] = useState('active');`}
                    />

                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add this code inside your page, between the{" "}
                      <code>&lt;ThemeProvider&gt;</code> tags:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`<div className="flex flex-wrap gap-4 p-6">
    <ButtonGroup
        options={[{ label: 'Active', value: 'active' }, { label: 'Inactive', value: 'inactive' }, { label: 'Pending', value: 'pending' }, { label: 'Suspended', value: 'suspended' }]}
        value={statusSelection}
        onChange={val => setStatusSelection(val as string)}
        variant="outlined"
        color="secondary"
        aria-label="Status selection"
    />
</div>`}
                    />
                  </Accordion>
                  <div>
                    <h4 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-2">
                      Success
                    </h4>
                    <ButtonGroup
                      options={[
                        { label: "Active", value: "active" },
                        { label: "Inactive", value: "inactive" },
                        { label: "Pending", value: "pending" },
                        { label: "Suspended", value: "suspended" },
                      ]}
                      value={colorSuccess}
                      onChange={(val) => setColorSuccess(val as string)}
                      variant="outlined"
                      color="success"
                      aria-label="Success color options"
                    />
                  </div>
                  <Accordion
                    title="Show Code"
                    variant="code"
                    defaultExpanded={false}
                  >
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add these imports at the top of your <code>App.tsx</code>{" "}
                      page:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`import { ButtonGroup } from '@lm-org/rds';
import { useState } from 'react';`}
                    />

                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add this code above the &apos;return&apos; statement in{" "}
                      <code>App.tsx</code> page:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`const [statusSelection, setStatusSelection] = useState('active');`}
                    />

                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                      Add this code inside your page, between the{" "}
                      <code>&lt;ThemeProvider&gt;</code> tags:
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`<div className="flex flex-wrap gap-4 p-6">
    <ButtonGroup
        options={[{ label: 'Active', value: 'active' }, { label: 'Inactive', value: 'inactive' }, { label: 'Pending', value: 'pending' }, { label: 'Suspended', value: 'suspended' }]}
        value={statusSelection}
        onChange={val => setStatusSelection(val as string)}
        variant="outlined"
        color="success"
        aria-label="Status selection"
    />
</div>`}
                    />
                  </Accordion>
                </div>
              </div>
            </Card>

            {/* Split Button */}
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader
                  title="Split Button"
                  description="A primary action with a dropdown for related secondary actions. Use for actions with multiple ways to execute."
                />
                <div className="mb-4">
                  <SplitButton
                    primaryAction={{
                      label: "Generate Report",
                      onClick: () =>
                        alert(`Generating ${splitButtonValue} report`),
                    }}
                    options={[
                      { label: "Download PDF", value: "pdf" },
                      { label: "Email Report", value: "email" },
                      { label: "Schedule Report", value: "schedule" },
                    ]}
                    value={splitButtonValue}
                    onChange={setSplitButtonValue}
                    variant="filled"
                    color="primary"
                    aria-label="Report generation options"
                  />
                </div>

                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                >
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { SplitButton } from '@lm-org/rds';
import { useState } from 'react';
`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code above the &apos;return&apos; statement in{" "}
                    <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [splitButtonValue, setSplitButtonValue] = useState('pdf');`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="flex flex-wrap gap-4 p-6">
  <SplitButton
      primaryAction={{
          label: 'Generate Report',
          onClick: () => alert(\`Generating ${splitButtonValue} report\`)
      }}
      options={[
          { label: 'Download PDF', value: 'pdf' },
          { label: 'Email Report', value: 'email' },
          { label: 'Schedule Report', value: 'schedule' }
      ]}
      value={splitButtonValue}
      onChange={setSplitButtonValue}
      variant="filled"
      color="primary"
      aria-label="Report generation options"
  />
</div>`}
                  />
                </Accordion>
              </div>
            </Card>
          </section>
          {/* Best Practices */}
          <section id="best-practices" className="mb-12">
            <SectionHeader
              title="Best Practices"
              description="Guidelines for implementing button groups with proper accessibility and user experience."
            />
            <BestPractices
              doItems={[
                { text: "Group related actions together logically" },
                { text: "Use consistent variants within the same interface" },
                { text: "Provide clear visual feedback for selected states" },
                { text: "Include proper ARIA labels for screen readers" },
                { text: "Use icons with text labels when space allows" },
                {
                  text: "Limit button groups to 2-5 options for optimal usability",
                },
                {
                  text: "Use split buttons for primary action + related options",
                },
                { text: "Ensure sufficient color contrast in all states" },
              ]}
              dontItems={[
                { text: "Mix different variants in the same group" },
                { text: "Use button groups for unrelated actions" },
                { text: "Create overly long button groups (6+ options)" },
                { text: "Rely solely on color to indicate selection" },
                { text: "Use button groups for navigation (use tabs instead)" },
                { text: "Make button groups too small for touch targets" },
                { text: "Disable entire groups without clear feedback" },
                { text: "Use complex icons without tooltips or labels" },
              ]}
            />
          </section>
          {/* Accessibility */}
          <section id="accessibility">
            <AccessibilitySection
              componentName="Button Group"
              keyboardShortcuts={[
                {
                  key: "Tab",
                  description: "Navigate between button groups and buttons",
                },
                {
                  key: "Arrow Keys",
                  description: "Navigate within button group",
                },
                { key: "Space/Enter", description: "Select button option" },
                { key: "Escape", description: "Close split button menu" },
              ]}
              ariaLabels={[
                "Use aria-label to describe button group purpose",
                'Include role="group" for button groups',
                "Use aria-pressed for toggle states",
              ]}
              screenReaderFeatures={[
                "Button group purpose is announced",
                "Selected state is communicated",
                "Option count and position are announced",
              ]}
              additionalNotes={[
                "Group related buttons with proper semantics",
                "Provide clear visual focus indicators",
                "Ensure adequate spacing between button groups",
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Buttons",
              path: "/docs/components/buttons",
            }}
            nextPage={{
              title: "Cards",
              path: "/docs/components/cards",
            }}
          />
        </div>

        <div className="hidden w-64 3xl:block" />
      </div>
    </div>
  );
};

export default ButtonGroupsPage;
