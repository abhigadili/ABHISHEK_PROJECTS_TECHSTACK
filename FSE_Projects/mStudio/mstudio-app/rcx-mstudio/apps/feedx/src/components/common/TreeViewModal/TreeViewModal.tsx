import { Button, Select, TextField } from '@lm-org/rds';
import {
  ArrowRight,
  Check,
  Info,
  Plus,
  SquarePen,
  Trash2,
  X,
} from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';

import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { TbGridDots } from 'react-icons/tb';

interface InputNode {
  item: string;
  index: number;
  inputType?: string;
  isMappingKey?: boolean;
  children?: InputNode[];
  mappedValue?: string;
  isAddingNode?: boolean;
  disable?: boolean;
}

interface TreeViewModalProps {
  data: any;
  properties?: any;
  onClose: () => void;
  onSubmit?: (data: any) => void;
}

// Draggable node component
const DraggableNode = ({
  node,
  index,
  moveNode,
  onEdit,
  onRemove,
  onNodeClickEvt,
  getNodeName,
  isEdit,
  editingNode,
  data,
}: any) => {
  const ref = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag({
    type: 'NODE',
    item: { index, node },
    collect: (monitor: any) => ({
      isDragging: monitor.isDragging(),
    }),
    canDrag: !isEdit,
  });

  const [, drop] = useDrop({
    accept: 'NODE',
    hover: (item: any, monitor: any) => {
      if (!ref.current) return;
      const dragIndex = item.index;
      const hoverIndex = index;

      // Don't replace items with themselves
      if (dragIndex === hoverIndex) return;

      // Move the node
      moveNode(dragIndex, hoverIndex);

      // Update the index for the dragged item
      item.index = hoverIndex;
    },
  });

  drag(drop(ref));

  return (
    <>
      {node.inputType !== 'reservedNode' && !node.disable && (
        <div
          ref={ref}
          className="flex items-center mb-2.5 h-[50px] rounded-sm border border-[#d0d5dd] w-[60%]"
        >
          <div className="flex items-center w-full">
            {/* <svg className="h-5 w-5 mx-2 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
            </svg> */}

            <TbGridDots className="text-[--md-sys-color-outline-variant] h-6 w-6 ml-3" />

            {data.rowData.transform === 'MappingTransform' ? (
              <div className="flex items-center gap-4 flex-1 p-1 ml-1">
                <div
                  className="flex-1 truncate max-w-[100px]"
                  title={getNodeName(node).length > 15 ? getNodeName(node) : ''}
                >
                  {getNodeName(node)}
                </div>
                <div>
                  <Button size="icon" iconVariant="outlined" aria-label="">
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </div>
                <div
                  className="flex-1 truncate max-w-[100px]"
                  title={node.mappedValue?.length > 15 ? node.mappedValue : ''}
                >
                  {node.mappedValue}
                </div>
              </div>
            ) : (
              <div
                className="flex-1 truncate max-w-[200px] p-1 ml-1"
                title={getNodeName(node).length > 23 ? getNodeName(node) : ''}
              >
                <span
                  className={
                    node.item !== node.item.trim()
                      ? 'bg-gray-100 rounded px-1'
                      : ''
                  }
                >
                  {getNodeName(node)}
                </span>
              </div>
            )}

            <div className="flex">
              <Button onClick={() => onEdit(node)} size="icon">
                <SquarePen className="text-[--md-sys-color-outline-variant] w-4 h-4" />
              </Button>
              <Button onClick={() => onRemove(node)} size="icon">
                <Trash2 className="text-[--md-sys-color-outline-variant] w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {node.item === 'Add' && node.inputType === 'reservedNode' && !isEdit && (
        <Button
          onClick={() => onNodeClickEvt(node)}
          className="!mt-1"
          leftIcon={<Plus className="w-5 h-5" />}
        >
          Add
        </Button>
      )}
    </>
  );
};

const TreeViewModal: React.FC<TreeViewModalProps> = ({
  data,
  properties,
  onClose,
  onSubmit,
}) => {
  const [treeData, setTreeData] = useState<InputNode[]>([]);
  const [title, setTitle] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isAddingNode, setIsAddingNode] = useState(false);
  const [addNode, setAddNode] = useState<InputNode | null>(null);
  const [newNodeName, setNewNodeName] = useState<any>('');
  const [newMappedValue, setNewMappedValue] = useState('');
  const [dropdownOptions, setDropdownOptions] = useState<any[]>([]);
  const [loadCustomText, setLoadCustomText] = useState(false);
  const [isTextValid, setIsTextValid] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editingNode, setEditingNode] = useState<InputNode | null>(null);
  const [operators] = useState(['+', '-', '*', '/', '%']);
  const [isSubmitDisabled, setIsSubmitDisabled] = useState(false);

  const treeContainerRef = useRef<HTMLDivElement>(null);

  // Model map for different file types
  const modelMap = {
    'Input File-Header': 'InputFieldDefs',
    'Input File-Body': 'InputBodyFieldDefs',
    'Input File-Footer': 'InputFieldDefs',
    'Response File-Header': 'ResponseFieldDefs',
    'Response File-Body': 'ResponseBodyFieldDefs',
    'Response File-Footer': 'ResponseFieldDefs',
  };

  // Initialize component
  useEffect(() => {
    if (data) {
      setProperties();
      generateTree();
    }
  }, [data]);

  // Set properties
  const setProperties = () => {
    // Set title based on transform type
    const transformType = data.enumData.TransformType.find(
      (type: any) => type.value === data.rowData.transform
    );
    setTitle(transformType?.label || '');
  };

  // Parse string expressions
  const parseString = (str: string) => {
    if (data.rowData.transform === 'MappingTransform') {
      try {
        const mappingObject = JSON.parse(str);
        const result: any = [];
        Object.entries(mappingObject).forEach(([key, value]: [string, any]) => {
          // Trim both key and value if they're strings
          const trimmedKey = typeof key === 'string' ? key.trim() : key;
          const trimmedValue = typeof value === 'string' ? value.trim() : value;
          result.push({ key: trimmedKey, value: trimmedValue });
        });
        return result;
      } catch (e) {
        console.error('Error parsing mapping transform:', e);
        return [];
      }
    }

    // For FieldJoinTransform and other transforms
    // First, split by newlines to preserve them as separate items
    if (str.includes('\n')) {
      const lines = str.split('\n');
      const result = [];

      for (const line of lines) {
        if (line.length === 0) continue; // Skip truly empty lines, but keep lines with spaces

        // Process each line for field references
        const lineRegex = /\$\{([^}]+)\}|([^${}]+)/g;
        let matches;

        let hasMatches = false;
        while ((matches = lineRegex.exec(line)) !== null) {
          hasMatches = true;
          if (matches[1]) {
            // This is a field reference ${fieldName}
            result.push(matches[1]);
          } else if (matches[2]) {
            // This is custom text, add it even if it's just spaces
            result.push(matches[2]);
          }
        }

        // If the line had no matches but wasn't empty, add it as is
        if (!hasMatches && line) {
          result.push(line);
        }
      }

      return result;
    } else {
      // behavior for single-line content
      const regex = /\$\{([^}]+)\}|([^${}]+)/g;
      let matches;
      const result = [];

      while ((matches = regex.exec(str)) !== null) {
        if (matches[1]) {
          // This is a field reference ${fieldName}
          result.push(matches[1]);
        } else if (matches[2]) {
          // This is custom text, add it even if it's just spaces
          result.push(matches[2]);
        }
      }

      return result;
    }
  };

  // Generate tree from data
  const generateTree = () => {
    const newTreeData: InputNode[] = [];
    const existingTreeData = data.rowData.transformExpr;

    if (existingTreeData?.length) {
      if (data.rowData.transform === 'MappingTransform') {
        try {
          const mappings = parseString(existingTreeData);
          setIsAddingNode(false);

          mappings.forEach(({ key, value }: any, index: any) => {
            const newNode: InputNode = {
              item: key,
              index,
              inputType: 'customText',
            };
            newNode.mappedValue = value;
            newTreeData.push(newNode);
          });

          newTreeData.push({
            item: 'Add',
            index: newTreeData.length,
            inputType: 'reservedNode',
          });
        } catch (e) {
          console.error('Error parsing mapping transform:', e);
          const node: InputNode = {
            item: 'Add',
            index: 0,
            inputType: 'reservedNode',
          };
          newTreeData.push(node);
          onNodeClick(node);
        }
      } else {
        const nodes = parseString(existingTreeData);
        setIsAddingNode(false);

        nodes.forEach((node: any, index: any) => {
          let inputType;
          if (
            data.fields.includes(node) ||
            (data.rowData.transform === 'ArithmeticTransform' &&
              operators.includes(node))
          ) {
            inputType = 'dropDown';
          } else {
            inputType = 'customText';
          }

          newTreeData.push({
            item: node,
            index,
            inputType,
          });
        });

        newTreeData.push({
          item: 'Add',
          index: nodes.length,
          inputType: 'reservedNode',
        });
      }
    } else {
      const node: InputNode = {
        item: 'Add',
        index: 0,
        inputType: 'reservedNode',
      };

      newTreeData.push(node);
      onNodeClick(node, newTreeData);
    }

    setTreeData(newTreeData);
  };

  // Get node name
  const getNodeName = (node: InputNode) => {
    return node.item;
  };

  // Handle node click (add new node)
  const onNodeClick = (node: InputNode, newTreeData: InputNode[] | undefined = undefined) => {
    // Close the current editing or adding node if any
    if (isAddingNode || isEdit) {
      cancelAddNode(editingNode || addNode);
    }

    // Adding new node
    setIsAddingNode(true);
    setAddNode(node);
    node.isAddingNode = true;
    setNewNodeName('');
    setNewMappedValue('');
    setEditingNode(null);
    setIsSubmitDisabled(true);

    const newDropdownOptions: any[] = [];

    if (data.rowData.transform === 'ArithmeticTransform') {
      const dataLength = (newTreeData || treeData).length;
      if (dataLength % 2 !== 0) {
        data.fields.forEach((field: string) =>
          newDropdownOptions.push({ label: field, value: field })
        );
        newDropdownOptions.push({
          label: 'Custom Text',
          value: 'Custom Text',
          isReserved: true,
        });
      } else {
        operators.forEach(field =>
          newDropdownOptions.push({ label: field, value: field })
        );
      }
    } else {
      data.fields.forEach((field: string) =>
        newDropdownOptions.push({ label: field, value: field })
      );
      newDropdownOptions.push({
        label: 'Custom Text',
        value: 'Custom Text',
        isReserved: true,
      });
    }

    setDropdownOptions(newDropdownOptions);
  };

  // Handle dropdown value change
  const onDropdownValueChange = (event: any) => {
    setErrorMessage('');

    const willLoadCustomText = event.isReserved || operators.includes(event.value);
    const willBeTextValid = !event.isReserved && (operators.includes(event.value) || !event.isReserved);

    if (event.isReserved) {
      setLoadCustomText(true);
      setIsTextValid(false);
    } else if (operators.includes(event.value)) {
      setLoadCustomText(true);
      setIsTextValid(true);
    } else {
      setLoadCustomText(false);
      setIsTextValid(true);
    }

    setIsSubmitDisabled(!event.value || (willLoadCustomText && !willBeTextValid));
  };

  // Handle input text change
  const onInputTextChange = (event: any) => {
    setErrorMessage('');

    if (
      data.rowData.transform === 'ArithmeticTransform' ||
      data.rowData.transform === 'JoinTransform'
    ) {
      setNewNodeName(event);
    }

    if (data.rowData.transform === 'MappingTransform') {
      const isValid = event.length > 0 && newMappedValue.length > 0;
      setIsTextValid(isValid);
      setIsSubmitDisabled(!event || !newMappedValue);
    } else {
      const isValid = event.length > 0;
      setIsTextValid(isValid);
      setIsSubmitDisabled(
        isAddingNode && (!event || (loadCustomText && !isValid))
      );
    }
  };

  // Handle mapped value change
  const onMappedValueChange = (event: string) => {
    setErrorMessage('');
    setNewMappedValue(event);
    const isValid = newNodeName.length > 0 && event.length > 0;
    setIsTextValid(isValid);
    setIsSubmitDisabled(!newNodeName || !event);
  };

  // Confirm adding a node
  const confirmAddNode = (node: InputNode) => {
    let newNodeVal = newNodeName;
    if (data.rowData.transform !== 'MappingTransform') {
      newNodeVal = newNodeName?.value || newNodeName;
      setNewNodeName(newNodeVal);
    }

    if (!newNodeVal?.length) {
      setErrorMessage('Please provide a valid field');
      return;
    }

    let inputType = loadCustomText ? 'customText' : 'dropDown';

    if (data.rowData.transform === 'ArithmeticTransform') {
      const index = isEdit ? node.index + 1 : treeData.length;
      const regex = /^\d+$/;

      if (
        index % 2 !== 0 &&
        !(regex.test(newNodeVal) || data.fields.includes(newNodeVal))
      ) {
        setErrorMessage('Please provide a valid number');
        return;
      }

      inputType =
        data.fields.includes(newNodeVal) || operators.includes(newNodeVal)
          ? 'dropDown'
          : inputType;
    }

    // Trim the node name only for MappingTransform
    const trimmedNodeName =
      data.rowData.transform === 'MappingTransform'
        ? newNodeVal.trim()
        : newNodeVal;

    if (isEdit && editingNode) {
      // Update existing node
      const updatedTreeData = [...treeData];
      const nodeIndex = updatedTreeData.findIndex(
        n => n.index === editingNode.index
      );

      if (nodeIndex !== -1) {
        updatedTreeData[nodeIndex].item = newNodeVal;
        updatedTreeData[nodeIndex].inputType = inputType;

        if (data.rowData.transform === 'MappingTransform') {
          updatedTreeData[nodeIndex].mappedValue = newMappedValue;

          if (!newMappedValue.length) {
            setErrorMessage('Please provide a valid value');
            return;
          }
        }

        updatedTreeData[nodeIndex].isAddingNode = false;
        updatedTreeData[nodeIndex].disable = false;

        setTreeData(updatedTreeData);
      }

      setIsEdit(false);
      setEditingNode(null);
    } else {
      // Add new node
      const newNode: InputNode = {
        item: trimmedNodeName,
        index: treeData.length - 1,
        inputType,
      };

      if (data.rowData.transform === 'MappingTransform') {
        // Trim the mapped value
        const trimmedValue = newMappedValue.trim();
        newNode.mappedValue = trimmedValue;

        if (!trimmedValue.length) {
          setErrorMessage('Please provide a valid value');
          return;
        }

        if (data.rowData.dataType === 'Boolean') {
          const lowerCaseValue = trimmedValue.toLowerCase();
          if (lowerCaseValue !== 'true' && lowerCaseValue !== 'false') {
            setErrorMessage(
              'Transformed values must be either "true" or "false"'
            );
            return;
          }
        }
      }

      const updatedNodes = treeData.filter(
        node => node.inputType !== 'reservedNode'
      );
      const addNodeItem: InputNode = {
        item: 'Add',
        index: updatedNodes.length + 1,
        inputType: 'reservedNode',
      };

      setTreeData([...updatedNodes, newNode, addNodeItem]);
    }

    // Scroll to the last node
    setTimeout(() => {
      if (treeContainerRef.current) {
        const lastNode = treeContainerRef.current.lastElementChild;
        if (lastNode) {
          lastNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }, 100);

    setIsAddingNode(false);
    setLoadCustomText(false);
    setNewNodeName('');
    setNewMappedValue('');
    setIsSubmitDisabled(false);
  };

  // Cancel adding a node
  const cancelAddNode = (node: InputNode | null) => {
    if (!node) return;

    // Reset the state of the node being canceled
    const updatedTreeData = [...treeData];
    const nodeIndex = updatedTreeData.findIndex(n => n.index === node.index);

    if (nodeIndex !== -1) {
      updatedTreeData[nodeIndex].isAddingNode = false;
      updatedTreeData[nodeIndex].disable = false;
      setTreeData(updatedTreeData);
    }

    setIsAddingNode(false);
    setIsEdit(false);
    setEditingNode(null);
    setAddNode(null);
    setLoadCustomText(false);
    setErrorMessage('');
    setNewNodeName('');
    setNewMappedValue('');
    setIsSubmitDisabled(false);
  };

  // Submit data
  const handleSubmit = () => {
    if (data.rowData.transform === 'MappingTransform') {
      const mappingObject: Record<string, string> = {};

      // Filter out Add nodes and create mapping
      treeData
        .filter(node => node.item !== 'Add')
        .forEach(node => {
          // Trim both key and value
          const key =
            typeof node.item === 'string' ? node.item.trim() : node.item;
          const value =
            typeof node.mappedValue === 'string'
              ? node.mappedValue.trim()
              : node.mappedValue;
          mappingObject[key] = value || '';
        });

      // If mappingObject is empty, use empty string instead of "{}"
      const transformExpr =
        Object.keys(mappingObject).length === 0
          ? ''
          : JSON.stringify(mappingObject);
      data.handlers.addTransform(transformExpr);
    } else {
      const cleanData = treeData
        .filter(node => node.inputType !== 'reservedNode')
        .map(node => ({
          item: node.item,
          index: node.index,
          inputType: node.inputType || 'customText',
        }));

      data.handlers.addTransform(cleanData);
    }

    setErrorMessage('');
    onClose();
  };

  // Validate before submit
  const handleOk = () => {
    if (data.rowData.transform !== 'ArithmeticTransform') {
      handleSubmit();
      return;
    }

    const dataLength = treeData.length - 1;
    const lastNode = treeData[dataLength - 1]?.item;

    if (dataLength % 2 === 0 && operators.includes(lastNode)) {
      setErrorMessage(
        "Ensure the expression ends with a number or a field of dataType 'Number'"
      );
      return;
    }

    const errMessage = 'Ensure valid expression';
    const regex = /^\d+$/;

    for (let i = 0; i < dataLength; i++) {
      const nodeName = treeData[i]?.item;
      if (i % 2 === 0) {
        // Validate numbers and fields
        if (!data.fields.includes(nodeName) && !regex.test(nodeName)) {
          setErrorMessage(errMessage);
          return;
        }
      } else {
        // Validate operators
        if (!operators.includes(nodeName)) {
          setErrorMessage(errMessage);
          return;
        }
      }
    }

    handleSubmit();
  };

  // Remove a field
  const removeField = (node: InputNode) => {
    setErrorMessage('');
    setTreeData(treeData.filter(dataField => dataField.index !== node.index));
  };

  // Edit a field
  const editField = (node: InputNode) => {
    setErrorMessage('');

    // Close the current editing or adding node if any
    if (isAddingNode || isEdit) {
      cancelAddNode(editingNode || addNode);
    }

    setIsEdit(true);
    setEditingNode(node);

    // Update tree data to mark node as disabled
    const updatedTreeData = [...treeData];
    const nodeIndex = updatedTreeData.findIndex(n => n.index === node.index);

    if (nodeIndex !== -1) {
      updatedTreeData[nodeIndex].disable = true;
      updatedTreeData[nodeIndex].isAddingNode = true;
      setTreeData(updatedTreeData);
    }

    // Make the node appear as if it's being added to reuse the same UI
    setIsAddingNode(true);

    // Set up dropdown options
    const newDropdownOptions: any[] = [];

    if (data.rowData.transform === 'ArithmeticTransform') {
      if (node.index % 2 === 0) {
        data.fields.forEach((field: string) =>
          newDropdownOptions.push({ label: field, value: field })
        );
        newDropdownOptions.push({
          label: 'Custom Text',
          value: 'Custom Text',
          isReserved: true,
        });
      } else {
        operators.forEach(field =>
          newDropdownOptions.push({ label: field, value: field })
        );
      }
    } else {
      data.fields.forEach((field: string) =>
        newDropdownOptions.push({ label: field, value: field })
      );
      newDropdownOptions.push({
        label: 'Custom Text',
        value: 'Custom Text',
        isReserved: true,
      });
    }

    setDropdownOptions(newDropdownOptions);

    // Set newNodeName based on node type
    if (node.inputType === 'customText') {
      setNewNodeName({ value: node.item });
      setLoadCustomText(true);
    } else {
      const matchingOption = newDropdownOptions.find(
        option => option.value === node.item
      );
      setNewNodeName(matchingOption || node.item);
      setLoadCustomText(false);
    }

    // Set up mapped value for MappingTransform
    if (data.rowData.transform === 'MappingTransform') {
      setNewNodeName(newNodeName?.value || newNodeName || node.item);
      setNewMappedValue(node.mappedValue || '');
      setIsSubmitDisabled(
        !(newNodeName?.value || newNodeName || node.item) || !node.mappedValue
      );
    } else {
      setIsSubmitDisabled(false);
    }

    // Ensure text is valid for custom text
    setIsTextValid(true);
  };

  // Move node (for drag and drop)
  const moveNode = (dragIndex: number, hoverIndex: number) => {
    if (isEdit) {
      setErrorMessage(
        'Please complete editing the selected field before using the drag-and-drop feature'
      );
      return;
    }

    const dragNode = treeData[dragIndex];

    // Don't allow moving the "Add" node
    if (dragNode.inputType === 'reservedNode') return;

    // Create new array with reordered nodes
    const newTreeData = [...treeData];
    newTreeData.splice(dragIndex, 1);
    newTreeData.splice(hoverIndex, 0, dragNode);

    // Update indices
    newTreeData.forEach((node, index) => {
      node.index = index;
    });

    setTreeData(newTreeData);
  };

  // Dismiss error message
  const dismissErrorMessage = () => {
    setErrorMessage('');
  };

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center px-4 py-3">
        <h2 className="text-xl font-medium text-gray-900">{title}</h2>
      </div>

      {/* Body - will take all available space between header and footer */}
      <div
        className="flex-1 rounded-md shadow-sm border border-[#e6e6e6]"
        ref={treeContainerRef}
      >
        <div className="h-full p-6">
          {errorMessage && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4 flex items-center justify-between">
              <div className="flex items-center">
                <Info />
                <span>{errorMessage}</span>
              </div>
              <Button onClick={dismissErrorMessage} size="icon" color="error">
                <X />
              </Button>
            </div>
          )}
          <DndProvider backend={HTML5Backend}>
            <div className="space-y-2" ref={treeContainerRef}>
              {treeData.map((node, idx: number) => (
                <div key={node.index}>
                  {/* Node display */}
                  {!node.isAddingNode && (
                    <DraggableNode
                      node={node}
                      index={node.index}
                      moveNode={moveNode}
                      onEdit={editField}
                      onRemove={removeField}
                      onNodeClickEvt={onNodeClick}
                      getNodeName={getNodeName}
                      isEdit={isEdit}
                      editingNode={editingNode}
                      data={data}
                    />
                  )}

                  {/* Node editing form */}
                  {node.isAddingNode && (
                    <div
                      className={`flex items-center space-x-2 mb-4 ${
                        data.rowData.transform === 'MappingTransform'
                          ? ''
                          : 'w-[80%]'
                      }`}
                    >
                      {data.rowData.transform === 'MappingTransform' ? (
                        <div className="flex items-center space-x-2 w-full transform-controls">
                          <TextField
                            label=""
                            id={`mappingTransformFromInputNode_${idx}`}
                            value={newNodeName}
                            placeholder="Enter Value to Map"
                            onChange={e => {
                              setNewNodeName(e.target.value);
                              onInputTextChange(e.target.value);
                            }}
                            autoFocus
                          ></TextField>
                          <div>
                            <Button
                              size="icon"
                              iconVariant="outlined"
                              aria-label=""
                            >
                              <ArrowRight className="w-5 h-5" />
                            </Button>
                          </div>
                          <TextField
                            label=""
                            id={`mappingTransformToInputNode_${idx}`}
                            placeholder="Enter Value to Transform"
                            value={newMappedValue}
                            onChange={e => onMappedValueChange(e.target.value)}
                            autoFocus
                          ></TextField>
                        </div>
                      ) : (
                        <div className="w-full transform-controls">
                          {!loadCustomText ? (
                            <Select
                              label=""
                              id={`transformSelectNode_${idx}`}
                              value={newNodeName?.value || ''}
                              placeholder="Select an option"
                              options={dropdownOptions.map((option, index) => ({
                                label: option.label,
                                value: option.value,
                              }))}
                              onChange={e => {
                                const selectedOption = dropdownOptions.find(
                                  opt => opt.value === e
                                );
                                setNewNodeName(selectedOption || e);
                                onDropdownValueChange(
                                  selectedOption || { value: e }
                                );
                              }}
                            />
                          ) : (
                            <div>
                              <TextField
                                label=""
                                id={`transformInputNode_${idx}`}
                                value={newNodeName?.value || newNodeName || ''}
                                onChange={e => {
                                  setNewNodeName(e.target.value);
                                  onInputTextChange(e.target.value);
                                }}
                                autoFocus
                              ></TextField>
                            </div>
                          )}
                        </div>
                      )}
                      <Button
                        variant="filled"
                        onClick={() => confirmAddNode(node)}
                        disabled={
                          data.rowData.transform === 'MappingTransform'
                            ? !newNodeName.trim() ||
                              !newMappedValue.trim() ||
                              newMappedValue.trim() === newNodeName.trim()
                            : data.rowData.transform === 'JoinTransform'
                            ? !newNodeName || (loadCustomText && !isTextValid)
                            : loadCustomText && !isTextValid
                        }
                      >
                        <Check className="h-5 w-5" />
                      </Button>
                      <Button
                        onClick={() => cancelAddNode(node)}
                        variant="filled"
                      >
                        <X className="h-5 w-5" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </DndProvider>
        </div>
      </div>

      {/* Footer - will stay at the bottom */}
      <div className="mt-auto flex justify-end px-6 py-4 gap-3 bg-gray-50">
        <Button variant="outlined" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="filled"
          onClick={handleOk}
          disabled={isAddingNode || isSubmitDisabled}
        >
          Submit
        </Button>
      </div>
    </div>
  );
};

export default TreeViewModal;
