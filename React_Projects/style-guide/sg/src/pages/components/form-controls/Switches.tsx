import { ToggleLeft } from "lucide-react";
import React, { useState, useEffect } from "react";

import { AccessibilitySection } from "../../../components/AccessibilitySection";
import { BestPractices } from "../../../components/BestPractices";
import { CodeBlock } from "../../../components/CodeBlock";
import { Accordion } from "../../../components/common/Accordion";
import { Card } from "../../../components/common/Card/Card";
import { FormLabel } from "../../../components/common/FormLabel/FormLabel";
import { SectionHeader } from "../../../components/common/SectionHeader";
import { Switch } from "../../../index";
import { OnThisPage } from "../../../components/OnThisPage";
import { PageHeader } from "../../../components/PageHeader";
import { ComponentPageSkeleton } from "../../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../../components/PageNavigation";

const Switches: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  // Basic switches state
  const [basicStates, setBasicStates] = useState({
    default: true,
  });

  // Color variations state
  const [colorStates, setColorStates] = useState({
    primary: true,
    secondary: false,
    success: true,
    error: false,
  });

  const sections = [
    { id: "variants", title: "Switch Variants" },
    { id: "colors", title: "Colors" },
    { id: "best-practices", title: "Best Practices" },
    { id: "accessibility", title: "Accessibility" },
  ];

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
          title="Switches"
          description="Switches allow users to toggle between two states, typically on and off. They provide immediate feedback and are perfect for settings and preferences."
          icon={<ToggleLeft />}
        />
      </div>

      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0">
          <SectionHeader title="Variants" variant="h2" />
          {/* Switch Variants */}
          <section id="variants" className="mb-8">
            <Card>
              <div className="p-6">
                <SectionHeader
                  title="Switch Variants"
                  description="Different switch variants for various use cases and user interactions."
                />
                <div className="flex justify-start">
                  <div className="flex flex-col">
                    <FormLabel
                      className="rcx-form-label"
                      helpText="Use the default switch variant for most toggle scenarios. It provides clear visual feedback and follows Material Design 3 principles."
                    >
                      Default
                    </FormLabel>
                    <Switch
                      id="default-variant"
                      variant="default"
                      checked={basicStates.default}
                      onChange={(checked) =>
                        setBasicStates((prev) => ({
                          ...prev,
                          default: checked,
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0">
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
                        code={`import { Switch } from '@lm-org/rds';
import { useState } from 'react';
`}
                      />
                    </div>
                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add the below code above the &apos;return&apos;
                        statement in your App.tsx page:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`const [basicStates, setBasicStates] = useState({
  default: true,
});`}
                      />
                    </div>
                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add this code inside your page, between your
                        ThemeProvider tags in App.tsx:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`<div className="space-y-1 p-6">
  <Switch
    id="default-variant"
    variant="default"
    checked={basicStates.default}
    onChange={(checked) =>
      setBasicStates((prev) => ({
        ...prev,
        default: checked,
      }))
    }
  />
</div>`}
                      />
                    </div>
                  </div>
                </Accordion>
              </div>
            </Card>
          </section>

          {/* Colors */}
          <section id="colors" className="mb-8">
            <Card>
              <div className="p-6">
                <SectionHeader
                  title="Colors"
                  description="Color variants for switches to match different contexts and themes. Use Tab to navigate between switches and Space/Enter to toggle them."
                />
                <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
                  <div className="flex flex-col">
                    <FormLabel
                      className="rcx-form-label"
                      helpText="Use primary color for main actions and primary settings. This is the default color that matches your brand's primary color."
                    >
                      Primary
                    </FormLabel>
                    <Switch
                      id="primary-color"
                      color="primary"
                      checked={colorStates.primary}
                      onChange={(checked) =>
                        setColorStates((prev) => ({
                          ...prev,
                          primary: checked,
                        }))
                      }
                      aria-label="Toggle primary color switch"
                    />
                  </div>

                  <div className="flex flex-col">
                    <FormLabel
                      className="rcx-form-label"
                      helpText="Use secondary color for less prominent settings or alternative options. Provides visual hierarchy without competing with primary actions."
                    >
                      Secondary
                    </FormLabel>
                    <Switch
                      id="secondary-color"
                      color="secondary"
                      checked={colorStates.secondary}
                      onChange={(checked) =>
                        setColorStates((prev) => ({
                          ...prev,
                          secondary: checked,
                        }))
                      }
                      aria-label="Toggle secondary color switch"
                    />
                  </div>

                  <div className="flex flex-col">
                    <FormLabel
                      className="rcx-form-label"
                      helpText="Use success color for positive actions or settings that enable beneficial features. Indicates something good or enabled."
                    >
                      Success
                    </FormLabel>
                    <Switch
                      id="success-color"
                      color="success"
                      checked={colorStates.success}
                      onChange={(checked) =>
                        setColorStates((prev) => ({
                          ...prev,
                          success: checked,
                        }))
                      }
                      aria-label="Toggle success color switch"
                    />
                  </div>

                  <div className="flex flex-col">
                    <FormLabel
                      className="rcx-form-label"
                      helpText="Use error color for destructive actions or settings that might cause issues. Use sparingly and only when appropriate."
                    >
                      Error
                    </FormLabel>
                    <Switch
                      id="error-color"
                      color="error"
                      checked={colorStates.error}
                      onChange={(checked) =>
                        setColorStates((prev) => ({
                          ...prev,
                          error: checked,
                        }))
                      }
                      aria-label="Toggle error color switch"
                    />
                  </div>

                </div>
              
              </div>

              <div className="p-6 pt-0">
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
                        code={`import { Switch } from '@lm-org/rds';
import { useState } from 'react';
`}
                      />
                    </div>
                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add the below code above the &apos;return&apos;
                        statement in your App.tsx page:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`const [colorStates, setColorStates] = useState({
  primary: true,
  secondary: false,
  success: true,
  error: false,
});`}
                      />
                    </div>
                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add this code inside your page, between your
                        ThemeProvider tags in App.tsx:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`<div className="grid grid-cols-2 gap-8 md:grid-cols-4 p-6 max-w-sm">
  <Switch
    id="primary-color"
    color="primary"
    checked={colorStates.primary}
    onChange={(checked) =>
      setColorStates((prev) => ({
        ...prev,
        primary: checked,
      }))
    }
    aria-label="Toggle primary color switch"
  />
  <Switch
    id="secondary-color"
    color="secondary"
    checked={colorStates.secondary}
    onChange={(checked) =>
      setColorStates((prev) => ({
        ...prev,
        secondary: checked,
      }))
    }
    aria-label="Toggle secondary color switch"
  />
  <Switch
    id="success-color"
    color="success"
    checked={colorStates.success}
    onChange={(checked) =>
      setColorStates((prev) => ({
        ...prev,
        success: checked,
      }))
    }
    aria-label="Toggle success color switch"
  />
  <Switch
    id="error-color"
    color="error"
    checked={colorStates.error}
    onChange={(checked) =>
      setColorStates((prev) => ({
        ...prev,
        error: checked,
      }))
    }
    aria-label="Toggle error color switch"
  />
</div>`}
                      />
                    </div>
                  </div>
                </Accordion>
              </div>
            </Card>
          </section>


          {/* Best Practices */}
          <section id="best-practices">
            <SectionHeader
              title="Best Practices"
              description="Guidelines for implementing switches with proper accessibility and user experience."
            />
            <BestPractices
              doItems={[
                {
                  text: "Use switches for binary settings that take effect immediately",
                },
                {
                  text: "Provide clear, descriptive labels that explain what the switch controls",
                },
                {
                  text: "Use consistent switch variants throughout your application",
                },
                { text: "Group related switches together logically" },
                {
                  text: "Provide visual feedback when the switch state changes",
                },
                {
                  text: "Use appropriate colors that match your design system",
                },
                {
                  text: "Include descriptions for complex or unfamiliar settings",
                },
                {
                  text: "Ensure switches are easily accessible via keyboard navigation",
                },
              ]}
              dontItems={[
                {
                  text: "Use switches for actions that require confirmation or have consequences",
                },
                { text: "Use switches when you have more than two options" },
                {
                  text: "Place switches too close together, making them hard to tap",
                },
                { text: "Use vague or ambiguous labels" },
                { text: "Delay applying changes when a switch is toggled" },
                { text: "Use switches for navigation or actions" },
                { text: "Override the natural on/off expectations" },
                { text: "Make switches too small for touch targets (< 44px)" },
              ]}
            />
          </section>


                    {/* Accessibility */}
                    <section id="accessibility" className="mt-12 mb-12">
            <AccessibilitySection
              componentName="Switch"
              keyboardShortcuts={[
                { key: "Space", description: "Toggle switch state" },
              ]}
              ariaLabels={[
                "Use proper labels associated with switches",
                "Provide fieldset and legend for switch groups",
              ]}
              screenReaderFeatures={[
                "Switch state (checked/unchecked) is announced",
                "Group relationships are communicated",
              ]}
              additionalNotes={[
                "Group related switches with proper semantics",
                "Provide clear visual focus indicators",
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Select Inputs",
              path: "/docs/components/form-controls/select-inputs",
            }}
            nextPage={{
              title: "Text Inputs",
              path: "/docs/components/form-controls/text-inputs",
            }}
          />
        </div>

        {/* Right Sidebar - On This Page */}
        <div className="hidden w-64 3xl:block">
          <OnThisPage sections={sections} />
        </div>
      </div>
    </div>
  );
};

export default Switches;
