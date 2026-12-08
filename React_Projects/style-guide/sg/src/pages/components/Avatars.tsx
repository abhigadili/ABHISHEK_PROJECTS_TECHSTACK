import { Crown, Star, Users } from 'lucide-react';
import React, { useState, useEffect } from 'react';

import { Accordion, Avatar, Badge, Card } from '../..';
import { AccessibilitySection } from '../../components/AccessibilitySection';
import { BestPractices } from '../../components/BestPractices';
import { CodeBlock } from '../../components/CodeBlock';
import { SectionHeader } from '../../index';
import { ComponentPageSkeleton } from '../../components/ComponentPageSkeleton';
import { PageHeader } from '../../components/PageHeader';
import { PageNavigation } from '../../components/PageNavigation';

const Avatars: React.FC = () => {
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
            title="Avatars" 
            description="Avatars represent users or entities in your loyalty program. They can display profile pictures, initials, or icons."
            icon={<Users />}
          />
      

      <div className="flex flex-col gap-8 2xl:flex-row">
        <div className="flex-1 min-w-0">

          {/* Avatar Types */}
          <section className="mb-12">
            <SectionHeader 
              title="Variants"
              variant='h2'
            />

            {/* Image Avatars */}
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader 
                  title="Image Avatars"
                  description="Use when you have a user profile photo or entity image."
                />
                <div className="flex items-center gap-8 mb-6">
                  <div className="flex flex-col items-center gap-2">
                    <Avatar size="lg" src="https://randomuser.me/api/portraits/men/32.jpg" alt="User avatar" />
                    {/* <span className="text-body-small text-[--md-sys-color-on-surface-variant]">Large</span> */}
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <Avatar size="md" src="https://randomuser.me/api/portraits/women/44.jpg" alt="User avatar" />
                    {/* <span className="text-body-small text-[--md-sys-color-on-surface-variant]">Medium</span> */}
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <Avatar size="sm" src="https://randomuser.me/api/portraits/men/45.jpg" alt="User avatar" />
                    {/* <span className="text-body-small text-[--md-sys-color-on-surface-variant]">Small</span> */}
                  </div>
                </div>
                <Accordion title="Show Code" variant="code" defaultExpanded={false}>

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Avatar } from '@lm-org/rds';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="flex items-center gap-8 p-6">
  <Avatar size="lg" src="https://randomuser.me/api/portraits/men/32.jpg" alt="User avatar" />
  <Avatar size="md" src="https://randomuser.me/api/portraits/women/44.jpg" alt="User avatar" />
  <Avatar size="sm" src="https://randomuser.me/api/portraits/men/45.jpg" alt="User avatar" />
</div>`}
                  />
                </Accordion>
              </div>
            </Card>

            {/* Initial Avatars */}
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader 
                  title="Initial Avatars"
                  description="Use when no image is available; fallback to user initials."
                />
                <div className="flex items-center gap-8 mb-6">
                  <div className="flex flex-col items-center gap-2">
                    <Avatar size="lg">JS</Avatar>
                    {/* <span className="text-body-small text-[--md-sys-color-on-surface-variant]">Large</span> */}
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <Avatar size="md">RK</Avatar>
                    {/* <span className="text-body-small text-[--md-sys-color-on-surface-variant]">Medium</span> */}
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <Avatar size="sm">AB</Avatar>
                    {/* <span className="text-body-small text-[--md-sys-color-on-surface-variant]">Small</span> */}
                  </div>
                </div>
                <Accordion title="Show Code" variant="code" defaultExpanded={false}>

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Avatar } from '@lm-org/rds';`}
                  />
                  <div className="mt-4 mb-1 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="flex items-center gap-8 p-6">
  {/* Large Initial Avatar */}
  <Avatar size="lg">JS</Avatar>
  {/* Medium Initial Avatar */}
  <Avatar size="md">RK</Avatar>
  {/* Small Initial Avatar */}
  <Avatar size="sm">AB</Avatar>
</div>`}
                  />
                </Accordion>
              </div>
            </Card>

            {/* Tier Avatars */}
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader 
                  title="Tier Avatars"
                  description="Use to indicate user status or membership level with a badge."
                />
                <div className="flex items-center gap-8 mb-6">
                  <div className="flex flex-col items-center gap-2">
                    <Badge
                      overlap="circular"
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      content={
                        <span style={{ background: 'var(--md-sys-color-primary)' }} className="flex items-center justify-center w-8 h-8 rounded-full">
                          <Crown className="w-4 h-4 text-[--md-sys-color-on-primary]" />
                        </span>
                      }
                    >
                      <Avatar size="lg" src="https://randomuser.me/api/portraits/men/46.jpg" alt="Platinum member" />
                    </Badge>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <Badge
                      overlap="circular"
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      content={
                        <span style={{ background: 'var(--md-sys-color-secondary)' }} className="flex items-center justify-center w-8 h-8 rounded-full">
                          <Star className="w-4 h-4 text-[--md-sys-color-on-secondary]" />
                        </span>
                      }
                    >
                      <Avatar size="lg" src="https://randomuser.me/api/portraits/women/47.jpg" alt="Gold member" />
                    </Badge>
                  </div>
                </div>
                <Accordion title="Show Code" variant="code" defaultExpanded={false}>

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Avatar } from '@lm-org/rds';
import { Badge } from '@lm-org/rds';
import { Crown, Star } from 'lucide-react';`}
                  />
                  <div className="mt-4 mb-1 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="flex items-center gap-8 p-6">
  {/* Platinum Tier Avatar */}
  <Badge
    overlap="circular"
    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
    content={
      <span style={{ background: 'var(--md-sys-color-primary)' }} className="flex items-center justify-center w-8 h-8 rounded-full">
        <Crown className="w-4 h-4 text-[--md-sys-color-on-primary]" />
      </span>
    }
  >
    <Avatar size="lg" src="https://randomuser.me/api/portraits/men/46.jpg" alt="Platinum member" />
  </Badge>
  {/* Gold Tier Avatar */}
  <Badge
    overlap="circular"
    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
    content={
      <span style={{ background: 'var(--md-sys-color-secondary)' }} className="flex items-center justify-center w-8 h-8 rounded-full">
        <Star className="w-4 h-4 text-[--md-sys-color-on-secondary]" />
      </span>
    }
  >
    <Avatar size="lg" src="https://randomuser.me/api/portraits/women/47.jpg" alt="Gold member" />
  </Badge>
</div>`}
                  />
                </Accordion>
              </div>
            </Card>


          </section>

          {/* Best Practices & Accessibility */}
                    {/* Best Practices */}
          <section id="best-practices" className="mb-12">
            <SectionHeader 
              title="Best Practices"
              description="Guidelines for implementing avatars with proper accessibility and user experience."
            />
            <BestPractices
              doItems={[
                { text: "Use consistent sizes across the app" },
                { text: "Provide fallback initials for missing images" },
                { text: "Include proper alt text for accessibility" },
                { text: "Use appropriate tier indicators" },
                { text: "Use avatar groups for collaborative features" }
              ]}
              dontItems={[
                { text: "Use inconsistent border styles" },
                { text: "Overcrowd avatar groups" },
                { text: "Forget loading states" },
                { text: "Use low-resolution images" },
                { text: "Neglect mobile optimization" },
                { text: "Use unclear or ambiguous tier icons" }
              ]}
            />
          </section>

          {/* Accessibility */}
          <section id="accessibility" className="mb-12">
            <AccessibilitySection
              overrideDefaultShortcuts={true}
              componentName="Avatar"
              keyboardShortcuts={[
                { key: 'Enter', description: 'Activate avatar (if interactive)' },
                { key: 'Space', description: 'Activate avatar (if interactive)' }
              ]}
              ariaLabels={[
                'Use alt text for avatar images',
                'Provide aria-label for initials-based avatars'
              ]}
              screenReaderFeatures={[
                'Alternative text describes the person',
                'Status indicators are announced'
              ]}
              additionalNotes={[
                'Provide fallback for failed image loads',
                'Make status indicators distinguishable without color alone'
              ]}

            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Layout",
              path: "/docs/styles/layout",
            }}
            nextPage={{
              title: "Badges",
              path: "/docs/components/badges"
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Avatars;