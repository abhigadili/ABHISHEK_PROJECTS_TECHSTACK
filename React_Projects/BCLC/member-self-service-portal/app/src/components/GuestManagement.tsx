import { Calendar, ChevronDown, ChevronUp, CreditCard, Hash, User } from 'lucide-react';
import React, { useEffect } from 'react';
import { IEarnSummary, KeyValue, Reservation } from '../types';
import { formatCurrency } from '../utils/calculations';
import { formatDate } from '../utils/dateUtils';
import FolioDetails from './FolioDetails';

interface GuestManagementProps {
  reservations: Reservation[];
  earnSummary: IEarnSummary;
  onCheckIn: (folioId: string, pointsConversionRate: number) => void;
  onCheckOut: (folioId: string, pointsToApply: number, purse: string) => void;
  onReprice: (folioId: string, selectedPurse: string) => void;
  reprice: any;
  memberPurses: any[];
  offers: any;
  pointsConversionRate: number;
  onAccrual: (pointsToApply: number, purse: string) => void
}

export default function GuestManagement({
  reservations,
  earnSummary,
  onCheckIn,
  onCheckOut,
  onReprice,
  offers,
  pointsConversionRate,
  onAccrual,
  memberPurses
}: GuestManagementProps) {

  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const [pointsToApply, setPointsToApply] = React.useState<number | null>(null);
  const [selectedPurse, setSelectedPurse] = React.useState<any>();
  const [purses, setPurses] = React.useState<KeyValue[]>([]);
  const [hasPointsError, setHasPointsError] = React.useState<boolean>(false);

  useEffect(() => {
    if (expandedId && pointsToApply && pointsToApply >= 200 && pointsToApply <= (purses.find((purse) => purse.key === selectedPurse)?.value ?? 0)) {
      onAccrual(pointsToApply || 0, selectedPurse);
    }
  }, [pointsToApply]);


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
  }, [memberPurses])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'reserved':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'checked-in':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'checked-out':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };


  if (reservations.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No reservations found. Create a new reservation to get started.
      </div>
    );
  }

  const handlePointsApplied = (data: any) => {
    setSelectedPurse(data.purse);
    setPointsToApply(data.points);
    setHasPointsError(data.hasError);
  }

  const handleExpandCollapse = (folioId: string, isExpanded: boolean, reservation: Reservation) => {
    if (!isExpanded) {
      setPointsToApply(0);
    }
    setExpandedId(isExpanded ? null : folioId);
    if (reservation.status !== 'checked-out' && !isExpanded) {
      onReprice(folioId, selectedPurse);
    }

  }

  return (
    <div className="space-y-4">
      {reservations.map((reservation) => {
        const isExpanded = expandedId === reservation.folioId;
        const room = { roomRate: reservation.room.cost, tax: 10 }; // Example room data

        return (
          <div
            key={reservation.folioId}
            className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
          >
            {/* Header - Always visible */}
            <div
              onClick={() => handleExpandCollapse(reservation.folioId, isExpanded, reservation)}
              className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
            >
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0">
                  <User className="h-6 w-6 text-gray-400" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-lg font-medium text-gray-900">
                      {reservation.firstName} {reservation.lastName}
                    </h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(reservation.status)}`}>
                      {reservation.status}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center">
                      <Hash className="h-4 w-4 mr-1" />
                      {reservation.folioId}
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {formatDate(reservation.checkIn)} - {formatDate(reservation.checkOut)}
                    </div>
                    {reservation.loyaltyNumber && (
                      <div className="flex items-center">
                        <CreditCard className="h-4 w-4 mr-1" />
                        {reservation.loyaltyNumber}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-lg font-medium text-gray-900">
                  {formatCurrency(reservation.finalAmount)}
                </span>
                {isExpanded ? (
                  <ChevronUp className="h-5 w-5 text-gray-400" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-gray-400" />
                )}
              </div>
            </div>

            {/* Expanded Content */}
            {isExpanded && (
              <div className="border-t border-gray-200 p-4 space-y-4">
                <FolioDetails
                  reservation={reservation}
                  checkIn={reservation.checkIn}
                  checkOut={reservation.checkOut}
                  memberPurses={memberPurses}
                  pointsConversionRate={pointsConversionRate}
                  roomRate={room.roomRate}
                  tax={room.tax}
                  fbTransactions={reservation.fbTransactions}
                  spaTransactions={reservation.spaTransactions}
                  roomEarnSummary={reservation.earnSummary ?? earnSummary}
                  roomOffers={reservation.offers ?? offers}
                  appliedPoints={handlePointsApplied}
                />


                {reservation.status === 'reserved' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onCheckIn(reservation.folioId, pointsConversionRate);
                    }}
                    className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-200"
                  >
                    Check In
                  </button>
                )}


                {reservation.status === 'checked-in' && (<button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCheckOut(reservation.folioId, pointsToApply || 0, selectedPurse);
                  }}
                  disabled={hasPointsError}
                  className={`w-full px-4 py-2 rounded-lg transition-colors duration-200 ${
                    hasPointsError 
                      ? 'bg-gray-400 text-gray-200 cursor-not-allowed' 
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  Check Out
                </button>)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
