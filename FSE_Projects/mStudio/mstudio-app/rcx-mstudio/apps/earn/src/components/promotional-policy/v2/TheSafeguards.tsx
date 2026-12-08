import React, { useState } from 'react';
import { Card, TextField, Checkbox } from '@lm-org/rds';
import {
  Shield,
  DollarSign,
  Users,
  Clock,
  Calendar,
  Target,
  Lock,
  Eye,
  User,
  RotateCcw,
  Calculator,
  Settings,
  CheckCircle,
  AlertTriangle,
  Info,
  TrendingUp,
  Activity
} from 'lucide-react';

interface TheSafeguardsProps {}

const TheSafeguards: React.FC<TheSafeguardsProps> = () => {
  const [budgetLimit, setBudgetLimit] = useState<string>('0');
  const [maxRedemptions, setMaxRedemptions] = useState<string>('0');
  const [maxPerCustomer, setMaxPerCustomer] = useState<string>('0');
  const [cooldownPeriod, setCooldownPeriod] = useState<string>('0');
  const [fraudProtection, setFraudProtection] = useState<boolean>(true);
  const [ageRestriction, setAgeRestriction] = useState<boolean>(false);
  const [geographicRestriction, setGeographicRestriction] = useState<boolean>(false);

  // Reset functions for safeguards configuration
  const resetBudgetControls = () => {
    setBudgetLimit('0');
  };

  const resetUsageLimits = () => {
    setMaxRedemptions('0');
    setMaxPerCustomer('0');
    setCooldownPeriod('0');
  };

  const resetSecurityRules = () => {
    setFraudProtection(true);
    setAgeRestriction(false);
    setGeographicRestriction(false);
  };


  return (
    <div className="flex h-full">
      {/* Left Panel - Main Content */}
      <div className="flex-1 p-6 space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-full bg-[--md-sys-color-primary] flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-xl font-bold text-[--md-sys-color-on-surface]">Safeguards</h1>
              <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                Set business rules, budgetary limits, and controls to protect your promotion
              </p>
            </div>
          </div>
        </div>

        {/* Step Content */}
        <div className="space-y-6">

      {/* Budget Controls Section */}
      <Card className="p-4 border border-[--md-sys-color-outline-variant] transition-colors duration-200 max-w-[800px]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[--md-sys-color-primary-container] flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-[--md-sys-color-primary]" />
            </div>
            <div>
              <h2 className="text-base text-[--md-sys-color-on-surface]">Budget Controls</h2>
              <p className="text-xs text-[--md-sys-color-on-surface-variant]">Set spending limits and budget constraints</p>
            </div>
          </div>
          <button
            onClick={resetBudgetControls}
            className="flex items-center gap-2 px-2 py-1 text-xs text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] rounded-lg transition-colors duration-200"
            title="Reset budget settings"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>

        <div className="w-full">
          <div className="space-y-4 w-full">
            <div className="space-y-2">
              <TextField
                id="budget-limit"
                label="Total Budget Limit"
                value={budgetLimit}
                onChange={(e) => setBudgetLimit(e.target.value)}
                type="number"
                placeholder="0"
                prefix={<DollarSign className="w-4 h-4" />}
                className="w-full max-w-[300px]"
              />
              {budgetLimit && (
                <div className="flex items-center gap-2 text-xs text-green-600">
                  <CheckCircle className="w-3 h-3" />
                  <span>Budget limit: {budgetLimit === '0' ? 'No limit' : `$${budgetLimit}`}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Usage Limits Section */}
      <Card className="p-4 border border-[--md-sys-color-outline-variant] transition-colors duration-200 max-w-[800px]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[--md-sys-color-primary-container] flex items-center justify-center">
              <Users className="w-4 h-4 text-[--md-sys-color-primary]" />
            </div>
            <div>
              <h2 className="text-base text-[--md-sys-color-on-surface]">Usage Limits</h2>
              <p className="text-xs text-[--md-sys-color-on-surface-variant]">Control how many times the promotion can be used</p>
            </div>
          </div>
          <button
            onClick={resetUsageLimits}
            className="flex items-center gap-2 px-2 py-1 text-xs text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] rounded-lg transition-colors duration-200"
            title="Reset usage settings"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>

        <div className="w-full">
          <div className="flex flex-wrap gap-4 w-full">
            <div className="space-y-2">
              <TextField
                id="max-redemptions"
                label="Maximum Total Redemptions"
                value={maxRedemptions}
                onChange={(e) => setMaxRedemptions(e.target.value)}
                type="number"
                placeholder="0"
                prefix={<Target className="w-4 h-4" />}
                className="w-full max-w-[300px]"
              />
              {maxRedemptions && (
                <div className="flex items-center gap-2 text-xs text-green-600">
                  <CheckCircle className="w-3 h-3" />
                  <span>Max redemptions: {maxRedemptions === '0' ? 'No limit' : maxRedemptions}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <TextField
                id="max-per-customer"
                label="Max Redemptions Per Customer"
                value={maxPerCustomer}
                onChange={(e) => setMaxPerCustomer(e.target.value)}
                type="number"
                placeholder="0"
                prefix={<Users className="w-4 h-4" />}
                className="w-full max-w-[300px]"
              />
              {maxPerCustomer && (
                <div className="flex items-center gap-2 text-xs text-green-600">
                  <CheckCircle className="w-3 h-3" />
                  <span>Per customer limit: {maxPerCustomer === '0' ? 'No limit' : maxPerCustomer}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <TextField
                id="cooldown-period"
                label="Cooldown Period (hours)"
                value={cooldownPeriod}
                onChange={(e) => setCooldownPeriod(e.target.value)}
                type="number"
                placeholder="0"
                prefix={<Clock className="w-4 h-4" />}
                className="w-full max-w-[300px]"
              />
              {cooldownPeriod && (
                <div className="flex items-center gap-2 text-xs text-green-600">
                  <CheckCircle className="w-3 h-3" />
                  <span>Cooldown: {cooldownPeriod === '0' ? 'No limit' : `${cooldownPeriod} hours`}</span>
                </div>
              )}
            </div>
          </div>
          </div>
      </Card>

      {/* Security Rules Section */}
      <Card className="p-4 border border-[--md-sys-color-outline-variant] transition-colors duration-200 max-w-[800px]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[--md-sys-color-primary-container] flex items-center justify-center">
              <Shield className="w-4 h-4 text-[--md-sys-color-primary]" />
            </div>
            <div>
              <h2 className="text-base text-[--md-sys-color-on-surface]">Security Rules</h2>
              <p className="text-xs text-[--md-sys-color-on-surface-variant]">Protect against fraud and abuse</p>
            </div>
          </div>
          <button
            onClick={resetSecurityRules}
            className="flex items-center gap-2 px-2 py-1 text-xs text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] rounded-lg transition-colors duration-200"
            title="Reset security settings"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>

        <div className="w-full">
          <div className="space-y-3 w-full">
            <div className="flex flex-wrap gap-4 w-full">
              <Card
                className={`p-3 cursor-pointer transition-colors duration-200 flex-1 max-w-[260px] ${
                  fraudProtection
                    ? '!border-1 !border-[--md-sys-color-primary] !bg-[--md-sys-color-surface]'
                    : 'border border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary]'
                }`}
                onClick={() => setFraudProtection(!fraudProtection)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center border border-orange-200 bg-orange-50">
                    <Lock className="w-4 h-4 text-orange-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-[--md-sys-color-on-surface] truncate">
                      Fraud Protection
                    </h3>
                    <p className="text-xs text-[--md-sys-color-primary] font-medium">
                      Advanced detection
                    </p>
                  </div>
                  {fraudProtection && (
                    <CheckCircle className="w-5 h-5 text-[--md-sys-color-primary] flex-shrink-0" />
                  )}
                </div>
              </Card>

              <Card
                className={`p-3 cursor-pointer transition-colors duration-200 flex-1 max-w-[260px] ${
                  ageRestriction
                    ? '!border-1 !border-[--md-sys-color-primary] !bg-[--md-sys-color-surface]'
                    : 'border border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary]'
                }`}
                onClick={() => setAgeRestriction(!ageRestriction)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center border border-blue-200 bg-blue-50">
                    <Calendar className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-[--md-sys-color-on-surface] truncate">
                      Age Restriction
                    </h3>
                    <p className="text-xs text-[--md-sys-color-primary] font-medium">
                      18+ verification
                    </p>
                  </div>
                  {ageRestriction && (
                    <CheckCircle className="w-5 h-5 text-[--md-sys-color-primary] flex-shrink-0" />
                  )}
                </div>
              </Card>

              <Card
                className={`p-3 cursor-pointer transition-colors duration-200 flex-1 max-w-[260px] ${
                  geographicRestriction
                    ? '!border-1 !border-[--md-sys-color-primary] !bg-[--md-sys-color-surface]'
                    : 'border border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary]'
                }`}
                onClick={() => setGeographicRestriction(!geographicRestriction)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center border border-green-200 bg-green-50">
                    <Target className="w-4 h-4 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-[--md-sys-color-on-surface] truncate">
                      Geographic Restriction
                    </h3>
                    <p className="text-xs text-[--md-sys-color-primary] font-medium">
                      Region limits
                    </p>
                  </div>
                  {geographicRestriction && (
                    <CheckCircle className="w-5 h-5 text-[--md-sys-color-primary] flex-shrink-0" />
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </Card>
        </div>
      </div>

      {/* Right Panel - Configuration Summary */}
      <div className="w-96 border-l border-[--md-sys-color-outline-variant] p-6 flex flex-col">
        <div className="flex-1">
          {/* Empty space for content if needed */}
        </div>
        
        {/* Configuration Summary - Sticky to bottom */}
        <div className="p-4 rounded-lg border border-[--md-sys-color-primary] shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
                <Calculator className="w-3 h-3 text-white" />
              </div>
              <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">Summary</h4>
              <div className="ml-auto">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              </div>
            </div>
            
            <div className="space-y-3">
              {/* Budget Limit */}
              <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
                    <DollarSign className="w-2 h-2 text-white" />
                  </div>
                  <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Budget Limit</span>
                </div>
                <span className="text-xs font-semibold text-[--md-sys-color-primary]">
                  {budgetLimit === '0' ? 'No limit' : `$${budgetLimit}`}
                </span>
              </div>

              {/* Max Redemptions */}
              <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                    <Target className="w-2 h-2 text-white" />
                  </div>
                  <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Max Redemptions</span>
                </div>
                <span className="text-xs font-semibold text-blue-600">
                  {maxRedemptions === '0' ? 'No limit' : maxRedemptions}
                </span>
              </div>

              {/* Max Per Customer */}
              <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                    <Users className="w-2 h-2 text-white" />
                  </div>
                  <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Per Customer</span>
                </div>
                <span className="text-xs font-semibold text-green-600">
                  {maxPerCustomer === '0' ? 'No limit' : maxPerCustomer}
                </span>
              </div>

              {/* Cooldown Period */}
              <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-purple-500 rounded-full flex items-center justify-center">
                    <Clock className="w-2 h-2 text-white" />
                  </div>
                  <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Cooldown</span>
                </div>
                <span className="text-xs font-semibold text-purple-600">
                  {cooldownPeriod === '0' ? 'No limit' : `${cooldownPeriod}h`}
                </span>
              </div>

              {/* Security Features */}
              <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-orange-500 rounded-full flex items-center justify-center">
                    <Shield className="w-2 h-2 text-white" />
                  </div>
                  <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Security</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-xs font-semibold text-orange-600">
                    {[fraudProtection, ageRestriction, geographicRestriction].filter(Boolean).length} enabled
                  </span>
                  <CheckCircle className="w-3 h-3 text-green-500" />
                </div>
              </div>

              {/* Status Indicator */}
              <div className="pt-2 border-t border-[--md-sys-color-outline-variant]/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-xs text-[--md-sys-color-on-surface-variant]">Configuration Status</span>
                  </div>
                  <span className="text-xs font-medium text-green-600">Ready</span>
                </div>
              </div>
            </div>
          </div>
      </div>
    </div>
  );
};

export default TheSafeguards;
