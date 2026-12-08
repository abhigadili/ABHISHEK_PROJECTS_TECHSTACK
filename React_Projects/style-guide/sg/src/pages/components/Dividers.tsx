import { SeparatorHorizontal } from 'lucide-react';
import React, { useState, useEffect } from 'react';

import { BestPractices } from '../../components/BestPractices';
import { CodeBlock } from '../../components/CodeBlock';
import { Accordion } from '../../components/common/Accordion/Accordion';
import { Button } from '../../components/common/Button/Button';
import { Card } from '../../components/common/Card/Card';
import { Divider } from '../../components/common/Divider/Divider';
import { SectionHeader } from '../../components/common/SectionHeader';
import { OnThisPage } from '../../components/OnThisPage';
import { PageHeader } from '../../components/PageHeader';
import { ComponentPageSkeleton } from '../../components/ComponentPageSkeleton';
import { PageNavigation } from '../../components/PageNavigation';


const DividersPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const sections = [
    { id: 'types', title: 'Types' },
    { id: 'accessibility', title: 'Accessibility' },
    { id: 'best-practices', title: 'Best Practices' }
  ];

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
            title="Dividers" 
            description="Dividers are thin lines that group content in lists and layouts. They create visual separation between content sections while maintaining a clean, organized interface."
            icon={<SeparatorHorizontal />}
          />


      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0">
        <SectionHeader 
              title="Variants"
              variant='h2'
            />
          {/* Types */}
          <section id="types" className="mb-12">
            <Card>
              <div className="p-6">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                  {/* Horizontal Divider */}
                  <div className="space-y-4">
                    <div className="mb-2">
                      <h3 className="text-lg font-medium text-[--md-sys-color-on-surface]">Horizontal</h3>
                    </div>
                    <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                      <p className="text-[--md-sys-color-on-surface] mb-4">Content above the divider</p>
                      <Divider />
                      <p className="text-[--md-sys-color-on-surface] mt-4">Content below the divider</p>
                    </div>
                  </div>

                  {/* Vertical Divider */}
                  <div className="space-y-4">
                    <div className="mb-2">
                      <h3 className="text-lg font-medium text-[--md-sys-color-on-surface]">Vertical</h3>
                    </div>
                    <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                      <div className="flex h-24">
                        <div className="flex items-center justify-center flex-1">
                          <p className="text-[--md-sys-color-on-surface]">Left content</p>
                        </div>
                        <Divider orientation="vertical" />
                        <div className="flex items-center justify-center flex-1">
                          <p className="text-[--md-sys-color-on-surface]">Right content</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Labeled Divider */}
                  <div className="space-y-4">
                    <div className="mb-2">
                      <h3 className="text-lg font-medium text-[--md-sys-color-on-surface]">Labeled</h3>
                    </div>
                    <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                      <p className="text-[--md-sys-color-on-surface] mb-4">Content above the divider</p>
                      <Divider label="OR" labelPosition="center" />
                      <p className="text-[--md-sys-color-on-surface] mt-4">Content below the divider</p>
                    </div>
                  </div>
                </div>
                {/* Combined Code Snippet for Types */}
                <div className="mt-6">
                  <Accordion title="Show Code" variant="code" defaultExpanded={false} className="mt-4">

                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                    <CodeBlock
                      language="tsx"
                      code={`import { Card, Divider } from '@lm-org/rds';`}
                    />

                    <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                    <CodeBlock
                      language="tsx"
                      code={`<div className="p-6">
  <Card className="p-6">
    <div className='grid grid-cols-1 gap-8 md:grid-cols-3'>
      <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
        <p className="text-[--md-sys-color-on-surface] my-4">Content above the divider</p>
        <Divider />
        <p className="text-[--md-sys-color-on-surface] my-4">Content below the divider</p>
      </div>
      <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
        <div className="flex h-24">
          <div className="flex items-center justify-center flex-1">
            <p className="text-[--md-sys-color-on-surface]">Left content</p>
          </div>
          <Divider orientation="vertical" />
          <div className="flex items-center justify-center flex-1">
            <p className="text-[--md-sys-color-on-surface]">Right content</p>
          </div>
        </div>
      </div>
      <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
        <p className="text-[--md-sys-color-on-surface] mb-4">Content above the divider</p>
        <Divider label="OR" labelPosition="center" />
        <p className="text-[--md-sys-color-on-surface] mt-4">Content below the divider</p>
      </div>
    </div>
  </Card>
</div>`}
                    />
                  </Accordion>
                </div>
              </div>
            </Card>
          </section>

          {/* Usage Examples */}
          <div className="mt-6">
            <SectionHeader 
              title="Usage Examples"
            />
            <Card className="p-0">
              <div className="flex flex-col w-full md:flex-row">
                {/* Left Column: Account Actions */}
                <div className="flex-1 p-6 flex flex-col gap-4 min-w-[220px]">
                  <h4 className="mb-2 text-title-large font-semibold">Account Actions</h4>
                  <Button variant="outlined" className="w-full">Change Email</Button>
                  <Divider className="my-2" />
                  <Button variant="outlined" className="w-full">Change Password</Button>
                  <Divider label="OR" labelPosition="center" className="my-2" />
                  <Button variant="filled" color="error" className="w-full">Delete Account</Button>
                </div>
                {/* Vertical Divider */}
                <div className="items-stretch hidden md:flex">
                  <Divider orientation="vertical" className="mx-0" />
                </div>
                {/* Right Column: Profile Details */}
                <div className="flex-1 p-6 flex flex-col gap-4 min-w-[220px]">
                  <h4 className="mb-2 text-title-large font-semibold">Profile Details</h4>
                  <div className="bg-[--md-sys-color-surface-container] rounded p-4 flex flex-col gap-2">
                    <div className="flex justify-between"><span className="font-medium">Name:</span> <span>John Doe</span></div>
                    <Divider label="Personal Information" labelPosition="start" className="my-2" />
                    <div className="flex justify-between"><span className="font-medium">Email:</span> <span>john@example.com</span></div>
                    <Divider label="Loyalty Details" labelPosition="start" className="my-2" />

                    <div className="flex justify-between"><span className="font-medium">Status:</span> <span>Active</span></div>
                    <div className="flex justify-between"><span className="font-medium">Member Since:</span> <span>2024-01-01</span></div>
                  </div>
                </div>

              </div>
              <Divider className="w-full mb-2" />
              <div className="p-4 pt-0 mt-4">
                <Accordion title="Show Code" variant="code" defaultExpanded={false} className="mt-4">

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add these imports at the top of your <code>App.tsx</code> page:</div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Button, Card, Divider } from '@lm-org/rds';`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">Add this code inside your page, between the <code>&lt;ThemeProvider&gt;</code> tags:</div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="p-6">
  <Card className="p-0">
    <div className="flex flex-col w-full md:flex-row">
      {/* Left Column: Account Actions */}
      <div className="flex-1 p-6 flex flex-col gap-4 min-w-[220px]">
        <h4 className="mb-2 text-title-large font-semibold">Account Actions</h4>
        <Button variant="outlined" className="w-full">Change Email</Button>
        <Divider className="my-2" />
        <Button variant="outlined" className="w-full">Change Password</Button>
        <Divider label="OR" labelPosition="center" className="my-2" />
        <Button variant="filled" color="error" className="w-full">Delete Account</Button>
      </div>
      {/* Vertical Divider */}
      <div className="items-stretch hidden md:flex">
        <Divider orientation="vertical" className="mx-0" />
      </div>
      {/* Right Column: Profile Details */}
      <div className="flex-1 p-6 flex flex-col gap-4 min-w-[220px]">
        <h4 className="mb-2 text-title-large font-semibold">Profile Details</h4>
        <div className="bg-[--md-sys-color-surface-container] rounded p-4 flex flex-col gap-2">
          <div className="flex justify-between"><span className="font-medium">Name:</span> <span>John Doe</span></div>
          <Divider label="Personal Information" labelPosition="start" className="my-2" />
          <div className="flex justify-between"><span className="font-medium">Email:</span> <span>john@example.com</span></div>
          <Divider label="Loyalty Details" labelPosition="start" className="my-2" />

          <div className="flex justify-between"><span className="font-medium">Status:</span> <span>Active</span></div>
          <div className="flex justify-between"><span className="font-medium">Member Since:</span> <span>2024-01-01</span></div>
        </div>
      </div>

    </div>
    <Divider className="w-full mb-2" />
  </Card>
</div>`}
                  />
                </Accordion>
              </div>
            </Card>
          </div>

          {/* Accessibility */}
          <section id="accessibility" className="mt-12 mb-12">
            <SectionHeader 
              title="Accessibility"
              description="Guidelines for implementing dividers with proper accessibility considerations."
            />
            <Card>
              <div className="p-6">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                  <div>
                    <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">Screen Readers</h3>
                    <ul className="space-y-2 text-[--md-sys-color-on-surface-variant]">
                      <li>• Dividers are automatically announced by screen readers</li>
                      <li>• Labeled dividers provide additional context</li>
                      <li>• Use semantic HTML elements for better accessibility</li>
                      <li>• Consider using ARIA roles when necessary</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">Visual Considerations</h3>
                    <ul className="space-y-2 text-[--md-sys-color-on-surface-variant]">
                      <li>• Maintain sufficient color contrast</li>
                      <li>• Use consistent styling throughout</li>
                      <li>• Consider high contrast mode</li>
                      <li>• Ensure dividers are visible but not distracting</li>
                    </ul>
                  </div>
                </div>
              </div>
            </Card>
          </section>

          {/* Best Practices */}
          <section id="best-practices">
            <SectionHeader 
              title="Best Practices"
              description="Guidelines for implementing dividers with proper visual hierarchy and user experience."
            />
            <BestPractices
              doItems={[
                { text: "Use dividers to create clear visual separation" },
                { text: "Keep dividers subtle and lightweight" },
                { text: "Use labeled dividers to create semantic sections" },
                { text: "Maintain consistent divider styles throughout the application" },
                { text: "Consider using vertical dividers for side-by-side content" }
              ]}
              dontItems={[
                { text: "Don't overuse dividers which can create visual noise" },
                { text: "Avoid using dividers when spacing alone would suffice" },
                { text: "Don't use thick or heavy dividers that draw too much attention" },
                { text: "Avoid using dividers for decorative purposes only" },
                { text: "Don't use dividers to separate closely related content" }
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{ title: "Dialog", path: "/docs/components/dialog" }}
            nextPage={{
              title: "Form Controls",
              path: "/docs/components/form-controls/checkboxes"
            }}
          />
        </div>

        <div className="hidden w-64 shrink-0 3xl:block">
          <OnThisPage sections={sections} />
        </div>
      </div>
    </div>
  );
};

export default DividersPage;