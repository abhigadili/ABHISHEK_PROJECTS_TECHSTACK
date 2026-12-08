import { Download, MousePointer, Plus, Send, Settings, Trash2, Upload } from 'lucide-react';
import React, { useState, useEffect } from 'react';

import { AccessibilitySection } from '../../components/AccessibilitySection';
import { BestPractices } from '../../components/BestPractices';
import { CodeBlock } from '../../components/CodeBlock';
import { Accordion } from '../../components/common/Accordion/Accordion';
import { Button } from '../../components/common/Button/Button';
import { Card } from '../../components/common/Card/Card';
import { SectionHeader } from '../../components/common/SectionHeader';
import { OnThisPage } from '../../components/OnThisPage';
import { ComponentPageSkeleton } from '../../components/ComponentPageSkeleton';
import { PageHeader } from '../../components/PageHeader';
import { PageNavigation } from '../../components/PageNavigation';

const ButtonsPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const sections = [
    { id: 'types', title: 'Types' },
    { id: 'best-practices', title: 'Best Practices' },
    { id: 'accessibility', title: 'Accessibility' }
  ];

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
            title="Buttons" 
            description="Buttons allow users to take actions and make choices with a single tap."
            icon={<MousePointer />}
          />


      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0">

          <section id="types" className="mb-12">
            <SectionHeader 
              title="Variants"
              variant='h2'
            />

            {/* Contained Buttons */}
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader 
                  title="Contained"
                  description="Use for primary actions that need the most emphasis."
                />
                <div className="flex flex-wrap gap-4 mb-4">
                  <Button variant="filled">Primary</Button>
                  <Button variant="filled" color="secondary">Secondary</Button>
                  <Button variant="tonal">Tonal</Button>
                  <Button variant="filled" color="success">Success</Button>
                  <Button variant="filled" color="error">Destructive</Button>
                  <Button variant="filled" disabled>Disabled</Button>
                </div>
                <Accordion title="Show Code" variant="code" defaultExpanded={false}>

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Button } from '@lm-org/rds';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="flex flex-wrap gap-4 p-6">
    <Button variant="filled">Primary</Button>
    <Button variant="filled" color="secondary">Secondary</Button>
    <Button variant="tonal">Tonal</Button>
    <Button variant="filled" color="success">Success</Button>
    <Button variant="filled" color="error">Destructive</Button>
    <Button variant="filled" disabled>Disabled</Button>
</div>`}
                  />
                </Accordion>
              </div>
            </Card>

            {/* Outlined Buttons */}
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader 
                  title="Outlined"
                  description="Use for secondary actions or when you want less emphasis than contained."
                />
                <div className="flex flex-wrap gap-4 mb-4">
                  <Button variant="outlined">Outlined</Button>
                  <Button variant="outlined" disabled>Disabled</Button>
                </div>
                <Accordion title="Show Code" variant="code" defaultExpanded={false}>

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Button } from '@lm-org/rds';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="flex flex-wrap gap-4 p-6">
    <Button variant="outlined">Outlined</Button>
    <Button variant="outlined" disabled>Disabled</Button>
</div>`}
                  />
                </Accordion>
              </div>
            </Card>

            {/* Text Buttons */}
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader 
                  title="Text"
                  description="Use for the least emphasis, often for tertiary or inline actions."
                />
                <div className="flex flex-wrap gap-4 mb-4">
                  <Button variant="text">Text</Button>
                  <Button variant="text" disabled>Disabled</Button>
                </div>
                <Accordion title="Show Code" variant="code" defaultExpanded={false}>

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Button } from '@lm-org/rds';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="flex flex-wrap gap-4 mb-4">
  <Button variant="text">Text</Button>
  <Button variant="text" disabled>Disabled</Button>
</div>`}
                  />
                </Accordion>
              </div>
            </Card>

            {/* Button with Icon (start/end) */}
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader 
                  title="Button with Icon"
                  description="Use when you want to reinforce the action with an icon."
                />
                <div className="flex flex-wrap gap-4 mb-4">
                  <Button variant="filled" leftIcon={<Download className="w-4 h-4" />}>Download</Button>
                  <Button variant="filled" color='secondary' rightIcon={<Send className="w-4 h-4" />}>Submit</Button>
                  <Button variant="filled" color="error" leftIcon={<Trash2 className="w-4 h-4" />}>Delete</Button>
                </div>
                <Accordion title="Show Code" variant="code" defaultExpanded={false}>

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Button } from '@lm-org/rds';\nimport { Download, Send, Trash2 } from 'lucide-react';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="flex flex-wrap gap-4 p-6">
    <Button variant="filled" leftIcon={<Download className="w-4 h-4" />}>Download</Button>
    <Button variant="filled" color='secondary' rightIcon={<Send className="w-4 h-4" />}>Submit</Button>
    <Button variant="filled" color="error" leftIcon={<Trash2 className="w-4 h-4" />}>Delete</Button>
</div>`}
                  />
                </Accordion>
              </div>
            </Card>

            {/* Icon Buttons */}
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader 
                  title="Icon Buttons"
                  description="Use for compact actions, often in toolbars or lists."
                />
                <div className="flex flex-wrap gap-4 mb-4">
                  <Button size="icon" iconVariant="filled" aria-label="Settings" iconShape="square">
                    <Settings className="w-5 h-5" />
                  </Button>
                  <Button size="icon" iconVariant="outlined" aria-label="Add" iconShape="square">
                    <Plus className="w-5 h-5" />
                  </Button>
                  <Button size="icon" iconVariant="standard" aria-label="Download" iconShape="square">
                    <Download className="w-5 h-5" />
                  </Button>
                  <Button size="icon" iconVariant="outlined" color="error" aria-label="Delete" iconShape="square">
                    <Trash2 className="w-5 h-5" />
                  </Button>
                  <Button size="icon" iconVariant="standard" aria-label="Delete" disabled>
                    <Trash2 className="w-5 h-5" />
                  </Button>
                </div>
                <Accordion title="Show Code" variant="code" defaultExpanded={false}>

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Button } from '@lm-org/rds';\nimport { Settings, Plus, Download, Trash2 } from 'lucide-react';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="flex flex-wrap gap-4 p-6">
    <Button size="icon" iconVariant="filled" aria-label="Settings" iconShape="square">
        <Settings className="w-5 h-5" />
    </Button>
    <Button size="icon" iconVariant="outlined" aria-label="Add" iconShape="square">
        <Plus className="w-5 h-5" />
    </Button>
    <Button size="icon" iconVariant="standard" aria-label="Download" iconShape="square">
        <Download className="w-5 h-5" />
    </Button>
    <Button size="icon" iconVariant="outlined" color="error" aria-label="Delete" iconShape="square">
        <Trash2 className="w-5 h-5" />
    </Button>
</div>`}
                  />
                </Accordion>
              </div>
            </Card>

            {/* Full Width */}
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader 
                  title="Full Width"
                  description="Use when the button should span the full width of its container, e.g., in dialogs or mobile."
                />
                <div className="flex flex-col w-full gap-4 mb-4">
                  <Button variant="filled" className="w-full">Full Width</Button>
                  <Button variant="outlined" className="w-full">Full Width</Button>
                </div>
                <Accordion title="Show Code" variant="code" defaultExpanded={false}>

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Button } from '@lm-org/rds';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="flex flex-wrap gap-4 p-6">
    <Button variant="filled" className="w-full">Full Width</Button>
    <Button variant="outlined" className="w-full">Full Width</Button>
</div>`}
                  />
                </Accordion>
              </div>
            </Card>

            {/* File Upload Button */}
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader 
                  title="File Upload"
                  description="Use for file selection actions, often with an upload icon."
                />
                <div className="flex flex-wrap gap-4 mb-4">
                  <Button variant="filled" component="label" leftIcon={<Upload className="w-4 h-4" />}>
                    Upload
                    <input type="file" hidden />
                  </Button>
                </div>
                <Accordion title="Show Code" variant="code" defaultExpanded={false}>

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Button } from '@lm-org/rds';\nimport { Upload } from 'lucide-react';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="flex flex-wrap gap-4 p-6">
    <Button variant="filled" component="label" leftIcon={<Upload className="w-4 h-4" />}>
        Upload
        <input type="file" hidden />
    </Button>
</div>`}
                  />
                </Accordion>
              </div>
            </Card>

            {/* Loading Button */}
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader 
                  title="Loading"
                  description="Use to indicate a loading or processing state for an action. Toggle the indicator by using the 'loading' attribute on the Button component."
                />
                <div className="flex flex-wrap items-center gap-4 mb-4">
                  <Button variant="filled" loading>Loading</Button>
                  <Button variant="outlined" loading>Loading</Button>
                </div>
                <Accordion title="Show Code" variant="code" defaultExpanded={false}>

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Button } from '@lm-org/rds';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="flex flex-wrap gap-4 p-6">
    <Button variant="filled" loading>Loading</Button>
    <Button variant="outlined" loading>Loading</Button>
</div>`}
                  />
                </Accordion>
              </div>
            </Card>

          </section>

          <section id="best-practices" className="mb-12">
            <SectionHeader 
              title="Best Practices"
              description="Guidelines for implementing buttons with proper accessibility and user experience."
            />
            <BestPractices
              doItems={[
                { text: "Use primary buttons for main actions" },
                { text: "Keep button text concise and action-oriented" },
                { text: "Maintain consistent spacing between buttons" },
                { text: "Use appropriate variants for different importance levels" },
                { text: "Include proper ARIA labels for icon-only buttons" }
              ]}
              dontItems={[
                { text: "Don't use too many primary buttons on one screen" },
                { text: "Avoid long button text that might wrap" },
                { text: "Don't place buttons too close together" },
                { text: "Avoid using similar button styles for opposite actions" },
                { text: "Don't use low-contrast color combinations" }
              ]}
            />
          </section>
          <section id="accessibility" className="mb-12">
          <AccessibilitySection
            componentName="Button"
            keyboardShortcuts={[
              { key: 'Space', description: 'Activate button' }
            ]}
            ariaLabels={[
              'Use aria-label for icon-only buttons',
              'Include aria-pressed for toggle buttons'
            ]}
            screenReaderFeatures={[
              'State changes announced (loading, disabled)',
              'Clear action description in button text'
            ]}
            additionalNotes={[
              'Loading states should be announced',
              'Disabled buttons should not be focusable'
            ]}
          />
          </section>

          <PageNavigation
            previousPage={{
              title: "Breadcrumbs",
              path: "/docs/components/breadcrumbs"
            }}
            nextPage={{ title: "Button Groups", path: "/docs/components/button-groups" }}
          />
        </div>
        <div className="hidden w-64 shrink-0 3xl:block">
          <OnThisPage sections={sections} />
        </div>
      </div>
    </div>
  );
};

export default ButtonsPage;