import {
  Check,
  AlertCircle,
  Gift,
  Crown,
  Star,
  BadgeCheck,
  ArrowRight,
  MessageSquare,
} from "lucide-react";
import React, { useState, useEffect } from "react";

import { AccessibilitySection } from "../../components/AccessibilitySection";
import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion } from "../../components/common/Accordion/Accordion";
import { Button } from "../../components/common/Button";
import { Dialog } from "../../index";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { SectionHeader } from "../../components/common/SectionHeader";
import { PageHeader } from "../../components/PageHeader";
import { PageNavigation } from "../../components/PageNavigation";

const DialogPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [showPointsDialog, setShowPointsDialog] = useState(false);
  const [showRewardDialog, setShowRewardDialog] = useState(false);
  const [showTierDialog, setShowTierDialog] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  // Sample loyalty data
  const loyaltyData = {
    points: 2500,
    nextTier: "Platinum",
    pointsToNextTier: 1500,
    selectedReward: {
      name: "Free Coffee",
      points: 500,
      expires: "2024-04-15",
    },
  };

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
        title="Dialog"
        description="Dialogs inform users about critical information and require decisions. In loyalty applications, they're used for point redemption, tier upgrades, and important membership notifications."
        icon={<MessageSquare />}
      />

      <div className="flex flex-col gap-8 2xl:flex-row">
        <div className="flex-1 min-w-0">
          <SectionHeader title="Variants" variant="h2" />
          {/* Types */}
          <section className="mb-12">
            <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
              {/* Confirmation Dialog */}
              <div className="space-y-4">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-background]">
                  Confirmation Dialog
                </h3>
                <Button
                  variant="filled"
                  color="error"
                  onClick={() => setShowConfirmDialog(true)}
                >
                  Show Confirmation
                </Button>
              </div>
              {/* Points Status Dialog */}
              <div className="space-y-4">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-background]">
                  Points Status Dialog
                </h3>
                <Button
                  variant="filled"
                  onClick={() => setShowPointsDialog(true)}
                >
                  View Points Status
                </Button>
              </div>

              {/* Reward Redemption Dialog */}
              <div className="space-y-4">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-background]">
                  Reward Redemption Dialog
                </h3>
                <Button
                  variant="filled"
                  onClick={() => setShowRewardDialog(true)}
                >
                  Redeem Reward
                </Button>
              </div>

              {/* Tier Upgrade Dialog */}
              <div className="space-y-4">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-background]">
                  Tier Upgrade Dialog
                </h3>
                <Button
                  variant="filled"
                  onClick={() => setShowTierDialog(true)}
                >
                  Show Tier Status
                </Button>
              </div>
            </div>
          </section>

          {/* Dialog Examples */}
          <Dialog
            open={showPointsDialog}
            onClose={() => setShowPointsDialog(false)}
            title="Points Status"
            maxWidth="md"
            closeOnBackdropClick={false}
          >
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-primary-container] flex items-center justify-center">
                  <Star className="w-6 h-6 text-[--md-sys-color-primary]" />
                </div>
                <div>
                  <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
                    Points Status
                  </h3>
                  <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                    Your current rewards balance
                  </p>
                </div>
              </div>

              <div className="bg-[--md-sys-color-surface-container] p-4 rounded">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                    Available Points
                  </span>
                  <span className="text-2xl font-bold text-[--md-sys-color-on-surface]">
                    {loyaltyData.points}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                      Points to Next Tier
                    </span>
                    <span className="text-[--md-sys-color-on-surface]">
                      {loyaltyData.pointsToNextTier}
                    </span>
                  </div>
                  <div className="h-2 bg-[--md-sys-color-surface-container-highest] rounded-full">
                    <div
                      className="h-2 bg-[--md-sys-color-primary] rounded-full"
                      style={{ width: "60%" }}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                  Recent Activity
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2 rounded hover:bg-[--md-sys-color-surface-container]">
                    <div className="flex items-center gap-3">
                      <BadgeCheck className="w-5 h-5 text-[--md-sys-color-primary]" />
                      <span className="text-[--md-sys-color-on-surface]">
                        Purchase Points
                      </span>
                    </div>
                    <span className="text-[--md-sys-color-primary]">+150</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded hover:bg-[--md-sys-color-surface-container]">
                    <div className="flex items-center gap-3">
                      <Star className="w-5 h-5 text-[--md-sys-color-primary]" />
                      <span className="text-[--md-sys-color-on-surface]">
                        Review Bonus
                      </span>
                    </div>
                    <span className="text-[--md-sys-color-primary]">+50</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-4">
                <Button
                  variant="text"
                  onClick={() => setShowPointsDialog(false)}
                >
                  Close
                </Button>
                <Button
                  variant="filled"
                  onClick={() => setShowPointsDialog(false)}
                >
                  View History
                </Button>
              </div>
            </div>
          </Dialog>

          <Dialog
            open={showRewardDialog}
            onClose={() => setShowRewardDialog(false)}
            title="Redeem Reward"
            maxWidth="md"
            closeOnBackdropClick={true}
          >
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-primary-container] flex items-center justify-center">
                  <Gift className="w-6 h-6 text-[--md-sys-color-primary]" />
                </div>
                <div>
                  <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
                    Redeem Reward
                  </h3>
                  <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                    {loyaltyData.selectedReward.name}
                  </p>
                </div>
              </div>

              <div className="bg-[--md-sys-color-surface-container] p-4 rounded">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                    Required Points
                  </span>
                  <span className="text-2xl font-bold text-[--md-sys-color-on-surface]">
                    {loyaltyData.selectedReward.points}
                  </span>
                </div>
                <div className="text-body-small text-[--md-sys-color-on-surface-variant]">
                  Expires: {loyaltyData.selectedReward.expires}
                </div>
              </div>

              <div className="bg-[--md-sys-color-surface-container] p-4 rounded">
                <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-2">
                  Reward Details
                </h4>
                <ul className="space-y-2 text-[--md-sys-color-on-surface-variant]">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[--md-sys-color-primary]" />
                    Valid at all locations
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[--md-sys-color-primary]" />
                    No additional purchase required
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[--md-sys-color-primary]" />
                    Cannot be combined with other offers
                  </li>
                </ul>
              </div>

              <div className="flex justify-end gap-4">
                <Button
                  variant="text"
                  onClick={() => setShowRewardDialog(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="filled"
                  onClick={() => setShowRewardDialog(false)}
                >
                  Redeem Now
                </Button>
              </div>
            </div>
          </Dialog>

          <Dialog
            open={showTierDialog}
            onClose={() => setShowTierDialog(false)}
            title="Tier Status"
            maxWidth="2xl" width="2xl"
            fullWidth={false}
          >
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-primary-container] flex items-center justify-center">
                  <Crown className="w-6 h-6 text-[--md-sys-color-primary]" />
                </div>
                <div>
                  <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
                    Almost There!
                  </h3>
                  <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                    Tier upgrade available soon
                  </p>
                </div>
              </div>

              <div className="bg-[--md-sys-color-surface-container] p-4 rounded">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                    Points to {loyaltyData.nextTier}
                  </span>
                  <span className="text-2xl font-bold text-[--md-sys-color-on-surface]">
                    {loyaltyData.pointsToNextTier}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="h-2 bg-[--md-sys-color-surface-container-highest] rounded-full">
                    <div
                      className="h-2 bg-[--md-sys-color-primary] rounded-full"
                      style={{ width: "60%" }}
                    />
                  </div>
                  <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                    You&apos;re 60% of the way there!
                  </p>
                </div>
              </div>

              <div className="bg-[--md-sys-color-surface-container] p-4 rounded">
                <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-2">
                  {loyaltyData.nextTier} Benefits
                </h4>
                <ul className="space-y-2 text-[--md-sys-color-on-surface-variant]">
                  <li className="flex items-center gap-2">
                    <ArrowRight className="w-4 h-4 text-[--md-sys-color-primary]" />
                    7% Cashback on all purchases
                  </li>
                  <li className="flex items-center gap-2">
                    <ArrowRight className="w-4 h-4 text-[--md-sys-color-primary]" />
                    Priority customer support
                  </li>
                  <li className="flex items-center gap-2">
                    <ArrowRight className="w-4 h-4 text-[--md-sys-color-primary]" />
                    Exclusive event invitations
                  </li>
                </ul>
              </div>

              <div className="flex justify-end gap-4">
                <Button variant="text" onClick={() => setShowTierDialog(false)}>
                  Close
                </Button>
                <Button
                  variant="filled"
                  onClick={() => setShowTierDialog(false)}
                >
                  View Ways to Earn
                </Button>
              </div>
            </div>
          </Dialog>

          <Dialog
            open={showConfirmDialog}
            onClose={() => setShowConfirmDialog(false)}
            maxWidth="md"
          >
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-full bg-[--md-sys-color-error-container] text-[--md-sys-color-on-error-container]">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">
                    Confirm Point Transfer
                  </h3>
                  <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                    This action cannot be undone
                  </p>
                </div>
              </div>

              <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                Are you sure you want to transfer 1,000 points to your shopping
                credit? Transferred points cannot be converted back.
              </p>

              <div className="flex justify-end gap-4">
                <Button
                  variant="text"
                  onClick={() => setShowConfirmDialog(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="filled"
                  color="error"
                  onClick={() => setShowConfirmDialog(false)}
                >
                  Confirm Transfer
                </Button>
              </div>
            </div>
          </Dialog>

          {/* Implementation */}
          <section className="mb-12">
            <SectionHeader title="Implementation" />
            <div className="space-y-6">
              <div className=" p-6 rounded-xl border border-[--md-sys-color-outline-variant]">
                <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
                  Basic Dialog Usage
                </h3>
                <Accordion
                  title="Show Code"
                  variant="code"
                  defaultExpanded={false}
                  className="mt-4"
                >
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import { Button, Dialog } from "@lm-org/rds";
import { AlertCircle, ArrowRight, BadgeCheck, Check, Crown, Gift, Star } from "lucide-react";
import { useState } from "react";`}
                  />
                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code above the &apos;return&apos; statement of your{" "}
                    <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`const [showPointsDialog, setShowPointsDialog] = useState(false);
const [showRewardDialog, setShowRewardDialog] = useState(false);
const [showTierDialog, setShowTierDialog] = useState(false);
const [showConfirmDialog, setShowConfirmDialog] = useState(false);

// Sample loyalty data
const loyaltyData = {
    points: 2500,
    nextTier: 'Platinum',
    pointsToNextTier: 1500,
    selectedReward: {
        name: 'Free Coffee',
        points: 500,
        expires: '2024-04-15'
    }
};
`}
                  />

                  <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="grid grid-cols-1 gap-12 p-6 md:grid-cols-2">
  {/* Confirmation Dialog */}
  <div className="space-y-4">
      <h3 className="text-title-large font-medium text-[--md-sys-color-on-background] flex items-center gap-2">
          Confirmation Dialog
      </h3>
      <Button variant="filled" color="error" onClick={() => setShowConfirmDialog(true)}>
          Show Confirmation
      </Button>
  </div>
  {/* Points Status Dialog */}
  <div className="space-y-4">
      <h3 className="text-title-large font-medium text-[--md-sys-color-on-background] flex items-center gap-2">
          Points Status Dialog
      </h3>
      <Button variant="filled" onClick={() => setShowPointsDialog(true)}>
          View Points Status
      </Button>
  </div>

  {/* Reward Redemption Dialog */}
  <div className="space-y-4">
      <h3 className="text-title-large font-medium text-[--md-sys-color-on-background] flex items-center gap-2">
          Reward Redemption Dialog
      </h3>
      <Button variant="filled" onClick={() => setShowRewardDialog(true)}>
          Redeem Reward
      </Button>
  </div>

  {/* Tier Upgrade Dialog */}
  <div className="space-y-4">
      <h3 className="text-title-large font-medium text-[--md-sys-color-on-background] flex items-center gap-2">
          Tier Upgrade Dialog

      </h3>
      <Button variant="filled" onClick={() => setShowTierDialog(true)}>
          Show Tier Status
      </Button>
  </div>
</div>
<Dialog
  open={showPointsDialog}
  onClose={() => setShowPointsDialog(false)}
  title="Points Status"
  maxWidth="md"
  closeOnBackdropClick={false}
>
  <div className="space-y-6">
      <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-primary-container] flex items-center justify-center">
              <Star className="w-6 h-6 text-[--md-sys-color-primary]" />
          </div>
          <div>
              <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">Points Status</h3>
              <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">Your current rewards balance</p>
          </div>
      </div>

      <div className="bg-[--md-sys-color-surface-container] p-4 rounded">
          <div className="flex items-center justify-between mb-4">
              <span className="text-body-medium text-[--md-sys-color-on-surface-variant]">Available Points</span>
              <span className="text-2xl font-bold text-[--md-sys-color-on-surface]">{loyaltyData.points}</span>
          </div>
          <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                  <span className="text-body-medium text-[--md-sys-color-on-surface-variant]">Points to Next Tier</span>
                  <span className="text-[--md-sys-color-on-surface]">{loyaltyData.pointsToNextTier}</span>
              </div>
              <div className="h-2 bg-[--md-sys-color-surface-container-highest] rounded-full">
                  <div
                      className="h-2 bg-[--md-sys-color-primary] rounded-full"
                      style={{ width: '60%' }}
                  ></div>
              </div>
          </div>
      </div>

      <div className="space-y-2">
          <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface]">Recent Activity</h4>
          <div className="space-y-2">
              <div className="flex items-center justify-between p-2 rounded hover:bg-[--md-sys-color-surface-container]">
                  <div className="flex items-center gap-3">
                      <BadgeCheck className="w-5 h-5 text-[--md-sys-color-primary]" />
                      <span className="text-[--md-sys-color-on-surface]">Purchase Points</span>
                  </div>
                  <span className="text-[--md-sys-color-primary]">+150</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded hover:bg-[--md-sys-color-surface-container]">
                  <div className="flex items-center gap-3">
                      <Star className="w-5 h-5 text-[--md-sys-color-primary]" />
                      <span className="text-[--md-sys-color-on-surface]">Review Bonus</span>
                  </div>
                  <span className="text-[--md-sys-color-primary]">+50</span>
              </div>
          </div>
      </div>

      <div className="flex justify-end gap-4">
          <Button variant="text" onClick={() => setShowPointsDialog(false)}>
              Close
          </Button>
          <Button variant="filled" onClick={() => setShowPointsDialog(false)}>
              View History
          </Button>
      </div>
  </div>
</Dialog>

<Dialog
  open={showRewardDialog}
  onClose={() => setShowRewardDialog(false)}
  title="Redeem Reward"
  maxWidth="md"
  closeOnBackdropClick={true}
>
  <div className="space-y-6">
      <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-primary-container] flex items-center justify-center">
              <Gift className="w-6 h-6 text-[--md-sys-color-primary]" />
          </div>
          <div>
              <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">Redeem Reward</h3>
              <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">{loyaltyData.selectedReward.name}</p>
          </div>
      </div>

      <div className="bg-[--md-sys-color-surface-container] p-4 rounded">
          <div className="flex items-center justify-between mb-4">
              <span className="text-body-medium text-[--md-sys-color-on-surface-variant]">Required Points</span>
              <span className="text-2xl font-bold text-[--md-sys-color-on-surface]">
                  {loyaltyData.selectedReward.points}
              </span>
          </div>
          <div className="text-body-small text-[--md-sys-color-on-surface-variant]">
              Expires: {loyaltyData.selectedReward.expires}
          </div>
      </div>

      <div className="bg-[--md-sys-color-surface-container] p-4 rounded">
          <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-2">Reward Details</h4>
          <ul className="space-y-2 text-[--md-sys-color-on-surface-variant]">
              <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[--md-sys-color-primary]" />
                  Valid at all locations
              </li>
              <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[--md-sys-color-primary]" />
                  No additional purchase required
              </li>
              <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[--md-sys-color-primary]" />
                  Cannot be combined with other offers
              </li>
          </ul>
      </div>

      <div className="flex justify-end gap-4">
          <Button variant="text" onClick={() => setShowRewardDialog(false)}>
              Cancel
          </Button>
          <Button variant="filled" onClick={() => setShowRewardDialog(false)}>
              Redeem Now
          </Button>
      </div>
  </div>
</Dialog>

<Dialog
  open={showTierDialog}
  onClose={() => setShowTierDialog(false)}
  title="Tier Status"
  maxWidth="2xl"
  width="2xl"
  fullWidth={false}
>
  <div className="space-y-6">
      <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[--md-sys-color-primary-container] flex items-center justify-center">
              <Crown className="w-6 h-6 text-[--md-sys-color-primary]" />
          </div>
          <div>
              <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">Almost There!</h3>
              <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">Tier upgrade available soon</p>
          </div>
      </div>

      <div className="bg-[--md-sys-color-surface-container] p-4 rounded">
          <div className="flex items-center justify-between mb-4">
              <span className="text-body-medium text-[--md-sys-color-on-surface-variant]">Points to {loyaltyData.nextTier}</span>
              <span className="text-2xl font-bold text-[--md-sys-color-on-surface]">
                  {loyaltyData.pointsToNextTier}
              </span>
          </div>
          <div className="space-y-2">
              <div className="h-2 bg-[--md-sys-color-surface-container-highest] rounded-full">
                  <div
                      className="h-2 bg-[--md-sys-color-primary] rounded-full"
                      style={{ width: '60%' }}
                  ></div>
              </div>
              <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                  You're 60% of the way there!
              </p>
          </div>
      </div>

      <div className="bg-[--md-sys-color-surface-container] p-4 rounded">
          <h4 className="text-body-large font-medium text-[--md-sys-color-on-surface] mb-2">{loyaltyData.nextTier} Benefits</h4>
          <ul className="space-y-2 text-[--md-sys-color-on-surface-variant]">
              <li className="flex items-center gap-2">
                  <ArrowRight className="w-4 h-4 text-[--md-sys-color-primary]" />
                  7% Cashback on all purchases
              </li>
              <li className="flex items-center gap-2">
                  <ArrowRight className="w-4 h-4 text-[--md-sys-color-primary]" />
                  Priority customer support
              </li>
              <li className="flex items-center gap-2">
                  <ArrowRight className="w-4 h-4 text-[--md-sys-color-primary]" />
                  Exclusive event invitations
              </li>
          </ul>
      </div>

      <div className="flex justify-end gap-4">
          <Button variant="text" onClick={() => setShowTierDialog(false)}>
              Close
          </Button>
          <Button variant="filled" onClick={() => setShowTierDialog(false)}>
              View Ways to Earn
          </Button>
      </div>
  </div>
</Dialog>

<Dialog
  open={showConfirmDialog}
  onClose={() => setShowConfirmDialog(false)}
  maxWidth="md"
>
  <div className="space-y-6">
      <div className="flex items-center gap-4">
          <div className="p-2 rounded-full bg-[--md-sys-color-error-container] text-[--md-sys-color-on-error-container]">
              <AlertCircle className="w-6 h-6" />
          </div>
          <div>
              <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface]">Confirm Point Transfer</h3>
              <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">This action cannot be undone</p>
          </div>
      </div>

      <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
          Are you sure you want to transfer 1,000 points to your shopping credit?
          Transferred points cannot be converted back.
      </p>

      <div className="flex justify-end gap-4">
          <Button variant="text" onClick={() => setShowConfirmDialog(false)}>
              Cancel
          </Button>
          <Button variant="filled" color="error" onClick={() => setShowConfirmDialog(false)}>
              Confirm Transfer
          </Button>
      </div>
  </div>
</Dialog>`}
                  />
                </Accordion>
              </div>
            </div>
          </section>

          {/* Best Practices */}
          <section className="mb-12">
            <SectionHeader
              title="Best Practices"
              description="Guidelines for implementing dialogs with proper accessibility and user experience."
            />
            <BestPractices
              doItems={[
                { text: "Use clear, action-oriented titles" },
                { text: "Show important information prominently" },
                { text: "Provide visual feedback for actions" },
                { text: "Include confirmation for destructive actions" },
                { text: "Support keyboard navigation" },
              ]}
              dontItems={[
                { text: "Overuse dialogs for non-critical information" },
                { text: "Include too many actions" },
                { text: "Use unclear or ambiguous language" },
                { text: "Nest dialogs within dialogs" },
                { text: "Block important content unnecessarily" },
              ]}
            />
          </section>

          {/* Accessibility */}
          <section id="accessibility" className="mb-12">
            <AccessibilitySection
              componentName="Dialog"
              keyboardShortcuts={[
                { key: "Escape", description: "Close dialog" },
                { key: "Enter", description: "Activate focused button" },
              ]}
              ariaLabels={[
                "Use aria-labelledby to reference dialog title",
                'Set role="dialog" and aria-modal="true"',
              ]}
              screenReaderFeatures={[
                "Dialog title is announced when opened",
                "Focus is trapped within the dialog",
              ]}
              additionalNotes={[
                "Focus returns to trigger element when closed",
                "Provide multiple ways to close the dialog",
              ]}
            />
          </section>

          <PageNavigation
            previousPage={{
              title: "Data Tables",
              path: "/docs/components/data-tables",
            }}
            nextPage={{
              title: "Dividers",
              path: "/docs/components/dividers",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default DialogPage;
