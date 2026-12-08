import React, { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { Accordion } from "../../components/common/Accordion/Accordion";
import { Card } from "../../components/common/Card/Card";
import { Typography } from "../../components/common/Typography/Typography";
import { PageNavigation } from "../../components/PageNavigation";
import {
  ButtonsPreview,
  FormControlsPreview,
  DisplayPreview,
  DataPreview,
  NavigationPreview,
  FeedbackPreview,
  LayoutPreview,
} from "./preview";

const ComponentPreview: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto space-y-8 max-w-7xl">
      <PageHeader
        title="Component Preview"
        description="A comprehensive visual overview of all RDS components with their variants, states, and configurations. Expand each section to inspect components."
        icon={<Eye />}
      />

      <div className="space-y-4">
        <Accordion title="Buttons & Actions" defaultExpanded>
          <div className="pt-4">
            <ButtonsPreview />
          </div>
        </Accordion>

        <Accordion title="Form Controls" defaultExpanded={false}>
          <div className="pt-4">
            <FormControlsPreview />
          </div>
        </Accordion>

        <Accordion title="Display & Typography" defaultExpanded={false}>
          <div className="pt-4">
            <DisplayPreview />
          </div>
        </Accordion>

        <Accordion title="Data Display" defaultExpanded={false}>
          <div className="pt-4">
            <DataPreview />
          </div>
        </Accordion>

        <Accordion title="Navigation" defaultExpanded={false}>
          <div className="pt-4">
            <NavigationPreview />
          </div>
        </Accordion>

        <Accordion title="Feedback & Overlays" defaultExpanded={false}>
          <div className="pt-4">
            <FeedbackPreview />
          </div>
        </Accordion>

        <Accordion title="Layout" defaultExpanded={false}>
          <div className="pt-4">
            <LayoutPreview />
          </div>
        </Accordion>
      </div>

      {/* Skipped components note */}
      <Card className="p-6">
        <Typography variant="title-medium" className="mb-2">
          Components Not Shown
        </Typography>
        <Typography variant="body-medium" className="text-[--md-sys-color-on-surface-variant]">
          The following components require full-page context or complex configuration and are documented on their own pages:
          AppWrapper, AppNav, AppBar, AppSwitcher, GlobalSearch, Icons, MaterialIcons.
        </Typography>
      </Card>

      <PageNavigation
        previousPage={{
          title: "Tree View",
          path: "/docs/components/tree-view",
        }}
        nextPage={{
          title: "Dashboard",
          path: "/docs/examples/dashboard",
        }}
      />
    </div>
  );
};

export default ComponentPreview;
