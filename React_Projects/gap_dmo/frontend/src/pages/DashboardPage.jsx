import React, { useContext, useEffect, useState } from 'react';
import { LoyaltyContext } from '../App';
import { useMemberData } from '../hooks/useMemberData';
import { useStreaks } from '../hooks/useStreaks';
import { usePolicies } from '../hooks/usePolicies';
import { StreaksWidget } from '../components/shared/StreaksWidget';
import { MemberSection } from '../components/dashboard/MemberSection';
import { StatusWidget } from '../components/dashboard/StatusWidget';
import { prService } from '../services/prService';
import { WidgetLoader } from '../components/dashboard/WidgetLoader';

const gapBlue = "#0076bd";

export function DashboardPage() {
  const { loyaltyId } = useContext(LoyaltyContext);
  const { memberData } = useMemberData(loyaltyId);
  const { streaks, isLoading: isStreakLoading = true, refetch: refetchStreaks } = useStreaks(loyaltyId);
  const { tierPolicies } = usePolicies();
  const [tierStatus, setTierStatus] = useState();
  const [loading, setLoading] = useState(true);
  const [widgets, setWidgets] = useState([]);
  const widgetCoupons = ['GGR Elite Status', 'Athleta Status'];

  useEffect(() => {
    const tierStatusMap = tierPolicies.map((tier) => {
      return { ...tier, status: memberData?.tiers.find((mt) => mt.name === tier.name)?.level.name }
    })
    setTierStatus(tierStatusMap)
  }, [tierPolicies, memberData]);

  useEffect(() => {
    const loadWidgets = async () => {
      try {
        setLoading(true);
        const widgetPromises = widgetCoupons.map(couponName =>
          prService(couponName, loyaltyId)
        );
        const responses = await Promise.all(widgetPromises);
        setWidgets(responses.map((response) => response.data));
      } catch (err) {
        console.error('Failed to load Tier benefits');
      } finally {
        setLoading(false);
      }
    };

    loadWidgets();
  }, [loyaltyId]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Member Info Column */}
      <div className="lg:col-span-1">
        <MemberSection memberData={memberData} tierStatus={tierStatus} />
      </div>

      {/* Status Widgets and Streaks Column */}
      <div className="lg:col-span-3 space-y-6">
        {/* Status Widgets */}
        {!loading && widgets.length ? (
          <div className="grid grid-cols-2 md:grid-cols-2 gap-6">
            {widgets.map((widget, index) => (
              < StatusWidget
                key={index}
                title={widgetCoupons[index]}
                data={widget}
                primaryColor={gapBlue}
              />
            ))}
          </div>) :
          (
            <div className="grid grid-cols-2 md:grid-cols-2 gap-6">
              {[1, 2].map((item) => (
                <WidgetLoader key={item}></WidgetLoader>
              ))}
            </div>
          )}

        {/* Streaks Widget */}
        <StreaksWidget
          streaks={streaks}
          onRefresh={refetchStreaks}
          isLoading={isStreakLoading}
          error={null}
          loyaltyId={loyaltyId}
        />
      </div>
    </div>
  );
}