import React, { useState, useEffect, useRef } from 'react';
import _ from 'lodash';
import ChevronRight from '@mui/icons-material/ChevronRight';
import ExpandMore from '@mui/icons-material/ExpandMore';
import Add from '@mui/icons-material/Add';
import Search from '@mui/icons-material/Search';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import './templates-properies-styles.scss';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { CopyMinus, CopyPlus, File, Trash2 } from 'lucide-react';
import { TbGridDots } from "react-icons/tb";
import { BsCopy } from "react-icons/bs";

class InputNode {
    children: InputNode[];
    constructor(
        public item: string,
        public index: number,
        children?: InputNode[],
        public isLeafNode?: boolean,
        public firstParentNodeText?: string,
        public parentNodeText?: string,
        public parent?: InputNode | null | undefined,
        public arrField?: string,
        public isNestedFieldSection?: boolean,
        public uniqueId?: string
    ) {
        this.index = index || 0;
        this.children = children === undefined ? [] : children;
        // this.uniqueId = new Date().getTime() + '';
    }
}

interface ActiveFieldInterface {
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
    isDeletedElement?: boolean;
    uniqueRowIndex?: string;
    sequence?: number;
}

interface TemplatePropertiesTreeSelectionProps {
    onMenuClick: (activeFieldDetails: ActiveFieldInterface, isExistingBodyRecord: boolean, isDeleteRec: boolean) => void;
    updateNodeData: (activeFieldDetails: ActiveFieldInterface, isAdding: boolean, duplicated: boolean, isDragging?: boolean) => void;
    deleteByIndex: (children: InputNode[], index: number) => InputNode[];
    properties: any;
    isvalidForm: boolean;
    isView: boolean;
    handlers: {
        handleIsModifiedChange: (modified: boolean) => void;
    };
    validateForm: () => void;
}

const TemplatePropertiesTreeSection: React.FC<TemplatePropertiesTreeSelectionProps> = ({
    onMenuClick,
    updateNodeData,
    deleteByIndex,
    properties = {},
    isvalidForm,
    isView,
    handlers,
    validateForm
}) => {
    const snackbar = useSnackbar();
    const [treeData, setTreeData] = useState<InputNode[]>([]);
    const [activeFieldDetails, setActiveFieldDetails] = useState<ActiveFieldInterface>({
        activeFileName: 'Template Properties',
        firstArrayIndex: -1
    });
    const [matchedNodes, setMatchedNodes] = useState<InputNode[]>([]);
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [isTreeExpanded, setIsTreeExpanded] = useState(false);
    const [expandedNodes, setExpandedNodes] = useState<string[]>([]);
    const [toolTip, setToolTip] = useState<any>({
        ellipsis: { ellipsisMaxLength: 20 },
        copyfield: 'Copy field',
        deletefield: 'Delete field'
    });
    const [nodeCounter, setNodeCounter] = useState<number>(0);
    // Keep track of deleted nodes to prevent them from reappearing
    const [deletedNodes, setDeletedNodes] = useState<Record<string, boolean>>({});
    const nodeMapRef = useRef<Map<string, InputNode>>(new Map());

    const propertiesMap: any = {
        'Input File': 'inputFileLayout',
        'Response File': 'responseFileLayout',
        'File Properties': 'fileProperties',
        'Header': 'headerFieldDefs',
        'Footer': 'footerFieldDefs',
        'Body': 'bodyFieldDefs',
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
        let index = 0, fieldIndex = -1;
        let arrFields: any = {};

        // First pass to build mapping
        for (const data of dataArr) {
            if (data.arrField && data.arrField !== data.fieldName) {
                if (!(arrFields[data.arrField + 'Index'] >= 0)) {
                    arrFields[data.arrField + 'Index'] = ++fieldIndex;
                }
            }
        }

        // Second pass to create nodes
        for (const data of dataArr) {
            if (data.arrField && data.arrField !== data.fieldName) {
                if (!(data.arrField in arrFields)) {
                    arrFields[data.arrField] = true;
                    let node = new InputNode(data.arrField, -1, [], false);
                    node.isNestedFieldSection = true;
                    let childNode = new InputNode(data.fieldName, index++, [], true, type, parent, null, data.arrField);
                    childNode.uniqueId = data.uniqueRowIndex;
                    node.children = [childNode];
                    resultArr.push(node);
                } else {
                    // Find the corresponding parent node
                    const parentNode = resultArr.find((n: any) => n.item === data.arrField && n.isNestedFieldSection);
                    if (parentNode) {
                        let childNode = new InputNode(data.fieldName, index++, [], true, type, parent, null, data.arrField);
                        childNode.uniqueId = data.uniqueRowIndex;
                        parentNode.children.push(childNode);
                    }
                }
            } else {
                let node = new InputNode(data.fieldName, index++, [], true, type, parent);
                node.uniqueId = data.uniqueRowIndex;
                fieldIndex++;
                resultArr.push(node);
            }
        }
        return resultArr;
    };

    // Create a default node
    const createNode = (parent: any) => {
        return [{ fieldName: 'New Field', sequence: 1, uniqueRowIndex: new Date().getTime() + '' }];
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

    // Function to find node by unique identifier
    const findTrackedNode = (nodeId: string): InputNode | undefined => {
        return nodeMapRef.current.get(nodeId);
    };

    // Generate tree data from properties with improved structure handling
    const generateTree = (index?: number, nested = false) => {
        if (Object.keys(properties).length === 0) return;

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

        // Clear deletedNodes if starting fresh
        if (!index) {
            setDeletedNodes({});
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
                    new InputNode(
                        'Header',
                        1,
                        [
                            ...intheadersNodes,
                            new InputNode(
                                `Add`,
                                intheadersNodes.length,
                                [],
                                false,
                                'Input File',
                                'Header',
                            ),
                        ],
                        false,
                        'Input File',
                    ),
                    new InputNode(
                        'Body',
                        2,
                        [
                            ...intbodyNodes,
                            new InputNode(
                                `Add`,
                                intbodyNodes.length,
                                [],
                                false,
                                'Input File',
                                'Body',
                                undefined, undefined, undefined, new Date().getTime() + ''
                            ),
                        ],
                        false,
                        'Input File',
                    ),
                    new InputNode(
                        'Footer',
                        3,
                        [
                            ...intfootersNodes,
                            new InputNode(
                                `Add`,
                                intfootersNodes.length,
                                [],
                                false,
                                'Input File',
                                'Footer',
                            ),
                        ],
                        false,
                        'Input File',
                    ),
                ],
                false,
            ),
            new InputNode(
                'Response File',
                1,
                [
                    new InputNode('File Properties', 0, [], false, 'Response File'),
                    new InputNode(
                        'Header',
                        1,
                        [
                            ...resheadersNodes,
                            new InputNode(
                                `Add`,
                                resheadersNodes.length,
                                [],
                                false,
                                'Response File',
                                'Header',
                            ),
                        ],
                        false,
                        'Response File',
                    ),
                    new InputNode(
                        'Body',
                        2,
                        [
                            ...resbodyNodes,
                            new InputNode(
                                `Add`,
                                resbodyNodes.length,
                                [],
                                false,
                                'Response File',
                                'Body', undefined, undefined, undefined, new Date().getTime() + ''
                            ),
                        ],
                        false,
                        'Response File',
                    ),
                    new InputNode(
                        'Footer',
                        3,
                        [
                            ...resfootersNodes,
                            new InputNode(
                                `Add`,
                                resfootersNodes.length,
                                [],
                                false,
                                'Response File',
                                'Footer',
                            ),
                        ],
                        false,
                        'Response File',
                    ),
                ],
                false,
            ),
        ];

        // Track all nodes for lookup
        for (const root of newTreeData) {
            trackNode(root);
        }

        setTreeData(newTreeData);

        // Handle specific index navigation
        if (index !== undefined && index >= 0) {
            const node = findNodeByIndex(index, newTreeData[0]?.children[2]?.children);
            if (node) {
                if (nested && node?.arrField) {
                    setActiveFieldDetails(prev => ({
                        ...prev,
                        nestedActiveSectionName: node?.arrField
                    }));
                    const expandInputNode = findNodeByText(node?.arrField, newTreeData);
                    if (expandInputNode) {
                        expandNode(expandInputNode);
                    }
                }
                setActiveFieldDetails(prev => ({
                    ...prev,
                    activeSectionName: node?.parentNodeText,
                    uniqueRowIndex: node?.uniqueId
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
            generateTree();
        }
    }, [properties]);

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
        if (!text) return undefined;

        for (const node of nodes) {
            if (node.item && node.item?.toLowerCase() === text?.toLowerCase()) {
                return node;
            }

            if (node.children && node.children.length) {
                const foundInChildren = findNodeByText(text, node.children);
                if (foundInChildren) {
                    return foundInChildren;
                }
            }
        }

        return undefined;
    };

    // Find a node by its index
    const findNodeByIndex = (index: number, nodes = treeData[0]?.children[2]?.children): InputNode | undefined => {
        if (!nodes) return undefined;

        for (const node of nodes) {
            if (node.item && node.index === index) {
                return node;
            }

            if (node.children && node.children.length) {
                const foundInChildren = findNodeByIndex(index, node.children);
                if (foundInChildren) {
                    return foundInChildren;
                }
            }
        }

        return undefined;
    };

    // Function for array field arrangement
    const arrFieldArrange = (data: any): number | undefined => {
        if (!data?.arrField) return undefined;

        const bodyNodes = treeData[0]?.children?.[2]?.children;
        if (!bodyNodes) return undefined;

        for (let i = 0; i < bodyNodes.length; i++) {
            const node = bodyNodes[i];
            if (node.item === data.arrField && node.isNestedFieldSection) {
                return i;
            }
        }

        return undefined;
    };

    // Make this function available through ref
    React.useImperativeHandle(React.createRef(), () => ({
        arrFieldArrange,
        generateTree
    }));

    // Check if a node should be shown based on file properties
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

        if (matchedNodes.some((item) => _.isEqual(item, node))) {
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

        const fieldName = (prop?.fieldName || '') + (prop?.rcxFieldArrLen > 0 ? `[${prop.rcxFieldArrLen}]` : '');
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
            return (
                node.item === activeFieldDetails.activeSectionName &&
                node.firstParentNodeText === activeFieldDetails.activeFileName
            );
        }

        return false;
    };

    // Check if a child node should be shown as active
    const canChildActive = (node: InputNode): boolean => {
        if (node.arrField) {
            if (node.isLeafNode && activeFieldDetails.nestedActiveSectionName === node.arrField
                && node.index === activeFieldDetails.activeIndex) {
                return true;
            }
        }

        return !!(
            node.isLeafNode &&
            node.firstParentNodeText === activeFieldDetails.activeFileName &&
            node.parentNodeText === activeFieldDetails.activeSectionName &&
            node.index === activeFieldDetails.activeIndex
        );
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
    const onNodeClick = (node: InputNode, isRemove?: boolean) => {
        setTimeout(() => {
            measureParentNodesSpacing();
        }, 0);
        if (!isRemove && !isView && !isvalidForm) {
            validateForm?.();
            showFormError();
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
            newActiveFieldDetails.uniqueRowIndex = uniqueRecId;
            node.uniqueId = uniqueRecId;
        }

        // Handle section nodes
        if (['header', 'body', 'footer'].includes(selectedParentNode)) {
            newActiveFieldDetails.activeSectionName = `${selectedParentNode.charAt(0).toUpperCase()}${selectedParentNode.slice(1)}`;
            newActiveFieldDetails.activeFileName = node.firstParentNodeText || '';

            if (node.item !== 'Add') {
                newActiveFieldDetails.activeIndex = 0;
                newActiveFieldDetails.activeFieldName = node.children[0]?.item;

                if (node.children[0]?.isNestedFieldSection) {
                    newActiveFieldDetails.nestedActiveSectionName = node.children[0].item;
                    newActiveFieldDetails.activeFieldName = node.children[0]?.children[0]?.item;
                }
            }
        }

        // Handle leaf nodes and others
        if (!['Header', 'Footer', 'Body'].includes(selectNode)) {
            newActiveFieldDetails.activeIndex = node.index;
            newActiveFieldDetails.activeFieldName = selectNode;
            newActiveFieldDetails.removedIndex = -1;

            if (node.arrField) {
                newActiveFieldDetails.nestedActiveSectionName = node.arrField;
            }
            else if (node.isNestedFieldSection && node.children.length) {
                newActiveFieldDetails.nestedActiveSectionName = node.item;
                newActiveFieldDetails.activeIndex = node.children[0]?.index || 0;
                newActiveFieldDetails.activeFieldName = node.children[0]?.item;
            }
            else if (!node.isNestedFieldSection) {
                delete newActiveFieldDetails.nestedActiveSectionName;
            }
        }

        setActiveFieldDetails(newActiveFieldDetails);

        if (node.item === 'Add') {
            addRemoveDuplicatedField(node);
            newActiveFieldDetails.sequence = activeFieldDetails.sequence;
        }
        activeFieldDetails.copiedIndex = newActiveFieldDetails.activeIndex;

        onMenuClick?.(newActiveFieldDetails, (!!node.isLeafNode && node.parentNodeText?.toUpperCase() === 'BODY'), !!isRemove);

        const anyExpanded = isExpanded(treeData[0]) || isExpanded(treeData[1]);
        setIsTreeExpanded(anyExpanded);
    };

    // Handle remove field
    const removeField = (node: InputNode, e: React.MouseEvent) => {
        e.stopPropagation();

        // Mark this node as deleted to prevent re-addition
        const nodeKey = `${node.firstParentNodeText}-${node.parentNodeText}-${node.item}`;
        setDeletedNodes(prev => ({ ...prev, [nodeKey]: true }));

        onNodeClick(node, true);
        addRemoveDuplicatedField(node, false, false, true);
        handlers?.handleIsModifiedChange(true);

        const path1 = propertiesMap[node.firstParentNodeText ?? ''];
        const path2 = propertiesMap[node.parentNodeText ?? ''];
        if (properties[path1]?.[path2] && properties[path1]?.[path2].length === 0) {
            activeFieldDetails.activeFieldName = 'Add';
            onMenuClick?.(activeFieldDetails, true, false);
        }
    };

    // Handle duplicate/copy field
    const duplicate = (node: InputNode, e: React.MouseEvent) => {
        e.stopPropagation();

        if (!isvalidForm) {
            showFormError();
            return;
        }

        onNodeClick(node);

        // Get data from properties to duplicate
        const fieldType = node.firstParentNodeText?.split(' ')[0].toLowerCase();
        const section = node.parentNodeText?.toLowerCase();
        const fieldDefs = properties?.[`${fieldType}FileLayout`]?.[`${section}FieldDefs`] || [];

        if (fieldDefs && node.index < fieldDefs.length) {
            // Create deep copy of data to duplicate
            const originalData = JSON.parse(JSON.stringify(fieldDefs[node.index]));
            if (originalData) {
                // node.uniqueId = new Date().getTime() + '';
                addRemoveDuplicatedField(node, false, true, false, originalData);
                handlers?.handleIsModifiedChange(true);
            }
        }
    };

    // Helper to update indexes in an array
    const updateIndex = (arr: InputNode[]) => {
        let i = 0;
        const update = (array: InputNode[]) => {
            for (let item of array) {
                if (item.index !== -1) {
                    item.index = i++;
                }
                if (item.children && item.children.length > 0) {
                    update(item.children);
                }
            }
        };
        update(arr);
        return arr;
    };

    // Core function for adding, removing, duplicating fields
    const addRemoveDuplicatedField = (
        node: InputNode,
        isAdding = true,
        duplicated = false,
        isDeleteRec = false,
        originalData?: any
    ) => {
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
                        let btn = newTreeData[index].children[j].children;
                        let btnLength = btn.length - 1; // Exclude the 'Add' button

                        // Count children in nested structures
                        btn.forEach((ele: any) => {
                            if (ele.children) {
                                let len = ele.children.length;
                                if (len > 0) {
                                    btnLength += len;
                                }
                            }
                        });

                        // ADD operation
                        if (isAdding) {
                            const buttonElm = newTreeData[index].children[j].children.pop();
                            // Generate unique node name to avoid duplicates
                            const timestamp = new Date().getTime();
                            const uniqueId = `${nodeCounter}-${timestamp}`;
                            setNodeCounter(prev => prev + 1);

                            const newNode: any = new InputNode(
                                `New Field`,
                                btnLength,
                                [],
                                true,
                                element.item,
                                childElement.item,
                            );
                            newNode.uniqueId = node.uniqueId;

                            // Add the new node
                            newTreeData[index].children[j].children.push(newNode);
                            setActiveFieldDetails(prev => ({
                                ...prev,
                                activeFieldName: newNode.item,
                                activeIndex: btnLength,
                                sequence: newTreeData[index].children[j].children.length
                            }));
                            activeFieldDetails.sequence = newTreeData[index].children[j].children.length;

                            // Add back the Add button
                            if (buttonElm) {
                                buttonElm.index = btnLength + 1;
                                newTreeData[index].children[j].children.push(buttonElm);
                            }
                        }
                        // DELETE operation
                        else if (!isAdding && btnLength > 0 && !duplicated) {
                            // Get the index of node to delete
                            const indexRemoved = node.index;

                            // Remove the node by index
                            if (indexRemoved !== undefined && indexRemoved >= 0) {
                                // Special handling for nested nodes
                                if (node.arrField) {
                                    // Find parent array node
                                    const parentArrayNode = newTreeData[index].children[j].children.find(
                                        (n: any) => n.item === node.arrField && n.isNestedFieldSection
                                    );

                                    if (parentArrayNode && parentArrayNode.children) {
                                        // Filter out the child from the array node
                                        parentArrayNode.children = parentArrayNode.children.filter(
                                            (child: any) => child.index !== node.index
                                        );

                                        // Re-index remaining children
                                        parentArrayNode.children.forEach((child: any, idx: any) => {
                                            child.index = idx;
                                        });
                                    }
                                } else {
                                    // Filter out the node from the regular list
                                    newTreeData[index].children[j].children = newTreeData[index].children[j].children.filter(
                                        (item: any) => item.index !== indexRemoved || item.item === 'Add'
                                    );

                                    // Re-index nodes
                                    updateIndex(newTreeData[index].children[j].children);
                                }
                            }

                            // Update active field details
                            setActiveFieldDetails(prev => {
                                const updatedDetails: any = { ...prev };
                                if (updatedDetails.activeIndex === indexRemoved) {
                                    // Select the first available node if the active node was deleted
                                    updatedDetails.activeIndex = 0;
                                } else if (updatedDetails.activeIndex > indexRemoved) {
                                    // Adjust index if the deleted node was before the active one
                                    updatedDetails.activeIndex -= 1;
                                }
                                updatedDetails.activeSectionName = node.parentNodeText;
                                updatedDetails.removedIndex = indexRemoved;
                                return updatedDetails;
                            });
                        }
                        // DUPLICATE operation
                        else if (duplicated) {
                            // Remove the add button temporarily
                            const buttonElm = newTreeData[index].children[j].children.pop();

                            // Create a copy with unique name
                            const newNode: any = new InputNode(
                                originalData?.fieldName || `Field ${timestamp}`,
                                btnLength,
                                [],
                                true,
                                element.item,
                                childElement.item,
                            );
                            newNode.uniqueId = timestamp;

                            // Handle insertion for array fields
                            let activeIndex = 0;
                            if (node?.arrField) {
                                for (let ele of newTreeData[index].children[j].children) {
                                    if (ele?.isNestedFieldSection) {
                                        activeIndex += ele?.children?.length || 0;
                                    } else {
                                        activeIndex++;
                                    }

                                    if (ele?.item === node.arrField) {
                                        newNode.arrField = node.arrField;
                                        ele?.children?.push(newNode);
                                        break;
                                    }
                                };

                                // Reindex to maintain consistency
                                updateIndex(newTreeData[index].children[j].children);
                                setActiveFieldDetails(prev => ({
                                    ...prev,
                                    nestedActiveSectionName: node.arrField
                                }));
                            }
                            else {
                                // Add the new node to the main array
                                newTreeData[index].children[j].children.push(newNode);
                                setActiveFieldDetails(prev => {
                                    const updated = { ...prev };
                                    delete updated.nestedActiveSectionName;
                                    return updated;
                                });
                            }

                            // Set active field to the new copied node
                            setActiveFieldDetails(prev => ({
                                ...prev,
                                activeFieldName: newNode.item,
                                activeIndex: prev.nestedActiveSectionName ? activeIndex : btnLength,
                                copiedIndex: node.index,
                                activeSectionName: newNode.parentNodeText || ''
                            }));
                            activeFieldDetails.activeIndex = (newTreeData[index].children[j].children.length - 1);
                            activeFieldDetails.sequence = (newTreeData[index].children[j].children.length);
                            // Add back the Add button
                            if (buttonElm) {
                                buttonElm.index = btnLength + 1;
                                newTreeData[index].children[j].children.push(buttonElm);
                            }
                        }
                    }
                }
            }
        }
        console.log('setTreeData(newTreeData)', newTreeData);
        setTreeData(newTreeData);
        if (isDeleteRec) {
            activeFieldDetails.isDeletedElement = isDeleteRec;
            activeFieldDetails.activeFieldName = node.item;
            // activeFieldDetails.uniqueRowIndex = node.uniqueId ?? '-1';
        }

        activeFieldDetails.uniqueRowIndex = (duplicated ? timestamp : node.uniqueId) ?? '-1';

        updateNodeData?.(activeFieldDetails, isAdding, duplicated);
    };

    // Set active template properties
    const activeTemplateProperties = () => {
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

        if (isTreeExpanded) {
            collapseAll();
            setIsTreeExpanded(false);
        } else {
            expandAll();
            setIsTreeExpanded(true);
        }
    };

    // Apply search term to filter nodes
    const applySearch = () => {
        const searchTermLower = searchTerm.toLowerCase();
        const newMatchedNodes: InputNode[] = [];

        const findMatchedNode = (nodes: InputNode[]) => {
            for (const node of nodes) {
                if (!node.isLeafNode && node.children?.length) {
                    findMatchedNode(node.children);
                }

                if (node.isLeafNode &&
                    node.item &&
                    node.item.toLowerCase().includes(searchTermLower)) {
                    newMatchedNodes.push(node);
                }
            }
        };

        findMatchedNode(treeData);
        setMatchedNodes(newMatchedNodes);
        collapseAll();

        if (newMatchedNodes.length) {
            newMatchedNodes.forEach((matchedNode) => {
                expandNodeAndParents(matchedNode);
            });
        }

        if (searchTerm === '') {
            setMatchedNodes([]);
            collapseAll();
            setIsTreeExpanded(false);
        }
    };

    // Handle drag and drop
    const handleDragEnd = (result: any) => {
        if (!isvalidForm) {
            showFormError();
            return;
        }
        if (!result.destination) return;
        const { source, destination } = result;

        // Extract source and destination information
        const sourceId = source.droppableId;
        const sourceIndex = source.index;
        const destId = destination.droppableId;
        const destIndex = destination.index;

        // Only handle drag within the same section
        if (sourceId === destId && sourceIndex !== destIndex) {
            // Get the section from the droppableId
            const [fileType, section] = sourceId.split('-');
            if (fileType && section) {
                // Create a deep copy of properties to avoid mutation issues
                const propertiesCopy = JSON.parse(JSON.stringify(properties));

                // Get the relevant section field definitions
                const fieldDefs = propertiesCopy[`${fileType.toLowerCase()}FileLayout`][`${section.toLowerCase()}FieldDefs`];

                if (Array.isArray(fieldDefs)) {
                    // Move the element
                    const [removed] = fieldDefs.splice(sourceIndex, 1);
                    fieldDefs.splice(destIndex, 0, removed);

                    // Reindex sequence fields
                    fieldDefs.forEach((field, idx) => {
                        field.sequence = idx + 1;
                    });

                    // Update activeFieldDetails to reflect the move
                    setActiveFieldDetails(prev => ({
                        ...prev,
                        prevIndex: sourceIndex,
                        currIndex: destIndex,
                        activeIndex: destIndex
                    }));

                    // Update the node data with the parent component
                    updateNodeData?.({
                        ...activeFieldDetails,
                        prevIndex: sourceIndex,
                        currIndex: destIndex,
                        activeIndex: destIndex
                    }, false, false, true);

                    // Mark as modified
                    handlers?.handleIsModifiedChange(true);
                }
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

        // Create a droppable ID for drag and drop
        let droppableId = '';
        if (node.isLeafNode && node.parentNodeText === 'Body') {
            droppableId = `${node.firstParentNodeText?.split(' ')[0]}-Body`;
        }

        // Determine node structure and position
        const isTopLevelNode = !node.parentNodeText;
        const isChildNode = !!node.parentNodeText;
        const isFirstLevel = node.firstParentNodeText && !node.parentNodeText;

        return (
            <>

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

                    <div id={'divNode' + node.uniqueId}
                        className={`mat-tree-node template-properties-node ${renderTreeNodeLevelClass ?? ''} ${node?.isLeafNode ? 'field-btn' : ''} 
                ${isButtonActive ? 'button-active' : ''} ${isActive ? 'child-active' : ''} 
                ${isAddButton ? 'add-btn' : ''}`}
                        onClick={() => onNodeClick(node)}
                    >
                        <div className="expand-button-left-group">
                            <div className="expand-button">
                                <button
                                    className="mat-icon-button"
                                    aria-label={`toggle ${node?.item || ''}`}
                                    onClick={(e) => {
                                        preventMoveIconClick(e, node);
                                        if (hasChildren && !node.isLeafNode) {
                                            toggleNode(node);
                                        }
                                    }}
                                >
                                    {node?.isLeafNode ? (
                                        <TbGridDots className="h-5 w-5 ml-3" />
                                    ) : (
                                        <>
                                            {node.item === "Add" ? (
                                                <Add />
                                            ) : expanded ? (
                                                node.item !== "File Properties" ? <ExpandMore /> : <></>
                                            ) : (
                                                node.item !== "File Properties" ? <ChevronRight /> : <></>
                                            )}
                                        </>
                                    )}
                                </button>
                            </div>
                            <div
                                className={`expand-title ${node?.isLeafNode ? 'field-title' : ''}`}
                                title={nodeName}
                            >
                                {nodeName}
                            </div>
                        </div>
                        {!isView && node?.isLeafNode && (
                            <div className="expand-right-button-group">
                                <div className="expand-copy-button" title={toolTip?.copyfield} onClick={(e) => duplicate(node, e)}>
                                    <BsCopy className="h-4 w-4 ml-2" />
                                </div>
                                <div className="expand-delete-button" id={'delete' + node.uniqueId} title={toolTip?.deletefield}>
                                    <Trash2 className="h-4 w-4 ml-3 mr-2" onClick={(e: any) => removeField(node, e)} />
                                </div>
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
                                            {(provided) => (
                                                <div ref={provided.innerRef} {...provided.droppableProps} className="nested-tree-container">
                                                    {node.children
                                                        .filter(child => child.item !== 'Add')
                                                        .map((child, idx) => (
                                                            <Draggable
                                                                key={`${getNodeId(child)}-draggable`}
                                                                draggableId={`${getNodeId(child)}-draggable`}
                                                                index={idx}
                                                                isDragDisabled={!child.isLeafNode || isView}
                                                            >
                                                                {(provided) => (
                                                                    <div
                                                                        ref={provided.innerRef}
                                                                        id={'div' + node.uniqueId}
                                                                        {...provided.draggableProps}
                                                                        {...provided.dragHandleProps}
                                                                        className="draggable-node"
                                                                    >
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
                                    ) : (
                                        <div className="nested-tree-container">
                                            {node.children.map((child, idx) =>
                                                renderTreeNode(child, `${key}-child-${idx}`, '',
                                                    child.isLeafNode ? 'childNode-level2' : 'childNode-level1'
                                                )
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </ul>
                    )}
                </li>
            </>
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
            }
            else {
                const nodeElement = parentHorizontalNodes[1] as HTMLElement;
                if (nodeElement) {
                    nodeElement.style.top = totalHeight + 20 + 'px';
                }
            }
        }
    }

    useEffect(() => {
        if (treeData.length > 0) {
            setTimeout(() => {
                measureParentNodesSpacing();
            }, 0);
        }
    }, [treeData, activeFieldDetails]);

    return (
        <>
            <div className="mat-tree-view">
                <div className="button-left-container">
                    <button
                        className={`px-2 py-2 mx-4 my-4 template-properties ${activeFieldDetails.activeFileName === 'Template Properties'
                            ? 'leftsingle-btn-active'
                            : ''
                            }`}
                        onClick={activeTemplateProperties}
                    >
                        <File className="inline-block h-5 w-5 mr-2" />
                        <span className="label-child">Template Properties</span>
                    </button>
                </div>
                <div className="search-left-container">
                    <div className="search-container-temp px-2 py-2 mx-2 my-4">
                        <div className="search-input-container">
                            <div className="search-input-container">
                                <div className="relative w-full border rounded">
                                    <Search className="absolute left-2 top-2 text-gray-400" />
                                    <input
                                        className="w-full p-2 pl-8 outline-none"
                                        type="search"
                                        placeholder="Search"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        onInput={applySearch}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="allexpand-container" onClick={toggleAllNodes}>
                            {isTreeExpanded ? (
                                <CopyMinus className="cursor-pointer text-[#667085]" />
                            ) : (
                                <CopyPlus className="cursor-pointer text-[#667085]" />
                            )}
                        </div>
                    </div>
                </div>
                <div className="tree-container">
                    <DragDropContext onDragEnd={handleDragEnd}>
                        <ul className="mat-tree">
                            {treeData.map((node, index) => {
                                return (
                                    <>
                                        {index === 0 && <div className={`tree-line-parent`}></div>}
                                        {index === 0 && <div className={`tree-line-parent-horizontal top-[20px]`} key={`horizontal-line-parent-${index}`}></div>}
                                        {index > 0 &&
                                            <div className={`tree-line-parent-horizontal`}
                                                key={`horizontal-line-parent-${index}`}
                                            // style={{
                                            //     top: `${20 + (index * 55)}px`
                                            // }}
                                            >

                                            </div>}

                                        {renderTreeNode(node, `node-${index}`, '', 'parentNode-level0')}
                                    </>
                                )
                            }
                            )}
                        </ul>
                    </DragDropContext>
                </div>
            </div>
        </>
    );
};

export default React.forwardRef((props: TemplatePropertiesTreeSelectionProps, ref) => {
    const component = <TemplatePropertiesTreeSection {...props} />;
    React.useImperativeHandle(ref, () => ({
        generateTree: () => { },
        arrFieldArrange: () => { }
    }));
    return component;
});