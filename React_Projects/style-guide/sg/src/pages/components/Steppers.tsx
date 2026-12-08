import {
  StepForward,
  StepBack,
  Check,
  Layers,
  FileText,
  Settings,
  User,
  ShieldCheck,
} from "lucide-react";
import React, { useState, useEffect } from "react";

import { AccessibilitySection } from "../../components/AccessibilitySection";
import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion } from "../../components/common/Accordion/Accordion";
import { Button } from "../../components/common/Button/Button";
import { Card } from "../../components/common/Card/Card";
import { SectionHeader } from "../../components/common/SectionHeader";
import { Stepper } from "../../components/common/Stepper/Stepper";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";

const SteppersPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [horizontalActiveStep, setHorizontalActiveStep] = useState(1);
  const [verticalActiveStep, setVerticalActiveStep] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const horizontalSteps = [
    {
      title: "Account",
      description: "Personal information",
      icon: <User className="w-5 h-5" />,
    },
    {
      title: "Details",
      description: "Additional information",
      icon: <FileText className="w-5 h-5" />,
    },
    {
      title: "Security",
      description: "Security settings",
      icon: <ShieldCheck className="w-5 h-5" />,
    },
    {
      title: "Complete",
      description: "Review and submit",
      icon: <Check className="w-5 h-5" />,
    },
  ];

  const verticalSteps = [
    {
      title: "Step 1: Account Setup",
      description: "Create your account",
      icon: <User className="w-5 h-5" />,
    },
    {
      title: "Step 2: Project Details",
      description: "Enter your project information",
      icon: <FileText className="w-5 h-5" />,
    },
    {
      title: "Step 3: Configuration",
      description: "Configure your project settings",
      icon: <Settings className="w-5 h-5" />,
    },
    {
      title: "Step 4: Review & Submit",
      description: "Review your information",
      icon: <Check className="w-5 h-5" />,
    },
  ];

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
        title="Steppers"
        description="Steppers display progress through a sequence of logical and numbered steps. They may also be used for navigation."
        icon={<Layers />}
      />

      <div className="flex flex-col gap-8 2xl:flex-row">
        <div className="flex-1 min-w-0">
          <SectionHeader title="Variants" variant="h2" />
          {/* Horizontal Stepper */}
          <section className="mb-8">
            <SectionHeader
              title="Horizontal Stepper"
              description="Horizontal step-by-step navigation for multi-step processes and workflows."
            />
            <Card>
              <div className="p-6">
                <div className="flex flex-col items-center w-full">
                  <div className="w-full mx-auto">
                    <Stepper
                      steps={horizontalSteps}
                      activeStep={horizontalActiveStep}
                      orientation="horizontal"
                      onChange={setHorizontalActiveStep}
                    />
                  </div>
                </div>
                <div className="mt-8 p-6 bg-[--md-sys-color-surface-container] rounded">
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Step {horizontalActiveStep + 1}:{" "}
                    {horizontalSteps[horizontalActiveStep].title}
                  </h3>
                  <p className="text-[--md-sys-color-on-surface-variant] mb-6">
                    {horizontalSteps[horizontalActiveStep].description}
                  </p>
                  <div className="flex justify-between">
                    <Button
                      variant="outlined"
                      onClick={() =>
                        setHorizontalActiveStep((prev) => Math.max(0, prev - 1))
                      }
                      disabled={horizontalActiveStep === 0}
                      leftIcon={<StepBack className="w-4 h-4" />}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="filled"
                      onClick={() =>
                        setHorizontalActiveStep((prev) =>
                          Math.min(horizontalSteps.length - 1, prev + 1)
                        )
                      }
                      disabled={
                        horizontalActiveStep === horizontalSteps.length - 1
                      }
                      rightIcon={<StepForward className="w-4 h-4" />}
                    >
                      Next
                    </Button>
                  </div>
                </div>
                {/* Horizontal Stepper Code Snippet */}
                <div className="mt-8">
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
                          code={`import { Button, Card, Stepper } from '@lm-org/rds';
import { Check, FileText, ShieldCheck, StepBack, StepForward, User } from 'lucide-react';
import { useState } from 'react';`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add below code above the &apos;return&apos; statement
                          in App.tsx page:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`const [horizontalActiveStep, setHorizontalActiveStep] = useState(1);
const horizontalSteps = [
  { title: 'Account', description: 'Personal information', icon: <User className="w-5 h-5" /> },
  { title: 'Details', description: 'Additional information', icon: <FileText className="w-5 h-5" /> },
  { title: 'Security', description: 'Security settings', icon: <ShieldCheck className="w-5 h-5" /> },
  { title: 'Complete', description: 'Review and submit', icon: <Check className="w-5 h-5" /> }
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
                          code={`<div className="p-6">
  <Card className='p-6'>
    <div className="flex flex-col items-center w-full">
      <div className="w-full mx-auto">
        <Stepper
          steps={horizontalSteps}
          activeStep={horizontalActiveStep}
          orientation="horizontal"
          onChange={setHorizontalActiveStep}
        />
      </div>
    </div>
    <div className="mt-8 p-6 bg-[--md-sys-color-surface-container] rounded">
      <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
        Step {horizontalActiveStep + 1}: {horizontalSteps[horizontalActiveStep].title}
      </h3>
      <p className="text-[--md-sys-color-on-surface-variant] mb-6">
        {horizontalSteps[horizontalActiveStep].description}
      </p>
      <div className="flex justify-between">
        <Button
          variant="outlined"
          onClick={() => setHorizontalActiveStep(prev => Math.max(0, prev - 1))}
          disabled={horizontalActiveStep === 0}
          leftIcon={<StepBack className="w-4 h-4" />}
        >
          Previous
        </Button>
        <Button
          variant="filled"
          onClick={() => setHorizontalActiveStep(prev => Math.min(horizontalSteps.length - 1, prev + 1))}
          disabled={horizontalActiveStep === horizontalSteps.length - 1}
          rightIcon={<StepForward className="w-4 h-4" />}
        >
          Next
        </Button>
      </div>
    </div>
  </Card>
</div>`}
                        />
                      </div>
                    </div>
                  </Accordion>
                </div>
              </div>
            </Card>
          </section>

          {/* Vertical Stepper */}
          <section className="mb-12">
            <SectionHeader
              title="Vertical Stepper"
              description="Vertical step-by-step navigation for complex multi-step processes with detailed content."
            />
            <Card>
              <div className="p-6">
                <div className="flex flex-col gap-8 md:flex-row">
                  <div className="w-full md:w-1/3">
                    <Stepper
                      steps={verticalSteps}
                      activeStep={verticalActiveStep}
                      orientation="vertical"
                      onChange={setVerticalActiveStep}
                    />
                  </div>
                  <div className="md:w-2/3 w-full p-6 bg-[--md-sys-color-surface-container] rounded">
                    <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      {verticalSteps[verticalActiveStep].title}
                    </h3>
                    <p className="text-[--md-sys-color-on-surface-variant] mb-6">
                      {verticalSteps[verticalActiveStep].description}
                    </p>
                    <div className="flex justify-between">
                      <Button
                        variant="outlined"
                        onClick={() =>
                          setVerticalActiveStep((prev) => Math.max(0, prev - 1))
                        }
                        disabled={verticalActiveStep === 0}
                        leftIcon={<StepBack className="w-4 h-4" />}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="filled"
                        onClick={() =>
                          setVerticalActiveStep((prev) =>
                            Math.min(verticalSteps.length - 1, prev + 1)
                          )
                        }
                        disabled={
                          verticalActiveStep === verticalSteps.length - 1
                        }
                        rightIcon={<StepForward className="w-4 h-4" />}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                </div>
                {/* Vertical Stepper Code Snippet */}
                <div className="mt-8">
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
                          code={`import { Button, Card, Stepper } from '@lm-org/rds';
import { Check, FileText, Settings, StepBack, StepForward, User } from 'lucide-react';
import { useState } from 'react';`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code above the &apos;return&apos; statement
                          in .tsx page:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`const [verticalActiveStep, setVerticalActiveStep] = useState(1);

const verticalSteps = [
  { title: 'Step 1: Account Setup', description: 'Create your account', icon: <User className="w-5 h-5" /> },
  { title: 'Step 2: Project Details', description: 'Enter your project information', icon: <FileText className="w-5 h-5" /> },
  { title: 'Step 3: Configuration', description: 'Configure your project settings', icon: <Settings className="w-5 h-5" /> },
  { title: 'Step 4: Review & Submit', description: 'Review your information', icon: <Check className="w-5 h-5" /> }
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
                          code={`<div className="p-6">
  <Card className="p-6">
    <div className="flex flex-col gap-8 md:flex-row">
      <div className="w-full md:w-1/3">
        <Stepper
          steps={verticalSteps}
          activeStep={verticalActiveStep}
          orientation="vertical"
          onChange={setVerticalActiveStep}
        />
      </div>
      <div className="md:w-2/3 w-full p-6 bg-[--md-sys-color-surface-container] rounded">
        <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
          {verticalSteps[verticalActiveStep].title}
        </h3>
        <p className="text-[--md-sys-color-on-surface-variant] mb-6">
          {verticalSteps[verticalActiveStep].description}
        </p>
        <div className="flex justify-between">
          <Button
            variant="outlined"
            onClick={() => setVerticalActiveStep(prev => Math.max(0, prev - 1))}
            disabled={verticalActiveStep === 0}
            leftIcon={<StepBack className="w-4 h-4" />}
          >
            Previous
          </Button>
          <Button
            variant="filled"
            onClick={() => setVerticalActiveStep(prev => Math.min(verticalSteps.length - 1, prev + 1))}
            disabled={verticalActiveStep === verticalSteps.length - 1}
            rightIcon={<StepForward className="w-4 h-4" />}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  </Card>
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
          <section>
            <SectionHeader
              title="Best Practices"
              description="Guidelines for implementing steppers with proper user experience and navigation patterns."
            />
            <BestPractices
              doItems={[
                { text: "Use steppers for multi-step processes" },
                { text: "Keep step labels clear and concise" },
                { text: "Show progress through the sequence" },
                { text: "Provide clear navigation between steps" },
                { text: "Use icons to enhance understanding" },
              ]}
              dontItems={[
                { text: "Don't use for simple processes with few steps" },
                { text: "Avoid using too many steps" },
                { text: "Don't hide critical information in later steps" },
                { text: "Avoid changing step order during the process" },
                { text: "Don't use for non-linear processes" },
              ]}
            />
          </section>
                {/* Accessibility */}
      <section id="accessibility" className="mb-12">
        <AccessibilitySection
          componentName="Stepper"
          keyboardShortcuts={[
            { key: "Enter", description: "Activate step" },
            { key: "Space", description: "Activate step" },
            { key: "Arrow Keys", description: "Navigate steps" },
            { key: "Escape", description: "Close step" },
            { key: "Tab", description: "Move focus to next step" },
          ]}
          ariaLabels={[
            "Use aria-expanded for step trigger state",
            'Include aria-haspopup="step" on trigger',
            'Use role="step" for step container',
            "Include aria-labelledby to link step to trigger",
          ]}
          screenReaderFeatures={[
            "Step state and content are announced",
            "Navigation instructions are provided",
            "Selection states are communicated",
          ]}
          additionalNotes={[
            "Ensure minimum 48px touch targets for mobile",
            "Provide clear focus indicators",
            "Support both mouse and keyboard interaction for navigation",
          ]}
        />
      </section>
          <PageNavigation
            previousPage={{
              title: "Progress Indicators",
              path: "/docs/components/progress-indicators",
            }}
            nextPage={{ title: "Tabs", path: "/docs/components/tabs" }}
          />
        </div>
      </div>
    </div>
  );
};

export default SteppersPage;
