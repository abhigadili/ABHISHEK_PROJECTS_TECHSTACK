import React, { useState } from 'react';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import { TreeItem } from '@mui/x-tree-view/TreeItem';
import {
  ExpandMore,
  ChevronRight,
  FolderOutlined,
  FolderOpenOutlined,
  InsertDriveFileOutlined,
  ImageOutlined,
  DescriptionOutlined,
  CodeOutlined,
  SettingsOutlined,
  PersonOutlined,
  HomeOutlined,
  StarOutlined,
  FavoriteOutlined,
  ArchiveOutlined,
  Search,
  FilterAlt,
  Clear,
  Check
} from '@mui/icons-material';
import { Box, Typography, Chip, InputAdornment } from '@mui/material';
import { Card } from '../Card/Card';
import { TextField } from '../TextField/TextField';
import { Button } from '../Button/Button';
import { Fullscreen } from 'lucide-react';

// Types for tree nodes
export interface TreeNode {
  id: string;
  label: string;
  icon?: React.ReactNode;
  children?: TreeNode[];
  type?: 'folder' | 'file' | 'image' | 'document' | 'code' | 'settings' | 'user' | 'home' | 'star' | 'favorite' | 'archive';
  badge?: string;
  disabled?: boolean;
}

// Default tree data - Loyalty Management System
const defaultTreeData: TreeNode[] = [
  {
    id: '1',
    label: 'Member Management',
    type: 'folder',
    children: [
      {
        id: '2',
        label: 'Members',
        type: 'user',
        children: [
          { id: '3', label: 'Account', type: 'settings', badge: 'Core' },
          { id: '4', label: 'Member', type: 'user', badge: 'Core' },
          { id: '5', label: 'User', type: 'user', badge: 'Core' },
          { id: '6', label: 'MemberPreference', type: 'settings', badge: 'Config' },
          { id: '7', label: 'MemberSegment', type: 'folder', badge: 'Group' },
        ],
      },
      {
        id: '8',
        label: 'Identification',
        type: 'folder',
        children: [
          { id: '9', label: 'LoyaltyCard', type: 'settings', badge: 'Core' },
          { id: '10', label: 'LoyaltyID', type: 'settings', badge: 'Core' },
        ],
      },
      {
        id: '11',
        label: 'Segmentation',
        type: 'folder',
        children: [
          { id: '12', label: 'Segment', type: 'folder', badge: 'Core' },
          { id: '13', label: 'DMA', type: 'settings', badge: 'Geo' },
        ],
      },
    ],
  },
  {
    id: '14',
    label: 'Rewards & Offers',
    type: 'folder',
    children: [
      {
        id: '15',
        label: 'Rewards',
        type: 'star',
        children: [
          { id: '16', label: 'Reward', type: 'star', badge: 'Core' },
          { id: '17', label: 'RewardPolicy', type: 'settings', badge: 'Policy' },
          { id: '18', label: 'Badge', type: 'settings', badge: 'Core' },
        ],
      },
      {
        id: '19',
        label: 'Offers & Promotions',
        type: 'folder',
        children: [
          { id: '20', label: 'Offer', type: 'star', badge: 'Core' },
          { id: '21', label: 'Referral', type: 'settings', badge: 'Core' },
        ],
      },
      {
        id: '22',
        label: 'Goals & Streaks',
        type: 'folder',
        children: [
          { id: '23', label: 'Goal', type: 'settings', badge: 'Core' },
          { id: '24', label: 'GoalPolicy', type: 'settings', badge: 'Policy' },
          { id: '25', label: 'Streak', type: 'settings', badge: 'Core' },
          { id: '26', label: 'StreakPolicy', type: 'settings', badge: 'Policy' },
        ],
      },
    ],
  },
  {
    id: '27',
    label: 'Program Management',
    type: 'folder',
    children: [
      {
        id: '28',
        label: 'Programs',
        type: 'folder',
        children: [
          { id: '29', label: 'Program', type: 'folder', badge: 'Core' },
          { id: '30', label: 'Tier', type: 'settings', badge: 'Core' },
          { id: '31', label: 'TierPolicy', type: 'settings', badge: 'Policy' },
        ],
      },
      {
        id: '32',
        label: 'Purse Management',
        type: 'folder',
        children: [
          { id: '33', label: 'Purse', type: 'settings', badge: 'Core' },
          { id: '34', label: 'PursePolicy', type: 'settings', badge: 'Policy' },
        ],
      },
      {
        id: '35',
        label: 'Partners',
        type: 'folder',
        children: [
          { id: '36', label: 'Partner', type: 'settings', badge: 'Core' },
        ],
      },
    ],
  },
  {
    id: '37',
    label: 'Transaction & Activity',
    type: 'folder',
    children: [
      {
        id: '38',
        label: 'Transactions',
        type: 'folder',
        children: [
          { id: '39', label: 'LineItem', type: 'settings', badge: 'Core' },
          { id: '40', label: 'TenderItem', type: 'settings', badge: 'Core' },
        ],
      },
      {
        id: '41',
        label: 'Activity Tracking',
        type: 'folder',
        children: [
          { id: '42', label: 'Activity', type: 'settings', badge: 'Core' },
        ],
      },
    ],
  },
  {
    id: '43',
    label: 'Product & Location',
    type: 'folder',
    children: [
      {
        id: '44',
        label: 'Products',
        type: 'folder',
        children: [
          { id: '45', label: 'Product', type: 'settings', badge: 'Core' },
        ],
      },
      {
        id: '46',
        label: 'Locations',
        type: 'folder',
        children: [
          { id: '47', label: 'Location', type: 'settings', badge: 'Core' },
        ],
      },
    ],
  },
  {
    id: '48',
    label: 'Rules & Configuration',
    type: 'folder',
    children: [
      {
        id: '49',
        label: 'Rules Engine',
        type: 'folder',
        children: [
          { id: '50', label: 'Rule', type: 'settings', badge: 'Core' },
          { id: '51', label: 'RuleFolder', type: 'folder', badge: 'Core' },
        ],
      },
      {
        id: '52',
        label: 'Custom Data',
        type: 'folder',
        children: [
          { id: '53', label: 'CustomData', type: 'settings', badge: 'Core' },
          { id: '54', label: 'CustomExpression', type: 'settings', badge: 'Core' },
        ],
      },
      {
        id: '55',
        label: 'Enumerations',
        type: 'folder',
        children: [
          { id: '56', label: 'Enum', type: 'settings', badge: 'Core' },
        ],
      },
    ],
  },
];

// Filter options
const filterOptions = [
  { value: 'all', label: 'All Items' },
  { value: 'core', label: 'Core Items' },
  { value: 'policy', label: 'Policy Items' },
  { value: 'config', label: 'Config Items' },
  { value: 'group', label: 'Group Items' },
  { value: 'geo', label: 'Geo Items' },
];

// Icon mapping based on node type
const getIcon = (type?: string, expanded?: boolean) => {
  const iconSize = { fontSize: 18 };
  switch (type) {
    case 'folder':
      return expanded ? <FolderOpenOutlined sx={iconSize} /> : <FolderOutlined sx={iconSize} />;
    case 'file':
      return <InsertDriveFileOutlined sx={iconSize} />;
    case 'image':
      return <ImageOutlined sx={iconSize} />;
    case 'document':
      return <DescriptionOutlined sx={iconSize} />;
    case 'code':
      return <CodeOutlined sx={iconSize} />;
    case 'settings':
      return <SettingsOutlined sx={iconSize} />;
    case 'user':
      return <PersonOutlined sx={iconSize} />;
    case 'home':
      return <HomeOutlined sx={iconSize} />;
    case 'star':
      return <StarOutlined sx={iconSize} />;
    case 'favorite':
      return <FavoriteOutlined sx={iconSize} />;
    case 'archive':
      return <ArchiveOutlined sx={iconSize} />;
    default:
      return <InsertDriveFileOutlined sx={iconSize} />;
  }
};

// Recursive component to render tree items
const RecursiveTreeItem: React.FC<{
  node: TreeNode;
  expanded: string[];
  selected: string[];
  onNodeToggle: (event: React.SyntheticEvent | null, nodeIds: string[]) => void;
  onNodeSelect: (event: React.SyntheticEvent | null, nodeIds: string[] | string | null) => void;
}> = ({ node, expanded, selected, onNodeToggle, onNodeSelect }) => {
  const isExpanded = expanded.includes(node.id);
  const isSelected = selected.includes(node.id);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <TreeItem
      key={node.id}
      itemId={node.id}
      label={
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {getIcon(node.type, isExpanded)}
          <Typography variant="body2">
            {node.label}
          </Typography>
          {node.badge && (
            <Chip
              label={node.badge}
              size="small"
              sx={{
                height: 14,
                fontSize: '0.55rem',
                '& .MuiChip-label': { px: 0.5 }
              }}
            />
          )}
        </Box>
      }
      disabled={node.disabled}
      sx={{
        '& .MuiTreeItem-iconContainer': {
          '& .MuiSvgIcon-root': {
            fontSize: 16,
          }
        }
      }}
    >
      {hasChildren &&
        node.children!.map((child) => (
          <RecursiveTreeItem
            key={child.id}
            node={child}
            expanded={expanded}
            selected={selected}
            onNodeToggle={onNodeToggle}
            onNodeSelect={onNodeSelect}
          />
        ))}
    </TreeItem>
  );
};

// Main Basic Tree View Component
export const BasicTreeView: React.FC<{
  data?: TreeNode[];
  multiSelect?: boolean;
  defaultExpanded?: string[];
  defaultSelected?: string[];
  onNodeSelect?: (nodeIds: string[]) => void;
  onNodeToggle?: (nodeIds: string[]) => void;
}> = ({
  data = defaultTreeData,
  multiSelect = true,
  defaultExpanded = ['1', '14', '27', '37'],
  defaultSelected = [],
  onNodeSelect,
  onNodeToggle,
}) => {
    const [expanded, setExpanded] = useState<string[]>(defaultExpanded);
    const [selected, setSelected] = useState<string[]>(defaultSelected);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterTypes, setFilterTypes] = useState<string[]>(['all']);
    const [showFilters, setShowFilters] = useState(false);

    const handleToggle = (event: React.SyntheticEvent | null, nodeIds: string[]) => {
      setExpanded(nodeIds);
      onNodeToggle?.(nodeIds);
    };

    const handleSelect = (event: React.SyntheticEvent | null, nodeIds: string[] | string | null) => {
      const selectedIds = Array.isArray(nodeIds) ? nodeIds : nodeIds ? [nodeIds] : [];
      setSelected(selectedIds);
      onNodeSelect?.(selectedIds);
    };

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setSearchQuery(event.target.value);
    };

    const handleFilterToggle = () => {
      setShowFilters(!showFilters);
    };

    const handleFilterChange = (value: string) => {
      if (value === 'all') {
        setFilterTypes(['all']);
      } else {
        setFilterTypes(prev => {
          const newFilters = prev.filter(f => f !== 'all');
          if (prev.includes(value)) {
            // Deselect the filter
            const updatedFilters = newFilters.filter(f => f !== value);
            return updatedFilters.length > 0 ? updatedFilters : ['all'];
          } else {
            // Select the filter
            return [...newFilters, value];
          }
        });
      }
    };

    const clearFilters = () => {
      setSearchQuery('');
      setFilterTypes(['all']);
      setShowFilters(false);
    };

    // Filter data based on search and filter
    const filteredData = React.useMemo(() => {
      let filtered = data;

      // Filter by search query
      if (searchQuery) {
        const searchLower = searchQuery.toLowerCase();
        const filterNodes = (nodes: TreeNode[]): TreeNode[] => {
          return nodes
            .map(node => {
              const matchesSearch = node.label.toLowerCase().includes(searchLower);
              const hasMatchingChildren = node.children ? filterNodes(node.children).length > 0 : false;

              if (matchesSearch || hasMatchingChildren) {
                return {
                  ...node,
                  children: node.children ? filterNodes(node.children) : undefined
                };
              }
              return null;
            })
            .filter(Boolean) as TreeNode[];
        };
        filtered = filterNodes(filtered);
      }

      // Filter by badge type
      if (!filterTypes.includes('all')) {
        const filterNodesByBadge = (nodes: TreeNode[]): TreeNode[] => {
          return nodes
            .map(node => {
              const matchesBadge = node.badge && filterTypes.includes(node.badge.toLowerCase());
              const hasMatchingChildren = node.children ? filterNodesByBadge(node.children).length > 0 : false;

              if (matchesBadge || hasMatchingChildren) {
                return {
                  ...node,
                  children: node.children ? filterNodesByBadge(node.children) : undefined
                };
              }
              return null;
            })
            .filter(Boolean) as TreeNode[];
        };
        filtered = filterNodesByBadge(filtered);
      }

      return filtered;
    }, [data, searchQuery, filterTypes]);

    return (
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'stretch' }}>
        <Card variant="outlined" sx={{ minWidth: 300, maxWidth: 350, display: 'flex', flexDirection: 'column' }}>
          {/* Header Section */}
          <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Collections
              </Typography>
              <Chip
                label={`${selected.length} selected`}
                size="small"
                variant="outlined"
                sx={{ display: selected.length > 0 ? 'flex' : 'none' }}
              />
            </Box>

            {/* Search and Filter Controls */}
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
              <TextField
                id="tree-search"
                label=" "
                placeholder="Search items..."
                value={searchQuery}
                onChange={handleSearchChange}
                size="small"
                sx={{ flex: 1, minWidth: 250 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ fontSize: 20, color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                  endAdornment: searchQuery ? (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setSearchQuery('')}
                      className="focus:outline-none"
                      tabIndex={0}
                      style={{ background: 'none', border: 'none', padding: 0, marginLeft: 4, cursor: 'pointer' }}
                    >
                      <Clear sx={{ fontSize: 20, color: 'text.secondary' }} />
                    </button>
                  ) : undefined,
                }}
              />

              <Button
                variant="outlined"
                size="icon"
                iconVariant="outlined"
                iconShape="square"
                onClick={handleFilterToggle}
                className="!h-[36px]"
              >
                <FilterAlt />
              </Button>
            </Box>
          </Box>

          {/* Filter Chips Section */}
          {showFilters && (
            <Box sx={{ p: 2, pt: 0.5, pb: 1, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'var(--md-sys-color-surface-container)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                <p style={{ fontWeight: 600, fontSize: '0.8rem' }}>
                  Filter by Type
                </p>
                {(searchQuery || !filterTypes.includes('all')) && (
                  <Button
                    variant="text"
                    size="medium"
                    onClick={clearFilters}
                  >
                    Clear
                  </Button>
                )}
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {filterOptions.map((option) => (
                  <Chip
                    key={option.value}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        {filterTypes.includes(option.value) && (
                          <Check sx={{ fontSize: 14 }} />
                        )}
                        {option.label}
                      </Box>
                    }
                    size="small"
                    variant={filterTypes.includes(option.value) ? 'filled' : 'outlined'}
                    onClick={() => handleFilterChange(option.value)}
                    sx={{
                      cursor: 'pointer',
                      fontSize: '0.75rem',
                      height: 24,
                      '& .MuiChip-label': { px: 1 },
                      ...(filterTypes.includes(option.value) && {
                        backgroundColor: 'var(--md-sys-color-primary)',
                        color: 'var(--md-sys-color-on-primary)',
                        '&:hover': {
                          backgroundColor: 'var(--md-sys-color-primary-hover)',
                        }
                      })
                    }}
                  />
                ))}
              </Box>
            </Box>
          )}

          {/* Tree View Content */}
          <Box sx={{ p: 2, maxHeight: 500, overflow: 'auto' }}>
            <SimpleTreeView
              aria-label="loyalty management system navigator"
              expandedItems={expanded}
              selectedItems={selected}
              onExpandedItemsChange={handleToggle}
              onSelectedItemsChange={handleSelect}
              multiSelect={multiSelect}
              sx={{
                '& .MuiSimpleTreeView-itemContent': {
                  marginBottom: '1px !important'
                },
                '& .MuiSimpleTreeView-itemContent.Mui-selected': {
                  backgroundColor: 'var(--md-sys-color-surface-container) !important',
                  borderLeft: '2px solid var(--md-sys-color-primary) !important',
                  borderRadius: '6px 8px 8px 6px !important',
                  transform: 'translateX(-2px) !important',
                  '& .MuiSvgIcon-root': {
                    color: 'var(--md-sys-color-primary) !important'
                  },
                  '& .MuiTypography-root': {
                    color: 'var(--md-sys-color-primary) !important'
                  },
                  '& .MuiChip-root': {
                    backgroundColor: 'var(--md-sys-color-primary) !important',
                    color: 'var(--md-sys-color-on-primary) !important',
                    '& .MuiChip-label': {
                      color: 'var(--md-sys-color-on-primary) !important'
                    }
                  }
                },
                '& .MuiSimpleTreeView-itemContent:hover:not(.Mui-selected)': {
                  backgroundColor: 'var(--md-sys-color-surface-container) !important'
                }
              }}
            >
              {filteredData.map((node) => (
                <RecursiveTreeItem
                  key={node.id}
                  node={node}
                  expanded={expanded}
                  selected={selected}
                  onNodeToggle={handleToggle}
                  onNodeSelect={handleSelect}
                />
              ))}
            </SimpleTreeView>

            {filteredData.length === 0 && (
              <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
                <Typography variant="body2">
                  No items found matching your search criteria
                </Typography>
              </Box>
            )}
          </Box>
        </Card>

        {/* Details Card */}
        <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
              Node Details
            </Typography>
            {selected.length > 0 ? (
              <Typography variant="body2" color="text.secondary">
                {selected.length} item{selected.length > 1 ? 's' : ''} selected
              </Typography>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Select an item to view details
              </Typography>
            )}
          </Box>

          <Box sx={{ p: 2, flex: 1, overflow: 'auto' }}>
            {selected.length > 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {selected.map((nodeId) => {
                  const findNode = (nodes: TreeNode[]): TreeNode | null => {
                    for (const node of nodes) {
                      if (node.id === nodeId) return node;
                      if (node.children) {
                        const found = findNode(node.children);
                        if (found) return found;
                      }
                    }
                    return null;
                  };

                  const selectedNode = findNode(data);
                  if (!selectedNode) return null;

                  return (
                    <Box key={nodeId} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        {getIcon(selectedNode.type)}
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                          {selectedNode.label}
                        </Typography>
                        {selectedNode.badge && (
                          <Chip
                            label={selectedNode.badge}
                            size="small"
                            sx={{
                              height: 14,
                              fontSize: '0.55rem',
                              '& .MuiChip-label': { px: 0.5 }
                            }}
                          />
                        )}
                      </Box>

                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Node ID: {selectedNode.id}
                      </Typography>

                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Button
                          variant="outlined"
                          size="medium"
                          onClick={() => console.log('Edit node:', selectedNode.id)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outlined"
                          size="medium"
                          onClick={() => console.log('Duplicate node:', selectedNode.id)}
                        >
                          Duplicate
                        </Button>
                        <Button
                          variant="filled"
                          color="error"
                          size="medium"
                          onClick={() => console.log('Delete node:', selectedNode.id)}
                        >
                          Delete
                        </Button>
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
                <Typography variant="body2">
                  No items selected
                </Typography>
                <Typography variant="caption" sx={{ display: 'block', mt: 1 }}>
                  Click on any tree item to view its details and available actions
                </Typography>
              </Box>
            )}
          </Box>
        </Card>
      </Box>
    );
  };

// Export other variants as placeholders for now
export const TreeView: React.FC = () => <BasicTreeView />;
export const CustomIconTreeView: React.FC = () => (
  <div className="p-4 text-center text-[--md-sys-color-on-surface-variant]">
    Custom Icon Tree View - ready for implementation
  </div>
);
export const EditableTreeView: React.FC = () => (
  <div className="p-4 text-center text-[--md-sys-color-on-surface-variant]">
    Editable Tree View - ready for implementation
  </div>
);
export const DraggableTreeView: React.FC = () => (
  <div className="p-4 text-center text-[--md-sys-color-on-surface-variant]">
    Draggable Tree View - ready for implementation
  </div>
);