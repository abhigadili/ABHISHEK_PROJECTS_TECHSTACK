import { BookCheck } from "lucide-react";
import React from "react";

import { CodeBlock } from "../../components/CodeBlock";
import { Card, CardContent } from "../../components/common/Card/Card";
import { SectionHeader } from "../../components/common/SectionHeader";
import { PageHeader } from "../../components/PageHeader";
import { PageNavigation } from "../../components/PageNavigation";

const BestPractices: React.FC = () => {
  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
            title="Best Practices" 
            description="Comprehensive guidelines for maintaining consistent, maintainable, and performant code in our design system."
            icon={<BookCheck />}
          />

      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0">
          {/* Design System Section */}
          <section id="design-system" className="mb-12">
            <SectionHeader title="Design System" description="Guidelines for using the design system with proper accessibility and user experience."/>
            <Card>
              <CardContent>
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      Naming Conventions
                    </h3>
                    <div className="space-y-3">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        File Naming
                      </h4>
                      <ul className="space-y-3 text-[--md-sys-color-on-surface]">
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>
                            Use kebab-case for file names (e.g.,{" "}
                            <code className="text-[--md-sys-color-primary]">
                              button-group.tsx
                            </code>
                            )
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>
                            Use{" "}
                            <code className="text-[--md-sys-color-primary]">
                              .module.css
                            </code>{" "}
                            for CSS modules
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>
                            Use{" "}
                            <code className="text-[--md-sys-color-primary]">
                              .test.tsx
                            </code>{" "}
                            for test files
                          </span>
                        </li>
                      </ul>
                    </div>
                    <div className="space-y-3 mt-6">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        Component Naming
                      </h4>
                      <ul className="space-y-3 text-[--md-sys-color-on-surface]">
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>
                            Use PascalCase for components (e.g.,{" "}
                            <code className="text-[--md-sys-color-primary]">
                              ButtonGroup
                            </code>
                            )
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>
                            Use descriptive names (e.g.,{" "}
                            <code className="text-[--md-sys-color-primary]">
                              PrimaryButton
                            </code>
                            )
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>
                            Prefix hooks with &apos;use&apos; (e.g.,{" "}
                            <code className="text-[--md-sys-color-primary]">
                              useTheme
                            </code>
                            )
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      File Organization
                    </h3>
                    <div className="space-y-3">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        Directory Structure
                      </h4>
                      <CodeBlock
                        language="plaintext"
                        code={`src/
├── components/
│   ├── common/
│   │   ├── Button/
│   │   │   ├── Button.tsx
│   │   │   ├── Button.module.css
│   │   │   └── index.ts
│   │   └── Card/
│   ├── layout/
│   └── forms/
├── hooks/
├── utils/
└── pages/`}
                      />
                    </div>
                    <div className="space-y-3 mt-6">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        Best Practices
                      </h4>
                      <ul className="space-y-3 text-[--md-sys-color-on-surface]">
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>
                            Group related components in feature-based
                            directories
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>
                            Keep component files focused and
                            single-responsibility
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Use index files for clean exports</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>
                            Separate complex components into smaller pieces
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Tailwind CSS Guidelines */}
          <section id="tailwind-css" className="mb-12">
            <SectionHeader title="Tailwind CSS Guidelines" description="Guidelines for using the tailwind css with proper accessibility and user experience." />
            <Card>
              <CardContent>
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      Class Organization
                    </h3>
                    <div className="space-y-3">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        Class Ordering
                      </h4>
                      <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                        <strong>Note:</strong> This code snippet is an
                        implementation example and does not work if copy-pasted
                        directly. You&apos;ll need to adapt imports, dependencies,
                        and integrate with your existing project structure.
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`<!-- Good: Organized class structure -->
<div className="
  <!-- Layout: flex items-center justify-between -->
  <!-- Spacing: p-4 space-x-4 -->
  <!-- Sizing: w-full h-12 -->
  <!-- Typography: text-body-large font-medium -->
  <!-- Visual: bg-[--md-sys-color-surface-container] rounded -->
  <!-- Interactive: hover:bg-[--md-sys-color-surface-container-high] transition-colors -->
  flex items-center justify-between
  p-4 space-x-4
  w-full h-12
  text-body-large font-medium
  bg-[--md-sys-color-surface-container] rounded
  hover:bg-[--md-sys-color-surface-container-high]
  transition-colors
">
  Content
</div>`}
                      />
                    </div>
                    <div className="space-y-3 mt-6">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        Best Practices
                      </h4>
                      <ul className="space-y-3 text-[--md-sys-color-on-surface]">
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>
                            Group related classes using consistent ordering
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>
                            Use @apply for frequently repeated patterns
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Extract common patterns into components</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Use CSS variables for theming</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      Component Patterns
                    </h3>
                    <div className="space-y-3">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        Button Component
                      </h4>
                      <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                        <strong>Note:</strong> This code snippet is an
                        implementation example and does not work if copy-pasted
                        directly. You&apos;ll need to adapt imports, dependencies,
                        and integrate with your existing project structure.
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`const Button = ({ 
  variant = 'primary', 
  size = 'md',
  leftIcon,
  rightIcon,
  children 
}) => {
  const baseClasses = 'inline-flex items-center justify-center rounded font-medium transition-colors';
  const variantClasses = {
    primary: 'bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary] hover:bg-[--md-sys-color-primary-hover]',
    secondary: 'bg-[--md-sys-color-secondary] text-[--md-sys-color-on-secondary] hover:bg-[--md-sys-color-secondary-hover]',
    outline: 'border border-[--md-sys-color-outline] text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-hover]'
  };
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  };

  return (
    <button className={\`\${baseClasses} \${variantClasses[variant]} \${sizeClasses[size]}\`}>
      {leftIcon && <span className="mr-2">{leftIcon}</span>}
      {children}
      {rightIcon && <span className="ml-2">{rightIcon}</span>}
    </button>
  );
};`}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Customization Guidelines */}
          <section id="customization" className="mb-12">
            <SectionHeader title="Customization Guidelines" />
            <Card>
              <CardContent>
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      Theme Customization
                    </h3>
                    <div className="space-y-3">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        CSS Variables
                      </h4>
                      <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                        <strong>Note:</strong> This code snippet is an
                        implementation example and does not work if copy-pasted
                        directly. You&apos;ll need to adapt imports, dependencies,
                        and integrate with your existing project structure.
                      </div>
                      <CodeBlock
                        language="css"
                        code={`:root {
  /* Light theme */
  --md-sys-color-primary: #FF8201;
  --md-sys-color-primary-container: #FFDCC3;
  --md-sys-color-primary-hover: #E67401;
  --md-sys-color-primary-pressed: #CC6601;
  
  /* Surface colors */
  --md-sys-color-surface: #FFFFFF;
  --md-sys-color-surface-container: #F5F5F5;
  --md-sys-color-surface-container-high: #EEEEEE;
  
  /* Text colors */
  --md-sys-color-on-surface: #1C1B1F;
  --md-sys-color-on-surface-variant: #49454F;
}

[data-theme="dark"] {
  /* Dark theme overrides */
  --md-sys-color-surface: #1C1B1F;
  --md-sys-color-surface-container: #2D2C31;
  --md-sys-color-surface-container-high: #36343B;
  
  --md-sys-color-on-surface: #E6E1E5;
  --md-sys-color-on-surface-variant: #CAC4D0;
}`}
                      />
                    </div>
                    <div className="space-y-3 mt-6">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        Best Practices
                      </h4>
                      <ul className="space-y-3 text-[--md-sys-color-on-surface]">
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Use CSS variables for all theme values</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Maintain consistent naming conventions</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Provide both light and dark theme values</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Use semantic color names</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      Component Customization
                    </h3>
                    <div className="space-y-3">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        Extending Components
                      </h4>
                      <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                        <strong>Note:</strong> This code snippet is an
                        implementation example and does not work if copy-pasted
                        directly. You&apos;ll need to adapt imports, dependencies,
                        and integrate with your existing project structure.
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`/* Good: Extending base component */
const CustomButton = ({ className, ...props }) => (
  <Button
    className={\`custom-button \${className}\`}
    {...props}
  />
);

/* Good: Composition */
const IconButton = ({ icon, ...props }) => (
  <Button
    className="p-2 rounded-full"
    leftIcon={icon}
    {...props}
  />
);

/* Usage */
<IconButton
  icon={<Icon className="w-5 h-5" />}
  variant="primary"
  onClick={handleClick}
/>`}
                      />
                    </div>
                    <div className="space-y-3 mt-6">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        Best Practices
                      </h4>
                      <ul className="space-y-3 text-[--md-sys-color-on-surface]">
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Extend base components when possible</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Use composition over inheritance</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Maintain consistent props API</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Document customization options</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Color Scheme Guidelines */}
          <section id="color-schemes" className="mb-12">
            <SectionHeader title="Color Scheme Guidelines" />
            <Card>
              <CardContent>
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      Color Selection
                    </h3>
                    <div className="space-y-3">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        Color Roles
                      </h4>
                      <ul className="space-y-3 text-[--md-sys-color-on-surface]">
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Primary: Main brand color (#FF8201)</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Secondary: Supporting color (#6CDBBC)</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Surface: Background colors</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>On-surface: Text and icon colors</span>
                        </li>
                      </ul>
                    </div>
                    <div className="space-y-3 mt-6">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        Best Practices
                      </h4>
                      <ul className="space-y-3 text-[--md-sys-color-on-surface]">
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Maintain WCAG 2.1 AA contrast ratios</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Use semantic color names</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Provide dark theme alternatives</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Use color for meaning, not decoration</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      Color Usage
                    </h3>
                    <div className="space-y-3">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        Component Colors
                      </h4>
                      <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                        <strong>Note:</strong> This code snippet is an
                        implementation example and does not work if copy-pasted
                        directly. You&apos;ll need to adapt imports, dependencies,
                        and integrate with your existing project structure.
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`/* Good: Using semantic color variables */
const Alert = ({ type = 'info', children }) => {
  const colors = {
    info: {
      bg: 'bg-[--md-sys-color-info-container]',
      text: 'text-[--md-sys-color-on-info-container]'
    },
    success: {
      bg: 'bg-[--md-sys-color-success-container]',
      text: 'text-[--md-sys-color-on-success-container]'
    },
    warning: {
      bg: 'bg-[--md-sys-color-warning-container]',
      text: 'text-[--md-sys-color-on-warning-container]'
    },
    error: {
      bg: 'bg-[--md-sys-color-error-container]',
      text: 'text-[--md-sys-color-on-error-container]'
    }
  };

  return (
    <div className={\`
      p-4 rounded
      \${colors[type].bg}
      \${colors[type].text}
    \`}>
      {children}
    </div>
  );
};`}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* UX Guidelines */}
          <section id="ux-guidelines" className="mb-12">
            <SectionHeader title="UX Guidelines" />
            <Card>
              <CardContent>
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      Component States
                    </h3>
                    <div className="space-y-3">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        Interactive States
                      </h4>
                      <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                        <strong>Note:</strong> This code snippet is an
                        implementation example and does not work if copy-pasted
                        directly. You&apos;ll need to adapt imports, dependencies,
                        and integrate with your existing project structure.
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`const InteractiveButton = ({ children }) => (
  <button className="
    px-4 py-2
    bg-[--md-sys-color-primary]
    text-[--md-sys-color-on-primary]
    rounded
    font-medium
    transition-all
    duration-200
    hover:bg-[--md-sys-color-primary-hover]
    active:bg-[--md-sys-color-primary-pressed]
    focus:outline-none
    focus:ring-2
    focus:ring-[--md-sys-color-primary]
    focus:ring-offset-2
    disabled:opacity-50
    disabled:cursor-not-allowed
  ">
    {children}
  </button>
);`}
                      />
                    </div>
                    <div className="space-y-3 mt-6">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        Best Practices
                      </h4>
                      <ul className="space-y-3 text-[--md-sys-color-on-surface]">
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Provide clear visual feedback</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Use consistent transition durations</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>
                            Include focus states for keyboard navigation
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Handle loading and error states</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Performance Guidelines */}
          <section id="performance" className="mb-12">
            <SectionHeader title="Performance Guidelines" />
            <Card>
              <CardContent>
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      Code Optimization
                    </h3>
                    <div className="space-y-3">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        Component Optimization
                      </h4>
                      <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                        <strong>Note:</strong> This code snippet is an
                        implementation example and does not work if copy-pasted
                        directly. You&apos;ll need to adapt imports, dependencies,
                        and integrate with your existing project structure.
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`/* Good: Memoized component */
const ExpensiveComponent = React.memo(({ data }) => {
  const processedData = useMemo(() => {
    return data.map(item => ({
      ...item,
      processed: complexOperation(item)
    }));
  }, [data]);

  return (
    <div className="space-y-4">
      {processedData.map(item => (
        <div key={item.id} className="p-4 bg-[--md-sys-color-surface-container] rounded">
          {item.processed}
        </div>
      ))}
    </div>
  );
});

/* Good: Lazy loading */
const LazyComponent = React.lazy(() => import('./HeavyComponent'));

const App = () => (
  <Suspense fallback={<div>Loading...</div>}>
    <LazyComponent />
  </Suspense>
);`}
                      />
                    </div>
                    <div className="space-y-3 mt-6">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        Best Practices
                      </h4>
                      <ul className="space-y-3 text-[--md-sys-color-on-surface]">
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Use React.memo for expensive components</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Implement code splitting</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Optimize images and assets</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Use proper caching strategies</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                      Bundle Size
                    </h3>
                    <div className="space-y-3">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        Import Optimization
                      </h4>
                      <div className="mb-4 p-3 bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] rounded">
                        <strong>Note:</strong> This code snippet is an
                        implementation example and does not work if copy-pasted
                        directly. You&apos;ll need to adapt imports, dependencies,
                        and integrate with your existing project structure.
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`/* Good: Tree-shakeable imports */
import { Button } from '@components/Button';
import { useTheme } from '@hooks/useTheme';

/* Good: Dynamic imports */
const HeavyComponent = React.lazy(() => import('./HeavyComponent'));

/* Good: Selective imports */
import { map, filter } from 'lodash-es';

/* Bad: Avoid full imports */
import * as lodash from 'lodash';
import { Button, Card, Dialog } from '@components';`}
                      />
                    </div>
                    <div className="space-y-3 mt-6">
                      <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                        Best Practices
                      </h4>
                      <ul className="space-y-3 text-[--md-sys-color-on-surface]">
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Use tree-shakeable imports</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Implement code splitting</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Optimize third-party dependencies</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-[--md-sys-color-primary] mt-1">
                            •
                          </span>
                          <span>Use proper bundler configuration</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <PageNavigation
            previousPage={{
              title: "Dynamic Color",
              path: "/docs/customization/dynamic-color",
            }}
            nextPage={{
              title: "Accessibility",
              path: "/docs/development/accessibility",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default BestPractices;
