import { Loader2 } from "lucide-react";
import React, { useState } from "react";

import { BestPractices } from "../../../components/BestPractices";
import { CodeBlock } from "../../../components/CodeBlock";
import { Accordion } from "../../../components/common/Accordion/Accordion";
import { Card } from "../../../components/common/Card";
import { ProgressIndicator } from "../../../components/common/ProgressIndicator/ProgressIndicator";
import { PageNavigation } from "../../../components/PageNavigation";
import { SectionHeader } from "../../../components/SectionHeader";

const ProgressIndicatorsPage: React.FC = () => {
  const [progressValue, setProgressValue] = useState(60);
  const [pointsValue, setPointsValue] = useState(75);
  const [maxPoints] = useState(100);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-12">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-[--md-sys-color-primary-container]">
            <Loader2 className="w-8 h-8 text-[--md-sys-color-primary]" />
          </div>
          <div>
            <h1 className="text-display-medium font-medium text-[--md-sys-color-on-surface]">
              Progress Indicators
            </h1>
            <p className="text-lg text-[--md-sys-color-on-surface-variant] mt-2">
              Progress indicators inform users about the status of ongoing
              processes. They help communicate system status and keep users
              informed during waiting periods.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col 3xl:flex-row gap-8">
        <div className="flex-1 min-w-0">
          {/* Basic Progress Indicators */}
          <section className="mb-12">
            <SectionHeader title="Basic Progress Indicators" />
            <Card className="p-6">
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Linear Progress
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <ProgressIndicator
                      type="linear"
                      value={progressValue}
                      showLabel={true}
                      showPercentage={true}
                      label="Progress"
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Circular Progress
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <ProgressIndicator
                      type="circular"
                      value={progressValue}
                      showLabel={true}
                      label="Progress"
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Points Progress
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <ProgressIndicator
                      type="points"
                      value={pointsValue}
                      maxValue={maxPoints}
                      showRemaining={true}
                      label="Current Points"
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Spinner
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <div className="animate-spin">
                      <Loader2 className="w-8 h-8 text-[--md-sys-color-primary]" />
                    </div>
                    <p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                      Spinner for indeterminate progress
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <div className="mt-4">
              <CodeBlock
                language="tsx"
                code={`import { ProgressIndicator } from '@lm-org/rds';

// Linear Progress
<ProgressIndicator
  type="linear"
  value={60}
  showLabel={true}
  showPercentage={true}
  label="Progress"
/>

// Circular Progress
<ProgressIndicator
  type="circular"
  value={60}
  showLabel={true}
  label="Progress"
/>

// Points Progress
<ProgressIndicator
  type="points"
  value={75}
  maxValue={100}
  showRemaining={true}
  label="Current Points"
/>

// Spinner
<div className="animate-spin">
  <Loader2 className="w-8 h-8 text-[--md-sys-color-primary]" />
</div>`}
              />
            </div>
          </section>

          {/* Value Range Handling */}
          <section className="mb-12">
            <SectionHeader 
              title="Value Range Handling" 
              description="Progress indicators automatically handle out-of-range values to ensure consistent behavior."
            />
            <Card className="p-6">
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Out-of-Range Values
                  </h3>
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-2">
                        Linear Progress (Value &gt; 100)
                      </h4>
                      <ProgressIndicator
                        type="linear"
                        value={150}
                        showLabel={true}
                        showPercentage={true}
                        label="Over 100% Value"
                      />
                      <p className="text-body-small text-[--md-sys-color-on-surface-variant] mt-2">
                        Value 150 is clamped to 100% for consistent display
                      </p>
                    </div>

                    <div>
                      <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-2">
                        Circular Progress (Value &gt; 100)
                      </h4>
                      <ProgressIndicator
                        type="circular"
                        value={150}
                        showLabel={true}
                        label="Over 100% Value"
                      />
                      <p className="text-body-small text-[--md-sys-color-on-surface-variant] mt-2">
                        Value 150 is clamped to 100% for consistent display
                      </p>
                    </div>

                    <div>
                      <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-2">
                        Points Progress (Value &gt; MaxValue)
                      </h4>
                      <ProgressIndicator
                        type="points"
                        value={120}
                        maxValue={100}
                        showRemaining={true}
                        label="Over Max Points"
                      />
                      <p className="text-body-small text-[--md-sys-color-on-surface-variant] mt-2">
                        Value 120 is clamped to max value 100 for consistent display
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <div className="mt-4">
              <Accordion
                title="Show Code for Value Range Handling"
                variant="code"
                defaultExpanded={false}
                className="mt-4"
              >
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add these imports at the top of your file:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`import { ProgressIndicator } from '@lm-org/rds';`}
                />
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code to demonstrate out-of-range value handling:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`// Linear Progress with value > 100
<ProgressIndicator
  type="linear"
  value={150}
  showLabel={true}
  showPercentage={true}
  label="Over 100% Value"
/>

// Circular Progress with value > 100
<ProgressIndicator
  type="circular"
  value={150}
  showLabel={true}
  label="Over 100% Value"
/>

// Points Progress with value > maxValue
<ProgressIndicator
  type="points"
  value={120}
  maxValue={100}
  showRemaining={true}
  label="Over Max Points"
/>`}
                />
              </Accordion>
            </div>
          </section>

          {/* Interactive Examples */}
          <section className="mb-12">
            <SectionHeader 
              title="Interactive Examples" 
              description="Test different values to see how progress indicators handle various scenarios."
            />
            <Card className="p-6">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Test Progress Values
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-body-small font-medium text-[--md-sys-color-on-surface] mb-2">
                        Progress Value (0-200): {progressValue}
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="200"
                        value={progressValue}
                        onChange={(e) => setProgressValue(Number(e.target.value))}
                        className="w-full h-2 bg-[--md-sys-color-surface-container-hover] rounded appearance-none cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-body-small font-medium text-[--md-sys-color-on-surface] mb-2">
                        Points Value (0-150): {pointsValue}
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="150"
                        value={pointsValue}
                        onChange={(e) => setPointsValue(Number(e.target.value))}
                        className="w-full h-2 bg-[--md-sys-color-surface-container-hover] rounded appearance-none cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-2">
                      Linear Progress
                    </h4>
                    <ProgressIndicator
                      type="linear"
                      value={progressValue}
                      showLabel={true}
                      showPercentage={true}
                      label="Progress"
                    />
                  </div>
                  <div>
                    <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-2">
                      Circular Progress
                    </h4>
                    <ProgressIndicator
                      type="circular"
                      value={progressValue}
                      showLabel={true}
                      label="Progress"
                    />
                  </div>
                  <div>
                    <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-2">
                      Points Progress
                    </h4>
                    <ProgressIndicator
                      type="points"
                      value={pointsValue}
                      maxValue={maxPoints}
                      showRemaining={true}
                      label="Current Points"
                    />
                  </div>
                </div>
              </div>
            </Card>
          </section>

          {/* Best Practices */}
          <section>
            <SectionHeader title="Best Practices" variant="h2" />
            <BestPractices
              doItems={[
                { text: "Use appropriate indicator type for the context" },
                { text: "Show progress percentage when possible" },
                { text: "Provide loading states for indeterminate operations" },
                { text: "Use consistent styling across progress indicators" },
                { text: "Consider accessibility with proper labels and ARIA attributes" },
                { text: "Handle edge cases like out-of-range values gracefully" },
              ]}
              dontItems={[
                { text: "Don't use progress indicators for quick operations (< 1 second)" },
                { text: "Avoid unclear progress states or misleading percentages" },
                { text: "Don't block user interaction unnecessarily with progress indicators" },
                { text: "Don't use progress indicators without proper value validation" },
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Pagination",
              path: "/components/pagination",
            }}
            nextPage={{
              title: "Selection Controls",
              path: "/components/selection-controls",
            }}
          />
        </div>
        <div className="w-64 shrink-0 hidden 3xl:block" />
      </div>
    </div>
  );
};

export default ProgressIndicatorsPage;
