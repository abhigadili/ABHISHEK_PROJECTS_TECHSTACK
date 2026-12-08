import { AlertCircle, Droplet, Eye, Palette, Shield, Zap } from "lucide-react";
import React from "react";

import { CodeBlock } from "../components/CodeBlock";
import { ColorGroup } from "../components/ColorSwatch";
import { PageNavigation } from "../components/PageNavigation";

const CustomColors: React.FC = () => {
  const brandColors = [
    {
      name: "Primary Brand",
      value: "#FF8201",
      description: "Main brand color for key elements",
    },
    {
      name: "Secondary Brand",
      value: "#153E6E",
      description: "Supporting brand color",
    },
    {
      name: "Brand Accent",
      value: "#6B21A8",
      description: "Accent color for highlights",
    },
  ];

  const customStateColors = [
    {
      name: "Warning",
      value: "#FFA726",
      description: "Used for warning states",
    },
    {
      name: "Info",
      value: "#29B6F6",
      description: "Used for informational states",
    },
    {
      name: "Neutral",
      value: "#9E9E9E",
      description: "Used for neutral states",
    },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      <section className="space-y-8">
        <div className="flex items-center gap-4 mb-6">
          <Palette className="w-8 h-8 text-[--md-sys-color-primary]" />
          <h1 className="text-display-medium font-medium text-[--md-sys-color-primary]">
            Custom Colors
          </h1>
        </div>

        <div className="prose prose-lg text-[--md-sys-color-on-surface]">
          <p>
            Learn how to extend the ReactorCX color system with custom colors
            while maintaining consistency and accessibility. This guide shows
            how to integrate your brand colors and create custom color roles
            that work seamlessly with the existing system.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="bg-[--md-sys-color-surface-container] p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
            <div className="flex items-center gap-3 mb-4">
              <Droplet className="w-6 h-6 text-[--md-sys-color-primary]" />
              <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface]">
                Color Generation
              </h3>
            </div>
            <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
              Generate complete color schemes from your brand colors
            </p>
          </div>

          <div className="bg-[--md-sys-color-surface-container] p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
            <div className="flex items-center gap-3 mb-4">
              <Eye className="w-6 h-6 text-[--md-sys-color-primary]" />
              <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface]">
                Accessibility
              </h3>
            </div>
            <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
              Ensure custom colors meet accessibility standards
            </p>
          </div>

          <div className="bg-[--md-sys-color-surface-container] p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-6 h-6 text-[--md-sys-color-primary]" />
              <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface]">
                Theme Support
              </h3>
            </div>
            <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
              Custom colors that work in both light and dark themes
            </p>
          </div>
        </div>

        <div className="mt-12">
          <ColorGroup
            title="Brand Color Integration"
            description="How to integrate your brand colors into the Material Design 3 system."
            colors={brandColors}
          />
        </div>

        <div className="mt-12">
          <ColorGroup
            title="Custom State Colors"
            description="Additional state colors for specific feedback types."
            colors={customStateColors}
          />
        </div>

        <div className="mt-12 space-y-6">
          <h2 className="text-headline-medium font-semibold text-[--md-sys-color-on-surface]">
            Implementation Guide
          </h2>

          <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
            <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
              1. Define Custom Properties
            </h3>
            <CodeBlock
              language="css"
              code={`:root {
  /* Custom Brand Colors */
  --color-brand-primary: #FF8201;
  --color-brand-secondary: #153E6E;
  --color-brand-accent: #6B21A8;

  /* Custom State Colors */
  --color-warning: #FFA726;
  --color-warning-container: #FFF3E0;
  --color-on-warning: #FFFFFF;
  --color-on-warning-container: #7A4F00;

  --color-info: #29B6F6;
  --color-info-container: #E1F5FE;
  --color-on-info: #FFFFFF;
  --color-on-info-container: #01579B;
}`}
            />
          </div>

          <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
            <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
              2. Create Color Variants
            </h3>
            <CodeBlock
              language="typescript"
              code={`interface ColorVariants {
  main: string;
  light: string;
  dark: string;
  container: string;
  onContainer: string;
}

function generateColorVariants(baseColor: string): ColorVariants {
  return {
    main: baseColor,
    light: lighten(baseColor, 0.2),
    dark: darken(baseColor, 0.2),
    container: alpha(baseColor, 0.12),
    onContainer: darken(baseColor, 0.3)
  };
}`}
            />
          </div>

          <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
            <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
              3. Theme Integration
            </h3>
            <CodeBlock
              language="typescript"
              code={`// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        brand: {
          primary: 'var(--color-brand-primary)',
          secondary: 'var(--color-brand-secondary)',
          accent: 'var(--color-brand-accent)',
        },
        warning: {
          DEFAULT: 'var(--color-warning)',
          container: 'var(--color-warning-container)',
          on: 'var(--color-on-warning)',
          'on-container': 'var(--color-on-warning-container)',
        },
        info: {
          DEFAULT: 'var(--color-info)',
          container: 'var(--color-info-container)',
          on: 'var(--color-on-info)',
          'on-container': 'var(--color-on-info-container)',
        },
      },
    },
  },
}`}
            />
          </div>
        </div>

        <div className="mt-12 space-y-6">
          <h2 className="text-headline-medium font-semibold text-[--md-sys-color-on-surface]">
            Best Practices
          </h2>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
              <div className="flex items-center gap-3 mb-4">
                <Zap className="w-6 h-6 text-[--md-sys-color-secondary]" />
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
                  Color Selection
                </h3>
              </div>
              <ul className="space-y-2 text-[--md-sys-color-on-surface-variant]">
                <li>• Start with your primary brand color</li>
                <li>• Generate a complete color scheme</li>
                <li>• Include light and dark variants</li>
                <li>• Create container colors for backgrounds</li>
                <li>• Define on-colors for text and icons</li>
              </ul>
            </div>

            <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="w-6 h-6 text-[--md-sys-color-secondary]" />
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
                  Common Mistakes
                </h3>
              </div>
              <ul className="space-y-2 text-[--md-sys-color-on-surface-variant]">
                <li>• Using too many custom colors</li>
                <li>• Ignoring accessibility guidelines</li>
                <li>• Inconsistent naming conventions</li>
                <li>• Missing dark theme variants</li>
                <li>• Poor contrast ratios</li>
              </ul>
            </div>
          </div>

          <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
            <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
              Usage Examples
            </h3>
            <CodeBlock
              language="tsx"
              code={`// Using custom brand colors
<button className="text-white bg-rds-brand-primary hover:bg-rds-brand-primary/90">
  Primary Action
</button>

// Using custom state colors
<div className="bg-warning-container text-warning-on-container">
  <AlertCircle className="text-warning" />
  Warning Message
</div>

<div className="bg-info-container text-info-on-container">
  <Info className="text-info" />
  Information Message
</div>`}
            />
          </div>
        </div>

        <div className="mt-12 space-y-6">
          <h2 className="text-headline-medium font-semibold text-[--md-sys-color-on-surface]">
            Accessibility Checklist
          </h2>

          <div className="p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-[--md-sys-color-secondary-container] flex items-center justify-center">
                  <span className="text-[--md-sys-color-on-secondary-container] text-sm">
                    1
                  </span>
                </div>
                <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                  Contrast Ratios
                </h4>
              </div>
              <ul className="space-y-2 text-[--md-sys-color-on-surface-variant] ml-8">
                <li>• Normal text (14px): minimum 4.5:1 contrast ratio</li>
                <li>• Large text (18px+): minimum 3:1 contrast ratio</li>
                <li>• UI components: minimum 3:1 contrast ratio</li>
              </ul>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-[--md-sys-color-secondary-container] flex items-center justify-center">
                  <span className="text-[--md-sys-color-on-primary-container] text-sm">
                    2
                  </span>
                </div>
                <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                  Color Blindness
                </h4>
              </div>
              <ul className="space-y-2 text-[--md-sys-color-on-surface-variant] ml-8">
                <li>• Test with color blindness simulators</li>
                <li>• Use patterns or icons with color</li>
                <li>• Ensure information is not color-dependent</li>
              </ul>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-[--md-sys-color-secondary-container] flex items-center justify-center">
                  <span className="text-[--md-sys-color-on-primary-container] text-sm">
                    3
                  </span>
                </div>
                <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                  Theme Support
                </h4>
              </div>
              <ul className="space-y-2 text-[--md-sys-color-on-surface-variant] ml-8">
                <li>• Test colors in both light and dark themes</li>
                <li>• Adjust contrast for dark mode</li>
                <li>• Maintain readability across themes</li>
              </ul>
            </div>
          </div>
        </div>

        <PageNavigation
          previousPage={{
            title: "Color Schemes",
            path: "/docs/styles/color-schemes",
          }}
          nextPage={{
            title: "Logo Usage",
            path: "/docs/styles/logo-usage",
          }}
        />
      </section>
    </div>
  );
};

export default CustomColors;
