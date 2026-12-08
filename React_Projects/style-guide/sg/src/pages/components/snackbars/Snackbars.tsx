import { MessageSquare } from "lucide-react";
import React from "react";

import { BestPractices } from "../../../components/BestPractices";
import { CodeBlock } from "../../../components/CodeBlock";
import { Card } from "../../../components/common/Card";
import { PageHeader } from "../../../components/PageHeader";
import { PageNavigation } from "../../../components/PageNavigation";
import { SectionHeader } from "../../../components/SectionHeader";

const SnackbarsPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6">
      <div className="flex flex-col 2xl:flex-row gap-8">
        <div className="flex-1 min-w-0">
          <PageHeader
            title="Snackbars"
            description="Snackbars provide brief notifications about an app process. They appear temporarily, towards the bottom of the screen."
            icon={<MessageSquare className="w-8 h-8" />}
          />

          {/* Basic Snackbars */}
          <section className="mb-12">
            <SectionHeader title="Basic Snackbars" />
            <Card className="p-6">
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Simple Snackbar
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] px-4 py-3 rounded shadow-lg">
                      <span>Changes saved successfully</span>
                    </div>
                    <p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                      Simple snackbar with message
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Snackbar with Action
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] px-4 py-3 rounded shadow-lg flex items-center space-x-4">
                      <span>Changes saved successfully</span>
                      <button className="text-[--md-sys-color-primary] hover:text-[--md-sys-color-primary-hover]">
                        Undo
                      </button>
                    </div>
                    <p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                      Snackbar with action button
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Stacked Snackbars
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 space-y-2">
                      <div className="bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] px-4 py-3 rounded shadow-lg">
                        <span>Changes saved successfully</span>
                      </div>
                      <div className="bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] px-4 py-3 rounded shadow-lg">
                        <span>New message received</span>
                      </div>
                    </div>
                    <p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                      Multiple snackbars stacked
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <div className="mt-4">
              <CodeBlock
                language="tsx"
                code={`// Simple Snackbar
<div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] px-4 py-3 rounded shadow-lg">
  <span>Changes saved successfully</span>
</div>

// Snackbar with Action
<div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] px-4 py-3 rounded shadow-lg flex items-center space-x-4">
  <span>Changes saved successfully</span>
  <button className="text-[--md-sys-color-primary] hover:text-[--md-sys-color-primary-hover]">
    Undo
  </button>
</div>

// Stacked Snackbars
<div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 space-y-2">
  <div className="bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] px-4 py-3 rounded shadow-lg">
    <span>Changes saved successfully</span>
  </div>
  <div className="bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] px-4 py-3 rounded shadow-lg">
    <span>New message received</span>
  </div>
</div>`}
              />
            </div>
          </section>

          {/* Best Practices */}
          <section>
            <SectionHeader title="Best Practices" variant="h2" />
            <BestPractices
              doItems={[
                { text: "Keep messages concise" },
                { text: "Use appropriate duration" },
                { text: "Provide clear actions" },
                { text: "Consider stacking behavior" },
                { text: "Use consistent styling" },
              ]}
              dontItems={[
                { text: "Don't use for critical messages" },
                { text: "Avoid too many actions" },
                { text: "Don't block important content" },
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Sliders",
              path: "/components/sliders",
            }}
            nextPage={{
              title: "Tabs",
              path: "/components/tabs",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default SnackbarsPage;
