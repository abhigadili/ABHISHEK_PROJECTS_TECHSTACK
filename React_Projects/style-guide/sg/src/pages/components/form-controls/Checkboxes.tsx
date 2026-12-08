import { AlertCircle, Check, Info } from "lucide-react";
import React, { useState, useEffect } from "react";

import { AccessibilitySection } from "../../../components/AccessibilitySection";
import { BestPractices } from "../../../components/BestPractices";
import { CodeBlock } from "../../../components/CodeBlock";
import { Accordion } from "../../../components/common/Accordion/Accordion";
import { Card } from "../../../components/common/Card/Card";
import { Checkbox } from "../../../components/common/Checkbox/Checkbox";
import { SectionHeader } from "../../../components/common/SectionHeader";
import { Tooltip } from "../../../components/common/Tooltip/Tooltip";
import { PageHeader } from "../../../components/PageHeader";
import { ComponentPageSkeleton } from "../../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../../components/PageNavigation";

const Checkboxes: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  // Checkbox states
  const [checkboxState, setCheckboxState] = useState({
    basic: false,
    indeterminate: false,
    disabled: false,
    error: false,
    group1: false,
    group2: false,
    group3: false,
  });

  const handleCheckboxChange = (name: string, checked: boolean) => {
    setCheckboxState((prev) => ({ ...prev, [name]: checked }));
  };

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
        title="Checkboxes"
        description="Checkboxes allow users to select one or more items from a set and can be used to turn an option on or off."
        icon={<Check />}
      />

      <div className="flex flex-col gap-8 2xl:flex-row">
        <div className="flex-1 min-w-0">
          {/* Types */}
          <section className="mb-12">
            <SectionHeader title="Variants" variant="h2" />

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <Card>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
                      Basic Checkbox
                    </h3>
                    <Tooltip title="Use for simple binary choices where users can select or deselect an option. Common in forms, settings, and preference panels.">
                      <Info className="w-4 h-4 text-[--md-sys-color-on-surface-variant] cursor-help" />
                    </Tooltip>
                  </div>
                  <div className="space-y-6">
                    <Checkbox
                      id="basic-checkbox"
                      label="Basic Checkbox"
                      checked={checkboxState.basic}
                      onChange={(checked) =>
                        handleCheckboxChange("basic", checked)
                      }
                    />
                  </div>
                </div>
              </Card>

              <Card>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
                      Indeterminate Checkbox
                    </h3>
                    <Tooltip title="Use when a parent checkbox represents a group of child checkboxes where some (but not all) are selected. Common in file managers and data tables.">
                      <Info className="w-4 h-4 text-[--md-sys-color-on-surface-variant] cursor-help" />
                    </Tooltip>
                  </div>
                  <div className="space-y-6">
                    <Checkbox
                      id="indeterminate-checkbox"
                      label="Indeterminate Checkbox"
                      checked={checkboxState.indeterminate}
                      indeterminate={true}
                      onChange={(checked) =>
                        handleCheckboxChange("indeterminate", checked)
                      }
                    />
                  </div>
                </div>
              </Card>
            </div>
          </section>

          {/* Code Snippets for Variants */}
          <section className="mb-12">
            <div className="space-y-6">
              <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
                  Basic Checkbox Usage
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
                    code={`import { Checkbox } from '@lm-org/rds';
import { useState } from 'react';`}
                  />
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add the following code above the &apos;return&apos;
                    statement in your <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [checkboxState, setCheckboxState] = useState(false);`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="p-6">
  <Checkbox
    id="basic-checkbox"
    label="Basic Checkbox"
    checked={checkboxState}
    onChange={(checked: boolean) => setCheckboxState(checked)}
  />
</div>`}
                  />
                </Accordion>
              </div>

              <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
                  Indeterminate Checkbox Usage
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
                    code={`import { Checkbox } from '@lm-org/rds';
import { useState } from 'react';`}
                  />
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add the following code above the &apos;return&apos;
                    statement in your <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [indeterminateState, setIndeterminateState] = useState(false);`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="p-6">
  <Checkbox
    id="indeterminate-checkbox"
    label="Indeterminate Checkbox"
    checked={indeterminateState}
    indeterminate={true}
    onChange={(checked: boolean) => setIndeterminateState(checked)}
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
              description="Different checkbox states for validation and user feedback."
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
                    <Checkbox
                      id="disabled-checkbox"
                      label="Disabled Checkbox"
                      checked={checkboxState.disabled}
                      disabled={true}
                      onChange={(checked) =>
                        handleCheckboxChange("disabled", checked)
                      }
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
                    <Tooltip title="Use when there's a validation error, such as a required checkbox that hasn't been selected or when the selection conflicts with other form rules.">
                      <Info className="w-4 h-4 text-[--md-sys-color-on-surface-variant] cursor-help" />
                    </Tooltip>
                  </div>
                  <div className="space-y-6">
                    <Checkbox
                      id="error-checkbox"
                      label="Terms and Conditions"
                      checked={checkboxState.error}
                      error={!checkboxState.error}
                      helperText={
                        !checkboxState.error ? (
                          <div className="flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-[--md-sys-color-error] flex-shrink-0" />
                            <span className="text-[--md-sys-color-error]">
                              You must accept the terms and conditions to
                              continue
                            </span>
                          </div>
                        ) : (
                          ""
                        )
                      }
                      onChange={(checked) =>
                        handleCheckboxChange("error", checked)
                      }
                    />
                  </div>
                </div>
              </Card>
            </div>
          </section>

          {/* Code Snippets for States */}
          <section className="mb-12">
            <div className="space-y-6">
              <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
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
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Checkbox } from '@lm-org/rds';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="p-6">
  <Checkbox
    id="disabled-checkbox"
    label="Disabled Checkbox"
    disabled={true}
  />
</div>`}
                  />
                </Accordion>
              </div>

              <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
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
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Checkbox } from '@lm-org/rds';`}
                  />
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add the following code above the &apos;return&apos;
                    statement in your <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [errorState, setErrorState] = useState(false);`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="p-6">
  <Checkbox
    id="error-checkbox"
    label="Terms and Conditions"
    checked={errorState}
    error={!errorState}
    helperText={
      !errorState ? (
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-[--md-sys-color-error] flex-shrink-0" />
          <span>
            You must accept the terms and conditions to continue
          </span>
        </div>
      ) : (
        ""
      )
    }
    onChange={(checked: boolean) => setErrorState(checked)}
  />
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
              description="Guidelines for implementing checkboxes with proper accessibility and user experience."
            />
            <BestPractices
              doItems={[
                { text: "Use positive, active wording for checkbox labels" },
                { text: "Group related checkboxes together" },
                { text: "Align checkboxes vertically for better readability" },
                {
                  text: "Use checkboxes for binary choices or multiple selections",
                },
                { text: "Provide clear visual feedback when checked" },
              ]}
              dontItems={[
                {
                  text: "Use checkboxes for exclusive choices (use radio buttons instead)",
                },
                { text: "Use negative wording that could cause confusion" },
                { text: "Place checkboxes too close together" },
                { text: "Use checkboxes for actions (use buttons instead)" },
                { text: "Hide the checkbox indicator" },
              ]}
            />
          </section>

          {/* Accessibility */}
          <section id="accessibility" className="mt-12 mb-12">
            <AccessibilitySection
              overrideDefaultShortcuts={true}
              componentName="Checkbox"
              keyboardShortcuts={[
                { key: "Space", description: "Toggle checkbox state" },
                { key: "Enter", description: "Submit form (when focused)" },
              ]}
              ariaLabels={[
                "Use proper labels associated with checkboxes",
                "Provide fieldset and legend for checkbox groups",
              ]}
              screenReaderFeatures={[
                "Checkbox state (checked/unchecked) is announced",
                "Group relationships are communicated",
              ]}
              additionalNotes={[
                "Group related checkboxes with proper semantics",
                "Provide clear visual focus indicators",
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Dividers",
              path: "/docs/components/dividers",
            }}
            nextPage={{
              title: "Date & Time Picker",
              path: "/docs/components/form-controls/date-time-picker",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Checkboxes;
