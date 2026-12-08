import React, { useState, useEffect, useContext } from 'react';
import { LoyaltyContext } from '../../App';
import { useMemberData } from '../../hooks/useMemberData';
import { fetchSegments, activateSegment, deactivateSegment, fetchMemberSegments } from '../../services/segmentService';
import { Card } from '../shared/Card';
import { Button } from '../shared/Button';

export function ClippableCoupons() {
  const { loyaltyId } = useContext(LoyaltyContext);
  const { memberData } = useMemberData(loyaltyId);
  const [segments, setSegments] = useState([]);
  const [memberSegments, setMemberSegments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadSegments = async () => {
      try {
        setLoading(true);
        const [segmentsResponse, memberSegmentsResponse] = await Promise.all([
          fetchSegments(),
          fetchMemberSegments(memberData.memberId)
        ]);
        setSegments(segmentsResponse);
        setMemberSegments(memberSegmentsResponse);
      } catch (err) {
        setError('Failed to load coupons');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadSegments();
  }, [loyaltyId]);

  const handleActivate = async (segmentId) => {
    try {
      await activateSegment(memberData.memberId, segmentId);
      // Refresh segments after activation
      const response = await fetchMemberSegments(memberData.memberId);
      setMemberSegments(response);
    } catch (err) {
      console.error('Failed to activate coupon:', err);
    }
  };

  const handleDeactivate = async (segmentId) => {
    try {
      const segment = memberSegments.find(x => x.segment === segmentId);
      await deactivateSegment(segment._id);
      // Refresh segments after deactivation
      const response = await fetchMemberSegments(memberData.memberId);
      setMemberSegments(response);
    } catch (err) {
      console.error('Failed to deactivate coupon:', err);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading coupons...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-600">{error}</div>;
  }

  const isActive = (segmentId) => {
    return memberSegments.some((segment) => segment.segment === segmentId);
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {segments.map((segment) => (
        <Card key={segment._id} className="flex flex-col">
          <div className="p-6 flex-1">
            <div className="flex justify-center mb-4">
              <img
                src="/logo.svg"
                alt={segment.name}
                className="w-24 h-24"
              />
            </div>
            <h3 className="text-xl font-bold mb-2">{segment.name}</h3>
            <p className="text-gray-600 mb-4">{segment.description}</p>
          </div>
          <div className="p-4 border-t border-gray-200">
            {isActive(segment._id) ? (
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => handleDeactivate(segment._id)}
              >
                Deactivate
              </Button>
            ) : (
              <Button
                variant="primary"
                className="w-full"
                onClick={() => handleActivate(segment._id)}
              >
                Activate
              </Button>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}