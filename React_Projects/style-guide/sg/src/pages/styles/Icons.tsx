import { Check, ExternalLink, Heart, Image, Search } from "lucide-react";
import React, { useState, useEffect } from "react";

import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Card } from "../../components/common/Card/Card";
import { SectionHeader } from "../../components/common/SectionHeader";
import { Skeleton } from "../../components/common/Skeleton";
import PageContainer from "../../components/PageContainer";
import { PageNavigation } from "../../components/PageNavigation";

// Skeleton for Icons page
const IconsSkeleton: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      <section className="space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Skeleton variant="rounded" width={32} height={32} />
          <div>
            <Skeleton variant="text" width={100} height={36} className="mb-2" />
            <Skeleton variant="text" width={450} height={20} />
          </div>
        </div>

        {/* Overview Section */}
        <Skeleton variant="text" width={120} height={32} />
        <Card className="p-6 border border-[--md-sys-color-outline-variant]">
          <Skeleton variant="text" width="90%" height={20} className="mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-4 bg-[--md-sys-color-surface-container-high] rounded">
                <Skeleton variant="text" width={140} height={20} className="mb-2" />
                <Skeleton variant="text" width="90%" height={16} />
              </div>
            ))}
          </div>
        </Card>

        {/* Browse Icons Section */}
        <Skeleton variant="text" width={140} height={32} />
        <Card className="p-6 border border-[--md-sys-color-outline-variant]">
          <div className="text-center space-y-4">
            <Skeleton variant="circular" width={48} height={48} className="mx-auto" />
            <Skeleton variant="text" width={200} height={28} className="mx-auto" />
            <Skeleton variant="text" width={350} height={20} className="mx-auto" />
            <Skeleton variant="rounded" width={180} height={44} className="mx-auto" />
          </div>
        </Card>

        {/* Implementation Section */}
        <Skeleton variant="text" width={160} height={32} />
        <Card className="p-6 border border-[--md-sys-color-outline-variant]">
          <Skeleton variant="text" width={120} height={24} className="mb-3" />
          <Skeleton variant="rounded" width="100%" height={150} className="mb-6" />
          <Skeleton variant="text" width={140} height={24} className="mb-3" />
          <Skeleton variant="rounded" width="100%" height={180} />
        </Card>

        {/* Usage Guidelines */}
        <Skeleton variant="text" width={180} height={32} />
        <Card className="p-6 border border-[--md-sys-color-outline-variant]">
          <Skeleton variant="text" width={140} height={24} className="mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4 items-center">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton variant="circular" width={24 + i * 4} height={24 + i * 4} />
                  <Skeleton variant="text" width={100} height={16} />
                </div>
              ))}
            </div>
            <Skeleton variant="rounded" width="100%" height={200} />
          </div>
        </Card>

        {/* Best Practices */}
        <div>
          <Skeleton variant="text" width={160} height={28} className="mb-4" />
          <Skeleton variant="rounded" width="100%" height={200} />
        </div>

        {/* Navigation */}
        <div className="flex justify-between">
          <Skeleton variant="rounded" width={180} height={48} />
          <Skeleton variant="rounded" width={180} height={48} />
        </div>
      </section>
    </div>
  );
};

const Icons: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <IconsSkeleton />;
  }

  return (
    <PageContainer
      title="Icons"
      description="ReactorCX uses Lucide React icons, providing a comprehensive set of beautiful, customizable icons that follow consistent design principles."
      icon={<Image className="w-8 h-8 text-[--md-sys-color-primary]" />}
    >
      {/* Overview Section */}
      <section className="space-y-8 font-['Inter']">
        <h2 className="text-headline-medium font-semibold text-[--md-sys-color-on-surface]">
          Overview
        </h2>
        <Card className="p-6 bg-[--md-sys-color-surface-container] rounded-xl shadow border border-[--md-sys-color-outline-variant] font-['Inter']">
          <div className="space-y-4">
            <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
              Lucide React provides a comprehensive icon library with over 1000+
              icons. Each icon is designed to be simple, consistent, and
              accessible. Icons are available as React components and can be
              easily customized with size, color, and stroke width.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-[--md-sys-color-surface-container-high] rounded">
                <h3 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-2">
                  Consistent Design
                </h3>
                <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                  All icons follow the same design principles for visual
                  consistency
                </p>
              </div>
              <div className="p-4 bg-[--md-sys-color-surface-container-high] rounded">
                <h3 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-2">
                  Customizable
                </h3>
                <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                  Easy to customize size, color, and stroke width with props
                </p>
              </div>
              <div className="p-4 bg-[--md-sys-color-surface-container-high] rounded">
                <h3 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-2">
                  Accessible
                </h3>
                <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                  Built with accessibility in mind, supporting screen readers
                </p>
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* Browse Icons Section */}
      <section className="space-y-8 font-['Inter']">
        <h2 className="text-headline-medium font-semibold text-[--md-sys-color-on-surface]">
          Browse Icons
        </h2>
        <Card className="p-6 bg-[--md-sys-color-surface-container] rounded-xl shadow border border-[--md-sys-color-outline-variant] font-['Inter']">
          <div className="text-center space-y-4">
            <div className="flex justify-center mb-4">
              <ExternalLink className="w-12 h-12 text-[--md-sys-color-primary]" />
            </div>
            <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
              Find Your Perfect Icons
            </h3>
            <p className="text-[--md-sys-color-on-surface-variant] max-w-2xl mx-auto">
              Browse the complete collection of over 1000+ Lucide icons. Search,
              filter, and preview icons to find the perfect ones for your
              project.
            </p>
            <a
              href="https://lucide.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary] rounded hover:bg-[--md-sys-color-primary-container] hover:text-[--md-sys-color-on-primary-container] transition-colors font-medium"
            >
              Browse Lucide Icons
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </Card>
      </section>

      {/* Implementation */}
      <section className="space-y-8 font-['Inter']">
        <h2 className="text-headline-medium font-semibold text-[--md-sys-color-on-surface]">
          Implementation
        </h2>
        <Card className="p-6 bg-[--md-sys-color-surface-container] rounded-xl shadow border border-[--md-sys-color-outline-variant] font-['Inter']">
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-3">
                Basic Usage
              </h3>
              <CodeBlock
                language="tsx"
                code={`import { Search, Settings, Heart } from 'lucide-react';

function MyComponent() {
  return (
    <div>
      <Search className="w-5 h-5" />
      <Settings className="w-5 h-5 text-[--md-sys-color-primary]" />
      <Heart className="w-5 h-5 text-[--md-sys-color-error]" />
    </div>
  );
}`}
              />
            </div>

            <div>
              <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-3">
                Available Props
              </h3>
              <CodeBlock
                language="tsx"
                code={`<Search 
  className="w-5 h-5"           // Size and styling
  color="currentColor"          // Icon color
  strokeWidth={2}               // Stroke width (1-3)
  fill="none"                   // Fill style
  strokeLinecap="round"         // Line cap style
  strokeLinejoin="round"        // Line join style
/>`}
              />
            </div>
          </div>
        </Card>
      </section>

      {/* Usage Guidelines */}
      <section className="space-y-8 font-['Inter']">
        <h2 className="text-headline-medium font-semibold text-[--md-sys-color-on-surface]">
          Usage Guidelines
        </h2>

        {/* Size Variations */}
        <Card className="p-6 bg-[--md-sys-color-surface-container] rounded-xl shadow border border-[--md-sys-color-outline-variant] font-['Inter']">
          <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
            Size Variations
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4 items-center justify-center">
              <div className="flex items-center gap-4">
                <Search className="w-4 h-4 text-[--md-sys-color-on-surface]" />
                <span className="text-body-small text-[--md-sys-color-on-surface-variant]">
                  Small (16px)
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Search className="w-5 h-5 text-[--md-sys-color-on-surface]" />
                <span className="text-body-small text-[--md-sys-color-on-surface-variant]">
                  Default (20px)
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Search className="w-6 h-6 text-[--md-sys-color-on-surface]" />
                <span className="text-body-small text-[--md-sys-color-on-surface-variant]">
                  Large (24px)
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Search className="w-8 h-8 text-[--md-sys-color-on-surface]" />
                <span className="text-body-small text-[--md-sys-color-on-surface-variant]">
                  Extra Large (32px)
                </span>
              </div>
            </div>
            <div>
              <CodeBlock
                language="tsx"
                code={`{/* Small Icons (16px) */}
<Search className="w-4 h-4" />

{/* Default Icons (20px) */}
<Search className="w-5 h-5" />

{/* Large Icons (24px) */}
<Search className="w-6 h-6" />

{/* Extra Large Icons (32px) */}
<Search className="w-8 h-8" />`}
              />
            </div>
          </div>
        </Card>

        {/* Color Variations */}
        <Card className="p-6 bg-[--md-sys-color-surface-container] rounded-xl shadow border border-[--md-sys-color-outline-variant] font-['Inter']">
          <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
            Color Variations
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-wrap gap-4 items-center justify-center">
              <Heart className="w-6 h-6 text-[--md-sys-color-on-surface]" />
              <Heart className="w-6 h-6 text-[--md-sys-color-primary]" />
              <Heart className="w-6 h-6 text-[--md-sys-color-secondary]" />
              <Heart className="w-6 h-6 text-[--md-sys-color-error]" />
              <Check className="w-6 h-6 text-[--md-sys-color-tertiary]" />
            </div>
            <div>
              <CodeBlock
                language="tsx"
                code={`{/* Default color */}
<Heart className="w-5 h-5 text-[--md-sys-color-on-surface]" />

{/* Primary color */}
<Heart className="w-5 h-5 text-[--md-sys-color-primary]" />

{/* Secondary color */}
<Heart className="w-5 h-5 text-[--md-sys-color-secondary]" />

{/* Error color */}
<Heart className="w-5 h-5 text-[--md-sys-color-error]" />

{/* Success color */}
<Check className="w-5 h-5 text-[--md-sys-color-tertiary]" />`}
              />
            </div>
          </div>
        </Card>
      </section>

            {/* Best Practices */}
            <section id="best-practices" className="mb-12">
        <SectionHeader
          title="Best Practices"
          description="Guidelines for implementing icons with proper accessibility and user experience."
        />
        <BestPractices
          doItems={[
            { text: "Use the appropriate icon for the content" },
            { text: "Ensure proper color contrast for icon and background" },
            { text: "Use appropriate icon size for readability" },
          ]}
          dontItems={[
            { text: "Use inconsistent icons across the app" },
            { text: "Overcrowd icons" },
            { text: "Neglect mobile optimization" },
            { text: "Use unclear or ambiguous icon" }
          ]}
        />
      </section>

      <PageNavigation
        previousPage={{
          title: "Typography",
          path: "/docs/styles/typography",
        }}
        nextPage={{
          title: "Layout",
          path: "/docs/styles/layout",
        }}
      />
    </PageContainer>
  );
};

export default Icons;
