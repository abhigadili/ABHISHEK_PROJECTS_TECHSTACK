import { Droplet, Moon, Palette, Sun } from "lucide-react";
import React, { useState, useEffect } from "react";

import { CodeBlock } from "../components/CodeBlock";
import { ColorGroup } from "../components/ColorSwatch";
import { Card } from "../components/common/Card/Card";
import { Skeleton } from "../components/common/Skeleton";
import { PageHeader } from "../components/PageHeader";
import { PageNavigation } from "../components/PageNavigation";
import { SectionHeader } from "../components/SectionHeader";

// Skeleton for ColorSystemOverview page
const ColorSystemOverviewSkeleton: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      <section className="space-y-8">
        <div className="flex items-center gap-4">
          <Skeleton variant="rounded" width={48} height={48} />
          <Skeleton variant="text" width={180} height={40} />
        </div>
        <Skeleton variant="text" width="100%" height={24} />
        <Skeleton variant="text" width="90%" height={24} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <Skeleton variant="circular" width={24} height={24} />
                <Skeleton variant="text" width={120} height={24} />
              </div>
              <Skeleton variant="text" width="90%" height={18} />
            </Card>
          ))}
        </div>
        {[1, 2].map((section) => (
          <div key={section} className="mt-12">
            <Skeleton variant="text" width={180} height={28} className="mb-4" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i}>
                  <Skeleton variant="rounded" width="100%" height={80} className="mb-2" />
                  <Skeleton variant="text" width="80%" height={16} />
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="flex justify-between">
          <Skeleton variant="rounded" width={180} height={48} />
          <Skeleton variant="rounded" width={180} height={48} />
        </div>
      </section>
    </div>
  );
};

const ColorSystemOverview: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <ColorSystemOverviewSkeleton />;
  }

  const primaryColors = [
    {
      name: "Primary",
      value: "#FF8201",
      description: "Main brand color for key elements",
    },
    {
      name: "Primary Container",
      value: "#FFDCC3",
      description: "Container color for primary elements",
    },
    {
      name: "On Primary",
      value: "#FFFFFF",
      description: "Text and icons on primary color",
    },
    {
      name: "Secondary",
      value: "#153E6E",
      description: "ReactorCX Navy – supporting brand color",
    },
  ];

  const surfaceColors = [
    {
      name: "Surface",
      value: "#FFFBFE",
      description: "Main surface color",
    },
    {
      name: "Surface Container",
      value: "#F3EDF7",
      description: "Container background color",
    },
    {
      name: "Surface Container High",
      value: "#ECE6F0",
      description: "Elevated container color",
    },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      <section className="space-y-8">
        <PageHeader
          title="Color System"
          icon={<Palette className="w-8 h-8" />}
        />

        <p className="text-lg text-[--md-sys-color-on-surface]">
          Our color system is built on Material Design 3 principles, providing a
          comprehensive set of colors that work together to create consistent,
          accessible, and beautiful interfaces. The system is designed to
          support both light and dark themes while maintaining brand
          consistency.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Droplet className="w-6 h-6 text-[--md-sys-color-primary]" />
              <h3 className="text-title-large font-semibold">Color Roles</h3>
            </div>
            <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
              Semantic color assignments that maintain consistency across the
              interface
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Sun className="w-6 h-6 text-[--md-sys-color-primary]" />
              <h3 className="text-title-large font-semibold">Light Theme</h3>
            </div>
            <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
              Optimized colors for light mode interfaces
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Moon className="w-6 h-6 text-[--md-sys-color-primary]" />
              <h3 className="text-title-large font-semibold">Dark Theme</h3>
            </div>
            <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
              Carefully adjusted colors for dark mode experiences
            </p>
          </Card>
        </div>

        <div className="mt-12">
          <ColorGroup
            title="Primary Colors"
            description="The primary colors form the foundation of our brand identity and are used for key interactive elements."
            colors={primaryColors}
          />
        </div>

        <div className="mt-12">
          <ColorGroup
            title="Surface Colors"
            description="Surface colors define the various background layers in the interface."
            colors={surfaceColors}
          />
        </div>

        <div className="mt-12 space-y-6">
          <SectionHeader title="Implementation" />

          <Card className="p-6">
            <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
              Tailwind CSS Usage
            </h3>
            <CodeBlock
              language="tsx"
              code={`// Using color tokens in your components
<button className="bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary]">
  Primary Button
</button>

<div className="bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface]">
  Surface Container
</div>`}
            />
          </Card>

          <Card className="p-6">
            <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
              CSS Variables
            </h3>
            <CodeBlock
              language="css"
              code={`:root {
  --md-sys-color-primary: #FF8201;
  --md-sys-color-on-primary: #FFFFFF;
  --md-sys-color-primary-container: #FFDCC3;
  --md-sys-color-on-primary-container: #2B1700;
  /* ... other color tokens */
}`}
            />
          </Card>
        </div>

        <PageNavigation
          previousPage={{
            title: "Quick Start",
            path: "/docs/getting-started/quick-start",
          }}
          nextPage={{
            title: "Color Roles",
            path: "/docs/styles/color-roles",
          }}
        />
      </section>
    </div>
  );
};

export default ColorSystemOverview;
