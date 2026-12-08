import { Circle, Layers, Moon, Sun } from "lucide-react";
import React, { useState, useEffect } from "react";

import { AccessibilitySection } from "../components/AccessibilitySection";
import { BestPractices } from "../components/BestPractices";
import { ColorGroup } from "../components/ColorSwatch";
import { Card } from "../components/common/Card/Card";
import { SectionHeader } from "../components/common/SectionHeader";
import { Skeleton } from "../components/common/Skeleton";
import { PageNavigation } from "../components/PageNavigation";

// Skeleton for ColorRoles page
const ColorRolesSkeleton: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      <section className="space-y-8">
        {/* Page Header */}
        <div className="flex items-center gap-4 mb-6">
          <Skeleton variant="circular" width={32} height={32} />
          <Skeleton variant="text" width={180} height={40} />
        </div>

        {/* Info Boxes */}
        <div className="p-4 mb-6 rounded border-l-4 border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container]">
          <Skeleton variant="text" width={200} height={20} className="mb-2" />
          <Skeleton variant="text" width="95%" height={16} />
          <Skeleton variant="text" width="85%" height={16} />
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-[--md-sys-color-surface-container] p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
              <div className="flex items-center gap-3 mb-4">
                <Skeleton variant="circular" width={24} height={24} />
                <Skeleton variant="text" width={100} height={24} />
              </div>
              <Skeleton variant="text" width="90%" height={16} />
            </div>
          ))}
        </div>

        {/* Color Sections */}
        {[1, 2, 3, 4, 5].map((section) => (
          <div key={section} className="mt-12">
            <Skeleton variant="text" width={180} height={28} className="mb-2" />
            <Skeleton variant="text" width="70%" height={18} className="mb-4" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i}>
                  <Skeleton variant="rounded" width="100%" height={64} className="mb-2" />
                  <Skeleton variant="text" width="80%" height={14} />
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Navigation */}
        <div className="flex justify-between">
          <Skeleton variant="rounded" width={180} height={48} />
          <Skeleton variant="rounded" width={180} height={48} />
        </div>
      </section>
    </div>
  );
};

const ColorRoles: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <ColorRolesSkeleton />;
  }
  const primaryColors = [
    {
      name: "Primary",
      value: "--md-sys-color-primary",
      description: "Main brand color for key interactive elements",
    },
    {
      name: "On Primary",
      value: "--md-sys-color-on-primary",
      description: "Text and icons that appear on primary color",
    },
    {
      name: "Primary Container",
      value: "--md-sys-color-primary-container",
      description: "Alternative container color for primary elements",
    },
    {
      name: "On Primary Container",
      value: "--md-sys-color-on-primary-container",
      description: "Text and icons for primary container elements",
    },
  ];

  const secondaryColors = [
    {
      name: "Secondary",
      value: "--md-sys-color-secondary",
      description:
        "Secondary brand color – used for less prominent interactive elements",
    },
    {
      name: "On Secondary",
      value: "--md-sys-color-on-secondary",
      description: "Text and icons that appear on secondary color",
    },
    {
      name: "Secondary Container",
      value: "--md-sys-color-secondary-container",
      description: "Alternative container for secondary elements",
    },
    {
      name: "On Secondary Container",
      value: "--md-sys-color-on-secondary-container",
      description: "Text and icons for secondary container elements",
    },
  ];

  const surfaceColors = [
    {
      name: "Surface",
      value: "--md-sys-color-surface",
      description: "Main background color for pages",
    },
    {
      name: "On Surface",
      value: "--md-sys-color-on-surface",
      description: "Primary content color for text and icons",
    },
  ];

  const containerColors = [
    {
      name: "Surface Container Lowest",
      value: "--md-sys-color-surface-container-lowest",
      description: "Base layer container color",
    },
    {
      name: "Surface Container Low",
      value: "--md-sys-color-surface-container-low",
      description: "Slightly elevated container color",
    },
    {
      name: "Surface Container",
      value: "--md-sys-color-surface-container",
      description: "Standard container color",
    },
    {
      name: "Surface Container High",
      value: "--md-sys-color-surface-container-high",
      description: "Higher elevation container color",
    },
    {
      name: "Surface Container Highest",
      value: "--md-sys-color-surface-container-highest",
      description: "Highest elevation container color",
    },
  ];

  const stateColors = [
    {
      name: "Error",
      value: "--md-sys-color-error",
      description: "Used for error states and destructive actions",
    },
    {
      name: "On Error",
      value: "--md-sys-color-on-error",
      description: "Text and icons for error states",
    },
    {
      name: "Error Container",
      value: "--md-sys-color-error-container",
      description: "Container color for error elements",
    },
    {
      name: "Success",
      value: "--md-sys-color-success",
      description: "Used for success states and confirmations",
    },
    {
      name: "On Success",
      value: "--md-sys-color-on-success",
      description: "Text and icons for success states",
    },
    {
      name: "Success Container",
      value: "--md-sys-color-success-container",
      description: "Container color for success elements",
    },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      <section className="space-y-8">
        <div className="flex items-center gap-4 mb-6">
          <Circle className="w-8 h-8 text-rds-primary" />
          <h1 className="text-display-medium font-medium text-rds-on-surface">Color Roles</h1>
        </div>

        <div className="p-4 mb-6 rounded border-l-4 border-rds-primary bg-rds-surface-container">
          <strong className="block text-rds-primary mb-1">
            Brand Color Consistency
          </strong>
          <p className="text-rds-on-surface-variant">
            <span className="font-semibold">
              The <code>primary</code> color is always the brand color (
              <span className="text-rds-primary">#153e6e</span>) in both light and
              dark themes.
            </span>{" "}
            Only supporting roles (such as <code>primary-container</code>,{" "}
            <code>on-primary</code>, etc.) adapt for accessibility and contrast.
            This ensures brand consistency across all modes.
          </p>
        </div>

        <div className="p-4 mb-6 rounded border-l-4 border-rds-primary bg-rds-primary-container text-rds-on-primary-container">
          <strong className="block mb-1">CSS Variables in Tailwind CSS</strong>
          <p className="mb-3">
            <span className="font-semibold">Important:</span> When using our CSS
            variables in Tailwind CSS classes, use the correct syntax to avoid
            errors.
          </p>
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <span className="text-[--md-sys-color-error] font-bold mt-1">
                ✗
              </span>
              <code className="text-[--md-sys-color-error] bg-[--md-sys-color-error-container] px-2 py-1 rounded">
                bg-[var(--md-sys-color-primary)]
              </code>
              <span className="text-rds-on-secondary-container mt-1">
                - This will NOT work in Tailwind
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[--md-sys-color-success] font-bold mt-1">
                ✓
              </span>
              <code className="text-[--md-sys-color-on-success-container] bg-[--md-sys-color-success-container] px-2 py-1 rounded">
                bg-[--md-sys-color-primary]
              </code>
              <span className="text-rds-on-secondary-container mt-1">
                - This is the correct Tailwind syntax
              </span>
            </div>
          </div>
          <p className="mt-3 text-body-small text-rds-on-secondary-container">
            <strong>Note:</strong> While{" "}
            <code>var(--md-sys-color-primary)</code> works in plain CSS,
            Tailwind requires the direct variable name{" "}
            <code>--md-sys-color-primary</code> within square brackets for
            arbitrary value syntax.
          </p>
        </div>

        <div className="prose prose-lg text-rds-on-surface">
          <p>
            Color roles define how colors are used throughout the interface.
            Each role serves a specific purpose and helps maintain consistency
            while creating meaningful relationships between elements.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-rds-surface-container p-6 rounded-xl border border-rds-outline-variant">
            <div className="flex items-center gap-3 mb-4">
              <Layers className="w-6 h-6 text-rds-primary" />
              <h3 className="text-title-large font-semibold text-rds-on-surface">
                Hierarchy
              </h3>
            </div>
            <p className="text-rds-on-surface-variant">
              Colors establish visual hierarchy and guide user attention
            </p>
          </div>

          <div className="bg-rds-surface-container p-6 rounded-xl border border-rds-outline-variant">
            <div className="flex items-center gap-3 mb-4">
              <Sun className="w-6 h-6 text-rds-primary" />
              <h3 className="text-title-large font-semibold text-rds-on-surface">
                Light Theme
              </h3>
            </div>
            <p className="text-rds-on-surface-variant">
              Color roles adapt for optimal visibility in light mode
            </p>
          </div>

          <div className="bg-rds-surface-container p-6 rounded-xl border border-rds-outline-variant">
            <div className="flex items-center gap-3 mb-4">
              <Moon className="w-6 h-6 text-rds-primary" />
              <h3 className="text-title-large font-semibold text-rds-on-surface">
                Dark Theme
              </h3>
            </div>
            <p className="text-rds-on-surface-variant">
              Colors adjust automatically for dark mode contexts
            </p>
          </div>
        </div>

        <div className="mt-12">
          <ColorGroup
            title="Primary Colors"
            description="Primary colors are used for key interactive elements and brand identity."
            colors={primaryColors}
          />
        </div>

        <div className="mt-12">
          <ColorGroup
            title="Secondary Colors"
            description="Secondary colors complement the primary palette and are used for less prominent elements."
            colors={secondaryColors}
          />
        </div>

        <div className="mt-12">
          <ColorGroup
            title="Surface Colors"
            description="Surface colors define the various background layers in the interface."
            colors={surfaceColors}
          />
        </div>

        <div className="mt-12">
          <ColorGroup
            title="Container Colors"
            description="Container colors provide distinct surfaces for content organization."
            colors={containerColors}
          />
        </div>

        <div className="mt-12">
          <ColorGroup
            title="State Colors"
            description="State colors communicate status, feedback, and system states."
            colors={stateColors}
          />
        </div>

        {/* Best Practices */}
        <section id="best-practices" className="mb-12">
          <SectionHeader
            title="Best Practices"
            description="Guidelines for implementing color roles with proper accessibility and user experience."
          />
          <BestPractices
            doItems={[
              { text: "Use primary colors for main actions and emphasis" },
              { text: "Use secondary colors for supporting elements" },
              { text: "Maintain consistent surface hierarchy" },
              { text: "Use state colors appropriately for feedback" },
              { text: "Consider color contrast for accessibility" },
            ]}
            dontItems={[
              { text: "Use inconsistent color roles across the app" },
              { text: "Overcrowd color roles" },
              { text: "Forget loading states" },
              { text: "Use low-resolution images" },
              { text: "Neglect mobile optimization" },
            ]}
          />
        </section>

        <PageNavigation
          previousPage={{
            title: "Color System",
            path: "/docs/styles/color-system",
          }}
          nextPage={{
            title: "Color Schemes",
            path: "/docs/styles/color-schemes",
          }}
        />
      </section>
    </div>
  );
};

export default ColorRoles;
