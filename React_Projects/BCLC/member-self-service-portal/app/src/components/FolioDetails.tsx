import React, { useEffect } from 'react';
import { FBTransaction, IEarnSummary, KeyValue, Reservation, SpaTransaction } from '../types';
import { formatCurrency, formatNumber } from '../utils/calculations';
import { formatDate } from '../utils/dateUtils';
import { getCombineEarnSummaries } from '../utils/reservationUtils';
import DiscountLineItems from './DiscountLineItems';
import EarnSummary from './EarnSummary';

interface FolioDetailsProps {
  reservation: Reservation;
  checkIn: string;
  checkOut: string;
  roomRate: number;
  pointsConversionRate: number;
  tax: number;
  memberPurses: any[];
  fbTransactions?: FBTransaction[];
  spaTransactions?: SpaTransaction[];
  roomEarnSummary: IEarnSummary;
  roomOffers: any;
  appliedPoints: (data: { points: number | null, purse: string, hasError: boolean }) => void;
}

export default function FolioDetails({
  reservation,
  checkIn,
  checkOut,
  roomRate,
  tax,
  memberPurses,
  pointsConversionRate,
  fbTransactions = [],
  spaTransactions = [],
  roomEarnSummary,
  roomOffers,
  appliedPoints,
}: FolioDetailsProps) {

  const dates: string[] = [];
  let currentDate = new Date(checkIn);
  const endDate = new Date(checkOut);

  while (currentDate < endDate) {
    dates.push(currentDate.toISOString());
    currentDate.setDate(currentDate.getDate() + 1);
  }

  const taxAmount = roomRate * (tax / 100);
  const totalPerNight = roomRate + taxAmount;

  const fbDiscount = fbTransactions.reduce((sum, transaction) => {
    const offersSum = transaction.offers?.reduce((offerSum: number, offer: any) => offerSum + offer.value, 0) || 0;
    return sum + offersSum;
  }, 0);
  const fbSubTotal = fbTransactions.reduce((sum, t) => sum + t.total, 0) - fbDiscount;
  const fbTotalTax = fbTransactions.reduce((sum, t) => sum + t.tax, 0);
  const fbTotalGratuity = fbTransactions.reduce((sum, t) => sum + t.gratuity, 0);
  const fbTotal = fbSubTotal + fbTotalTax + fbTotalGratuity;

  const spaDiscount = spaTransactions.reduce((sum, transaction) => {
    const offersSum = transaction.offers?.reduce((offerSum: number, offer: any) => offerSum + offer.value, 0) || 0;
    return sum + offersSum;
  }, 0);
  const spaSubTotal = spaTransactions.reduce((sum, t) => sum + t.total, 0) - spaDiscount;
  const spaTotalTax = spaTransactions.reduce((sum, t) => sum + t.tax, 0);
  const spaTotalGratuity = spaTransactions.reduce((sum, t) => sum + t.gratuity, 0);
  const spaTotal = spaSubTotal + spaTotalTax + spaTotalGratuity;
  const [purses, setPurses] = React.useState<KeyValue[]>([]);
  const [selectedPurse, setSelectedPurse] = React.useState<any>();
  const [pointsToApply, setPointsToApply] = React.useState<number | null>(0);

  const roomDiscount = roomOffers.reduce((prev: any, curr: any) => prev + curr.value, 0);
  const roomSubtotal = roomRate * dates.length;

  // Calculate the points discount in dollars
  const pointsDiscount = (pointsToApply ?? 0) * pointsConversionRate;

  // Apply tax AFTER points discount
  const taxableAmount = roomSubtotal + roomDiscount - pointsDiscount;
  const roomTaxTotal = taxableAmount * (tax / 100);
  const roomTotal = taxableAmount + roomTaxTotal;


  const combinedEarnSummary = getCombineEarnSummaries([roomEarnSummary, fbTransactions.map((x) => x.earnSummary).filter(Boolean), spaTransactions.map((x) => x.earnSummary).filter(Boolean)])

  const grandTotal = roomTotal + fbTotal + spaTotal;


  // Sort transactions by date
  const sortedFBTransactions = [...fbTransactions].sort((a, b) =>
    new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  const sortedSpaTransactions = [...spaTransactions].sort((a, b) =>
    new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  const displayPointsApplied = memberPurses.some((member) => member.value >= 200);

  useEffect(() => {
    setPurses(memberPurses);
    if (memberPurses.length > 0) {
      const purseStillExists = memberPurses.find(purse => purse.key === selectedPurse);
      if (!purseStillExists) {
        setSelectedPurse(memberPurses[0].key);
      } else {
        setSelectedPurse(purseStillExists.key)
      }
    }
  }, [memberPurses]);

  const getSelectedPurseValue = () => purses.find((purse) => purse.key === selectedPurse)?.value ?? 0;

  const maxPoints = Math.max(0, Math.min(roomSubtotal / pointsConversionRate, getSelectedPurseValue()));

  useEffect(() => {
    const hasError = (pointsToApply !== null && pointsToApply !== 0) &&
      (pointsToApply > maxPoints || (pointsToApply < 200 && pointsToApply > 0));

    appliedPoints({ points: pointsToApply, purse: selectedPurse, hasError });
  }, [pointsToApply, maxPoints, selectedPurse])

  return (
    <div className="space-y-2">
      {/* Room Charges */}

      {/* <div className="bg-gray-50 rounded-lg p-4 border-t border-gray-200 pt-2">
          <h3 className="font-medium text-gray-900 mb-3">Room Charges</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Room Charges Subtotal</span>
              <span>{formatCurrency(roomSubtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Room Tax Total</span>
              <span>{formatCurrency(roomTaxTotal)}</span>
            </div>
            <div className="flex justify-between text-gray-900 pt-2 font-medium">
              <span>Room Charges Total</span>
              <span>{formatCurrency(roomTotal)}</span>
            </div>
          </div>
        </div> */}

      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="font-medium text-gray-900 mb-3">Room Charges</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-600">
              <th className="text-left font-medium">Date</th>
              <th className="text-right font-medium">Room Rate</th>
              <th className="text-right font-medium">Tax ({tax}%)</th>
              <th className="text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {dates.map((date) => (
              <tr key={date} className="text-gray-700">
                <td className="py-2">{formatDate(date)}</td>
                <td className="text-right">{formatCurrency(roomRate)}</td>
                <td className="text-right">{formatCurrency(taxAmount)}</td>
                <td className="text-right">{formatCurrency(totalPerNight)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-gray-200 font-medium">
            <tr className="text-gray-600">
              <td className="pt-2">Room Charges Subtotal</td>
              <td colSpan={3} className="text-right pt-2">{formatCurrency(roomSubtotal)}</td>
            </tr>
            <tr className="text-gray-600">
              <td>Room Tax Total</td>
              <td colSpan={3} className="text-right">{formatCurrency(roomTaxTotal)}</td>
            </tr>
            <tr>
              <td colSpan={4}>
                <DiscountLineItems offers={roomOffers} />
              </td>
            </tr>
            {!!pointsToApply && pointsToApply >= 200 && (
              <tr className="text-green-600">
                <td>Points Applied</td>
                <td colSpan={3} className="text-right">-{formatCurrency(pointsDiscount)}</td>
              </tr>
            )}
            <tr className="text-gray-900">
              <td className="pt-2">Room Charges Total</td>
              <td colSpan={3} className="text-right pt-2">{formatCurrency(roomTotal)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* F&B Charges */}
      {sortedFBTransactions.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-4 border-t border-gray-200 pt-2">
          <h3 className="font-medium text-gray-900 mb-3">Food & Beverage Charges</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>F&B Subtotal</span>
              <span>{formatCurrency(fbSubTotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>F&B Tax Total</span>
              <span>{formatCurrency(fbTotalTax)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>F&B Tax Gratuity</span>
              <span>{formatCurrency(fbTotalGratuity)}</span>
            </div>
            <div className="flex justify-between text-gray-900 pt-2 font-medium">
              <span>F&B Total</span>
              <span>{formatCurrency(fbTotal)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Spa Charges */}
      {sortedSpaTransactions.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-4 border-t border-gray-200 pt-2">
          <h3 className="font-medium text-gray-900 mb-3">Spa Services</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Spa Subtotal</span>
              <span>{formatCurrency(spaSubTotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Spa Total Tax</span>
              <span>{formatCurrency(spaTotalTax)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Spa Total Gratuity</span>
              <span>{formatCurrency(spaTotalGratuity)}</span>
            </div>
            <div className="flex justify-between text-gray-900 pt-2 font-medium">
              <span>Spa Total</span>
              <span>{formatCurrency(spaTotal)}</span>
            </div>
          </div>
        </div>
      )}

      <div className="bg-gray-50 rounded-lg p-4 border-t border-gray-200 pt-2">
        <EarnSummary earnSummary={combinedEarnSummary} />
      </div>

      {reservation.status === 'checked-in' && (<>
        <div className="space-y-4 mb-2">
          <div className={`rounded-lg p-4 ${displayPointsApplied ? 'bg-blue-50' : 'bg-gray-100 opacity-60 pointer-events-none'}`}>
            <label className="block text-sm font-medium text-blue-700 mb-2">
              Apply Loyalty Points (1 point = {pointsConversionRate})
            </label>
            <div className="flex space-x-2">
              <div className="w-1/2">
                <select
                  value={selectedPurse}
                  onChange={(e) => setSelectedPurse(e.target.value)}
                  className="form-select block w-full rounded-md border-gray-300 h-10"
                >
                  {purses.map((purse) => (
                    <option key={purse.key} value={purse.key}
                      disabled={purse.value < 200}>
                      {purse.key}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Available Balance: {formatNumber(getSelectedPurseValue())}
                </p>
              </div>
              <div className="w-1/2">
                <input
                  type="number"
                  min="200"
                  max={getSelectedPurseValue()}
                  placeholder="Minimum 200 Points"
                  value={pointsToApply === 0 || pointsToApply === null ? '' : pointsToApply}
                  onChange={(e) => setPointsToApply(e.target.value === '' ? null : Number(e.target.value))}
                  className="form-input block w-full rounded-md border-gray-300 h-10"
                />
                {!!pointsToApply && pointsToApply >= 200 && (pointsToApply <= getSelectedPurseValue()) && (
                  <p className="mt-1 text-xs text-blue-600">
                    Discount: {formatCurrency(pointsToApply * pointsConversionRate)}
                  </p>
                )}
                {!!pointsToApply && pointsToApply < 200 && (
                  <p className="mt-1 text-xs text-red-600">
                    Please enter a minimum of 200 points
                  </p>
                )}
                {!!pointsToApply && pointsToApply > maxPoints && (
                  <p className="mt-1 text-xs text-red-600">
                    You can only apply upto {formatNumber(maxPoints)} points.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </>)}

      {/* Grand Total */}
      <div className="bg-blue-50 rounded-lg p-4">
        <div className="flex justify-between text-lg font-semibold text-blue-900">
          <span>Grand Total</span>
          <span>{formatCurrency(grandTotal)}</span>
        </div>
      </div>
    </div>
  );
}
