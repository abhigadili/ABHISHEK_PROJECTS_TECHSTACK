import React from 'react';

import { Card } from './common/Card/Card';
import { SectionHeader } from './common/SectionHeader';

interface KeyboardShortcut {
  key: string;
  description: string;
}

interface AccessibilitySectionProps {
  componentName: string;
  keyboardShortcuts?: KeyboardShortcut[];
  ariaLabels?: string[];
  screenReaderFeatures?: string[];
  additionalNotes?: string[];
  overrideDefaultShortcuts?: boolean;
}

export const AccessibilitySection: React.FC<AccessibilitySectionProps> = ({
  componentName,
  keyboardShortcuts = [],
  ariaLabels = [],
  screenReaderFeatures = [],
  additionalNotes = [],
  overrideDefaultShortcuts = false
}) => {
  // Default keyboard shortcuts that apply to most components
  const defaultKeyboardShortcuts: KeyboardShortcut[] = overrideDefaultShortcuts 
    ? keyboardShortcuts 
    : [
        { key: 'Tab', description: `Navigate to ${componentName.toLowerCase()}` },
        ...keyboardShortcuts
      ];

  // Essential accessibility features
  const essentialFeatures = [
    'WCAG 2.1 AA compliant color contrast (4.5:1 ratio)',
    'Minimum 44×44px touch targets for interactive elements',
    'Keyboard navigation support',
    'Screen reader compatibility',
    ...screenReaderFeatures
  ];

  // Essential ARIA guidelines
  const essentialAriaLabels = [
    'Use descriptive labels for context',
    'Include proper ARIA attributes',
    'Mark required fields appropriately',
    ...ariaLabels
  ];

  return (
    <section id="accessibility" className="mb-12">
      <SectionHeader title="Accessibility" variant="h2" />
      <Card>
        <div className="p-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Keyboard Navigation */}
            <div>
              <h4 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-3">
                Keyboard Navigation
              </h4>
              <div className="space-y-1 text-xs text-[--md-sys-color-on-surface-variant]">
                {defaultKeyboardShortcuts.map((shortcut, index) => (
                  <p key={index} className="text-sm text-[--md-sys-color-on-surface-variant]">
                    <kbd className="px-2 py-1 bg-[--md-sys-color-surface-container] rounded font-mono text-xs">
                      {shortcut.key}
                    </kbd>
                    {' - '}
                    {shortcut.description}
                  </p>
                ))}
              </div>
            </div>

            {/* ARIA & Screen Reader */}
            <div>
              <h4 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-3">
                ARIA & Screen Reader
              </h4>
              <div className="space-y-1 text-xs text-[--md-sys-color-on-surface-variant]">
                {essentialAriaLabels.slice(0, 4).map((label, index) => (
                  <p key={index} className="text-sm text-[--md-sys-color-on-surface-variant]">• {label}</p>
                ))}
              </div>
            </div>
          </div>

          {/* Essential Features */}
          <div className="mt-6">
            <h4 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-3">
              Essential Requirements
            </h4>
            <div className="grid md:grid-cols-2 gap-2 text-xs text-[--md-sys-color-on-surface-variant]">
              {essentialFeatures.map((feature, index) => (
                <p key={index} className="text-sm text-[--md-sys-color-on-surface-variant]">• {feature}</p>
              ))}
            </div>
          </div>

          {/* Additional Notes */}
          {additionalNotes.length > 0 && (
            <div className="mt-6">
              <h4 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-3">
                Additional Considerations
              </h4>
              <div className="space-y-1 text-xs text-[--md-sys-color-on-surface-variant]">
                {additionalNotes.map((note, index) => (
                  <p key={index} className="text-sm text-[--md-sys-color-on-surface-variant]">• {note}</p>
                ))}
              </div>
            </div>
          )}
        </div>

      </Card>
    </section>
  );
};

export default AccessibilitySection;