import { InputAdornment } from "@mui/material";
import { FormInput, Lock, Mail, Search, X } from "lucide-react";
import React, { useState, useEffect } from "react";

import { AccessibilitySection } from "../../../components/AccessibilitySection";
import { BestPractices } from "../../../components/BestPractices";
import { CodeBlock } from "../../../components/CodeBlock";
import { FormLabel, SectionHeader, Accordion, Card, TextField} from "../../../index";
import { OnThisPage } from "../../../components/OnThisPage";
import { PageHeader } from "../../../components/PageHeader";
import { ComponentPageSkeleton } from "../../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../../components/PageNavigation";

const TextInputs: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  // Text input states
  const [textInputs, setTextInputs] = useState({
    basic: "",
    email: "",
    password: "",
    error: "",
    disabled: "",
    prefix: "",
    helper: "",
    search: "",
    multiline: "",
  });

  const sections = [
    { id: "types", title: "Types" },
    { id: "states", title: "States" },
    { id: "multiline", title: "Multiline Input" },
    { id: "best-practices", title: "Best Practices" },
    { id: "accessibility", title: "Accessibility" },
  ];

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto max-w-7xl">
      <PageHeader
        title="Text Inputs"
        description="Text inputs allow users to enter and edit text. They can be single-line or multi-line and support various states and decorations."
        icon={<FormInput />}
      />

      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0 pt-6">
          <SectionHeader title="Variants" variant="h2" />
          {/* Types */}
          <section id="types" className="mb-8">
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader
                  title="Types"
                  description="Different text input variants for various use cases and data entry requirements."
                />
                <div className="flex flex-col gap-8 md:flex-row">
                  {/* Basic Input */}
                  <div className="flex-1">
                    <FormLabel
                      className="rcx-form-label"
                      helpText="Use for simple text entry where no special formatting or validation is required. Ideal for names, titles, and general text content."
                    >
                      Basic Input
                    </FormLabel>
                    <div className="max-w-[280px]">
                      <TextField
                        id="basic-input"
                        label=""
                        value={textInputs.basic}
                        onChange={(e) =>
                          setTextInputs((prev) => ({
                            ...prev,
                            basic: e.target.value,
                          }))
                        }
                        placeholder="Enter text"
                      />
                    </div>
                  </div>

                  {/* Email Input */}
                  <div className="flex-1">
                    <FormLabel
                      className="rcx-form-label"
                      helpText="Use for email addresses with built-in validation. Provides better mobile experience with email-specific keyboard and validation."
                    >
                      Email Input
                    </FormLabel>
                    <div className="max-w-[280px]">
                      <TextField
                        id="email-input"
                        label=""
                        type="email"
                        value={textInputs.email}
                        onChange={(e) =>
                          setTextInputs((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                        placeholder="Enter email"
                        prefix={<Mail className="w-4 h-4" />}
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
                          code={`import { TextField } from '@lm-org/rds';
import { Mail } from 'lucide-react';
import { useState } from 'react';`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add the following code above the &apos;return&apos;
                          statement in your <code>App.tsx</code> page:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`const [inputs, setInputs] = useState({
  basic: '',
  email: '',
});`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code inside your page, between the{" "}
                          <code>&lt;ThemeProvider&gt;</code> tags:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`<div className="flex flex-col gap-8 md:flex-row p-6">
  {/* Basic Input */}
  <div className="flex-1 max-w-[280px]">
    <TextField
      id="basic-input"
      label="Basic Input"
      value={inputs.basic}
      onChange={e => setInputs(prev => ({ ...prev, basic: e.target.value }))}
      placeholder="Enter text"
    />
  </div>
  {/* Email Input */}
  <div className="flex-1 max-w-[280px]">
    <TextField
      id="email-input"
      label="Email Input"
      type="email"
      value={inputs.email}
      onChange={e => setInputs(prev => ({ ...prev, email: e.target.value }))}
      placeholder="Enter email"
      prefix={<Mail className="w-4 h-4" />}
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

            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader title="Specialized Inputs" />
                <div className="flex flex-col gap-8 md:flex-row">
                  {/* Password Input */}
                  <div className="flex-1">
                    <FormLabel
                      className="rcx-form-label"
                      helpText="Use for sensitive information with built-in masking and show/hide functionality. Provides security while maintaining usability."
                    >
                      Password Input
                    </FormLabel>
                    <div className="max-w-[280px]">
                      <TextField
                        id="password-input"
                        label=""
                        type="password"
                        value={textInputs.password}
                        onChange={(e) =>
                          setTextInputs((prev) => ({
                            ...prev,
                            password: e.target.value,
                          }))
                        }
                        placeholder="Enter password"
                        prefix={<Lock className="w-4 h-4" />}
                      />
                    </div>
                  </div>

                  {/* Search Input */}
                  <div className="flex-1">
                    <FormLabel
                      className="rcx-form-label"
                      helpText="Use for search functionality with search icon and optimized for query input. Often includes clear button and search suggestions."
                    >
                      Search Input
                    </FormLabel>
                    <div className="max-w-[280px]">
                      <TextField
                        id="search-input"
                        label="Search Input"
                        value={textInputs.search}
                        onChange={(e) =>
                          setTextInputs((prev) => ({
                            ...prev,
                            search: e.target.value,
                          }))
                        }
                        placeholder="Search..."
                        prefix={<Search className="w-4 h-4 text-gray-400" />}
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
                          code={`import { TextField } from '@lm-org/rds';
import { Lock, Search, X } from 'lucide-react';
import { useState } from 'react';`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add the following code above the &apos;return&apos;
                          statement in your <code>App.tsx</code> page:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`const [inputs, setInputs] = useState({
  password: '',
  search: '',
});`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code inside your page, between the{" "}
                          <code>&lt;ThemeProvider&gt;</code> tags:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`<div className="flex flex-col gap-8 md:flex-row p-6">
  {/* Password Input */}
  <div className="flex-1 max-w-[280px]">
    <TextField
      id="password-input"
      label="Password Input"
      type="password"
      value={inputs.password}
      onChange={e => setInputs(prev => ({ ...prev, password: e.target.value }))}
      placeholder="Enter password"
      prefix={<Lock className="w-4 h-4" />}
    />
  </div>
  {/* Search Input */}
  <div className="flex-1 max-w-[280px]">
    <TextField
      id="search-input"
      label="Search Input"
      value={inputs.search}
      onChange={e => setInputs(prev => ({ ...prev, search: e.target.value }))}
      placeholder="Search..."
      prefix={<Search className="w-4 h-4 text-gray-400" />}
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

          {/* States */}
          <section id="states" className="mb-8">
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader
                  title="States"
                  description="Different input states for validation, feedback, and user interaction."
                />
                <div className="flex flex-col gap-8 md:flex-row">
                  {/* Error State */}
                  <div className="flex-1">
                    <FormLabel
                      className="rcx-form-label"
                      helpText="Use when input validation fails or required fields are empty. Provides clear feedback to help users correct their input."
                    >
                      Error State
                    </FormLabel>
                    <div className="max-w-[280px]">
                      <TextField
                        id="error-input"
                        label=""
                        value={textInputs.error}
                        onChange={(e) =>
                          setTextInputs((prev) => ({
                            ...prev,
                            error: e.target.value,
                          }))
                        }
                        placeholder="Enter text"
                        error={!textInputs.error}
                        errorMessage="This field is required"
                      />
                    </div>
                  </div>

                  {/* Disabled State */}
                  <div className="flex-1">
                    <FormLabel
                      className="rcx-form-label"
                      helpText="Use when the input is not available for interaction. Clearly indicates the field cannot be modified and why."
                    >
                      Disabled State
                    </FormLabel>
                    <div className="max-w-[280px]">
                      <TextField
                        id="disabled-input"
                        label=""
                        value={textInputs.disabled}
                        onChange={(e) =>
                          setTextInputs((prev) => ({
                            ...prev,
                            disabled: e.target.value,
                          }))
                        }
                        placeholder="Disabled input"
                        disabled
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
                          code={`import { TextField } from '@lm-org/rds';
import { useState } from 'react';`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add the following code above the &apos;return&apos;
                          statement in your <code>App.tsx</code> page:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`const [inputs, setInputs] = useState({
  error: '',
  disabled: '',
});`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code inside your page, between the{" "}
                          <code>&lt;ThemeProvider&gt;</code> tags:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`<div className="flex flex-col gap-8 md:flex-row p-6">
  {/* Error State */}
  <div className="flex-1 max-w-[280px]">
    <TextField
      id="error-input"
      label="Error Input"
      value={inputs.error}
      onChange={e => setInputs(prev => ({ ...prev, error: e.target.value }))}
      placeholder="Enter text"
      error={!inputs.error}
      errorMessage="This field is required"
    />
  </div>
  {/* Disabled State */}
  <div className="flex-1 max-w-[280px]">
    <TextField
      id="disabled-input"
      label="Disabled Input"
      value={inputs.disabled}
      onChange={e => setInputs(prev => ({ ...prev, disabled: e.target.value }))}
      placeholder="Disabled input"
      disabled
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

          {/* Text Area */}
          <section id="multiline" className="mb-8">
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader title="Text Area" />
                <div className="w-full">
                  <FormLabel
                    className="rcx-form-label"
                    helpText="Use a text area for longer, multi-line text input such as comments, descriptions, or messages. It can be resized vertically."
                  >
                    Text Area
                  </FormLabel>
                  <div className="w-full max-w-none">
                    <textarea
                      id="textarea-input"
                      value={textInputs.multiline}
                      onChange={(e) =>
                        setTextInputs((prev) => ({
                          ...prev,
                          multiline: e.target.value,
                        }))
                      }
                      placeholder="Enter your text..."
                      rows={4}
                      className="w-full rounded border border-[--md-sys-color-outline-variant] px-3 py-2 text-body-small text-[--md-sys-color-on-surface] focus:outline-none focus:ring-2 focus:ring-[--md-sys-color-primary] resize-y bg-[--md-sys-color-surface-low]"
                      style={{ minHeight: 80, fontSize: "14px" }}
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
                          code={`import { useState } from 'react';`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add the following code above the &apos;return&apos;
                          statement in your <code>App.tsx</code> page:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`const [value, setValue] = useState('');`}
                        />
                      </div>
                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this code inside your page, between the{" "}
                          <code>&lt;ThemeProvider&gt;</code> tags:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`<div className="flex flex-col gap-8 md:flex-row p-6">
  <textarea
    id="textarea-input"
    value={value}
    onChange={e => setValue(e.target.value)}
    placeholder="Enter your text..."
    rows={4}
    className="w-full rounded border border-[--md-sys-color-outline-variant] px-3 py-2 text-body-small text-[--md-sys-color-on-surface] focus:outline-none focus:ring-2 focus:ring-[--md-sys-color-primary] resize-y bg-[--md-sys-color-surface-low]"
    style={{ minHeight: 80, fontSize: '14px' }}
  />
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
              description="Guidelines for implementing text inputs with proper accessibility and user experience."
            />
            <BestPractices
              variant="simple"
              doItems={[
                {
                  text: "Use clear, concise labels that describe the requested input",
                },
                {
                  text: "Include placeholder text to provide examples or hints",
                },
                {
                  text: "Use appropriate input types (email, password, number, etc.)",
                },
                {
                  text: "Provide helpful error messages when validation fails",
                },
                { text: "Include helper text for complex inputs" },
              ]}
              dontItems={[
                { text: "Use vague or technical labels" },
                { text: "Place labels far from their inputs" },
                { text: "Use placeholder text as a replacement for labels" },
                {
                  text: "Implement complex validation without clear error messages",
                },
                { text: "Overuse required fields" },
              ]}
            />
          </section>

          {/* Accessibility */}
          <section id="accessibility" className="mt-12 mb-12">
            <AccessibilitySection
              componentName="Text Input"
              keyboardShortcuts={[
                {
                  key: "Enter",
                  description: "Submit form (single-line inputs)",
                },
                { key: "Ctrl/Cmd + A", description: "Select all text" },
              ]}
              ariaLabels={[
                "Use proper labels associated with inputs",
                "Use aria-invalid for error states",
              ]}
              screenReaderFeatures={[
                "Label text is read when input receives focus",
                "Error messages are announced immediately",
              ]}
              additionalNotes={[
                "Use appropriate input types for better mobile experience",
                "Provide clear validation feedback in real-time",
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Switches",
              path: "/docs/components/form-controls/switches",
            }}
            nextPage={{ title: "Menus", path: "/docs/components/menus" }}
          />
        </div>

        {/* Right Sidebar - On This Page */}
        <div className="hidden w-64 3xl:block">
          <OnThisPage sections={sections} />
        </div>
      </div>
    </div>
  );
};

export default TextInputs;
