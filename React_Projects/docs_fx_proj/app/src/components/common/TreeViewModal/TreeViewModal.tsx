
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';

import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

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
  getNodeName, 
  isEdit, 
  editingNode,
  data 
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
    <div 
      ref={ref} 
      className={`flex items-center mb-2.5 ${isDragging ? 'opacity-50' : 'opacity-100'} ${
        node.inputType !== 'reservedNode' && !node.disable ? 'border border-gray-300 rounded-md' : ''
      }`}
      style={{ opacity: isDragging ? 0.5 : 1 }}
    >
      {node.inputType !== 'reservedNode' && !node.disable && (
        <div className="flex items-center w-full">
          <svg className="h-5 w-5 mx-2 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
          </svg>
          
          {data.rowData.transform === 'MappingTransform' ? (
            <div className="flex items-center gap-4 flex-1 p-1 ml-1">
              <div 
                className="flex-1 truncate max-w-[100px]" 
                title={getNodeName(node).length > 15 ? getNodeName(node) : ''}
              >
                {getNodeName(node)}
              </div>
              <div className="text-blue-700 font-bold">-&gt;</div>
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
              <span className={node.item !== node.item.trim() ? 'bg-gray-100 rounded px-1' : ''}>
                {getNodeName(node)}
              </span>
            </div>
          )}
          
          <div className="flex">
            <button 
              className="p-1 hover:bg-gray-100 rounded-full"
              onClick={() => onEdit(node)}
            >
              <Pencil className="h-4 w-4 text-gray-600" />
            </button>
            <button 
              className="p-1 hover:bg-gray-100 rounded-full"
              onClick={() => onRemove(node)}
            >
              <Trash2 className="h-4 w-4 text-gray-600" />
            </button>
          </div>
        </div>
      )}
      
      {node.item === 'Add' && node.inputType === 'reservedNode' && !isEdit && (
        <button 
          onClick={() => onEdit(node)}
          className="flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
        >
          <Plus className="h-5 w-5 mr-1" />
          Add
        </button>
      )}
    </div>
  );
};

const TreeViewModal: React.FC<TreeViewModalProps> = ({ 
  data, 
  properties, 
  onClose, 
  onSubmit 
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
    let existingTreeData = data.rowData.transformExpr;
    
    if (existingTreeData?.length) {
      if (data.rowData.transform === 'MappingTransform') {
        try {
          const mappings = parseString(existingTreeData);
          setIsAddingNode(false);
          
          mappings.forEach(({key, value}: any, index: any) => {
            const newNode: InputNode = {
              item: key,
              index,
              inputType: 'customText'
            };
            newNode.mappedValue = value;
            newTreeData.push(newNode);
          });
          
          newTreeData.push({
            item: 'Add',
            index: newTreeData.length,
            inputType: 'reservedNode'
          });
        } catch (e) {
          console.error('Error parsing mapping transform:', e);
          const node: InputNode = {
            item: 'Add',
            index: 0,
            inputType: 'reservedNode'
          };
          newTreeData.push(node);
          onNodeClick(node);
        }
      } else {
        const nodes = parseString(existingTreeData);
        setIsAddingNode(false);
        
        nodes.forEach((node: any, index: any) => {
          let inputType;
          if (data.fields.includes(node) || (data.rowData.transform === 'ArithmeticTransform' && operators.includes(node))) {
            inputType = 'dropDown';
          } else {
            inputType = 'customText';
          }
          
          newTreeData.push({
            item: node,
            index,
            inputType
          });
        });
        
        newTreeData.push({
          item: 'Add',
          index: nodes.length,
          inputType: 'reservedNode'
        });
      }
    } else {
      const node: InputNode = {
        item: 'Add',
        index: 0,
        inputType: 'reservedNode'
      };
      
      newTreeData.push(node);
      onNodeClick(node);
    }
    
    setTreeData(newTreeData);
  };
  
  // Get node name
  const getNodeName = (node: InputNode) => {
    return node.item;
  };
  
  // Handle node click (add new node)
  const onNodeClick = (node: InputNode) => {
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
    
    const newDropdownOptions: any[] = [];
    
    if (data.rowData.transform === 'ArithmeticTransform') {
      const dataLength = treeData.length;
      if (dataLength % 2 !== 0) {
        data.fields.forEach((field: string) => 
          newDropdownOptions.push({ label: field, value: field })
        );
        newDropdownOptions.push({ label: 'Custom Text', value: 'Custom Text', isReserved: true });
      } else {
        operators.forEach((field) => 
          newDropdownOptions.push({ label: field, value: field })
        );
      }
    } else {
      data.fields.forEach((field: string) => 
        newDropdownOptions.push({ label: field, value: field })
      );
      newDropdownOptions.push({ label: 'Custom Text', value: 'Custom Text', isReserved: true });
    }
    
    setDropdownOptions(newDropdownOptions);
  };
  
  // Handle dropdown value change
  const onDropdownValueChange = (event: any) => {
    setErrorMessage('');
    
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
  };
  
  // Handle input text change
  const onInputTextChange = (event: any) => {
    setErrorMessage('');
    
    if (data.rowData.transform === 'ArithmeticTransform' || data.rowData.transform === 'JoinTransform') {
      setNewNodeName(event);
    }
    
    if (data.rowData.transform === 'MappingTransform') {
      setIsTextValid(event.length > 0 && newMappedValue.length > 0);
    } else {
      setIsTextValid(event.length > 0);
    }
  };
  
  // Handle mapped value change
  const onMappedValueChange = (event: string) => {
    setErrorMessage('');
    setNewMappedValue(event);
    setIsTextValid(newNodeName.length > 0 && event.length > 0);
  };
  
  // Confirm adding a node
  const confirmAddNode = (node: InputNode) => {
    if (data.rowData.transform !== 'MappingTransform') {
      setNewNodeName(newNodeName?.value || newNodeName);
    }
    
    if (!newNodeName?.length) {
      setErrorMessage('Please provide a valid field');
      return;
    }
    
    let inputType = loadCustomText ? 'customText' : 'dropDown';
    
    if (data.rowData.transform === 'ArithmeticTransform') {
      const index = isEdit ? node.index + 1 : treeData.length;
      const regex = /^\d+$/;
      
      if ((index % 2 !== 0) && !(regex.test(newNodeName) || data.fields.includes(newNodeName))) {
        setErrorMessage('Please provide a valid number');
        return;
      }
      
      inputType = data.fields.includes(newNodeName) || operators.includes(newNodeName) ? 'dropDown' : inputType;
    }
    
    // Trim the node name only for MappingTransform
    const trimmedNodeName = data.rowData.transform === 'MappingTransform' ? newNodeName.trim() : newNodeName;
    
    if (isEdit && editingNode) {
      // Update existing node
      const updatedTreeData = [...treeData];
      const nodeIndex = updatedTreeData.findIndex(n => n.index === editingNode.index);
      
      if (nodeIndex !== -1) {
        updatedTreeData[nodeIndex].item = newNodeName;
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
        inputType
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
            setErrorMessage('Transformed values must be either "true" or "false"');
            return;
          }
        }
      }
      
      const updatedNodes = treeData.filter(node => node.inputType !== 'reservedNode');
      const addNodeItem: InputNode = {
        item: 'Add',
        index: updatedNodes.length + 1,
        inputType: 'reservedNode'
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
          const key = typeof node.item === 'string' ? node.item.trim() : node.item;
          const value = typeof node.mappedValue === 'string' ? node.mappedValue.trim() : node.mappedValue;
          mappingObject[key] = value || '';
        });
      
      // If mappingObject is empty, use empty string instead of "{}"
      const transformExpr = Object.keys(mappingObject).length === 0 ? '' : JSON.stringify(mappingObject);
      data.handlers.addTransform(transformExpr);
    } else {
      const cleanData = treeData
        .filter(node => node.inputType !== 'reservedNode')
        .map(node => ({
          item: node.item,
          index: node.index,
          inputType: node.inputType || 'customText'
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
      setErrorMessage('Ensure the expression ends with a number or a field of dataType \'Number\'');
      return;
    }
    
    const errMessage = 'Ensure valid expression';
    const regex = /^\d+$/;
    
    for (let i = 0; i < dataLength; i++) {
      const nodeName = treeData[i]?.item;
      if (i % 2 === 0) { // Validate numbers and fields
        if (!data.fields.includes(nodeName) && !regex.test(nodeName)) {
          setErrorMessage(errMessage);
          return;
        }
      } else { // Validate operators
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
    setIsAddingNode(false);
    
    // Update tree data to mark node as disabled
    const updatedTreeData = [...treeData];
    const nodeIndex = updatedTreeData.findIndex(n => n.index === node.index);
    
    if (nodeIndex !== -1) {
      updatedTreeData[nodeIndex].disable = true;
      updatedTreeData[nodeIndex].isAddingNode = true;
      setTreeData(updatedTreeData);
    }
    
    // Set up dropdown options
    const newDropdownOptions: any[] = [];
    
    if (data.rowData.transform === 'ArithmeticTransform') {
      if (node.index % 2 === 0) {
        data.fields.forEach((field: string) => 
          newDropdownOptions.push({ label: field, value: field })
        );
        newDropdownOptions.push({ label: 'Custom Text', value: 'Custom Text', isReserved: true });
      } else {
        operators.forEach((field) => 
          newDropdownOptions.push({ label: field, value: field })
        );
      }
    } else {
      data.fields.forEach((field: string) => 
        newDropdownOptions.push({ label: field, value: field })
      );
      newDropdownOptions.push({ label: 'Custom Text', value: 'Custom Text', isReserved: true });
    }
    
    setDropdownOptions(newDropdownOptions);
    
    // Set newNodeName based on node type
    if (node.inputType === 'customText') {
      setNewNodeName({ value: node.item });
      setLoadCustomText(true);
    } else {
      const matchingOption = newDropdownOptions.find(option => option.value === node.item);
      setNewNodeName(matchingOption || node.item);
      setLoadCustomText(false);
    }
    
    // Set up mapped value for MappingTransform
    if (data.rowData.transform === 'MappingTransform') {
      setNewNodeName(newNodeName?.value || newNodeName || node.item);
      setNewMappedValue(node.mappedValue || '');
    }
    
    // Ensure text is valid for custom text
    setIsTextValid(true);
  };
  
  // Move node (for drag and drop)
  const moveNode = (dragIndex: number, hoverIndex: number) => {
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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-[600px] h-[550px] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-medium text-gray-900">{title}</h2>
        </div>
        
        {/* Body */}
        <div className="flex-1 p-6 overflow-y-auto" ref={treeContainerRef}>
          {errorMessage && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4 flex items-center justify-between">
              <div className="flex items-center">
                <svg className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2h-1V9z" clipRule="evenodd" />
                </svg>
                <span>{errorMessage}</span>
              </div>
              <button onClick={dismissErrorMessage} className="text-red-700">
                <X className="h-5 w-5" />
              </button>
            </div>
          )}
          
          <DndProvider backend={HTML5Backend}>
            <div className="space-y-2">
              {treeData.map((node) => (
                <div key={node.index}>
                  {/* Node display */}
                  {!node.isAddingNode && (
                    <DraggableNode
                      node={node}
                      index={node.index}
                      moveNode={moveNode}
                      onEdit={editField}
                      onRemove={removeField}
                      getNodeName={getNodeName}
                      isEdit={isEdit}
                      editingNode={editingNode}
                      data={data}
                    />
                  )}
                  
                  {/* Node editing form */}
                  {node.isAddingNode && (
                    <div className="flex items-center space-x-2 mb-4">
                      {data.rowData.transform === 'MappingTransform' ? (
                        <div className="flex items-center space-x-2 w-full">
                          <input
                            type="text"
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            placeholder="Enter Value to Map"
                            value={newNodeName}
                            onChange={(e) => {
                              setNewNodeName(e.target.value);
                              onInputTextChange(e.target.value);
                            }}
                            autoFocus
                          />
                          <div className="text-blue-700 font-bold">-&gt;</div>
                          <input
                            type="text"
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            placeholder="Enter Value to Transform"
                            value={newMappedValue}
                            onChange={(e) => onMappedValueChange(e.target.value)}
                          />
                        </div>
                      ) : (
                        <div className="w-full">
                          {!loadCustomText ? (
                            <select
                              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                              value={newNodeName?.value || ''}
                              onChange={(e) => {
                                const selectedOption = dropdownOptions.find(
                                  opt => opt.value === e.target.value
                                );
                                setNewNodeName(selectedOption || e.target.value);
                                onDropdownValueChange(selectedOption || { value: e.target.value });
                              }}
                            >
                              <option value="">Select an option</option>
                              {dropdownOptions.map((option, index) => (
                                <option 
                                  key={index} 
                                  value={option.value}
                                  title={option.label.length >= 30 ? option.label : ''}
                                >
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type="text"
                              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                              value={newNodeName?.value || newNodeName || ''}
                              onChange={(e) => {
                                setNewNodeName(e.target.value);
                                onInputTextChange(e.target.value);
                              }}
                              autoFocus
                            />
                          )}
                        </div>
                      )}
                      
                      <button
                        onClick={() => confirmAddNode(node)}
                        disabled={
                          data.rowData.transform === 'MappingTransform'
                            ? (!newNodeName.trim() || !newMappedValue.trim() || newMappedValue.trim() === newNodeName.trim())
                            : (data.rowData.transform === 'JoinTransform'
                                ? (!newNodeName || (loadCustomText && !isTextValid))
                                : (loadCustomText && !isTextValid))
                        }
                        className="p-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Check className="h-5 w-5" />
                      </button>
                      
                      <button
                        onClick={() => cancelAddNode(node)}
                        className="p-2 rounded-md bg-red-600 text-white hover:bg-red-700"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </DndProvider>
        </div>
        
        {/* Footer */}
        <div className="flex justify-end px-6 py-4 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 mr-2"
          >
            Cancel
          </button>
          <button
            onClick={handleOk}
            disabled={isAddingNode}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default TreeViewModal;