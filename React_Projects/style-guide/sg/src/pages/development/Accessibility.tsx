import { UserCheck } from "lucide-react";
import React from "react";

import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Card, SectionHeader } from "../../index";
import { PageHeader } from "../../components/PageHeader";
import { PageNavigation } from "../../components/PageNavigation";

const AccessibilityGuidelines: React.FC = () => {
  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
            title="Accessibility" 
            description="Accessibility guidelines ensure that our applications are usable by everyone, including people with disabilities. These guidelines help create inclusive and user-friendly experiences."
            icon={<UserCheck />}
          />
      


      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0">
          {/* Overview */}
          <section id="overview" className="mb-12">
            <SectionHeader title="Overview" />
            <Card className="p-6">
              <div className="prose prose-invert max-w-none">
                <p className="text-md text-[--md-sys-color-on-surface]">
                  Accessibility is a fundamental aspect of our design system. We
                  follow WCAG 2.1 Level AA standards to ensure our applications
                  are accessible to all users, including those with
                  disabilities.
                </p>
                <p className="text-body-small font-bold text-[--md-sys-color-on-surface] mt-4">
                  Our accessibility guidelines cover:
                </p>
                <ul className="list-disc pl-6 mt-2 text-[--md-sys-color-on-surface]">
                  <li>Keyboard navigation and focus management</li>
                  <li>Screen reader compatibility</li>
                  <li>Color contrast and visual hierarchy</li>
                  <li>Semantic HTML structure</li>
                  <li>ARIA attributes and roles</li>
                </ul>
              </div>
            </Card>
          </section>

          {/* Key Principles */}
          <section id="key-principles" className="mb-12">
            <SectionHeader title="Key Principles" />
            <Card className="p-6">
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Keyboard Navigation
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <kbd className="px-2 py-1 bg-[--md-sys-color-surface-container-high] rounded text-sm">
                          Tab
                        </kbd>
                        <span className="text-[--md-sys-color-on-surface]">
                          Navigate between interactive elements
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <kbd className="px-2 py-1 bg-[--md-sys-color-surface-container-high] rounded text-sm">
                          Enter
                        </kbd>
                        <span className="text-[--md-sys-color-on-surface]">
                          Activate buttons and links
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <kbd className="px-2 py-1 bg-[--md-sys-color-surface-container-high] rounded text-sm">
                          Space
                        </kbd>
                        <span className="text-[--md-sys-color-on-surface]">
                          Toggle checkboxes and switches
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Focus Management
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                      <strong>Note:</strong> This code snippet is an
                      implementation example and does not work if copy-pasted
                      directly. You&apos;ll need to adapt imports, dependencies, and
                      integrate with your existing project structure.
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`{/* Focus styles */}
const focusStyles = "focus:outline-none focus:ring-2 focus:ring-[--md-sys-color-primary] focus:ring-offset-2";

{/* Focus trap for modals */}
import { useEffect, useRef } from 'react';

const Modal = ({ isOpen, onClose, children }) => {
  const modalRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      {/* Trap focus within modal */}
      const focusableElements = modalRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      const handleTabKey = (e) => {
        if (e.key === 'Tab') {
          if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      };

      modalRef.current.addEventListener('keydown', handleTabKey);
      firstElement.focus();

      return () => {
        modalRef.current.removeEventListener('keydown', handleTabKey);
      };
    }
  }, [isOpen]);

  return (
    <div ref={modalRef} className="fixed inset-0 z-50">
      {children}
    </div>
  );
};`}
                    />
                  </div>
                </div>
              </div>
            </Card>
          </section>

          {/* Implementation */}
          <section id="implementation" className="mb-12">
            <SectionHeader title="Implementation" />
            <Card className="p-6">
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Semantic HTML
                  </h3>
                  <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                    <strong>Note:</strong> This code snippet is an
                    implementation example and does not work if copy-pasted
                    directly. You&apos;ll need to adapt imports, dependencies, and
                    integrate with your existing project structure.
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`{/* Good: Using semantic HTML */}
<nav aria-label="Main navigation">
  <ul>
    <li><a href="/dashboard">Dashboard</a></li>
    <li><a href="/settings">Settings</a></li>
  </ul>
</nav>

{/* Bad: Using divs for navigation */}
<div>
  <div>
    <div><a href="/dashboard">Dashboard</a></div>
    <div><a href="/settings">Settings</a></div>
  </div>
</div>

{/* Good: Using proper ARIA roles */}
<button
  aria-expanded={isExpanded}
  aria-controls="content"
  onClick={() => setIsExpanded(!isExpanded)}
>
  Toggle Content
</button>
<div id="content" role="region" aria-hidden={!isExpanded}>
  Content here
</div>`}
                  />
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Color and Contrast
                  </h3>
                  <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                    <strong>Note:</strong> This code snippet is an
                    implementation example and does not work if copy-pasted
                    directly. You&apos;ll need to adapt imports, dependencies, and
                    integrate with your existing project structure.
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`{/* Using CSS custom properties for consistent contrast */}
const styles = {
  text: "text-[--md-sys-color-on-surface]",
  background: "bg-[--md-sys-color-surface]",
  border: "border-[--md-sys-color-outline]",
  {/* Ensure minimum contrast ratio of 4.5:1 for normal text */}
  {/* and 3:1 for large text */}
};

{/* Example of accessible color usage */}
<div className="bg-[--md-sys-color-surface] p-4 rounded">
  <h2 className="text-[--md-sys-color-on-surface] text-title-large font-semibold">
    Accessible Heading
  </h2>
  <p className="text-[--md-sys-color-on-surface-variant] mt-2">
    This text maintains proper contrast ratios
  </p>
</div>`}
                  />
                </div>
              </div>
            </Card>
          </section>

          {/* Testing */}
          <section id="testing" className="mb-12">
            <SectionHeader title="Testing" />
            <Card className="p-6">
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Automated Testing
                  </h3>
                  <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                    <strong>Note:</strong> This code snippet is an
                    implementation example and does not work if copy-pasted
                    directly. You&apos;ll need to adapt imports, dependencies, and
                    integrate with your existing project structure.
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`{/* Example of accessibility testing with Jest and Testing Library */}
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

describe('Button Accessibility', () => {
  it('should be accessible', () => {
    render(<Button>Click me</Button>);
    
    {/* Check if button is in the document */}
    const button = screen.getByRole('button', { name: /click me/i });
    expect(button).toBeInTheDocument();
    
    {/* Check if button is focusable */}
    button.focus();
    expect(button).toHaveFocus();
    
    {/* Check if button can be activated with keyboard */}
    userEvent.tab();
    expect(button).toHaveFocus();
    userEvent.keyboard('{enter}');
    {/* Add your click handler expectations here */}
  });
});`}
                  />
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Screen Reader Tools
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <p className="text-[--md-sys-color-on-surface] mb-4">
                      Different screen reader tools may produce different
                      results. For consistent and reliable testing, we recommend
                      using the same screen reader tool across your team:
                    </p>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-2">
                          Windows
                        </h4>
                        <ul className="space-y-1 text-body-small text-[--md-sys-color-on-surface-variant]">
                          <li>• NVDA (Free, open-source)</li>
                          <li>• JAWS (Commercial)</li>
                          <li>• Windows Narrator (Built-in)</li>
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-2">
                          macOS
                        </h4>
                        <ul className="space-y-1 text-body-small text-[--md-sys-color-on-surface-variant]">
                          <li>• VoiceOver (Built-in)</li>
                          <li>• NVDA with Parallels</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    RDS Component Example
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <p className="text-[--md-sys-color-on-surface] mb-4">
                      Here&apos;s an example of how to use RDS components with proper
                      accessibility features:
                    </p>
                    <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                      <strong>Note:</strong> This code snippet is an
                      implementation example and does not work if copy-pasted
                      directly. You&apos;ll need to adapt imports, dependencies, and
                      integrate with your existing project structure.
                    </div>
                    <CodeBlock
                      language="tsx"
                      code={`{/* Accessible RDS Button Component */}
import { Button } from '@lm-org/rds';

const AccessibleButton = () => {
  return (
    <Button
      variant="filled"
      size="medium"
      aria-label="Submit form data"
      aria-describedby="button-description"
      onClick={() => console.log('Button clicked')}
    >
      Submit
    </Button>
  );
};

{/* Accessible Form with RDS Components */}
import { useState } from 'react';
import { TextField, Button, Alert } from '@lm-org/rds';

const AccessibleForm = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  return (
    <form onSubmit={handleSubmit} aria-label="Contact form">
      <TextField
        id="email"
        label="Email Address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        aria-required="true"
        aria-invalid={!!error}
        aria-describedby={error ? "email-error" : "email-help"}
        error={!!error}
        helperText={error || "Enter your email address"}
      />
      
      {error && (
        <Alert
          type="error"
          aria-live="polite"
          aria-atomic="true"
        >
          {error}
        </Alert>
      )}
      
      <Button
        type="submit"
        variant="filled"
        aria-describedby="submit-description"
      >
        Submit Form
      </Button>
    </form>
  );
};`}
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                    Manual Testing Checklist
                  </h3>
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                    <ul className="space-y-2 text-[--md-sys-color-on-surface]">
                      <li>✓ Test with keyboard navigation only</li>
                      <li>✓ Verify screen reader compatibility</li>
                      <li>✓ Check color contrast ratios</li>
                      <li>✓ Test with different zoom levels</li>
                      <li>✓ Verify form labels and error messages</li>
                      <li>✓ Test with different assistive technologies</li>
                    </ul>
                  </div>
                </div>
              </div>
            </Card>
          </section>

          {/* Best Practices */}
          <section id="best-practices">
            <SectionHeader title="Best Practices" description="Guidelines for using the accessibility with proper accessibility and user experience." variant="h2" />
            <BestPractices
              doItems={[
                { text: "Use semantic HTML elements" },
                { text: "Provide text alternatives for non-text content" },
                { text: "Ensure keyboard accessibility" },
                { text: "Maintain sufficient color contrast" },
                { text: "Use ARIA attributes appropriately" },
                { text: "Test with screen readers" },
                { text: "Provide clear focus indicators" },
              ]}
              dontItems={[
                { text: "Don't rely solely on color to convey information" },
                { text: "Avoid using divs for interactive elements" },
                { text: "Don't remove focus outlines without alternatives" },
                { text: "Avoid using images of text" },
                {
                  text: "Don't use generic ARIA roles when semantic elements exist",
                },
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Best Practices",
              path: "/docs/development/best-practices",
            }}
            nextPage={{
              title: "Performance",
              path: "/docs/development/performance",
            }}
          />
        </div>
        <div className="hidden w-64 shrink-0 3xl:block" />
      </div>
    </div>
  );
};

export default AccessibilityGuidelines;
