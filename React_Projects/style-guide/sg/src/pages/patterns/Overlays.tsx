import { Divider } from "@mui/material";
import { AlertCircle, Info, LayoutDashboard } from "lucide-react";
import React, { useState, useEffect } from "react";

import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion } from "../../components/common/Accordion/Accordion";
import { Button } from "../../components/common/Button/Button";
import { Card } from "../../components/common/Card/Card";
import { Dialog } from "../../components/common/Dialog/Dialog";
import { Drawer } from "../../components/common/Drawer/Drawer";
import { TextField } from "../../components/common/TextField/TextField";
import { Modal } from "../../index";
import { SectionHeader } from "../../components/common/SectionHeader";
import { Tooltip } from "../../components/common/Tooltip/Tooltip";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";

const Overlays: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    notes: '',
  });

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
        title="Overlays"
        description="Overlay components provide ways to display content on top of the main interface, from simple tooltips to complex modal dialogs."
        icon={<LayoutDashboard className="w-8 h-8" />}
      />

      <div className="flex flex-col gap-8 3xl:flex-row">
        <div className="flex-1 min-w-0">
          {/* Types Section */}
          <section id="types" className="mb-12">
            <SectionHeader title="Types" />

            {/* Modal */}
            <Card className="mb-8">
              <div className="p-6">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4 flex items-center gap-2">
                  Modal
                  <Tooltip title="A modal dialog that appears on top of the main content and requires user interaction">
                    <Info className="w-4 h-4 text-[--md-sys-color-on-surface-variant] cursor-help" />
                  </Tooltip>
                </h3>
                <div className="mb-4">
                  <Button variant="filled" onClick={() => setShowModal(true)}>
                    Open Modal
                  </Button>
                </div>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                >
                  <div className="space-y-4">
                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add these imports at the top of your{" "}
                        <code>App.tsx</code> page:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`import React, { useState } from 'react';
import { Button, Modal } from '@lm-org/rds';
import { Divider } from '@lm-org/rds';`}
                      />
                    </div>

                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add this code above the &apos;return&apos; statement in{" "}
                        <code>App.tsx</code> page:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`const [showModal, setShowModal] = useState(false);`}
                      />
                    </div>

                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add this code inside your page, between the{" "}
                        <code>&lt;ThemeProvider&gt;</code> tags:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`<Button variant="filled" onClick={() => setShowModal(true)}>
  Open Modal
</Button>

<Modal
  open={showModal}
  onClose={() => setShowModal(false)}
  title="Modal Title"
  maxWidth="lg"
>
          <div className="space-y-4">
          <p className="text-[--md-sys-color-on-surface] px-6">
            This is a modal dialog. It's useful for displaying content that
            requires user interaction.
          </p>
          <Divider className="!border-[--md-sys-color-outline-variant]" />
          <div className="flex justify-end gap-2 px-6">
            <Button variant="text" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="filled" onClick={() => setShowModal(false)}>
              Submit
            </Button>
          </div>
        </div>
</Modal>`}
                      />
                    </div>
                  </div>
                </Accordion>
              </div>
            </Card>

            {/* Dialog */}
            <Card className="mb-8">
              <div className="p-6">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4 flex items-center gap-2">
                  Dialog
                  <Tooltip title="A confirmation dialog for important actions that require user confirmation">
                    <Info className="w-4 h-4 text-[--md-sys-color-on-surface-variant] cursor-help" />
                  </Tooltip>
                </h3>
                <div className="mb-4">
                  <Button
                    variant="filled"
                    color="error"
                    onClick={() => setShowDialog(true)}
                  >
                    Delete Item
                  </Button>
                </div>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                >
                  <div className="space-y-4">
                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add these imports at the top of your{" "}
                        <code>App.tsx</code> page:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Button, Dialog } from '@lm-org/rds';`}
                      />
                    </div>

                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add this code above the &apos;return&apos; statement in{" "}
                        <code>App.tsx</code> page:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`const [showDialog, setShowDialog] = useState(false);`}
                      />
                    </div>

                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add this code inside your page, between the{" "}
                        <code>&lt;ThemeProvider&gt;</code> tags:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`<Button variant="filled" color="error" onClick={() => setShowDialog(true)}>
  Delete Item
</Button>

<Dialog
  open={showDialog}
  onClose={() => setShowDialog(false)}
  maxWidth="sm"
>
  <div className="flex items-start gap-3 text-[--md-sys-color-on-surface]">
    <AlertCircle className="w-5 h-5 text-[--md-sys-color-error] flex-shrink-0 mt-0.5" />
    <div className="flex-1">
      <h3 className="mb-2 text-lg font-medium">Delete Item</h3>
      <p className="text-[--md-sys-color-on-surface-variant] mb-4">
        Are you sure you want to delete this item? This action cannot be undone.
      </p>
      <div className="flex justify-end gap-2">
        <Button variant="text" onClick={() => setShowDialog(false)}>
          Cancel
        </Button>
        <Button variant="filled" color="error" onClick={() => setShowDialog(false)}>
          Delete
        </Button>
      </div>
    </div>
  </div>
</Dialog>`}
                      />
                    </div>
                  </div>
                </Accordion>
              </div>
            </Card>

            {/* Drawer */}
            <Card className="mb-8">
              <div className="p-6">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4 flex items-center gap-2">
                  Drawer
                  <Tooltip title="A side panel that slides in from the edge of the screen for additional content or settings">
                    <Info className="w-4 h-4 text-[--md-sys-color-on-surface-variant] cursor-help" />
                  </Tooltip>
                </h3>
                <div className="mb-4">
                  <Button variant="filled" onClick={() => setShowDrawer(true)}>
                    Open Drawer
                  </Button>
                </div>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                >
                  <div className="space-y-4">
                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add these imports at the top of your{" "}
                        <code>App.tsx</code> page:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`import React, { useState } from 'react';
import { Button, Drawer, TextField } from '@lm-org/rds';`}
                      />
                    </div>

                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add this code above the &apos;return&apos; statement in{" "}
                        <code>App.tsx</code> page:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`const [showDrawer, setShowDrawer] = useState(false);
const [formData, setFormData] = useState({
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  country: '',
  notes: '',
});`}
                      />
                    </div>

                    <div>
                      <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                        Add this code inside your page, between the{" "}
                        <code>&lt;ThemeProvider&gt;</code> tags:
                      </div>
                      <CodeBlock
                        language="tsx"
                        code={`<Button variant="filled" onClick={() => setShowDrawer(true)}>
  Open Drawer
</Button>

<Drawer
  open={showDrawer}
  onClose={() => setShowDrawer(false)}
  title="User Settings"
  showCloseButton={true}
  showBackdrop={true}
  closeOnBackdropClick={true}
  className="bg-[--md-sys-color-surface]"
>
  <div className="space-y-6">
    <div className="space-y-4">
      <TextField
        id="drawer-name"
        label="Full Name"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        fullWidth
      />
      <TextField
        id="drawer-email"
        label="Email Address"
        type="email"
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        fullWidth
      />
      <TextField
        id="drawer-phone"
        label="Phone Number"
        type="tel"
        value={formData.phone}
        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
        fullWidth
      />
      <TextField
        id="drawer-address"
        label="Address"
        value={formData.address}
        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
        fullWidth
      />
      <div className="grid grid-cols-2 gap-4">
        <TextField
          id="drawer-city"
          label="City"
          value={formData.city}
          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
          fullWidth
        />
        <TextField
          id="drawer-country"
          label="Country"
          value={formData.country}
          onChange={(e) => setFormData({ ...formData, country: e.target.value })}
          fullWidth
        />
      </div>
      <TextField
        id="drawer-notes"
        label="Additional Notes"
        multiline
        rows={4}
        value={formData.notes}
        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
        fullWidth
      />
    </div>
  </div>
  
  {/* Footer with buttons - fixed at bottom */}
  <div className="sticky bottom-0 bg-[--md-sys-color-surface] border-t border-[--md-sys-color-outline-variant] p-4 mt-6 -mx-4 -mb-4">
    <div className="flex justify-end gap-3">
      <Button
        variant="text"
        onClick={() => {
          setShowDrawer(false);
          setFormData({
            name: '',
            email: '',
            phone: '',
            address: '',
            city: '',
            country: '',
            notes: '',
          });
        }}
      >
        Discard
      </Button>
      <Button
        variant="filled"
        onClick={() => {
          // Handle save logic here
          console.log('Form data:', formData);
          setShowDrawer(false);
        }}
      >
        Save
      </Button>
    </div>
  </div>
</Drawer>`}
                      />
                    </div>
                  </div>
                </Accordion>
              </div>
            </Card>
          </section>

          {/* Best Practices Section */}
          <section id="best-practices" className="mb-12">
            <SectionHeader title="Best Practices" description="Guidelines for using the overlays with proper accessibility and user experience." variant="h2" />
            <BestPractices
              variant="simple"
              doItems={[
                {
                  text: "Use modals for important actions that require user attention",
                },
                {
                  text: "Provide clear ways to dismiss overlays (close button, escape key)",
                },
                {
                  text: "Ensure proper focus management and keyboard navigation",
                },
                { text: "Keep overlay content focused and relevant" },
                {
                  text: "Consider mobile responsiveness when implementing overlays",
                },
                {
                  text: "Use appropriate z-index values to ensure proper layering",
                },
                {
                  text: "Include proper ARIA labels and roles for accessibility",
                },
              ]}
              dontItems={[
                {
                  text: "Don't use overlays for navigation (use proper navigation instead)",
                },
                { text: "Avoid nesting overlays unless absolutely necessary" },
                {
                  text: "Avoid creating overlays that are too large for mobile screens",
                },
                { text: "Don't forget to restore focus when overlays close" },
                {
                  text: "Avoid using overlays for simple confirmations when inline options work",
                },
                { text: "Don't make overlays difficult to dismiss" },
                {
                  text: "Avoid using overlays for content that should be part of the main flow",
                },
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Forms",
              path: "/docs/patterns/forms",
            }}
            nextPage={{
              title: "Notifications",
              path: "/docs/patterns/notifications",
            }}
          />
        </div>

        <div className="hidden w-64 3xl:block" />
      </div>

      {/* Dialog Overlay */}
      <Dialog
        open={showDialog}
        onClose={() => setShowDialog(false)}
        maxWidth="sm"
      >
        <div className="flex items-start gap-3 text-[--md-sys-color-on-surface]">
          <AlertCircle className="w-5 h-5 text-[--md-sys-color-error] flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="mb-2 text-lg font-medium">Delete Item</h3>
            <p className="text-[--md-sys-color-on-surface-variant] mb-4">
              Are you sure you want to delete this item? This action cannot be
              undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="text" onClick={() => setShowDialog(false)}>
                Cancel
              </Button>
              <Button
                variant="filled"
                color="error"
                onClick={() => setShowDialog(false)}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      </Dialog>

      {/* Drawer Overlay */}
      <Drawer
        open={showDrawer}
        onClose={() => setShowDrawer(false)}
        title="User Settings"
        showCloseButton={true}
        showBackdrop={true}
        closeOnBackdropClick={true}
        className="bg-[--md-sys-color-surface]"
      >
        <div className="space-y-6">
          <div className="space-y-4">
            <TextField
              id="drawer-name"
              label="Full Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              fullWidth
            />
            <TextField
              id="drawer-email"
              label="Email Address"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              fullWidth
            />
            <TextField
              id="drawer-phone"
              label="Phone Number"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              fullWidth
            />
            <TextField
              id="drawer-address"
              label="Address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              fullWidth
            />
            <div className="grid grid-cols-2 gap-4">
              <TextField
                id="drawer-city"
                label="City"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                fullWidth
              />
              <TextField
                id="drawer-country"
                label="Country"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                fullWidth
              />
            </div>
            <TextField
              id="drawer-notes"
              label="Additional Notes"
              multiline
              rows={4}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              fullWidth
            />
          </div>
        </div>
        
        {/* Footer with buttons - fixed at bottom */}
        <div className="sticky bottom-0 bg-[--md-sys-color-surface] border-t border-[--md-sys-color-outline-variant] p-4 mt-6 -mx-4 -mb-4">
          <div className="flex justify-end gap-3">
            <Button
              variant="text"
              onClick={() => {
                setShowDrawer(false);
                setFormData({
                  name: '',
                  email: '',
                  phone: '',
                  address: '',
                  city: '',
                  country: '',
                  notes: '',
                });
              }}
            >
              Discard
            </Button>
            <Button
              variant="filled"
              onClick={() => {
                // Handle save logic here
                console.log('Form data:', formData);
                setShowDrawer(false);
              }}
            >
              Save
            </Button>
          </div>
        </div>
      </Drawer>

      {/* Modal Overlay */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Modal Title"
        maxWidth="lg"
      >
        <div className="space-y-4">
          <p className="text-[--md-sys-color-on-surface] px-6">
            This is a modal dialog. It&apos;s useful for displaying content that
            requires user interaction.
          </p>
          <Divider className="!border-[--md-sys-color-outline-variant]" />
          <div className="flex justify-end gap-2 px-6">
            <Button variant="text" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="filled" onClick={() => setShowModal(false)}>
              Submit
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Overlays;
