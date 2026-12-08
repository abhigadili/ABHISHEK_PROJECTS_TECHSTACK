import React from "react";
import { Accordion } from "../../../components/common/Accordion/Accordion";
import { Box } from "../../../components/common/Box/Box";
import { Container } from "../../../components/common/Container/Container";
import { Paper } from "../../../components/common/Paper/Paper";
import { Card } from "../../../components/common/Card/Card";
import { Typography } from "../../../components/common/Typography/Typography";
import { SectionHeader } from "../../../components/common/SectionHeader/SectionHeader";

const LayoutPreview: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Accordion */}
      <div>
        <SectionHeader title="Accordion" />
        <Card className="p-6">
          <div className="space-y-2">
            <Accordion title="Expanded by Default" defaultExpanded>
              <Typography variant="body-medium">
                This accordion section is expanded by default. It contains some sample content.
              </Typography>
            </Accordion>
            <Accordion title="Collapsed by Default">
              <Typography variant="body-medium">
                This accordion section starts collapsed. Click the header to expand it.
              </Typography>
            </Accordion>
            <Accordion title="Details Variant" variant="details">
              <Typography variant="body-medium">
                This uses the details variant styling.
              </Typography>
            </Accordion>
            <Accordion title="Disabled Accordion" disabled>
              <Typography variant="body-medium">
                This accordion is disabled and cannot be toggled.
              </Typography>
            </Accordion>
          </div>
        </Card>
      </div>

      {/* Box */}
      <div>
        <SectionHeader title="Box" />
        <Card className="p-6">
          <Box className="p-4 rounded bg-[--md-sys-color-primary-container]">
            <Typography variant="body-medium" className="text-[--md-sys-color-on-primary-container]">
              Box with padding and background color
            </Typography>
          </Box>
        </Card>
      </div>

      {/* Container */}
      <div>
        <SectionHeader title="Container" />
        <Card className="p-6">
          <Container maxWidth="sm" className="bg-[--md-sys-color-surface-container] p-4 rounded">
            <Typography variant="body-medium">
              Container with maxWidth="sm" — content is centered and constrained.
            </Typography>
          </Container>
        </Card>
      </div>

      {/* Paper */}
      <div>
        <SectionHeader title="Paper" />
        <Card className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((elevation) => (
              <Paper key={elevation} elevation={elevation} className="p-4">
                <Typography variant="body-medium">Elevation {elevation}</Typography>
              </Paper>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default LayoutPreview;
