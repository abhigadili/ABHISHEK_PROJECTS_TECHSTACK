import React, { useState, useContext } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Card } from '../shared/Card';
import { Button } from '../shared/Button';
import { LineItemsTable } from './LineItemsTable';
import { formatCurrency } from '../../utils/formatter';
import { LoyaltyContext } from '../../App';
import { useMemberData } from '../../hooks/useMemberData';

export function PurchaseHistoryItem({ activity }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { loyaltyId } = useContext(LoyaltyContext);
  const { refetch: refetchMemberData } = useMemberData(loyaltyId);

  const isAccrual = activity.type === 'Accrual';
  const date = new Date(activity.date).toLocaleDateString();

  const handleReturn = async () => {
    try {
      // Implement return logic here
      await refetchMemberData(); // Refresh member data after return
    } catch (error) {
      console.error('Error processing return:', error);
    }
  };

  return (
    <Card className="mb-4">
      <div
        className="p-4 cursor-pointer flex justify-between items-center"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div>
          <p className="font-medium">{activity.type}</p>
          <p className="text-sm text-secondary-500">{date}</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-medium">{formatCurrency(activity.value)}</span>
          {isExpanded ? (
            <ChevronUp className="h-5 w-5" />
          ) : (
            <ChevronDown className="h-5 w-5" />
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-secondary-200 p-4">
          <LineItemsTable items={activity.lineItems} />

          {isAccrual && (
            <div className="mt-4 flex justify-end">
              <Button
                variant="secondary"
                onClick={handleReturn}
              >
                Return
              </Button>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}