import {
  Bell,
  Edit,
  List,
  Lock,
  Mail,
  Settings,
  Trash2,
  User,
} from "lucide-react";
import React, { useState, useEffect } from "react";

import { AccessibilitySection } from "../../components/AccessibilitySection";
import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion } from "../../components/common/Accordion";
import { Card } from "../../components/common/Card/Card";
import {List as CommonList} from "../../index";
import { Checkbox } from "../../components/common/Checkbox";
import { SectionHeader } from "../../components/common/SectionHeader";
import { OnThisPage } from "../../components/OnThisPage";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";

const Lists: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const toggleItem = (id: string) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const sections = [
    { id: "types", title: "Types" },
    { id: "states", title: "States" },
    { id: "interactions", title: "Interactions" },
    { id: "best-practices", title: "Best Practices" },
    { id: "accessibility", title: "Accessibility" },
  ];

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <PageHeader
        title="Lists"
        description="Lists are continuous, vertical indexes of text or images. They help organize and present content in a way that makes it easy to identify a specific item in a collection and act on it."
        icon={<List />}
      />

      <div className="flex flex-col 3xl:flex-row gap-8">
        <div className="flex-1 min-w-0 pt-6">
          <SectionHeader title="Variants" variant="h2" />
          {/* Types */}
          <section id="types" className="mb-12">
            <Card className="mb-12">
              <div className="p-6">
                <SectionHeader
                  title="Types"
                  description="Different list variants for various use cases in content organization and navigation."
                />
                <div className="flex flex-col md:flex-row gap-8">
                  {/* Single-line List */}
                  <div className="flex-1">
                    <div className="mb-2">
                      <span className="text-small font-medium text-gray-500">
                        Single-line List
                      </span>
                    </div>
                    <div className="max-w-[380px]">
                      <CommonList
                        items={[
                          { primary: "List item 1" },
                          { primary: "List item 2" },
                          { primary: "List item 3" },
                        ]}
                        className="rounded border border-[--md-sys-color-outline-variant] overflow-hidden"
                        variant="single-line"
                      />
                    </div>
                  </div>

                  {/* Two-line List */}
                  <div className="flex-1">
                    <div className="mb-2">
                      <span className="text-small font-medium text-gray-500">
                        Two-line List
                      </span>
                    </div>
                    <div className="max-w-[380px]">
                      <CommonList
                        items={[
                          {
                            primary: "John Smith",
                            secondary: "Software Engineer",
                            avatar: (
                              <div className="w-10 h-10 rounded-full bg-[--md-sys-color-primary-container] flex items-center justify-center">
                                <User className="w-5 h-5 text-[--md-sys-color-on-primary-container]" />
                              </div>
                            ),
                          },
                          {
                            primary: "Sarah Johnson",
                            secondary: "Product Designer",
                            avatar: (
                              <div className="w-10 h-10 rounded-full bg-[--md-sys-color-primary-container] flex items-center justify-center">
                                <User className="w-5 h-5 text-[--md-sys-color-on-primary-container]" />
                              </div>
                            ),
                          },
                        ]}
                        className="rounded border border-[--md-sys-color-outline-variant] overflow-hidden"
                        variant="two-line"
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-6">
                  <Accordion
                    title="Show Code"
                    variant="code"
                    defaultExpanded={false}
                  >
                    <div className="space-y-4">
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add these imports at the top of your{" "}
                          <code>App.tsx</code> page:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`import { User } from 'lucide-react';
import { List } from '@lm-org/rds';`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code inside your page, between the{" "}
                          <code>&lt;ThemeProvider&gt;</code> tags:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`{/* Types Section */}
<div className="flex flex-col md:flex-row gap-8 p-6">
  {/* Single-line list */}
  <div className="flex-1">
    <div className="flex items-center gap-2 mb-2">
      <span className="text-small font-medium text-gray-500">Single-line List</span>
    </div>
    <div className="max-w-[380px]">
      <List
        items={[
          { primary: "List item 1" },
          { primary: "List item 2" },
          { primary: "List item 3" }
        ]}
        className="rounded border border-[--md-sys-color-outline-variant] overflow-hidden"
        variant="single-line"
      />
    </div>
  </div>

  {/* Two-line list */}
  <div className="flex-1">
    <div className="flex items-center gap-2 mb-2">
      <span className="text-small font-medium text-gray-500">Two-line List</span>
    </div>
    <div className="max-w-[380px]">
      <List
        items={[
          {
            primary: "John Smith",
            secondary: "Software Engineer",
            avatar: (
              <div className="w-10 h-10 rounded-full bg-[--md-sys-color-primary-container] flex items-center justify-center">
                <User className="w-5 h-5 text-[--md-sys-color-on-primary-container]" />
              </div>
            )
          },
          {
            primary: "Sarah Johnson",
            secondary: "Product Designer",
            avatar: (
              <div className="w-10 h-10 rounded-full bg-[--md-sys-color-primary-container] flex items-center justify-center">
                <User className="w-5 h-5 text-[--md-sys-color-on-primary-container]" />
              </div>
            )
          }
        ]}
        className="rounded border border-[--md-sys-color-outline-variant] overflow-hidden"
        variant="two-line"
      />
    </div>
  </div>
</div>`}
                        />
                      </div>
                    </div>
                  </Accordion>
                </div>
              </div>
            </Card>

            <Card className="mb-12">
              <div className="p-6">
                <SectionHeader
                  title="Specialized Lists"
                  description="Advanced list variants with icons, actions, and enhanced functionality."
                />
                <div className="flex flex-col md:flex-row gap-8">
                  {/* List with Icons */}
                  <div className="flex-1">
                    <div className="mb-2">
                      <span className="text-small font-medium text-gray-500">
                        List with Icons
                      </span>
                    </div>
                    <div className="max-w-[380px]">
                      <CommonList
                        items={[
                          { primary: "Settings", icon: Settings },
                          { primary: "Notifications", icon: Bell },
                          { primary: "Privacy", icon: Lock },
                        ]}
                        className="rounded border border-[--md-sys-color-outline-variant] overflow-hidden"
                        variant="with-icons"
                      />
                    </div>
                  </div>

                  {/* List with Actions */}
                  <div className="flex-1">
                    <div className="mb-2">
                      <span className="text-small font-medium text-gray-500">
                        List with Actions
                      </span>
                    </div>
                    <div className="max-w-[380px]">
                      <CommonList
                        items={[
                          {
                            primary: "Email settings",
                            icon: Mail,
                            action: (
                              <div className="flex items-center gap-2">
                                <button className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high]">
                                  <Edit className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                                </button>
                                <button className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high]">
                                  <Trash2 className="w-4 h-4 text-[--md-sys-color-error]" />
                                </button>
                              </div>
                            ),
                          },
                          {
                            primary: "Notification preferences",
                            icon: Bell,
                            action: (
                              <div className="flex items-center gap-2">
                                <button className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high]">
                                  <Edit className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                                </button>
                                <button className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high]">
                                  <Trash2 className="w-4 h-4 text-[--md-sys-color-error]" />
                                </button>
                              </div>
                            ),
                          },
                        ]}
                        className="rounded border border-[--md-sys-color-outline-variant] overflow-hidden"
                        variant="with-actions"
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-6">
                  <Accordion
                    title="Show Code"
                    variant="code"
                    defaultExpanded={false}
                  >
                    <div className="space-y-4">
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add these imports at the top of your{" "}
                          <code>App.tsx</code> page:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`import { Settings, Bell, Lock, Mail, Edit, Trash2 } from 'lucide-react';
import { List } from '@lm-org/rds';`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code inside your page, between the{" "}
                          <code>&lt;ThemeProvider&gt;</code> tags:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`{/* Specialized Lists Section */}
<div className="flex flex-col md:flex-row gap-8 p-6">
  {/* List with Icons */}
  <div className="flex-1">
    <div className="flex items-center gap-2 mb-2">
      <span className="text-small font-medium text-gray-500">List with Icons</span>
    </div>
    <div className="max-w-[380px]">
      <List
        items={[
          { primary: "Settings", icon: Settings },
          { primary: "Notifications", icon: Bell },
          { primary: "Privacy", icon: Lock }
        ]}
        className="rounded border border-[--md-sys-color-outline-variant] overflow-hidden"
        variant="with-icons"
      />
    </div>
  </div>

  {/* List with Actions */}
  <div className="flex-1">
    <div className="flex items-center gap-2 mb-2">
      <span className="text-small font-medium text-gray-500">List with Actions</span>
    </div>
    <div className="max-w-[380px]">
      <List
        items={[
          {
            primary: "Email settings",
            icon: Mail,
            action: (
              <div className="flex items-center gap-2">
                <button className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high]">
                  <Edit className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                </button>
                <button className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high]">
                  <Trash2 className="w-4 h-4 text-[--md-sys-color-error]" />
                </button>
              </div>
            )
          },
          {
            primary: "Notification preferences",
            icon: Bell,
            action: (
              <div className="flex items-center gap-2">
                <button className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high]">
                  <Edit className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                </button>
                <button className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high]">
                  <Trash2 className="w-4 h-4 text-[--md-sys-color-error]" />
                </button>
              </div>
            )
          }
        ]}
        className="rounded border border-[--md-sys-color-outline-variant] overflow-hidden"
        variant="with-actions"
      />
    </div>
  </div>
</div>`}
                        />
                      </div>
                    </div>
                  </Accordion>
                </div>
              </div>
            </Card>
          </section>

          {/* States */}
          <section id="states" className="mb-12">
            <Card className="mb-12">
              <div className="p-6">
                <SectionHeader
                  title="States"
                  description="Different interactive states for lists including selection and user interactions."
                />
                <div className="flex flex-col md:flex-row gap-8">
                  {/* Selectable List */}
                  <div className="flex-1">
                    <div className="mb-2">
                      <span className="text-small font-medium text-gray-500">
                        Selectable List
                      </span>
                    </div>
                    <div className="max-w-[280px]">
                      {selectedItems.length > 0 && (
                        <div className="mb-2 text-body-small text-[--md-sys-color-on-surface-variant]">
                          Selected: {selectedItems.length} item
                          {selectedItems.length !== 1 ? "s" : ""}
                        </div>
                      )}
                      <CommonList
                        items={["item1", "item2", "item3"].map((id) => ({
                          id,
                          primary: `List item ${id.slice(-1)}`,
                          selectable: selectedItems.includes(id),
                          action: (
                            <Checkbox
                              checked={selectedItems.includes(id)}
                              onChange={(e) => {
                                toggleItem(id);
                              }} id={id} label={""} />
                          ),
                          onClick: () => toggleItem(id),
                          className: selectedItems.includes(id)
                            ? "bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] hover:!bg-[--md-sys-color-primary-container]"
                            : "",
                        }))}
                        className="rounded border border-[--md-sys-color-outline-variant] overflow-hidden"
                        variant="with-actions"
                        selectable={true}
                        role="listbox"
                        aria-label="Selectable list items"
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-6">
                  <Accordion
                    title="Show Code"
                    variant="code"
                    defaultExpanded={false}
                  >
                    <div className="space-y-4">
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add these imports at the top of your{" "}
                          <code>App.tsx</code> page:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`import { useState } from 'react';
import { Check, Settings, ChevronRight } from 'lucide-react';
import { List, Checkbox } from '@lm-org/rds';`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this state and handler inside your component:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`{/* State and Handlers */}
const [selectedItems, setSelectedItems] = useState<string[]>([]);

const toggleItem = (id: string) => {
  setSelectedItems(prev => 
    prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
  );
};`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code inside your page, between the{" "}
                          <code>&lt;ThemeProvider&gt;</code> tags:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`{/* States Section */}
<div className="flex flex-col md:flex-row gap-8 p-6">
  {/* Selectable List */}
  <div className="flex-1">
    <div className="flex items-center gap-2 mb-2">
      <span className="text-small font-medium text-gray-500">Selectable List</span>
    </div>
    <div className="max-w-[280px]">
      {selectedItems.length > 0 && (
        <div className="mb-2 text-body-small text-[--md-sys-color-on-surface-variant]">
          Selected: {selectedItems.length} item{selectedItems.length !== 1 ? 's' : ''}
        </div>
      )}
      <List
        items={['item1', 'item2', 'item3'].map((id) => ({
          id,
          primary: \`List item \${id.slice(-1)}\`,
          selectable: selectedItems.includes(id),
          action: (
            <Checkbox
              checked={selectedItems.includes(id)}
              onChange={(e) => {
                toggleItem(id);
              }} id={id} label={""} />
          ),
          onClick: () => toggleItem(id),
          className: selectedItems.includes(id) ? 'bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] hover:!bg-[--md-sys-color-primary-container]' : ''
        }))}
        className="rounded border border-[--md-sys-color-outline-variant] overflow-hidden"
        variant="with-actions"
        role="listbox"
        aria-label="Selectable list items"
      />
    </div>
  </div>
</div>`}
                        />
                      </div>
                    </div>
                  </Accordion>
                </div>
              </div>
            </Card>
          </section>

          {/* Interactions */}
          <section id="interactions" className="mb-12">
            <Card className="mb-12">
              <div className="p-6">
                <SectionHeader
                  title="Interactions"
                  description="Advanced interactive features and user engagement patterns for lists."
                />
                <div className="w-full">
                  <div className="mb-2">
                    <span className="text-small font-medium text-gray-500">
                      Interactive List
                    </span>
                  </div>
                  <div className="w-full max-w-none">
                    <CommonList
                      items={[
                        {
                          primary: "Sarah Johnson",
                          secondary:
                            "Loyalty Program Manager • Customer Engagement",
                          avatar: (
                            <div className="w-12 h-12 rounded-full bg-[--md-sys-color-primary] flex items-center justify-center text-[--md-sys-color-on-primary] font-semibold text-lg">
                              SJ
                            </div>
                          ),
                          action: (
                            <div className="flex items-center gap-1">
                              <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-800 text-label-small font-medium">
                                <div className="w-2 h-2 rounded-full bg-green-500" />
                                Active
                              </div>
                              <button
                                className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high] transition-colors"
                                title="Edit loyalty program"
                              >
                                <Edit className="w-4 h-4 text-[--md-sys-color-primary]" />
                              </button>
                              <button
                                className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high] transition-colors"
                                title="Delete loyalty program"
                              >
                                <Trash2 className="w-4 h-4 text-[--md-sys-color-error]" />
                              </button>
                            </div>
                          ),
                        },
                        {
                          primary: "Michael Chen",
                          secondary:
                            "Rewards System Specialist • Points & Benefits",
                          avatar: (
                            <div className="w-12 h-12 rounded-full bg-[--md-sys-color-secondary] flex items-center justify-center text-[--md-sys-color-on-secondary] font-semibold text-lg">
                              MC
                            </div>
                          ),
                          action: (
                            <div className="flex items-center gap-1">
                              <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-blue-100 text-blue-800 text-label-small font-medium">
                                <div className="w-2 h-2 rounded-full bg-blue-500" />
                                Invited
                              </div>
                              <button
                                className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high] transition-colors"
                                title="Edit rewards system"
                              >
                                <Edit className="w-4 h-4 text-[--md-sys-color-primary]" />
                              </button>
                              <button
                                className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high] transition-colors"
                                title="Delete rewards system"
                              >
                                <Trash2 className="w-4 h-4 text-[--md-sys-color-error]" />
                              </button>
                            </div>
                          ),
                        },
                        {
                          primary: "Lisa Rodriguez",
                          secondary:
                            "Member Experience Lead • Customer Success",
                          avatar: (
                            <div className="w-12 h-12 rounded-full bg-[--md-sys-color-primary-container] flex items-center justify-center text-[--md-sys-color-on-primary-container] font-semibold text-lg">
                              LR
                            </div>
                          ),
                          action: (
                            <div className="flex items-center gap-1">
                              <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-yellow-100 text-yellow-800 text-label-small font-medium">
                                <div className="w-2 h-2 rounded-full bg-yellow-500" />
                                Pending
                              </div>
                              <button
                                className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high] transition-colors"
                                title="Edit member experience"
                              >
                                <Edit className="w-4 h-4 text-[--md-sys-color-primary]" />
                              </button>
                              <button
                                className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high] transition-colors"
                                title="Delete member experience"
                              >
                                <Trash2 className="w-4 h-4 text-[--md-sys-color-error]" />
                              </button>
                            </div>
                          ),
                        },
                        {
                          primary: "David Thompson",
                          secondary:
                            "Analytics & Insights Manager • Data Strategy",
                          avatar: (
                            <div className="w-12 h-12 rounded-full bg-[--md-sys-color-error] flex items-center justify-center text-[--md-sys-color-on-error] font-semibold text-lg">
                              DT
                            </div>
                          ),
                          action: (
                            <div className="flex items-center gap-1">
                              <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-gray-100 text-gray-800 text-label-small font-medium">
                                <div className="w-2 h-2 rounded-full bg-gray-500" />
                                Disabled
                              </div>
                              <button
                                className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high] transition-colors"
                                title="Edit analytics"
                              >
                                <Edit className="w-4 h-4 text-[--md-sys-color-primary]" />
                              </button>
                              <button
                                className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high] transition-colors"
                                title="Delete analytics"
                              >
                                <Trash2 className="w-4 h-4 text-[--md-sys-color-error]" />
                              </button>
                            </div>
                          ),
                        },
                      ]}
                      className="rounded border border-[--md-sys-color-outline-variant] overflow-hidden"
                      variant="with-actions"
                    />
                  </div>
                </div>
                <div className="mt-6">
                  <Accordion
                    title="Show Code"
                    variant="code"
                    defaultExpanded={false}
                  >
                    <div className="space-y-4">
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add these imports at the top of your{" "}
                          <code>App.tsx</code> page:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`import { User, Edit, Trash2 } from 'lucide-react';
import { List } from '@lm-org/rds';`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code inside your page, between the{" "}
                          <code>&lt;ThemeProvider&gt;</code> tags:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`{/* Interactions Section */}
<div className="w-full p-6">
  <div className="flex items-center gap-2 mb-2">
    <span className="text-small font-medium text-gray-500">Interactive List</span>
  </div>
  <div className="w-full max-w-none">
    <List
      items={[
        {
          primary: "Sarah Johnson",
          secondary: "Loyalty Program Manager • Customer Engagement",
          avatar: (
            <div className="w-12 h-12 rounded-full bg-[--md-sys-color-primary] flex items-center justify-center text-[--md-sys-color-on-primary] font-semibold text-lg">
              SJ
            </div>
          ),
          action: (
            <div className="flex items-center gap-1">
              <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-800 text-label-small font-medium">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                Active
              </div>
              <button className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high] transition-colors" title="Edit loyalty program">
                <Edit className="w-4 h-4 text-[--md-sys-color-primary]" />
              </button>
              <button className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high] transition-colors" title="Delete loyalty program">
                <Trash2 className="w-4 h-4 text-[--md-sys-color-error]" />
              </button>
            </div>
          )
        },
        {
          primary: "Michael Chen",
          secondary: "Rewards System Specialist • Points & Benefits",
          avatar: (
            <div className="w-12 h-12 rounded-full bg-[--md-sys-color-secondary] flex items-center justify-center text-[--md-sys-color-on-secondary] font-semibold text-lg">
              MC
            </div>
          ),
          action: (
            <div className="flex items-center gap-1">
              <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-blue-100 text-blue-800 text-label-small font-medium">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                Invited
              </div>
              <button className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high] transition-colors" title="Edit rewards system">
                <Edit className="w-4 h-4 text-[--md-sys-color-primary]" />
              </button>
              <button className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high] transition-colors" title="Delete rewards system">
                <Trash2 className="w-4 h-4 text-[--md-sys-color-error]" />
              </button>
            </div>
          )
        },
        {
          primary: "Lisa Rodriguez",
          secondary: "Member Experience Lead • Customer Success",
          avatar: (
            <div className="w-12 h-12 rounded-full bg-[--md-sys-color-primary-container] flex items-center justify-center text-[--md-sys-color-on-primary-container] font-semibold text-lg">
              LR
            </div>
          ),
          action: (
            <div className="flex items-center gap-1">
              <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-yellow-100 text-yellow-800 text-label-small font-medium">
                <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                Pending
              </div>
              <button className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high] transition-colors" title="Edit member experience">
                <Edit className="w-4 h-4 text-[--md-sys-color-primary]" />
              </button>
              <button className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high] transition-colors" title="Delete member experience">
                <Trash2 className="w-4 h-4 text-[--md-sys-color-error]" />
              </button>
            </div>
          )
        },
        {
          primary: "David Thompson",
          secondary: "Analytics & Insights Manager • Data Strategy",
          avatar: (
            <div className="w-12 h-12 rounded-full bg-[--md-sys-color-error] flex items-center justify-center text-[--md-sys-color-on-error] font-semibold text-lg">
              DT
            </div>
          ),
          action: (
            <div className="flex items-center gap-1">
              <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-gray-100 text-gray-800 text-label-small font-medium">
                <div className="w-2 h-2 rounded-full bg-gray-500"></div>
                Disabled
              </div>
              <button className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high] transition-colors" title="Edit analytics">
                <Edit className="w-4 h-4 text-[--md-sys-color-primary]" />
              </button>
              <button className="p-2 rounded-full hover:bg-[--md-sys-color-surface-container-high] transition-colors" title="Delete analytics">
                <Trash2 className="w-4 h-4 text-[--md-sys-color-error]" />
              </button>
            </div>
          )
        }
      ]}
      className="rounded border border-[--md-sys-color-outline-variant] overflow-hidden"
      variant="with-actions"
    />
  </div>
</div>`}
                        />
                      </div>
                    </div>
                  </Accordion>
                </div>
              </div>
            </Card>
          </section>

          {/* Best Practices */}
          <section id="best-practices">
            <SectionHeader
              title="Best Practices"
              description="Guidelines for implementing lists with proper accessibility and user experience."
            />
            <BestPractices
              doItems={[
                {
                  text: "Use consistent spacing and alignment throughout the list",
                },
                {
                  text: "Include clear visual hierarchy with proper typography",
                },
                { text: "Provide sufficient touch targets (minimum 48px)" },
                { text: "Use dividers for visual separation between items" },
                { text: "Include visual feedback on hover and active states" },
              ]}
              dontItems={[
                { text: "Overcrowd list items with too much information" },
                { text: "Use inconsistent spacing between elements" },
                {
                  text: "Create small touch targets that are hard to interact with",
                },
                { text: "Mix different list styles within the same list" },
                {
                  text: "Forget to include hover and active states for interactive lists",
                },
              ]}
            />
          </section>

          {/* Accessibility */}
          <section id="accessibility" className="mb-12 mt-12">
            <AccessibilitySection
              componentName="List"
              keyboardShortcuts={[
                { key: "Tab", description: "Navigate between list items" },
                {
                  key: "Enter/Space",
                  description: "Activate list item or expand/collapse",
                },
                {
                  key: "Arrow keys",
                  description: "Navigate through list items",
                },
              ]}
              ariaLabels={[
                "Use proper list semantics (ul, ol, li)",
                "Include aria-label for list containers",
                "Use aria-expanded for expandable lists",
              ]}
              screenReaderFeatures={[
                "List structure is announced to screen readers",
                "Interactive elements have proper labels",
                "State changes are announced (selected, expanded)",
              ]}
              additionalNotes={[
                "Ensure sufficient color contrast for all text elements",
                "Provide alternative text for icons and images",
                "Support keyboard navigation for all interactive elements",
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Form Controls",
              path: "/docs/components/form-controls",
            }}
            nextPage={{
              title: "Menus",
              path: "/docs/components/menus",
            }}
          />
        </div>

        {/* Right Sidebar - On This Page */}
        <div className="hidden 3xl:block w-64">
          <OnThisPage sections={sections} />
        </div>
      </div>
    </div>
  );
};

export default Lists;
