import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { LoyaltyContext } from '../App';
import { useMemberData } from '../hooks/useMemberData';
import { fetchPurchaseHistory } from '../services/activityService';
import { PageHeader } from '../components/shared/PageHeader';
import { FilterBar } from '../components/purchase-history/FilterBar';
import { Search, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '../components/shared/Button';
import { formatCurrency } from '../utils/formatter';
import { initializeReturn } from '../store/slices/cartSlice';


export default function OrdersReturnsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { loyaltyId } = useContext(LoyaltyContext);
  const { memberData } = useMemberData(loyaltyId);

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [purchaseHistory, setPurchaseHistory] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const ACTIVITY_TYPE_ACCRUAL = 'Accrual';

  useEffect(() => {
    loadPurchaseHistory();
  }, [memberData, location.key]);

  const loadPurchaseHistory = async () => {
    if (!memberData?.memberId) return;

    try {
      setLoading(true);
      const response = await fetchPurchaseHistory(memberData.memberId);
      setPurchaseHistory(response);
      const tableData = response.map((history) => ({
        type: history.type,
        value: history.value,
        status: history.status,
        date: history.date,
        desc: history.result?.data.desc ?? '-',
        total: history.value,
        netSpend: getTotalSpend(history.result?.data, ['Spend', 'Athleta Spend']),
        points: getTotalSpend(history.result?.data, ['Combined Points']),
        id: history._id,
        expanded: false,
        isExpandable: history.type === ACTIVITY_TYPE_ACCRUAL,
        canReturn: history.type === ACTIVITY_TYPE_ACCRUAL && history.lineItems.some(item => !item['product']?.['ext']?.['nonReturnable']),
        nestedData: getchildTable(history.lineItems, history._id)
      }
      ));
      setActivities(tableData || []);
    } catch (err) {
      setError('Failed to load purchase history');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getTotalSpend = (data, type) => {
    if (!data?.purses) {
      return 0;
    }

    const selectedPurse = data.purses.find((purse) => type.includes(purse.name));
    if (selectedPurse) {
      return (selectedPurse.new - selectedPurse.prev);
    } else {
      return 0;
    }
  }

  const getDiscountCount = (history) => getchildTable(history.lineItems, history._id).map(item => {
    return item.sku.includes('Discount') ? Math.abs(item.total) : 0
  })
    .reduce((totalDiscount, item) => (totalDiscount + item), 0)

  const getchildTable = (lineItems, id) => {
    return lineItems.map((data, index) => {
      return {
        index: index + 1,
        sku: data?.product?.sku,
        quantity: data.quantity,
        name: data.type === 'Discount' ? data.itemSKU : data?.product?.name,
        price: data.itemPrice,
        total: data.itemAmount,
        product: data.product
      }
    });
  }

  const handleReturn = (activity) => {
    let record = purchaseHistory.find((history) => history._id === activity.id);

    if (record) {
      const returnItems = record.lineItems.filter((lineItem) => lineItem.type === 'Normal').map((item) => ({...item.product, quantity: item.quantity, isReturnOrder: true}))
      dispatch(initializeReturn({
        orderId: activity.id,
        paymentType: record.tenderItems[0].type,
        returnDate: record.date,
        value: record.value,
        items: returnItems
      }));
    }
    navigate('/shopping-bag?mode=return');
  };

  const toggleRow = (id) => {
    const newExpandedRows = new Set(expandedRows);
    if (newExpandedRows.has(id)) {
      newExpandedRows.delete(id);
    } else {
      newExpandedRows.add(id);
    }
    setExpandedRows(newExpandedRows);
  };

  const filterActivities = (activities) => {
    return activities
      .filter(activity => {
        if (activity.status !== 'Processed') return false;

        if (activeFilter === 'earn') {
          return activity.points > 0;
        }
        if (activeFilter === 'spend') {
          return activity.points < 0;
        }

        if (searchQuery) {
          const searchLower = searchQuery.toLowerCase();
          return (
            activity.type?.toLowerCase().includes(searchLower) ||
            activity.desc?.toLowerCase().includes(searchLower) ||
            activity.value?.toString().includes(searchLower) ||
            activity.points?.toString().includes(searchLower) ||
            new Date(activity.date).toLocaleDateString().includes(searchLower)
          );
        }

        return true;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  };

  const filteredActivities = filterActivities(activities);
  const totalPages = Math.ceil(filteredActivities.length / rowsPerPage);
  const paginatedActivities = filteredActivities.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  if (loading) {
    return <div className="text-center py-8">Loading purchase history...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-600">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchase History"
        description=""
      />

      <div className="flex justify-between items-center mb-6">
        <FilterBar activeFilter={activeFilter} onFilterChange={setActiveFilter} />
        <div className="relative">
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-md"
          />
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full">
          <thead>
            <tr className="bg-gray-50 border-b">
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Points</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Spend</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedActivities.map((activity) => (
              <React.Fragment key={activity.id || activity._id}>
                <tr className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    {new Date(activity.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">{activity.type}</td>
                  <td className="px-6 py-4">{activity.desc || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{formatCurrency(activity.value)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {activity.points ? (
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${activity.points > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                        {activity.points > 0 ? '+' : ''}{activity.points}
                      </span>
                    ) : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">{formatCurrency(activity.netSpend) || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {activity.type === 'Accrual' && activity.netSpend > 0 && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleReturn(activity)}
                      >
                        Return
                      </Button>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {activity.type === 'Accrual' && activity.netSpend > 0 && (
                      <button
                        onClick={() => toggleRow(activity.id)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        {expandedRows.has(activity.id) ? (
                          <ChevronUp className="h-5 w-5" />
                        ) : (
                          <ChevronDown className="h-5 w-5" />
                        )}
                      </button>
                    )}
                  </td>
                </tr>
                {activity.type === 'Accrual' && expandedRows.has(activity.id) && (
                  <tr>
                    <td colSpan="9" className="px-6 py-4 bg-gray-50">
                      <table className="min-w-full">
                        <thead>
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activity.nestedData.map((item) => (
                            <tr key={item.index}>
                              <td className="px-6 py-4">{item.name}</td>
                              <td className="px-6 py-4">{item.quantity}</td>
                              <td className="px-6 py-4">{formatCurrency(item.price)}</td>
                              <td className="px-6 py-4">{formatCurrency(item.total)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>

        <div className="px-6 py-4 bg-white border-t border-gray-200 flex items-center justify-between">
          <div className="flex items-center">
            <span className="mr-2">Rows per page:</span>
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="border border-gray-300 rounded-md px-2 py-1"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-700">
              {(currentPage - 1) * rowsPerPage + 1} - {Math.min(currentPage * rowsPerPage, filteredActivities.length)} of {filteredActivities.length}
            </span>
            <div className="flex space-x-1">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
              >
                {'<<'}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                {'<'}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                {'>'}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
              >
                {'>>'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}