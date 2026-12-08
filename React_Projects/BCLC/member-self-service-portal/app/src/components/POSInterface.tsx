import { Calendar, Home, Minus, Plus, Receipt } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { Url } from '../enums/url';
import ApiClient from '../services/api/apiClient';
import ProductService from '../services/products/ProductService';
import { RootState } from '../store/store';
import { FBTransaction, Product, Reservation } from '../types';
import { formatCurrency } from '../utils/calculations';
import { formatDateForInput } from '../utils/dateUtils';
import { getFBSpaPayload, getOffers } from '../utils/reservationUtils';
import { useAppContext } from './AppContext';
import DiscountLineItems from './DiscountLineItems';
import EarnSummary from './EarnSummary';

interface POSInterfaceProps {
  onSubmit: (transaction: FBTransaction) => void;
  selectedReservation: Reservation | null
}

const getItemColor = (_category: string, subcategory: string) => {
  switch (subcategory) {
    case 'breakfast':
      return 'bg-amber-50 border-amber-200 hover:bg-amber-100';
    case 'main':
      return 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100';
    case 'dessert':
      return 'bg-pink-50 border-pink-200 hover:bg-pink-100';
    case 'non-alcoholic':
      return 'bg-blue-50 border-blue-200 hover:bg-blue-100';
    case 'alcoholic':
      return 'bg-purple-50 border-purple-200 hover:bg-purple-100';
    default:
      return 'bg-white border-gray-200 hover:bg-gray-50';
  }
};

export default function POSInterface({ onSubmit, selectedReservation }: POSInterfaceProps) {
  const { startLoading, completeLoading, appConfig } = useAppContext();
  const selectedLocation: any = useSelector((state: RootState) => state.location);
  const member: any = useSelector((state: RootState) => state.member);
  const [offers, setOffers] = useState<any[]>([]);
  const prevMemberRef = useRef<any>(null);
  const [earnSummary, setEarnSummary] = useState({});
  const [selectedItems, setSelectedItems] = useState<Record<string, { item: Product; quantity: number }>>({});
  const [gratuityPercent, setGratuityPercent] = useState(18);
  const [transactionDate, setTransactionDate] = useState(formatDateForInput(selectedReservation?.checkIn || formatDateForInput(new Date().toISOString())));
  const [foodItems, setFoodItems] = useState<Product[] | []>([]);
  const [beverageItems, setBeverageItems] = useState<Product[] | []>([]);
  const fetchCalled = useRef(false); // Guard to prevent multiple fetches
  const [reprice, setReprice] = useState<any>({});


  const addItem = (item: Product) => {
    setSelectedItems(prev => ({
      ...prev,
      [item._id]: {
        item,
        quantity: (prev[item._id]?.quantity || 0) + 1
      }
    }));
  };

  useEffect(() => {
    handleReprice();
  }, [selectedLocation]);


  const handleReprice = async () => {
    startLoading();
    const repriceResponse: any = await ApiClient.post(`${appConfig.config.REST_URL}/${Url.activity}?persist=false`, getFBSpaPayload(
      member.member.loyaltyId, [
      {
        folioId: '',
        items: Object.values(selectedItems).map(({ item, quantity }) => ({
          itemId: item.sku,
          name: item.name,
          quantity,
          price: item?.cost
        })),
        timestamp: transactionDate,
        total: subtotal,
        tax,
        gratuity,
        finalTotal: totalWithDiscount,
        paymentType: 'direct',
      }
    ], 'FB', false, selectedLocation.location.number,
      'Reprice Ticket'
    ));
    completeLoading();
    setReprice(repriceResponse.data);
    setOffers(getOffers(repriceResponse.data));
  }

  useEffect(() => {
    if (Object.keys(selectedItems).length) {
      setEarnSummary({});
      setOffers([]);
      setReprice({});
      handleReprice();
    }
  }, [selectedItems, gratuityPercent])


  const handleAccrual = async () => {
    if (reprice && Object.keys(reprice).length > 0) {
      startLoading();
      const accrualResponse: any = await ApiClient.post(`${appConfig.config.REST_URL}/${Url.activity}?persist=false`, getFBSpaPayload(
        member.member.loyaltyId, [
        {
          folioId: '',
          items: Object.values(selectedItems).map(({ item, quantity }) => ({
            itemId: item.sku,
            name: item.name,
            quantity,
            price: item?.cost
          })),
          timestamp: transactionDate,
          total: subtotal,
          tax,
          gratuity,
          finalTotal: totalWithDiscount,
          paymentType: 'direct',
          reprice
        }
      ], 'FB', false, selectedLocation.location.number,
        'Accrual',
      ));
      completeLoading();
      setEarnSummary(accrualResponse.data.earnSummary ?? {})
    }
  }

  useEffect(() => {
    handleAccrual();
  }, [reprice])




  const removeItem = (itemId: string) => {
    setSelectedItems(prev => {
      const newItems = { ...prev };
      if (newItems[itemId]?.quantity === 1) {
        delete newItems[itemId];
      } else if (newItems[itemId]) {
        newItems[itemId] = {
          ...newItems[itemId],
          quantity: newItems[itemId].quantity - 1
        };
      }
      return newItems;
    });
  };

  const subtotal = Object.values(selectedItems).reduce(
    (sum, { item, quantity }) => sum + (item?.cost ?? 0) * quantity,
    0
  );
  const tax = (subtotal + offers.reduce((prev: number, curr: any) => prev + curr.value, 0)) * 0.10; // 10% tax
  const gratuity = subtotal * (gratuityPercent / 100);
  const totalWithDiscount = subtotal + tax + gratuity + offers.reduce((prev: number, curr: any) => prev + curr.value, 0);

  const handleSubmit = (paymentType: 'room' | 'direct') => {
    onSubmit({
      items: Object.values(selectedItems).map(({ item, quantity }) => ({
        itemId: item.sku,
        name: item.name,
        quantity,
        price: item?.cost
      })),
      folioId: paymentType === 'room' ? (selectedReservation?.folioId ?? '') : '',
      timestamp: transactionDate,
      total: subtotal,
      tax,
      gratuity,
      finalTotal: totalWithDiscount,
      paymentType,
      earnSummary,
      offers,
      reprice
    });

    setSelectedItems({});
  };

  useEffect(() => {
    if (prevMemberRef.current && prevMemberRef.current.member.loyaltyId !== member.member.loyaltyId) {
      setSelectedItems({});
    }
    prevMemberRef.current = member;
  }, [member]);


  useEffect(() => {
    if (fetchCalled.current) return; // Exit if already called
    fetchCalled.current = true;
    // Fetch all products when the component mounts
    const fetchProducts = async () => {
      try {
        startLoading();
        const food: Product[] | [] = await ProductService.getProducts('Food', appConfig.config.REST_URL);
        const beverages: Product[] | [] = await ProductService.getProducts('Beverage', appConfig.config.REST_URL);
        completeLoading();
        setFoodItems(food);
        setBeverageItems(beverages);
      } catch (err) {
        console.log(err);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    setSelectedItems({});
    setTransactionDate(selectedReservation?.checkIn || formatDateForInput(new Date().toISOString()));
  }, [selectedReservation])


  return (
    <>
      <div className="space-y-2 w-1/4">
        <label className="block text-sm font-medium text-gray-700">Transaction Date</label>
        <div className="relative rounded-md shadow-sm">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Calendar className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="date"
            required
            min={selectedReservation?.checkIn ? formatDateForInput(selectedReservation?.checkIn) : ''}
            max={selectedReservation?.checkOut ? formatDateForInput(selectedReservation?.checkOut) : ''}
            className="form-input block w-full rounded-md border-gray-300 pl-10 py-2 focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
            value={transactionDate}
            onChange={(e) => setTransactionDate(e.target.value)}
          />
        </div>
      </div>
      <div className="flex gap-6">
        {/* Menu Items - Left Side */}
        <div className="flex-1 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Breakfast</h3>
                <div className="grid grid-cols-2 gap-1.5">
                  {foodItems.filter((item: Product) => item.subcategory.toLowerCase() === 'breakfast').map((item: Product) => (
                    <button
                      key={item._id}
                      onClick={() => addItem(item)}
                      className={`grid grid-rows-2  px-2 py-1.5 text-left border rounded-lg transition-colors ${getItemColor('food', 'breakfast')}`}
                    >
                      <span className="text-xs font-medium text-gray-900 break-words">{item.name}</span>
                      <span className="font-medium">{formatCurrency(item.cost)}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-900 mb-2">Main Courses</h3>
                <div className="grid grid-cols-2 gap-1.5">
                  {foodItems.filter((item: Product) => item.subcategory.toLowerCase() === 'main').map((item: Product) => (
                    <button
                      key={item._id}
                      onClick={() => addItem(item)}
                      className={`grid grid-rows-2 px-2 py-1.5 text-left border rounded-lg transition-colors ${getItemColor('food', 'main')}`}
                    >
                      <span className="text-xs font-medium text-gray-900 break-words">{item.name}</span>
                      <span className="font-medium">{formatCurrency(item.cost)}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-900 mb-2">Desserts</h3>
                <div className="grid grid-cols-2 gap-1.5">
                  {foodItems.filter((item: Product) => item.subcategory.toLowerCase() === 'dessert').map((item: Product) => (
                    <button
                      key={item._id}
                      onClick={() => addItem(item)}
                      className={`grid grid-rows-2 px-2 py-1.5 text-left border rounded-lg transition-colors ${getItemColor('food', 'dessert')}`}
                    >
                      <span className="text-xs font-medium text-gray-900 break-words">{item.name}</span>
                      <span className="font-medium">{formatCurrency(item.cost)}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Non-Alcoholic Beverages</h3>
                <div className="grid grid-cols-2 gap-1.5">
                  {beverageItems.filter((item: Product) => item.subcategory.toLowerCase() === 'non-alcoholic').map((item: Product) => (
                    <button
                      key={item._id}
                      onClick={() => addItem(item)}
                      className={`grid grid-rows-2 px-2 py-1.5 text-left border rounded-lg transition-colors ${getItemColor('beverage', 'non-alcoholic')}`}
                    >
                      <span className="text-xs font-medium text-gray-900 break-words">{item.name}</span>
                      <span className="font-medium">{formatCurrency(item.cost)}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Alcoholic Beverages</h3>
                <div className="grid grid-cols-2 gap-1.5">
                  {beverageItems.filter((item: Product) => item.subcategory.toLowerCase() === 'alcoholic').map((item: Product) => (
                    <button
                      key={item._id}
                      onClick={() => addItem(item)}
                      className={`grid grid-rows-2 px-2 py-1.5 text-left border rounded-lg transition-colors ${getItemColor('beverage', 'alcoholic')}`}
                    >
                      <span className="text-xs font-medium text-gray-900 break-words">{item.name}</span>
                      <span className="font-medium">{formatCurrency(item.cost)}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Current Order - Right Side */}
        <div className="w-1/3">
          <div className="space-y-4">


            <div className="bg-gray-50 rounded-lg p-4 min-h-[24rem] flex flex-col">
              <h3 className="font-medium text-gray-900 mb-3">Current Order</h3>
              {Object.keys(selectedItems).length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-sm text-gray-500">
                  No items selected
                </div>
              ) : (
                <div className="flex-1 space-y-3">
                  {Object.values(selectedItems).map(({ item, quantity }) => (
                    <div key={item._id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => removeItem(item._id)}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-6 text-center">{quantity}</span>
                        <button
                          onClick={() => addItem(item)}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                        <span className="text-sm text-gray-900">{item.name}</span>
                      </div>
                      <span className="text-sm text-gray-600">
                        {formatCurrency(item.cost * quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {Object.keys(selectedItems).length > 0 && (
                <div className="pt-3 mt-3 border-t border-gray-200 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="text-gray-900">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Tax (10%)</span>
                    <span className="text-gray-900">{formatCurrency(tax)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">Gratuity</span>
                      <select
                        value={gratuityPercent}
                        onChange={(e) => setGratuityPercent(Number(e.target.value))}
                        className="text-sm border-gray-300 rounded-md"
                      >
                        <option value="15">15%</option>
                        <option value="18">18%</option>
                        <option value="20">20%</option>
                      </select>
                    </div>
                    <span className="text-sm text-gray-900">{formatCurrency(gratuity)}</span>
                  </div>
                  <DiscountLineItems offers={offers} />
                  <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                    <span className="font-medium text-gray-900">Total</span>
                    <span className="font-medium text-gray-900">{formatCurrency(totalWithDiscount)}</span>
                  </div>
                  <div className="pt-2 border-t border-gray-200">
                    <EarnSummary earnSummary={earnSummary} />
                  </div>
                </div>
              )}

              {!!Object.keys(selectedItems).length && (<div className="mt-4 space-y-3">
                <div className="bg-blue-50 rounded-lg p-3">
                  <h4 className="text-sm font-medium text-blue-900 mb-2">Payment Options</h4>
                  <div className="space-y-2">
                    <div className="space-y-2">
                      <button
                        onClick={() => handleSubmit('direct')}
                        className="w-full flex items-center justify-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Receipt className="h-5 w-5" />
                        <span>Pay Now</span>
                      </button>
                    </div>
                    {selectedReservation &&
                      <button
                        onClick={() => handleSubmit('room')}
                        className="w-full flex items-center justify-center space-x-2 bg-white border border-blue-300 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors duration-200"
                      >
                        <Home className="h-5 w-5" />
                        <span>Charge to Room</span>
                      </button>
                    }
                  </div>
                </div>
              </div>)}
            </div>
          </div>
        </div>


      </div>
    </>

  );
}
