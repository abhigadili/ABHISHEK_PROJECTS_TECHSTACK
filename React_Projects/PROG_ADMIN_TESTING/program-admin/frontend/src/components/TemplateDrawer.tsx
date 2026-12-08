// import { useState, useEffect } from 'react';
// import { Drawer } from 'vaul';
// import { 
//   X, DollarSign, Trophy, Gift, Package, ChevronDown, Plus, Trash2, 
//   Save, FileText, AlertCircle, Settings, Hash, UserPlus, PartyPopper,
//   TrendingUp, Coins, ShoppingCart, Zap, Eye
// } from 'lucide-react';
// import type { Template } from '../types/types';
// import { useSelector } from 'react-redux';

// interface TemplateDrawerProps {
//   template: Template | null;
//   onClose: () => void;
//   open: boolean;
//   policyName: string;
//   policyDescription: string;
//   onPolicyNameChange: (name: string) => void;
//   onPolicyDescriptionChange: (description: string) => void;
//   onUseTemplate: (templateData: any) => void;
//   onThresholdTypeChange?: (type: 'spend' | 'quantity' | 'none') => void;
//   onQuantityTypeChange?: (type: 'mix-match' | 'combo' | 'Generic') => void;
//   initialThresholdType?: 'spend' | 'quantity' | 'none';
//   initialQuantityType?: 'mix-match' | 'combo' | 'Generic';
//   onVirtualCurrenciesChange: (currencies: any[]) => void;
// }

// interface RewardItem {
//   id: string;
//   multiplier: string;
// }

// interface VirtualCurrencyItem {
//   id: string;
//   value: string;
//   multiplier: string;
//   activeInput: 'value' | 'multiplier';
// }

// export function TemplateDrawer({ 
//   template, 
//   onClose, 
//   open,
//   policyName,
//   policyDescription,
//   onPolicyNameChange,
//   onPolicyDescriptionChange,
//   onUseTemplate,
//   onThresholdTypeChange,
//   onQuantityTypeChange,
//   initialThresholdType = 'spend',
//   initialQuantityType = 'Generic',
//   onVirtualCurrenciesChange
// }: TemplateDrawerProps) {
//   const [minSpend, setMinSpend] = useState(template?.defaultValues.minSpend.toString() || '');
//   const [minQuantity, setMinQuantity] = useState('1');
//   const [thresholdType, setThresholdType] = useState<'spend' | 'quantity' | 'none'>(initialThresholdType);
//   const [quantityType, setQuantityType] = useState<'mix-match' | 'combo' | 'Generic'>(initialQuantityType);
//   const [rewards, setRewards] = useState<RewardItem[]>([]);
//   const [isRewardEnabled, setIsRewardEnabled] = useState(false);
//   const [isVirtualCurrencyEnabled, setIsVirtualCurrencyEnabled] = useState(false);
//   const [virtualCurrencies, setVirtualCurrencies] = useState<VirtualCurrencyItem[]>([
//     { id: 'points', value: '100', multiplier: '1', activeInput: 'value' }
//   ]);
//   const [isAdvancedOptionsExpanded, setIsAdvancedOptionsExpanded] = useState(false);
//   const [canPreview, setCanPreview] = useState(false);
//   const [addResultToLog, setAddResultToLog] = useState(false);
//   const [folderGateRule, setFolderGateRule] = useState(false);
//   const [divisions, setDivisions] = useState('All');
//   const [maxActivityAge, setMaxActivityAge] = useState('30');
//   const [priority, setPriority] = useState('1');

//   // Get all possible reward types for checking if a type is disabled
//   const allRewardTypes = [
//     { id: 'reward', label: 'Reward', icon: Gift },
//     { id: 'virtualCurrency', label: 'Virtual Currency', icon: Trophy }
//   ];

//   useEffect(() => {
//     onVirtualCurrenciesChange(virtualCurrencies);
//   }, [virtualCurrencies]);

//   // Initialize reward types based on template when drawer opens
//   useEffect(() => {
//     if (template && open) {
//       if (template.id === 'spend-more') {
//         setThresholdType('spend');
//         setMinSpend(template.defaultValues.minSpend.toString());
//         setIsVirtualCurrencyEnabled(true);
//         setVirtualCurrencies([
//           { id: 'points', value: template.defaultValues.points.toString(), multiplier: '1', activeInput: 'value' }
//         ]);
//       } else if (template.id === 'first-purchase') {
//         setThresholdType('quantity');
//         setMinQuantity('1');
//         setIsVirtualCurrencyEnabled(true);
//         setVirtualCurrencies([
//           { id: 'points', value: '500', multiplier: '1', activeInput: 'value' }
//         ]);
//       } else if (template.id === 'enrollment-bonus') {
//         setThresholdType('none');
//         setIsVirtualCurrencyEnabled(true);
//         setVirtualCurrencies([
//           { id: 'points', value: '200', multiplier: '1', activeInput: 'value' }
//         ]);
//       } else {
//         // Custom template
//         setThresholdType(initialThresholdType);
//       }
      
//       // Initialize quantity type from props
//       setQuantityType(initialQuantityType);
//     }
//   }, [template, open, initialThresholdType, initialQuantityType]);

//   // Notify parent component when threshold type or quantity type changes
//   useEffect(() => {
//     if (onThresholdTypeChange) {
//       onThresholdTypeChange(thresholdType);
//     }
//   }, [thresholdType, onThresholdTypeChange]);

//   useEffect(() => {
//     if (onQuantityTypeChange) {
//       onQuantityTypeChange(quantityType);
//     }
//   }, [quantityType, onQuantityTypeChange]);

//   if (!template) return null;

//   const isSpendMoreTemplate = template.id === 'spend-more';
//   const isBuyMoreTemplate = template.id === 'first-purchase';
//   const isEnrollmentBonusTemplate = template.id === 'enrollment-bonus';
//   const isCustomTemplate = template.id === 'custom-template';

//   // const availableRewards = [
//   //   { id: '40_off_groceries', label: '40% off on groceries' },
//   //   { id: '20_off_electronics', label: '20% off on electronics' },
//   //   { id: 'free_shipping', label: 'Free shipping on next order' },
//   //   { id: 'bogo_deal', label: 'Buy one get one free' },
//   //   { id: '10_off_total', label: '10% off on total purchase' }
//   // ];

//   // const availablePurses = [
//   //   { id: 'points', label: 'Points' },
//   //   { id: 'cashback', label: 'Cashback' },
//   //   { id: 'credits', label: 'Credits' },
//   //   { id: 'tokens', label: 'Tokens' }
//   // ];

//   const availablePurses = useSelector((state: any) => state.auth.pursePolicies).map((p: any) => ({id: p.name, label: p.name}));
//   const availableRewards = useSelector((state: any) => state.auth.rewardPolicies)?.filter((r: any) => r.intendedUse === 'Reward').map((p: any) => ({id: p.name, label: p.name}));

//   const divisionOptions = [
//     'All',
//     'North America',
//     'Europe',
//     'Asia Pacific',
//     'Latin America',
//     'Middle East & Africa'
//   ];

//   const addReward = () => {
//     setRewards(prev => [...prev, { id: availableRewards[0].id, multiplier: '1' }]);
//   };

//   const removeReward = (index: number) => {
//     setRewards(prev => prev.filter((_, i) => i !== index));
//   };

//   const updateReward = (index: number, field: keyof RewardItem, value: string) => {
//     setRewards(prev => prev.map((reward, i) => 
//       i === index ? { ...reward, [field]: value } : reward
//     ));
//   };

//   const addVirtualCurrency = () => {
//     // Find first available purse not already selected
//     const usedPurseIds = virtualCurrencies.map(vc => vc.id);
//     const availablePurse = availablePurses.find((p: any) => !usedPurseIds.includes(p.id));
    
//     if (availablePurse) {
//       setVirtualCurrencies(prev => [...prev, { id: availablePurse.id, value: '100', multiplier: '1', activeInput: 'value' }]);
//     }
//   };

//   const removeVirtualCurrency = (index: number) => {
//     setVirtualCurrencies(prev => prev.filter((_, i) => i !== index));
//   };

//   const updateVirtualCurrency = (index: number, field: keyof VirtualCurrencyItem, value: string) => {
//     setVirtualCurrencies(prev => prev.map((currency, i) => 
//       i === index ? { ...currency, [field]: value } : currency
//     ));
//   };

//   const toggleVirtualCurrencyInputType = (index: number) => {
//     setVirtualCurrencies(prev => prev.map((currency, i) => 
//       i === index ? { 
//         ...currency, 
//         activeInput: currency.activeInput === 'value' ? 'multiplier' : 'value' 
//       } : currency
//     ));
//   };

//   const toggleReward = () => {
//     setIsRewardEnabled(!isRewardEnabled);
//     if (!isRewardEnabled && rewards.length === 0) {
//       setRewards([{ id: availableRewards[0].id, multiplier: '1' }]);
//     }
//   };

//   const toggleVirtualCurrency = () => {
//     setIsVirtualCurrencyEnabled(!isVirtualCurrencyEnabled);
//   };

//   const handleSaveTemplate = () => {
//     // TODO: Implement save template functionality
//     onClose();
//   };

//   const handleUsePromo = () => {
//     // Assuming template contains all these fields
//     const templateData = {
//       virtualCurrencies: virtualCurrencies,
//       minSpend: minSpend || 0,
     
//     };

//     onUseTemplate(templateData);
//     onClose();
//   };

//   // Get available purses that haven't been selected yet
//   const getAvailablePurses = (currentIndex: number) => {
//     const usedPurseIds = virtualCurrencies.map((vc, i) => i !== currentIndex ? vc.id : null).filter(Boolean) as string[];
//     return availablePurses.filter((p: any) => !usedPurseIds.includes(p.id));
//   };

//   const handleThresholdTypeChange = (type: 'spend' | 'quantity' | 'none') => {
//     setThresholdType(type);
//   };

//   const handleQuantityTypeChange = (type: 'mix-match' | 'combo' | 'Generic') => {
//     setQuantityType(type);
//   };

//   return (
//     <Drawer.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()} shouldScaleBackground={false}>
//       <Drawer.Portal>
//         <Drawer.Overlay className="fixed inset-0 bg-black/40 z-50" />
//         <Drawer.Content className="fixed bottom-0 right-0 top-0 flex w-[1000px] flex-col rounded-l-xl bg-white z-50">
//           {/* <Drawer.Title> */}
//           <Drawer.Title>
//           <div className="flex items-center justify-between border-b border-outline-variant p-4">
//             <div className="flex items-center gap-3">
//               <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
//                 <template.icon className="h-5 w-5 text-primary" />
//               </div>
//               <div>
//                 <h2 className="text-lg font-semibold text-on-surface">{template.title}</h2>
//                 <p className="text-sm text-on-surface-variant">{template.description}</p>
//               </div>
//             </div>
//             <div className="flex items-center gap-2">
//               <button
//                 onClick={handleSaveTemplate}
//                 className="flex items-center gap-2 px-4 py-2 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container-highest transition-colors"
//               >
//                 <Save className="h-5 w-5" />
//                 <span className="text-sm font-medium">Save Promo</span>
//               </button>
//               <button
//                 onClick={handleUsePromo}
//                 className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary/90 transition-colors"
//               >
//                 <Plus className="h-5 w-5" />
//                 <span className="text-sm font-medium">Use Promo</span>
//               </button>
//               <button
//                 onClick={onClose}
//                 className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container-highest"
//               >
//                 <X className="h-5 w-5" />
//               </button>
//             </div>
//           </div>
//           </Drawer.Title>

//           <div className="flex flex-1 divide-x divide-outline-variant">
//             {/* Configuration Panel */}
//             <div className="w-3/5 overflow-y-auto p-6 max-h-[calc(100vh-72px)]">
//               <h3 className="mb-6 text-lg font-medium text-on-surface">Configuration</h3>

//               <div className="space-y-6">
//                 {/* Threshold Configuration or Enrollment Info */}
//                 {isEnrollmentBonusTemplate ? (
//                   <div className="p-5 rounded-lg bg-purple-50">
//                     <h4 className="text-base font-medium text-purple-800 mb-4">Enrollment Trigger</h4>
                    
//                     <div className="flex items-center gap-3 p-4 bg-purple-100 text-purple-800 rounded-lg">
//                       <UserPlus className="w-5 h-5 shrink-0" />
//                       <div>
//                         <p className="font-medium">Automatic Enrollment Reward</p>
//                         <p className="text-sm mt-1">
//                           This promotion will automatically trigger whenever a new member completes the registration process. 
//                           It's perfect for welcoming new users with a special bonus to encourage their first interaction with your platform.
//                         </p>
//                       </div>
//                      </div>
                    
//                     <div className="mt-4 flex items-center gap-3 p-4 bg-blue-100 text-blue-800 rounded-lg">
//                       <PartyPopper className="w-5 h-5 shrink-0" />
//                       <div>
//                         <p className="font-medium">Best Practices</p>
//                         <p className="text-sm mt-1">
//                           Consider combining this with a time-limited offer to encourage immediate engagement. 
//                           You can also segment new users based on acquisition channel to provide tailored welcome rewards.
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 ) : isSpendMoreTemplate ? (
//                   <div className="p-5 rounded-lg bg-blue-50">
//                     <h4 className="text-base font-medium text-blue-800 mb-4">Threshold Configuration</h4>
                    
//                     <div className="mb-4">
//                       <label className="mb-2 block text-sm font-medium text-on-surface">
//                         Minimum Spend
//                       </label>
//                       <div className="relative">
//                         <DollarSign className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
//                         <input
//                           type="number"
//                           value={minSpend}
//                           onChange={(e) => setMinSpend(e.target.value)}
//                           className="w-full rounded-lg border border-outline-variant px-10 py-2 text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
//                           placeholder="Enter minimum spend amount"
//                         />
//                       </div>
//                     </div>
                    
//                     <div className="flex items-center gap-3 p-4 bg-blue-100 text-blue-800 rounded-lg">
//                       <TrendingUp className="w-5 h-5 shrink-0" />
//                       <div>
//                         <p className="font-medium">Spend More, Get More</p>
//                         <p className="text-sm mt-1">
//                           This promotion rewards members who spend above a certain threshold. It's an effective way to increase average order value and encourage larger purchases. Members will receive rewards proportional to their spending amount.
//                         </p>
//                       </div>
//                     </div>
                    
//                     <div className="mt-4 flex items-center gap-3 p-4 bg-green-100 text-green-800 rounded-lg">
//                       <Coins className="w-5 h-5 shrink-0" />
//                       <div>
//                         <p className="font-medium">Tip: Tiered Rewards</p>
//                         <p className="text-sm mt-1">
//                           Consider creating multiple spend thresholds with increasing rewards to motivate customers to spend even more. For example: $50 = 500 points, $100 = 1,200 points, $150 = 2,000 points.
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 ) : isBuyMoreTemplate ? (
//                   <div className="p-5 rounded-lg bg-blue-50">
//                     <h4 className="text-base font-medium text-blue-800 mb-4">Threshold Configuration</h4>
                    
//                     <div className="mb-4">
//                       <label className="mb-2 block text-sm font-medium text-on-surface">
//                         Minimum Quantity
//                       </label>
//                       <div className="relative">
//                         <ShoppingCart className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
//                         <input
//                           type="number"
//                           value={minQuantity}
//                           onChange={(e) => setMinQuantity(e.target.value)}
//                           className="w-full rounded-lg border border-outline-variant px-10 py-2 text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
//                           placeholder="Enter minimum quantity"
//                           min="1"
//                         />
//                       </div>
//                     </div>
                    
//                     <div className="flex items-center gap-3 p-4 bg-blue-100 text-blue-800 rounded-lg">
//                       <ShoppingCart className="w-5 h-5 shrink-0" />
//                       <div>
//                         <p className="font-medium">Buy More, Get More</p>
//                         <p className="text-sm mt-1">
//                           This promotion rewards members based on the quantity of items purchased. It encourages customers to add more items to their cart, increasing both basket size and overall revenue. Perfect for driving volume-based sales and clearing inventory.
//                         </p>
//                       </div>
//                     </div>
                    
//                     <div className="mt-4 flex items-center gap-3 p-4 bg-purple-100 text-purple-800 rounded-lg">
//                       <Zap className="w-5 h-5 shrink-0" />
//                       <div>
//                         <p className="font-medium">Tip: Product Categories</p>
//                         <p className="text-sm mt-1">
//                           For maximum effectiveness, target specific product categories that complement each other. For example, "Buy 3 shirts and get 500 bonus points" or "Purchase any 5 items from our new collection and earn double points."
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 ) : (
//                   <div className="p-5 rounded-lg bg-blue-50">
//                     <h4 className="text-base font-medium text-blue-800 mb-4">Threshold Configuration</h4>
                    
//                     <div className="mb-4">
//                       <label className="mb-2 block text-sm font-medium text-on-surface">
//                         Threshold Type
//                       </label>
//                       <div className="flex gap-2">
//                         <button
//                           onClick={() => handleThresholdTypeChange('spend')}
//                           className={`flex-1 flex items-center gap-2 justify-center px-4 py-2 rounded-lg border transition-all ${
//                             thresholdType === 'spend'
//                               ? 'border-primary bg-primary/5 text-primary'
//                               : 'border-outline-variant text-on-surface hover:bg-surface-container-highest'
//                           }`}
//                         >
//                           <DollarSign className="h-5 w-5" />
//                           <span className="text-sm font-medium">Spend</span>
//                         </button>
//                         <button
//                           onClick={() => handleThresholdTypeChange('quantity')}
//                           className={`flex-1 flex items-center gap-2 justify-center px-4 py-2 rounded-lg border transition-all ${
//                             thresholdType === 'quantity'
//                               ? 'border-primary bg-primary/5 text-primary'
//                               : 'border-outline-variant text-on-surface hover:bg-surface-container-highest'
//                           }`}
//                         >
//                           <Package className="h-5 w-5" />
//                           <span className="text-sm font-medium">Quantity</span>
//                         </button>
//                         <button
//                           onClick={() => handleThresholdTypeChange('none')}
//                           className={`flex-1 flex items-center gap-2 justify-center px-4 py-2 rounded-lg border transition-all ${
//                             thresholdType === 'none'
//                               ? 'border-primary bg-primary/5 text-primary'
//                               : 'border-outline-variant text-on-surface hover:bg-surface-container-highest'
//                           }`}
//                         >
//                           <X className="h-5 w-5" />
//                           <span className="text-sm font-medium">None</span>
//                         </button>
//                       </div>
//                     </div>

//                     {/* Quantity Type Selection - Only show when quantity is selected */}
//                     {thresholdType === 'quantity' && (
//                       <div className="mb-4">
//                         <label className="mb-2 block text-sm font-medium text-on-surface">
//                           Quantity Type
//                         </label>
//                         <div className="flex gap-2">
//                           <button
//                             onClick={() => handleQuantityTypeChange('mix-match')}
//                             className={`flex-1 flex items-center gap-2 justify-center px-4 py-2 rounded-lg border transition-all ${
//                               quantityType === 'mix-match'
//                                 ? 'border-primary bg-primary/5 text-primary'
//                                 : 'border-outline-variant text-on-surface hover:bg-surface-container-highest'
//                             }`}
//                           >
//                             <span className="text-sm font-medium">Mix & Match</span>
//                           </button>
//                           <button
//                             onClick={() => handleQuantityTypeChange('combo')}
//                             className={`flex-1 flex items-center gap-2 justify-center px-4 py-2 rounded-lg border transition-all ${
//                               quantityType === 'combo'
//                                 ? 'border-primary bg-primary/5 text-primary'
//                                 : 'border-outline-variant text-on-surface hover:bg-surface-container-highest'
//                             }`}
//                           >
//                             <span className="text-sm font-medium">Combo</span>
//                           </button>
//                           <button
//                             onClick={() => handleQuantityTypeChange('Generic')}
//                             className={`flex-1 flex items-center gap-2 justify-center px-4 py-2 rounded-lg border transition-all ${
//                               quantityType === 'Generic'
//                                 ? 'border-primary bg-primary/5 text-primary'
//                                 : 'border-outline-variant text-on-surface hover:bg-surface-container-highest'
//                             }`}
//                           >
//                             <span className="text-sm font-medium">Generic</span>
//                           </button>
//                         </div>
//                       </div>
//                     )}

//                     {/* Threshold Input */}
//                     <div>
//                       <label className="mb-2 block text-sm font-medium text-on-surface">
//                         {thresholdType === 'spend' 
//                           ? 'Spend' 
//                           : thresholdType === 'quantity'
//                           ? quantityType === 'mix-match' ? 'Quantity' : 'Primary Product Quantity'
//                           : 'No Threshold Required'}
//                       </label>
//                       {thresholdType === 'none' ? (
//                         <div className="flex items-center gap-3 p-4 bg-blue-100 text-blue-800 rounded-lg">
//                           <AlertCircle className="w-5 h-5" />
//                           <p>No spend or quantity is required to run this promo. It will apply automatically.</p>
//                         </div>
//                       ) : thresholdType === 'spend' ? (
//                         <div className="relative">
//                           <DollarSign className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
//                           <input
//                             type="number"
//                             value={minSpend}
//                             onChange={(e) => setMinSpend(e.target.value)}
//                             className="w-full rounded-lg border border-outline-variant px-10 py-2 text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
//                             placeholder="Enter minimum spend amount"
//                           />
//                         </div>
//                       ) : (
//                         <div>
//                           <div className="relative">
//                             <input
//                               type="number"
//                               value={minQuantity}
//                               onChange={(e) => setMinQuantity(e.target.value)}
//                               className="w-full rounded-lg border border-outline-variant px-4 py-2 text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
//                               placeholder="Enter minimum quantity"
//                             />
//                           </div>
                          
//                           {/* Info card for Combo and Generic */}
//                           {(quantityType === 'combo' || quantityType === 'Generic') && (
//                             <div className="mt-2 flex items-center gap-3 p-4 bg-blue-100 text-blue-800 rounded-lg">
//                               <AlertCircle className="w-5 h-5 shrink-0" />
//                               <p className="text-sm">Secondary & Tertiary products quantity can be defined at the products selection step.</p>
//                             </div>
//                           )}
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 )}

//                 {/* Reward Types Section */}
//                 <div className="p-5 rounded-lg bg-purple-50">
//                   <h4 className="text-base font-medium text-purple-800 mb-4">Reward Configuration</h4>
                  
//                   <div className="space-y-4">
//                     {/* Reward Type */}
//                     <div className={`rounded-lg border transition-all overflow-hidden ${
//                       isRewardEnabled
//                         ? 'border-primary bg-primary/5'
//                         : 'border-outline-variant'
//                     }`}>
//                       <button
//                         onClick={toggleReward}
//                         className="flex w-full items-center gap-3 p-3 cursor-pointer"
//                       >
//                         <Gift className="h-5 w-5" />
//                         <span className="text-sm font-medium">Reward</span>
//                         <div className={`ml-auto h-4 w-8 rounded-full transition-colors ${
//                           isRewardEnabled ? 'bg-primary' : 'bg-surface-container-highest'
//                         }`}>
//                           <div className={`h-4 w-4 transform rounded-full bg-white transition-transform ${
//                             isRewardEnabled ? 'translate-x-4' : 'translate-x-0'
//                           }`} />
//                         </div>
//                       </button>
                      
//                       {isRewardEnabled && (
//                         <div className="border-t border-outline-variant p-3 bg-white">
//                           <div className="space-y-3">
//                             {rewards.map((reward, index) => (
//                               <div key={index} className="space-y-2">
//                                 <div className="flex items-center gap-2">
//                                   <div className="relative flex-1">
//                                     <Gift className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
//                                     <select
//                                       value={reward.id}
//                                       onChange={(e) => updateReward(index, 'id', e.target.value)}
//                                       className="w-full appearance-none rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-10 focus:border-primary focus:ring-2 focus:ring-primary/20"
//                                     >
//                                       {availableRewards.map((option: any) => (
//                                         <option key={option.id} value={option.id}>
//                                           {option.label}
//                                         </option>
//                                       ))}
//                                     </select>
//                                     <ChevronDown className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
//                                   </div>
//                                   {rewards.length > 1 && (
//                                     <button
//                                       onClick={() => removeReward(index)}
//                                       className="p-2 text-on-surface-variant hover:bg-surface-container-highest rounded-lg"
//                                     >
//                                       <Trash2 className="h-5 w-5" />
//                                     </button>
//                                   )}
//                                 </div>
//                                 <div className="relative">
//                                   <X className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
//                                   <input
//                                     type="number"
//                                     value={reward.multiplier}
//                                     onChange={(e) => updateReward(index, 'multiplier', e.target.value)}
//                                     className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
//                                     placeholder="Enter multiplier"
//                                     min="1"
//                                   />
//                                 </div>
//                               </div>
//                             ))}
//                             <button
//                               onClick={addReward}
//                               className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-highest transition-colors"
//                             >
//                               <Plus className="h-5 w-5" />
//                               <span className="text-sm font-medium">Add Another Reward</span>
//                             </button>
//                           </div>
//                         </div>
//                       )}
//                     </div>

//                     {/* Virtual Currency Type */}
//                     <div className={`rounded-lg border transition-all overflow-hidden ${
//                       isVirtualCurrencyEnabled
//                         ? 'border-primary bg-primary/5'
//                         : 'border-outline-variant'
//                     }`}>
//                       <button
//                         onClick={toggleVirtualCurrency}
//                         className="flex w-full items-center gap-3 p-3 cursor-pointer"
//                       >
//                         <Trophy className="h-5 w-5" />
//                         <span className="text-sm font-medium">Virtual Currency</span>
//                         <div className={`ml-auto h-4 w-8 rounded-full transition-colors ${
//                           isVirtualCurrencyEnabled ? 'bg-primary' : 'bg-surface-container-highest'
//                         }`}>
//                           <div className={`h-4 w-4 transform rounded-full bg-white transition-transform ${
//                             isVirtualCurrencyEnabled ? 'translate-x-4' : 'translate-x-0'
//                           }`} />
//                         </div>
//                       </button>
                      
//                       {isVirtualCurrencyEnabled && (
//                         <div className="border-t border-outline-variant p-3 bg-white">
//                           <div className="space-y-3">
//                             {virtualCurrencies.map((currency, index) => (
//                               <div key={index} className="space-y-2 p-3 border border-outline-variant rounded-lg">
//                                 <div className="flex items-center gap-2">
//                                   <div className="relative flex-1">
//                                     <Trophy className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
//                                     <select
//                                       value={currency.id}
//                                       onChange={(e) => updateVirtualCurrency(index, 'id', e.target.value)}
//                                       className="w-full appearance-none rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-10 focus:border-primary focus:ring-2 focus:ring-primary/20"
//                                     >
//                                       {getAvailablePurses(index).map((purse: any) => (
//                                         <option key={purse.id} value={purse.id}>
//                                           {purse.label}
//                                         </option>
//                                       ))}
//                                     </select>
//                                     <ChevronDown className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
//                                   </div>
                                  
//                                   {virtualCurrencies.length > 1 && (
//                                     <button
//                                       onClick={() => removeVirtualCurrency(index)}
//                                       className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
//                                     >
//                                       <Trash2 className="h-5 w-5" />
//                                     </button>
//                                   )}
//                                 </div>
                                
//                                 <div className="flex items-center gap-2 mt-2">
//                                   <button
//                                     onClick={() => toggleVirtualCurrencyInputType(index)}
//                                     className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
//                                       currency.activeInput === 'value'
//                                         ? 'bg-primary text-on-primary'
//                                         : 'bg-surface-container-high text-on-surface-variant'
//                                     }`}
//                                   >
//                                     <Hash className="w-4 h-4" />
//                                     <span>Value</span>
//                                   </button>
//                                   <button
//                                     onClick={() => toggleVirtualCurrencyInputType(index)}
//                                     className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
//                                       currency.activeInput === 'multiplier'
//                                         ? 'bg-primary text-on-primary'
//                                         : 'bg-surface-container-high text-on-surface-variant'
//                                     }`}
//                                   >
//                                     <Hash className="w-4 h-4" />
//                                     <span>Multiplier</span>
//                                   </button>
//                                 </div>
                                
//                                 <div className="mt-2">
//                                   {currency.activeInput === 'value' ? (
//                                     <div className="relative">
//                                       <Hash className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
//                                       <input
//                                         type="number"
//                                         value={currency.value}
//                                         onChange={(e) => updateVirtualCurrency(index, 'value', e.target.value)}
//                                         className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
//                                         placeholder="Enter value"
//                                         min="1"
//                                       />
//                                     </div>
//                                   ) : (
//                                     <div className="relative">
//                                       <Hash className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
//                                       <input
//                                         type="number"
//                                         value={currency.multiplier}
//                                         onChange={(e) => updateVirtualCurrency(index, 'multiplier', e.target.value)}
//                                         className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
//                                         placeholder="Enter multiplier"
//                                         min="1"
//                                       />
//                                     </div>
//                                   )}
//                                 </div>
//                               </div>
//                             ))}
                            
//                             {virtualCurrencies.length < availablePurses.length && (
//                               <button
//                                 onClick={addVirtualCurrency}
//                                 className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-highest transition-colors"
//                               >
//                                 <Plus className="h-5 w-5" />
//                                 <span className="text-sm font-medium">Add Another Currency</span>
//                               </button>
//                             )}
//                           </div>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 </div>

//                 {/* Advanced Options Accordion */}
//                 <div className="border border-outline-variant rounded-lg overflow-hidden">
//                   <button
//                     onClick={() => setIsAdvancedOptionsExpanded(!isAdvancedOptionsExpanded)}
//                     className="w-full flex items-center justify-between p-3 hover:bg-surface-container-highest"
//                   >
//                     <div className="flex items-center gap-2">
//                       <Settings className="h-4 w-4 text-primary" />
//                       <span className="text-sm font-medium text-on-surface">Advanced Options</span>
//                     </div>
//                     <ChevronDown className={`h-4 w-4 text-on-surface-variant transition-transform ${
//                       isAdvancedOptionsExpanded ? 'rotate-180' : ''
//                     }`} />
//                   </button>
                  
//                   {isAdvancedOptionsExpanded && (
//                     <div className="border-t border-outline-variant p-4 space-y-4 bg-surface-container-low">
//                       {/* Checkboxes in a single row */}
//                       <div className="flex items-center gap-6">
//                         <label className="flex items-center gap-2 cursor-pointer">
//                           <input
//                             type="checkbox"
//                             checked={canPreview}
//                             onChange={() => setCanPreview(!canPreview)}
//                             className="rounded border-outline-variant text-primary focus:ring-primary/20"
//                           />
//                           <span className="text-sm text-on-surface">Can Preview</span>
//                         </label>
                        
//                         <label className="flex items-center gap-2 cursor-pointer">
//                           <input
//                             type="checkbox"
//                             checked={addResultToLog}
//                             onChange={() => setAddResultToLog(!addResultToLog)}
//                             className="rounded border-outline-variant text-primary focus:ring-primary/20"
//                           />
//                           <span className="text-sm text-on-surface">Add Result To Log</span>
//                         </label>
                        
//                         <label className="flex items-center gap-2 cursor-pointer">
//                           <input
//                             type="checkbox"
//                             checked={folderGateRule}
//                             onChange={() => setFolderGateRule(!folderGateRule)}
//                             className="rounded border-outline-variant text-primary focus:ring-primary/20"
//                           />
//                           <span className="text-sm text-on-surface">Folder Gate Rule</span>
//                         </label>
//                       </div>
                      
//                       {/* Divisions - full width */}
//                       <div>
//                         <label className="block text-sm font-medium text-on-surface mb-1">Divisions</label>
//                         <div className="relative">
//                           <select
//                             value={divisions}
//                             onChange={(e) => setDivisions(e.target.value)}
//                             className="w-full appearance-none rounded-lg border border-outline-variant bg-white py-2 px-3 pr-8 focus:border-primary focus:ring-2 focus:ring-primary/20"
//                           >
//                             {divisionOptions.map(option => (
//                               <option key={option} value={option}>{option}</option>
//                             ))}
//                           </select>
//                           <ChevronDown className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
//                         </div>
//                       </div>
                      
//                       {/* Max Activity Age and Priority in a single row with equal width */}
//                       <div className="grid grid-cols-2 gap-4">
//                         <div>
//                           <label className="block text-sm font-medium text-on-surface mb-1">Max Activity Age</label>
//                           <input
//                             type="number"
//                             value={maxActivityAge}
//                             onChange={(e) => setMaxActivityAge(e.target.value)}
//                             className="w-full rounded-lg border border-outline-variant bg-white py-2 px-3 focus:border-primary focus:ring-2 focus:ring-primary/20"
//                             min="0"
//                           />
//                         </div>
                        
//                         <div>
//                           <label className="block text-sm font-medium text-on-surface mb-1">Priority</label>
//                           <input
//                             type="number"
//                             value={priority}
//                             onChange={(e) => setPriority(e.target.value)}
//                             className="w-full rounded-lg border border-outline-variant bg-white py-2 px-3 focus:border-primary focus:ring-2 focus:ring-primary/20"
//                             min="1"
//                             max="10"
//                           />
//                         </div>
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>

//             {/* Preview Panel */}
//             <div className="w-2/5 p-6 overflow-y-auto max-h-[calc(100vh-72px)]">
//               <h3 className="mb-6 text-lg font-medium text-on-surface">Promo Preview</h3>
              
//               <div className="rounded-xl bg-primary p-6 text-on-primary mb-6">
//                 <h4 className="mb-4 text-lg font-medium">{policyName || template.title}</h4>
//                 <div className="space-y-3">
//                   {isEnrollmentBonusTemplate ? (
//                     <div className="flex items-center gap-2">
//                       <UserPlus className="h-5 w-5" />
//                       <span>New member enrollment</span>
//                     </div>
//                   ) : thresholdType !== 'none' && (
//                     <div className="flex items-center gap-2">
//                       {thresholdType === 'spend' ? (
//                         <>
//                           <DollarSign className="h-5 w-5" />
//                           <span>Spend ${minSpend || '0'}</span>
//                         </>
//                       ) : (
//                         <>
//                           <Package className="h-5 w-5" />
//                           <span>Buy {minQuantity || '0'} items</span>
//                         </>
//                       )}
//                     </div>
//                   )}
                  
//                   {isRewardEnabled && rewards.map((reward, index) => (
//                     <div key={`reward-${index}`} className="flex items-center gap-2">
//                       <Gift className="h-5 w-5" />
//                       <span>
//                         Get {availableRewards.find((r: any) => r.id === reward.id)?.label}
//                         {reward.multiplier !== '1' && ` (${reward.multiplier}x)`}
//                       </span>
//                     </div>
//                   ))}
                  
//                   {isVirtualCurrencyEnabled && virtualCurrencies.map((currency, index) => (
//                     <div key={`currency-${index}`} className="flex items-center gap-2">
//                       <Trophy className="h-5 w-5" />
//                       <span>
//                         {currency.activeInput === 'value' 
//                           ? `Earn ${currency.value} ${availablePurses.find((p: any) => p.id === currency.id)?.label}`
//                           : `${currency.multiplier}x ${availablePurses.find((p: any) => p.id === currency.id)?.label} Multiplier`
//                         }
//                       </span>
//                     </div>
//                   ))}
//                 </div>
//                 {!isEnrollmentBonusTemplate && thresholdType !== 'none' && (
//                   <p className="mt-4 text-sm text-on-primary/80">
//                     {thresholdType === 'spend'
//                       ? `*Minimum spend of $${minSpend || '0'} required`
//                       : `*Minimum quantity of ${minQuantity || '0'} items required`
//                     }
//                   </p>
//                 )}
//               </div>

//               {/* Policy Details */}
//               <div className="space-y-4">
//                 <h3 className="text-lg font-medium text-on-surface">Policy Details</h3>
//                 <div>
//                   <label className="block text-sm font-medium text-on-surface mb-2">
//                     Policy Name
//                   </label>
//                   <div className="relative">
//                     <FileText className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
//                     <input
//                       type="text"
//                       value={policyName}
//                       onChange={(e) => onPolicyNameChange(e.target.value)}
//                       className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
//                       placeholder="Enter policy name"
//                     />
//                   </div>
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-on-surface mb-2">
//                     Description
//                   </label>
//                   <textarea
//                     value={policyDescription}
//                     onChange={(e) => onPolicyDescriptionChange(e.target.value)}
//                     className="w-full rounded-lg border border-outline-variant bg-white p-4 focus:border-primary focus:ring- 2 focus:ring-primary/20 min-h-[100px]"
//                     placeholder="Enter policy description"
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>
//         </Drawer.Content>
//       </Drawer.Portal>
//     </Drawer.Root>
//   );
// }