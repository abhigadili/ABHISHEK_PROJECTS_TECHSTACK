import React, { useEffect, useContext, useState } from 'react';
import { fetchPreference, fetchMemberPreferences } from "../../services/preferenceService";
import { showToast } from '../../components/shared/Toast';
import { LoyaltyContext } from "../../App";
import { Card } from '../shared/Card';
import { Button } from '../shared/Button';
import ApiClient from '../../services/apiClient';
import { RCX_API_URL } from '../../config';
import { useMemberData } from '../../hooks/useMemberData';

export function Interests() {
  const { loyaltyId } = useContext(LoyaltyContext);
  const { memberData } = useMemberData(loyaltyId);
  const [preferences, setPreferences] = useState([]);
  const [memberPreferences, setMemberPreferences] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if(memberData){
      loadPreferences();
    }
  }, [loyaltyId]);

  const loadPreferences = async () => {
    try {
      setLoading(true);
      const [preferenceResponse, memberPreferenceResponse] = await Promise.all([
        fetchPreference(),
        fetchMemberPreferences(memberData?.memberId)
      ]);
      setPreferences(preferenceResponse);
      setMemberPreferences(memberPreferenceResponse);
    } catch (err) {
      console.error('Failed to load Preferences');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSetPreference = async (preference, preferenceType) => {
    try {
      setLoading(true);
      await ApiClient.post(`${RCX_API_URL}/api/v1/activity`, {
        type: preferenceType === 'add' ? 'Add Preference' : 'Remove Preference',
        loyaltyID: loyaltyId,
        srcChannelID: "Corporate",
        srcChannelType: "Web",
        date: new Date().toISOString(),
        couponCode: preference.label,
        ext: preferenceType === 'add' ? { preferenceValue: "Yes" } : undefined
      });
      await loadPreferences();
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error('Error submitting survey:', error);
    }
  };

  const isActive = (preferenceLabel) => {
    return memberPreferences.some((preference) => preference.name === preferenceLabel && preference.value === 'Yes');
  }

  if (loading) {
    return <div className="text-center py-8">Loading Interests...</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 p-6">
      {!loading &&  preferences.map((preference) => (
        <Card key={preference._id} className="flex flex-col items-center h-full">
          <div className="p-6 flex-1 text-center w-full">
            <div className="flex justify-center mb-6">
              <img
                src="/logo.svg"
                alt="Gap Logo"
                className="w-24 h-24"
              />
            </div>
            <h3 className="text-xl font-bold mb-4">{preference.label}</h3>
            <div className="flex-grow"></div>
          </div>
          <div className="p-4 border-t border-gray-200 w-full mt-auto">
            {isActive(preference.label) ? (
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => handleSetPreference(preference, 'remove')}
              >
                Deactivate
              </Button>
            ) : (
              <Button
                variant="primary"
                className="w-full"
                onClick={() => handleSetPreference(preference, 'add')}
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