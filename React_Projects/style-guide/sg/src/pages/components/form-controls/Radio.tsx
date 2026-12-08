import { AlertCircle, Info, List } from "lucide-react";
import React, { useState, useEffect } from "react";

import { AccessibilitySection } from "../../../components/AccessibilitySection";
import { BestPractices } from "../../../components/BestPractices";
import { CodeBlock } from "../../../components/CodeBlock";
import { Radio, Card, Tooltip, SectionHeader, Accordion } from "../../../index";
import { PageHeader } from "../../../components/PageHeader";
import { ComponentPageSkeleton } from "../../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../../components/PageNavigation";

const RadioButtons: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  // Radio states
  const [selectedValue, setSelectedValue] = useState("option1");
  const [_paymentMethod, _setPaymentMethod] = useState("credit");
  const [errorValue, setErrorValue] = useState("");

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
      <div className="space-y-4">
        <PageHeader
          title="Radio Buttons"
          description="Radio buttons allow users to select one option from a set. They are used when there are multiple options but only one can be selected."
          icon={<List />}
        />
      </div>

      <div className="flex flex-col gap-8 2xl:flex-row">
        <div className="flex-1 min-w-0">
          {/* Basic Radio Buttons */}
          <section className="mb-12">
            <SectionHeader title="Variants" variant="h2" />
            <Card>
              <div className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
                    Basic Example
                  </h3>
                  <Tooltip title="Use for simple single-choice selections where only one option can be selected at a time. Common in forms, settings, and preference panels.">
                    <Info className="w-4 h-4 text-[--md-sys-color-on-surface-variant] cursor-help" />
                  </Tooltip>
                </div>
                <div className="space-y-6">
                  <div className="">
                    <Radio
                      id="radio-1"
                      name="radio-group"
                      label="Option 1"
                      value="option1"
                      checked={selectedValue === "option1"}
                      onChange={(value) => setSelectedValue(value)}
                    />

                    <Radio
                      id="radio-2"
                      name="radio-group"
                      label="Option 2"
                      value="option2"
                      checked={selectedValue === "option2"}
                      onChange={(value) => setSelectedValue(value)}
                    />

                    <Radio
                      id="radio-3"
                      name="radio-group"
                      label="Option 3"
                      value="option3"
                      checked={selectedValue === "option3"}
                      onChange={(value) => setSelectedValue(value)}
                    />
                  </div>
                </div>
              </div>
            </Card>
          </section>
          <section className="mb-12">
            <div className="space-y-6">
              <div className=" p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
                  Basic Radio Buttons Usage
                </h3>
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
                    code={`import { useState } from 'react';
import { Radio } from '@lm-org/rds';`}
                  />
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add the following code above the &apos;return&apos;
                    statement in your <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [selectedValue, setSelectedValue] = useState("option1");`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="p-6">
  <Radio
    id="radio-1"
    name="radio-group"
    label="Option 1"
    value="option1"
    checked={selectedValue === "option1"}
    onChange={(value) => setSelectedValue(value)}
  />

  <Radio
    id="radio-2"
    name="radio-group"
    label="Option 2"
    value="option2"
    checked={selectedValue === "option2"}
    onChange={(value) => setSelectedValue(value)}
  />

  <Radio
    id="radio-3"
    name="radio-group"
    label="Option 3"
    value="option3"
    checked={selectedValue === "option3"}
    onChange={(value) => setSelectedValue(value)}
  />
</div>`}
                  />
                </Accordion>
              </div>
            </div>
          </section>

          {/* States */}
          <section className="mb-12">
            <SectionHeader
              title="States"
              description="Different radio button states for validation and user feedback."
            />
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <Card>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
                      Disabled State
                    </h3>
                    <Tooltip title="Use when the option is not available due to dependencies, permissions, or current context. Should provide clear indication of why it's disabled.">
                      <Info className="w-4 h-4 text-[--md-sys-color-on-surface-variant] cursor-help" />
                    </Tooltip>
                  </div>
                  <div className="space-y-6">
                    <Radio
                      id="radio-disabled"
                      name="radio-disabled"
                      label="Disabled Option"
                      value="disabled"
                      checked={false}
                      disabled={true}
                    />
                  </div>
                </div>
              </Card>
              <Card>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
                      Error State
                    </h3>
                    <Tooltip title="Use when there's a validation error, such as a required radio that hasn't been selected or when the selection conflicts with other form rules.">
                      <Info className="w-4 h-4 text-[--md-sys-color-on-surface-variant] cursor-help" />
                    </Tooltip>
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-row gap-2">
                      <Radio
                        id="radio-error-1"
                        name="error-group"
                        label="Option 1"
                        value="option1"
                        checked={errorValue === "option1"}
                        onChange={(value) => setErrorValue(value)}
                      />
                      <Radio
                        id="radio-error-2"
                        name="error-group"
                        label="Option 2"
                        value="option2"
                        checked={errorValue === "option2"}
                        onChange={(value) => setErrorValue(value)}
                      />
                    </div>
                    {!errorValue && (
                      <div className="flex items-center gap-2 text-[--md-sys-color-error] text-sm">
                        <AlertCircle className="flex-shrink-0 w-4 h-4" />
                        <span>You must select an option to continue</span>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </div>
          </section>
                    {/* Disabled State Usage */}
                    <section className="mb-12">
            <div className="space-y-6">
              <div className=" p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
                  Disabled State Usage
                </h3>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Radio } from '@lm-org/rds';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="p-6">
  <Radio
    id="radio-disabled"
    name="radio-disabled"
    label="Disabled Option"
    value="disabled"
    checked={false}
    disabled={true}
  />
</div>`}
                  />
                </Accordion>
              </div>
            </div>
          </section>
          <section className="mb-12">
            <div className="space-y-6">
              <div className=" p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
                  Error State Usage
                </h3>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { useState } from 'react';
import { Radio } from '@lm-org/rds';
import { AlertCircle } from 'lucide-react';`}
                  />
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add the following code above the &apos;return&apos;
                    statement in your <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [selectedValue, setSelectedValue] = useState("");`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="space-y-1 p-6">
  <div className="flex flex-row gap-2">
    <Radio
      id="radio-error-1"
      name="error-group"
      label="Option 1"
      value="option1"
      checked={selectedValue === "option1"}
      onChange={(value) => setSelectedValue(value)}
    />
    <Radio
      id="radio-error-2"
      name="error-group"
      label="Option 2"
      value="option2"
      checked={selectedValue === "option2"}
      onChange={(value) => setSelectedValue(value)}
    />
  </div>
  {!selectedValue && (
    <div className="flex items-center gap-2 text-[--md-sys-color-error] text-sm">
      <AlertCircle className="flex-shrink-0 w-4 h-4" />
      <span>You must select an option to continue</span>
    </div>
  )}
</div>`}
                  />
                </Accordion>
              </div>
            </div>
          </section>



          {/* Best Practices */}
          <section>
            <SectionHeader
              title="Best Practices"
              description="Guidelines for implementing radio buttons with proper accessibility and user experience."
            />
            <BestPractices
              doItems={[
                {
                  text: "Use radio buttons when only one option can be selected",
                },
                {
                  text: "Arrange radio buttons vertically for better readability",
                },
                { text: "Group related radio buttons together" },
                { text: "Use clear, concise labels" },
                { text: "Consider pre-selecting the most common option" },
              ]}
              dontItems={[
                {
                  text: "Use radio buttons for optional selections (use checkboxes instead)",
                },
                {
                  text: "Use radio buttons when multiple selections are allowed",
                },
                { text: "Place radio buttons too close together" },
                { text: "Use radio buttons for actions (use buttons instead)" },
                {
                  text: "Leave all radio buttons unselected in a required group",
                },
              ]}
            />
          </section>

          {/* Accessibility */}
          <section id="accessibility" className="mt-12 mb-12">
            <AccessibilitySection
              componentName="Radio Button"
              overrideDefaultShortcuts={true}
              keyboardShortcuts={[
                { key: "Arrow Left", description: "Navigate to previous radio button" },
                { key: "Arrow Right", description: "Navigate to next radio button" },
                { key: "Space", description: "Toggle radio button state" },
                { key: "Enter", description: "Submit form (when focused)" },
              ]}
              ariaLabels={[
                "Use proper labels associated with radio buttons",
                "Provide fieldset and legend for radio button groups",
              ]}
              screenReaderFeatures={[
                "Radio button state (checked/unchecked) is announced",
                "Group relationships are communicated",
              ]}
              additionalNotes={[
                "Group related radio buttons with proper semantics",
                "Provide clear visual focus indicators",
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Date & Time Picker",
              path: "/docs/components/form-controls/date-time-picker",
            }}
            nextPage={{
              title: "Select Inputs",
              path: "/docs/components/form-controls/select-inputs",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default RadioButtons;
