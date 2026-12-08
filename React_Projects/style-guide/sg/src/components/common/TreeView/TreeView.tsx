import {
  ArchiveOutlined,
  Check,
  Clear,
  CodeOutlined,
  DescriptionOutlined,
  FavoriteOutlined,
  FilterAlt,
  FolderOpenOutlined,
  FolderOutlined,
  HomeOutlined,
  ImageOutlined,
  InsertDriveFileOutlined,
  PersonOutlined,
  Search,
  SettingsOutlined,
  StarOutlined
} from '@mui/icons-material';
import { Box, Chip, InputAdornment, Typography } from '@mui/material';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import { TreeItem } from '@mui/x-tree-view/TreeItem';
import React, { useState, useRef } from 'react';

import { Button } from '../Button/Button';
import { Card } from '../Card/Card';
import { TextField } from '../TextField/TextField';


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
      return expanded ? <FolderOpenOutlined sx={iconSize} /> : <FolderOutlined sx={iconSize} />;
  }
};

// Recursive component to render tree items
const RecursiveTreeItem: React.FC<{
  node: TreeNode;
  expanded: string[];
  selected: string | null;
  onNodeToggle: (event: React.SyntheticEvent | null, nodeIds: string[]) => void;
  onNodeSelect: (event: React.SyntheticEvent | null, nodeId: string | null) => void;
}> = ({ node, expanded, selected, onNodeToggle, onNodeSelect }) => {
  const isExpanded = expanded.includes(node.id);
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
  data: TreeNode[];
  defaultExpanded?: string[];
  defaultSelected?: string | null;
  onNodeSelect?: (nodeId: string | null) => void;
  onNodeToggle?: (nodeIds: string[]) => void;
}> = ({
  data,
  defaultExpanded = [],
  defaultSelected = null,
  onNodeSelect,
  onNodeToggle,
}) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [filterTypes, setFilterTypes] = useState<string[]>(['all']);
    const [showFilters, setShowFilters] = useState(false);
    const [expanded, setExpanded] = useState<string[]>(defaultExpanded);
    const [selected, setSelected] = useState<string | null>(defaultSelected);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const handleToggle = (event: React.SyntheticEvent | null, nodeIds: string[]) => {
      setExpanded(nodeIds);
      onNodeToggle?.(nodeIds);
    };

    const handleSelect = (event: React.SyntheticEvent | null, nodeId: string | null) => {
      setSelected(nodeId);
      onNodeSelect?.(nodeId);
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
                label="Selected"
                size="small"
                variant="outlined"
                sx={{ display: selected ? 'flex' : 'none' }}
              />
            </Box>

            {/* Search and Filter Controls */}
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
              <TextField
                id="tree-search"
                label=""
                placeholder="Search items..."
                value={searchQuery}
                onChange={handleSearchChange}
                size="small"
                sx={{ flex: 1, minWidth: 250 }}
                prefix={<Search sx={{ fontSize: 20, color: 'text.secondary' }} />}
                ref={searchInputRef}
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
                    className="!p-1"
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
              selectedItems={selected ? [selected] : []}
              onExpandedItemsChange={handleToggle}
              onSelectedItemsChange={handleSelect}
              sx={{
                '& .MuiSimpleTreeView-itemContent': {
                  marginBottom: '1px !important'
                },
                '& .MuiSimpleTreeView-itemContent.Mui-selected': {
                  backgroundColor: 'var(--md-sys-color-surface-container) !important',
                  borderLeft: '2px solid var(--md-sys-color-primary) !important',
                  borderRadius: '4px !important',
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
            {selected ? (
              <Typography variant="body2" color="text.secondary">
                Item selected
              </Typography>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Select an item to view details
              </Typography>
            )}
          </Box>

          <Box sx={{ p: 2, flex: 1, overflow: 'auto' }}>
            {selected ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {(() => {
                  const findNode = (nodes: TreeNode[]): TreeNode | null => {
                    for (const node of nodes) {
                      if (node.id === selected) return node;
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
                    <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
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
                })()}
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