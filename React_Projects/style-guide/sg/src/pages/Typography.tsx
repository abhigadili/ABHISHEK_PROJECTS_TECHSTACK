import { Info, Type } from "lucide-react";
import React, { useState, useEffect } from "react";

import { BestPractices } from "../components/BestPractices";
import { CodeBlock } from "../components/CodeBlock";
import { Skeleton } from "../components/common/Skeleton";
import PageContainer from "../components/PageContainer";
import { PageNavigation } from "../components/PageNavigation";
import {
  Card,
  SectionHeader,
  Tooltip,
  Typography,
  TYPOGRAPHY_SPECS,
  type TypographyVariant,
} from "../index";

// Skeleton for Typography page
const TypographySkeleton: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      <section className="space-y-8">
        <div className="flex items-center gap-4">
          <Skeleton variant="rounded" width={48} height={48} />
          <div>
            <Skeleton variant="text" width={160} height={36} className="mb-2" />
            <Skeleton variant="text" width={500} height={20} />
          </div>
        </div>

        <Skeleton variant="text" width={220} height={32} className="mt-8" />

        {/* Typography Examples Card */}
        <Card className="p-6">
          <Skeleton variant="text" width={200} height={28} className="mb-4" />
          <div className="space-y-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton variant="text" width={120} height={16} />
                <Skeleton variant="text" width={`${40 + Math.random() * 40}%`} height={24 + i * 2} />
              </div>
            ))}
          </div>
        </Card>

        {/* Code Card */}
        <Card className="p-6">
          <Skeleton variant="text" width={280} height={28} className="mb-4" />
          <Skeleton variant="rounded" width="100%" height={100} className="mb-4" />
          <Skeleton variant="rounded" width="100%" height={200} />
        </Card>

        {/* Specs Table Card */}
        <Card className="p-6">
          <Skeleton variant="text" width={240} height={28} className="mb-4" />
          <Skeleton variant="rounded" width="100%" height={300} />
        </Card>

        <div className="flex justify-between">
          <Skeleton variant="rounded" width={180} height={48} />
          <Skeleton variant="rounded" width={180} height={48} />
        </div>
      </section>
    </div>
  );
};

const TypographyPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <TypographySkeleton />;
  }
  // Usage guidelines for each typography variant
  const usageGuidelines = {
    "display-large":
      "Use for the main page title or hero section. Largest text in the hierarchy.",
    "display-medium": "Use for major section headers or prominent page titles.",
    "headline-large":
      "Use for primary page headings and major content sections.",
    "headline-medium":
      "Use for secondary page headings and important content sections.",
    "headline-small": "Use for tertiary headings and subsection titles.",
    "title-large":
      "Use for card titles, dialog headers, and prominent UI elements.",
    "title-medium":
      "Use for form labels, navigation items, and medium-priority headings.",
    "title-small":
      "Use for small headings, list titles, and minor UI elements.",
    "label-large": "Use for prominent labels, buttons, and important UI text.",
    "label-medium":
      "Use for standard labels, form fields, and navigation items.",
    "label-small": "Use for small labels, captions, and secondary UI text.",
    "body-large":
      "Use for main content text, paragraphs, and primary reading material.",
    "body-medium":
      "Use for secondary content, descriptions, and supporting text.",
    "body-small":
      "Use for fine print, footnotes, and supplementary information.",
  };

  const tailwindUtilities = [
    {
      category: "Font Size",
      description: "Control the font size of text",
      classes: [
        {
          name: "text-xs",
          output: "0.75rem (12px)",
          example: "Extra small text",
        },
        { name: "text-body-small", output: "0.875rem (14px)", example: "Small text" },
        { name: "text-base", output: "1rem (16px)", example: "Base text" },
        { name: "text-lg", output: "1.125rem (18px)", example: "Large text" },
        {
          name: "text-xl",
          output: "1.25rem (20px)",
          example: "Extra large text",
        },
        { name: "text-2xl", output: "1.5rem (24px)", example: "XX large text" },
      ],
    },
    {
      category: "Font Weight",
      description: "Control the font weight of text",
      classes: [
        { name: "font-light", output: "300", example: "Light weight text" },
        { name: "font-normal", output: "400", example: "Normal weight text" },
        { name: "font-medium", output: "500", example: "Medium weight text" },
        {
          name: "font-semibold",
          output: "600",
          example: "Semibold weight text",
        },
        { name: "font-bold", output: "700", example: "Bold weight text" },
      ],
    },
    {
      category: "Line Height",
      description: "Control the line height of text",
      classes: [
        { name: "leading-none", output: "1", example: "Compact text" },
        { name: "leading-tight", output: "1.25", example: "Tight text" },
        { name: "leading-normal", output: "1.5", example: "Normal text" },
        { name: "leading-relaxed", output: "1.625", example: "Relaxed text" },
        { name: "leading-loose", output: "2", example: "Loose text" },
      ],
    },
    {
      category: "Letter Spacing",
      description: "Control the letter spacing of text",
      classes: [
        {
          name: "tracking-tighter",
          output: "-0.05em",
          example: "Tighter text",
        },
        { name: "tracking-normal", output: "0", example: "Normal text" },
        { name: "tracking-wide", output: "0.025em", example: "Wide text" },
        { name: "tracking-wider", output: "0.05em", example: "Wider text" },
        { name: "tracking-widest", output: "0.1em", example: "Widest text" },
      ],
    },
  ];

  return (
    <PageContainer
      title="Typography"
      description="ReactorCX uses Inter for all UI text, following Material 3 type scale and class naming conventions."
      icon={<Type className="w-8 h-8 text-[--md-sys-color-primary]" />}
    >
      {/* Typography Reference */}
      <section className="space-y-8">
        <h2 className="text-headline-medium font-semibold text-[--md-sys-color-on-surface]">
          Typography Reference
        </h2>

        {/* Visual Examples */}
        <Card className="p-6 bg-[--md-sys-color-surface-container] rounded-xl shadow border border-[--md-sys-color-outline-variant]">
          <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
            All Typography Variants
          </h3>
          <div className="space-y-4">
            {Object.entries(TYPOGRAPHY_SPECS).map(([variant, spec]) => (
              <div key={variant} className="flex items-center gap-4">
                <div className="w-36 text-label-small text-[--md-sys-color-on-surface-variant] font-mono flex items-center gap-2">
                  {variant}
                  <Tooltip
                    title={
                      usageGuidelines[variant as keyof typeof usageGuidelines]
                    }
                  >
                    <Info className="w-3 h-3 text-[--md-sys-color-on-surface-variant] cursor-help" />
                  </Tooltip>
                </div>
                <Typography
                  variant={variant as TypographyVariant}
                  as={spec.tag as any}
                >
                  {spec.example}
                </Typography>
              </div>
            ))}
          </div>
        </Card>

        {/* Comprehensive Code Snippet */}
        <Card className="p-6 bg-[--md-sys-color-surface-container] rounded-xl shadow border border-[--md-sys-color-outline-variant]">
          <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
            Complete Typography Implementation
          </h3>

          <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
            Add these imports at the top of your <code>App.tsx</code> page:
          </div>
          <CodeBlock
            language="tsx"
            code={`import { Typography } from '@lm-org/rds';`}
          />

          <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
            Add this code inside your page, between the{" "}
            <code>&lt;ThemeProvider&gt;</code> tags:
          </div>
          <CodeBlock
            language="tsx"
            code={Object.entries(TYPOGRAPHY_SPECS)
              .map(
                ([variant, spec]) =>
                  `{/* ${spec.label} */}\n<Typography variant="${variant}" as="${spec.tag}">${spec.example}</Typography>`
              )
              .join("\n\n")}
          />
        </Card>

        {/* Typography Specifications Table */}
        <Card className="p-6 bg-[--md-sys-color-surface-container] rounded-xl shadow border border-[--md-sys-color-outline-variant]">
          <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
            Typography Specifications
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[--md-sys-color-outline-variant]">
                  <th className="text-left py-2 font-medium text-[--md-sys-color-on-surface]">
                    Variant
                  </th>
                  <th className="text-left py-2 font-medium text-[--md-sys-color-on-surface]">
                    Usage
                  </th>
                  <th className="text-left py-2 font-medium text-[--md-sys-color-on-surface]">
                    Tag
                  </th>
                  <th className="text-left py-2 font-medium text-[--md-sys-color-on-surface]">
                    Size
                  </th>
                  <th className="text-left py-2 font-medium text-[--md-sys-color-on-surface]">
                    Weight
                  </th>
                  <th className="text-left py-2 font-medium text-[--md-sys-color-on-surface]">
                    Line Height
                  </th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(TYPOGRAPHY_SPECS).map(([variant, spec]) => (
                  <tr
                    key={variant}
                    className="border-b border-[--md-sys-color-outline-variant]"
                  >
                    <td className="py-2 font-mono text-[--md-sys-color-primary]">
                      {variant}
                    </td>
                    <td className="py-2 text-[--md-sys-color-on-surface-variant] max-w-xs">
                      <span className="text-xs leading-relaxed">
                        {
                          usageGuidelines[
                            variant as keyof typeof usageGuidelines
                          ]
                        }
                      </span>
                    </td>
                    <td className="py-2 text-[--md-sys-color-on-surface-variant]">
                      {spec.tag}
                    </td>
                    <td className="py-2 text-[--md-sys-color-on-surface-variant]">
                      {spec.size}
                    </td>
                    <td className="py-2 text-[--md-sys-color-on-surface-variant]">
                      {spec.weight}
                    </td>
                    <td className="py-2 text-[--md-sys-color-on-surface-variant]">
                      {spec.lineHeight}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* Advanced: Tailwind Utilities (optional, at bottom) */}
      <section className="mt-16">
        <h2 className="text-headline-medium font-semibold text-[--md-sys-color-on-surface] mb-6">
          Advanced: Tailwind Utilities
        </h2>
        <p className="text-[--md-sys-color-on-surface-variant] mb-8">
          You can further customize typography using Tailwind CSS utilities for
          font size, weight, line height, and letter spacing with Inter.
        </p>
        <div className="space-y-12">
          {tailwindUtilities.map((utility, index) => (
            <Card
              key={index}
              className="p-6 bg-[--md-sys-color-surface-container] rounded-xl shadow border border-[--md-sys-color-outline-variant]"
            >
              <div className="mb-6">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-2">
                  {utility.category}
                </h3>
                <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                  {utility.description}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {utility.classes.map((cls, i) => (
                  <div
                    key={i}
                    className="bg-[--md-sys-color-surface-container-high] p-4 rounded border border-[--md-sys-color-outline-variant]"
                  >
                    <div className="mb-3">
                      <p className="text-[--md-sys-color-primary] font-mono text-body-small font-medium mb-1">
                        {cls.name}
                      </p>
                      <p className="text-[--md-sys-color-on-surface-variant] text-xs">
                        {cls.output}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-[--md-sys-color-outline-variant]">
                      <p
                        className={`${cls.name} text-[--md-sys-color-on-surface] font-['Inter']`}
                      >
                        {cls.example}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>
      {/* Best Practices */}
      <section id="best-practices" className="mb-12">
        <SectionHeader
          title="Best Practices"
          description="Guidelines for implementing typography with proper accessibility and user experience."
        />
        <BestPractices
          doItems={[
            { text: "Use the appropriate typography variant for the content" },
            { text: "Ensure proper color contrast for text and background" },
            { text: "Use appropriate line height for readability" },
          ]}
          dontItems={[
            { text: "Use inconsistent typography across the app" },
            { text: "Overcrowd typography" },
            { text: "Use low-resolution images" },
            { text: "Neglect mobile optimization" },
          ]}
        />
      </section>
      <PageNavigation
        previousPage={{
          title: "Logo Usage",
          path: "/docs/styles/logo-usage",
        }}
        nextPage={{
          title: "Icons",
          path: "/docs/styles/icons",
        }}
      />
    </PageContainer>
  );
};

export default TypographyPage;
