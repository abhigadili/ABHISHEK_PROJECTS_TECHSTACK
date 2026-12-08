import React, { useEffect } from 'react';
import { formatCurrency } from '../../utils/formatter';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import BestOffer from '../shared/BestOffer';
import EarnSummary from '../shared/Earnsummary';
import { PointsSection } from './PointsSection';

export function OrderSummary({
  subtotal,
  bestOffers,
  earnSummary,
  pointsToUse,
  onPointsChange,
  onPointsChangeEnd,
  maxPoints,
  pointsValue,
  selectedLocation,
  pointsToCad,
  onCompleteTransaction,
  isProcessing,
  quantityToggle,
  selectedPayment,
  onPaymentMethodChange,
  paymentMethods,
  isReturn,
  onFinalTotalChange
}) {
  const discountAmount = bestOffers.reduce((prev, curr) => {
    if (selectedLocation?.country === 'Canada' && pointsToCad) {
      return prev + (-(curr.discount) || curr.value) * ((pointsToCad) / 100);
    }
    return prev + (-(curr.discount) || curr.value);
  }, 0);
  const subtotalAfterDiscount = subtotal + discountAmount;
  const taxAmount = (subtotalAfterDiscount - pointsValue) * 0.10; // 10% tax
  const totalBeforePoints = subtotalAfterDiscount + taxAmount;
  const finalTotal = totalBeforePoints - pointsValue;

  useEffect(() => {
    if (onFinalTotalChange) {
      onFinalTotalChange(finalTotal);
    }
  }, [finalTotal, onFinalTotalChange]);

  useEffect(() => {
    if (pointsToUse > 0) {
      onPointsChangeEnd(Math.min(pointsToUse ,maxPoints));
    }
  }, [quantityToggle, maxPoints])

  return (
    <Card className="p-6 h-fit">
      <div className="lg:col-span-2">
        <h3 className="font-medium mb-2">Select Payment Method</h3>
        <select
          value={selectedPayment}
          onChange={(e) => onPaymentMethodChange(e.target.value)}
          disabled={isReturn}
          className="form-select bg-white w-full p-2 border border-gray-300 rounded-md"
        >
          {paymentMethods.map((method) => (
            <option key={method.id} value={method.value}>
              {method.name}
            </option>
          ))}
        </select>
      </div>

      <h2 className="text-xl font-bold mb-6 mt-6">Order Summary</h2>

      <div className="space-y-4 mb-6">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>
            {selectedLocation?.country === 'Canada' && pointsToCad ? (
              <div>
                CA{formatCurrency(subtotal / ((pointsToCad) / 100))}

                <span className="ml-2 text-sm text-gray-500">
                  (USD {formatCurrency(subtotal)})
                </span>
              </div>
            ) : (
              formatCurrency(subtotal)
            )}
          </span>
        </div>

        <BestOffer offers={bestOffers} />

        <div className="flex justify-between">
          <span>Tax (10%)</span>
          <span>
            {selectedLocation?.country === 'Canada' && pointsToCad ? (
              <div>
                CA{formatCurrency(taxAmount / ((pointsToCad) / 100))}

                <span className="ml-2 text-sm text-gray-500">
                  (USD {formatCurrency(taxAmount)})
                </span>
              </div>
            ) : (
              formatCurrency(taxAmount)
            )}
          </span>
        </div>

        <PointsSection
          pointsToUse={pointsToUse}
          onPointsChange={onPointsChange}
          onPointsChangeEnd={onPointsChangeEnd}
          maxPoints={maxPoints}
          pointsValue={pointsValue}
          conversionRate={selectedLocation?.country === 'Canada' ? pointsToCad : null}
        />

        <div className="flex justify-between font-bold text-lg pt-4 border-t">
          <span>Total</span>
          <span>
            {selectedLocation?.country === 'Canada' && pointsToCad ? (
              <div>
                CA{formatCurrency(finalTotal / ((pointsToCad) / 100))}

                <span className="ml-2 text-sm text-gray-500">
                  (USD {formatCurrency(finalTotal)})
                </span>
              </div>
            ) : (
              formatCurrency(finalTotal)
            )}
          </span>
        </div>
      </div>

      <EarnSummary earnSummary={earnSummary} />
      <Button
        variant="primary"
        className="w-full mt-2"
        onClick={onCompleteTransaction}
        disabled={isProcessing}
      >
        {isProcessing ? 'Processing...' : 'Complete Transaction'}
      </Button>
    </Card>
  );
}