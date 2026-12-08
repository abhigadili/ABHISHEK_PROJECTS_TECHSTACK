import React, { useState, useMemo } from 'react';
import type { LucideIcon } from 'lucide-react';
import { SelectionSummary } from './selectable/SelectionSummary';
import { SearchBar } from './selectable/SearchBar';
import { SelectableListHeader } from './selectable/SelectableListHeader';
import { ListPagination } from './selectable/ListPagination';
import { SelectableListItem } from './selectable/SelectableListItem';
import { ItemsDrawer } from './selectable/ItemsDrawer';

interface ListItem {
  id: string;
  name: string;
  description: string;
  lastUpdated: string;
  itemCount: number;
}

interface SelectableListProps {
  title: string;
  description: string;
  items: ListItem[];
  selectedItems: string[];
  onSelectionChange: (items: string[]) => void;
  icon: LucideIcon;
  listType: 'products' | 'locations';
}

export function SelectableList({
  title,
  description,
  items,
  selectedItems,
  onSelectionChange,
  icon: Icon,
  listType
}: SelectableListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedListId, setSelectedListId] = useState<string>('');
  const [selectedListName, setSelectedListName] = useState<string>('');
  const itemsPerPage = 5;

  const filteredItems = useMemo(() => {
    return items.filter(item =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [items, searchQuery]);

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredItems.slice(startIndex, endIndex);

  const selectedNames = useMemo(() => {
    return selectedItems.map(id => {
      const item = items.find(item => item.id === id);
      return item ? item.name : '';
    }).filter(Boolean);
  }, [selectedItems, items]);

  const toggleItem = (itemId: string) => {
    onSelectionChange(
      selectedItems.includes(itemId)
        ? selectedItems.filter(id => id !== itemId)
        : [...selectedItems, itemId]
    );
  };

  const handleManageNamedLists = () => {
    // Implementation for managing named lists
    alert('Navigate to Named Lists management');
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1); // Reset to first page when search changes
  };

  const handleViewItems = (itemId: string) => {
    const selectedItem = items.find(item => item.id === itemId);
    if (selectedItem) {
      setSelectedListId(itemId);
      setSelectedListName(selectedItem.name);
      setIsDrawerOpen(true);
    }
  };

  return (
    <div className="bg-white rounded-xl p-8 shadow-elevation-1">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-on-surface">{title}</h2>
          <p className="text-on-surface-variant">{description}</p>
        </div>
      </div>

      {/* Selection Summary */}
      <SelectionSummary 
        type={listType}
        selectedItems={selectedItems}
        totalItems={items.length}
        selectedNames={selectedNames}
      />

      {/* Search and Manage Lists Row */}
      <SearchBar 
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onManageLists={handleManageNamedLists}
      />

      {/* Column Headers */}
      <SelectableListHeader />

      {/* List */}
      <div className="space-y-2 mb-6">
        {currentItems.map((item) => (
          <SelectableListItem
            key={item.id}
            item={item}
            isSelected={selectedItems.includes(item.id)}
            onToggle={toggleItem}
            onViewItems={handleViewItems}
          />
        ))}
      </div>

      {/* Pagination */}
      <ListPagination
        currentPage={currentPage}
        totalPages={totalPages}
        startIndex={startIndex}
        endIndex={endIndex}
        totalItems={filteredItems.length}
        onPageChange={setCurrentPage}
      />

      {/* Items Drawer */}
      <ItemsDrawer
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        listId={selectedListId}
        listName={selectedListName}
        listType={listType}
      />
    </div>
  );
}