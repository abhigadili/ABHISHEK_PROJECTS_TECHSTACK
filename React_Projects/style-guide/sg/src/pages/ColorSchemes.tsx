import { Check, Circle, Copy } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Tooltip } from "../components/common/Tooltip/Tooltip";

import { BestPractices } from "../components/BestPractices";
import { Card } from "../components/common/Card/Card";
import { SectionHeader } from "../components/common/SectionHeader";
import { Skeleton } from "../components/common/Skeleton";
import { PageNavigation } from "../components/PageNavigation";

// Skeleton for ColorSchemes page
const ColorSchemesSkeleton: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      <section className="space-y-12">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Skeleton variant="circular" width={32} height={32} />
          <Skeleton variant="text" width={200} height={40} />
        </div>
        <Skeleton variant="text" width="90%" height={24} className="!mt-4" />

        {/* Main Colors Section */}
        <Card className="p-8 rounded-xl border border-[--md-sys-color-outline-variant]">
          <Skeleton variant="text" width={160} height={32} className="mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((col) => (
              <div key={col} className="space-y-6">
                <Skeleton variant="text" width={100} height={24} />
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="space-y-1">
                      <Skeleton variant="rounded" width="100%" height={64} />
                      <Skeleton variant="text" width="80%" height={16} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Surface Variants Section */}
        <Card className="p-8 rounded-xl border border-[--md-sys-color-outline-variant]">
          <Skeleton variant="text" width={180} height={32} className="mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((col) => (
              <div key={col} className="space-y-6">
                <Skeleton variant="text" width={140} height={24} />
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="space-y-1">
                      <Skeleton variant="rounded" width="100%" height={64} />
                      <Skeleton variant="text" width="80%" height={16} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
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

const ColorSchemes: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <ColorSchemesSkeleton />;
  }
  // Per-swatch copy status is handled locally to avoid page-wide re-renders

  // Helper: determine if a color is light or dark (returns true if light)
  function isColorLight(color: string): boolean {
    let c = color.replace("#", "").trim();
    if (c.length === 0) return false;
    if (c.length === 3)
      c = c
        .split("")
        .map((x) => x + x)
        .join("");
    if (c.length !== 6) return false;
    const r = parseInt(c.substr(0, 2), 16);
    const g = parseInt(c.substr(2, 2), 16);
    const b = parseInt(c.substr(4, 2), 16);
    // Perceived brightness - lower threshold for better contrast
    return 0.299 * r + 0.587 * g + 0.114 * b > 120;
  }

  // Helper: get best contrast text color for a given background

  const ColorSwatch = ({
    color,
    name,
    code,
  }: {
    color: string;
    name: string;
    code: string;
  }) => {
    const [copied, setCopied] = useState(false);
    const [computedBg, setComputedBg] = useState<string>(color);
    const [theme, setTheme] = useState<string>(
      document.documentElement.getAttribute("data-theme") || "light"
    );

    // Listen for theme changes
    useEffect(() => {
      const observer = new MutationObserver(() => {
        setTheme(
          document.documentElement.getAttribute("data-theme") || "light"
        );
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });
      return () => observer.disconnect();
    }, []);

    // Recompute background color when theme or color changes
    useEffect(() => {
      if (color.startsWith("var(")) {
        const varName = color.match(/var\(([^)]+)\)/)?.[1]?.trim();
        if (varName) {
          const value = getComputedStyle(document.documentElement)
            .getPropertyValue(varName)
            .trim();
          setComputedBg(value || color);
        } else {
          setComputedBg(color);
        }
      } else {
        setComputedBg(color);
      }
    }, [color, theme]);

    // Determine text color based on background brightness
    const isLight = isColorLight(computedBg);
    const textColor = isLight ? "#000000" : "#FFFFFF";

    // Add text shadow for better readability on colored backgrounds
    const textShadow =
      textColor === "#FFFFFF" ? "0 1px 2px rgba(0,0,0,0.5)" : "none";

    // Add overlay for better contrast when white text on light background
    const needsOverlay = textColor === "#FFFFFF" && isLight;

    const copyToClipboard = () => {
      navigator.clipboard.writeText(code).then(() => {
        // Defer state to next frame to prevent layout flicker in siblings
        requestAnimationFrame(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        });
      });
    };

    return (
      <div className="space-y-1">
        <div
          className="h-16 rounded relative overflow-hidden border border-[--md-sys-color-outline-variant] shadow-[--md-sys-elevation-1]"
          style={{ backgroundColor: color }}
        >
          {/* Semi-transparent overlay for better contrast if needed */}
          {needsOverlay && (
            <div className="absolute inset-0 bg-black/40 rounded" />
          )}

          <div className="absolute inset-0 flex items-center justify-between px-4 py-3">
            <span
              className="font-medium"
              style={{
                color: textColor,
                textShadow: textShadow,
                position: "relative",
                zIndex: 2,
              }}
            >
              {name}
            </span>
            <Tooltip
              title={copied ? "Copied!" : "Copy color variable to clipboard"}
            >
              <button
                onClick={copyToClipboard}
                className="p-1.5 rounded-md bg-white/20 hover:bg-white/30 transition-[background-color,opacity] will-change-[background-color,opacity]"
                aria-label={
                  copied
                    ? "Copied color variable"
                    : "Copy color variable to clipboard"
                }
                style={{
                  color: textColor,
                  position: "relative",
                  zIndex: 2,
                }}
              >
                {copied ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </Tooltip>
          </div>
        </div>
        <div className="flex items-center justify-between px-1">
          <code className="text-body-small font-mono text-[--md-sys-color-on-surface]">
            {code}
          </code>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      <section id="color-schemes" className="space-y-12">
        <div className="flex items-center gap-4">
          <Circle className="w-8 h-8 text-[--md-sys-color-primary]" />
          <h1 className="text-display-medium font-medium text-[--md-sys-color-on-surface]">
            Color Schemes
          </h1>
        </div>
        <p className="text-lg text-[--md-sys-color-on-surface] max-w-4xl !mt-4">
          ReactorCX implements a comprehensive color system based on Material
          Design 3 principles, providing a complete set of color roles and
          variants for building consistent and accessible interfaces.
        </p>

        {/* Main Colors Section */}
        <div className="p-8 rounded-xl space-y-8 border border-[--md-sys-color-outline-variant]">
          <h2 className="text-headline-medium font-semibold text-[--md-sys-color-on-surface]">
            Main Colors
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Primary Column */}
            <div className="space-y-6">
              <h3 className="text-body-large font-medium text-[--md-sys-color-on-surface] text-lg">
                Primary
              </h3>
              <div className="space-y-4">
                <ColorSwatch
                  color="var(--md-sys-color-primary)"
                  name="Primary"
                  code="--md-sys-color-primary"
                />
                <ColorSwatch
                  color="var(--md-sys-color-primary-container)"
                  name="Primary Container"
                  code="--md-sys-color-primary-container"
                />
                <ColorSwatch
                  color="var(--md-sys-color-on-primary)"
                  name="On Primary"
                  code="--md-sys-color-on-primary"
                />
                <ColorSwatch
                  color="var(--md-sys-color-on-primary-container)"
                  name="On Primary Container"
                  code="--md-sys-color-on-primary-container"
                />
              </div>
            </div>

            {/* Secondary Column */}
            <div className="space-y-6">
              <h3 className="text-body-large font-medium text-[--md-sys-color-on-surface] text-lg">
                Secondary
              </h3>
              <div className="space-y-4">
                <ColorSwatch
                  color="var(--md-sys-color-secondary)"
                  name="Secondary"
                  code="--md-sys-color-secondary"
                />
                <ColorSwatch
                  color="var(--md-sys-color-secondary-container)"
                  name="Secondary Container"
                  code="--md-sys-color-secondary-container"
                />
                <ColorSwatch
                  color="var(--md-sys-color-on-secondary)"
                  name="On Secondary"
                  code="--md-sys-color-on-secondary"
                />
                <ColorSwatch
                  color="var(--md-sys-color-on-secondary-container)"
                  name="On Secondary Container"
                  code="--md-sys-color-on-secondary-container"
                />
              </div>
            </div>

            {/* Surface Column */}
            <div className="space-y-6">
              <h3 className="text-body-large font-medium text-[--md-sys-color-on-surface] text-lg">
                Surface
              </h3>
              <div className="space-y-4">
                <ColorSwatch
                  color="var(--md-sys-color-surface)"
                  name="Surface"
                  code="--md-sys-color-surface"
                />
                <ColorSwatch
                  color="var(--md-sys-color-surface-container)"
                  name="Surface Container"
                  code="--md-sys-color-surface-container"
                />
                <ColorSwatch
                  color="var(--md-sys-color-on-surface)"
                  name="On Surface"
                  code="--md-sys-color-on-surface"
                />
                <ColorSwatch
                  color="var(--md-sys-color-surface-variant)"
                  name="Surface Variant"
                  code="--md-sys-color-surface-variant"
                />
              </div>
            </div>

            {/* Error Column */}
            <div className="space-y-6">
              <h3 className="text-body-large font-medium text-[--md-sys-color-on-surface] text-lg">
                Error
              </h3>
              <div className="space-y-4">
                <ColorSwatch
                  color="var(--md-sys-color-error)"
                  name="Error"
                  code="--md-sys-color-error"
                />
                <ColorSwatch
                  color="var(--md-sys-color-error-container)"
                  name="Error Container"
                  code="--md-sys-color-error-container"
                />
                <ColorSwatch
                  color="var(--md-sys-color-on-error)"
                  name="On Error"
                  code="--md-sys-color-on-error"
                />
                <ColorSwatch
                  color="var(--md-sys-color-on-error-container)"
                  name="On Error Container"
                  code="--md-sys-color-on-error-container"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Surface Variants Section */}
        <div className="p-8 rounded-xl space-y-8 border border-[--md-sys-color-outline-variant]">
          <h2 className="text-headline-medium font-semibold text-[--md-sys-color-on-surface]">
            Surface Variants
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-6">
              <h3 className="text-body-large font-medium text-[--md-sys-color-on-surface] text-lg">
                Container Levels
              </h3>
              <div className="space-y-4">
                <ColorSwatch
                  color="var(--md-sys-color-surface-container-lowest)"
                  name="Container Lowest"
                  code="--md-sys-color-surface-container-lowest"
                />
                <ColorSwatch
                  color="var(--md-sys-color-surface-container-low)"
                  name="Container Low"
                  code="--md-sys-color-surface-container-low"
                />
                <ColorSwatch
                  color="var(--md-sys-color-surface-container)"
                  name="Container"
                  code="--md-sys-color-surface-container"
                />
                <ColorSwatch
                  color="var(--md-sys-color-surface-container-high)"
                  name="Container High"
                  code="--md-sys-color-surface-container-high"
                />
                <ColorSwatch
                  color="var(--md-sys-color-surface-container-highest)"
                  name="Container Highest"
                  code="--md-sys-color-surface-container-highest"
                />
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-body-large font-medium text-[--md-sys-color-on-surface] text-lg">
                Surface Types
              </h3>
              <div className="space-y-4">
                <ColorSwatch
                  color="var(--md-sys-color-surface-dim)"
                  name="Surface Dim"
                  code="--md-sys-color-surface-dim"
                />
                <ColorSwatch
                  color="var(--md-sys-color-surface)"
                  name="Surface"
                  code="--md-sys-color-surface"
                />
                <ColorSwatch
                  color="var(--md-sys-color-surface-bright)"
                  name="Surface Bright"
                  code="--md-sys-color-surface-bright"
                />
                <ColorSwatch
                  color="var(--md-sys-color-inverse-surface)"
                  name="Inverse Surface"
                  code="--md-sys-color-inverse-surface"
                />
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-body-large font-medium text-[--md-sys-color-on-surface] text-lg">
                Outline & Utility
              </h3>
              <div className="space-y-4">
                <ColorSwatch
                  color="var(--md-sys-color-outline)"
                  name="Outline"
                  code="--md-sys-color-outline"
                />
                <ColorSwatch
                  color="var(--md-sys-color-outline-variant)"
                  name="Outline Variant"
                  code="--md-sys-color-outline-variant"
                />
                <ColorSwatch
                  color="var(--md-sys-color-scrim)"
                  name="Scrim"
                  code="--md-sys-color-scrim"
                />
                <ColorSwatch
                  color="var(--md-sys-color-shadow)"
                  name="Shadow"
                  code="--md-sys-color-shadow"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Best Practices */}
        {/* Best Practices */}
        <section id="best-practices" className="mb-12">
          <SectionHeader
            title="Best Practices"
            description="Guidelines for implementing color schemes with proper accessibility and user experience."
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
              { text: "Use low-resolution images" },
              { text: "Neglect mobile optimization" },
            ]}
          />
        </section>
        <PageNavigation
          previousPage={{
            title: "Color Roles",
            path: "/docs/styles/color-roles",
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

export default ColorSchemes;
