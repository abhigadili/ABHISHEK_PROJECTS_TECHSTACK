import React, { useEffect, useState, useContext } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { LoyaltyContext } from '../App';
import { useMemberData } from '../hooks/useMemberData';
import { PageHeader } from '../components/shared/PageHeader';
import { Button } from '../components/shared/Button';
import { showToast } from '../components/shared/Toast';
import { usePointsToDollars } from '../hooks/usePointsToDollars';
import { createActivity } from '../services/cartActivityService';
import { fetchPaymentMethods } from '../services/PaymentService.js';
import { removeFromCart, updateQuantity, clearCart } from '../store/slices/cartSlice';
import { CartItem } from '../components/shopping-bag/CartItem';
import { OrderSummary } from '../components/shopping-bag/OrderSummary';
import { cancelActivty } from '../services/cancelService';
import { clearRetunCartItems } from '../store/slices/cartSlice';


export default function ShoppingBagPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { selectedLocation } = useSelector(state => state.location);
  const isReturn = window.location.search.includes('mode=return');
  const { items: cartItems, paymentType, returnDate, returnOrderId, value } = useSelector(state => state.cart);
  const [discountLineItems, setDiscountLineItems] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState();
  const [earnSummary, setEarnSummary] = useState([]);
  const [bestOffers, setBestOffers] = useState([]);
  const [repricedTicket, setRepricedTicket] = useState();
  const { loyaltyId } = useContext(LoyaltyContext);
  const { memberData, refetch: refetchMemberData } = useMemberData(loyaltyId);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [channelType, setChannelType] = useState('Web');
  const [pointsToUse, setPointsToUse] = useState(0);
  const { pointsToUsd, pointsToCad } = usePointsToDollars();
  const conversionRate = selectedLocation?.country === 'Canada' ? pointsToCad : pointsToUsd;
  const [points, setPoints] = useState(0);
  const [quantityToggle, setQuantityToggle] = useState(false);
  const [maxPointsVal, setMaxPointsVal] = useState(0);

  useEffect(() => {
    if (cartItems.length && !isReturn) {
      dispatch(clearRetunCartItems());
    }
  }, [dispatch]);

  useEffect(() => {
    if (!paymentMethods.length) {
      getPaymentMethods();
    }
  }, []);

  useEffect(() => {
    if (cartItems.length) {
      const hasSelectedItems = cartItems.some(item => !item.isSelectedForReturn);
      if (!isReturn || (isReturn && hasSelectedItems)) {
        getRepriceForLineItems(false, (points || pointsToUse));
      } else {
        setBestOffers([]);
        setDiscountLineItems([]);
        setRepricedTicket(null);
        setEarnSummary({});
      }
    } else {
      setBestOffers([]);
      setDiscountLineItems([]);
      setRepricedTicket(null);
      setEarnSummary({});
    }
  }, [cartItems, channelType, selectedPayment, selectedLocation]);

  useEffect(() => {
    getAccrualPoints(false, (points > 0 ? points : 0));
  }, [repricedTicket]);


  useEffect(() => { setRepricedTicket(null); setBestOffers([]); }, [isReturn]);

  useEffect(() => {
    calculateTotals();
    totalWithDiscount = subTotalAmount - bestOffers?.reduce((prev, curr) => prev + (Math.abs(curr.discount) || Math.abs(curr.value)), 0);
    setMaxPointsVal(calculateMaxPoints());
  }, [bestOffers, maxPointsVal])

  const calculateMaxPoints = () => {
    if (!conversionRate || !memberData) return 0;
    const pointsBalance = memberData?.purses?.find(p => p.name === 'Points')?.availBalance || 0;
    const maxPointsForTotal = Math.floor(totalWithDiscount * conversionRate);
    return Math.min(pointsBalance, maxPointsForTotal);
  };

  const getPointsValue = (pointsValue = 0) => {
    if (!conversionRate) return 0;
    const maxPoints = calculateMaxPoints();
    return (maxPoints < (pointsValue || pointsToUse) ? maxPoints : (pointsValue || pointsToUse)) / conversionRate;
  };

  const getTax = (points = 0) => {
    if (!isReturn || (isReturn && cartItems.some(item => item.isSelectedForReturn))) {
      return Number((((formatAmount(subTotalAmount) - bestOffers.reduce((prev, curr) => prev + (Math.abs(curr.discount) || Math.abs(curr.value)), 0)) - (points > 0 ? getPointsValue(points) : 0)) * 0.1).toFixed(2));
    }
    return 0;
  };

  const calculateTotals = () => {
    return cartItems.reduce((acc, item) => {
      const itemPrice = item.cost || item.itemPrice;
      const quantity = item.quantity || 1;

      if (isReturn) {
        return {
          amount: acc.amount + (!item.isSelectedForReturn ? (itemPrice * quantity) : 0),
          returnAmount: acc.returnAmount + (!item.isSelectedForReturn ? (itemPrice * quantity) : 0)
        };
      }

      return {
        amount: acc.amount + (itemPrice * quantity),
        returnAmount: 0
      };
    }, { amount: 0, returnAmount: 0 });
  };

  const { amount: subTotalAmount, returnAmount } = calculateTotals();

  let totalWithDiscount = subTotalAmount - bestOffers?.reduce((prev, curr) => prev + (Math.abs(curr.discount) || Math.abs(curr.value)), 0);

  const getPaymentMethods = async () => {
    try {
      const paymentMethods = await fetchPaymentMethods();
      setPaymentMethods(paymentMethods);
      setSelectedPayment(isReturn ? paymentType : paymentMethods[0]?.value);
    } catch (err) {
      console.error('Error fetching payment methods:', err);
      showToast.error('Failed to load payment methods');
    }
  };

  const createLineItems = (pointsValue = 0) => {
    const lineItems = [];

    const filteredCartItems = cartItems.filter(item => {
      if (isReturn) {
        // For returns, include items that are NOT selected for return
        return item.category !== 'Tax' && !item.isSelectedForReturn;
      }
      return item.category !== 'Tax';
    });

    const mapLineItems = (items, type, baseIndex = 0) =>
      items.map((item, index) => {
        if (items.find(a => a.offerId === item.offerId && item.type === 'Discount')) {
          return null;
        } else {
          return {
            itemPrice: formatAmount(item.cost || item.itemPrice, (type === 'Discount' || item.type === 'Discount')),
            itemAmount: formatAmount((item.cost || item.itemAmount) * (item.quantity ?? 1), (type === 'Discount' || item.type === 'Discount')),
            itemSKU: item.sku || item.itemSKU,
            quantity: item.quantity ?? 1,
            lineNo: baseIndex + index + 1,
            isVoid: false,
            type: item.type || type,
            offerId: item.offerId
          };
        }
      }).filter(Boolean);

    lineItems.push(...mapLineItems(filteredCartItems, 'Normal'));
    lineItems.push(...mapLineItems(discountLineItems, 'Discount', lineItems.length));

    // Only add tax if there are items being returned
    if (!isReturn || (isReturn && cartItems.some(item => item.isSelectedForReturn))) {
      lineItems.push({
        itemPrice: formatAmount(getTax(pointsValue)),
        itemAmount: formatAmount(getTax(pointsValue)),
        itemSKU: 'Tax',
        quantity: 1,
        lineNo: lineItems.length + 1,
        isVoid: false,
        type: 'Tax'
      });
    }

    if (pointsValue > 0 && getPointsValue(pointsValue) > 0) {
      lineItems.push({
        itemPrice: -formatAmount(pointsValue > 0 ? getPointsValue(pointsValue) : 0),
        itemAmount: -formatAmount(pointsValue > 0 ? getPointsValue(pointsValue) : 0),
        itemSKU: 'Discount',
        quantity: 1,
        lineNo: lineItems.length + 1,
        isVoid: false,
        type: 'Discount'
      });
    }

    return lineItems;
  };

  const formatAmount = (amount = 0, isDiscount = false) => {
    if (selectedLocation?.country === 'Canada' && pointsToCad && !isDiscount) {
      return Number((amount / ((pointsToCad) / 100)).toFixed(2));
    }
    return amount;
  };

  const createTenderItems = (points = 0) => {
    const tenderItems = [];
    const pointsValue = points > 0 ? getPointsValue(points) : 0;
    const remainingAmount = totalWithDiscount - pointsValue + getTax(points);

    if (remainingAmount > 0) {
      tenderItems.push({
        type: selectedPayment,
        itemNo: 'payment',
        value: parseFloat(formatAmount(remainingAmount.toFixed(2))),
        isVoid: false
      });
    }

    return tenderItems;
  };

  const handleCompleteTransaction = async () => {
    if (isProcessing) return;

    // Don't process if no items are selected for return
    if (isReturn && !cartItems.some(item => item.isSelectedForReturn)) {
      showToast.error('Please select at least one item to return');
      return;
    }
    if (isReturn && cartItems.some(item => item.isSelectedForReturn)) {

      // Need to write cancel and write accrual for others with past date
      const cancellation = await cancelActivty({
        activityId: returnOrderId,
        value: value,
        selectedLocation,
        loyaltyId,
        tenderItems: [],
        channelType: channelType,
      });

    }

    try {
      setIsProcessing(true);
      showToast.info('Processing your transaction...');

      await getAccrualPoints(true, points);
      await refetchMemberData();
      dispatch(clearCart());
      showToast.success('Transaction completed successfully!');
      navigate('/purchase-history', { replace: true });
    } catch (error) {
      console.error('Error completing transaction:', error);
      showToast.error('Failed to complete transaction. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const getOffers = (reprice) => {
    if (!reprice?.bestOffers) {
      return [];
    }

    const mappedOffers = reprice.bestOffers.map((offer) => {
      let value = null;

      if (offer.discount) {
        value = -offer.discount;
      } else if (offer.eligibleSKUs.length === 0) {
        const discountItem = reprice.repricedTicket.lineItems.find(
          (item) => item.type === "Discount" && item.targetedItems?.includes(-1)
        );
        if (discountItem) {
          value = discountItem.itemAmount;
        }
      } else {
        const sku = offer.eligibleSKUs[0];
        const lineNo = reprice.repricedTicket.lineItems.find(
          (item) => item.itemSKU === sku
        )?.lineNo;

        if (lineNo !== undefined) {
          const discountItem = reprice.repricedTicket.lineItems.find(
            (item) =>
              item.type === "Discount" &&
              item.targetedItems?.includes(lineNo) &&
              item.itemSKU !== 'Discount'
          );
          if (discountItem) {
            value = discountItem.itemAmount;
          }
        }
      }

      return { ...offer, value: value };
    });
    return mappedOffers;
  };

  const getRepriceForLineItems = async (persist = false, pointsValue = 0) => {
    if (!cartItems?.length) {
      return;
    }

    try {
      const repriceTicket = await createActivity({
        type: "Reprice Ticket",
        persist,
        loyaltyId,
        lineItems: createLineItems(pointsValue),
        tenderItems: createTenderItems(pointsValue),
        selectedLocation,
        channelType,
        points: pointsValue
      });
      const mappedOffersData = getOffers(repriceTicket.data ?? []);
      setBestOffers(mappedOffersData);

      setDiscountLineItems(
        repriceTicket.data.repricedTicket?.lineItems.filter(
          (lineItem) => lineItem.type === 'Discount'
        ) ?? []
      );
      setRepricedTicket(repriceTicket.data);
    } catch (error) {
      console.error('Error getting reprice ticket:', error);
      showToast.error('Failed to calculate discounts');
    }
  };

  const getAccrualPoints = async (persist = false, pointsVal = 0) => {
    try {
      const repricedLineItems = bestOffers?.length ? repricedTicket.repricedTicket.lineItems.map(a => {
        return a.itemSKU !== 'Tax' ? a : {
          ...a, itemPrice: getTax(pointsVal),
          itemAmount: getTax(pointsVal)
        };
      }) : createLineItems(pointsVal);
      const response = await createActivity({
        type: "Accrual",
        persist,
        loyaltyId,
        lineItems: repricedLineItems,
        tenderItems: createTenderItems(pointsVal),
        bestOffers,
        selectedLocation,
        channelType,
        points: pointsVal,
        date: (persist && isReturn) ? returnDate : new Date().toISOString()
      });
      setEarnSummary(response.data?.earnSummary ?? {});

    } catch (error) {
      console.error('Error getting accrual points:', error);
      throw error;
    }
  };

  const handleQuantityChange = (item, quantity) => {
    dispatch(updateQuantity({ ...item, quantity }));
    setQuantityToggle(!quantityToggle);
  };

  const handlePointsChange = (pointsValue) => {
    setPointsToUse(pointsValue);
  };

  const handlePointsChangeEnd = (event = 0) => {
    if (subTotalAmount !== 0) {
      setPoints(event);
      setPointsToUse(event);
      getRepriceForLineItems(false, event);
    } else {
      setPoints(0);
      setPointsToUse(0);
      getRepriceForLineItems(false, 0);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">Your Shopping Bag is Empty</h1>
        <Button variant="primary" onClick={() => navigate('/products')}>
          Continue Shopping
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <PageHeader
        title={isReturn ? "Return Items" : "Shopping Bag"}
        description={isReturn ? "Select items to return" : `${cartItems.length} items in your bag`}
      />

      {selectedLocation && !selectedLocation.city && (
        <div className="mb-2">
          <label className="flex items-center space-x-4">
            <span>Channel Type:</span>
            <div className="space-x-4">
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  value="Web"
                  checked={channelType === 'Web'}
                  onChange={(e) => setChannelType(e.target.value)}
                  className="form-radio"
                />
                <span className="ml-2">Web</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  value="App"
                  checked={channelType === 'App'}
                  onChange={(e) => setChannelType(e.target.value)}
                  className="form-radio"
                />
                <span className="ml-2">APP</span>
              </label>
            </div>
          </label>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map(item => (
            <CartItem
              key={item.sku}
              item={item}
              isReturnMode={isReturn}
              onQuantityChange={handleQuantityChange}
              onRemove={(item) => dispatch(removeFromCart(item))}
            />
          ))}
        </div>

        <OrderSummary
          subtotal={isReturn ? returnAmount : subTotalAmount}
          bestOffers={bestOffers}
          earnSummary={earnSummary}
          pointsToUse={pointsToUse}
          onPointsChange={handlePointsChange}
          onPointsChangeEnd={handlePointsChangeEnd}
          maxPoints={maxPointsVal}
          pointsValue={getPointsValue()}
          quantityToggle={quantityToggle}
          selectedLocation={selectedLocation}
          pointsToCad={pointsToCad}
          onCompleteTransaction={handleCompleteTransaction}
          isProcessing={isProcessing}
          selectedPayment={selectedPayment}
          onPaymentMethodChange={setSelectedPayment}
          paymentMethods={paymentMethods}
          isReturn={isReturn}
        />
      </div>
    </div>
  );
}