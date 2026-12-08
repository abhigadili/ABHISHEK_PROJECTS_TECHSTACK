import React, { useState, useEffect, useRef } from 'react';
import _ from 'lodash';
import ChevronRight from '@mui/icons-material/ChevronRight';
import ExpandMore from '@mui/icons-material/ExpandMore';
import Add from '@mui/icons-material/Add';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import './template-properties.scss';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { CopyMinus, CopyPlus, FileText, Search, Trash2 } from 'lucide-react';
import { TbGridDots } from 'react-icons/tb';
import { BsCopy } from 'react-icons/bs';
import { Button, TextField, Tooltip, Typography } from '@lm-org/rds';
import EllipsisText from '@/components/EllipsisText/EllipsisText';
import { InputBodyFieldDefs, InputFieldDefs, ResponseBodyFieldDefs, ResponseFieldDefs } from '@/models/template';
import { ActiveFieldInterface, InputNode } from './InputNode';


interface TemplatePropertiesTreeSelectionProps {
  onMenuClick: (activeFieldDetails: ActiveFieldInterface, isExistingBodyRecord: boolean, isDeleteRec: boolean) => void;
  updateNodeData: (activeFieldDetails: ActiveFieldInterface, isAdding: boolean, duplicated: boolean, isDragging?: boolean) => void;
  properties: any;
  isvalidForm: boolean;
  isView: boolean;
  handlers: {
    handleIsModifiedChange: (modified: boolean) => void;
    handleIsNodeClick: (isTreeNodeClick: boolean) => void;
    defaultTochedFields?: string[];
    isRegenerateTree?: boolean;
    regenerateTree: (isReTrigger: boolean) => void;
    resetProperties: () => void;
    setInitialActiveFieldDetails: (argActiveFieldDetails: ActiveFieldInterface) => void;
  };
  validateForm: () => void;
  toolTipData?: any;
  arrFieldExpand: any;
}

const TemplatePropertiesTreeSection = React.forwardRef<
  {
    generateTree: (uniqueIdVal?: string, nested?: boolean) => void;
  },
  TemplatePropertiesTreeSelectionProps
>(({ onMenuClick, updateNodeData, properties = {}, isvalidForm, isView, handlers, validateForm, toolTipData, arrFieldExpand }, ref) => {
  const snackbar = useSnackbar();
  const [treeData, setTreeData] = useState<InputNode[]>([]);
  const [activeFieldDetails, setActiveFieldDetails] = useState<ActiveFieldInterface>({
    activeFileName: 'Template Properties',
    firstArrayIndex: -1,
  });
  const [matchedNodes, setMatchedNodes] = useState<InputNode[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isTreeExpanded, setIsTreeExpanded] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState<string[]>([]);
  const [toolTip, setToolTip] = useState<any>({
    ellipsis: { ellipsisMaxLength: 20 },
    copyfield: 'Copy',
    deletefield: 'Delete',
  });
  const nodeMapRef = useRef<Map<string, InputNode>>(new Map());
  const propertiesRef = useRef<string>('');

  // Expose functions via ref
  React.useImperativeHandle(ref, () => ({
    generateTree: (uniqueIdVal?: string, nested?: boolean) => {
      generateTree(uniqueIdVal, nested);
    },
  }));

  const propertiesMap: any = {
    'Input File': 'inputFileLayout',
    'Response File': 'responseFileLayout',
    'File Properties': 'fileProperties',
    Header: 'headerFieldDefs',
    Footer: 'footerFieldDefs',
    Body: 'bodyFieldDefs',
  };

  const modelMap: any = {
    'Input File-Header': InputFieldDefs,
    'Input File-Body': InputBodyFieldDefs,
    'Input File-Footer': InputFieldDefs,
    'Response File-Header': ResponseFieldDefs,
    'Response File-Body': ResponseBodyFieldDefs,
    'Response File-Footer': ResponseFieldDefs,
  };

  // Generate a unique ID for each node
  const getNodeId = (node: InputNode): string => {
    if (!node) return '';
    const parentPath = node.parentNodeText ? `${node.parentNodeText}-` : '';
    const firstParent = node.firstParentNodeText ? `${node.firstParentNodeText}-` : '';
    return `${firstParent}${parentPath}${node.item}-${node.index}`;
  };

  // Tree control methods
  const isExpanded = (node: InputNode): boolean => expandedNodes.includes(getNodeId(node));

  const expandNode = (node: InputNode) => {
    if (!expandedNodes.includes(getNodeId(node))) {
      setExpandedNodes(prev => [...prev, getNodeId(node)]);
    }
  };

  const collapseNode = (node: InputNode) => {
    setExpandedNodes(prev => prev.filter(id => id !== getNodeId(node)));
  };

  const toggleNode = (node: InputNode) => {
    if (isExpanded(node)) {
      collapseNode(node);
    } else {
      expandNode(node);
    }
  };

  const expandAll = () => {
    const allNodeIds = getAllNodes(treeData).map(getNodeId);
    setExpandedNodes(allNodeIds);
  };

  const collapseAll = () => {
    setExpandedNodes([]);
  };

  // Get all nodes in a flat array
  const getAllNodes = (nodes: InputNode[], result: InputNode[] = []): InputNode[] => {
    for (const node of nodes) {
      result.push(node);
      if (node.children && node.children.length > 0) {
        getAllNodes(node.children, result);
      }
    }
    return result;
  };

  // Create nodes from data with a more stable structure
  const createNodes = (dataArr: any = [], resultArr: any = [], type: any, parent: any) => {
    let index = 0,
      fieldIndex = -1;
    const arrFields: any = {};

    // First pass to build mapping
    for (const data of dataArr) {
      if (data && data.arrField && data.arrField !== data.fieldName) {
        if (!(arrFields[data.arrField + 'Index'] >= 0)) {
          arrFields[data.arrField + 'Index'] = ++fieldIndex;
        }
      }
    }

    // Second pass to create nodes
    for (const data of dataArr) {
      if (data && data.arrField && data.arrField !== data.fieldName) {
        if (!(data.arrField in arrFields)) {
          arrFields[data.arrField] = true;
          const node = new InputNode(data.arrField, -1, [], false);
          node.isNestedFieldSection = true;
          const childNode = new InputNode(data.fieldName, index++, [], true, type, parent, null, data.arrField);
          childNode.uniqueId = data.uniqueRowIndex;
          node.children = [childNode];
          resultArr.push(node);
        } else {
          // Find the corresponding parent node
          const parentNode = resultArr.find((n: any) => n.item === data.arrField && n.isNestedFieldSection);
          if (parentNode) {
            const childNode = new InputNode(data.fieldName, index++, [], true, type, parent, null, data.arrField);
            childNode.uniqueId = data.uniqueRowIndex;
            parentNode.children.push(childNode);
          }
        }
      } else if (data) {
        const node = new InputNode(data.fieldName, index++, [], true, type, parent);
        node.uniqueId = data.uniqueRowIndex;
        fieldIndex++;
        resultArr.push(node);
      }
    }
    return resultArr;
  };

  // Create a default node
  const createNode = (parent: any) => {
    let value = Object.assign({}, new modelMap[parent]());
    value.sequence = 1;
    value.uniqueRowIndex = value.uniqueRowIndex || new Date().getTime() + '';
    return [value];
  };

  // Function to track node by unique identifier
  const trackNode = (node: InputNode) => {
    const nodeId = getNodeId(node);
    nodeMapRef.current.set(nodeId, node);
    if (node.children && node.children.length > 0) {
      for (const child of node.children) {
        trackNode(child);
      }
    }
  };

  // Generate tree data from properties with improved structure handling
  const generateTree = (uniqueIdVal?: string, nested = false) => {
    if (Object.keys(properties).length === 0) return;

    const expandedNodes = getExpandedNodes();
    const wasTreeExpanded = isTreeExpanded;

    nodeMapRef.current.clear();

    let intheaders: any[] = [], intbody: any[] = [], intfooters: any[] = [];
    let resheaders: any[] = [], resbody: any[] = [], resfooters: any[] = [];

    // Initialize Input File sections
    if (properties.inputFileLayout) {
      intheaders = properties.inputFileLayout.headerFieldDefs || [];
      intbody = properties.inputFileLayout.bodyFieldDefs || [];
      intfooters = properties.inputFileLayout.footerFieldDefs || [];

      if (!intheaders.length) {
        intheaders = createNode('Input File-Header');
        properties.inputFileLayout.headerFieldDefs = intheaders;
      }

      if (!intbody.length) {
        intbody = createNode('Input File-Body');
        properties.inputFileLayout.bodyFieldDefs = intbody;
      }

      if (!intfooters.length) {
        intfooters = createNode('Input File-Footer');
        properties.inputFileLayout.footerFieldDefs = intfooters;
      }
    }

    // Initialize Response File sections
    if (properties.responseFileLayout) {
      resheaders = properties.responseFileLayout.headerFieldDefs || [];
      resbody = properties.responseFileLayout.bodyFieldDefs || [];
      resfooters = properties.responseFileLayout.footerFieldDefs || [];

      if (!resheaders.length) {
        resheaders = createNode('Response File-Header');
        properties.responseFileLayout.headerFieldDefs = resheaders;
      }

      if (!resbody.length) {
        resbody = createNode('Response File-Body');
        properties.responseFileLayout.bodyFieldDefs = resbody;
      }

      if (!resfooters.length) {
        resfooters = createNode('Response File-Footer');
        properties.responseFileLayout.footerFieldDefs = resfooters;
      }
    }

    // Create node structures for each section
    const intheadersNodes = createNodes(intheaders, [], 'Input File', 'Header');
    const intbodyNodes = createNodes(intbody, [], 'Input File', 'Body');
    const intfootersNodes = createNodes(intfooters, [], 'Input File', 'Footer');
    const resheadersNodes = createNodes(resheaders, [], 'Response File', 'Header');
    const resbodyNodes = createNodes(resbody, [], 'Response File', 'Body');
    const resfootersNodes = createNodes(resfooters, [], 'Response File', 'Footer');

    // Construct the tree structure
    const newTreeData = [
      new InputNode(
        'Input File',
        0,
        [
          new InputNode('File Properties', 0, [], false, 'Input File'),
          new InputNode('Header', 1, [...intheadersNodes, new InputNode(`Add`, intheadersNodes.length, [], false, 'Input File', 'Header')], false, 'Input File'),
          new InputNode('Body', 2, [...intbodyNodes, new InputNode(`Add`, intbodyNodes.length, [], false, 'Input File', 'Body', undefined, undefined, undefined, new Date().getTime() + '')], false, 'Input File'),
          new InputNode('Footer', 3, [...intfootersNodes, new InputNode(`Add`, intfootersNodes.length, [], false, 'Input File', 'Footer')], false, 'Input File'),
        ],
        false
      ),
      new InputNode(
        'Response File',
        1,
        [
          new InputNode('File Properties', 0, [], false, 'Response File'),
          new InputNode('Header', 1, [...resheadersNodes, new InputNode(`Add`, resheadersNodes.length, [], false, 'Response File', 'Header')], false, 'Response File'),
          new InputNode('Body', 2, [...resbodyNodes, new InputNode(`Add`, resbodyNodes.length, [], false, 'Response File', 'Body', undefined, undefined, undefined, new Date().getTime() + '')], false, 'Response File'),
          new InputNode('Footer', 3, [...resfootersNodes, new InputNode(`Add`, resfootersNodes.length, [], false, 'Response File', 'Footer')], false, 'Response File'),
        ],
        false
      ),
    ];

    // Track all nodes for lookup
    for (const root of newTreeData) {
      trackNode(root);
    }

    setTreeData(newTreeData);
    if (arrFieldExpand) {
      expandNode(arrFieldExpand);
    }

    // Restore expanded state
    restoreExpandedNodes(expandedNodes);

    // If tree was expanded before, keep it expanded
    if (wasTreeExpanded) {
      setIsTreeExpanded(true);
    }

    // Handle specific index navigation
    if (uniqueIdVal) {
      const node = findNodeByIndex(uniqueIdVal, newTreeData[0]?.children[2]?.children);
      if (node) {
        if (nested && node?.arrField) {
          setActiveFieldDetails(prev => ({
            ...prev,
            nestedActiveSectionName: node?.arrField,
          }));
          const expandInputNode = findNodeByText(node?.arrField, newTreeData);
          if (expandInputNode) {
            expandNode(expandInputNode);
          }
        }
        setActiveFieldDetails(prev => ({
          ...prev,
          activeSectionName: node?.parentNodeText,
          uniqueRowIndex: node?.uniqueId,
        }));
        expandNodeAndParents(node);
      }
    }
  };

  // Initialize on mount
  useEffect(() => {
    generateTree();
  }, []);

  // Update when properties change
  useEffect(() => {
    if (Object.keys(properties).length) {
      const propertiesString = JSON.stringify(properties);

      if (propertiesRef.current !== propertiesString) {
        propertiesRef.current = propertiesString;
        generateTree();
      }
    }
  }, [properties]);

  useEffect(() => {
    if (handlers.isRegenerateTree) {
      generateTree();
      handlers.regenerateTree(false);
    }
  }, [handlers.isRegenerateTree]);

  // Helper function for expanding parent nodes
  const expandNodeAndParents = (node: InputNode) => {
    if (!node) return;

    if (node.firstParentNodeText) {
      const firstParentNode = findNodeByText(node.firstParentNodeText, treeData);
      if (firstParentNode) {
        expandNode(firstParentNode);
      }
    }

    if (node.parentNodeText && node.parentNodeText !== node.firstParentNodeText) {
      const parentNode = findNodeByText(node.parentNodeText, treeData);
      if (parentNode) {
        expandNode(parentNode);
        expandNodeAndParents(parentNode);
      }
    }
  };

  // Find a node by its text
  const findNodeByText = (text: string, nodes = treeData): InputNode | undefined => {
    for (const node of nodes) {
      if (node.item && node.item?.toLowerCase() === text?.toLowerCase()) {
        return node;
      }

      const foundInChildren = findNodeByText(text, node.children);
      if (foundInChildren) {
        return foundInChildren;
      }
    }
    return undefined;
  };

  // Find a node by its index
  const findNodeByIndex = (uniqueId: string, nodes = treeData[0]?.children[2]?.children): InputNode | undefined => {
    if (!nodes) return undefined;

    for (const node of nodes) {
      if (node.item && node.uniqueId === uniqueId) {
        return node;
      }

      if (node.children && node.children.length) {
        const foundInChildren = findNodeByIndex(uniqueId, node.children);
        if (foundInChildren) {
          return foundInChildren;
        }
      }
    }

    return undefined;
  };

  const canShowNode = (node: InputNode): boolean => {
    if (node.item === 'Add' && isView) {
      return false;
    }

    if (!['Header', 'Body', 'Footer'].includes(node.item)) {
      return true;
    }

    const type = node.firstParentNodeText?.split(' ')[0].toLowerCase();
    return properties[`${type}FileLayout`]?.fileProperties?.[node.item.toLowerCase()];
  };

  // Check if a node matches search criteria
  const shouldShowNode = (node: InputNode): boolean => {
    if (!searchTerm || !node.firstParentNodeText) {
      return true;
    }

    if (matchedNodes.some(item => _.isEqual(item, node))) {
      return true;
    } else if (node.children && node.children.length > 0) {
      for (const child of node.children) {
        if (shouldShowNode(child)) {
          return true;
        }
      }
    }

    return false;
  };

  // Get the displayed name for a node
  const getNodeName = (node: InputNode): string => {
    let section = node.parentNodeText;
    if (!section || node.item === 'Add') {
      return node.item;
    }

    section = section.toLowerCase();
    const type = node.firstParentNodeText?.split(' ')[0].toLowerCase();
    const prop = properties?.[`${type}FileLayout`]?.[`${section}FieldDefs`]?.[node.index];

    // Only show the array length indicator for actual array fields
    let fieldName = prop?.fieldName || '';
    if (prop?.rcxFieldArrLen > 0 && prop?.arrField) {
      fieldName += `[${prop.rcxFieldArrLen}]`;
    }

    return fieldName || node.item;
  };

  // Check if a button should be shown as active
  const canButtonActive = (node: InputNode): boolean => {
    if (node.isNestedFieldSection && activeFieldDetails.nestedActiveSectionName) {
      return node.item === activeFieldDetails.nestedActiveSectionName;
    }

    if (!node.firstParentNodeText) {
      return node.item === activeFieldDetails.activeFileName;
    } else if (!node.parentNodeText) {
      return node.item === activeFieldDetails.activeSectionName && node.firstParentNodeText === activeFieldDetails.activeFileName;
    }

    return false;
  };

  const getNodeData = (node: any) => {
    if (node.isNestedFieldSection) {
      if (node.firstParentNodeText) {
        return `${node.firstParentNodeText?.split(' ')[0]}-Body-${node.item}`;
      } else {
        return `${node.children?.[0]?.firstParentNodeText?.split(' ')[0] || ''}-Body-${node.item}`;
      }
    }
    return '';
  };

  // Check if a child node should be shown as active
  const canChildActive = (node: InputNode): boolean => {
    if (node.arrField) {
      if (node.isLeafNode && activeFieldDetails.nestedActiveSectionName === node.arrField && node.uniqueId === activeFieldDetails.uniqueRowIndex) {
        return true;
      }
    }
    const isChildActiveNode: boolean = Number(activeFieldDetails.uniqueRowIndex || '-1') > -1 ? node.uniqueId === activeFieldDetails.uniqueRowIndex : node.index === activeFieldDetails.currIndex;
    return !!(node.isLeafNode && node.firstParentNodeText === activeFieldDetails.activeFileName && node.parentNodeText === activeFieldDetails.activeSectionName && isChildActiveNode);
  };

  // Show form validation error
  const showFormError = () => {
    snackbar.warningAlert('Please fill all required fields.');
  };

  // Format path string
  const formatPath = (path: string): string => {
    if (!path) return '';

    let result = path;
    if (result.indexOf('(') > -1) {
      result = result.split('(')[0];
    }

    result = result.replace(' ', '');
    return result.toLowerCase();
  };

  // Handle node click
  const onNodeClick = (node: InputNode, isNodeClicked: boolean, isRemove?: boolean) => {
    setTimeout(() => {
      measureParentNodesSpacing();
    }, 0);
    handlers?.handleIsNodeClick(node.item === 'Add' && !isvalidForm ? true : isNodeClicked);
    if (!isRemove && !isView && !isvalidForm) {
      validateForm?.();
      showFormError();
      handlers?.setInitialActiveFieldDetails({ ...activeFieldDetails });
      return;
    }

    // Create a copy to avoid accidental mutations
    const newActiveFieldDetails = { ...activeFieldDetails };

    const selectNode = node.item;
    const selectedParentNode = formatPath(node.parentNodeText || node.item);
    const uniqueRecId = new Date().getTime() + '';

    // Handle root nodes
    if (selectNode === 'Response File') {
      newActiveFieldDetails.activeFileName = 'Response File';
      newActiveFieldDetails.activeSectionName = 'File Properties';
      newActiveFieldDetails.removedIndex = -1;
      newActiveFieldDetails.currIndex = node.index;
    }

    if (selectNode === 'Input File') {
      newActiveFieldDetails.activeFileName = 'Input File';
      newActiveFieldDetails.activeSectionName = 'File Properties';
      newActiveFieldDetails.removedIndex = -1;
    }

    if (selectNode === 'File Properties') {
      newActiveFieldDetails.activeFileName = node.firstParentNodeText || '';
      newActiveFieldDetails.activeSectionName = 'File Properties';
      newActiveFieldDetails.removedIndex = -1;
    }

    if (node.item === 'Add') {
      newActiveFieldDetails.activeSectionName = node.parentNodeText || newActiveFieldDetails.activeSectionName;
      newActiveFieldDetails.activeFileName = node.firstParentNodeText || newActiveFieldDetails.activeFileName;
      activeFieldDetails.activeSectionName = newActiveFieldDetails.activeSectionName;
      activeFieldDetails.activeFileName = newActiveFieldDetails.activeFileName;

      newActiveFieldDetails.uniqueRowIndex = uniqueRecId;
      node.uniqueId = uniqueRecId;
      handlers.defaultTochedFields = [];
    }

    // Handle section nodes
    if (['header', 'body', 'footer'].includes(selectedParentNode)) {
      newActiveFieldDetails.activeSectionName = `${selectedParentNode.charAt(0).toUpperCase()}${selectedParentNode.slice(1)}`;
      newActiveFieldDetails.activeFileName = node.firstParentNodeText || '';

      if (node.item !== 'Add') {
        newActiveFieldDetails.uniqueRowIndex = node.children[0]?.uniqueId;
        newActiveFieldDetails.activeFieldName = node.children[0]?.item;

        if (node.children[0]?.isNestedFieldSection) {
          newActiveFieldDetails.nestedActiveSectionName = node.children[0].item;
          newActiveFieldDetails.activeFieldName = node.children[0]?.children[0]?.item;
        }
      }
    }

    // Handle leaf nodes and others
    if (!['Header', 'Footer', 'Body'].includes(selectNode)) {
      if(node.children?.length){
        newActiveFieldDetails.uniqueRowIndex = node.children[0].uniqueId;
      }
      else {
        newActiveFieldDetails.uniqueRowIndex = node.uniqueId;
      }
      newActiveFieldDetails.activeFieldName = selectNode;
      newActiveFieldDetails.removedIndex = -1;

      if (node.arrField) {
        newActiveFieldDetails.nestedActiveSectionName = node.arrField;
      } else if (node.isNestedFieldSection && node.children.length) {
        newActiveFieldDetails.nestedActiveSectionName = node.item;
        newActiveFieldDetails.uniqueRowIndex = node.children[0]?.uniqueId;
        newActiveFieldDetails.activeFieldName = node.children[0]?.item;
      } else if (!node.isNestedFieldSection) {
        delete newActiveFieldDetails.nestedActiveSectionName;
      }
    }

    setActiveFieldDetails(newActiveFieldDetails);

    if (node.item === 'Add') {
      addRemoveDuplicatedField(node);
      newActiveFieldDetails.sequence = activeFieldDetails.sequence;
      newActiveFieldDetails.uniqueRowIndex = activeFieldDetails.uniqueRowIndex;
    }
    //activeFieldDetails.copiedIndex = newActiveFieldDetails.uniqueRowIndex;

    onMenuClick?.(newActiveFieldDetails, !!node.isLeafNode && node.parentNodeText?.toUpperCase() === 'BODY', !!isRemove);
    if(node.children.length){
      toggleNode(node);
    }
    const anyExpanded = isExpanded(treeData[0]) || isExpanded(treeData[1]);
    setIsTreeExpanded(anyExpanded);
  };

  const removeField = (node: InputNode, e: React.MouseEvent) => {
    e.stopPropagation();

    const arrFieldToFocus = node.arrField;
    const activeFileName = node.firstParentNodeText || activeFieldDetails?.activeFileName;
    const activeSectionName = node.parentNodeText || activeFieldDetails?.activeSectionName;

    if (activeFieldDetails) {
      activeFieldDetails.activeFieldName = node.item;
      activeFieldDetails.activeSectionName = activeSectionName;
      activeFieldDetails.activeFileName = activeFileName;
    }

    onNodeClick(node, false, true);
    addRemoveDuplicatedField(node, false, false, true);
    handlers?.handleIsModifiedChange(true);

    const path1 = propertiesMap[activeFileName ?? ''];
    const path2 = propertiesMap[activeSectionName ?? ''];
    const fieldDefs = properties[path1]?.[path2] || [];

    cleanupArrayProperties(path1, path2, fieldDefs);

    const nextActiveDetails = determineNextActiveNode(activeFileName, activeSectionName, '', fieldDefs);

    setActiveFieldDetails(nextActiveDetails);

    if (arrFieldToFocus || fieldDefs.length === 0) {
      handlers.regenerateTree(true);
      setTimeout(() => {
        onMenuClick?.(nextActiveDetails, true, false);
      }, 0);
    } else {
      onMenuClick?.(nextActiveDetails, true, false);
      fieldDefs.length === 0 && handlers?.resetProperties();
    }
  };

  // Helper function to clean up array properties after deletion
  const cleanupArrayProperties = (path1: string, path2: string, fieldDefs: any[]) => {
    if (path2 === 'bodyFieldDefs') {
      const nonArrayFields = fieldDefs.filter((field: any) => !field.arrField);
      nonArrayFields.forEach((field: any) => {
        if (field.rcxFieldArrLen) {
          field.rcxFieldArrLen = 0;
        }
      });

      // Make sure the rcxField matches the fieldName for regular fields
      fieldDefs.forEach((field: any) => {
        if (!field.arrField && field.rcxField !== field.fieldName) {
          field.rcxField = field.fieldName;
        }
      });

      // Schedule a properties update
      setTimeout(() => handlers?.resetProperties(), 0);
    }
  };

  const determineNextActiveNode = (activeFileName: string, activeSectionName: string | undefined, arrFieldToFocus: string | undefined, fieldDefs: any[]) => {
    const baseDetails = {
      activeFileName,
      activeSectionName,
    };

    if (arrFieldToFocus) {
      const remainingArrayItems = fieldDefs.filter((field: any) => field.arrField === arrFieldToFocus);

      if (remainingArrayItems.length > 0) {
        const firstRemainingItem = remainingArrayItems[0];
        return {
          ...baseDetails,
          activeFieldName: firstRemainingItem.fieldName,
          nestedActiveSectionName: arrFieldToFocus,
          uniqueRowIndex: firstRemainingItem.uniqueRowIndex,
        };
      } else {
        const details: ActiveFieldInterface = {
          ...baseDetails,
          activeFieldName: fieldDefs.length > 0 ? fieldDefs[0].fieldName : 'Add',
          nestedActiveSectionName: '',
          uniqueRowIndex: fieldDefs.find((field: any) => field.uniqueRowIndex === 0)?.uniqueRowIndex,
        };

        if (fieldDefs.length > 0) {
          details.uniqueRowIndex = fieldDefs[0].uniqueRowIndex;
        }

        return details;
      }
    }

    if (fieldDefs.length === 0) {
      return {
        ...baseDetails,
        activeFieldName: 'Add',
        currIndex: 0
      };
    }

    const details: ActiveFieldInterface = {
      ...baseDetails,
      activeFieldName: fieldDefs[0].fieldName,
      uniqueRowIndex: fieldDefs[0].uniqueRowIndex,
    };

    if (fieldDefs[0].arrField) {
      details.nestedActiveSectionName = fieldDefs[0].arrField;
    }

    return details;
  };

  const duplicate = (node: InputNode, e: React.MouseEvent) => {
    e.stopPropagation();

    if (!isvalidForm) {
      showFormError();
      return;
    }

    if (activeFieldDetails) {
      activeFieldDetails.activeFieldName = node.item;
      activeFieldDetails.activeSectionName = node.parentNodeText || activeFieldDetails.activeSectionName;
      activeFieldDetails.activeFileName = node.firstParentNodeText || activeFieldDetails.activeFileName;
      activeFieldDetails.nestedActiveSectionName = node.arrField || '';
      activeFieldDetails.uniqueRowIndex = node.uniqueId || '-1';
    }

    onNodeClick(node, false);

    const fieldType = node.firstParentNodeText?.split(' ')[0].toLowerCase();
    const section = node.parentNodeText?.toLowerCase();
    const fieldDefs = properties?.[`${fieldType}FileLayout`]?.[`${section}FieldDefs`] || [];

    if (fieldDefs && node.index < fieldDefs.length) {
      const originalData = JSON.parse(JSON.stringify(fieldDefs.find((e: any)=> e.uniqueRowIndex === node.uniqueId)));
      if (originalData) {
        addRemoveDuplicatedField(node, false, true, false, originalData);
        handlers?.handleIsModifiedChange(true);
        activeFieldDetails.copiedIndex = activeFieldDetails.uniqueRowIndex;
      }
    }
  };

  const countTotalNodes = (nodes: InputNode[]) => {
    let count = 0;

    const traverse = (list: InputNode[]) => {
      list.forEach(node => {
        if (node.children && node.children.length > 0) {
          // Skip the parent and Count only children
          traverse(node.children);
        } else {
          count++;
        }
      });
    };

    traverse(nodes);
    return count;
  };

  // Core function for adding, removing, duplicating fields
  const addRemoveDuplicatedField = (node: InputNode, isAdding = true, duplicated = false, isDeleteRec = false, originalData?: any) => {
    // Create deep copy to avoid direct mutations
    const newTreeData: any = JSON.parse(JSON.stringify(treeData));
    const timestamp = new Date().getTime() + '';

    // Find matching section in tree data
    for (let index = 0; index < newTreeData.length; index++) {
      const element = newTreeData[index];
      if (element && element.item === node.firstParentNodeText) {
        // Find matching subsection
        for (let j = 0; j < element.children.length; j++) {
          const childElement = element.children[j];
          if (childElement.item === node.parentNodeText) {
            const btn = newTreeData[index].children[j].children;
            let btnLength = countTotalNodes(btn) - 1; // Exclude the 'Add' button

            // ADD operation
            if (isAdding) {
              const buttonElm = newTreeData[index].children[j].children.pop();

              const newNode: any = new InputNode(`New Field`, btnLength, [], true, element.item, childElement.item);
              node.uniqueId = timestamp;
              newNode.uniqueId = node.uniqueId;

              // Add the new node
              newTreeData[index].children[j].children.push(newNode);
              const currentNodeSequence = countTotalNodes(newTreeData[index].children[j].children);
              setActiveFieldDetails(prev => ({
                ...prev,
                activeFieldName: newNode.item,
                sequence: currentNodeSequence,
                uniqueRowIndex: timestamp,
              }));
              activeFieldDetails.sequence = currentNodeSequence;
              activeFieldDetails.uniqueRowIndex = timestamp;

              // Add back the Add button
              if (buttonElm) {
                buttonElm.index = btnLength + 1;
                newTreeData[index].children[j].children.push(buttonElm);
              }
            }
            // DELETE operation
            else if (!isAdding && btnLength > 0 && !duplicated) {
              setActiveFieldDetails(prev => {
                const updatedDetails: any = { ...prev };
                updatedDetails.activeSectionName = node.parentNodeText;

                if (node.arrField && updatedDetails.nestedActiveSectionName === node.arrField) {
                  const bodySection = newTreeData.find((root: any) => root.item === node.firstParentNodeText)?.children?.find((section: any) => section.item === node.parentNodeText);
                  const arraySectionExists = bodySection?.children?.some((item: any) => item.item === node.arrField && item.isNestedFieldSection);
                  if (!arraySectionExists) {
                    delete updatedDetails.nestedActiveSectionName;
                  }
                }

                return updatedDetails;
              });
            }
            // DUPLICATE operation
            else if (duplicated) {
              activeFieldDetails.uniqueRowIndex = new Date().getTime() + '';
              activeFieldDetails.copiedIndex = node.uniqueId || '-1';
              const updatedActiveFieldDetails = {
                ... activeFieldDetails,
                copiedIndex: node.uniqueId || '-1'
              }
              setActiveFieldDetails(updatedActiveFieldDetails);
            }
          }
        }
      }
    }
    setTreeData(newTreeData);
    if (isDeleteRec) {
      activeFieldDetails.isDeletedElement = isDeleteRec;
      activeFieldDetails.activeFieldName = node.item;
      // activeFieldDetails.uniqueRowIndex = node.uniqueId ?? '-1';
    }
    if(!duplicated){
      activeFieldDetails.uniqueRowIndex = node.uniqueId ?? '-1';
    }

    updateNodeData?.(activeFieldDetails, isAdding, duplicated);
  };

  // Set active template properties
  const activeTemplateProperties = () => {
    handlers?.handleIsNodeClick(true);
    if (!isView && !isvalidForm) {
      validateForm?.();
      showFormError();
      return;
    }

    const newActiveDetails = { activeFileName: 'Template Properties' };
    setActiveFieldDetails(newActiveDetails);
    onMenuClick?.(newActiveDetails, false, false);
  };

  // Prevent propagation for certain icons
  const preventMoveIconClick = (e: React.MouseEvent, node: InputNode) => {
    if (node?.isLeafNode) {
      e.stopPropagation();
    }
  };

  // Toggle expansion state of all nodes
  const toggleAllNodes = () => {
    if (!isView) {
      activeTemplateProperties();
    }
    handlers?.handleIsNodeClick(true);

    if (isTreeExpanded) {
      collapseAll();
      setIsTreeExpanded(false);
    } else {
      expandAll();
      setIsTreeExpanded(true);
    }
  };

  // Apply search term to filter nodes
  const applySearch = (searchTermValue: string) => {
    const searchTermLower = searchTermValue.toLowerCase();
    const newMatchedNodes: InputNode[] = [];

    const findMatchedNode = (nodes: InputNode[]) => {
      for (const node of nodes) {
        if (!node.isLeafNode && node.children?.length) {
          findMatchedNode(node.children);
        }

        if (node.isLeafNode && node.item && node.item.toLowerCase().includes(searchTermLower)) {
          newMatchedNodes.push(node);
        }
      }
    };

    findMatchedNode(treeData);
    setMatchedNodes(newMatchedNodes);

    if (newMatchedNodes.length) {
      newMatchedNodes.forEach(matchedNode => {
        expandNodeAndParents(matchedNode);
      });
      setIsTreeExpanded(true);
    } else {
      collapseAll();
    }

    if (searchTermValue === '') {
      setMatchedNodes([]);
      collapseAll();
      setIsTreeExpanded(false);
      setExpandedNodes([]);
    }
  };

  // Handle drag and drop
  const handleDragEnd = (result: any) => {
    if (!isvalidForm) {
      showFormError();
      return;
    }
    if (!result.destination) return;

    const { source, destination, type: resultType } = result;
    if (activeFieldDetails) {
      activeFieldDetails.activeSectionName = resultType === 'bodyNode' || resultType === 'arrayNode' ? 'Body' : activeFieldDetails.activeSectionName;
      activeFieldDetails.activeFileName = source.droppableId && source.droppableId.includes('Input') ? 'Input File' : activeFieldDetails.activeFileName;
    }

    const sourceId = source.droppableId;
    const sourceIndex = source.index;
    const destId = destination.droppableId;
    const destIndex = destination.index;

    if (sourceId === destId && sourceIndex !== destIndex) {
      const propertiesCopy = JSON.parse(JSON.stringify(properties));
      const treeDataCopy: InputNode[] = JSON.parse(JSON.stringify(treeData));
      const isArrayFieldDrag = sourceId.includes('-Body-') && sourceId.split('-Body-').length > 1;
      let [fileType, section, arrayFieldName] = isArrayFieldDrag ? [sourceId.split('-Body-')[0], 'Body', sourceId.split('-Body-')[1]] : [sourceId.split('-')[0], sourceId.split('-')[1], ''];

      const filePropertiesCopy: InputNode[] = treeDataCopy?.filter(e => e.item === fileType + ' File')?.[0]?.children || [];
      const sectionPropertiesCopy = filePropertiesCopy?.filter(file => file.item === section)?.[0]?.children || [];
      const bodyFieldDefs = propertiesCopy[`${fileType.toLowerCase()}FileLayout`]?.[`${section.toLowerCase()}FieldDefs`] || [];
      //const arrayFieldItems = arrayFieldName ? bodyFieldDefs.filter((field: any) => field.arrField === arrayFieldName) : [];
      const arrFieldPropertiesCopy = arrayFieldName ? sectionPropertiesCopy?.filter(file => file.item === arrayFieldName)?.[0]?.children || [] : [];
      let elementToMove: InputNode | null = null, destinationElement: InputNode | null = null;
      if (isArrayFieldDrag) {
        if (arrFieldPropertiesCopy?.length > 0) {
          elementToMove = arrFieldPropertiesCopy[sourceIndex];
          destinationElement = arrFieldPropertiesCopy[destIndex];
          activeFieldDetails.arrayElement = true;
        }
      } else {
        if (Array.isArray(sectionPropertiesCopy) && Array.isArray(bodyFieldDefs)) {
          elementToMove = sectionPropertiesCopy[sourceIndex];
          destinationElement = sectionPropertiesCopy[destIndex];
          activeFieldDetails.arrayElement = false;
        }
      }

      if (elementToMove && destinationElement) {
        const updatedSourceIdx = bodyFieldDefs?.findIndex((e: any) => (e.uniqueRowIndex === elementToMove.uniqueId
          || e.uniqueId === elementToMove.uniqueId
        )) || sourceIndex;

        const updatedDestinationIdx = bodyFieldDefs?.findIndex((e: any) => (e.uniqueRowIndex === destinationElement.uniqueId
          || e.uniqueId === destinationElement.uniqueId
        )) || destIndex;

        activeFieldDetails.uniqueRowIndex = elementToMove.uniqueId;
        activeFieldDetails.prevIndex = updatedSourceIdx;
        activeFieldDetails.currIndex = updatedDestinationIdx;
        activeFieldDetails.nestedActiveSectionName = arrayFieldName;
        setActiveFieldDetails(activeFieldDetails);
        updateNodeData?.(activeFieldDetails, false, false, true);
        handlers?.handleIsModifiedChange(true);
      }
    }
  };

  // Render the tree node
  const renderTreeNode = (node: InputNode, key: string, parentDragId?: string, renderTreeNodeLevelClass?: string) => {
    if (!canShowNode(node) || !shouldShowNode(node)) {
      return null;
    }

    const expanded = isExpanded(node);
    const hasChildren = node.children && node.children.length > 0;
    const nodeName = getNodeName(node);
    const isActive = canChildActive(node);
    const isButtonActive = canButtonActive(node);
    const isAddButton = node.item === 'Add';

    let droppableId = '';
    if (node.firstParentNodeText && node.parentNodeText === 'Body') {
      droppableId = `${node.firstParentNodeText.split(' ')[0]}-Body`;
    } else if (node.isNestedFieldSection) {
      // For array field sections, create droppableId with array field name
      droppableId = `${node.children?.[0]?.firstParentNodeText?.split(' ')[0]}-Body-${node.item}`;
    }

    const isChildNode = !!node.parentNodeText;

    return (
      <React.Fragment key={`fragment-wrap-tree-container-${key}`}>
        <li className={`wrap-tree-container ${isChildNode ? 'child-node' : ''}`} key={key}>
          {/* Only show connector lines for nodes that aren't at the top level */}
          {isChildNode && (
            <>
              {/* Horizontal connector line from parent to this node */}
              <div className="tree-line-horizontal"></div>

              {/* Vertical connector line that extends down to children if this isn't a leaf node */}
              {hasChildren && !node.isLeafNode && <div className={`tree-line ${expanded ? 'active' : ''}`}></div>}
            </>
          )}
          {!isChildNode && <div className="tree-line-horizontal"></div>}

          <div
            id={'divNode' + node.uniqueId}
            className={`mat-tree-node template-properties-node ${renderTreeNodeLevelClass ?? ''} ${node?.isLeafNode ? 'field-btn' : ''} 
              ${isButtonActive ? 'button-active' : ''} ${isActive ? 'child-active' : ''} 
              ${isAddButton ? 'add-btn' : ''}`}
            onClick={() => onNodeClick(node, !isAddButton)}
          >
            <div className="expand-button-left-group">
              <div className="expand-button">
                <button
                  className="mat-icon-button"
                  aria-label={`toggle ${node?.item || ''}`}
                  onClick={e => {
                    preventMoveIconClick(e, node);
                    if (hasChildren && !node.isLeafNode) {
                      toggleNode(node);
                    }
                  }}
                >
                  {node?.isLeafNode ? <TbGridDots className="h-5 w-5 text-[#98a2b3]" /> : <>{node.item === 'Add' ? <Add /> : expanded ? node.item !== 'File Properties' ? <ExpandMore /> : <></> : node.item !== 'File Properties' ? <ChevronRight /> : <></>}</>}
                </button>
              </div>
              <div
                className={`expand-title ${node?.isLeafNode ? 'field-title' : ''}`}
                // title={nodeName}
              >
                {/* {nodeName} */}
                {isAddButton ? (
                  <Typography variant="label-large" as="h6" className="font-headline tree-view-node !text-[14px]">
                    {<EllipsisText ellipsisContent={nodeName} ellipsisMaxLength={15}></EllipsisText>}
                  </Typography>
                ) : (
                  <Typography variant="label-medium" as="span" className="font-headline tree-view-node !text-[12px]">
                    {<EllipsisText ellipsisContent={nodeName} ellipsisMaxLength={node.arrField? 13: 15}></EllipsisText>}
                  </Typography>
                )}
              </div>
            </div>
            {!isView && node?.isLeafNode && (
              <div className="expand-right-button-group">
                <Tooltip title={toolTip?.copyfield}>
                  <div className="expand-copy-button" onClick={e => duplicate(node, e)}>
                    <BsCopy className="h-4 w-4 ml-2 text-[#98a2b3]" />
                  </div>
                </Tooltip>
                <Tooltip title={toolTip?.deletefield}>
                  <div className="expand-delete-button" id={'delete' + node.uniqueId}>
                    <Trash2 className="h-4 w-4 ml-3 mr-2 text-[#98a2b3]" onClick={(e: any) => removeField(node, e)} />
                  </div>
                </Tooltip>
              </div>
            )}
          </div>

          {hasChildren && (
            <ul className={`wrap-tree-nested-node ${expanded ? 'expanded' : ''} ${'ul-' + renderTreeNodeLevelClass}`}>
              {expanded && (
                <div className="width">
                  {/* Special handling for body section to support drag-drop */}
                  {node.item === 'Body' && node.parentNodeText !== 'Body' ? (
                    <Droppable droppableId={`${node.firstParentNodeText?.split(' ')[0]}-Body`} type="bodyNode">
                      {provided => (
                        <div ref={provided.innerRef} {...provided.droppableProps} className="nested-tree-container">
                          {node.children
                            .filter(child => child.item !== 'Add')
                            .map((child, idx) => (
                              <Draggable key={`${getNodeId(child)}-draggable`} draggableId={`${getNodeId(child)}-draggable`} index={idx} isDragDisabled={!child.isLeafNode || isView}>
                                {provided => (
                                  <div ref={provided.innerRef} id={'div' + node.uniqueId} {...provided.draggableProps} {...provided.dragHandleProps} className="draggable-node">
                                    {renderTreeNode(child, `${key}-child-${idx}`, droppableId, 'childNode-level2')}
                                  </div>
                                )}
                              </Draggable>
                            ))}
                          {node.children
                            .filter(child => child.item === 'Add')
                            .map((child, idx) => (
                              <div className="add-button-container" key={`${key}-add-button-${idx}`}>
                                {renderTreeNode(child, `${key}-add-button`, '', 'childNode-level2')}
                              </div>
                            ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  ) : !!getNodeData(node) ? (
                    // Special handling for array field sections to support drag-drop
                    <Droppable droppableId={getNodeData(node)} type="arrayNode">
                      {provided => (
                        <div ref={provided.innerRef} {...provided.droppableProps} className="nested-tree-container">
                          {node.children
                            .filter(child => child.item !== 'Add')
                            .map((child, idx) => (
                              <Draggable key={`${getNodeId(child)}-draggable`} draggableId={`${getNodeId(child)}-draggable`} index={idx} isDragDisabled={!child.isLeafNode || isView}>
                                {provided => (
                                  <div ref={provided.innerRef} id={'div' + child.uniqueId} {...provided.draggableProps} {...provided.dragHandleProps} className="draggable-node">
                                    {renderTreeNode(child, `${key}-child-${idx}`, `${node.firstParentNodeText?.split(' ')[0]}-Body-${node.item}`, 'childNode-level2')}
                                  </div>
                                )}
                              </Draggable>
                            ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  ) : (
                    <div className="nested-tree-container">{node.children.map((child, idx) => renderTreeNode(child, `${key}-child-${idx}`, '', child.isLeafNode ? 'childNode-level2' : 'childNode-level1'))}</div>
                  )}
                </div>
              )}
            </ul>
          )}
        </li>
      </React.Fragment>
    );
  };

  const measureParentNodesSpacing = () => {
    const parentNodes = document.querySelectorAll('.mat-tree > li > .parentNode-level0');
    if (parentNodes.length >= 2) {
      const firstNode = parentNodes[0] as HTMLElement;
      const lastNode = parentNodes[parentNodes.length - 1] as HTMLElement;

      const firstNodePos = firstNode.getBoundingClientRect();
      const lastNodePos = lastNode.getBoundingClientRect();

      const totalHeight = Math.round(lastNodePos.top - firstNodePos.top);

      const treeLineParent = document.querySelector('.tree-line-parent') as HTMLElement;
      if (treeLineParent) {
        treeLineParent.style.height = `${totalHeight}px`;
      }
      const parentHorizontalNodes = document.querySelectorAll('.mat-tree > .tree-line-parent-horizontal');
      if (parentNodes.length > 2) {
        parentNodes.forEach((node, idx) => {
          if (idx > 0) {
            const indexNode = parentNodes[idx] as HTMLElement;
            const indexNodePos = indexNode?.getBoundingClientRect()?.top ?? 0;
            const heightDiff = Math.round(indexNodePos - firstNodePos.top);
            const nodeElement = parentHorizontalNodes[idx] as HTMLElement;
            if (nodeElement) {
              nodeElement.style.top = heightDiff + 20 + 'px';
            }
          }
        });
      } else {
        const nodeElement = parentHorizontalNodes[1] as HTMLElement;
        if (nodeElement) {
          nodeElement.style.top = totalHeight + 20 + 'px';
        }
      }
    }
  };

  useEffect(() => {
    if (treeData.length > 0) {
      setTimeout(() => {
        measureParentNodesSpacing();
      }, 0);
    }
  }, [treeData, activeFieldDetails, searchTerm]);

  const getExpandedNodes = (): InputNode[] => {
    const expandedNodesList: InputNode[] = [];

    // Helper function to check all nodes recursively
    const checkNode = (nodes: InputNode[]) => {
      nodes.forEach(node => {
        if (isExpanded(node)) {
          expandedNodesList.push(node);
        }
        if (node.children && node.children.length > 0) {
          checkNode(node.children);
        }
      });
    };

    // Start checking from root nodes
    if (treeData) {
      checkNode(treeData);
    }

    return expandedNodesList;
  };

  // Function to restore expanded state
  const restoreExpandedNodes = (expandedNodesList: InputNode[]) => {
    // Helper function to find equivalent nodes in the new tree
    const findAndExpandEquivalentNodes = (nodes: InputNode[]) => {
      nodes.forEach(node => {
        // For each previously expanded node, find its equivalent in the new tree
        expandedNodesList.forEach(expandedNode => {
          if (node.item === expandedNode.item && node.firstParentNodeText === expandedNode.firstParentNodeText && node.parentNodeText === expandedNode.parentNodeText) {
            expandNode(node);
          }
        });

        if (node.children && node.children.length > 0) {
          findAndExpandEquivalentNodes(node.children);
        }
      });
    };

    // Start from root nodes
    if (treeData) {
      findAndExpandEquivalentNodes(treeData);
    }
  };

  return (
    <div className="mat-tree-view">
      <div className="flex flex-col w-full">
        <div className="button-left-container px-5 py-4">
          <Button className="w-full !justify-start justify-start-text min-h-[42px]" variant="outlined" leftIcon={<FileText className="w-5 h-5" />} onClick={activeTemplateProperties}>
            Template Properties
          </Button>
        </div>

        <div className="button-left-container px-5 py-4 flex flex-row justify-between">
          <div className="w-[88%]">
            <TextField
              id="txtSearchTemplateProperties"
              className="min-h-[42px]"
              label=""
              placeholder="Search"
              value={searchTerm}
              onChange={e => {
                const newValue = e.target.value;
                setSearchTerm(newValue);
                applySearch(newValue);
              }}
              prefix={<Search className="h-5 w-5" />}
            ></TextField>
          </div>
          <div className="w-[12%] flex flex-col items-end justify-center" onClick={toggleAllNodes}>
            {isTreeExpanded ? <CopyMinus className="cursor-pointer text-[#667085]" /> : <CopyPlus className="cursor-pointer text-[#667085]" />}
          </div>
        </div>
      </div>

      <div className="flex flex-col w-full">
        <div className="px-5 overflow-y-auto">
          <div className="tree-container">
            <DragDropContext onDragEnd={handleDragEnd}>
              <ul className="mat-tree">
                {treeData.map((node, index) => {
                  return (
                    <React.Fragment key={`fragment-${index}`}>
                      {index === 0 && <div className={`tree-line-parent`} key={`line-parent-tree-${index}`}></div>}
                      {index === 0 && <div className={`tree-line-parent-horizontal top-[20px]`} key={`horizontal-line-parent-${index}`}></div>}
                      {index > 0 && (
                        <div
                          className={`tree-line-parent-horizontal`}
                          key={`horizontal-line-parent-tree-${index}`}
                          // style={{
                          //     top: `${20 + (index * 55)}px`
                          // }}
                        ></div>
                      )}

                      {renderTreeNode(node, `node-${index}`, '', 'parentNode-level0')}
                    </React.Fragment>
                  );
                })}
              </ul>
            </DragDropContext>
          </div>
        </div>
      </div>
    </div>
  );
});

export default TemplatePropertiesTreeSection;