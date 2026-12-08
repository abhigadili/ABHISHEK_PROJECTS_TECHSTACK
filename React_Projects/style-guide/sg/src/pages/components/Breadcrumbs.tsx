import { ChevronRight, Home, Settings, User } from 'lucide-react';
import React, { useState, useEffect } from 'react';

import { AccessibilitySection } from '../../components/AccessibilitySection';
import { BestPractices } from '../../components/BestPractices';
import { CodeBlock } from '../../components/CodeBlock';
import { Accordion } from '../../components/common/Accordion/Accordion';
import { BreadcrumbItem, Breadcrumbs } from '../../components/common/Breadcrumbs/Breadcrumbs';
import { Card } from '../../components/common/Card/Card';
import { SectionHeader } from '../../components/common/SectionHeader';
import { PageHeader } from '../../components/PageHeader';
import { ComponentPageSkeleton } from '../../components/ComponentPageSkeleton';
import { PageNavigation } from '../../components/PageNavigation';

const BreadcrumbsPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const basicItems: BreadcrumbItem[] = [
    { label: 'Home', href: '#' },
    { label: 'Components', href: '#' },
    { label: 'Breadcrumbs' }
  ];

  const longLabelItems: BreadcrumbItem[] = [
    { label: 'Home', href: '#' },
    { label: 'Very Long Component Name That Should Be Truncated', href: '#' },
    { label: 'Another Really Long Breadcrumb Label That Exceeds Normal Length' }
  ];

  const iconItems: BreadcrumbItem[] = [
    { label: 'Home', href: '#', icon: <Home className="w-4 h-4" /> },
    { label: 'Settings', href: '#', icon: <Settings className="w-4 h-4" /> },
    { label: 'Profile', icon: <User className="w-4 h-4" /> }
  ];

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
            title="Breadcrumbs" 
            description="Breadcrumbs show the current page's location within a navigational hierarchy."
            icon={<ChevronRight />}
          />
      

      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0">
        <SectionHeader 
              title="Variants"
              variant='h2'
            />

          {/* Basic Breadcrumbs */}
          <section id="basic-breadcrumbs" className="mb-8">
            <Card>
              <div className="p-6">
                <SectionHeader 
                  title="Basic Breadcrumbs"
                  description="Use for simple navigation paths, showing the user's current location."
                />
                <Breadcrumbs items={basicItems} homeIcon={false} />
                <div className="mt-4">
                  <Accordion title="Show Code" variant="code" defaultExpanded={false}>

                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                    <CodeBlock
                      language="tsx"
                      code={`import { Breadcrumbs } from '@lm-org/rds';`}
                    />

                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                    <CodeBlock
                      language="tsx"
                      code={`<div className='p-6'>
    <Breadcrumbs
        items={[{ label: 'Home', href: '#home' }, { label: 'Components', href: '#components' }, { label: 'Breadcrumbs' }]}
        homeIcon={false}
    />
</div>`}
                    />
                  </Accordion>
                </div>
              </div>
            </Card>


          </section>

          {/* Breadcrumbs with Long Labels */}
          <section id="breadcrumbs-with-long-labels" className="mb-8">
            <Card>
              <div className="p-6">
                <SectionHeader 
                  title="Breadcrumbs with Text Truncation"
                  description="Use when breadcrumb labels might be too long. Labels will be truncated with ellipses."
                />
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-2">Default truncation (150px width):</p>
                    <Breadcrumbs items={longLabelItems} homeIcon={false} />
                  </div>
                  <div>
                    <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-2">Custom truncation (100px width):</p>
                    <Breadcrumbs items={longLabelItems} homeIcon={false} maxLabelWidth={100} />
                  </div>
                </div>
                <div className="mt-4">
                  <Accordion title="Show Code" variant="code" defaultExpanded={false}>
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                    <CodeBlock
                      language="tsx"
                      code={`import { Breadcrumbs } from '@lm-org/rds';`}
                    />
                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                    <CodeBlock
                      language="tsx"
                      code={`<div className='p-6'>
    {/* Default truncation (150px) */}
    <Breadcrumbs
        items={[
            { label: 'Home', href: '#home' },
            { label: 'Very Long Component Name That Should Be Truncated', href: '#components' },
            { label: 'Another Really Long Breadcrumb Label That Exceeds Normal Length' }
        ]}
        homeIcon={false}
    />
    
    {/* Custom truncation width */}
    <Breadcrumbs
        items={[
            { label: 'Home', href: '#home' },
            { label: 'Very Long Component Name That Should Be Truncated', href: '#components' },
            { label: 'Another Really Long Breadcrumb Label That Exceeds Normal Length' }
        ]}
        homeIcon={false}
        maxLabelWidth={100}
    />
</div>`}
                    />
                  </Accordion>
                </div>
              </div>
            </Card>
          </section>

          {/* Breadcrumbs with Icons */}
          <section id="breadcrumbs-with-icons" className="mb-12">
            <Card>
              <div className="p-6">
                <SectionHeader 
                  title="Breadcrumbs with Icons"
                  description="Use when you want to visually reinforce navigation steps with icons."
                />
                <Breadcrumbs items={iconItems} />
                <div className="mt-4">
                  <Accordion title="Show Code" variant="code" defaultExpanded={false}>

                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                    <CodeBlock
                      language="tsx"
                      code={`import { Breadcrumbs } from '@lm-org/rds';
import { Home, Settings, User } from 'lucide-react';`}
                    />

                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                    <CodeBlock
                      language="tsx"
                      code={`<div className='p-6'>
    <Breadcrumbs
        items={[
            { label: 'Home', href: '#home', icon: <Home className="w-4 h-4" /> },
            { label: 'Settings', href: '#settings', icon: <Settings className="w-4 h-4" /> },
            { label: 'Profile', icon: <User className="w-4 h-4" /> }
        ]}
    />
</div>`}
                    />
                  </Accordion>
                </div>
              </div>
            </Card>


          </section>

          {/* Best Practices */}
          <section id="best-practices" className="mb-12">
            <SectionHeader 
              title="Best Practices"
              description="Guidelines for implementing breadcrumbs with proper navigation and user experience."
            />
            <BestPractices
              doItems={[
                { text: "Show the complete path from home to current page" },
                { text: "Make each level clickable except the current page" },
                { text: "Use clear, concise labels" },
                { text: "Consider collapsing middle items for very long paths" },
                { text: "Place breadcrumbs at the top of the page" },
                { text: "Use text truncation for long labels to maintain layout" }
              ]}
              dontItems={[
                { text: "Don't use breadcrumbs for single-level navigation" },
                { text: "Avoid using breadcrumbs as the only navigation method" },
                { text: "Don't use extremely long labels without truncation" },
                { text: "Avoid using breadcrumbs for wizards or step processes" },
                { text: "Don't hide breadcrumbs on mobile devices" },
                { text: "Don't truncate labels so short that they become unclear" }
              ]}
            />
          </section>

          {/* Accessibility */}
          <section id="accessibility" className="mb-12">
            <AccessibilitySection
              componentName="Breadcrumb"
              keyboardShortcuts={[
                { key: 'Enter', description: 'Navigate to breadcrumb link' },
                { key: 'Space', description: 'Navigate to breadcrumb link' }
              ]}
              ariaLabels={[
                'Use aria-label="breadcrumb" on navigation container',
                'Mark current page with aria-current="page"'
              ]}
              screenReaderFeatures={[
                'Navigation landmark for breadcrumb container',
                'Current page clearly identified'
              ]}
              additionalNotes={[
                'Use semantic navigation markup',
                'Make breadcrumb links distinguishable from regular text'
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Badges",
              path: "/docs/components/badges"
            }}
            nextPage={{
              title: "Buttons",
              path: "/docs/components/buttons"
            }}
          />
        </div>
        <div className="hidden w-64 shrink-0 3xl:block" />
      </div>
    </div>
  );
};

export default BreadcrumbsPage;