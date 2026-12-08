import { Sliders } from "lucide-react";
import React from "react";

import { BestPractices } from "../../../components/BestPractices";
import { CodeBlock } from "../../../components/CodeBlock";
import { Card } from "../../../components/common/Card";
import { PageHeader } from "../../../components/PageHeader";
import { PageNavigation } from "../../../components/PageNavigation";
import { SectionHeader } from "../../../components/SectionHeader";

const SlidersPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6">
      <div className="flex flex-col 3xl:flex-row gap-8">
        <div className="flex-1 min-w-0">
          <PageHeader
            title="Sliders"
            description="Sliders allow users to make selections from a given range. They're ideal for adjusting settings such as volume, brightness, or price range."
            icon={<Sliders className="w-8 h-8" />}
          />

          {/* Basic Sliders */}
          <section className="mb-12">
            <SectionHeader title="Basic Sliders" />
            <Card className="p-6">
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Single Slider
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <div className="relative pt-1">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        defaultValue="50"
                        className="w-full h-2 bg-[--md-sys-color-surface-container-hover] rounded appearance-none cursor-pointer"
                      />
                      <div className="flex justify-between text-body-small text-[--md-sys-color-on-surface-variant] mt-2">
                        <span>0</span>
                        <span>50</span>
                        <span>100</span>
                      </div>
                    </div>
                    <p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                      Single slider for one value
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Range Slider
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <div className="relative pt-1">
                      <div className="relative h-2 bg-[--md-sys-color-surface-container-hover] rounded">
                        <div
                          className="absolute h-full bg-[--md-sys-color-primary] rounded"
                          style={{ left: "25%", right: "25%" }}
                        />
                        <input
                          type="range"
                          min="0"
                          max="100"
                          defaultValue="25"
                          className="absolute w-full h-2 opacity-0 cursor-pointer"
                        />
                        <input
                          type="range"
                          min="0"
                          max="100"
                          defaultValue="75"
                          className="absolute w-full h-2 opacity-0 cursor-pointer"
                        />
                      </div>
                      <div className="flex justify-between text-body-small text-[--md-sys-color-on-surface-variant] mt-2">
                        <span>0</span>
                        <span>25-75</span>
                        <span>100</span>
                      </div>
                    </div>
                    <p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                      Range slider for two values
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Vertical Slider
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <div className="relative h-48 flex items-center justify-center">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        defaultValue="50"
                        className="h-full w-2 bg-[--md-sys-color-surface-container-hover] rounded appearance-none cursor-pointer -rotate-90"
                      />
                      <div className="absolute flex flex-col justify-between h-full text-body-small text-[--md-sys-color-on-surface-variant] -left-8">
                        <span>100</span>
                        <span>50</span>
                        <span>0</span>
                      </div>
                    </div>
                    <p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                      Vertical slider for height/volume
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <div className="mt-4">
              <CodeBlock
                language="tsx"
                code={`// Single Slider
<div className="relative pt-1">
  <input
    type="range"
    min="0"
    max="100"
    defaultValue="50"
    className="w-full h-2 bg-[--md-sys-color-surface-container-hover] rounded appearance-none cursor-pointer"
  />
  <div className="flex justify-between text-body-small text-[--md-sys-color-on-surface-variant] mt-2">
    <span>0</span>
    <span>50</span>
    <span>100</span>
  </div>
</div>

// Range Slider
<div className="relative pt-1">
  <div className="relative h-2 bg-[--md-sys-color-surface-container-hover] rounded">
    <div className="absolute h-full bg-[--md-sys-color-primary] rounded" style={{ left: '25%', right: '25%' }}></div>
    <input
      type="range"
      min="0"
      max="100"
      defaultValue="25"
      className="absolute w-full h-2 opacity-0 cursor-pointer"
    />
    <input
      type="range"
      min="0"
      max="100"
      defaultValue="75"
      className="absolute w-full h-2 opacity-0 cursor-pointer"
    />
  </div>
  <div className="flex justify-between text-body-small text-[--md-sys-color-on-surface-variant] mt-2">
    <span>0</span>
    <span>25-75</span>
    <span>100</span>
  </div>
</div>

// Vertical Slider
<div className="relative h-48 flex items-center justify-center">
  <input
    type="range"
    min="0"
    max="100"
    defaultValue="50"
    className="h-full w-2 bg-[--md-sys-color-surface-container-hover] rounded appearance-none cursor-pointer -rotate-90"
  />
  <div className="absolute flex flex-col justify-between h-full text-body-small text-[--md-sys-color-on-surface-variant] -left-8">
    <span>100</span>
    <span>50</span>
    <span>0</span>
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
                { text: "Show current value clearly" },
                { text: "Use appropriate step size" },
                { text: "Provide min/max labels" },
                { text: "Consider touch interactions" },
                { text: "Use consistent styling" },
              ]}
              dontItems={[
                { text: "Don't use sliders for discrete values" },
                { text: "Avoid unclear value ranges" },
                { text: "Don't hide important controls" },
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Selection Controls",
              path: "/components/selection-controls",
            }}
            nextPage={{
              title: "Snackbars",
              path: "/components/snackbars",
            }}
          />
        </div>

        <div className="w-64 shrink-0 hidden 3xl:block" />
      </div>
    </div>
  );
};

export default SlidersPage;
