import { Loader } from "lucide-react";
import React, { useState, useEffect } from "react";

import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion } from "../../components/common/Accordion";
import { Card } from "../../components/common/Card";
import { ProgressIndicator } from "../../components/common/ProgressIndicator";
import { SectionHeader } from "../../components/common/SectionHeader";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";

const ProgressIndicators: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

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
            title="Progress Indicators"
            description="Progress indicators inform users about the status of ongoing processes, such as point accumulation, tier progress, and reward redemption status."
            icon={<Loader className="w-8 h-8" />}
          />

          {/* Linear Progress */}
          <section id="linear-progress" className="mb-8 pt-8">
            <SectionHeader title="Variants" variant="h2" />
            <Card className="mb-8">
              <div className="p-6">
                <div className="mb-6">
                  <SectionHeader
                    title="Linear Progress"
                    description="Horizontal progress bars for showing completion status and advancement."
                  />
                </div>

                {/* Determinate Linear Progress */}
                <div className="mb-8">
                  <div className="mb-4">
                    <h4 className="text-lg font-medium text-[--md-sys-color-on-surface]">
                      Determinate
                    </h4>
                  </div>
                  <div className="bg-[--md-sys-color-surface] p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                    <ProgressIndicator
                      type="linear"
                      value={75}
                      showLabel={true}
                      label="Progress to Gold Tier"
                      showPercentage={true}
                    />
                  </div>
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
                          code={`import { ProgressIndicator } from '@lm-org/rds';`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code inside your page, between the{" "}
                          <code>&lt;ThemeProvider&gt;</code> tags:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`{/* Determinate Linear Progress */}
<div className='p-6'>
  <div className="bg-[--md-sys-color-surface] p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
    <ProgressIndicator
      type="linear"
      value={75}
      showLabel={true}
      label="Progress to Gold Tier"
      showPercentage={true}
    />
  </div>
</div>`}
                        />
                      </div>
                    </div>
                  </Accordion>
                </div>

                {/* Indeterminate Linear Progress */}
                <div className="mb-8">
                  <div className="mb-4">
                    <h4 className="text-lg font-medium text-[--md-sys-color-on-surface]">
                      Indeterminate
                    </h4>
                  </div>
                  <div className="bg-[--md-sys-color-surface] p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                    <ProgressIndicator
                      type="linear"
                      showLabel={true}
                      label="Processing..."
                    />
                  </div>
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
                          code={`import { ProgressIndicator } from '@lm-org/rds';`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code inside your page, between the{" "}
                          <code>&lt;ThemeProvider&gt;</code> tags:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`{/* Indeterminate Linear Progress */}
<div className='p-6'>
  <div className="bg-[--md-sys-color-surface] p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
    <ProgressIndicator
      type="linear"
      showLabel={true}
      label="Processing..."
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

          {/* Circular Progress */}
          <section id="circular-progress" className="mb-8">
            <Card className="mb-8">
              <div className="p-6">
                <div className="mb-6">
                  <SectionHeader
                    title="Circular Progress"
                    description="Circular progress indicators for compact status display and visual feedback."
                  />
                </div>

                {/* Determinate Circular Progress */}
                <div className="mb-8">
                  <div className="mb-4">
                    <h4 className="text-lg font-medium text-[--md-sys-color-on-surface]">
                      Determinate
                    </h4>
                  </div>
                  <div className="bg-[--md-sys-color-surface] p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                    <div className="flex items-center gap-8">
                      <ProgressIndicator
                        type="circular"
                        value={75}
                        size="lg"
                        showLabel={true}
                        label="75%"
                      />
                      <div className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                        Points Goal Progress
                      </div>
                    </div>
                  </div>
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
                          code={`import { ProgressIndicator } from '@lm-org/rds';`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code inside your page, between the{" "}
                          <code>&lt;ThemeProvider&gt;</code> tags:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`{/* Determinate Circular Progress */}
<div className='p-6'>
  <div className="bg-[--md-sys-color-surface] p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
    <div className="flex items-center gap-8">
      <ProgressIndicator
        type="circular"
        value={75}
        size="lg"
        showLabel={true}
        label="75%"
      />
      <div className="text-body-medium text-[--md-sys-color-on-surface-variant]">
        Points Goal Progress
      </div>
    </div>
  </div>
</div>`}
                        />
                      </div>
                    </div>
                  </Accordion>
                </div>

                {/* Indeterminate Circular Progress */}
                <div className="mb-8">
                  <div className="mb-4">
                    <h4 className="text-lg font-medium text-[--md-sys-color-on-surface]">
                      Indeterminate
                    </h4>
                  </div>
                  <div className="bg-[--md-sys-color-surface] p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                    <div className="flex items-center gap-8">
                      <ProgressIndicator
                        type="circular"
                        size="md"
                        showLabel={true}
                        label="Processing..."
                      />
                      <div className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                        Processing Reward Redemption
                      </div>
                    </div>
                  </div>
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
                          code={`import { ProgressIndicator } from '@lm-org/rds';`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code inside your page, between the{" "}
                          <code>&lt;ThemeProvider&gt;</code> tags:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`{/* Indeterminate Circular Progress */}
<div className='p-6'>
  <div className="bg-[--md-sys-color-surface] p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
    <div className="flex items-center gap-8">
      <ProgressIndicator
        type="circular"
        size="md"
        showLabel={true}
        label="Processing..."
      />
      <div className="text-body-medium text-[--md-sys-color-on-surface-variant]">
        Processing Reward Redemption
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

          {/* Points Progress */}
          <section id="points-progress" className="mb-8">
            <Card className="mb-8">
              <div className="p-6">
                <div className="mb-6">
                  <SectionHeader
                    title="Points Progress"
                    description="Specialized progress indicators for loyalty points and rewards tracking."
                  />
                </div>

                <div className="bg-[--md-sys-color-surface] p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                  <ProgressIndicator
                    type="points"
                    value={750}
                    maxValue={1000}
                    showRemaining={true}
                    remainingText="250 points until next reward"
                  />
                </div>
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
                        code={`import { ProgressIndicator } from '@lm-org/rds';`}
                      />
                    </div>
                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add this code inside your page, between the{" "}
                        <code>&lt;ThemeProvider&gt;</code> tags:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`{/* Points Progress */}
<div className='p-6'>
  <div className="bg-[--md-sys-color-surface] p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
    <ProgressIndicator
      type="points"
      value={750}
      maxValue={1000}
      showRemaining={true}
      remainingText="250 points until next reward"
    />
  </div>
</div>`}
                      />
                    </div>
                  </div>
                </Accordion>
              </div>
            </Card>
          </section>

          {/* Best Practices */}
          <section className="mb-8">
            <SectionHeader
              title="Best Practices"
              description="Guidelines for implementing progress indicators with proper accessibility and user experience."
            />
            <BestPractices
              doItems={[
                { text: "Use appropriate progress type for the task" },
                { text: "Show clear progress percentage when known" },
                { text: "Provide context about what's happening" },
                { text: "Use consistent sizing across the app" },
                { text: "Animate transitions smoothly" },
              ]}
              dontItems={[
                { text: "Use progress indicators unnecessarily" },
                { text: "Mix different styles in the same context" },
                { text: "Forget loading states" },
                { text: "Show inaccurate progress" },
                { text: "Neglect accessibility" },
              ]}
            />
          </section>
        </div>
      </div>
      <PageNavigation
        previousPage={{ title: "Menus", path: "/docs/components/menus" }}
        nextPage={{ title: "Steppers", path: "/docs/components/steppers" }}
      />
    </div>
  );
};

export default ProgressIndicators;
