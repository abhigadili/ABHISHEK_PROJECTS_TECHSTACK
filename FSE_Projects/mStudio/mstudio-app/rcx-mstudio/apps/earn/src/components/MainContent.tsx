import { Card, Chip, Button } from "@lm-org/rds";
import { BarChart3, Globe } from "lucide-react";
import React from "react";

const MainContent: React.FC = () => {
  return (
    <>
      <main className="flex flex-col h-full gap-6 p-4 rounded-lg w-full">
        <div className="mb-8 space-y-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h1 className="text-xl lg:text-3xl font-bold text-[--md-sys-color-on-surface]">
                  Loyalty Dashboard
                </h1>
              </div>
              <p className="text-base text-[--md-sys-color-on-surface-variant] flex items-center gap-2">
                <Globe className="w-4 h-4" />
                Welcome back!
              </p>
            </div>
          </div>
        </div>
        <Card className="flex flex-col gap-4 p-6">
          <div className="flex flex-col gap-4 mb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[--md-sys-color-on-surface]">
                Program Performance
              </h2>
              <p className="text-base text-[--md-sys-color-on-surface-variant]">
                Real-time analytics and member engagement trends
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outlined" size="medium">
                Export
              </Button>
            </div>
          </div>
          <div className="h-64 rounded-2xl flex items-center justify-center relative overflow-hidden border border-[--md-sys-color-outline-variant]">
            <div className="z-10 space-y-2 text-center">
              <BarChart3 className="w-16 h-16 text-[--md-sys-color-primary] mx-auto" />
              <p className="text-lg font-bold text-[--md-sys-color-on-surface]">
                Advanced Analytics Dashboard
              </p>
              <p className="text-base text-[--md-sys-color-on-surface-variant] max-w-md mx-auto">
                Real-time insights into member behavior, promotion performance,
                and program growth
              </p>
              <div className="flex flex-wrap justify-center gap-2 mt-2">
                <Chip
                  label="Real-time Updates"
                  size="small"
                  color="success"
                />
                <Chip label="AI-Powered" size="small" color="primary" />
                <Chip
                  label="Interactive Charts"
                  size="small"
                  color="secondary"
                />
                <Chip label="Export Ready" size="small" color="error" />
              </div>
            </div>
          </div>
        </Card>
      </main>
    </>
  );
};

export default MainContent;
