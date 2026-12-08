import React, { useState, useEffect, useContext } from 'react';
import { LoyaltyContext } from '../../App';
import { prService } from '../../services/prService';
import { Card } from '../shared/Card';
import { Gift, Award, CreditCard, ShoppingBag, Percent, Clock } from 'lucide-react';

const benefitIcons = {
  points: Gift,
  tier: Award,
  payment: CreditCard,
  shopping: ShoppingBag,
  discount: Percent,
  time: Clock
};

export function MemberBenefits() {
  const { loyaltyId } = useContext(LoyaltyContext);
  const [benefits, setBenefits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadBenefits = async () => {
      try {
        setLoading(true);
        const response = await prService('Membership Benefits', loyaltyId);
        setBenefits(response.data?.benefits || []);
      } catch (err) {
        setError('Failed to load member benefits');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadBenefits();
  }, [loyaltyId]);

  if (loading) {
    return <div className="text-center py-8">Loading member benefits...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-600">{error}</div>;
  }

  if (!benefits.length) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">No member benefits available at this time.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Member Benefits</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {benefits.map((benefit, index) => {
          const IconComponent = benefitIcons[benefit.type] || Gift;

          return (
            <Card key={index} className="p-6">
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-black rounded-lg">
                  <IconComponent className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold mb-2">{benefit.name}</h3>
                  <p className="text-gray-600">{benefit.description}</p>
                  {benefit.terms && (
                    <p className="text-sm text-gray-500 mt-2">
                      {benefit.terms}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}