import React from 'react';
import {
  Award,
  Coins,
  CreditCard,
  Target,
  CheckCircle2,
  Star,
  Gift,
  TrendingUp,
  Wallet
} from 'lucide-react';

export function StatusWidget({ data, title, primaryColor }) {

  const getPurseDifference = (purseName) => {
    return data.purses.find(p => p.name === purseName)?.new || 0;
  };

  const renderAdditionalPurses = () => {
    if (title === "GGR Elite Status") {
      return (
        <>
          {/* Points */}
          <div className="flex justify-between items-center py-1 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600 text-sm">Points</span>
            </div>
            <span className="font-medium text-sm" style={{ color: primaryColor }}>
              {formatCurrency(getPurseDifference('Points'), "Points")}
            </span>
          </div>

          {/* CC Points */}
          <div className="flex justify-between items-center py-1 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600 text-sm">CC Points</span>
            </div>
            <span className="font-medium text-sm" style={{ color: primaryColor }}>
              {formatCurrency(getPurseDifference('CC Points'), "Points")}
            </span>
          </div>
        </>
      );
    }
    return null;
  };
  // Calculate progress percentage for the progress bar
  const progressPercentage = Math.min(100, (
    (data.tierProgress.totalSpends > data.tierProgress.nextMilestone
      ? data.tierProgress.nonLinkedBal
      : data.tierProgress.totalSpends) / data.tierProgress.nextMilestone
  ) * 100);

  // For the second widget, calculate points progress if available
  const pointsProgressPercentage = data.tierProgress.totalQualPoints && data.tierProgress.iconMilestonePoints
    ? Math.min(100, (data.tierProgress.totalQualPoints / data.tierProgress.iconMilestonePoints) * 100)
    : null;

  const formatCurrency = (value = 0, code) => {
    if (code === "USD") {
      return `$${value.toLocaleString()}`;
    }
    return value.toLocaleString();
  };

  // Get header styles based on title
  const getHeaderStyles = () => {
    if (title.toLowerCase().includes('elite')) {
      return {
        background: 'linear-gradient(135deg, #1a1a1a 0%, #333333 100%)',
        badgeBg: 'rgba(255, 255, 255, 0.15)',
        badgeBorder: 'rgba(255, 255, 255, 0.3)',
        iconColor: '#FFD700'
      };
    }
    return {
      background: 'linear-gradient(135deg, #2C5282 0%, #4299E1 100%)',
      badgeBg: 'rgba(255, 255, 255, 0.15)',
      badgeBorder: 'rgba(255, 255, 255, 0.3)',
      iconColor: '#FFFFFF'
    };
  };

  const headerStyles = getHeaderStyles();

  // Get icon based on title
  const getTitleIcon = () => {
    if (title.toLowerCase().includes('elite')) {
      return <Award className="w-5 h-5" style={{ color: headerStyles.iconColor }} />;
    }
    return <Star className="w-5 h-5" style={{ color: headerStyles.iconColor }} />;
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden h-full flex flex-col">
      {/* Header */}
      <div className="p-6" style={{ background: headerStyles.background }}>
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            {getTitleIcon()}
            <h2 className="text-xl font-semibold text-white tracking-tight">{title}</h2>
          </div>
          <span
            className="px-4 py-1.5 rounded-full text-sm font-medium text-white backdrop-blur-sm border"
            style={{
              backgroundColor: headerStyles.badgeBg,
              borderColor: headerStyles.badgeBorder
            }}
          >
            {data.tierProgress.currentTier}
          </span>
        </div>
      </div>

      {/* Content in rows instead of columns */}
      <div className="flex flex-col flex-1">
        {/* First Row - Points Summary */}
        <div className="p-6 border-b border-gray-100 bg-gray-50/50 pt-4 pb-4">
          <div className="flex flex-col md:flex-row md:justify-between gap-6 h-[72px]">
            {/* Total Points Earned */}
            {title !== "Athleta Status" ? (
              <div className="flex-1">
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-1.5">
                  <Gift className="w-4 h-4" />
                  <span>Total Points Earned</span>
                </div>
                <div className="text-2xl font-bold tracking-tight" style={{ color: primaryColor }}>
                  {formatCurrency(getPurseDifference('Combined Points'), "Points")}
                </div>
              </div>
            ) : (
              <div className="flex-1">
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-1.5">
                  <Wallet className="w-4 h-4" />
                  <span>Qualifying Points</span>
                </div>
                <div className="text-xl font-semibold tracking-tight" style={{ color: primaryColor }}>
                  {formatCurrency(data.tierProgress.totalQualPoints || 0, "Points")}
                </div>
              </div>
            )}

            {/* Total Spend */}
            <div className="flex-1 flex flex-col items-end">
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-1.5">
                <CreditCard className="w-4 h-4" />
                <span>Total Spend</span>
              </div>
              <div className="text-xl font-semibold tracking-tight" style={{ color: primaryColor }}>
                {formatCurrency(
                  data.tierProgress.totalSpends > data.tierProgress.nextMilestone
                    ? data.tierProgress.nonLinkedBal
                    : data.tierProgress.totalSpends || 0,
                  "USD"
                )}
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div className="mt-2 min-h-[120px]">
            {renderAdditionalPurses()}
            {/* Current Tier and Tier Expiration */}
            {data.lineItems.map((item, index) => (
              <div key={index} className={`flex justify-between items-center py-1 ${index !== data.lineItems.length - 1 ? 'border-b border-gray-100' : ''}`}>
                <div className="flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-600 text-sm">{item.label}</span>
                </div>
                <span className="font-medium text-sm" style={{ color: primaryColor }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Second Row - Progress Tracking */}
        <div className="p-6 mt-auto">
          {
            data.tierProgress.currentTier === data.tierProgress.nextTier ? (
            <div className="flex items-center justify-center gap-3 py-4">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-100">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-green-600 font-semibold text-base">
                Congratulations! You've achieved the top tier!
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-700 text-sm font-medium">Spend Progress</span>
                  </div>
                  <span className="text-sm font-semibold" style={{ color: primaryColor }}>
                    {formatCurrency(
                      data.tierProgress.totalSpends > data.tierProgress.nextMilestone
                        ? data.tierProgress.nonLinkedBal
                        : data.tierProgress.totalSpends || 0,
                      "USD"
                    )} /
                    {formatCurrency(data.tierProgress.nextMilestone || 0, "USD")}
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5 mb-1">
                  <div
                    className="h-2.5 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${progressPercentage}%`, backgroundColor: primaryColor }}
                  ></div>
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>0</span>
                  <span>{formatCurrency(data.tierProgress.nextMilestone || 0, "USD")}</span>
                </div>
              </div>

              {pointsProgressPercentage !== null && (
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-700 text-sm font-medium">Points Progress</span>
                    </div>
                    <span className="text-sm font-semibold" style={{ color: primaryColor }}>
                      {formatCurrency(data.tierProgress.totalQualPoints, "Points")} /
                      {formatCurrency(data.tierProgress.iconMilestonePoints, "Points")}
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5 mb-1">
                    <div
                      className="h-2.5 rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${pointsProgressPercentage}%`, backgroundColor: primaryColor }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>0</span>
                    <span>{formatCurrency(data.tierProgress.iconMilestonePoints, "Points")}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}