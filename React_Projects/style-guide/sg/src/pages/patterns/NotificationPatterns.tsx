import {
  AlertCircle,
  AlertTriangle,
  Bell,
  CheckCircle,
  Info,
  X,
  Star,
  ArrowRight,
} from "lucide-react";
import React, { useEffect, useState } from "react";

import { AccessibilitySection } from "../../components/AccessibilitySection";
import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion } from "../../components/common/Accordion/Accordion";
import { Button } from "../../components/common/Button/Button";
import { Card } from "../../components/common/Card/Card";
import { SectionHeader } from "../../components/common/SectionHeader";
import { Tooltip } from "../../components/common/Tooltip/Tooltip";
import { OnThisPage } from "../../components/OnThisPage";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";
import { useTheme } from "../../theme";

const Toast: React.FC<{
  type: "success" | "info" | "warning" | "error";
  message: string;
  onClose: () => void;
  duration?: number;
  theme?: string;
}> = ({ type, message, onClose, duration = 5000, theme = 'light' }) => {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onClose?.(), 300);
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);
  const getStyles = (type: string) => {
    switch (type) {
      case "success":
        return "bg-[--md-sys-color-success] text-[--md-sys-color-on-success]";
      case "info":
        return theme === 'dark' 
          ? "bg-[--md-sys-color-secondary] text-[--md-sys-color-on-secondary]"
          : "bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary]";
      case "warning":
        return theme === 'dark'
          ? "bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary]"
          : "bg-[--md-sys-color-secondary] text-[--md-sys-color-on-secondary]";
      case "error":
        return "bg-[--md-sys-color-error] text-[--md-sys-color-on-error]";
      default:
        return "bg-[--md-sys-color-surface] text-[--md-sys-color-on-surface]";
    }
  };
  const getIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle className="w-5 h-5 shrink-0" />;
      case "info":
        return <Info className="w-5 h-5 shrink-0" />;
      case "warning":
        return <AlertTriangle className="w-5 h-5 shrink-0" />;
      case "error":
        return <AlertCircle className="w-5 h-5 shrink-0" />;
      default:
        return <Info className="w-5 h-5 shrink-0" />;
    }
  };
  return (
    <div
      className={
        "fixed bottom-4 left-1/2 -translate-x-1/2 max-w-md w-full md:w-auto transition-all duration-300 z-50 " +
        (visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4")
      }
      role="alert"
      aria-live="polite"
      aria-label={type + " notification"}
    >
      <div
        className={
          "flex items-center gap-3 p-4 rounded shadow-lg " + getStyles(type)
        }
      >
        {getIcon(type)}
        <div className="flex-1">{message}</div>
        <button
          onClick={() => {
            setVisible(false);
            setTimeout(() => onClose?.(), 300);
          }}
          className="p-1 transition-colors rounded-full hover:bg-black/10"
          aria-label="Close notification"
        >
          <X className="w-4 h-4 text-white" />
        </button>
      </div>
    </div>
  );
};

const NotificationPatterns: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  // Demo states
  const [showInfoToast, setShowInfoToast] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [showWarningToast, setShowWarningToast] = useState(false);
  const [showErrorToast, setShowErrorToast] = useState(false);
  const [showPersistentToast, setShowPersistentToast] = useState(false);
  const [showActionToast, setShowActionToast] = useState(false);
  const [actionTaken, setActionTaken] = useState(false);
  const { theme } = useTheme();

  // Page loading effect
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  // Auto-dismiss toasts after timeout
  useEffect(() => {
    if (showInfoToast) {
      const timer = setTimeout(() => setShowInfoToast(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [showInfoToast]);

  useEffect(() => {
    if (showSuccessToast) {
      const timer = setTimeout(() => setShowSuccessToast(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [showSuccessToast]);

  useEffect(() => {
    if (showWarningToast) {
      const timer = setTimeout(() => setShowWarningToast(false), 10000);
      return () => clearTimeout(timer);
    }
  }, [showWarningToast]);

  // Reset action state when action toast is closed
  useEffect(() => {
    if (!showActionToast) {
      setTimeout(() => setActionTaken(false), 300);
    }
  }, [showActionToast]);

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
    { id: "alert-notifications", title: "Alert Notifications" },
    { id: "best-practices", title: "Best Practices" },
    { id: "accessibility", title: "Accessibility" },
  ];

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
        title="Notification Patterns"
        description="Notification patterns provide consistent, accessible, and user-friendly ways to communicate important information to users."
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

                <div className="flex flex-wrap gap-2 mb-4">
                  <Button
                    variant="filled"
                    color={theme === 'dark' ? 'secondary' : 'primary'}
                    onClick={() => triggerToast("info")}
                    leftIcon={<Info className="w-4 h-4" />}
                  >
                    Show Info Toast
                  </Button>
                  <Button
                    variant="filled"
                    color="success"
                    onClick={() => triggerToast("success")}
                    leftIcon={<CheckCircle className="w-4 h-4" />}
                  >
                    Show Success Toast
                  </Button>
                  <Button
                    variant="filled"
                    color={theme === 'dark' ? 'primary' : 'secondary'}
                    onClick={() => triggerToast("warning")}
                    leftIcon={<AlertTriangle className="w-4 h-4" />}
                  >
                    Show Warning Toast
                  </Button>
                  <Button
                    variant="filled"
                    color="error"
                    onClick={() => triggerToast("error")}
                    leftIcon={<AlertCircle className="w-4 h-4" />}
                  >
                    Show Error Toast
                  </Button>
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
import { Button } from '@lm-org/rds';
import { CheckCircle, Info, AlertTriangle, AlertCircle, X } from 'lucide-react';
import { useTheme } from '@lm-org/rds';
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
                        code={`const theme: string = 'light';
  type ToastProps = {
    type: 'success' | 'error' | 'info' | 'warning';
    message: string;
    onClose: () => void;
    duration?: number;
    theme?: string;
  };
  const Toast = ({ type, message, onClose, duration = 5000 }: ToastProps) => {
  const [visible, setVisible] = useState(true);
  const { theme } = useTheme();
  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onClose?.(), 300);
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);
  
  const getStyles = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-[--md-sys-color-success] text-[--md-sys-color-on-success]';
      case 'info':
        return theme === 'dark' 
          ? 'bg-[--md-sys-color-secondary] text-[--md-sys-color-on-secondary]'
          : 'bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary]';
      case 'warning':
        return theme === 'dark'
          ? 'bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary]'
          : 'bg-[--md-sys-color-secondary] text-[--md-sys-color-on-secondary]';
      case 'error':
        return 'bg-[--md-sys-color-error] text-[--md-sys-color-on-error]';
      default:
        return 'bg-[--md-sys-color-surface] text-[--md-sys-color-on-surface]';
    }
  };
  
  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="w-5 h-5 shrink-0" />;
      case 'info': return <Info className="w-5 h-5 shrink-0" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 shrink-0" />;
      case 'error': return <AlertCircle className="w-5 h-5 shrink-0" />;
      default: return <Info className="w-5 h-5 shrink-0" />;
    }
  };
  
  return (
    <div
      className={
        'fixed bottom-4 left-1/2 -translate-x-1/2 max-w-md w-full md:w-auto transition-all duration-300 z-50 ' + 
        (visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4')
      }
      role="alert"
      aria-live="polite"
      aria-label={type + ' notification'}
    >
      <div className={'flex items-center gap-3 p-4 rounded shadow-lg ' + getStyles(type)}>
        {getIcon(type)}
        <div className="flex-1">{message}</div>
        <button
          onClick={() => {
            setVisible(false);
            setTimeout(() => onClose?.(), 300);
          }}
          className="p-1 transition-colors rounded-full hover:bg-black/10"
          aria-label="Close notification"
        >
          <X className="w-4 h-4 text-white" />
        </button>
      </div>
    </div>
  );
};

const [showInfoToast, setShowInfoToast] = useState(false);
const [showSuccessToast, setShowSuccessToast] = useState(false);
const [showWarningToast, setShowWarningToast] = useState(false);
const [showErrorToast, setShowErrorToast] = useState(false);

const triggerToast = (type:string) => {
  setShowInfoToast(false);
  setShowSuccessToast(false);
  setShowWarningToast(false);
  setShowErrorToast(false);
  if (type === 'info') setShowInfoToast(true);
  if (type === 'success') setShowSuccessToast(true);
  if (type === 'warning') setShowWarningToast(true);
  if (type === 'error') setShowErrorToast(true);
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
                        code={`<div className="flex flex-wrap gap-2">
  <Button
    variant="filled"
    color={theme === 'dark' ? 'secondary' : 'primary'}
    onClick={() => triggerToast('info')}
    leftIcon={<Info className="w-4 h-4" />}
    aria-label="Show info notification"
  >
    Show Info Toast
  </Button>
  <Button
    variant="filled"
    color="success"
    onClick={() => triggerToast('success')}
    leftIcon={<CheckCircle className="w-4 h-4" />}
    aria-label="Show success notification"
  >
    Show Success Toast
  </Button>
  <Button
    variant="filled"
    color={theme === 'dark' ? 'primary' : 'secondary'}
    onClick={() => triggerToast('warning')}
    leftIcon={<AlertTriangle className="w-4 h-4" />}
    aria-label="Show warning notification"
  >
    Show Warning Toast
  </Button>
  <Button
    variant="filled"
    color="error"
    onClick={() => triggerToast('error')}
    leftIcon={<AlertCircle className="w-4 h-4" />}
    aria-label="Show error notification"
  >
    Show Error Toast
  </Button>
</div>

{/* Toast Notifications */}
{showInfoToast && (
  <Toast
    type="info"
    message="System information: Updates are available."
    onClose={() => setShowInfoToast(false)}
    duration={5000}
    theme={theme}
  />
)}

{showSuccessToast && (
  <Toast
    type="success"
    message="Profile updated successfully!"
    onClose={() => setShowSuccessToast(false)}
    duration={5000}
    theme={theme}
  />
)}

{showWarningToast && (
  <Toast
    type="warning"
    message="Warning: Session will expire in 5 minutes."
    onClose={() => setShowWarningToast(false)}
    duration={10000}
    theme={theme}
  />
)}

{showErrorToast && (
  <Toast
    type="error"
    message="Error: Unable to save changes."
    onClose={() => setShowErrorToast(false)}
    duration={5000}
    theme={theme}
  />
)}`}
                      />
                    </div>
                  </div>
                </Accordion>
              </div>
            </Card>

            {/* Notification Banners */}
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader 
                  title="Notification Banners"
                  description="Full-width banners for system-wide messages that require immediate attention."
                />

                <div className="space-y-4">
                  <div className="border border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container] rounded overflow-hidden">
                    <div className="bg-[--md-sys-color-primary] py-1" />
                    <div className="flex items-center gap-4 p-4">
                      <Info className="w-6 h-6 text-[--md-sys-color-primary]" />
                      <div className="flex-1">
                        <p className="text-[--md-sys-color-on-primary-container]">
                          We&apos;ve updated our privacy policy. Please review the
                          changes and accept to continue.
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outlined">Review</Button>
                        <Button variant="filled">Accept</Button>
                      </div>
                    </div>
                  </div>
                  <div className="border border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container] rounded overflow-hidden">
                    <div className="bg-[--md-sys-color-primary] py-1" />
                    <div className="flex items-center gap-4 p-4">
                      <AlertTriangle className="w-6 h-6 text-[--md-sys-color-primary]" />
                      <div className="flex-1">
                        <p className="text-[--md-sys-color-on-primary-container]">
                          Scheduled maintenance will occur on July 15th from 2-4
                          AM UTC.
                        </p>
                      </div>
                      <Button variant="filled" color="primary">
                        Learn More
                      </Button>
                    </div>
                  </div>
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
                        code={`import React from 'react';
import { Button } from '@lm-org/rds';
import { Info, AlertTriangle, AlertCircle } from 'lucide-react';`}
                      />
                    </div>

                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add this Banner component before the &apos;return&apos;
                        statement of your component:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`const Banner = ({ type, message, primaryAction, secondaryAction, onPrimaryAction, onSecondaryAction }: any) => {
  const styles = {
    info: {
      bg: 'bg-[--md-sys-color-primary-container]',
      border: 'border-[--md-sys-color-primary]',
      text: 'text-[--md-sys-color-on-primary-container]',
      accent: 'bg-[--md-sys-color-primary]',
      color: 'primary' as const,
      icon: <Info className="w-6 h-6 text-[--md-sys-color-primary]" />
    },
    warning: {
      bg: 'bg-[--md-sys-color-primary-container]',
      border: 'border-[--md-sys-color-primary]',
      text: 'text-[--md-sys-color-on-primary-container]',
      accent: 'bg-[--md-sys-color-primary]',
      color: 'primary' as const,
      icon: <AlertTriangle className="w-6 h-6 text-[--md-sys-color-primary]" />
    },
    error: {
      bg: 'bg-[--md-sys-color-error-container]',
      border: 'border-[--md-sys-color-error]',
      text: 'text-[--md-sys-color-on-error-container]',
      accent: 'bg-[--md-sys-color-error]',
      color: 'error' as const,
      icon: <AlertCircle className="w-6 h-6 text-[--md-sys-color-error]" />
    }
  };
  
  const style = styles[type];
  
  return (
    <div 
      className={'border ' + style.border + ' ' + style.bg + ' rounded overflow-hidden'} 
      role="region" 
      aria-label="Notification Banner"
    >
      <div className={style.accent + ' py-1'}></div>
      <div className="flex items-center gap-4 p-4">
        {style.icon}
        <div className={'flex-1 ' + style.text}>
          {message}
        </div>
        <div className="flex gap-2">
          {primaryAction && (
            <Button 
              variant="filled" 
              onClick={onPrimaryAction} 
              aria-label={primaryAction}
              color={style.color}
            >
              {primaryAction}
            </Button>
          )}
          {secondaryAction && (
            <Button 
              variant="outlined" 
              onClick={onSecondaryAction} 
              aria-label={secondaryAction}
              color={style.color}
            >
              {secondaryAction}
            </Button>
          )}
        </div>
      </div>
    </div>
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
                        code={`<div className="space-y-4">
  <Banner
    type="info"
    message="We've updated our privacy policy. Please review the changes and accept to continue."
    primaryAction="Accept"
    secondaryAction="Review"
    onPrimaryAction={() => console.log('Accepted!')}
    onSecondaryAction={() => console.log('Review clicked!')}
  />
  <Banner
    type="warning"
    message="Scheduled maintenance will occur on July 15th from 2-4 AM UTC."
    primaryAction="Learn More"
    onPrimaryAction={() => console.log('Learn More clicked!')}
  />
</div>`}
                      />
                    </div>
                  </div>
                </Accordion>
              </div>
            </Card>
          </section>

                      {/* Alert Notifications */}
            <section id="alert-notifications" className="mb-12">
              <Card className="mb-8">
                <div className="p-6">
                  <SectionHeader 
                    title="Alert Notifications"
                    description="Contextual alerts that provide important updates and encourage user engagement with clear call-to-actions."
                  />

                  <div className="space-y-4">
                    {/* Points Update Alert */}
                    <div className="bg-white border border-[--md-sys-color-outline-variant] rounded-xl p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-0.5">
                          <Star className="w-5 h-5 text-[--md-sys-color-warning] fill-none stroke-2" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-[--md-sys-color-on-surface] mb-1">
                            Points Update
                          </h4>
                          <p className="text-body-small text-[--md-sys-color-on-surface-variant] mb-3">
                            You're only 100 points away from your next reward!
                          </p>
                        </div>
                        <div className="flex-shrink-0">
                          <button 
                            className="inline-flex items-center gap-1 text-body-small font-medium text-[--md-sys-color-primary] hover:text-[--md-sys-color-primary-hover] transition-colors duration-200 group"
                            onClick={() => console.log('View Points clicked')}
                          >
                            View Points
                            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-200" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Achievement Alert */}
                    <div className="bg-white border border-[--md-sys-color-outline-variant] rounded-xl p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-0.5">
                          <CheckCircle className="w-5 h-5 text-[--md-sys-color-success] fill-none stroke-2" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-[--md-sys-color-on-surface] mb-1">
                            Achievement Unlocked
                          </h4>
                          <p className="text-body-small text-[--md-sys-color-on-surface-variant] mb-3">
                            Congratulations! You've earned the "Loyal Customer" badge.
                          </p>
                        </div>
                        <div className="flex-shrink-0">
                          <button 
                            className="inline-flex items-center gap-1 text-body-small font-medium text-[--md-sys-color-primary] hover:text-[--md-sys-color-primary-hover] transition-colors duration-200 group"
                            onClick={() => console.log('View Badge clicked')}
                          >
                            View Badge
                            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-200" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Limited Time Alert */}
                    <div className="bg-white border border-[--md-sys-color-outline-variant] rounded-xl p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-0.5">
                          <AlertTriangle className="w-5 h-5 text-[--md-sys-color-error] fill-none stroke-2" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-[--md-sys-color-on-surface] mb-1">
                            Limited Time Offer
                          </h4>
                          <p className="text-body-small text-[--md-sys-color-on-surface-variant] mb-3">
                            Double points on all purchases ends in 2 hours!
                          </p>
                        </div>
                        <div className="flex-shrink-0">
                          <button 
                            className="inline-flex items-center gap-1 text-body-small font-medium text-[--md-sys-color-primary] hover:text-[--md-sys-color-primary-hover] transition-colors duration-200 group"
                            onClick={() => console.log('Shop Now clicked')}
                          >
                            Shop Now
                            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-200" />
                          </button>
                        </div>
                      </div>
                    </div>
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
                          code={`import React from 'react';
import { Star, CheckCircle, AlertTriangle, ArrowRight } from 'lucide-react';`}
                        />
                      </div>

                      <div>
                        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                          Add this Alert component before the &apos;return&apos;
                          statement of your component:
                        </div>
                        <CodeBlock
                          language="tsx"
                          code={`interface AlertNotificationProps {
  type: 'points' | 'achievement' | 'limited-time';
  title: string;
  message: string;
  actionText: string;
  onAction: () => void;
  icon?: React.ReactNode;
}

const AlertNotification = ({ 
  type, 
  title, 
  message, 
  actionText, 
  onAction, 
  icon 
}: AlertNotificationProps) => {
  const getIconColor = (type: string) => {
    switch (type) {
      case 'points':
        return 'text-[--md-sys-color-warning]';
      case 'achievement':
        return 'text-[--md-sys-color-success]';
      case 'limited-time':
        return 'text-[--md-sys-color-error]';
      default:
        return 'text-[--md-sys-color-primary]';
    }
  };

  const getActionColor = (type: string) => {
    return 'text-[--md-sys-color-primary] hover:text-[--md-sys-color-primary-hover]';
  };

  return (
    <div className="bg-white border border-[--md-sys-color-outline-variant] rounded-xl p-4">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          {icon && React.cloneElement(icon as React.ReactElement, {
            className: \`w-5 h-5 \${getIconColor(type)} fill-none stroke-2\`
          })}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-[--md-sys-color-on-surface] mb-1">
            {title}
          </h4>
          <p className="text-body-small text-[--md-sys-color-on-surface-variant] mb-3">
            {message}
          </p>
        </div>
        <div className="flex-shrink-0">
          <button 
            className={\`inline-flex items-center gap-1 text-body-small font-medium \${getActionColor(type)} transition-colors duration-200 group\`}
            onClick={onAction}
          >
            {actionText}
            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-200" />
          </button>
        </div>
      </div>
    </div>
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
                          code={`<div className="space-y-4">
  <AlertNotification
    type="points"
    title="Points Update"
    message="You're only 100 points away from your next reward!"
    actionText="View Points"
    onAction={() => console.log('View Points clicked')}
    icon={<Star />}
  />
  
  <AlertNotification
    type="achievement"
    title="Achievement Unlocked"
    message="Congratulations! You've earned the 'Loyal Customer' badge."
    actionText="View Badge"
    onAction={() => console.log('View Badge clicked')}
    icon={<CheckCircle />}
  />
  
  <AlertNotification
    type="limited-time"
    title="Limited Time Offer"
    message="Double points on all purchases ends in 2 hours!"
    actionText="Shop Now"
    onAction={() => console.log('Shop Now clicked')}
    icon={<AlertTriangle />}
  />
</div>`}
                        />
                      </div>
                    </div>
                  </Accordion>
                </div>
              </Card>
            </section>

          {/* Best Practices Section */}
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
              componentName="Notification"
              keyboardShortcuts={[
                { key: 'Escape', description: 'Dismiss the notification' },
                { key: 'Tab', description: 'Navigate to notification action buttons' },
                { key: 'Enter', description: 'Activate focused action button' }
              ]}
              ariaLabels={[
                'Use role="alert" for important error notifications',
                'Use role="status" for informational updates',
                'Include aria-live="polite" for non-urgent messages',
                'Include aria-live="assertive" for urgent/error messages'
              ]}
              screenReaderFeatures={[
                'Notifications are announced automatically when they appear',
                'Action buttons have descriptive labels',
                'Close/dismiss actions are clearly labeled'
              ]}
              additionalNotes={[
                'Ensure sufficient color contrast for notification content',
                'Don\'t rely solely on color to convey notification type',
                'Provide adequate time to read content before auto-dismiss',
                'Critical error notifications should not auto-dismiss'
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Overlays",
              path: "/docs/patterns/overlays",
            }}
            nextPage={{
              title: "Theming",
              path: "/docs/customization/theming",
            }}
          />
        </div>

        {/* Right Sidebar - On This Page */}
        <div className="hidden w-64 3xl:block">
          <OnThisPage sections={sections} />
        </div>
      </div>

      {/* Toast Notification Demos */}
      {showInfoToast && (
        <Toast
          type="info"
          message="This is an info toast."
          onClose={() => setShowInfoToast(false)}
          duration={5000}
          theme={theme}
        />
      )}
      {showSuccessToast && (
        <Toast
          type="success"
          message="Profile updated successfully!"
          onClose={() => setShowSuccessToast(false)}
          duration={5000}
          theme={theme}
        />
      )}
      {showWarningToast && (
        <Toast
          type="warning"
          message="This is a warning toast."
          onClose={() => setShowWarningToast(false)}
          duration={5000}
          theme={theme}
        />
      )}
      {showErrorToast && (
        <Toast
          type="error"
          message="This is an error toast."
          onClose={() => setShowErrorToast(false)}
          duration={5000}
          theme={theme}
        />
      )}

      {showPersistentToast && (
        <div className="fixed z-50 w-full max-w-md bottom-4 right-4 md:w-auto animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-center gap-3 p-4 rounded shadow-lg bg-[--md-sys-color-surface-container] border border-[--md-sys-color-outline-variant]">
            <Bell className="w-5 h-5 text-[--md-sys-color-primary]" />
            <p className="flex-1 text-body-small text-[--md-sys-color-on-surface]">
              This is a persistent notification that will remain until
              dismissed.
            </p>
            <button
              onClick={() => setShowPersistentToast(false)}
              className="p-1 hover:bg-[--md-sys-color-surface-container-high] rounded-full transition-colors"
              aria-label="Close notification"
            >
              <X className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
            </button>
          </div>
        </div>
      )}

      {showActionToast && (
        <div className="fixed z-50 w-full max-w-md bottom-4 right-4 md:w-auto animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-center gap-3 p-4 rounded shadow-lg bg-[--md-sys-color-info-container] border border-[--md-sys-color-info]">
            <Info className="w-5 h-5 text-[--md-sys-color-info]" />
            <p className="flex-1 text-body-small text-[--md-sys-color-on-info-container]">
              {actionTaken
                ? "Action completed successfully!"
                : "This notification includes an action button."}
            </p>
            {!actionTaken && (
              <button
                onClick={() => setActionTaken(true)}
                className="px-3 py-1 text-body-small font-medium rounded-full bg-[--md-sys-color-info] hover:bg-[--md-sys-color-info-hover] text-[--md-sys-color-on-info]"
              >
                Take Action
              </button>
            )}
            <button
              onClick={() => setShowActionToast(false)}
              className="p-1 hover:bg-[--md-sys-color-info]/10 rounded-full transition-colors"
              aria-label="Close notification"
            >
              <X className="w-4 h-4 text-[--md-sys-color-info]" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationPatterns;
