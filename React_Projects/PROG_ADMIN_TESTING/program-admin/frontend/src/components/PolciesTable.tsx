import { useState, useMemo, useEffect } from 'react';
import { Search, ChevronDown, Plus, MoreVertical, RefreshCw, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import type { Policy, PolicyStatus, PolicyPriority } from '../types/types';
import { useNavigate } from 'react-router-dom';

interface PoliciesTableProps {
  policies: Policy[];
  refreshPolicies: () => void;
}

export function PoliciesTable({ policies, refreshPolicies }: PoliciesTableProps) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<PolicyStatus | 'all'>('all');
  const [selectedType, setSelectedType] = useState<string | 'all'>('all');
  const [selectedPriority, setSelectedPriority] = useState<PolicyPriority | 'all'>('all');
  const [selectedCreatedBy, setSelectedCreatedBy] = useState<string | null>(null);
  const [createdBy, setCreatedBy] = useState<string[]>([]);
  const [updatedBy, setUpdatedBy] = useState<string[]>([]);
  const [selectedUpdatedBy, setSelectedUpdatedBy] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  const itemsPerPage = 5;

  const addFilter = (filter: string, value: string) => {
    if (filter === 'status') {
      setSelectedStatus(value as PolicyStatus);
      if (value !== 'all' && !activeFilters.includes(value)) {
        setActiveFilters(prev => [...prev, value]);
      }
    } else if (filter === 'type') {
      setSelectedType(value);
      if (value !== 'all' && !activeFilters.includes(value)) {
        setActiveFilters(prev => [...prev, value]);
      }
    } else if (filter === 'priority') {
      setSelectedPriority(value as any);
      if (value !== 'all' && !activeFilters.includes(value)) {
        setActiveFilters(prev => [...prev, value]);
      }
    } else if (filter === 'createdBy') {
      setSelectedCreatedBy(value);
      if (value !== null) {
        setActiveFilters(prev => [...prev, `Created by: ${value}`]);
      }
    } else if (filter === 'updatedBy') {
      setSelectedUpdatedBy(value);
      if (value !== null) {
        setActiveFilters(prev => [...prev, `Updated by: ${value}`]);
      }
    }
  };

  useEffect(() => {
    clearAllFilters();
    const createdBy = policies.map((policy) => policy.createdBy?.login).filter(Boolean) as string[];
    setCreatedBy([...new Set(createdBy)]);
    const updatedBy = policies.map((policy) => policy.updatedBy?.login).filter(Boolean) as string[];
    setUpdatedBy([...new Set(updatedBy)]);
  }, [policies]);

  const removeFilter = (filter: string) => {
    setActiveFilters(prev => prev.filter(f => f !== filter));

    if (filter === 'active' || filter === 'inactive' || filter === 'draft') {
      setSelectedStatus('all');
    } else if (filter === 'promo' || filter === 'reward' || filter === 'streak' || filter === 'purse') {
      setSelectedType('all');
    } else if (filter.startsWith('Created by:')) {
      setSelectedCreatedBy(null);
    } else if (filter.startsWith('Updated by:')) {
      setSelectedUpdatedBy(null);
    }
  };

  const clearAllFilters = () => {
    setActiveFilters([]);
    setSelectedStatus('all');
    setSelectedType('all');
    setSelectedPriority('all');
    setSelectedCreatedBy(null);
    setSelectedUpdatedBy(null);
    setSearchQuery('');
  };

  const filteredPolicies = useMemo(() => {

    return policies.filter(policy => {
      // Search query filter
      const matchesSearch =
        searchQuery === '' ||
        policy.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        policy.description.toLowerCase().includes(searchQuery.toLowerCase())

      // Status filter
      const matchesStatus =
        selectedStatus === 'all' ||
        policy.status.toLowerCase() === selectedStatus;

      // Type filter
      const matchesType =
        selectedType === 'all' ||
        policy.type.toLowerCase() === selectedType;

      // Priority filter
      const matchesPriority =
        selectedPriority === 'all' ||
        policy.priority === selectedPriority;

      // Created by filter
      const matchesCreatedBy =
        selectedCreatedBy === null ||
        policy.createdBy['login'] === selectedCreatedBy;

      // Updated by filter
      const matchesUpdatedBy =
        selectedUpdatedBy === null ||
        (policy.updatedBy['login'] ?? '').toLowerCase() === selectedUpdatedBy;

      return matchesSearch && matchesStatus && matchesType && matchesPriority && matchesCreatedBy && matchesUpdatedBy;
    });
  }, [policies, searchQuery, selectedStatus, selectedType, selectedPriority, selectedCreatedBy, selectedUpdatedBy]);

  // Calculate pagination
  const totalPages = Math.ceil(filteredPolicies.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedPolicies = filteredPolicies.slice(startIndex, startIndex + itemsPerPage);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    return format(new Date(dateString), 'MMM d, yyyy');
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return '';
    return format(new Date(dateString), 'MMM d, yyyy HH:mm');
  };

  const getPriorityClass = (priority: PolicyPriority) => {
    return 'inline-flex items-center justify-center w-8 h-8 rounded-full text-white font-medium bg-gray-400';
  };

  const getStatusClass = (status: string) => {
    const classes: any = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-red-100 text-red-800',
      draft: 'bg-gray-100 text-gray-800',
    };

    return `inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${classes[status]}`;
  };

  const getTypeClass = (type: string) => {
    const classes: any = {
      promo: 'bg-orange-100 text-orange-800',
      reward: 'bg-blue-100 text-blue-800',
      streak: 'bg-purple-100 text-purple-800',
      purse: 'bg-green-100 text-green-800',
    };

    return `inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${classes[type]}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-elevation-1 overflow-hidden">
      {/* Header */}
      <div className="p-6 flex items-center justify-between border-b border-outline-variant">
        <div>
          <h1 className="text-2xl font-semibold text-on-surface">Policies</h1>
          <p className="text-on-surface-variant">Manage and create policy rules</p>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={refreshPolicies}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-primary hover:bg-surface-container-highest transition-colors"
            aria-label="Sync policies"
          >
            <RefreshCw className="w-5 h-5" />
            <span>Sync</span>
          </button>
          <button
            onClick={() => navigate("/policies/create-policy")}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>New Policy</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 border-b border-outline-variant">
        <div className="flex items-center gap-4 flex-wrap">
          {/* Search */}
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant" />
            <input
              type="text"
              placeholder="Search policies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>

          {/* Policy Type Filter */}
          <div className="relative">
            <select
              value={selectedType}
              onChange={(e) => addFilter('type', e.target.value)}
              className="appearance-none pl-4 pr-10 py-2.5 bg-white rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            >
              <option value="all">All Policy Types</option>
              <option value="promo">Promotional</option>
              <option value="reward">Reward</option>
              <option value="streak">Streak</option>
              <option value="purse">Purse</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant pointer-events-none" />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select
              value={selectedStatus}
              onChange={(e) => addFilter('status', e.target.value)}
              className="appearance-none pl-4 pr-10 py-2.5 bg-white rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="draft">Draft</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant pointer-events-none" />
          </div>

          {/* Priority Filter */}
          <div className="relative">
            <select
              value={selectedPriority}
              onChange={(e) => addFilter('priority', e.target.value)}
              className="appearance-none pl-4 pr-10 py-2.5 bg-white rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            >
              <option value="all">All Priorities</option>
              <option value="1">Priority 1</option>
              <option value="2">Priority 2</option>
              <option value="3">Priority 3</option>
              <option value="4">Priority 4</option>
              <option value="5">Priority 5</option>
              <option value="6">Priority 6</option>
              <option value="7">Priority 7</option>
              <option value="8">Priority 8</option>
              <option value="9">Priority 9</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant pointer-events-none" />
          </div>

          {/* Created By Filter */}
          <div className="relative">
            <select
              value={selectedCreatedBy || ''}
              onChange={(e) => addFilter('createdBy', e.target.value)}
              className="appearance-none pl-4 pr-10 py-2.5 bg-white rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            >
              <option value="">Created By</option>
              {createdBy.map((user) => (
                <option key={user} value={user}>
                  {user}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant pointer-events-none" />
          </div>

          {/* Updated By Filter */}
          <div className="relative">
            <select
              value={selectedUpdatedBy || ''}
              onChange={(e) => addFilter('updatedBy', e.target.value)}
              className="appearance-none pl-4 pr-10 py-2.5 bg-white rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            >
              <option value="">Updated By</option>
              {updatedBy.map((user) => (
                <option key={user} value={user}>
                  {user}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant pointer-events-none" />
          </div>
        </div>

        {/* Active Filters */}
        {activeFilters.length > 0 && (
          <div className="mt-4 flex items-center gap-2 flex-wrap">
            {activeFilters.map((filter) => (
              <div
                key={filter}
                className="flex items-center gap-2 px-3 py-1.5 bg-surface-container-low rounded-full text-sm"
              >
                <span>{filter}</span>
                <button
                  onClick={() => removeFilter(filter)}
                  className="text-on-surface-variant hover:text-on-surface"
                  aria-label={`Remove ${filter} filter`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              onClick={clearAllFilters}
              className="text-primary hover:text-primary/90 text-sm"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-surface-container-low text-on-surface-variant text-left text-sm">
            <tr>
              <th className="px-6 py-4 font-medium">Policy Name</th>
              <th className="px-6 py-4 font-medium">Description</th>
              <th className="px-6 py-4 font-medium">Policy Type</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium">Priority</th>
              <th className="px-6 py-4 font-medium">Effective From</th>
              <th className="px-6 py-4 font-medium">Expiring On</th>
              <th className="px-6 py-4 font-medium">Created</th>
              <th className="px-6 py-4 font-medium">Last Updated</th>
              <th className="px-6 py-4 font-medium sr-only">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {paginatedPolicies.length > 0 ? (
              paginatedPolicies.map((policy) => (
                <tr
                  key={policy._id}
                  className="hover:bg-surface-container-lowest transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="font-medium text-on-surface">{policy.name}</div>
                    <div className="text-[10px] text-on-surface-variant">
                      <span className="font-medium">ID:</span> {policy._id}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-on-surface">{policy.description}</td>
                  <td className="px-6 py-4">
                    <span className={getTypeClass(policy.type.toLowerCase())}>
                      {policy.type.charAt(0).toUpperCase() + policy.type.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={getStatusClass(policy.status.toLowerCase())}>
                      {policy.status.charAt(0).toUpperCase() + policy.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className={getPriorityClass(policy.priority)}>
                      {policy.priority}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-on-surface">
                    {formatDate(policy.effectiveDate)}
                  </td>
                  <td className="px-6 py-4 text-on-surface">
                    {formatDate(policy.expirationDate)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-on-surface">{formatDateTime(policy.createdAt)}</div>
                    <div className="text-sm text-on-surface-variant">by {policy.createdBy['login'] ?? ''}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-on-surface">{formatDateTime(policy.updatedAt)}</div>
                    <div className="text-sm text-on-surface-variant">by {policy.updatedBy['login'] ?? ''}</div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      className="text-on-surface-variant hover:text-on-surface p-2 rounded-full hover:bg-surface-container-highest"
                      aria-label="More options"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={10} className="px-6 py-8 text-center text-on-surface-variant">
                  No policies found matching your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="px-6 py-4 flex items-center justify-between border-t border-outline-variant">
        <div className="text-sm text-on-surface-variant">
          Showing {filteredPolicies.length > 0 ? startIndex + 1 : 0} to {Math.min(startIndex + itemsPerPage, filteredPolicies.length)} of {filteredPolicies.length} entries
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-highest disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
            const pageNumber = i + 1;
            return (
              <button
                key={pageNumber}
                onClick={() => setCurrentPage(pageNumber)}
                className={`w-8 h-8 rounded-lg text-sm ${currentPage === pageNumber
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface hover:bg-surface-container-highest'
                  }`}
              >
                {pageNumber}
              </button>
            );
          })}

          {totalPages > 5 && (
            <>
              <span className="text-on-surface-variant">...</span>
              <button
                onClick={() => setCurrentPage(totalPages)}
                className={`w-8 h-8 rounded-lg text-sm ${currentPage === totalPages
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface hover:bg-surface-container-highest'
                  }`}
              >
                {totalPages}
              </button>
            </>
          )}

          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages || totalPages === 0}
            className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-highest disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Next page"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}