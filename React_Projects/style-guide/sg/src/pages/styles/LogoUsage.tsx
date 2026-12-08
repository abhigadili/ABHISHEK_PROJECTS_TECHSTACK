import { AlertTriangle, Check, Download, Info, Maximize2 } from "lucide-react";
import React, { useState, useEffect } from "react";

import { BestPractices } from "../../components/BestPractices";
import { Button } from "../../components/common/Button";
import { Card } from "../../components/common/Card/Card";
import { Skeleton } from "../../components/common/Skeleton";
import PageContainer from "../../components/PageContainer";
import { PageNavigation } from "../../components/PageNavigation";
import { SectionHeader } from "../../components/SectionHeader";
import { rcxLogo } from "../../config/logo-urls";
import { useTheme } from "../../theme";
import { cn } from "../../utils/cn";

// Skeleton for LogoUsage page
const LogoUsageSkeleton: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      <section className="space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Skeleton variant="rounded" width={32} height={32} />
          <div>
            <Skeleton variant="text" width={160} height={36} className="mb-2" />
            <Skeleton variant="text" width={400} height={20} />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[--md-sys-color-outline-variant]">
          <Skeleton variant="text" width={100} height={40} className="mr-4" />
          <Skeleton variant="text" width={100} height={40} />
        </div>

        {/* Section Header */}
        <div>
          <Skeleton variant="text" width={140} height={28} className="mb-2" />
          <Skeleton variant="text" width={350} height={20} />
        </div>

        {/* Logo Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="overflow-hidden border border-[--md-sys-color-outline-variant]">
              <Skeleton variant="rectangular" width="100%" height={192} />
              <div className="p-4">
                <Skeleton variant="text" width={140} height={24} className="mb-2" />
                <Skeleton variant="text" width="90%" height={16} className="mb-4" />
                <Skeleton variant="rounded" width={120} height={40} />
              </div>
            </Card>
          ))}
        </div>

        {/* Dimensions Section */}
        <div>
          <Skeleton variant="text" width={240} height={28} className="mb-2" />
          <Skeleton variant="text" width={400} height={20} className="mb-4" />
        </div>
        <Card className="p-6 border border-[--md-sys-color-outline-variant]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <Skeleton variant="text" width={120} height={24} className="mb-4" />
              <Skeleton variant="rounded" width="100%" height={160} />
            </div>
            <div>
              <Skeleton variant="text" width={120} height={24} className="mb-4" />
              <Skeleton variant="rounded" width="100%" height={160} />
            </div>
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

const LogoUsage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"full" | "short">("full");
  const [downloadedLogo, setDownloadedLogo] = useState<string | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <LogoUsageSkeleton />;
  }

  // Function to get the appropriate logo based on current theme
  const getThemeAwareLogo = (type: "full" | "short") => {
    if (theme === "dark") {
      return type === "full" ? rcxLogo.fullWhite : rcxLogo.shortWhite;
    } else {
      return type === "full" ? rcxLogo.fullColor : rcxLogo.shortColor;
    }
  };

  // Use direct public asset paths

  const logoVersions = {
    full: [
      {
        name: "Full Color Logo",
        description: "Primary logo for light backgrounds",
        path: rcxLogo.fullColor,
        downloadName: "reactorcx-logo-full-color.svg",
        bgColor: "bg-white",
        textColor: "text-[--md-sys-color-on-surface]",
      },
      {
        name: "Full White Logo",
        description: "For dark or colored backgrounds",
        path: rcxLogo.fullWhite,
        downloadName: "reactorcx-logo-white.svg",
        bgColor: "bg-[#153E6E]",
        textColor: "text-[--md-sys-color-on-surface]",
      },
      {
        name: "Full Black Logo",
        description: "For special applications",
        path: rcxLogo.fullBlack,
        downloadName: "reactorcx-logo-black.svg",
        bgColor: "bg-[#F5F5F5]",
        textColor: "text-[--md-sys-color-on-surface]",
      },
    ],
    short: [
      {
        name: "Short Color Logo",
        description: "Icon-only version for limited spaces",
        path: rcxLogo.shortColor,
        downloadName: "reactorcx-icon-color.svg",
        bgColor: "bg-white",
        textColor: "text-[--md-sys-color-on-surface]",
      },
      {
        name: "Short White Logo",
        description: "For dark or colored backgrounds",
        path: rcxLogo.shortWhite,
        downloadName: "reactorcx-icon-white.svg",
        bgColor: "bg-[#153E6E]",
        textColor: "text-[--md-sys-color-on-surface]",
      },
      {
        name: "Short Black Logo",
        description: "For special applications",
        path: rcxLogo.shortBlack,
        downloadName: "reactorcx-icon-black.svg",
        bgColor: "bg-[#F5F5F5]",
        textColor: "text-[--md-sys-color-on-surface]",
      },
    ],
  };

  const handleDownload = (url: string, filename: string) => {
    // Create a temporary link element
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Show success message
    setDownloadedLogo(filename);
    setTimeout(() => setDownloadedLogo(null), 3000);
  };

  // Custom card component without shadows
  const CardWithoutShadow: React.FC<{
    children: React.ReactNode;
    className?: string;
  }> = ({ children, className }) => (
    <div
      className={cn(
        "rounded-xl border border-[--md-sys-color-outline-variant]",
        className
      )}
    >
      {children}
    </div>
  );

  return (
    <PageContainer
      title="Logo Usage"
      description="Guidelines for using the ReactorCX logo consistently across all platforms and materials."
      icon={<Maximize2 className="w-8 h-8 text-[--md-sys-color-primary]" />}
    >
      {/* Logo Versions Tabs */}
      <div className="flex border-b border-[--md-sys-color-outline-variant] mb-8">
        <button
          className={`px-6 py-3 font-medium text-body-large transition-colors ${
            activeTab === "full"
              ? "border-b-2 border-[--md-sys-color-primary] text-[--md-sys-color-primary]"
              : "text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-on-surface]"
          }`}
          onClick={() => setActiveTab("full")}
        >
          Full Logo
        </button>
        <button
          className={`px-6 py-3 font-medium text-body-large transition-colors ${
            activeTab === "short"
              ? "border-b-2 border-[--md-sys-color-primary] text-[--md-sys-color-primary]"
              : "text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-on-surface]"
          }`}
          onClick={() => setActiveTab("short")}
        >
          Icon Only
        </button>
      </div>

      {/* Logo Overview */}
      <section className="mb-12">
        <SectionHeader
          title={activeTab === "full" ? "Full Logo" : "Icon Logo"}
          description={
            activeTab === "full"
              ? "The full ReactorCX logo includes both the icon and wordmark. It should be used as the primary logo whenever possible."
              : "The icon-only version is for use in space-constrained environments or where the brand is already well established."
          }
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {logoVersions[activeTab].map((logo, index) => (
            <CardWithoutShadow key={index} className="overflow-hidden">
              <div
                className={`${logo.bgColor} p-8 flex items-center justify-center h-48`}
              >
                <img
                  src={logo.path}
                  alt={logo.name}
                  className={`${
                    activeTab === "full" ? "max-w-[80%]" : "max-w-[50%]"
                  } max-h-full`}
                />
              </div>
              <div className="p-4">
                <h3 className={`font-medium text-lg ${logo.textColor}`}>
                  {logo.name}
                </h3>
                <p className="text-[--md-sys-color-on-surface-variant] text-body-small mt-1 mb-4">
                  {logo.description}
                </p>
                <Button
                  variant="filled"
                  size="medium"
                  onClick={() => handleDownload(logo.path, logo.downloadName)}
                >
                  {downloadedLogo === logo.downloadName ? (
                    <Check className="w-4 h-4 mr-2" />
                  ) : (
                    <Download className="w-4 h-4 mr-2" />
                  )}
                  {downloadedLogo === logo.downloadName
                    ? "Downloaded"
                    : "Download"}
                </Button>
              </div>
            </CardWithoutShadow>
          ))}
        </div>
      </section>

      {/* Logo Dimensions */}
      <section className="mb-12">
        <SectionHeader
          title="Logo Dimensions & Clear Space"
          description="Maintain proper proportions and clear space around the logo to ensure visibility and impact."
        />

        <CardWithoutShadow className="p-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div>
              <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                Minimum Size
              </h3>
              <div className="bg-[--md-sys-color-surface-container] p-6 rounded">
                <div className="flex flex-col items-center">
                  {activeTab === "full" ? (
                    <>
                      <img
                        src={getThemeAwareLogo("full")}
                        alt="Minimum size demonstration"
                        className="w-48 mb-4"
                      />
                      <div className="flex items-center gap-2 text-[--md-sys-color-on-surface-variant]">
                        <span>Minimum width:</span>
                        <span className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                          120px
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <img
                        src={getThemeAwareLogo("short")}
                        alt="Minimum size demonstration"
                        className="w-16 mb-4"
                      />
                      <div className="flex items-center gap-2 text-[--md-sys-color-on-surface-variant]">
                        <span>Minimum width:</span>
                        <span className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                          32px
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
                Clear Space
              </h3>
              <div className="bg-[--md-sys-color-surface-container] p-6 rounded">
                <div className="relative inline-block">
                  {activeTab === "full" ? (
                    <div className="border-2 border-dashed border-[--md-sys-color-outline-variant] p-8">
                      <img
                        src={getThemeAwareLogo("full")}
                        alt="Clear space demonstration"
                        className="w-48"
                      />
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-[--md-sys-color-outline-variant] p-6">
                      <img
                        src={getThemeAwareLogo("short")}
                        alt="Clear space demonstration"
                        className="w-24"
                      />
                    </div>
                  )}
                </div>
                <p className="mt-4 text-[--md-sys-color-on-surface-variant]">
                  Maintain clear space of at least{" "}
                  <span className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                    20%
                  </span>{" "}
                  of the logo height around all sides.
                </p>
              </div>
            </div>
          </div>
        </CardWithoutShadow>
      </section>

      {/* Logo Usage Guidelines */}
      <section className="mb-12">
        <SectionHeader
          title="Usage Guidelines"
          description="Follow these guidelines to ensure consistent and effective use of the ReactorCX logo."
        />

        <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-2">
          <CardWithoutShadow className="p-6">
            <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
              Background Colors
            </h3>
            <div className="space-y-4">
              <div className="p-4 bg-white rounded border border-[--md-sys-color-outline-variant]">
                <div className="flex items-center justify-center p-4">
                  <img
                    src={rcxLogo.fullColor}
                    alt="Logo on white background"
                    className="max-w-[200px]"
                  />
                </div>
                <p className="text-[--md-sys-color-on-primary-container] text-body-small mt-2 text-center">
                  <span className="text-body-large font-medium text-[--md-sys-color-on-primary-container]">
                    White/Light backgrounds:
                  </span>{" "}
                  Use the full color logo
                </p>
              </div>

              <div className="p-4 bg-[#153E6E] rounded">
                <div className="flex items-center justify-center p-4">
                  <img
                    src={rcxLogo.fullWhite}
                    alt="Logo on dark background"
                    className="max-w-[200px]"
                  />
                </div>
                <p className="mt-2 text-body-small text-white text-center">
                  <span className="font-medium">Dark/Colored backgrounds:</span>{" "}
                  Use the white logo
                </p>
              </div>

              <div className="p-4 bg-[#F5F5F5] rounded border border-[--md-sys-color-outline-variant]">
                <div className="flex items-center justify-center p-4">
                  <img
                    src={rcxLogo.fullBlack}
                    alt="Logo on light gray background"
                    className="max-w-[200px]"
                  />
                </div>
                <p className="text-[--md-sys-color-on-primary-container] text-body-small mt-2 text-center">
                  <span className="text-body-large font-medium text-[--md-sys-color-on-primary-container]">
                    Special applications:
                  </span>{" "}
                  Use the black logo when color isn&apos;t available
                </p>
              </div>
            </div>
          </CardWithoutShadow>

          <CardWithoutShadow className="p-6">
            <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-4">
              Logo Placement
            </h3>
            <div className="space-y-4">
              <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                <div className="flex items-center gap-3 mb-2">
                  <Info className="w-5 h-5 text-[--md-sys-color-primary]" />
                  <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                    Primary Placement
                  </h4>
                </div>
                <ul className="space-y-2 text-[--md-sys-color-on-surface-variant]">
                  <li>• Top left corner of websites and applications</li>
                  <li>• Centered for promotional materials</li>
                  <li>• Bottom center for footers</li>
                </ul>
              </div>

              <div className="p-4 bg-[--md-sys-color-surface-container] rounded">
                <div className="flex items-center gap-3 mb-2">
                  <AlertTriangle className="w-5 h-5 text-[--md-sys-color-primary]" />
                  <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                    Contrast Requirements
                  </h4>
                </div>
                <p className="text-[--md-sys-color-on-surface-variant] mb-2">
                  Ensure sufficient contrast between the logo and background:
                </p>
                <ul className="space-y-2 text-[--md-sys-color-on-surface-variant]">
                  <li>
                    • Full color logo: Use on white or very light backgrounds
                  </li>
                  <li>• White logo: Use on dark or brand color backgrounds</li>
                  <li>• Black logo: Use on light neutral backgrounds</li>
                </ul>
              </div>
            </div>
          </CardWithoutShadow>
        </div>
      </section>
      {/* Best Practices */}
      <section id="best-practices" className="mb-12">
        <SectionHeader
          title="Best Practices"
          description="Guidelines for using the ReactorCX logo in digital environments."
        />
        <BestPractices
          doItems={[
            { text: "Use the provided logo files without modification" },
            { text: "Maintain the logo's aspect ratio when resizing" },
            { text: "Ensure adequate clear space around the logo" },
            { text: "Use the appropriate logo version for the background" },
            { text: "Position the logo prominently in layouts" },
          ]}
          dontItems={[
            { text: "Don't alter the logo colors" },
            { text: "Don't stretch or distort the logo" },
            { text: "Don't place the logo on busy backgrounds" },
            { text: "Don't add effects like shadows or glows" },
            { text: "Don't rotate or flip the logo" },
          ]}
        />
      </section>

      <PageNavigation
        previousPage={{
          title: "Color Schemes",
          path: "/docs/styles/color-schemes",
        }}
        nextPage={{
          title: "Typography",
          path: "/docs/styles/typography",
        }}
      />
    </PageContainer>
  );
};

export default LogoUsage;
