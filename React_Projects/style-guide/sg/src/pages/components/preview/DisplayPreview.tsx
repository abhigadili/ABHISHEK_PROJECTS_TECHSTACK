import React from "react";
import { Star } from "lucide-react";
import { Typography } from "../../../components/common/Typography/Typography";
import { Card } from "../../../components/common/Card/Card";
import { Avatar } from "../../../components/common/Avatar/Avatar";
import { Badge } from "../../../components/common/Badge/Badge";
import { Chip } from "../../../components/common/Chip/Chip";
import { Divider } from "../../../components/common/Divider/Divider";
import { Link } from "../../../components/common/Link/Link";
import { SectionHeader } from "../../../components/common/SectionHeader/SectionHeader";
import { noop } from "./mockData";

const DisplayPreview: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Typography */}
      <div>
        <SectionHeader title="Typography" />
        <Card className="p-6">
          <div className="space-y-3">
            <Typography variant="display-large">Display Large</Typography>
            <Typography variant="display-medium">Display Medium</Typography>
            <Typography variant="headline-large">Headline Large</Typography>
            <Typography variant="headline-medium">Headline Medium</Typography>
            <Typography variant="headline-small">Headline Small</Typography>
            <Typography variant="title-large">Title Large</Typography>
            <Typography variant="title-medium">Title Medium</Typography>
            <Typography variant="title-small">Title Small</Typography>
            <Typography variant="label-large">Label Large</Typography>
            <Typography variant="label-medium">Label Medium</Typography>
            <Typography variant="label-small">Label Small</Typography>
            <Typography variant="body-large">Body Large</Typography>
            <Typography variant="body-medium">Body Medium</Typography>
            <Typography variant="body-small">Body Small</Typography>
          </div>
        </Card>
      </div>

      {/* Card */}
      <div>
        <SectionHeader title="Card" />
        <Card className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card elevation={1} className="p-4">
              <Typography variant="title-medium">Elevation 1</Typography>
              <Typography variant="body-medium">Subtle shadow</Typography>
            </Card>
            <Card elevation={2} className="p-4">
              <Typography variant="title-medium">Elevation 2</Typography>
              <Typography variant="body-medium">Medium shadow</Typography>
            </Card>
            <Card elevation={3} className="p-4">
              <Typography variant="title-medium">Elevation 3</Typography>
              <Typography variant="body-medium">Prominent shadow</Typography>
            </Card>
          </div>
        </Card>
      </div>

      {/* Avatar */}
      <div>
        <SectionHeader title="Avatar" />
        <Card className="p-6">
          <div className="space-y-4">
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Sizes</p>
              <div className="flex gap-4 items-center">
                <Avatar size="sm">S</Avatar>
                <Avatar size="md">M</Avatar>
                <Avatar size="lg">L</Avatar>
              </div>
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Shapes</p>
              <div className="flex gap-4 items-center">
                <Avatar variant="circular">C</Avatar>
                <Avatar variant="rounded">R</Avatar>
                <Avatar variant="square">S</Avatar>
              </div>
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Text Initials</p>
              <div className="flex gap-4 items-center">
                <Avatar>AB</Avatar>
                <Avatar>CD</Avatar>
                <Avatar>EF</Avatar>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Badge */}
      <div>
        <SectionHeader title="Badge" />
        <Card className="p-6">
          <div className="space-y-4">
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Colors</p>
              <div className="flex gap-6 items-center">
                <Badge badgeContent={4} color="primary"><div className="w-10 h-10 bg-[--md-sys-color-surface-container-high] rounded" /></Badge>
                <Badge badgeContent={4} color="secondary"><div className="w-10 h-10 bg-[--md-sys-color-surface-container-high] rounded" /></Badge>
                <Badge badgeContent={4} color="error"><div className="w-10 h-10 bg-[--md-sys-color-surface-container-high] rounded" /></Badge>
                <Badge badgeContent={4} color="success"><div className="w-10 h-10 bg-[--md-sys-color-surface-container-high] rounded" /></Badge>
              </div>
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Variants & Max</p>
              <div className="flex gap-6 items-center">
                <Badge badgeContent={99} max={99} color="error"><div className="w-10 h-10 bg-[--md-sys-color-surface-container-high] rounded" /></Badge>
                <Badge badgeContent={1000} max={999} color="error"><div className="w-10 h-10 bg-[--md-sys-color-surface-container-high] rounded" /></Badge>
                <Badge variant="dot" color="primary"><div className="w-10 h-10 bg-[--md-sys-color-surface-container-high] rounded" /></Badge>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Chip */}
      <div>
        <SectionHeader title="Chip" />
        <Card className="p-6">
          <div className="space-y-4">
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Variants</p>
              <div className="flex flex-wrap gap-2">
                <Chip label="Filled" variant="filled" />
                <Chip label="Outlined" variant="outlined" />
                <Chip label="Tonal" variant="tonal" />
                <Chip label="Elevated" variant="elevated" />
              </div>
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Colors (Filled)</p>
              <div className="flex flex-wrap gap-2">
                <Chip label="Primary" color="primary" />
                <Chip label="Secondary" color="secondary" />
                <Chip label="Success" color="success" />
                <Chip label="Error" color="error" />
                <Chip label="Warning" color="warning" />
                <Chip label="Info" color="info" />
              </div>
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Sizes</p>
              <div className="flex flex-wrap gap-2 items-center">
                <Chip label="Small" size="small" />
                <Chip label="Medium" size="medium" />
                <Chip label="Large" size="large" />
              </div>
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">With Icon, Deletable, Disabled</p>
              <div className="flex flex-wrap gap-2 items-center">
                <Chip label="With Icon" icon={<Star className="w-4 h-4" />} />
                <Chip label="Deletable" onDelete={noop} />
                <Chip label="Disabled" disabled />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Divider */}
      <div>
        <SectionHeader title="Divider" />
        <Card className="p-6">
          <div className="space-y-4">
            <p className="text-sm text-[--md-sys-color-on-surface-variant]">Horizontal</p>
            <Divider />
            <p className="text-sm text-[--md-sys-color-on-surface-variant]">With Label</p>
            <Divider label="OR" />
            <p className="text-sm text-[--md-sys-color-on-surface-variant]">Vertical (in flex container)</p>
            <div className="flex items-center gap-4 h-8">
              <span>Left</span>
              <Divider orientation="vertical" />
              <span>Right</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Link */}
      <div>
        <SectionHeader title="Link" />
        <Card className="p-6">
          <div className="flex gap-4">
            <Link href="#">Basic Link</Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DisplayPreview;
