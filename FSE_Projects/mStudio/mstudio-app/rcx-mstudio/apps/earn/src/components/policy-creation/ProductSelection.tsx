import React, { useState } from 'react';
import { Card, Button, TextField, Checkbox, Chip, Select, Drawer } from '@lm-org/rds';
import { 
  X,
  RotateCcw,
  Plus,
  Package
} from 'lucide-react';


interface NamedList {
  id: string;
  name: string;
  description: string;
  productCount: number;
  lastUpdated: string;
  isSelected: boolean;
}

const ProductSelection: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNamedLists, setSelectedNamedLists] = useState<string[]>([]);
  const [showNamedListsDrawer, setShowNamedListsDrawer] = useState(false);
  const [showCreateListModal, setShowCreateListModal] = useState(false);
  const [editingList, setEditingList] = useState<NamedList | null>(null);
  const [newListName, setNewListName] = useState('');
  const [newListDescription, setNewListDescription] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showAllLists, setShowAllLists] = useState(false);
  

  const namedLists: NamedList[] = [
    {
      id: '1',
      name: 'Premium Products',
      description: 'High-end products eligible for premium promotions',
      productCount: 250,
      lastUpdated: 'Mar 15, 2024',
      isSelected: false
    },
    {
      id: '2',
      name: 'Seasonal Products',
      description: 'Products for seasonal promotions and campaigns',
      productCount: 180,
      lastUpdated: 'Mar 10, 2024',
      isSelected: false
    },
    {
      id: '3',
      name: 'Electronics Products',
      description: 'All products in the electronics category',
      productCount: 159,
      lastUpdated: 'Mar 17, 2024',
      isSelected: false
    },
    {
      id: '4',
      name: 'Fashion Products',
      description: 'All products in the fashion category',
      productCount: 149,
      lastUpdated: 'Mar 24, 2024',
      isSelected: false
    },
    {
      id: '5',
      name: 'Beauty Products',
      description: 'All products in the beauty category',
      productCount: 522,
      lastUpdated: 'Mar 20, 2024',
      isSelected: false
    },
    {
      id: '6',
      name: 'Home & Garden',
      description: 'Home improvement and garden products',
      productCount: 320,
      lastUpdated: 'Mar 18, 2024',
      isSelected: false
    },
    {
      id: '7',
      name: 'Sports & Fitness',
      description: 'Sports equipment and fitness products',
      productCount: 198,
      lastUpdated: 'Mar 12, 2024',
      isSelected: false
    },
    {
      id: '8',
      name: 'Books & Media',
      description: 'Books, movies, and digital media',
      productCount: 445,
      lastUpdated: 'Mar 22, 2024',
      isSelected: false
    },
    {
      id: '9',
      name: 'Toys & Games',
      description: 'Children toys and gaming products',
      productCount: 267,
      lastUpdated: 'Mar 19, 2024',
      isSelected: false
    },
    {
      id: '10',
      name: 'Automotive',
      description: 'Car parts and automotive accessories',
      productCount: 156,
      lastUpdated: 'Mar 16, 2024',
      isSelected: false
    },
    {
      id: '11',
      name: 'Health & Wellness',
      description: 'Health supplements and wellness products',
      productCount: 289,
      lastUpdated: 'Mar 21, 2024',
      isSelected: false
    },
    {
      id: '12',
      name: 'Pet Supplies',
      description: 'Pet food, toys, and accessories',
      productCount: 178,
      lastUpdated: 'Mar 14, 2024',
      isSelected: false
    },
    {
      id: '13',
      name: 'Office Supplies',
      description: 'Business and office equipment',
      productCount: 234,
      lastUpdated: 'Mar 23, 2024',
      isSelected: false
    },
    {
      id: '14',
      name: 'Jewelry & Watches',
      description: 'Fine jewelry and timepieces',
      productCount: 89,
      lastUpdated: 'Mar 11, 2024',
      isSelected: false
    },
    {
      id: '15',
      name: 'Kitchen & Dining',
      description: 'Kitchen appliances and dining accessories',
      productCount: 312,
      lastUpdated: 'Mar 25, 2024',
      isSelected: false
    },
    {
      id: '16',
      name: 'Baby & Kids',
      description: 'Baby care and children products',
      productCount: 201,
      lastUpdated: 'Mar 13, 2024',
      isSelected: false
    },
    {
      id: '17',
      name: 'Travel & Luggage',
      description: 'Travel accessories and luggage',
      productCount: 134,
      lastUpdated: 'Mar 26, 2024',
      isSelected: false
    },
    {
      id: '18',
      name: 'Tools & Hardware',
      description: 'Professional tools and hardware',
      productCount: 276,
      lastUpdated: 'Mar 27, 2024',
      isSelected: false
    },
    {
      id: '19',
      name: 'Musical Instruments',
      description: 'Musical instruments and accessories',
      productCount: 95,
      lastUpdated: 'Mar 28, 2024',
      isSelected: false
    },
    {
      id: '20',
      name: 'Art & Crafts',
      description: 'Art supplies and craft materials',
      productCount: 167,
      lastUpdated: 'Mar 29, 2024',
      isSelected: false
    },
    {
      id: '21',
      name: 'Outdoor & Camping',
      description: 'Outdoor gear and camping equipment',
      productCount: 143,
      lastUpdated: 'Mar 30, 2024',
      isSelected: false
    },
    {
      id: '22',
      name: 'Photography',
      description: 'Cameras and photography equipment',
      productCount: 112,
      lastUpdated: 'Mar 31, 2024',
      isSelected: false
    },
    {
      id: '23',
      name: 'Gaming Accessories',
      description: 'Gaming peripherals and accessories',
      productCount: 189,
      lastUpdated: 'Apr 1, 2024',
      isSelected: false
    },
    {
      id: '24',
      name: 'Smart Home',
      description: 'Smart home devices and automation',
      productCount: 156,
      lastUpdated: 'Apr 2, 2024',
      isSelected: false
    },
    {
      id: '25',
      name: 'Luggage & Bags',
      description: 'Travel bags and luggage sets',
      productCount: 98,
      lastUpdated: 'Apr 3, 2024',
      isSelected: false
    },
    {
      id: '26',
      name: 'Watches & Clocks',
      description: 'Timepieces and clock accessories',
      productCount: 76,
      lastUpdated: 'Apr 4, 2024',
      isSelected: false
    },
    {
      id: '27',
      name: 'Shoes & Footwear',
      description: 'All types of shoes and footwear',
      productCount: 423,
      lastUpdated: 'Apr 5, 2024',
      isSelected: false
    },
    {
      id: '28',
      name: 'Bags & Wallets',
      description: 'Handbags, wallets, and accessories',
      productCount: 234,
      lastUpdated: 'Apr 6, 2024',
      isSelected: false
    },
    {
      id: '29',
      name: 'Sunglasses & Eyewear',
      description: 'Sunglasses and prescription eyewear',
      productCount: 145,
      lastUpdated: 'Apr 7, 2024',
      isSelected: false
    },
    {
      id: '30',
      name: 'Phone Accessories',
      description: 'Mobile phone cases and accessories',
      productCount: 298,
      lastUpdated: 'Apr 8, 2024',
      isSelected: false
    }
  ];

  // Filter named lists
  const filteredNamedLists = namedLists.filter(list => {
    const matchesSearch = list.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         list.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = filterCategory === 'all' || 
      (filterCategory === 'Electronics' && list.name.toLowerCase().includes('electronics')) ||
      (filterCategory === 'Fashion' && list.name.toLowerCase().includes('fashion')) ||
      (filterCategory === 'Beauty' && list.name.toLowerCase().includes('beauty'));
    
    return matchesSearch && matchesCategory;
  });

  // Limit displayed lists based on showAllLists state
  const displayedLists = showAllLists ? filteredNamedLists : filteredNamedLists.slice(0, 12);


  const clearAllFilters = () => {
    setSearchQuery('');
    setFilterCategory('all');
    setSelectedNamedLists([]);
    setShowAllLists(false);
  };

  const handleNamedListSelect = (listId: string) => {
    setSelectedNamedLists(prev => 
      prev.includes(listId) 
        ? prev.filter(id => id !== listId)
        : [...prev, listId]
    );
  };

  const handleSelectAllNamedLists = () => {
    if (selectedNamedLists.length === displayedLists.length) {
      setSelectedNamedLists([]);
    } else {
      setSelectedNamedLists(displayedLists.map(list => list.id));
    }
  };

  const handleCreateList = () => {
    if (newListName.trim()) {
      const newList: NamedList = {
        id: `list-${Date.now()}`,
        name: newListName.trim(),
        description: newListDescription.trim(),
        productCount: 0,
        lastUpdated: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        isSelected: false
      };
      // In a real app, this would update the backend
      console.log('Creating new list:', newList);
      setNewListName('');
      setNewListDescription('');
      setShowCreateListModal(false);
    }
  };


  const handleCancelEdit = () => {
    setEditingList(null);
    setNewListName('');
    setNewListDescription('');
    setShowCreateListModal(false);
  };


  const renderNamedListsDrawer = () => {
    return (
      <Drawer
        open={showNamedListsDrawer}
        onClose={() => setShowNamedListsDrawer(false)}
        className="w-96"
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Manage Named Lists</h3>
              <p className="text-sm text-gray-500">Create and manage product lists</p>
            </div>
            <Button
              variant="text"
              onClick={() => setShowNamedListsDrawer(false)}
              className="p-2"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 !pb-0">
            <div className="space-y-1">
              {/* Header Row */}
              <div className="grid grid-cols-3 gap-4 py-2 px-2 text-xs font-medium text-gray-500 uppercase tracking-wider">
                <div>LIST NAME</div>
                <div>ITEMS</div>
                <div>DESCRIPTION</div>
              </div>
              
              {/* Data Rows */}
              {namedLists.map((list) => (
                <div key={list.id} className="grid grid-cols-3 gap-4 py-3 px-2 border-b border-gray-100 hover:bg-gray-50">
                  <div className="text-sm font-medium text-gray-900 truncate">
                    {list.name}
                  </div>
                  <div className="flex items-center">
                    <Chip
                      label={`${list.productCount} items`}
                      variant="outlined"
                      className="text-xs bg-blue-50 text-blue-600 border-blue-200"
                    />
                  </div>
                  <div className="text-sm text-gray-500 truncate" title={list.description}>
                    {list.description}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 p-6">
            <Button
              variant="filled"
              className="w-full"
              onClick={() => setShowCreateListModal(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Create New List
            </Button>
          </div>
        </div>
      </Drawer>
    );
  };

  return (
    <div className="w-full space-y-6 p-6">
      {/* Search and Filters */}
      <Card className="p-0">
        <div className="mb-6 flex items-start justify-between p-6 !pb-0">
          <div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-[--md-sys-color-primary] flex items-center justify-center flex-shrink-0 mt-1">
                <Package className="w-5 h-5 text-[--md-sys-color-on-primary]" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-[--md-sys-color-on-surface]">Product Selection</h2>
                <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                  Select named product lists for your promotion
                </p>
              </div>
            </div>
          </div>
          <div className="flex-shrink-0">
            <Button
              variant="outlined"
              onClick={() => setShowNamedListsDrawer(true)}
              className="whitespace-nowrap"
            >
              Manage Named Lists
            </Button>
          </div>
        </div>
        
        <div className="flex items-end gap-4 p-6 pt-0 !pb-0">
          <div className="flex-1">
            <TextField
              id="search"
              label=""
              placeholder="Search named lists by name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
            />
          </div>
          
          <div className="flex-shrink-0">
            <Select
              id="category-filter"
              label=""
              value={filterCategory}
              onChange={(value) => setFilterCategory(Array.isArray(value) ? value[0] : value)}
              options={[
                { value: 'all', label: 'All Categories' },
                { value: 'Electronics', label: 'Electronics' },
                { value: 'Fashion', label: 'Fashion' },
                { value: 'Beauty', label: 'Beauty' }
              ]}
              className="!min-w-[150px]"
            />
          </div>
          
          
          <div className="flex-shrink-0">
            <Button
              variant="outlined"
              onClick={clearAllFilters}
              className="p-2"
              title="Clear all filters and selections"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        </div>
      
        <div className="p-6 !pb-0 !pt-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-900">Available Named Lists</h3>
            <div className="flex items-center gap-2">
              <Checkbox
                id="select-all-lists"
                label="Select All"
                checked={selectedNamedLists.length === displayedLists.length && displayedLists.length > 0}
                onChange={handleSelectAllNamedLists}
              />
            </div>
          </div>
          
          <div className="flex flex-wrap gap-3">
            {displayedLists.map((list) => (
              <div
                key={list.id}
                className={`border rounded-lg p-3 cursor-pointer transition-all duration-200 w-full max-w-[280px] min-w-[240px] flex-1 ${
                  selectedNamedLists.includes(list.id)
                    ? 'border-blue-500 bg-blue-50 shadow-md transform scale-[1.02]'
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-sm hover:transform hover:scale-[1.01]'
                }`}
                onClick={() => handleNamedListSelect(list.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start flex-1 min-w-0">
                    <div className="flex-shrink-0">
                      <Checkbox
                        id={`list-${list.id}`}
                        label={list.name}
                        checked={selectedNamedLists.includes(list.id)}
                        onChange={() => handleNamedListSelect(list.id)}
                      />
                    </div>
                  </div>
                  <Chip
                    label={`${list.productCount}`}
                    variant="outlined"
                    className="text-xs bg-blue-50 text-blue-600 border-blue-200 px-2 py-1 flex-shrink-0 ml-2 mt-2"
                  />
                </div>
                <p className="text-xs text-gray-500 mb-2 line-clamp-2 leading-tight">{list.description}</p>
                <div className="flex items-center justify-between">
                  <div className="text-xs text-gray-400">
                    {list.lastUpdated}
                  </div>
                  <div className={`w-2 h-2 rounded-full transition-colors duration-200 ${
                    selectedNamedLists.includes(list.id) ? 'bg-blue-500' : 'bg-gray-300'
                  }`} />
                </div>
              </div>
            ))}
          </div>
          
          {/* Show More Button */}
          {filteredNamedLists.length > 12 && (
            <div className="flex justify-center mt-4">
              <Button
                variant="text"
                onClick={() => setShowAllLists(!showAllLists)}
                className="px-6 !mb-4"
              >
                {showAllLists ? 'Show Less' : `Show More (${filteredNamedLists.length - 12} more)`}
              </Button>
            </div>
          )}
        </div>

        {/* Selection Summary */}
        <div className="bg-gray-50 px-6 py-3 flex items-center justify-between border-t border-gray-200">
          <div className="flex items-center gap-4 text-sm text-gray-700">
            <span>
              <span className="font-medium">{filteredNamedLists.length}</span> named lists available
              {!showAllLists && filteredNamedLists.length > 12 && (
                <span className="text-gray-500"> (showing {displayedLists.length})</span>
              )}
            </span>
            <span className="text-gray-400">•</span>
            <div className="flex items-center gap-2">
              {selectedNamedLists.length > 0 ? (
                <>
                  <span className="text-blue-600 font-medium">
                    {selectedNamedLists.length} selected
                  </span>
                  <Button
                    variant="text"
                    onClick={() => setSelectedNamedLists([])}
                    className="text-blue-600 hover:text-blue-700 text-xs px-2 py-1"
                  >
                    Clear
                  </Button>
                </>
              ) : (
                <span>No lists selected</span>
              )}
            </div>
          </div>
        </div>
      </Card>


      {/* Named Lists Drawer */}
      {renderNamedListsDrawer()}

      {/* Create/Edit List Modal */}
      {showCreateListModal && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={handleCancelEdit} />
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {editingList ? 'Edit List' : 'Create New List'}
                  </h3>
                  <Button
                    variant="text"
                    onClick={handleCancelEdit}
                    className="p-2"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <TextField
                      id="list-name"
                      label="List Name"
                      value={newListName}
                      onChange={(e) => setNewListName(e.target.value)}
                      placeholder="Enter list name"
                      className="w-full"
                    />
                  </div>
                  
                  <div>
                    <TextField
                      id="list-description"
                      label="Description"
                      value={newListDescription}
                      onChange={(e) => setNewListDescription(e.target.value)}
                      placeholder="Enter list description"
                      className="w-full"
                      multiline
                      rows={3}
                    />
                  </div>
                </div>
                
                <div className="flex gap-3 mt-6">
                  <Button
                    variant="outlined"
                    onClick={handleCancelEdit}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="filled"
                    onClick={handleCreateList}
                    className="flex-1"
                    disabled={!newListName.trim()}
                  >
                    {editingList ? 'Update List' : 'Create List'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductSelection;