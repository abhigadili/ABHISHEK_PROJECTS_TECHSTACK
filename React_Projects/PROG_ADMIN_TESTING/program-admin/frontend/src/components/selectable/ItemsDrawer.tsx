import React, { useEffect, useRef, useState } from 'react';
import { Drawer } from 'vaul';
import { X, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { ApiService } from '../../services/APIServices';
import { URLENUM } from '../../enums/url';
import { useSelector } from 'react-redux';

interface ProductItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  cost: number;
  price: string;
  stock: number;
}

interface LocationItem {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
}

interface ItemsDrawerProps {
  open: boolean;
  onClose: () => void;
  listId: string;
  listName: string;
  listType: 'products' | 'locations';
}

export function ItemsDrawer({ open, onClose, listId, listName, listType }: ItemsDrawerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [namedListItems, setNamedListItems] = useState<ProductItem[] | LocationItem[]>([]);
  const itemsPerPage = 10;
  const namedListsValue = useSelector((state: any) => listType === 'locations' ? state.auth?.locationsNamedListEnums : state.auth?.productsNamedListEnums);

  useEffect(() => {
    setNamedListItems([]);
    fetchNamedListItems(listId);
  }, [listId]);

  const fetchNamedListItems = async (namedListId: string) => {
    if (namedListId) {
      const selectedNamedList = namedListsValue?.find((e: any) => e.id === namedListId);
      if (selectedNamedList) {
        try {
          let productItems: ProductItem[] = await ApiService.getProductAndLocationsByNamedList((listType === 'locations' ? URLENUM.LOCATIONS : URLENUM.PRODUCTS), selectedNamedList?.query ?? '', 500);
          if (listType === 'products') {
            productItems = productItems.map(e => ({ ...e, price: e.cost ? `$${(e.cost)?.toFixed(2)}` : '' }))
          }
          setNamedListItems(productItems);
        } catch (error) {
          console.error('Error fetching programs:', error);
        }
      }
    }
  };

  const filteredItems = namedListItems.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (listType === 'products' &&
      ((item as ProductItem).sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item as ProductItem).category.toLowerCase().includes(searchQuery.toLowerCase()))) ||
    (listType === 'locations' &&
      ((item as LocationItem).city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item as LocationItem).state.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item as LocationItem).zipCode.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <Drawer.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()} shouldScaleBackground={false}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-50" />
        <Drawer.Content className="fixed bottom-0 right-0 top-0 flex w-[800px] flex-col rounded-l-xl bg-white z-50">
          <Drawer.Title className="sr-only">
            {listName} Items
          </Drawer.Title>
          <Drawer.Description className="sr-only">
            View and manage items in {listName}
          </Drawer.Description>

          <div className="flex items-center justify-between border-b border-outline-variant p-4">
            <div>
              <h2 className="text-lg font-semibold text-on-surface">{listName}</h2>
              <p className="text-sm text-on-surface-variant">
                {listType === 'products' ? 'Product' : 'Location'} items in this list
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container-highest"
              aria-label="Close drawer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-4 border-b border-outline-variant">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant" />
              <input
                type="text"
                placeholder={`Search ${listType}...`}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 pr-4 py-2.5 bg-white rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
          </div>

          <div className="flex-1 overflow-auto p-4">
            <table className="w-full border-collapse">
              <thead className="bg-surface-container-low">
                <tr>
                  {listType === 'products' ? (
                    <>
                      <th className="text-left p-3 text-sm font-medium text-on-surface-variant rounded-tl-lg">Name</th>
                      <th className="text-left p-3 text-sm font-medium text-on-surface-variant">SKU</th>
                      <th className="text-left p-3 text-sm font-medium text-on-surface-variant">Category</th>
                      <th className="text-right p-3 text-sm font-medium text-on-surface-variant">Price</th>
                      <th className="text-right p-3 text-sm font-medium text-on-surface-variant rounded-tr-lg">Stock</th>
                    </>
                  ) : (
                    <>
                      <th className="text-left p-3 text-sm font-medium text-on-surface-variant rounded-tl-lg">Name</th>
                      <th className="text-left p-3 text-sm font-medium text-on-surface-variant">Address</th>
                      <th className="text-left p-3 text-sm font-medium text-on-surface-variant">City</th>
                      <th className="text-left p-3 text-sm font-medium text-on-surface-variant">State</th>
                      <th className="text-left p-3 text-sm font-medium text-on-surface-variant rounded-tr-lg">ZIP</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {paginatedItems.map((item, index) => (
                  <tr
                    key={item.id}
                    className={`hover:bg-surface-container-lowest transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-surface-container-lowest/50'
                      }`}
                  >
                    {listType === 'products' ? (
                      <>
                        <td className="p-3 text-on-surface">{item.name}</td>
                        <td className="p-3 text-on-surface-variant">{(item as ProductItem).sku}</td>
                        <td className="p-3 text-on-surface-variant">{(item as ProductItem).category}</td>
                        <td className="p-3 text-right text-on-surface">{(item as ProductItem).price}</td>
                        <td className="p-3 text-right text-on-surface">{(item as ProductItem).stock}</td>
                      </>
                    ) : (
                      <>
                        <td className="p-3 text-on-surface">{item.name}</td>
                        <td className="p-3 text-on-surface-variant">{(item as LocationItem).address}</td>
                        <td className="p-3 text-on-surface-variant">{(item as LocationItem).city}</td>
                        <td className="p-3 text-on-surface-variant">{(item as LocationItem).state}</td>
                        <td className="p-3 text-on-surface-variant">{(item as LocationItem).zipCode}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-outline-variant p-4 flex items-center justify-between">
            <div className="text-sm text-on-surface-variant">
              Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredItems.length)} of {filteredItems.length} items
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-highest disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                const pageNumber = i + 1;
                return (
                  <button
                    key={pageNumber}
                    onClick={() => setCurrentPage(pageNumber)}
                    className={`w-8 h-8 rounded-lg text-sm ${currentPage === pageNumber
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface hover:bg-surface-container-highest'
                      }`}
                  >
                    {pageNumber}
                  </button>
                );
              })}

              {totalPages > 5 && (
                <>
                  <span className="text-on-surface-variant">...</span>
                  <button
                    onClick={() => setCurrentPage(totalPages)}
                    className={`w-8 h-8 rounded-lg text-sm ${currentPage === totalPages
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface hover:bg-surface-container-highest'
                      }`}
                  >
                    {totalPages}
                  </button>
                </>
              )}

              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages || totalPages === 0}
                className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-highest disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}