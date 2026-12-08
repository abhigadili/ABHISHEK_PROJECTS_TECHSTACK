import { Code } from "lucide-react";
import React from "react";

import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Card, CardContent, SectionHeader } from "../../index";
import { PageHeader } from "../../components/PageHeader";
import { PageNavigation } from "../../components/PageNavigation";

const Variables = () => {
  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
            title="CSS Variables" 
            description="Learn how to use CSS custom properties with Tailwind CSS for consistent design tokens across your application."
            icon={<Code />}
          />

      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0">
          {/* Color Variables Section */}
          <section id="color-variables" className="mb-12">
            <SectionHeader title="Color Variables" />
            <Card>
              <CardContent>
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      Example Usage
                    </h3>
                    <div className="space-y-8">
                      {/* Variable Examples */}
                      <div className="space-y-4">
                        <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-4">
                          Color Examples
                        </h4>
                        <div className="border border-[--md-sys-color-outline-variant] rounded-xl p-4 bg-[--md-sys-color-surface-container]">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded bg-[--md-sys-color-primary]" />
                              <code className="text-body-small text-[--md-sys-color-on-surface-variant]">
                                --md-sys-color-primary
                              </code>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded bg-[--md-sys-color-secondary]" />
                              <code className="text-body-small text-[--md-sys-color-on-surface-variant]">
                                --md-sys-color-secondary
                              </code>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded bg-[--md-sys-color-surface]" />
                              <code className="text-body-small text-[--md-sys-color-on-surface-variant]">
                                --md-sys-color-surface
                              </code>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Tailwind Usage */}
                      <div className="space-y-4">
                        <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-4">
                          Tailwind CSS Usage
                        </h4>
                        <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                          <strong>Note:</strong> This code snippet is an
                          implementation example and does not work if
                          copy-pasted directly. You&apos;ll need to adapt
                          imports, dependencies, and integrate with your
                          existing project structure.
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`<button className="
  bg-[--md-sys-color-primary]
  text-[--md-sys-color-on-primary]
  hover:bg-[--md-sys-color-primary-hover]
  p-[--md-sys-spacing-3]
  rounded
">
  Click me
</button>`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Typography Variables Section */}
          <section id="typography-variables" className="mb-12">
            <SectionHeader title="Typography Variables" />
            <Card>
              <CardContent>
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      Font Styles
                    </h3>
                    <div className="space-y-8">
                      {/* Variable Examples */}
                      <div className="space-y-4">
                        <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-4">
                          Typography Examples
                        </h4>
                        <div className="border border-[--md-sys-color-outline-variant] rounded-xl p-4 bg-[--md-sys-color-surface-container]">
                          <div className="space-y-4">
                            <div>
                              <p className="text-[--md-sys-color-on-surface-variant] text-body-small mb-2">
                                Display Large
                              </p>
                              <p
                                style={{
                                  fontFamily:
                                    "var(--md-sys-typescale-display-large-font)",
                                  fontSize:
                                    "var(--md-sys-typescale-display-large-size)",
                                  lineHeight:
                                    "var(--md-sys-typescale-display-large-line-height)",
                                  fontWeight:
                                    "var(--md-sys-typescale-display-large-weight)",
                                  letterSpacing:
                                    "var(--md-sys-typescale-display-large-tracking)",
                                }}
                                className="text-[--md-sys-color-on-surface]"
                              >
                                Display Text
                              </p>
                            </div>
                            <div>
                              <p className="text-[--md-sys-color-on-surface-variant] text-body-small mb-2">
                                Body Large
                              </p>
                              <p
                                style={{
                                  fontFamily:
                                    "var(--md-sys-typescale-body-large-font)",
                                  fontSize:
                                    "var(--md-sys-typescale-body-large-size)",
                                  lineHeight:
                                    "var(--md-sys-typescale-body-large-line-height)",
                                  fontWeight:
                                    "var(--md-sys-typescale-body-large-weight)",
                                  letterSpacing:
                                    "var(--md-sys-typescale-body-large-tracking)",
                                }}
                                className="text-[--md-sys-color-on-surface]"
                              >
                                Body text example with custom tracking and line
                                height
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-4">
                          Typography Variables
                        </h4>
                        <div className="space-y-6">
                          <div>
                            <h5 className="text-body-small font-medium text-[--md-sys-color-on-surface] mb-2">
                              Display Typography
                            </h5>
                            <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                              <strong>Note:</strong> This code snippet is an
                              implementation example and does not work if
                              copy-pasted directly. You&apos;ll need to adapt
                              imports, dependencies, and integrate with your
                              existing project structure.
                            </div>
                            <CodeBlock
                              language="tsx"
                              code={`<h1 style={{
  fontFamily: 'var(--md-sys-typescale-display-large-font)',
  fontSize: 'var(--md-sys-typescale-display-large-size)',
  lineHeight: 'var(--md-sys-typescale-display-large-line-height)',
  letterSpacing: 'var(--md-sys-typescale-display-large-tracking)',
}} className="text-[--md-sys-color-on-surface]">
  Display Large Text
</h1>`}
                            />
                          </div>
                          <div>
                            <h5 className="text-body-small font-medium text-[--md-sys-color-on-surface] mb-2">
                              Body Typography
                            </h5>
                            <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                              <strong>Note:</strong> This code snippet is an
                              implementation example and does not work if
                              copy-pasted directly. You&apos;ll need to adapt
                              imports, dependencies, and integrate with your
                              existing project structure.
                            </div>
                            <CodeBlock
                              language="tsx"
                              code={`<p className="
  font-[--md-sys-typescale-body-large-font]
  text-[length:var(--md-sys-typescale-body-large-size)]
  leading-[--md-sys-typescale-body-large-line-height]
  tracking-[--md-sys-typescale-body-large-tracking]
  text-[--md-sys-color-on-surface]
">
  Body text with proper typography scaling
</p>`}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Spacing and Shape Variables */}
          <section id="spacing-shape-variables" className="mb-12">
            <SectionHeader title="Spacing & Shape Variables" />
            <Card>
              <CardContent>
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      Examples
                    </h3>
                    <div className="space-y-8">
                      {/* Variable Examples */}
                      <div className="space-y-4">
                        <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-4">
                          Visual Examples
                        </h4>
                        <div className="border border-[--md-sys-color-outline-variant] rounded-xl p-4 bg-[--md-sys-color-surface-container]">
                          <div className="space-y-4">
                            {/* Spacing Examples */}
                            <div>
                              <p className="text-[--md-sys-color-on-surface-variant] text-body-small mb-2">
                                Spacing Scale
                              </p>
                              <div className="flex items-center gap-4">
                                <div className="w-[--md-sys-spacing-2] h-[--md-sys-spacing-2] bg-[--md-sys-color-primary]" />
                                <div className="w-[--md-sys-spacing-4] h-[--md-sys-spacing-4] bg-[--md-sys-color-primary]" />
                                <div className="w-[--md-sys-spacing-6] h-[--md-sys-spacing-6] bg-[--md-sys-color-primary]" />
                              </div>
                            </div>
                            {/* Shape Examples */}
                            <div>
                              <p className="text-[--md-sys-color-on-surface-variant] text-body-small mb-2">
                                Corner Radius
                              </p>
                              <div className="flex items-center gap-4">
                                <div className="w-8 h-8 bg-[--md-sys-color-primary] rounded-[var(--md-sys-shape-corner-small)]" />
                                <div className="w-8 h-8 bg-[--md-sys-color-primary] rounded" />
                                <div className="w-8 h-8 bg-[--md-sys-color-primary] rounded-[var(--md-sys-shape-corner-large)]" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Tailwind Usage */}
                      <div className="space-y-4">
                        <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-4">
                          Spacing & Shape Variables
                        </h4>
                        <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                          <strong>Note:</strong> This code snippet is an
                          implementation example and does not work if
                          copy-pasted directly. You&apos;ll need to adapt
                          imports, dependencies, and integrate with your
                          existing project structure.
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`<div className="
  p-[--md-sys-spacing-4]
  m-[--md-sys-spacing-2]
  gap-[--md-sys-spacing-3]
  rounded
  bg-[--md-sys-color-surface-container]
">
  Content with proper spacing
</div>

<div className="
  rounded-[var(--md-sys-shape-corner-large)]
  shadow-[--md-sys-elevation-1]
  p-[--md-sys-spacing-6]
">
  Card with Material 3 shape
</div>`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Best Practices */}
          <section id="best-practices" className="mb-12">
            <SectionHeader title="Best Practices" description="Guidelines for using the variables with proper accessibility and user experience." variant="h2" />
              <BestPractices
                doItems={[
                  {
                    text: "Use CSS variables with Tailwind's square bracket notation",
                  },
                  { text: "Follow the semantic naming convention" },
                  { text: "Combine with Tailwind's responsive utilities" },
                  { text: "Test in both light and dark modes" },
                ]}
                dontItems={[
                  { text: "Use hardcoded color values" },
                  { text: "Mix different design systems" },
                  { text: "Ignore accessibility concerns" },
                  { text: "Override variables without proper documentation" },
                ]}
              />
          </section>

          <PageNavigation
            previousPage={{
              title: "Theming",
              path: "/docs/customization/theming",
            }}
            nextPage={{
              title: "Dynamic Color",
              path: "/docs/customization/dynamic-color",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Variables;
