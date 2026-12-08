import React, { useState } from "react";
import { Breadcrumbs } from "../../../components/common/Breadcrumbs/Breadcrumbs";
import { Menu } from "../../../components/common/Menu/Menu";
import { Tabs, Tab, StyledTabs, StyledTab } from "../../../components/common/Tabs/Tabs";
import { Pagination } from "../../../components/common/Pagination/Pagination";
import { Stepper } from "../../../components/common/Stepper/Stepper";
import { Button } from "../../../components/common/Button/Button";
import { Card } from "../../../components/common/Card/Card";
import { SectionHeader } from "../../../components/common/SectionHeader/SectionHeader";
import { Typography } from "../../../components/common/Typography/Typography";
import { mockBreadcrumbs, mockMenuOptions, mockStepperSteps, noop } from "./mockData";

const NavigationPreview: React.FC = () => {
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [tabValue, setTabValue] = useState(0);

  return (
    <div className="space-y-8">
      {/* Breadcrumbs */}
      <div>
        <SectionHeader title="Breadcrumbs" />
        <Card className="p-6">
          <div className="space-y-4">
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Basic</p>
              <Breadcrumbs items={mockBreadcrumbs} />
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">With Home Icon</p>
              <Breadcrumbs items={mockBreadcrumbs} homeIcon />
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Collapsed (maxItems=2)</p>
              <Breadcrumbs
                items={[
                  { label: "Home", href: "#" },
                  { label: "Level 1", href: "#" },
                  { label: "Level 2", href: "#" },
                  { label: "Level 3", href: "#" },
                  { label: "Current" },
                ]}
                maxItems={2}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Menu */}
      <div>
        <SectionHeader title="Menu" />
        <Card className="p-6">
          <Button
            variant="outlined"
            onClick={(e) => setMenuAnchorEl(e.currentTarget)}
          >
            Open Menu
          </Button>
          <Menu
            open={Boolean(menuAnchorEl)}
            anchorEl={menuAnchorEl}
            onClose={() => setMenuAnchorEl(null)}
            options={mockMenuOptions}
          />
        </Card>
      </div>

      {/* Tabs */}
      <div>
        <SectionHeader title="Tabs" />
        <Card className="p-6">
          <Tabs
            value={tabValue}
            onChange={(_e: React.SyntheticEvent, newValue: number) => setTabValue(newValue)}
            sx={StyledTabs.primary}
          >
            <Tab label="Tab One" sx={StyledTab.primary} />
            <Tab label="Tab Two" sx={StyledTab.primary} />
            <Tab label="Tab Three" sx={StyledTab.primary} />
          </Tabs>
          <div className="p-4">
            <Typography variant="body-medium">
              Content for Tab {tabValue + 1}
            </Typography>
          </div>
        </Card>
      </div>

      {/* Pagination */}
      <div>
        <SectionHeader title="Pagination" />
        <Card className="p-6">
          <Pagination count={10} />
        </Card>
      </div>

      {/* Stepper */}
      <div>
        <SectionHeader title="Stepper" />
        <Card className="p-6">
          <div className="space-y-8">
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Horizontal</p>
              <Stepper steps={mockStepperSteps} activeStep={1} orientation="horizontal" />
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Vertical</p>
              <Stepper steps={mockStepperSteps} activeStep={1} orientation="vertical" />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default NavigationPreview;
