import React from "react";
import { Plus, ChevronRight, Share, Copy, Edit, Trash2 } from "lucide-react";
import { Button } from "../../../components/common/Button/Button";
import { ButtonGroup } from "../../../components/common/ButtonGroup/ButtonGroup";
import { Fab } from "../../../components/common/Fab/Fab";
import { SpeedDial } from "../../../components/common/SpeedDial/SpeedDial";
import { Card } from "../../../components/common/Card/Card";
import { SectionHeader } from "../../../components/common/SectionHeader/SectionHeader";
import { mockSpeedDialActions, noop } from "./mockData";

const ButtonsPreview: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Button Variants */}
      <div>
        <SectionHeader title="Button" />
        <Card className="p-6">
          <div className="space-y-6">
            {/* Variants */}
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Variants</p>
              <div className="flex flex-wrap gap-3 items-center">
                <Button variant="filled">Filled</Button>
                <Button variant="outlined">Outlined</Button>
                <Button variant="tonal">Tonal</Button>
                <Button variant="text">Text</Button>
                <Button variant="elevated">Elevated</Button>
              </div>
            </div>

            {/* Colors (filled variant) */}
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Colors (Filled)</p>
              <div className="flex flex-wrap gap-3 items-center">
                <Button variant="filled" color="primary">Primary</Button>
                <Button variant="filled" color="secondary">Secondary</Button>
                <Button variant="filled" color="success">Success</Button>
                <Button variant="filled" color="error">Error</Button>
                <Button variant="filled" color="warning">Warning</Button>
                <Button variant="filled" color="info">Info</Button>
              </div>
            </div>

            {/* States */}
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">States</p>
              <div className="flex flex-wrap gap-3 items-center">
                <Button variant="filled" disabled>Disabled</Button>
                <Button variant="filled" loading>Loading</Button>
              </div>
            </div>

            {/* With Icons */}
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">With Icons</p>
              <div className="flex flex-wrap gap-3 items-center">
                <Button variant="filled" leftIcon={<Plus className="w-4 h-4" />}>Add Item</Button>
                <Button variant="outlined" rightIcon={<ChevronRight className="w-4 h-4" />}>Next</Button>
                <Button variant="tonal" leftIcon={<Share className="w-4 h-4" />}>Share</Button>
              </div>
            </div>

            {/* Icon Only */}
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Icon Only</p>
              <div className="flex flex-wrap gap-3 items-center">
                <Button variant="filled" size="icon" iconVariant="standard" aria-label="Copy">
                  <Copy className="w-4 h-4" />
                </Button>
                <Button variant="outlined" size="icon" iconVariant="standard" aria-label="Edit">
                  <Edit className="w-4 h-4" />
                </Button>
                <Button variant="tonal" size="icon" iconVariant="standard" aria-label="Delete">
                  <Trash2 className="w-4 h-4" />
                </Button>
                <Button variant="filled" size="icon" iconShape="circle" iconVariant="filled" aria-label="Add">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* ButtonGroup */}
      <div>
        <SectionHeader title="ButtonGroup" />
        <Card className="p-6">
          <div className="space-y-4">
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Filled</p>
              <ButtonGroup
                variant="filled"
                options={[
                  { label: "Day", value: "day" },
                  { label: "Week", value: "week" },
                  { label: "Month", value: "month" },
                ]}
                value="week"
                onChange={noop}
              />
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Tonal</p>
              <ButtonGroup
                variant="tonal"
                options={[
                  { label: "Left", value: "left" },
                  { label: "Center", value: "center" },
                  { label: "Right", value: "right" },
                ]}
                value="center"
                onChange={noop}
              />
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Outlined</p>
              <ButtonGroup
                variant="outlined"
                options={[
                  { label: "All", value: "all" },
                  { label: "Active", value: "active" },
                  { label: "Inactive", value: "inactive" },
                ]}
                value="all"
                onChange={noop}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* FAB */}
      <div>
        <SectionHeader title="Floating Action Button (Fab)" />
        <Card className="p-6">
          <div className="flex flex-wrap gap-4 items-center">
            <Fab icon={<Plus className="w-5 h-5" />} aria-label="add" />
            <Fab icon={<Edit className="w-5 h-5" />} label="Edit" aria-label="edit" />
          </div>
        </Card>
      </div>

      {/* SpeedDial */}
      <div>
        <SectionHeader title="SpeedDial" />
        <Card className="p-6">
          <div className="relative h-[200px]">
            <SpeedDial
              ariaLabel="SpeedDial"
              actions={mockSpeedDialActions}
              icon={<Plus className="w-5 h-5" />}
              className="!absolute !bottom-4 !right-4"
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ButtonsPreview;
