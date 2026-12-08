import {
  AlertCircle,
  AlertTriangle,
  Bell,
  CheckCircle,
  Info
} from "lucide-react";

import React, { useState, useEffect } from "react";
import { AccessibilitySection } from "../../components/AccessibilitySection";
import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion } from "../../components/common/Accordion/Accordion";
import { Button } from "../../components/common/Button/Button";
import { Card } from "../../components/common/Card/Card";
import { SectionHeader } from "../../components/common/SectionHeader";
import { PageHeader } from "../../components/PageHeader";
import { OnThisPage } from "../../components/OnThisPage";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";
import { useTheme } from "../../theme";
import { Toast } from "../../components/common/Toast";

const Toaster: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  // Demo states
  const [showInfoToast, setShowInfoToast] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [showWarningToast, setShowWarningToast] = useState(false);
  const [showErrorToast, setShowErrorToast] = useState(false);
  const [showActionToast, setShowActionToast] = useState(false);
  const [actionTaken, setActionTaken] = useState(false);
  const { theme } = useTheme();


  const triggerToast = (type: "info" | "success" | "warning" | "error") => {
    setShowInfoToast(false);
    setShowSuccessToast(false);
    setShowWarningToast(false);
    setShowErrorToast(false);
    if (type === "info") setShowInfoToast(true);
    if (type === "success") setShowSuccessToast(true);
    if (type === "warning") setShowWarningToast(true);
    if (type === "error") setShowErrorToast(true);
  };

  const sections = [
    { id: "types", title: "Types" },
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
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}

      <PageHeader
        title="Toast Notifications"
        description="Toast notifications are brief, non-intrusive messages that provide quick feedback or updates to users."
        icon={<Bell className="w-8 h-8" />}
      />

      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0">
          {/* Types Section */}
          <section id="types" className="mb-12">
            <SectionHeader title="Variants" variant="h2" />

            {/* Toast Notifications */}
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader
                  title="Toast Notifications"
                  description="Temporary notifications that appear briefly to provide quick feedback without interrupting workflow."
                />

                <div className="grid grid-cols-4 gap-2">
                  <div className="space-y-4">
                    <h3 className="text-title-large font-medium text-[--md-sys-color-on-background]">
                      Info Toast
                    </h3>
                    <Button
                      variant="filled"
                      color={theme === 'dark' ? 'secondary' : 'primary'}
                      onClick={() => triggerToast('info')}
                      leftIcon={<Info className="w-4 h-4" />}
                    >
                      Show Info Toast
                    </Button>
                  </div>

                  {showInfoToast && (
                    <Toast
                      type="info"
                      message="This is an info toast."
                      onClose={() => setShowInfoToast(false)}
                      duration={5000}

                    />
                  )}

                  <div className="space-y-4">
                    <h3 className="text-title-large font-medium text-[--md-sys-color-on-background]">
                      Success Toast
                    </h3>
                    <Button
                      variant="filled"
                      color="success"
                      onClick={() => triggerToast('success')}
                      leftIcon={<CheckCircle className="w-4 h-4" />}
                    >
                      Show Success Toast
                    </Button>
                  </div>

                  {showSuccessToast && (
                    <Toast
                      type="success"
                      message="Profile updated successfully!"
                      onClose={() => setShowSuccessToast(false)}
                      duration={5000}

                    />
                  )}
                  <div className="space-y-4">
                    <h3 className="text-title-large font-medium text-[--md-sys-color-on-background]">
                      Warning Toast
                    </h3>

                    <Button
                      variant="filled"
                      color={theme === 'dark' ? 'primary' : 'secondary'}
                      onClick={() => triggerToast('warning')}
                      leftIcon={<AlertTriangle className="w-4 h-4" />}
                    >
                      Show Warning Toast
                    </Button>
                  </div>
                  {showWarningToast && (
                    <Toast
                      type="warning"
                      message="This is a warning toast."
                      onClose={() => setShowWarningToast(false)}
                      duration={5000}

                    />
                  )}
                  <div className="space-y-4">
                    <h3 className="text-title-large font-medium text-[--md-sys-color-on-background]">
                      Error Toast
                    </h3>
                    <Button
                      variant="filled"
                      color='error'
                      onClick={() => triggerToast('error')}
                      leftIcon={<AlertCircle className="w-4 h-4" />}
                    >
                      Show Error Toast
                    </Button>
                  </div>
                  {showErrorToast && (
                    <Toast
                      type="error"
                      message="This is an error toast."
                      onClose={() => setShowErrorToast(false)}
                      duration={5000}

                    />
                  )}
                </div>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="space-y-4">
                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add these imports at the top of your{" "}
                        <code>App.tsx</code> page:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`import React, { useState, useEffect } from 'react';
import { Button,Toast,useTheme } from '@lm-org/rds';
import { CheckCircle, Info, AlertTriangle, AlertCircle, X } from 'lucide-react';
`}
                      />
                    </div>

                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add this code above the &apos;return&apos; statement in{" "}
                        <code>App.tsx</code> page:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`const [showInfoToast, setShowInfoToast] = useState(false);
    const [showSuccessToast, setShowSuccessToast] = useState(false);
    const [showWarningToast, setShowWarningToast] = useState(false);
    const [showErrorToast, setShowErrorToast] = useState(false);
     const {theme} = useTheme();

    const triggerToast = (type: "info" | "success" | "warning" | "error") => {
        setShowInfoToast(false);
        setShowSuccessToast(false);
        setShowWarningToast(false);
        setShowErrorToast(false);
        if (type === "info") setShowInfoToast(true);
        if (type === "success") setShowSuccessToast(true);
        if (type === "warning") setShowWarningToast(true);
        if (type === "error") setShowErrorToast(true);
    };


`}
                      />
                    </div>

                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add this code inside your page, between the{" "}
                        <code>&lt;ThemeProvider&gt;</code> tags:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`<div className="grid grid-cols-4 gap-2 p-6">
                                    <div className="space-y-4">
                                        <h3 className="text-title-large font-medium text-[--md-sys-color-on-background]">
                                            Info Toast
                                        </h3>
                                        <Button
                                            variant="filled"
                                            color={theme === 'dark' ? 'secondary' : 'primary'}
                                            onClick={() => triggerToast('info')}
                                            leftIcon={<Info className="w-4 h-4" />}
                                        >
                                            Show Info Toast
                                        </Button>
                                    </div>

                                    {showInfoToast && (
                                        <Toast
                                            type="info"
                                            message="This is an info toast."
                                            onClose={() => setShowInfoToast(false)}
                                            duration={5000}

                                        />
                                    )}

                                    <div className="space-y-4">
                                        <h3 className="text-title-large font-medium text-[--md-sys-color-on-background]">
                                            Success Toast
                                        </h3>
                                        <Button
                                            variant="filled"
                                            color="success"
                                            onClick={() => triggerToast('success')}
                                            leftIcon={<CheckCircle className="w-4 h-4" />}
                                        >
                                            Show Success Toast
                                        </Button>
                                    </div>

                                    {showSuccessToast && (
                                        <Toast
                                            type="success"
                                            message="Profile updated successfully!"
                                            onClose={() => setShowSuccessToast(false)}
                                            duration={5000}

                                        />
                                    )}
                                    <div className="space-y-4">
                                        <h3 className="text-title-large font-medium text-[--md-sys-color-on-background]">
                                            Warning Toast
                                        </h3>

                                        <Button
                                            variant="filled"
                                            color={theme === 'dark' ? 'primary' : 'secondary'}
                                            onClick={() => triggerToast('warning')}
                                            leftIcon={<AlertTriangle className="w-4 h-4" />}
                                        >
                                            Show Warning Toast
                                        </Button>
                                    </div>
                                    {showWarningToast && (
                                        <Toast
                                            type="warning"
                                            message="This is a warning toast."
                                            onClose={() => setShowWarningToast(false)}
                                            duration={5000}

                                        />
                                    )}
                                    <div className="space-y-4">
                                        <h3 className="text-title-large font-medium text-[--md-sys-color-on-background]">
                                            Error Toast
                                        </h3>
                                        <Button
                                            variant="filled"
                                            color='error'
                                            onClick={() => triggerToast('error')}
                                            leftIcon={<AlertCircle className="w-4 h-4" />}
                                        >
                                            Show Error Toast
                                        </Button>
                                    </div>
                                    {showErrorToast && (
                                        <Toast
                                            type="error"
                                            message="This is an error toast."
                                            onClose={() => setShowErrorToast(false)}
                                            duration={5000}

                                        />
                                    )}
                                </div>`}
                      />
                    </div>
                  </div>
                </Accordion>
              </div>
            </Card>
          </section>
          <section id="best-practices" className="mb-12">
            <SectionHeader title="Best Practices" description="Guidelines for using the notification patterns with proper accessibility and user experience." variant="h2" />
            <BestPractices
              variant="simple"
              doItems={[
                {
                  text: "Use appropriate notification type for the message importance",
                },
                { text: "Keep messages clear, concise, and actionable" },
                { text: "Provide sufficient context for the notification" },
                { text: "Use consistent positioning and styling" },
                { text: "Include actions when user input is required" },
                { text: "Consider mobile responsiveness" },
                { text: "Ensure proper focus management for accessibility" },
                { text: "Limit the number of simultaneous notifications" },
                { text: "Use appropriate auto-dismiss timing" },
                { text: "Provide clear ways to dismiss notifications" },
              ]}
              dontItems={[
                {
                  text: "Don't overuse notifications for non-critical information",
                },
                { text: "Avoid stacking too many notifications at once" },
                { text: "Don't use vague or technical error messages" },
                { text: "Avoid notifications that block important content" },
                { text: "Don't rely solely on color to convey meaning" },
                { text: "Avoid auto-dismissing critical error notifications" },
                { text: "Don't use notifications for navigation" },
                { text: "Avoid low-contrast colors that are hard to read" },
                {
                  text: "Don't forget to handle notification state persistence",
                },
                { text: "Avoid making notifications too large or intrusive" },
              ]}
            />
          </section>

          <section id="accessibility" className="mb-12">
            <AccessibilitySection
              componentName="Toast"
              keyboardShortcuts={[
                { key: 'Escape', description: 'Dismiss the toast notification' },
                { key: 'Tab', description: 'Navigate to toast action buttons' }
              ]}
              ariaLabels={[
                'Use role="alert" for important notifications',
                'Use role="status" for non-critical updates',
                'Include aria-live="polite" for non-urgent messages',
                'Include aria-live="assertive" for urgent messages'
              ]}
              screenReaderFeatures={[
                'Toast messages are announced automatically',
                'Action buttons are properly labeled',
                'Dismiss action is clearly indicated'
              ]}
              additionalNotes={[
                'Ensure sufficient color contrast for toast content',
                'Provide adequate time to read before auto-dismiss',
                'Critical errors should not auto-dismiss'
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Tabs",
              path: "/docs/components/tabs",
            }}
            nextPage={{
              title: "Tree View",
              path: "/docs/components/tree-view",
            }}
          />


          {/* Right Sidebar - On This Page */}
          <div className="hidden w-64 3xl:block">
            <OnThisPage sections={sections} />
          </div>
        </div>
      </div>
    </div>
  );
}
export default Toaster;