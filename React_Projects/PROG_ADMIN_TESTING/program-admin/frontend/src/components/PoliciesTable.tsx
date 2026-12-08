// import React, { useState, useMemo } from 'react';
// import { 
//   Search, ChevronDown, Filter, Plus, RefreshCw, X, ChevronLeft, ChevronRight,
//   MoreVertical, Edit, Copy, Upload, Trash2
// } from 'lucide-react';
// import { format } from 'date-fns';
// import type { Policy, PolicyStatus, PolicyType, PolicyPriority } from '../types/types';

// interface PoliciesTableProps {
//   policies: Policy[];
//   onCreatePolicy: () => void;
// }

// export function PoliciesTable({ policies, onCreatePolicy }: PoliciesTableProps) {
//   const [searchQuery, setSearchQuery] = useState('');
//   const [selectedStatus, setSelectedStatus] = useState<PolicyStatus | 'all'>('all');
//   const [selectedType, setSelectedType] = useState<PolicyType | 'all'>('all');
//   const [selectedPriority, setSelectedPriority] = useState<PolicyPriority | 'all'>('all');
//   const [selectedCreatedBy, setSelectedCreatedBy] = useState<string | null>(null);
//   const [selectedUpdatedBy, setSelectedUpdatedBy] = useState<string | null>(null);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [activeFilters, setActiveFilters] = useState<string[]>([]);
//   const [openActionMenu, setOpenActionMenu] = useState<string | null>(null);
  
//   const itemsPerPage = 5;

//   const addFilter = (filter: string, value: string) => {
//     if (filter === 'status') {
//       setSelectedStatus(value as PolicyStatus);
//       if (value !== 'all' && !activeFilters.includes(value)) {
//         setActiveFilters(prev => [...prev, value]);
//       }
//     } else if (filter === 'type') {
//       setSelectedType(value as PolicyType);
//       if (value !== 'all' && !activeFilters.includes(value)) {
//         setActiveFilters(prev => [...prev, value]);
//       }
//     } else if (filter === 'priority') {
//       setSelectedPriority(value === 'all' ? 'all': Number(value) as PolicyPriority);
//       if (value !== 'all' && !activeFilters.includes(value)) {
//         setActiveFilters(prev => [...prev, value]);
//       }
//     } else if (filter === 'createdBy') {
//       setSelectedCreatedBy(value);
//       if (value !== null) {
//         setActiveFilters(prev => [...prev, `Created by: ${value}`]);
//       }
//     } else if (filter === 'updatedBy') {
//       setSelectedUpdatedBy(value);
//       if (value !== null) {
//         setActiveFilters(prev => [...prev, `Updated by: ${value}`]);
//       }
//     }
//   };

//   const removeFilter = (filter: string) => {
//     setActiveFilters(prev => prev.filter(f => f !== filter));
    
//     if (filter === 'active' || filter === 'inactive' || filter === 'draft') {
//       setSelectedStatus('all');
//     } else if (filter === 'promo' || filter === 'reward' || filter === 'streak' || filter === 'purse') {
//       setSelectedType('all');
//     } else if (filter.startsWith('Created by:')) {
//       setSelectedCreatedBy(null);
//     } else if (filter.startsWith('Updated by:')) {
//       setSelectedUpdatedBy(null);
//     }
//   };

//   const clearAllFilters = () => {
//     setActiveFilters([]);
//     setSelectedStatus('all');
//     setSelectedType('all');
//     setSelectedPriority('all');
//     setSelectedCreatedBy(null);
//     setSelectedUpdatedBy(null);
//     setSearchQuery('');
//   };

//   const handleActionClick = (policyId: string, action: 'edit' | 'duplicate' | 'publish' | 'delete') => {
//     switch (action) {
//       case 'edit':
//         console.log('Edit policy:', policyId);
//         break;
//       case 'duplicate':
//         console.log('Duplicate policy:', policyId);
//         break;
//       case 'publish':
//         console.log('Publish policy:', policyId);
//         break;
//       case 'delete':
//         console.log('Delete policy:', policyId);
//         break;
//     }
//     setOpenActionMenu(null);
//   };

//   const filteredPolicies = useMemo(() => {
//     return policies.filter(policy => {
//       const matchesSearch = 
//         searchQuery === '' || 
//         policy.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//         policy.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
//         policy.id?.toLowerCase().includes(searchQuery.toLowerCase());
      
//       const matchesStatus = 
//         selectedStatus === 'all' || 
//         policy.status === selectedStatus;
      
//       const matchesType = 
//         selectedType === 'all' || 
//         policy.type === selectedType;
      
//       const matchesPriority = 
//         selectedPriority === 'all' || 
//         policy.priority === selectedPriority;
      
//       const matchesCreatedBy = 
//         selectedCreatedBy === null || 
//         policy.createdBy['login'] === selectedCreatedBy;
      
//       const matchesUpdatedBy = 
//         selectedUpdatedBy === null || 
//         policy.updatedBy['login'] === selectedUpdatedBy;
      
//       return matchesSearch && matchesStatus && matchesType && matchesPriority && matchesCreatedBy && matchesUpdatedBy;
//     });
//   }, [policies, searchQuery, selectedStatus, selectedType, selectedPriority, selectedCreatedBy, selectedUpdatedBy]);

//   // Calculate pagination
//   const totalPages = Math.ceil(filteredPolicies.length / itemsPerPage);
//   const startIndex = (currentPage - 1) * itemsPerPage;
//   const paginatedPolicies = filteredPolicies.slice(startIndex, startIndex + itemsPerPage);

//   const formatDate = (dateString: string) => {
//     return format(new Date(dateString), 'MMM d, yyyy');
//   };

//   const formatDateTime = (dateString: string) => {
//     return format(new Date(dateString), 'MMM d, yyyy HH:mm');
//   };

//   const getPriorityClass = (priority: PolicyPriority) => {
//     return 'inline-flex items-center justify-center w-8 h-8 rounded-full text-white font-medium bg-gray-400';
//   };

//   const getStatusClass = (status: PolicyStatus) => {
//     const classes = {
//       active: 'bg-green-100 text-green-800',
//       inactive: 'bg-red-100 text-red-800',
//       draft: 'bg-gray-100 text-gray-800',
//     };
    
//     return `inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${classes[status]}`;
//   };

//   const getTypeClass = (type: PolicyType) => {
//     const classes: any = {
//       promo: 'bg-orange-100 text-orange-800',
//       reward: 'bg-blue-100 text-blue-800',
//       streak: 'bg-purple-100 text-purple-800',
//       purse: 'bg-green-100 text-green-800',
//     };
    
//     return `inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${classes[type]}`;
//   };

//   return (
//     <div className="bg-white rounded-xl shadow-elevation-1 overflow-hidden">
//       {/* Header */}
//       <div className="p-6 flex items-center justify-between border-b border-outline-variant">
//         <div>
//           <h1 className="text-2xl font-semibold text-on-surface">Policies</h1>
//           <p className="text-on-surface-variant">Manage and create policy rules</p>
//         </div>
//         <div className="flex items-center gap-4">
//           <button 
//             className="flex items-center gap-2 px-4 py-2 rounded-lg text-primary hover:bg-surface-container-highest transition-colors"
//             aria-label="Sync policies"
//           >
//             <RefreshCw className="w-5 h-5" />
//             <span>Sync</span>
//           </button>
//           <button 
//             onClick={onCreatePolicy}
//             className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary/90 transition-colors"
//           >
//             <Plus className="w-5 h-5" />
//             <span>New Policy</span>
//           </button>
//         </div>
//       </div>

//       {/* Filters */}
//       <div className="p-4 border-b border-outline-variant">
//         <div className="flex items-center gap-4 flex-wrap">
//           {/* Search */}
//           <div className="relative flex-1 min-w-[300px]">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant" />
//             <input
//               type="text"
//               placeholder="Search policies..."
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               className="w-full pl-10 pr-4 py-2.5 bg-white rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
//             />
//           </div>

//           {/* Policy Type Filter */}
//           <div className="relative">
//             <select
//               value={selectedType}
//               onChange={(e) => addFilter('type', e.target.value)}
//               className="appearance-none pl-4 pr-10 py-2.5 bg-white rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
//             >
//               <option value="all">All Policy Types</option>
//               <option value="promo">Promotional</option>
//               <option value="reward">Reward</option>
//               <option value="streak">Streak</option>
//               <option value="purse">Purse</option>
//             </select>
//             <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant pointer-events-none" />
//           </div>

//           {/* Status Filter */}
//           <div className="relative">
//             <select
//               value={selectedStatus}
//               onChange={(e) => addFilter('status', e.target.value)}
//               className="appearance-none pl-4 pr-10 py-2.5 bg-white rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
//             >
//               <option value="all">All Status</option>
//               <option value="active">Active</option>
//               <option value="inactive">Inactive</option>
//               <option value="draft">Draft</option>
//             </select>
//             <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant pointer-events-none" />
//           </div>

//           {/* Priority Filter */}
//           <div className="relative">
//             <select
//               value={selectedPriority}
//               onChange={(e) => addFilter('priority', e.target.value)}
//               className="appearance-none pl-4 pr-10 py-2.5 bg-white rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
//             >
//               <option value="all">All Priorities</option>
//               <option value="1">Priority 1</option>
//               <option value="2">Priority 2</option>
//               <option value="3">Priority 3</option>
//               <option value="4">Priority 4</option>
//               <option value="5">Priority 5</option>
//               <option value="6">Priority 6</option>
//               <option value="7">Priority 7</option>
//               <option value="8">Priority 8</option>
//               <option value="9">Priority 9</option>
//             </select>
//             <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant pointer-events-none" />
//           </div>

//           {/* Created By Filter */}
//           <div className="relative">
//             <select
//               value={selectedCreatedBy || ''}
//               onChange={(e) => addFilter('createdBy', e.target.value)}
//               className="appearance-none pl-4 pr-10 py-2.5 bg-white rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
//             >
//               <option value="">Created By</option>
//               <option value="John Smith">John Smith</option>
//               <option value="Sarah Johnson">Sarah Johnson</option>
//               <option value="Mike Wilson">Mike Wilson</option>
//             </select>
//             <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant pointer-events-none" />
//           </div>

//           {/* Updated By Filter */}
//           <div className="relative">
//             <select
//               value={selectedUpdatedBy || ''}
//               onChange={(e) => addFilter('updatedBy', e.target.value)}
//               className="appearance-none pl-4 pr-10 py-2.5 bg-white rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
//             >
//               <option value="">Updated By</option>
//               <option value="John Smith">John Smith</option>
//               <option value="Sarah Johnson">Sarah Johnson</option>
//               <option value="Mike Wilson">Mike Wilson</option>
//             </select>
//             <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant pointer-events-none" />
//           </div>
//         </div>

//         {/* Active Filters */}
//         {activeFilters.length > 0 && (
//           <div className="mt-4 flex items-center gap-2 flex-wrap">
//             {activeFilters.map((filter) => (
//               <div 
//                 key={filter}
//                 className="flex items-center gap-2 px-3 py-1.5 bg-surface-container-low rounded-full text-sm"
//               >
//                 <span>{filter}</span>
//                 <button 
//                   onClick={() => removeFilter(filter)}
//                   className="text-on-surface-variant hover:text-on-surface"
//                   aria-label={`Remove ${filter} filter`}
//                 >
//                   <X className="w-4 h-4" />
//                 </button>
//               </div>
//             ))}
//             <button 
//               onClick={clearAllFilters}
//               className="text-primary hover:text-primary/90 text-sm"
//             >
//               Clear all filters
//             </button>
//           </div>
//         )}
//       </div>

//       {/* Table */}
//       <div className="overflow-x-auto">
//         <table className="w-full">
//           <thead className="bg-surface-container-low text-on-surface-variant text-left text-sm">
//             <tr>
//               <th className="px-6 py-4 font-medium">Policy Name</th>
//               <th className="px-6 py-4 font-medium">Description</th>
//               <th className="px-6 py-4 font-medium">Policy Type</th>
//               <th className="px-6 py-4 font-medium">Status</th>
//               <th className="px-6 py-4 font-medium">Priority</th>
//               <th className="px-6 py-4 font-medium">Effective From</th>
//               <th className="px-6 py-4 font-medium">Expiring On</th>
//               <th className="px-6 py-4 font-medium">Created</th>
//               <th className="px-6 py-4 font-medium">Last Updated</th>
//               <th className="px-6 py-4 font-medium sr-only">Actions</th>
//             </tr>
//           </thead>
//           <tbody className="divide-y divide-outline-variant">
//             {paginatedPolicies.length > 0 ? (
//               paginatedPolicies.map((policy) => (
//                 <tr 
//                   key={policy.id} 
//                   className="hover:bg-surface-container-lowest transition-colors"
//                 >
//                   <td className="px-6 py-4">
//                     <div className="font-medium text-on-surface">{policy.name}</div>
//                     <div className="text-sm text-on-surface-variant">ID: {policy.id}</div>
//                   </td>
//                   <td className="px-6 py-4 text-on-surface">{policy.description}</td>
//                   <td className="px-6 py-4">
//                     <span className={getTypeClass(policy.type)}>
//                       {policy.type.charAt(0).toUpperCase() + policy.type.slice(1)}
//                     </span>
//                   </td>
//                   <td className="px-6 py-4">
//                     <span className={getStatusClass(policy.status)}>
//                       {policy.status.charAt(0).toUpperCase() + policy.status.slice(1)}
//                     </span>
//                   </td>
//                   <td className="px-6 py-4">
//                     <div className={getPriorityClass(policy.priority)}>
//                       {policy.priority}
//                     </div>
//                   </td>
//                   <td className="px-6 py-4 text-on-surface">
//                     {formatDate(policy.effectiveFrom ?? '')}
//                   </td>
//                   <td className="px-6 py-4 text-on-surface">
//                     {formatDate(policy.expiringOn ?? '')}
//                   </td>
//                   <td className="px-6 py-4">
//                     <div className="text-on-surface">{formatDateTime(policy.createdAt)}</div>
//                     <div className="text-sm text-on-surface-variant">by {policy.createdBy['login'] || ''}</div>
//                   </td>
//                   <td className="px-6 py-4">
//                     <div className="text-on-surface">{formatDateTime(policy.lastUpdated ?? '')}</div>
//                     <div className="text-sm text-on-surface-variant">by {policy.updatedBy['login'] || ''}</div>
//                   </td>
//                   <td className="px-6 py-4 text-right relative">
//                     <button 
//                       onClick={() => setOpenActionMenu(openActionMenu === policy.id ? null : (policy.id || null))}
//                       className="text-on-surface-variant hover:text-on-surface p-2 rounded-full hover:bg-surface-container-highest"
//                       aria-label="More options"
//                     >
//                       <MoreVertical className="w-5 h-5" />
//                     </button>
                    
//                     {/* Action Menu */}
//                     {openActionMenu === policy.id && (
//                       <div className="absolute right-4 top-16 w-48 bg-white rounded-lg shadow-elevation-2 py-1 z-10">
//                         <button
//                           onClick={() => handleActionClick(policy.id || '', 'edit')}
//                           className="w-full flex items-center gap-3 px-4 py-2 text-sm text-on-surface hover:bg-surface-container-highest"
//                         >
//                           <Edit className="w-4 h-4" />
//                           <span>Edit</span>
//                         </button>
//                         <button
//                           onClick={() => handleActionClick(policy.id || '', 'duplicate')}
//                           className="w-full flex items-center gap-3 px-4 py-2 text-sm text-on-surface hover:bg-surface-container-highest"
//                         >
//                           <Copy className="w-4 h-4" />
//                           <span>Duplicate</span>
//                         </button>
//                         <button
//                           onClick={() => handleActionClick(policy.id || '', 'publish')}
//                           className="w-full flex items-center gap-3 px-4 py-2 text-sm text-on-surface hover:bg-surface-container-highest"
//                         >
//                           <Upload className="w-4 h-4" />
//                           <span>Publish</span>
//                         </button>
//                         <button
//                           onClick={() => handleActionClick(policy.id || '', 'delete')}
//                           className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
//                         >
//                           <Trash2 className="w-4 h-4" />
//                           <span>Delete</span>
//                         </button>
//                       </div>
//                     )}
//                   </td>
//                 </tr>
//               ))
//             ) : (
//               <tr>
//                 <td colSpan={10} className="px-6 py-8 text-center text-on-surface-variant">
//                   No policies found matching your filters.
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* Pagination */}
//       <div className="px-6 py-4 flex items-center justify-between border-t border-outline-variant">
//         <div className="text-sm text-on-surface-variant">
//           Showing {filteredPolicies.length > 0 ? startIndex + 1 : 0} to {Math.min(startIndex + itemsPerPage, filteredPolicies.length)} of {filteredPolicies.length} entries
//         </div>
//         <div className="flex items-center gap-2">
//           <button
//             onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
//             disabled={currentPage === 1}
//             className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-highest disabled:opacity-50 disabled:cursor-not-allowed"
//             aria-label="Previous page"
//           >
//             <ChevronLeft className="w-5 h-5" />
//           </button>
          
//           {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
//             const pageNumber = i + 1;
//             return (
//               <button
//                 key={pageNumber}
//                 onClick={() => setCurrentPage(pageNumber)}
//                 className={`w-8 h-8 rounded-lg text-sm ${
//                   currentPage === pageNumber
//                     ? 'bg-primary text-on-primary'
//                     : 'text-on-surface hover:bg-surface-container-highest'
//                 }`}
//               >
//                 {pageNumber}
//               </button>
//             );
//           })}
          
//           {totalPages > 5 && (
//             <>
//               <span className="text-on-surface-variant">...</span>
//               <button
//                 onClick={() => setCurrentPage(totalPages)}
//                 className={`w-8 h-8 rounded-lg text-sm ${
//                   currentPage === totalPages
//                     ? 'bg-primary text-on-primary'
//                     : 'text-on-surface hover:bg-surface-container-highest'
//                 }`}
//               >
//                 {totalPages}
//               </button>
//             </>
//           )}
          
//           <button
//             onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
//             disabled={currentPage === totalPages || totalPages === 0}
//             className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-highest disabled:opacity-50 disabled:cursor-not-allowed"
//             aria-label="Next page"
//           >
//             <ChevronRight className="w-5 h-5" />
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }