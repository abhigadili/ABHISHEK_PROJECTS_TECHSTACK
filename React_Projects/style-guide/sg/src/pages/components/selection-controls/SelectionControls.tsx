import { CheckSquare } from "lucide-react";
import React from "react";

import { BestPractices } from "../../../components/BestPractices";
import { CodeBlock } from "../../../components/CodeBlock";
import { Card } from "../../../components/common/Card";
import { PageHeader } from "../../../components/PageHeader";
import { PageNavigation } from "../../../components/PageNavigation";
import { SectionHeader } from "../../../components/SectionHeader";

const SelectionControlsPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6">
      <div className="flex flex-col 3xl:flex-row gap-8">
        <div className="flex-1 min-w-0">
          <PageHeader
            title="Selection Controls"
            description="Selection controls allow users to select options, toggle settings, and make choices. They include checkboxes, radio buttons, and switches."
            icon={<CheckSquare className="w-8 h-8" />}
          />

          {/* Basic Selection Controls */}
          <section className="mb-12">
            <SectionHeader title="Basic Selection Controls" />
            <Card className="p-6">
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Checkbox
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        className="w-4 h-4 text-[--md-sys-color-primary] border-[--md-sys-color-outline-variant] rounded"
                      />
                      <span className="text-[--md-sys-color-on-surface]">
                        Remember me
                      </span>
                    </label>
                    <p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                      Checkbox for multiple selections
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Radio Button
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2">
                        <input
                          type="radio"
                          name="option"
                          className="w-4 h-4 text-[--md-sys-color-primary] border-[--md-sys-color-outline-variant]"
                        />
                        <span className="text-[--md-sys-color-on-surface]">
                          Option 1
                        </span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="radio"
                          name="option"
                          className="w-4 h-4 text-[--md-sys-color-primary] border-[--md-sys-color-outline-variant]"
                        />
                        <span className="text-[--md-sys-color-on-surface]">
                          Option 2
                        </span>
                      </label>
                    </div>
                    <p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                      Radio buttons for single selection
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Switch
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <label className="flex items-center space-x-2">
                      <div className="relative inline-flex h-6 w-11 items-center rounded-full bg-[--md-sys-color-surface-container-hover]">
                        <input type="checkbox" className="sr-only" />
                        <span className="inline-block h-4 w-4 transform rounded-full bg-[--md-sys-color-primary] transition" />
                      </div>
                      <span className="text-[--md-sys-color-on-surface]">
                        Enable notifications
                      </span>
                    </label>
                    <p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                      Switch for binary options
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <div className="mt-4">
              <CodeBlock
                language="tsx"
                code={`// Checkbox
<label className="flex items-center space-x-2">
  <input type="checkbox" className="w-4 h-4 text-[--md-sys-color-primary] border-[--md-sys-color-outline-variant] rounded" />
  <span className="text-[--md-sys-color-on-surface]">Remember me</span>
</label>

// Radio Button
<div className="space-y-2">
  <label className="flex items-center space-x-2">
    <input type="radio" name="option" className="w-4 h-4 text-[--md-sys-color-primary] border-[--md-sys-color-outline-variant]" />
    <span className="text-[--md-sys-color-on-surface]">Option 1</span>
  </label>
  <label className="flex items-center space-x-2">
    <input type="radio" name="option" className="w-4 h-4 text-[--md-sys-color-primary] border-[--md-sys-color-outline-variant]" />
    <span className="text-[--md-sys-color-on-surface]">Option 2</span>
  </label>
</div>

// Switch
<label className="flex items-center space-x-2">
  <div className="relative inline-flex h-6 w-11 items-center rounded-full bg-[--md-sys-color-surface-container-hover]">
    <input type="checkbox" className="sr-only" />
    <span className="inline-block h-4 w-4 transform rounded-full bg-[--md-sys-color-primary] transition"></span>
  </div>
  <span className="text-[--md-sys-color-on-surface]">Enable notifications</span>
</label>`}
              />
            </div>
          </section>

          {/* Best Practices */}
          <section>
            <SectionHeader title="Best Practices" variant="h2" />
            <BestPractices
              doItems={[
                { text: "Use appropriate control type" },
                { text: "Provide clear labels" },
                { text: "Group related options" },
                { text: "Show default states" },
                { text: "Consider keyboard navigation" },
              ]}
              dontItems={[
                { text: "Don't mix control types unnecessarily" },
                { text: "Avoid unclear labels" },
                { text: "Don't hide important options" },
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Progress Indicators",
              path: "/components/progress-indicators",
            }}
            nextPage={{
              title: "Sliders",
              path: "/components/sliders",
            }}
          />
        </div>
        <div className="w-64 shrink-0 hidden 3xl:block" />
      </div>
    </div>
  );
};

export default SelectionControlsPage;
