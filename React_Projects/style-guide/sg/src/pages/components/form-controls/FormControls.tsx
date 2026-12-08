import { FileText } from "lucide-react";
import React, { useState, useEffect } from "react";

import { BestPractices } from "../../../components/BestPractices";
import { CodeBlock } from "../../../components/CodeBlock";
import { Card } from "../../../components/common/Card";
import { SectionHeader } from "../../../components/common/SectionHeader";
import { PageHeader } from "../../../components/PageHeader";
import { ComponentPageSkeleton } from "../../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../../components/PageNavigation";

const FormControlsPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6">
      <div className="flex flex-col 2xl:flex-row gap-8">
        <div className="flex-1 min-w-0">
          <PageHeader
            title="Form Controls"
            description="Form controls are interactive elements that allow users to input data and make selections. They are essential for user interaction and data collection."
            icon={<FileText className="w-8 h-8" />}
          />

          {/* Basic Inputs */}
          <section className="mb-12">
            <SectionHeader
              title="Basic Inputs"
              description="Basic form input elements for text entry and data collection."
            />
            <Card className="p-6">
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Text Input
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <input
                      type="text"
                      className="w-full px-4 py-2 rounded border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container]"
                      placeholder="Enter your name"
                    />
                    <p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                      Please enter your full name
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Textarea
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <textarea
                      className="w-full px-4 py-2 rounded border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container]"
                      placeholder="Enter a description"
                      rows={4}
                    />
                    <p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                      Maximum 500 characters
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <div className="mt-4">
              <CodeBlock
                language="tsx"
                code={`// Text Input
<input
  type="text"
  className="w-full px-4 py-2 rounded border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container]"
  placeholder="Enter your name"
/>
<p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">Please enter your full name</p>

// Textarea
<textarea
  className="w-full px-4 py-2 rounded border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container]"
  placeholder="Enter a description"
  rows={4}
/>
<p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">Maximum 500 characters</p>`}
              />
            </div>
          </section>

          {/* Selection Controls */}
          <section className="mb-12">
            <SectionHeader
              title="Selection Controls"
              description="Selection controls for user choices and preferences."
            />
            <Card className="p-6">
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Checkbox
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="w-4 h-4" />
                      <span className="text-[--md-sys-color-on-surface]">
                        Accept terms and conditions
                      </span>
                    </label>
                    <p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                      You must accept to continue
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Radio Buttons
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <div className="space-y-4">
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="size"
                          value="small"
                          className="w-4 h-4"
                        />
                        <span className="text-[--md-sys-color-on-surface]">
                          Small
                        </span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="size"
                          value="medium"
                          className="w-4 h-4"
                        />
                        <span className="text-[--md-sys-color-on-surface]">
                          Medium
                        </span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="size"
                          value="large"
                          className="w-4 h-4"
                        />
                        <span className="text-[--md-sys-color-on-surface]">
                          Large
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Switch
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        className="w-10 h-6 rounded-full bg-[--md-sys-color-surface-container-highest] relative cursor-pointer"
                      />
                      <span className="text-[--md-sys-color-on-surface]">
                        Enable notifications
                      </span>
                    </label>
                    <p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                      Receive updates about your account
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <div className="mt-4">
              <CodeBlock
                language="tsx"
                code={`// Checkbox
<label className="flex items-center gap-2">
  <input type="checkbox" className="w-4 h-4" />
  <span className="text-[--md-sys-color-on-surface]">Accept terms and conditions</span>
</label>
<p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">You must accept to continue</p>

// Radio Buttons
<div className="space-y-4">
  <label className="flex items-center gap-2">
    <input type="radio" name="size" value="small" className="w-4 h-4" />
    <span className="text-[--md-sys-color-on-surface]">Small</span>
  </label>
  <label className="flex items-center gap-2">
    <input type="radio" name="size" value="medium" className="w-4 h-4" />
    <span className="text-[--md-sys-color-on-surface]">Medium</span>
  </label>
  <label className="flex items-center gap-2">
    <input type="radio" name="size" value="large" className="w-4 h-4" />
    <span className="text-[--md-sys-color-on-surface]">Large</span>
  </label>
</div>

// Switch
<label className="flex items-center gap-2">
  <input type="checkbox" className="w-10 h-6 rounded-full bg-[--md-sys-color-surface-container-highest] relative cursor-pointer" />
  <span className="text-[--md-sys-color-on-surface]">Enable notifications</span>
</label>
<p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">Receive updates about your account</p>`}
              />
            </div>
          </section>

          {/* Best Practices */}
          <section>
            <SectionHeader
              title="Best Practices"
              description="Guidelines for implementing form controls with proper accessibility and user experience."
            />
            <BestPractices
              doItems={[
                { text: "Use clear and descriptive labels" },
                { text: "Provide helpful placeholder text" },
                { text: "Include validation feedback" },
                { text: "Group related form controls" },
                { text: "Use appropriate input types" },
              ]}
              dontItems={[
                { text: "Don't use vague or unclear labels" },
                { text: "Avoid long forms without breaks" },
                { text: "Don't skip error handling" },
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Dividers",
              path: "/components/dividers",
            }}
            nextPage={{
              title: "Select Inputs",
              path: "/components/form-controls/select-inputs",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default FormControlsPage;
