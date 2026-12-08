import { useState } from 'react';
import { FBTransaction, Reservation } from '../types';
import { formatCurrency } from '../utils/calculations';
import ChooseFolio from './ChooseFolio';
import POSInterface from './POSInterface';

interface FBPurchaseFormProps {
  onAddFBTransaction: (folioId: string, transaction: any) => void;
}

export default function FBPurchaseForm({ onAddFBTransaction }: FBPurchaseFormProps) {
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [transactionComplete, setTransactionComplete] = useState(false);
  const [lastTransactionAmount, setLastTransactionAmount] = useState(0);
  const [lastPaymentType, setLastPaymentType] = useState<'room' | 'direct'>('room');

  const handleTransaction = (transaction: FBTransaction) => {
    onAddFBTransaction(selectedReservation?.folioId ?? '', transaction);
    setLastTransactionAmount(transaction.finalTotal);
    setLastPaymentType(transaction.paymentType);
    setTransactionComplete(true);

    setTimeout(() => {
      setTransactionComplete(false);
    }, 3000);
  };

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
      <POSInterface
        onSubmit={handleTransaction}
        selectedReservation={selectedReservation}
      />
    </div>
  );
}
