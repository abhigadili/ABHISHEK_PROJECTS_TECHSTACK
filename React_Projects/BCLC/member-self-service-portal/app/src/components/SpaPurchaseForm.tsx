import { Calendar, Clock, Home, Minus, Plus, Receipt } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { Url } from '../enums/url';
import ApiClient from '../services/api/apiClient';
import ProductService from '../services/products/ProductService';
import { RootState } from '../store/store';
import { Product, Reservation } from '../types';
import { formatCurrency } from '../utils/calculations';
import { formatDateForInput } from '../utils/dateUtils';
import { getFBSpaPayload, getOffers } from '../utils/reservationUtils';
import { useAppContext } from './AppContext';
import ChooseFolio from './ChooseFolio';
import DiscountLineItems from './DiscountLineItems';
import EarnSummary from './EarnSummary';

interface SpaPurchaseFormProps {
  onAddSpaTransaction: (folioId: string, transaction: any) => void;
}

export default function SpaPurchaseForm({ onAddSpaTransaction }: SpaPurchaseFormProps) {
  const { startLoading, completeLoading, appConfig } = useAppContext();
  const prevMemberRef = useRef<any>(null);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [transactionDate, setTransactionDate] = useState(formatDateForInput(selectedReservation?.checkIn || formatDateForInput(new Date().toISOString())));
  const [selectedServices, setSelectedServices] = useState<Record<string, { service: Product; quantity: number }>>({});
  const [transactionComplete, setTransactionComplete] = useState(false);
  const [lastTransactionAmount, setLastTransactionAmount] = useState(0);
  const [lastPaymentType, setLastPaymentType] = useState<'room' | 'direct'>('room');
  const [earnSummary, setEarnSummary] = useState({});
  const member: any = useSelector((state: RootState) => state.member);
  const [gratuityPercent, setGratuityPercent] = useState(18);
  const [offers, setOffers] = useState<any[]>([]);
  const selectedLocation: any = useSelector((state: RootState) => state.location);
  const [reprice, setReprice] = useState<any>({});

  const addService = (service: Product) => {
    setSelectedServices(prev => ({
      ...prev,
      [service._id]: {
        service,
        quantity: (prev[service._id]?.quantity || 0) + 1
      }
    }));
  };


  useEffect(() => {
    if (Object.keys(selectedServices).length) {
      setEarnSummary({});
      setOffers([]);
      setReprice({})
      handleReprice();
    }
  }, [selectedServices, gratuityPercent])


  const handleReprice = async () => {
    startLoading();
    const repriceResponse: any = await ApiClient.post(`${appConfig.config.REST_URL}/${Url.activity}?persist=false`, getFBSpaPayload(
      member.member.loyaltyId, [
      {
        folioId: '',
        items: Object.values(selectedServices).map(({ service, quantity }) => ({
          itemId: service.sku,
          name: service.name,
          quantity,
          price: service?.cost
        })),
        timestamp: transactionDate,
        total: subtotal,
        tax,
        gratuity,
        finalTotal: totalWithDiscount,
        paymentType: 'direct',
      }
    ], 'Spa', false, selectedLocation.location.number,
      'Reprice Ticket'
    ));
    completeLoading();
    setReprice(repriceResponse.data);
    setOffers(getOffers(repriceResponse.data));
  }


  const handleAccrual = async () => {
    if (Object.keys(reprice).length > 0) {
      startLoading();
      const accrualResponse: any = await ApiClient.post(`${appConfig.config.REST_URL}/${Url.activity}?persist=false`, getFBSpaPayload(
        member.member.loyaltyId, [
        {
          folioId: '',
          items: Object.values(selectedServices).map(({ service, quantity }) => ({
            itemId: service.sku,
            name: service.name,
            quantity,
            price: service?.cost
          })),
          timestamp: transactionDate,
          total: subtotal,
          tax,
          gratuity,
          finalTotal: totalWithDiscount,
          paymentType: 'direct',
          reprice
        }
      ], 'Spa', false, selectedLocation.location.number,
        'Accrual',
      ));
      completeLoading();
      setEarnSummary(accrualResponse.data.earnSummary ?? {})
    }
  }

  useEffect(() => {
    handleAccrual();
  }, [reprice])

  useEffect(() => {
    if (Object.keys(selectedServices).length) {
      handleReprice();
    }
  }, [selectedLocation]);

  useEffect(() => {
    setSelectedServices({});
    setTransactionDate(selectedReservation?.checkIn || formatDateForInput(new Date().toISOString()));
  }, [selectedReservation])

  useEffect(() => {
    if (prevMemberRef.current && prevMemberRef.current.member.loyaltyId !== member.member.loyaltyId) {
      setSelectedServices({});
    }
    prevMemberRef.current = member;
  }, [member]);


  const removeService = (serviceId: string) => {
    setSelectedServices(prev => {
      const newServices = { ...prev };
      if (newServices[serviceId]?.quantity === 1) {
        delete newServices[serviceId];
      } else if (newServices[serviceId]) {
        newServices[serviceId] = {
          ...newServices[serviceId],
          quantity: newServices[serviceId].quantity - 1
        };
      }
      return newServices;
    });
  };

  const subtotal = Object.values(selectedServices).reduce(
    (sum, { service, quantity }) => sum + service.cost * quantity, 0);
  const tax = (subtotal + offers.reduce((prev: number, curr: any) => prev + curr.value, 0)) * 0.10; // 10% tax
  const gratuity = subtotal * (gratuityPercent / 100);
  const totalWithDiscount = subtotal + tax + gratuity + offers.reduce((prev: number, curr: any) => prev + curr.value, 0);


  const handleSubmit = (paymentType: 'room' | 'direct') => {
    const folioId = paymentType === 'room' ? (selectedReservation?.folioId ?? '') : '';
    onAddSpaTransaction(folioId, {
      services: Object.values(selectedServices).map(({ service }) => ({
        serviceId: service.sku,
        name: service.name,
        price: service.cost
      })),
      folioId,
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

    setLastTransactionAmount(totalWithDiscount);
    setLastPaymentType(paymentType);
    setTransactionComplete(true);
    setSelectedServices({});

    setTimeout(() => {
      setTransactionComplete(false);
    }, 3000);
  };

  const getServiceColor = (category: string) => {
    switch (category) {
      case 'Massage':
        return 'bg-purple-50 border-purple-200 hover:bg-purple-100';
      case 'Facial':
        return 'bg-pink-50 border-pink-200 hover:bg-pink-100';
      case 'Body':
        return 'bg-blue-50 border-blue-200 hover:bg-blue-100';
      case 'Nails':
        return 'bg-green-50 border-green-200 hover:bg-green-100';
      case 'Package':
        return 'bg-amber-50 border-amber-200 hover:bg-amber-100';
      default:
        return 'bg-gray-50 border-gray-200 hover:bg-gray-100';
    }
  };

  const [spaProducts, setSpaProducts] = useState<Product[] | []>([]);
  const [spaServices, setSpaServices] = useState<Product[] | []>([]);
  const fetchCalled = useRef(false); // Guard to prevent multiple fetches

  useEffect(() => {

    if (fetchCalled.current) return; // Exit if already called
    fetchCalled.current = true;
    // Fetch all products when the component mounts
    const fetchProducts = async () => {
      try {
        startLoading();
        const spaProducts: Product[] | [] = await ProductService.getProducts('SPA', appConfig.config.REST_URL);
        setSpaProducts(spaProducts);
        completeLoading();
      } catch (err) {
        console.log(err);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    if (spaProducts.length) {
      setSpaServices(spaProducts);
    }

  }, [spaProducts]);  // This will run whenever foodItems changes

  return (
    <div className="space-y-6">
      <ChooseFolio
        selectedReservation={selectedReservation}
        setSelectedReservation={setSelectedReservation}
      />
      {selectedReservation && (
        <div className="flex bg-green-50 border-l-4 border-green-400 p-4">
          <div className="ml-1 space-y-2">
            <p className="text-sm text-green-700">Status: {selectedReservation.status.toUpperCase()}</p>
            <p className="text-sm text-green-700">Check-in: {selectedReservation.checkIn}</p>
            <p className="text-sm text-green-700">Check-out: {selectedReservation.checkOut}</p>
          </div>
        </div>
      )}
      {transactionComplete && (
        <div className="space-y-4">
          <div className="bg-green-50 border-l-4 border-green-400 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-green-700">
                  Transaction Complete! Amount: {formatCurrency(lastTransactionAmount)}
                  {lastPaymentType === 'room' ? ' (Charged to Room)' : ' (Paid Directly)'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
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
        {/* Services Menu - Left Side */}
        <div className="flex-1 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-6">
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Massage Treatments</h3>
                <div className="grid grid-cols-1 gap-2">
                  {spaServices
                    .filter((service: Product) => service.subcategory?.toLowerCase() === 'massage')
                    .map(service => (
                      <button
                        key={service._id}
                        onClick={() => addService(service)}
                        className={`flex items-center justify-between p-3 rounded-lg border text-left transition-colors ${getServiceColor(service.subcategory)}`}
                      >
                        <div className="flex flex-col">
                          <span className="font-medium">{service.name}</span>
                          <span className="text-sm text-gray-500">
                            <Clock className="h-4 w-4 inline mr-1" />
                            {service?.ext?.duration} min
                          </span>
                        </div>
                        <span className="font-medium">{formatCurrency(service.cost)}</span>
                      </button>
                    ))}
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-900 mb-2">Body Treatments</h3>
                <div className="grid grid-cols-1 gap-2">
                  {spaServices
                    .filter(service => service.subcategory?.toLowerCase() === 'body')
                    .map(service => (
                      <button
                        key={service._id}
                        onClick={() => addService(service)}
                        className={`flex items-center justify-between p-3 rounded-lg border text-left transition-colors ${getServiceColor(service.subcategory)}`}
                      >
                        <div className="flex flex-col">
                          <span className="font-medium">{service.name}</span>
                          <span className="text-sm text-gray-500">
                            <Clock className="h-4 w-4 inline mr-1" />
                            {service?.ext?.duration} min
                          </span>
                        </div>
                        <span className="font-medium">{formatCurrency(service.cost)}</span>
                      </button>
                    ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Facial Treatments</h3>
                <div className="grid grid-cols-1 gap-2">
                  {spaServices
                    .filter(service => service.subcategory?.toLowerCase() === 'facial')
                    .map(service => (
                      <button
                        key={service._id}
                        onClick={() => addService(service)}
                        className={`flex items-center justify-between p-3 rounded-lg border text-left transition-colors ${getServiceColor(service.subcategory)}`}
                      >
                        <div className="flex flex-col">
                          <span className="font-medium">{service.name}</span>
                          <span className="text-sm text-gray-500">
                            <Clock className="h-4 w-4 inline mr-1" />
                            {service?.ext?.duration} min
                          </span>
                        </div>
                        <span className="font-medium">{formatCurrency(service.cost)}</span>
                      </button>
                    ))}
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-900 mb-2">Nail Services</h3>
                <div className="grid grid-cols-1 gap-2">
                  {spaServices
                    .filter(service => service.subcategory?.toLowerCase() === 'nails')
                    .map(service => (
                      <button
                        key={service._id}
                        onClick={() => addService(service)}
                        className={`flex items-center justify-between p-3 rounded-lg border text-left transition-colors ${getServiceColor(service.subcategory)}`}
                      >
                        <div className="flex flex-col">
                          <span className="font-medium">{service.name}</span>
                          <span className="text-sm text-gray-500">
                            <Clock className="h-4 w-4 inline mr-1" />
                            {service?.ext?.duration} min
                          </span>
                        </div>
                        <span className="font-medium">{formatCurrency(service.cost)}</span>
                      </button>
                    ))}
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-900 mb-2">Spa Packages</h3>
                <div className="grid grid-cols-1 gap-2">
                  {spaServices
                    .filter(service => service.subcategory?.toLowerCase() === 'package')
                    .map(service => (
                      <button
                        key={service._id}
                        onClick={() => addService(service)}
                        className={`flex items-center justify-between p-3 rounded-lg border text-left transition-colors ${getServiceColor(service.subcategory)}`}
                      >
                        <div className="flex flex-col">
                          <span className="font-medium">{service.name}</span>
                          <span className="text-sm text-gray-500">
                            <Clock className="h-4 w-4 inline mr-1" />
                            {service?.ext?.duration} min
                          </span>
                        </div>
                        <span className="font-medium">{formatCurrency(service.cost)}</span>
                      </button>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Current Order - Right Side */}
        <div className="w-1/3">
          <div className="bg-gray-50 rounded-lg p-4 min-h-[24rem] flex flex-col">
            <h3 className="font-medium text-gray-900 mb-3">Current Order</h3>
            {Object.keys(selectedServices).length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-sm text-gray-500">
                No services selected
              </div>
            ) : (
              <div className="flex-1 space-y-3">
                {Object.values(selectedServices).map(({ service, quantity }) => (
                  <div key={service._id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => removeService(service._id)}
                        className="p-1 text-gray-400 hover:text-gray-600"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-6 text-center">{quantity}</span>
                      <button
                        onClick={() => addService(service)}
                        className="p-1 text-gray-400 hover:text-gray-600"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                      <div className="flex flex-col">
                        <span className="text-sm text-gray-900">{service.name}</span>
                        <span className="text-xs text-gray-500">
                          <Clock className="h-3 w-3 inline mr-1" />
                          {service?.ext?.duration} min
                        </span>
                      </div>
                    </div>
                    <span className="text-sm text-gray-600">
                      {formatCurrency(service.cost * quantity)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {Object.keys(selectedServices).length > 0 && (
              <div className="pt-3 mt-3 border-t border-gray-200 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="text-gray-900">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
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
                <div className="flex justify-between pt-2 border-t border-gray-200">
                  <span className="font-medium text-gray-900">Total</span>
                  <span className="font-medium text-gray-900">{formatCurrency(totalWithDiscount)}</span>
                </div>
                <div className="pt-2 border-t border-gray-200">
                  <EarnSummary earnSummary={earnSummary} />
                </div>
              </div>
            )}

            {!!Object.keys(selectedServices).length && (<div className="mt-4 space-y-3">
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
  )
}
