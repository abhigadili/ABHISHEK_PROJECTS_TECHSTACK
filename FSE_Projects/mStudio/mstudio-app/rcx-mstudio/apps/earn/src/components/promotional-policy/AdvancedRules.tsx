import React, { useState } from 'react';
import { Card, Button, Chip, TextField, Select } from '@lm-org/rds';
import {
  Plus,
  Search,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  ArrowLeft,
  Save,
  Play,
  Copy,
  Trash2,
  Edit,
  Eye,
  Check,
  X,
  AlertTriangle,
  Info,
  Calendar,
  User,
  Target,
  Zap,
  Layers,
  Code,
  TestTube
} from 'lucide-react';

interface Promotion{
  id: string;
  name: string;
  description: string;
  status: 'active' | 'inactive' | 'draft';
  type: 'earn' | 'burn';
  priority: number;
  lastModified: string;
  createdBy: string;
  rulesCount: number;
}

interface Condition {
  id: string;
  field: string;
  operator: string;
  value: string;
  groupType?: 'all' | 'any';
  children?: Condition[];
}

interface Action {
  id: string;
  type: string;
  parameters: Record<string, any>;
}

interface Rule {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'inactive';
  effectiveFrom: string;
  effectiveTo?: string;
  conditions: Condition[];
  actions: Action[];
  priority: number;
}

const AdvancedRules: React.FC = () => {
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion| null>(null);
  const [selectedRule, setSelectedRule] = useState<Rule | null>(null);
  const [showRuleBuilder, setShowRuleBuilder] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Sample promotions data
  const promotions: Promotion[] = [
    {
      id: '1',
      name: 'Welcome Bonus Promotion',
      description: 'New member welcome bonus and onboarding rules',
      status: 'active',
      type: 'earn',
      priority: 100,
      lastModified: '2024-01-15',
      createdBy: 'John Doe',
      rulesCount: 5
    },
    {
      id: '2',
      name: 'Tier Upgrade Rules',
      description: 'Advanced tier upgrade and downgrade logic',
      status: 'active',
      type: 'earn',
      priority: 90,
      lastModified: '2024-01-20',
      createdBy: 'Jane Smith',
      rulesCount: 8
    },
    {
      id: '3',
      name: 'Redemption Limits',
      description: 'Point redemption limits and restrictions',
      status: 'draft',
      type: 'burn',
      priority: 80,
      lastModified: '2024-01-25',
      createdBy: 'Mike Johnson',
      rulesCount: 3
    },
    {
      id: '4',
      name: 'Fraud Prevention',
      description: 'Anti-fraud and security rules',
      status: 'active',
      type: 'earn',
      priority: 95,
      lastModified: '2024-01-18',
      createdBy: 'Sarah Wilson',
      rulesCount: 12
    }
  ];

  // Sample rules data for selected promotion
  const rules: Rule[] = [
    {
      id: '1',
      name: 'Check Current Tier',
      description: 'CTM can not be initiated if Tier is already at target level',
      status: 'active',
      effectiveFrom: '2024-01-01',
      priority: 40,
      conditions: [
        {
          id: '1',
          field: '@Activity.type',
          operator: 'Equals',
          value: 'Set Tier'
        },
        {
          id: '2',
          field: '@Activity.reasonCode',
          operator: 'Equals',
          value: '3000000'
        }
      ],
      actions: [
        {
          id: '1',
          type: 'Set Persist',
          parameters: { value: false }
        },
        {
          id: '2',
          type: 'Throw Error',
          parameters: { 
            message: 'Initiating a Competitive Tier Match to a lower level is not allowed',
            code: 5018
          }
        }
      ]
    },
    {
      id: '2',
      name: 'Check Targets',
      description: 'Ensure only Gold and Platinum are used with CTM',
      status: 'active',
      effectiveFrom: '2024-01-01',
      priority: 10,
      conditions: [
        {
          id: '3',
          field: '@Member.Tiers.Base.level.name',
          operator: 'Is in list of',
          value: "['Platinum', 'Platinum - No EC', 'NOIR', 'NOIR - No EC']"
        }
      ],
      actions: [
        {
          id: '3',
          type: 'Set Persist',
          parameters: { value: true }
        }
      ]
    }
  ];

  const filteredPromotions = promotions.filter(promotion => {
    const matchesSearch = promotion.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         promotion.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || promotion.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusChip = (status: string) => {
    const statusConfig = {
      active: { badgeColor: 'bg-[#30814b]', label: 'Active' },
      inactive: { badgeColor: 'bg-[#B3261E]', label: 'Inactive' },
      draft: { badgeColor: 'bg-[--md-sys-color-primary]', label: 'Draft' }
    };
    const config = statusConfig[status as keyof typeof statusConfig];
    return (
      <Chip 
        label={config.label} 
        className={`[&_.rds-chip-badge]:${config.badgeColor} [&_.rds-chip-badge]:text-white`}
      />
    );
  };

  const getTypeChip = (type: string) => {
    const badgeColor = type === 'earn' ? 'bg-[--md-sys-color-primary]' : 'bg-orange-600';
    return (
      <Chip
        label={type === 'earn' ? 'Earn' : 'Burn'}
        className={`[&_.rds-chip-badge]:${badgeColor} [&_.rds-chip-badge]:text-white`}
      />
    );
  };

  const renderPromotionsList = () => (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[--md-sys-color-on-surface]">
            Advanced Rules
          </h1>
          <p className="text-[--md-sys-color-on-surface-variant]">
            Configure advanced earning and burning rules for your promotions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outlined" startIcon={<Plus className="w-4 h-4" />}>
            New Promotion
          </Button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Search promotions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 pl-10 border border-[--md-sys-color-outline-variant] rounded-lg focus:outline-none focus:ring-2 focus:ring-[--md-sys-color-primary] focus:border-transparent"
          />
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-[--md-sys-color-on-surface-variant]" />
        </div>
        <div className="flex gap-2">
          <Chip
            label="All"
            variant={filterStatus === 'all' ? 'filled' : 'outlined'}
            onClick={() => setFilterStatus('all')}
          />
          <Chip
            label="Active"
            variant={filterStatus === 'active' ? 'filled' : 'outlined'}
            onClick={() => setFilterStatus('active')}
          />
          <Chip
            label="Draft"
            variant={filterStatus === 'draft' ? 'filled' : 'outlined'}
            onClick={() => setFilterStatus('draft')}
          />
        </div>
      </div>

      {/* Promotions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPromotions.map((promotion) => (
          <Card
            key={promotion.id}
            className="p-6 border border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] transition-colors cursor-pointer"
            onClick={() => {
              setSelectedPromotion(promotion);
              setShowRuleBuilder(true);
            }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  promotion.type === 'earn' 
                    ? 'bg-[--md-sys-color-primary]/10 text-[--md-sys-color-primary]'
                    : 'bg-[--md-sys-color-secondary]/10 text-[--md-sys-color-secondary]'
                }`}>
                  {promotion.type === 'earn' ? <Target className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
                    {promotion.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    {getTypeChip(promotion.type)}
                    {getStatusChip(promotion.status)}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
            </div>
            
            <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-4">
              {promotion.description}
            </p>
            
            <div className="flex items-center justify-between text-sm text-[--md-sys-color-on-surface-variant]">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <Layers className="w-4 h-4" />
                  {promotion.rulesCount} rules
                </span>
                <span className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  {promotion.createdBy}
                </span>
              </div>
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {new Date(promotion.lastModified).toLocaleDateString()}
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderRuleBuilder = () => (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b border-[--md-sys-color-outline-variant] p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outlined"
              size="icon"
              onClick={() => {
                setShowRuleBuilder(false);
                setSelectedPromotion(null);
                setSelectedRule(null);
              }}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-[--md-sys-color-on-surface]">
                {selectedPromotion?.name}
              </h1>
              <p className="text-[--md-sys-color-on-surface-variant]">
                Advanced rule configuration and management
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outlined" startIcon={<Plus className="w-4 h-4" />}>
              New Rule
            </Button>
            <Button variant="outlined" startIcon={<Save className="w-4 h-4" />}>
              Save
            </Button>
            <Button startIcon={<Play className="w-4 h-4" />}>
              Publish
            </Button>
          </div>
        </div>
      </div>

      {/* Rules List */}
      <div className="flex-1 p-6 overflow-auto">
        <div className="space-y-4">
          {rules.map((rule) => (
            <Card
              key={rule.id}
              className={`p-6 border transition-all duration-200 ${
                selectedRule?.id === rule.id
                  ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container]/5'
                  : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary]'
              }`}
              onClick={() => setSelectedRule(rule)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
                      {rule.name}
                    </h3>
                    {getStatusChip(rule.status)}
                    <Chip
                      label={`Priority: ${rule.priority}`}
                      color="primary"
                    />
                  </div>
                  <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">
                    {rule.description}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-[--md-sys-color-on-surface-variant]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      Effective: {new Date(rule.effectiveFrom).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Layers className="w-4 h-4" />
                      {rule.conditions.length} conditions
                    </span>
                    <span className="flex items-center gap-1">
                      <Zap className="w-4 h-4" />
                      {rule.actions.length} actions
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button size="icon" iconVariant="standard" title="Edit">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button size="icon" iconVariant="standard" title="Copy">
                    <Copy className="w-4 h-4" />
                  </Button>
                  <Button size="icon" iconVariant="standard" title="View">
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button size="icon" iconVariant="standard" title="Delete">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );

  const renderRuleEditor = () => (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b border-[--md-sys-color-outline-variant] p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outlined"
              size="icon"
              onClick={() => setSelectedRule(null)}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-[--md-sys-color-on-surface]">
                {selectedRule?.name}
              </h1>
              <p className="text-[--md-sys-color-on-surface-variant]">
                Rule configuration and testing
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outlined" startIcon={<TestTube className="w-4 h-4" />}>
              Test Rule
            </Button>
            <Button variant="outlined" startIcon={<Save className="w-4 h-4" />}>
              Save
            </Button>
            <Button startIcon={<Play className="w-4 h-4" />}>
              Publish
            </Button>
          </div>
        </div>
      </div>

      {/* Rule Details */}
      <div className="flex-1 p-6 overflow-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Rule Configuration */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface] mb-4">
                Rule Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  id="rule-name"
                  label="Rule Name"
                  value={selectedRule?.name || ''}
                  onChange={() => {}}
                />
                <TextField
                  id="rule-priority"
                  label="Priority"
                  type="number"
                  value={selectedRule?.priority.toString() || ''}
                  onChange={() => {}}
                />
                <div className="md:col-span-2">
                  <TextField
                    id="rule-description"
                    label="Description"
                    value={selectedRule?.description || ''}
                    onChange={() => {}}
                    multiline
                    rows={3}
                  />
                </div>
              </div>
            </Card>

            {/* Conditions */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
                  Conditions
                </h3>
                <div className="flex items-center gap-2">
                  <Button variant="outlined"  startIcon={<Plus className="w-4 h-4" />}>
                    Add Condition
                  </Button>
                  <Button variant="outlined"  startIcon={<Layers className="w-4 h-4" />}>
                    Add Group
                  </Button>
                </div>
              </div>
              
              <div className="space-y-3">
                {selectedRule?.conditions.map((condition) => (
                  <div key={condition.id} className="flex items-center gap-3 p-3 border border-[--md-sys-color-outline-variant] rounded-lg">
                    <div className="flex items-center gap-2">
                      <Button size="icon" iconVariant="standard" >
                        <ChevronUp className="w-4 h-4" />
                      </Button>
                      <Button size="icon" iconVariant="standard" >
                        <ChevronDown className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="flex-1 grid grid-cols-3 gap-3">
                      <Select
                        id={`condition-field-${condition.id}`}
                        label="Field"
                        value={condition.field}
                        onChange={() => {}}
                        options={[
                          { value: '@Activity.type', label: 'Activity Type' },
                          { value: '@Activity.reasonCode', label: 'Reason Code' },
                          { value: '@Member.Tiers.Base.level.name', label: 'Member Tier' }
                        ]}
                      />
                      <Select
                        id={`condition-operator-${condition.id}`}
                        label="Operator"
                        value={condition.operator}
                        onChange={() => {}}
                        options={[
                          { value: 'Equals', label: 'Equals' },
                          { value: 'Not Equals', label: 'Not Equals' },
                          { value: 'Is in list of', label: 'Is in list of' },
                          { value: 'Greater than', label: 'Greater than' }
                        ]}
                      />
                      <TextField
                        id={`condition-value-${condition.id}`}
                        label="Value"
                        value={condition.value}
                        onChange={() => {}}
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <Button size="icon" iconVariant="standard"  title="Formula">
                        <Code className="w-4 h-4" />
                      </Button>
                      <Button size="icon" iconVariant="standard"  title="Confirm">
                        <Check className="w-4 h-4" />
                      </Button>
                      <Button size="icon" iconVariant="standard"  title="Copy">
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button size="icon" iconVariant="standard"  title="Delete">
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Actions */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
                  Actions
                </h3>
                <Button variant="outlined"  startIcon={<Plus className="w-4 h-4" />}>
                  Add Action
                </Button>
              </div>
              
              <div className="space-y-3">
                {selectedRule?.actions.map((action) => (
                  <div key={action.id} className="flex items-center gap-3 p-3 border border-[--md-sys-color-outline-variant] rounded-lg">
                    <div className="flex items-center gap-2">
                      <Button size="icon" iconVariant="standard" >
                        <ChevronUp className="w-4 h-4" />
                      </Button>
                      <Button size="icon" iconVariant="standard" >
                        <ChevronDown className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="flex-1">
                      <div className="grid grid-cols-2 gap-3">
                        <Select
                          id={`action-type-${action.id}`}
                          label="Action Type"
                          value={action.type}
                          onChange={() => {}}
                          options={[
                            { value: 'Set Persist', label: 'Set Persist' },
                            { value: 'Throw Error', label: 'Throw Error' },
                            { value: 'Set Variable', label: 'Set Variable' },
                            { value: 'Log Message', label: 'Log Message' }
                          ]}
                        />
                        {action.type === 'Throw Error' ? (
                          <div className="space-y-2">
                            <TextField
                              id={`action-message-${action.id}`}
                              label="Error Message"
                              value={action.parameters.message || ''}
                              onChange={() => {}}
                            />
                            <TextField
                              id={`action-code-${action.id}`}
                              label="Error Code"
                              value={action.parameters.code?.toString() || ''}
                              onChange={() => {}}
                            />
                          </div>
                        ) : (
                          <TextField
                            id={`action-value-${action.id}`}
                            label="Value"
                            value={action.parameters.value?.toString() || ''}
                            onChange={() => {}}
                          />
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button size="icon" iconVariant="standard"  title="Formula">
                        <Code className="w-4 h-4" />
                      </Button>
                      <Button size="icon" iconVariant="standard"  title="Confirm">
                        <Check className="w-4 h-4" />
                      </Button>
                      <Button size="icon" iconVariant="standard"  title="Copy">
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button size="icon" iconVariant="standard"  title="Delete">
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Rule Preview & Testing */}
          <div className="space-y-6">
            {/* Rule Status */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface] mb-4">
                Rule Status
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[--md-sys-color-on-surface]">Status</span>
                  {getStatusChip(selectedRule?.status || 'active')}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[--md-sys-color-on-surface]">Priority</span>
                  <span className="font-medium">{selectedRule?.priority}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[--md-sys-color-on-surface]">Effective From</span>
                  <span className="text-sm">{new Date(selectedRule?.effectiveFrom || '').toLocaleDateString()}</span>
                </div>
              </div>
            </Card>

            {/* Test Data */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface] mb-4">
                Test Data
              </h3>
              <div className="space-y-3">
                <Select
                  id="test-data-select"
                  label="Test Data"
                  value=""
                  onChange={() => {}}
                  options={[
                    { value: 'select', label: 'Select test record...' },
                    { value: 'member1', label: 'Member: John Doe (Gold)' },
                    { value: 'member2', label: 'Member: Jane Smith (Platinum)' }
                  ]}
                />
                <Button variant="outlined" startIcon={<TestTube className="w-4 h-4" />} className="w-full">
                  Test Rule
                </Button>
              </div>
            </Card>

            {/* Rule Summary */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface] mb-4">
                Rule Summary
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-[--md-sys-color-primary]" />
                  <span className="text-[--md-sys-color-on-surface-variant]">
                    {selectedRule?.conditions.length} conditions defined
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[--md-sys-color-secondary]" />
                  <span className="text-[--md-sys-color-on-surface-variant]">
                    {selectedRule?.actions.length} actions configured
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[--md-sys-color-warning]" />
                  <span className="text-[--md-sys-color-on-surface-variant]">
                    Rule is active and will be evaluated
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );

  if (selectedRule) {
    return renderRuleEditor();
  }

  if (showRuleBuilder && selectedPromotion) {
    return renderRuleBuilder();
  }

  return renderPromotionsList();
};

export default AdvancedRules;
