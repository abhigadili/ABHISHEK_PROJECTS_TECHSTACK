import React from 'react';
import { Crown, Target, Clock, Gift, CheckCircle, Hourglass } from 'lucide-react';
import { formatNumber } from '../../utils/formatter';
import { useCountdown } from '../../hooks/useCountdown';
import { StatusItem } from './StatusItem';

export function StreakCard({ streakData }) {
    const expiryDate = React.useMemo(() => {
        if (!streakData.streak.timeLimit) return undefined;
        const startDate = new Date(streakData.streak.startedAt);
        return new Date(
            startDate.getTime() + streakData.streak.timeLimit * 60 * 1000
        ).toISOString();
    }, [streakData.streak.startedAt, streakData.streak.timeLimit]);

    const timeLeft = useCountdown(expiryDate);
    const completedGoals = streakData.goals.filter(g => g.status === 'Complete').length;

    return (
        <div>
            <div className="grid grid-cols-5 divide-x divide-secondary-200">
                {/* Left Column - Goals (60%) */}
                <div className="col-span-3 p-2">
                    <div className="space-y-6">
                        <div className="flex items-center space-x-3">
                            <div className="py-2 px-3 bg-primary-50 rounded-lg">
                                <Crown className="h-5 w-5 text-primary-600" />
                            </div>
                            <h3 className="text-lg font-semibold text-secondary-900">
                                {streakData.streak.name}
                            </h3>
                        </div>

                        <div className="space-y-3">
                            {streakData.goals.map((goal, index) => (
                                <GoalCard key={index} goal={goal} />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column - Status Info (40%) */}
                <div className="col-span-2 p-3">
                    <div className="space-y-6">
                        {/* Challenge Description */}
                        <div className="bg-secondary-50/50 rounded-lg p-4 border border-secondary-100">
                            <p className="text-base text-secondary-600">
                                {streakData.streak.desc}
                            </p>
                        </div>

                        {/* Status Info */}
                        <div className="space-y-4">
                            <StatusItem
                                icon={<div className={`h-2.5 w-2.5 rounded-full ${streakData.streak.status === 'Active' ? 'bg-green-500' : 'bg-blue-500'}`}></div>}
                                label="Status"
                                value={streakData.streak.status}
                            />

                            <StatusItem
                                icon={<Target className="h-5 w-5 text-primary-600" />}
                                label="Progress"
                                value={`${completedGoals}/${streakData.goals.length} Goals`}
                            />

                            {streakData.streak.status === 'Active' && timeLeft && (
                                <StatusItem
                                    icon={<Hourglass className="h-5 w-5 text-primary-600" />}
                                    label="Time Remaining"
                                    value={timeLeft}
                                    valueClass="font-mono"
                                />
                            )}
                        </div>

                        {/* Final Reward */}
                        {streakData.streak.rewards && streakData.streak.rewards.length > 0 && (
                            <div className="bg-primary-50 rounded-lg p-4 border border-primary-100">
                                <div className="space-y-2">
                                    <div className="flex items-center space-x-2">
                                        <Gift className="h-5 w-5 text-primary-600" />
                                        <h4 className="text-base font-medium text-primary-900">
                                            Challenge Reward
                                        </h4>
                                    </div>
                                    <p className="text-sm text-primary-700">
                                        {streakData.streak.rewards[0].name}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Winnings */}
                        {streakData.streak.winnings && (
                            <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                                <div className="space-y-2">
                                    <div className="flex items-center space-x-2">
                                        <Gift className="h-5 w-5 text-green-600" />
                                        <h4 className="text-base font-medium text-green-800">
                                            Rewards Earned
                                        </h4>
                                    </div>
                                    <p className="text-sm text-green-700">
                                        {streakData.streak.winnings}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

// Helper component to reduce nesting
function GoalCard({ goal }) {
    const progress = (goal.value / goal.target) * 100;
    const isComplete = goal.status === 'Complete';
    const hasProgress = goal.value > 0;

    return (
        <div className="rounded-lg border border-secondary-200 p-3 transition-colors duration-200 hover:border-primary-200">
            <div className="space-y-2">
                {/* Goal Header with Progress Value */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 flex-1">
                        <div className={`p-1.5 rounded-lg ${isComplete ? 'bg-primary-100' : 'bg-secondary-100'}`}>
                            {isComplete ? (
                                <CheckCircle className="h-4 w-4 text-primary-600" />
                            ) : (
                                <Clock className="h-4 w-4 text-primary-600" />
                            )}
                        </div>
                        <span className="text-sm font-medium text-secondary-900">
                            {goal.desc}
                        </span>
                    </div>
                    <span className="text-sm font-medium text-secondary-700 ml-2">
                        {goal.targetCurrency === 'USD' ? (
                            <>${formatNumber(goal.value)}/${formatNumber(goal.target)}</>
                        ) : (
                            <>{formatNumber(goal.value)}/{formatNumber(goal.target)}</>
                        )}
                    </span>
                </div>

                {/* Progress Bar */}
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
                    <div
                        className={`h-full rounded-full transition-all duration-500 ease-out ${
                            isComplete 
                                ? 'bg-[#0076bd]' 
                                : hasProgress 
                                    ? 'bg-[#0085d4]' 
                                    : 'bg-gray-200'
                        }`}
                        style={{ width: `${Math.max(progress, 1)}%` }}
                    />
                </div>

                {/* Goal Reward - More Compact */}
                {goal.rewards && goal.rewards.length > 0 && (
                    <div className="flex items-center space-x-2 px-2 py-1 bg-white rounded-md border border-secondary-100">
                        <Gift className="h-3.5 w-3.5 text-primary-500" />
                        <span className="text-xs font-medium text-primary-600">
                            {goal.rewards[0].name}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}

export default GoalCard