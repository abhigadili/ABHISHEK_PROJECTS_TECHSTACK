import React, { useState } from 'react';
import { Card, Button, TextField, Checkbox, Chip, Select, Drawer } from '@lm-org/rds';
import { 
  X,
  RotateCcw,
  Plus,
  MapPin
} from 'lucide-react';

// interface Location {
//   id: string;
//   name: string;
//   type: 'store' | 'warehouse' | 'office' | 'mall';
//   address: string;
//   city: string;
//   state: string;
//   zipCode: string;
//   country: string;
//   phone: string;
//   isActive: boolean;
//   lastUpdated: string;
//   isSelected: boolean;
// }

interface NamedLocationList {
  id: string;
  name: string;
  description: string;
  locationCount: number;
  lastUpdated: string;
  isSelected: boolean;
}

const LocationSelection: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNamedLists, setSelectedNamedLists] = useState<string[]>([]);
  const [showNamedListsDrawer, setShowNamedListsDrawer] = useState(false);
  const [showCreateListModal, setShowCreateListModal] = useState(false);
  const [editingList, setEditingList] = useState<NamedLocationList | null>(null);
  const [newListName, setNewListName] = useState('');
  const [newListDescription, setNewListDescription] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [showAllLists, setShowAllLists] = useState(false);

  // Sample location data
  // const locations: Location[] = [];
  // Sample data commented out to avoid build errors
  /*
  const locations: Location[] = [
    {
      id: '1',
      name: 'Downtown Flagship Store',
      type: 'store',
      address: '123 Main Street',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'USA',
      phone: '+1 (555) 123-4567',
      isActive: true,
      lastUpdated: '2024-03-24',
      isSelected: false
    },
    {
      id: '2',
      name: 'Central Warehouse',
      type: 'warehouse',
      address: '456 Industrial Blvd',
      city: 'Chicago',
      state: 'IL',
      zipCode: '60601',
      country: 'USA',
      phone: '+1 (555) 234-5678',
      isActive: true,
      lastUpdated: '2024-03-23',
      isSelected: false
    },
    {
      id: '3',
      name: 'West Coast Office',
      type: 'office',
      address: '789 Business Park',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90210',
      country: 'USA',
      phone: '+1 (555) 345-6789',
      isActive: true,
      lastUpdated: '2024-03-22',
      isSelected: false
    },
    {
      id: '4',
      name: 'Shopping Mall Kiosk',
      type: 'mall',
      address: '321 Mall Drive',
      city: 'Miami',
      state: 'FL',
      zipCode: '33101',
      country: 'USA',
      phone: '+1 (555) 456-7890',
      isActive: false,
      lastUpdated: '2024-03-21',
      isSelected: false
    },
    {
      id: '5',
      name: 'Airport Terminal Store',
      type: 'store',
      address: '654 Airport Blvd',
      city: 'Dallas',
      state: 'TX',
      zipCode: '75261',
      country: 'USA',
      phone: '+1 (555) 567-8901',
      isActive: true,
      lastUpdated: '2024-03-20',
      isSelected: false
    }
  ];
  */

  const namedLocationLists: NamedLocationList[] = [
    {
      id: '1',
      name: 'Premium Locations',
      description: 'High-traffic locations in major cities',
      locationCount: 25,
      lastUpdated: 'Mar 15, 2024',
      isSelected: false
    },
    {
      id: '2',
      name: 'Regional Warehouses',
      description: 'Distribution centers across regions',
      locationCount: 12,
      lastUpdated: 'Mar 10, 2024',
      isSelected: false
    },
    {
      id: '3',
      name: 'Retail Stores',
      description: 'All retail store locations',
      locationCount: 89,
      lastUpdated: 'Mar 17, 2024',
      isSelected: false
    },
    {
      id: '4',
      name: 'Corporate Offices',
      description: 'Headquarters and regional offices',
      locationCount: 8,
      lastUpdated: 'Mar 24, 2024',
      isSelected: false
    },
    {
      id: '5',
      name: 'Mall Locations',
      description: 'Kiosks and stores in shopping malls',
      locationCount: 45,
      lastUpdated: 'Mar 20, 2024',
      isSelected: false
    },
    {
      id: '6',
      name: 'Airport Terminals',
      description: 'Stores and kiosks in airport terminals',
      locationCount: 34,
      lastUpdated: 'Mar 18, 2024',
      isSelected: false
    },
    {
      id: '7',
      name: 'University Campuses',
      description: 'Bookstores and retail locations on campuses',
      locationCount: 67,
      lastUpdated: 'Mar 12, 2024',
      isSelected: false
    },
    {
      id: '8',
      name: 'Hospital Locations',
      description: 'Gift shops and convenience stores in hospitals',
      locationCount: 23,
      lastUpdated: 'Mar 22, 2024',
      isSelected: false
    },
    {
      id: '9',
      name: 'Train Stations',
      description: 'Retail locations in train and metro stations',
      locationCount: 41,
      lastUpdated: 'Mar 19, 2024',
      isSelected: false
    },
    {
      id: '10',
      name: 'Gas Station Stores',
      description: 'Convenience stores at gas stations',
      locationCount: 156,
      lastUpdated: 'Mar 16, 2024',
      isSelected: false
    },
    {
      id: '11',
      name: 'Hotel Lobbies',
      description: 'Gift shops and retail in hotel lobbies',
      locationCount: 78,
      lastUpdated: 'Mar 21, 2024',
      isSelected: false
    },
    {
      id: '12',
      name: 'Beach Resorts',
      description: 'Retail locations at beach and resort areas',
      locationCount: 29,
      lastUpdated: 'Mar 14, 2024',
      isSelected: false
    },
    {
      id: '13',
      name: 'Theme Parks',
      description: 'Stores and kiosks in theme parks',
      locationCount: 15,
      lastUpdated: 'Mar 23, 2024',
      isSelected: false
    },
    {
      id: '14',
      name: 'Convention Centers',
      description: 'Retail locations in convention centers',
      locationCount: 19,
      lastUpdated: 'Mar 11, 2024',
      isSelected: false
    },
    {
      id: '15',
      name: 'Stadium Venues',
      description: 'Concession stands and retail in stadiums',
      locationCount: 32,
      lastUpdated: 'Mar 25, 2024',
      isSelected: false
    },
    {
      id: '16',
      name: 'Cruise Ship Terminals',
      description: 'Duty-free and retail at cruise terminals',
      locationCount: 8,
      lastUpdated: 'Mar 13, 2024',
      isSelected: false
    },
    {
      id: '17',
      name: 'Military Bases',
      description: 'Exchange stores on military installations',
      locationCount: 45,
      lastUpdated: 'Mar 26, 2024',
      isSelected: false
    },
    {
      id: '18',
      name: 'Business Districts',
      description: 'Office building retail and food courts',
      locationCount: 67,
      lastUpdated: 'Mar 27, 2024',
      isSelected: false
    },
    {
      id: '19',
      name: 'Tourist Attractions',
      description: 'Gift shops at museums and attractions',
      locationCount: 38,
      lastUpdated: 'Mar 28, 2024',
      isSelected: false
    },
    {
      id: '20',
      name: 'Rest Stops',
      description: 'Convenience stores at highway rest stops',
      locationCount: 124,
      lastUpdated: 'Mar 29, 2024',
      isSelected: false
    },
    {
      id: '21',
      name: 'Casino Locations',
      description: 'Retail and gift shops in casinos',
      locationCount: 22,
      lastUpdated: 'Mar 30, 2024',
      isSelected: false
    },
    {
      id: '22',
      name: 'Spa & Wellness Centers',
      description: 'Retail locations in spa facilities',
      locationCount: 17,
      lastUpdated: 'Mar 31, 2024',
      isSelected: false
    },
    {
      id: '23',
      name: 'Golf Courses',
      description: 'Pro shops and retail at golf courses',
      locationCount: 43,
      lastUpdated: 'Apr 1, 2024',
      isSelected: false
    },
    {
      id: '24',
      name: 'Marinas',
      description: 'Marine supply and retail at marinas',
      locationCount: 26,
      lastUpdated: 'Apr 2, 2024',
      isSelected: false
    },
    {
      id: '25',
      name: 'Ski Resorts',
      description: 'Retail and rental shops at ski resorts',
      locationCount: 31,
      lastUpdated: 'Apr 3, 2024',
      isSelected: false
    },
    {
      id: '26',
      name: 'Fitness Centers',
      description: 'Retail locations in gyms and fitness centers',
      locationCount: 89,
      lastUpdated: 'Apr 4, 2024',
      isSelected: false
    },
    {
      id: '27',
      name: 'Pet Stores',
      description: 'Specialty pet retail locations',
      locationCount: 156,
      lastUpdated: 'Apr 5, 2024',
      isSelected: false
    },
    {
      id: '28',
      name: 'Auto Dealerships',
      description: 'Parts and accessories at car dealerships',
      locationCount: 78,
      lastUpdated: 'Apr 6, 2024',
      isSelected: false
    },
    {
      id: '29',
      name: 'Home Improvement Stores',
      description: 'Retail locations in home improvement centers',
      locationCount: 234,
      lastUpdated: 'Apr 7, 2024',
      isSelected: false
    },
    {
      id: '30',
      name: 'Pharmacy Locations',
      description: 'Retail sections in pharmacies and drugstores',
      locationCount: 445,
      lastUpdated: 'Apr 8, 2024',
      isSelected: false
    }
  ];

  // Filter named location lists
  const filteredNamedLists = namedLocationLists.filter(list => {
    const matchesSearch = list.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         list.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = filterType === 'all' || 
      (filterType === 'store' && list.name.toLowerCase().includes('store')) ||
      (filterType === 'warehouse' && list.name.toLowerCase().includes('warehouse')) ||
      (filterType === 'office' && list.name.toLowerCase().includes('office')) ||
      (filterType === 'mall' && list.name.toLowerCase().includes('mall'));
    
    return matchesSearch && matchesType;
  });

  // Limit displayed lists based on showAllLists state
  const displayedLists = showAllLists ? filteredNamedLists : filteredNamedLists.slice(0, 12);

  const clearAllFilters = () => {
    setSearchQuery('');
    setFilterType('all');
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
      const newList: NamedLocationList = {
        id: `list-${Date.now()}`,
        name: newListName.trim(),
        description: newListDescription.trim(),
        locationCount: 0,
        lastUpdated: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        isSelected: false
      };
      // In a real app, this would update the backend
      console.log('Creating new location list:', newList);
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

  /*
  const getLocationTypeIcon = (type: string) => {
    switch (type) {
      case 'store':
        return <Store className="w-4 h-4" />;
      case 'warehouse':
        return <Building className="w-4 h-4" />;
      case 'office':
        return <Building className="w-4 h-4" />;
      case 'mall':
        return <ShoppingBag className="w-4 h-4" />;
      default:
        return <MapPin className="w-4 h-4" />;
    }
  };
  */

  /*
  const getLocationTypeColor = (type: string) => {
    switch (type) {
      case 'store':
        return 'bg-green-100 text-green-800';
      case 'warehouse':
        return 'bg-blue-100 text-blue-800';
      case 'office':
        return 'bg-purple-100 text-purple-800';
      case 'mall':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  */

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
              <h3 className="text-lg font-semibold text-gray-900">Manage Named Location Lists</h3>
              <p className="text-sm text-gray-500">Create and manage location lists</p>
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
                <div>LOCATIONS</div>
                <div>DESCRIPTION</div>
              </div>
              
              {/* Data Rows */}
              {namedLocationLists.map((list) => (
                <div key={list.id} className="grid grid-cols-3 gap-4 py-3 px-2 border-b border-gray-100 hover:bg-gray-50">
                  <div className="text-sm font-medium text-gray-900 truncate">
                    {list.name}
                  </div>
                  <div className="flex items-center">
                    <Chip
                      label={`${list.locationCount} locations`}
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
                <MapPin className="w-5 h-5 text-[--md-sys-color-on-primary]" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-[--md-sys-color-on-surface]">Location Selection</h2>
                <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                  Select named location lists for your promotion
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
              placeholder="Search location lists by name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
            />
          </div>
          
          <div className="flex-shrink-0">
            <Select
              id="type-filter"
              label=""
              value={filterType}
              onChange={(value) => setFilterType(Array.isArray(value) ? value[0] : value)}
              options={[
                { value: 'all', label: 'All Types' },
                { value: 'store', label: 'Stores' },
                { value: 'warehouse', label: 'Warehouses' },
                { value: 'office', label: 'Offices' },
                { value: 'mall', label: 'Malls' }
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
            <h3 className="text-lg font-semibold text-gray-900">Available Named Location Lists</h3>
            <div className="flex items-center gap-2">
              <Checkbox
                id="select-all-lists"
                label="Select All"
                checked={selectedNamedLists.length === displayedLists.length && displayedLists.length > 0}
                onChange={handleSelectAllNamedLists}
              />
            </div>
          </div>
          
          <div className="flex flex-wrap gap-3 mb-4">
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
                    label={`${list.locationCount}`}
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
              <span className="font-medium">{filteredNamedLists.length}</span> location lists available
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
                    {editingList ? 'Edit Location List' : 'Create New Location List'}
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
                      placeholder="Enter location list name"
                      className="w-full"
                    />
                  </div>
                  
                  <div>
                    <TextField
                      id="list-description"
                      label="Description"
                      value={newListDescription}
                      onChange={(e) => setNewListDescription(e.target.value)}
                      placeholder="Enter location list description"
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

export default LocationSelection;
