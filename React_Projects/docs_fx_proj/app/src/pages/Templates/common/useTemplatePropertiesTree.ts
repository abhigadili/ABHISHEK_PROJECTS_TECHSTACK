import { useState, useCallback, useEffect } from 'react';
import { InputNode } from './InputNode';

interface ActiveFieldDetails {
  activeFileName: string;
  activeSectionName?: string;
  activeFieldName?: string;
  activeIndex?: number;
  removedIndex?: number;
  copiedIndex?: number;
  nestedActiveSectionName?: string;
  firstArrayIndex?: number;
  arrField?: string;
  prevIndex?: number;
  currIndex?: number;
  arrayElement?: boolean;
}

interface UseTemplatePropertiesTreeProps {
  initialData?: InputNode[];
  isView?: boolean;
}

export const useTemplatePropertiesTree = ({
  initialData = [],
  isView = false
}: UseTemplatePropertiesTreeProps = {}) => {
  const [treeData, setTreeData] = useState<InputNode[]>(initialData);
  const [filteredData, setFilteredData] = useState<InputNode[]>(initialData);
  const [searchTerm, setSearchTerm] = useState('');
  const [isTreeExpanded, setIsTreeExpanded] = useState(false);
  const [activeFieldDetails, setActiveFieldDetails] = useState<ActiveFieldDetails>({
    activeFileName: 'Template Properties'
  });
  
  // Expanded nodes tracking
  const [expandedNodes, setExpandedNodes] = useState<InputNode[]>([]);
  
  // Initialize with data if provided
  useEffect(() => {
    if (initialData.length > 0) {
      setTreeData(initialData);
      setFilteredData(initialData);
      
      // Expand the root node by default
      if (initialData.length > 0) {
        setExpandedNodes([initialData[0]]);
      }
    }
  }, [initialData]);
  
  // Tree control functions
  const treeControl = {
    expanded: expandedNodes,
    isExpanded: useCallback((node: InputNode) => {
      return expandedNodes.some(n => n.index === node.index);
    }, [expandedNodes]),
    expand: useCallback((node: InputNode) => {
      setExpandedNodes(prev => {
        if (!prev.some(n => n.index === node.index)) {
          return [...prev, node];
        }
        return prev;
      });
    }, []),
    collapse: useCallback((node: InputNode) => {
      setExpandedNodes(prev => prev.filter(n => n.index !== node.index));
    }, []),
    toggle: useCallback((node: InputNode) => {
      setExpandedNodes(prev => {
        const isExpanded = prev.some(n => n.index === node.index);
        if (isExpanded) {
          return prev.filter(n => n.index !== node.index);
        } else {
          return [...prev, node];
        }
      });
    }, [])
  };
  
  // Apply search filter
  const applySearch = useCallback(() => {
    if (!searchTerm.trim()) {
      setFilteredData(treeData);
      return;
    }
    
    const term = searchTerm.toLowerCase();
    
    // Deep clone and filter the tree
    const filterTree = (nodes: InputNode[]): InputNode[] => {
      return nodes.map(node => {
        const newNode = new InputNode(
          node.item,
          node.index,
          node.children ? filterTree(node.children) : [],
          node.isLeafNode,
          node.firstParentNodeText,
          node.parentNodeText,
          node.parent,
          node.arrField,
          node.isNestedFieldSection
        );
        
        // If this node or any of its children match the search term, keep it
        const nodeMatches = node.item.toLowerCase().includes(term);
        const hasMatchingChildren = newNode.children.length > 0;
        
        if (nodeMatches || hasMatchingChildren) {
          // If this node matches, expand its parent
          if (nodeMatches && node.parent) {
            treeControl.expand(node.parent);
          }
          
          return newNode;
        }
        
        // No matches in this branch
        return null as unknown as InputNode;
      }).filter(Boolean);
    };
    
    const filtered = filterTree(treeData);
    setFilteredData(filtered);
  }, [searchTerm, treeData, treeControl]);
  
  // Update search when term changes
  useEffect(() => {
    applySearch();
  }, [searchTerm, applySearch]);
  
  // Toggle expansion of all nodes
  const toggleAllNodes = useCallback(() => {
    if (isTreeExpanded) {
      // Collapse all
      setExpandedNodes([]);
    } else {
      // Expand all - collect all nodes in a flat array
      const allNodes: InputNode[] = [];
      
      const collectNodes = (nodes: InputNode[]) => {
        nodes.forEach(node => {
          allNodes.push(node);
          if (node.children && node.children.length > 0) {
            collectNodes(node.children);
          }
        });
      };
      
      collectNodes(treeData);
      setExpandedNodes(allNodes);
    }
    
    setIsTreeExpanded(!isTreeExpanded);
  }, [isTreeExpanded, treeData]);
  
  // Handle node click
  const handleNodeClick = useCallback((node: InputNode) => {
    if (!node.isLeafNode) {
      treeControl.toggle(node);
    }
    
    // Update active field details based on node type
    if (node.item === 'Template Properties') {
      setActiveFieldDetails({
        activeFileName: 'Template Properties'
      });
    } else if (node.item === 'Input File' || node.item === 'Response File') {
      setActiveFieldDetails({
        activeFileName: node.item
      });
    } else if (node.item === 'Header' || node.item === 'Body' || node.item === 'Footer') {
      setActiveFieldDetails(prev => ({
        ...prev,
        activeSectionName: node.item
      }));
    } else if (node.isLeafNode) {
      // This is a field node
      setActiveFieldDetails(prev => ({
        ...prev,
        activeFieldName: node.item,
        activeIndex: node.index
      }));
    }
  }, [treeControl]);
  
  // Handle duplicate
  const handleDuplicate = useCallback((node: InputNode) => {
    if (isView || !node.isLeafNode) return;
    
    // In a real implementation, this would clone the node and update the tree
    console.log('Duplicate node:', node);
    
    // Update active field details
    setActiveFieldDetails(prev => ({
      ...prev,
      copiedIndex: node.index
    }));
  }, [isView]);
  
  // Handle remove field
  const handleRemoveField = useCallback((node: InputNode) => {
    if (isView || !node.isLeafNode) return;
    
    // In a real implementation, this would remove the node from the tree
    console.log('Remove node:', node);
    
    // Update active field details
    setActiveFieldDetails(prev => ({
      ...prev,
      removedIndex: node.index
    }));
  }, [isView]);
  
  // Handle active template properties
  const handleActiveTemplateProperties = useCallback(() => {
    setActiveFieldDetails({
      activeFileName: 'Template Properties'
    });
  }, []);
  
  // Get node name
  const getNodeName = useCallback((node: InputNode): string => {
    return node.item;
  }, []);
  
  // Check if node should be shown based on search
  const canShowNode = useCallback((node: InputNode): boolean => {
    // This would typically have more complex logic
    return true;
  }, []);
  
  // Check if node should be shown based on other conditions
  const shouldShowNode = useCallback((node: InputNode): boolean => {
    // This would typically have more complex logic
    return true;
  }, []);
  
  // Check if button should be active
  const canButtonActive = useCallback((node: InputNode): boolean => {
    return activeFieldDetails.activeFileName === node.item;
  }, [activeFieldDetails]);
  
  // Check if child should be active
  const canChildActive = useCallback((node: InputNode): boolean => {
    return activeFieldDetails.activeSectionName === node.item;
  }, [activeFieldDetails]);
  
  // Prevent move icon click from toggling the node
  const preventMoveIconClick = useCallback((event: React.MouseEvent, node: InputNode) => {
    event.stopPropagation();
  }, []);
  
  // Handle drop event
  const handleDrop = useCallback((event: any) => {
    // This would typically have more complex logic to handle the drop
    console.log('Drop event:', event);
  }, []);
  
  return {
    treeData,
    filteredData,
    searchTerm,
    setSearchTerm,
    isTreeExpanded,
    activeFieldDetails,
    treeControl,
    applySearch,
    toggleAllNodes,
    handleNodeClick,
    handleDuplicate,
    handleRemoveField,
    handleActiveTemplateProperties,
    getNodeName,
    canShowNode,
    shouldShowNode,
    canButtonActive,
    canChildActive,
    preventMoveIconClick,
    handleDrop,
    isView
  };
};
