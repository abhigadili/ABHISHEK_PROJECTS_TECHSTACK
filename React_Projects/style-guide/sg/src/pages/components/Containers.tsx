import { Box } from 'lucide-react';
import React, { useState, useEffect } from 'react';

import { BestPractices } from '../../components/BestPractices';
import { CodeBlock } from '../../components/CodeBlock';
import { Accordion } from '../../components/common/Accordion/Accordion';
import { Card } from '../../components/common/Card/Card';
import { Container } from '../../components/common/Container';
import { SectionHeader } from '../../components/common/SectionHeader';
import { PageHeader } from '../../components/PageHeader';
import { ComponentPageSkeleton } from '../../components/ComponentPageSkeleton';
import { PageNavigation } from '../../components/PageNavigation';

const ContainersPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <PageHeader
            title="Containers" 
            description="Containers center your content horizontally. They are the most basic layout element and help keep your content aligned and readable."
            icon={<Box />}
          />
        

      <div className="flex flex-col 2xl:flex-row gap-8">
        <div className="flex-1 min-w-0">
        <SectionHeader 
              title="Variants"
              variant='h2'
            />
          {/* Fluid Container Example */}
          <section id="fluid-container" className="mb-8">
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader 
                  title="Fluid Container"
                  description="Use fluid containers for responsive layouts that adapt to screen size. Ideal for main content areas, forms, and most UI components."
                />
                <div className="pt-4">
                <Container maxWidth="lg" className="bg-[--md-sys-color-surface-container] p-6 rounded border border-dashed border-[--md-sys-color-outline]" aria-label="Fluid container example: responsive layout for main content areas">
                  <div className="text-center text-[--md-sys-color-on-surface]">This container grows fluidly up to the lg breakpoint.</div>
                </Container>
                <Accordion title="Show Code" variant="code" defaultExpanded={false} className="mt-4">
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Container } from '@lm-org/rds';`}
                  />
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between your <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`{/* Accessibility: Always add descriptive aria-labels to containers and layout elements. */}
<Container maxWidth="lg" className="bg-[--md-sys-color-surface-container] p-6 rounded border border-dashed border-[--md-sys-color-outline]" aria-label="Fluid container example: responsive layout for main content areas">
  <div className="text-center text-[--md-sys-color-on-surface]">This container grows fluidly up to the lg breakpoint.</div>
</Container>`}
                  />
                </Accordion>
                </div>
              </div>
            </Card>
          </section>

          {/* Fixed Container Example */}
          <section id="fixed-container" className="mb-8">
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader 
                  title="Fixed Container"
                  description="Use fixed containers for layouts that require consistent width regardless of screen size. Perfect for forms, cards, and content that needs strict boundaries."
                />
                <div className="pt-4">
                <Container fixed maxWidth="md" className="bg-[--md-sys-color-surface-container] p-6 rounded border border-dashed border-[--md-sys-color-outline]" aria-label="Fixed container example: consistent width for forms and cards">
                  <div className="text-center text-[--md-sys-color-on-surface]">This container has a fixed width at the md breakpoint.</div>
                </Container>
                <Accordion title="Show Code" variant="code" defaultExpanded={false} className="mt-4">
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Container } from '@lm-org/rds';`}
                  />
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between your <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`{/* Accessibility: Always add descriptive aria-labels to containers and layout elements. */}
<Container fixed maxWidth="md" className="bg-[--md-sys-color-surface-container] p-6 rounded border border-dashed border-[--md-sys-color-outline]" aria-label="Fixed container example: consistent width for forms and cards">
  <div className="text-center text-[--md-sys-color-on-surface]">This container has a fixed width at the md breakpoint.</div>
</Container>`}
                  />
                </Accordion>
                </div>
              </div>
            </Card>
          </section>

          {/* Custom Max Width Example */}
          <section id="custom-maxwidth" className="mb-8">
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader 
                  title="Custom Max Width"
                  description="Use custom maxWidth when you need specific layout boundaries that don't match standard breakpoints. Great for branding requirements or unique content layouts."
                />
                <div className="pt-4">
                <Container maxWidth="sm" className="bg-[--md-sys-color-surface-container] p-6 rounded border border-dashed border-[--md-sys-color-outline]" aria-label="Custom maxWidth container example: branding or unique layouts">
                  <div className="text-center text-[--md-sys-color-on-surface]">This container uses a custom maxWidth (sm).</div>
                </Container>
                <Accordion title="Show Code" variant="code" defaultExpanded={false} className="mt-4">
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Container } from '@lm-org/rds';`}
                  />
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between your <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`{/* Accessibility: Always add descriptive aria-labels to containers and layout elements. */}
<Container maxWidth="sm" className="bg-[--md-sys-color-surface-container] p-6 rounded border border-dashed border-[--md-sys-color-outline]" aria-label="Custom maxWidth container example: branding or unique layouts">
  <div className="text-center text-[--md-sys-color-on-surface]">This container uses a custom maxWidth (sm).</div>
</Container>`}
                  />
                </Accordion>
                </div>
              </div>
            </Card>
          </section>


          <section id="best-practices" className="mb-12">
            <SectionHeader 
              title="Best Practices"
              description="Guidelines for implementing containers with proper layout and accessibility."
            />
            <BestPractices
              doItems={[
                { text: "Use containers to center and constrain content for readability." },
                { text: "Choose the appropriate maxWidth for your layout needs." },
                { text: "Use fixed containers for fixed-width layouts." },
                { text: "Use fluid containers for responsive layouts." },
                { text: "Avoid unnecessary nesting of containers." }
              ]}
              dontItems={[
                { text: "Don't use containers for layouts that don't require consistent width." },
                { text: "Don't use containers for layouts that don't require consistent width." },
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{ title: "Chips", path: "/docs/components/chips" }}
            nextPage={{ title: "Data Tables", path: "/docs/components/data-tables" }}
          />
        </div>
      </div>
    </div>
  );
};

export default ContainersPage;