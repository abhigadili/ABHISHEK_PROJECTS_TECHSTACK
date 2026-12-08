import { Award, Bell, Check, Mail, Star, Zap } from 'lucide-react';
import React, { useState, useEffect } from 'react';

import { Badge, Card } from '../..';
import { AccessibilitySection } from '../../components/AccessibilitySection';
import { BestPractices } from '../../components/BestPractices';
import { CodeBlock } from '../../components/CodeBlock';
import { Accordion } from '../../components/common/Accordion/Accordion';
import { SectionHeader } from '../../components/common/SectionHeader';
import { PageHeader } from '../../components/PageHeader';
import { ComponentPageSkeleton } from '../../components/ComponentPageSkeleton';
import { PageNavigation } from '../../components/PageNavigation';

const Badges: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
            title="Badges" 
            description="Badges indicate status, achievements, or notifications in loyalty applications."
            icon={<Award />}
          />
      

      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0">
          <section id="variants" className="mb-12">
            <SectionHeader
              title="Variants"
              variant='h2'
            />

          {/* Basic Badge */}
          <section className="mb-12">
            <Card>
              <div className="p-6">
                <SectionHeader 
                  title="Basic Badge"
                  description="Use for simple notification counts or status indicators."
                />
                <div className="flex items-center gap-8 mb-6 mt-6">
                  <Badge content={4} color="primary">
                    <Mail className="w-6 h-6 text-[--md-sys-color-on-surface]" />
                  </Badge>
                </div>
                <Accordion title="Show Code" variant="code" defaultExpanded={false}>

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Badge } from '@lm-org/rds';
import { Mail } from 'lucide-react';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="p-6">
    <Badge content={4} color="primary">
        <Mail className="w-6 h-6 text-[--md-sys-color-on-surface]" />
    </Badge>
</div>`}
                  />
                </Accordion>
              </div>
            </Card>
          </section>

          {/* Color Badges */}
          <section className="mb-12">
            <Card>
              <div className="p-6">
                <SectionHeader 
                  title="Color Badges"
                  description="Use to represent different statuses, types, or categories with color."
                />
                <div className="flex items-center gap-8 mb-6 mt-6">
                  <Badge content={4} color="primary">
                    <Star className="w-6 h-6 text-[--md-sys-color-on-surface]" />
                  </Badge>
                  <Badge content={4} color="secondary">
                    <Bell className="w-6 h-6 text-[--md-sys-color-on-surface]" />
                  </Badge>
                  <Badge content={4} color="error">
                    <Bell className="w-6 h-6 text-[--md-sys-color-on-surface]" />
                  </Badge>
                  <Badge content={4} color="success">
                    <Check className="w-6 h-6 text-[--md-sys-color-on-surface]" />
                  </Badge>
                  <Badge content={4} color="warning">
                    <Zap className="w-6 h-6 text-[--md-sys-color-on-surface]" />
                  </Badge>
                  <Badge content={4} color="info">
                    <Award className="w-6 h-6 text-[--md-sys-color-on-surface]" />
                  </Badge>
                </div>
                <Accordion title="Show Code" variant="code" defaultExpanded={false}>

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Badge } from '@lm-org/rds';
import { Star, Bell, Check, Zap, Award } from 'lucide-react';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="flex items-center gap-8 p-6 mb-6">
  <Badge content={4} color="primary">
    <Star className="w-6 h-6 text-[--md-sys-color-on-surface]" />
  </Badge>
  <Badge content={4} color="secondary">
    <Bell className="w-6 h-6 text-[--md-sys-color-on-surface]" />
  </Badge>
  <Badge content={4} color="error">
    <Bell className="w-6 h-6 text-[--md-sys-color-on-surface]" />
  </Badge>
  <Badge content={4} color="success">
    <Check className="w-6 h-6 text-[--md-sys-color-on-surface]" />
  </Badge>
  <Badge content={4} color="warning">
    <Zap className="w-6 h-6 text-[--md-sys-color-on-surface]" />
  </Badge>
  <Badge content={4} color="info">
    <Award className="w-6 h-6 text-[--md-sys-color-on-surface]" />
  </Badge>
</div>`}
                  />
                </Accordion>
              </div>
            </Card>
          </section>

          {/* Maximum Value Badge */}
          <section className="mb-12">
            <Card>
              <div className="p-6">
                <SectionHeader 
                  title="Maximum Value"
                  description="Use when you want to cap the displayed value for readability (e.g., 99+)."
                />
                <div className="flex items-center gap-8 mb-6 mt-6">
                  <Badge content={99} color="error">
                    <Mail className="w-6 h-6 text-[--md-sys-color-on-surface]" />
                  </Badge>
                  <Badge content={100} color="error">
                    <Mail className="w-6 h-6 text-[--md-sys-color-on-surface]" />
                  </Badge>
                  <Badge content={1000} max={999} color="error">
                    <Mail className="w-6 h-6 text-[--md-sys-color-on-surface]" />
                  </Badge>
                </div>
                <Accordion title="Show Code" variant="code" defaultExpanded={false}>

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Badge } from '@lm-org/rds';
import { Mail } from 'lucide-react';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="flex items-center gap-8 p-6 mb-6">
    <Badge content={99} color="error">
        <Mail className="w-6 h-6 text-[--md-sys-color-on-surface]" />
    </Badge>
    <Badge content={100} color="error">
        <Mail className="w-6 h-6 text-[--md-sys-color-on-surface]" />
    </Badge>
    <Badge content={1000} max={999} color="error">
        <Mail className="w-6 h-6 text-[--md-sys-color-on-surface]" />
    </Badge>
</div>`}
                  />
                </Accordion>
              </div>
            </Card>
          </section>

          {/* Dot Badge */}
          <section className="mb-12">
            <Card>
              <div className="p-6">
                <SectionHeader 
                  title="Dot Badge"
                  description="Use for presence or activity indication without a number."
                />
                <div className="flex items-center gap-8 mb-6 mt-6">
                  <Badge content={" "} color="error" variant="dot">
                    <Bell className="w-6 h-6 text-[--md-sys-color-on-surface]" />
                  </Badge>
                </div>
                <Accordion title="Show Code" variant="code" defaultExpanded={false}>

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Badge } from '@lm-org/rds';
import { Bell } from 'lucide-react';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className='p-6'>
    <Badge content={" "} color="error" variant="dot">
        <Bell className="w-6 h-6 text-[--md-sys-color-on-surface]" />
    </Badge>
</div>`}
                  />
                </Accordion>
              </div>
            </Card>
          </section>
          </section>

          {/* Best Practices */}
          <section id="best-practices" className="mb-12">
            <SectionHeader
              title="Best Practices"
              description="Guidelines for implementing badges with proper accessibility and user experience."
              variant="h2"
            />
            <BestPractices
              doItems={[
                { text: "Use badges to highlight important status or actions" },
                { text: "Use color and icons to reinforce meaning" },
                { text: "Keep badge content short and clear" },
                { text: "Use badge overlap for compact UI" },
                { text: "Ensure badges are accessible and have sufficient contrast" }
              ]}
              dontItems={[
                { text: "Overuse badges for non-critical info" },
                { text: "Use ambiguous icons or unclear colors" },
                { text: "Let badge content overflow or wrap" },
                { text: "Place badges where they obscure content" },
                { text: "Forget to test badge visibility on all backgrounds" }
              ]}
            />
          </section>

          {/* Accessibility */}
          <section id="accessibility" className="mb-12">
            <AccessibilitySection
              componentName="Badge"
              keyboardShortcuts={[
                { key: 'Enter', description: 'Activate badge (if interactive)' },
                { key: 'Space', description: 'Activate badge (if interactive)' }
              ]}
              ariaLabels={[
                'Use aria-label to describe badge purpose',
                'Use aria-live for dynamic badge updates'
              ]}
              screenReaderFeatures={[
                'Badge content is announced',
                'Numeric values are read clearly'
              ]}
              additionalNotes={[
                'Don&apos;t rely solely on color to convey meaning',
                'Use semantic markup for badge content'
              ]}
            />
          </section>

          <PageNavigation previousPage={{ title: 'Avatars', path: '/docs/components/avatars' }} nextPage={{ title: 'Breadcrumbs', path: '/docs/components/breadcrumbs' }} />
        </div>
      </div>
    </div>
  );
};

export default Badges;