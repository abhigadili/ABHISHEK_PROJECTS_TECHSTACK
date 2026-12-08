import { ChevronLeft, ChevronRight } from "lucide-react";
import React from "react";

import { BestPractices } from "../../../components/BestPractices";
import { CodeBlock } from "../../../components/CodeBlock";
import { Card } from "../../../components/common/Card";
import { PageNavigation } from "../../../components/PageNavigation";
import { SectionHeader } from "../../../components/SectionHeader";

const PaginationPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto p-6 space-y-12">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-[--md-sys-color-primary-container]">
            <ChevronRight className="w-8 h-8 text-[--md-sys-color-primary]" />
          </div>
          <div>
            <h1 className="text-display-medium font-medium text-[--md-sys-color-on-surface]">
              Pagination
            </h1>
            <p className="text-lg text-[--md-sys-color-on-surface-variant] mt-2">
              Pagination components help users navigate through large sets of
              content by breaking them into smaller, more manageable chunks.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col 3xl:flex-row gap-8">
        <div className="flex-1 min-w-0">
          {/* Basic Pagination */}
          <section className="mb-12">
            <SectionHeader title="Basic Pagination" />
            <Card className="p-6">
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Numbered Pagination
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <nav className="flex items-center justify-center space-x-2">
                      <button className="px-3 py-2 rounded-md text-body-small font-medium text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-hover]">
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button className="px-3 py-2 rounded-md text-body-small font-medium text-[--md-sys-color-on-surface] bg-[--md-sys-color-primary-container]">
                        1
                      </button>
                      <button className="px-3 py-2 rounded-md text-body-small font-medium text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-hover]">
                        2
                      </button>
                      <button className="px-3 py-2 rounded-md text-body-small font-medium text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-hover]">
                        3
                      </button>
                      <span className="px-2 text-[--md-sys-color-on-surface-variant]">
                        ...
                      </span>
                      <button className="px-3 py-2 rounded-md text-body-small font-medium text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-hover]">
                        10
                      </button>
                      <button className="px-3 py-2 rounded-md text-body-small font-medium text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-hover]">
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </nav>
                    <p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                      Numbered pagination for precise navigation
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Simple Pagination
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <nav className="flex items-center justify-center space-x-2">
                      <button className="px-3 py-2 rounded-md text-body-small font-medium text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-hover]">
                        <ChevronLeft className="w-4 h-4" />
                        Previous
                      </button>
                      <button className="px-3 py-2 rounded-md text-body-small font-medium text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-hover]">
                        Next
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </nav>
                    <p className="mt-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                      Simple pagination for basic navigation
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <div className="mt-4">
              <CodeBlock
                language="tsx"
                code={`// Numbered Pagination
<nav className="flex items-center justify-center space-x-2">
  <button className="px-3 py-2 rounded-md text-body-small font-medium text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-hover]">
    <ChevronLeft className="w-4 h-4" />
  </button>
  <button className="px-3 py-2 rounded-md text-body-small font-medium text-[--md-sys-color-on-surface] bg-[--md-sys-color-primary-container]">1</button>
  <button className="px-3 py-2 rounded-md text-body-small font-medium text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-hover]">2</button>
  <button className="px-3 py-2 rounded-md text-body-small font-medium text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-hover]">3</button>
  <span className="px-2 text-[--md-sys-color-on-surface-variant]">...</span>
  <button className="px-3 py-2 rounded-md text-body-small font-medium text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-hover]">10</button>
  <button className="px-3 py-2 rounded-md text-body-small font-medium text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-hover]">
    <ChevronRight className="w-4 h-4" />
  </button>
</nav>

// Simple Pagination
<nav className="flex items-center justify-center space-x-2">
  <button className="px-3 py-2 rounded-md text-body-small font-medium text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-hover]">
    <ChevronLeft className="w-4 h-4" />
    Previous
  </button>
  <button className="px-3 py-2 rounded-md text-body-small font-medium text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-hover]">
    Next
    <ChevronRight className="w-4 h-4" />
  </button>
</nav>`}
              />
            </div>
          </section>

          {/* Best Practices */}
          <section>
            <SectionHeader title="Best Practices" variant="h2" />
            <BestPractices
              doItems={[
                { text: "Show current page clearly" },
                { text: "Provide first/last page shortcuts" },
                { text: "Use ellipsis for long ranges" },
                { text: "Include page size controls" },
                { text: "Show total items/pages" },
              ]}
              dontItems={[
                { text: "Don't use too many page numbers" },
                { text: "Avoid complex navigation patterns" },
                { text: "Don't hide important controls" },
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Navigation",
              path: "/components/navigation",
            }}
            nextPage={{
              title: "Progress Indicators",
              path: "/components/progress-indicators",
            }}
          />
        </div>
        <div className="w-64 shrink-0 hidden 3xl:block" />
      </div>
    </div>
  );
};

export default PaginationPage;
