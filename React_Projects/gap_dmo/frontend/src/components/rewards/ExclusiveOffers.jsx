import React, { useState, useEffect, useContext } from 'react';
import { LoyaltyContext } from '../../App';
import { useMemberData } from '../../hooks/useMemberData';
import { fetchMemberOffers } from '../../services/offerService';
import { Card } from '../shared/Card';

export function ExclusiveOffers() {
  const { loyaltyId } = useContext(LoyaltyContext);
  const { memberData } = useMemberData(loyaltyId);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadOffers = async () => {
      if (!memberData?.memberId) return;

      try {
        setLoading(true);
        const response = await fetchMemberOffers(memberData.memberId);
        setOffers(response);
      } catch (err) {
        setError('Failed to load offers');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadOffers();
  }, [memberData]);

  if (loading) {
    return <div className="text-center py-8">Loading offers...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-600">{error}</div>;
  }

  if (!offers.length) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">No exclusive offers available at this time.</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-bold mb-6">Available offers ({offers.length})</h2>
      <div className="grid grid-cols-2 gap-4">
        {offers.map((offer) => (
          <Card key={offer._id} className="p-4">
            <div className="flex items-center space-x-4">
              <img
                src="/logo.svg"
                alt={offer.name}
                className="w-16 h-16"
              />
              <div className="flex-1">
                <h3 className="text-lg font-bold">{offer.name}</h3>
                <p className="text-gray-600">{offer.desc}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}