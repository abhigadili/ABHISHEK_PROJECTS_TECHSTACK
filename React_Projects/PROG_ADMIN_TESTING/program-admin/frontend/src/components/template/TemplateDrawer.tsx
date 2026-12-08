import React, { useState, useEffect } from 'react';
import { Drawer } from 'vaul';
import type { Template } from '../../types/types';
import { ConfigurationPanel } from './drawer/ConfigurationPanel';
import { PolicyPreview } from './drawer/PolicyPreview';
import { DrawerHeader } from './drawer/DrawerHeader';
import type { ConfigurationState, AdvancedOptionsState } from './drawer/types';

interface TemplateDrawerProps {
  template: Template | null;
  onClose: () => void;
  open: boolean;
  policyName: string;
  segments: any;
  policyDescription: string;
  onPolicyNameChange: (name: string) => void;
  onPolicyDescriptionChange: (description: string) => void;
  onUseTemplate: (templateData: any) => void;
  onThresholdTypeChange: (type: 'spend' | 'quantity' | 'none') => void;
  onQuantityTypeChange: (type: 'mix-match' | 'combo' | 'generic') => void;
  initialThresholdType?: 'spend' | 'quantity' | 'none';
  initialQuantityType?: 'mix-match' | 'combo' | 'generic';
  onVirtualCurrenciesChange: (currencies: any[]) => void;
}

export function TemplateDrawer({
  template,
  onClose,
  open,
  policyName,
  segments,
  policyDescription,
  onPolicyNameChange,
  onPolicyDescriptionChange,
  onUseTemplate,
  onThresholdTypeChange,
  onQuantityTypeChange,
  initialThresholdType = 'spend',
  initialQuantityType = 'mix-match',
  onVirtualCurrenciesChange
}: TemplateDrawerProps) {
  // Configuration state
  // const purses = useSelector((state: any) => state.auth.pursePolicies);
  // const availablePurse = purses ? purses.map((p: any) => ({id: p.name, label: p.name})) : [];
  
  const [configState, setConfigState] = useState<ConfigurationState>({
    thresholdType: initialThresholdType,
    quantityType: initialQuantityType,
    minSpend: template?.defaultValues.minSpend.toString() || '100',
    minQuantity: '1',
    isRewardEnabled: false,
    isOfferEnabled: false,
    isVirtualCurrencyEnabled: false, // Set to false by default
    rewards: [],
    offers: [],
    virtualCurrencies: [
      { 
        id: 'Points', 
        value: template?.defaultValues.points.toString() || '100', 
        multiplier: '1', 
        activeInput: 'value',
        type: 'value'
      }
    ],
    configMode: 'threshold',
    adjustmentType: 'mcp',
    partnerCode: ''
  });

  // Advanced options state
  const [advancedState, setAdvancedState] = useState<AdvancedOptionsState>({
    isExpanded: false,
    canPreview: false,
    addResultToLog: false,
    folderGateRule: false,
    divisions: 'All',
    maxActivityAge: '30',
    priority: '1',
  });

  useEffect(() => {
    onVirtualCurrenciesChange(configState.virtualCurrencies);
  }, [configState.virtualCurrencies]);

  useEffect(() => {
    if (open && template) {
      // console.log('checking template selection', open, template)
      // Reset configuration state when drawer opens with a template
      setConfigState({
        thresholdType: initialThresholdType,
        quantityType: initialQuantityType,
        minSpend: template.defaultValues.minSpend.toString() || '100',
        minQuantity: '1',
        isRewardEnabled: false,
        isOfferEnabled: false,
        isVirtualCurrencyEnabled: false,
        rewards: [],
        offers: [],
        virtualCurrencies: [
          { 
            id: 'Points', 
            value: template.defaultValues.points.toString() || '100', 
            multiplier: '1', 
            activeInput: 'value',
            type: 'value'
          }
        ],
        configMode: 'threshold',
        adjustmentType: 'mcp',
        partnerCode: ''
      });
      
      // Reset advanced state as well
      setAdvancedState({
        isExpanded: false,
        canPreview: false,
        addResultToLog: false,
        folderGateRule: false,
        divisions: 'All',
        maxActivityAge: '30',
        priority: '1',
      });
    }
  }, [template]);

  if (!template) return null;

  const handleConfigChange = (updates: Partial<ConfigurationState>) => {
    setConfigState(prev => {
      const newState = { ...prev, ...updates };
      
      // Notify parent of threshold/quantity type changes
      if (updates.thresholdType) {
        onThresholdTypeChange(updates.thresholdType);
      }
      if (updates.quantityType) {
        onQuantityTypeChange(updates.quantityType);
      }
      
      return newState;
    });
  };

  const handleAdvancedChange = (updates: Partial<AdvancedOptionsState>) => {
    setAdvancedState(prev => ({ ...prev, ...updates }));
  };

  const handleUsePromo = () => {
    // Assuming template contains all these fields
    const templateData = {
      virtualCurrencies: configState.virtualCurrencies,
      minSpend: configState.minSpend || 0,
      advancedState: advancedState,
      configState: configState     
    };

    onUseTemplate(templateData);
    onClose();
  };

  return (
    <Drawer.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()} shouldScaleBackground={false}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-50" />
        <Drawer.Content className="fixed bottom-0 right-0 top-0 flex w-[1000px] flex-col rounded-l-xl bg-white z-50">
          <Drawer.Title className="sr-only">
            Configure Template - {template.title}
          </Drawer.Title>
          <Drawer.Description className="sr-only">
            Configure and customize the {template.title} template settings
          </Drawer.Description>

          <DrawerHeader
            template={template}
            onClose={onClose}
            onSave={() => onClose()}
            onUse={handleUsePromo}
          />

          <div className="flex flex-1 divide-x divide-outline-variant">
            <ConfigurationPanel
              template={template}
              configState={configState}
              advancedState={advancedState}
              onConfigChange={handleConfigChange}
              onAdvancedChange={handleAdvancedChange}
            />

            <div className="w-2/5 p-6 overflow-y-auto max-h-[calc(100vh-72px)]">
              <PolicyPreview
                template={template}
                policyName={policyName}
                policyDescription={policyDescription}
                thresholdType={configState.thresholdType}
                minSpend={configState.minSpend}
                minQuantity={configState.minQuantity}
                isRewardEnabled={configState.isRewardEnabled}
                isOfferEnabled={configState.isOfferEnabled}
                rewards={configState.rewards}
                offers={configState.offers}
                isVirtualCurrencyEnabled={configState.isVirtualCurrencyEnabled}
                virtualCurrencies={configState.virtualCurrencies}
                onPolicyNameChange={onPolicyNameChange}
                onPolicyDescriptionChange={onPolicyDescriptionChange}
              />
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}