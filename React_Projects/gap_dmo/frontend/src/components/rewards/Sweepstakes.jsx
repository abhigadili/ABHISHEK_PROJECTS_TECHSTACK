import React, { useContext, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { LoyaltyContext } from '../../App';
import ApiClient from '../../services/apiClient';
import { RCX_API_URL } from '../../config';
import { useMemberData } from '../../hooks/useMemberData';

export function Sweepstakes() {
    const { loyaltyId } = useContext(LoyaltyContext);
    const [status, setStatus] = useState();

    const [showSweepstakesPopup, setShowSweepstakesPopup] = useState(false);
    ('here', showSweepstakesPopup, status)
    const { memberData, refetch: refetchMemberData } = useMemberData(loyaltyId);

    const pointsBalance =
        memberData?.purses?.find((p) => p.name === 'Points')?.availBalance || 0;

    useEffect(() => {
        const fetchData = async () => {
            await refetchMemberData();
            setStatus('');
        };
        if (status) {
            fetchData();
        }
    }, [showSweepstakesPopup]);

    const handleSubmit = async () => {

        const response = await ApiClient.post(`${RCX_API_URL}/api/v1/activity`, {
            "type": "Sweepstakes",
            "date": new Date().toISOString(),
            "srcChannelType": "Web",
            "loyaltyID": loyaltyId,
            "couponCode": 'DISNEYLAND_TRIP_SWEEPSTAKE',
        });
        if (response.data.sweepStakesPoints > 0) {
            setStatus('won');
        } else {
            setStatus('lost');

        }
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="p-6 text-center">
                <img
                    src="/logo.svg"
                    alt="Logo"
                    className="w-32 h-32 mx-auto mb-4"
                />
                <h2 className="text-xl font-bold mb-2">Win a Disneyland Trip for 4!</h2>
                <p className="text-gray-600 mb-4">Spend 200 points for a chance to win</p>
                <p className="text-sm text-gray-500 mb-4">Expires 11/10/2025</p>
                <Button
                    variant="primary"
                    className="w-full"
                    onClick={() => setShowSweepstakesPopup(true)}
                    disabled={pointsBalance < 200}
                >
                    Participate Now
                </Button>
            </Card>


            {showSweepstakesPopup && !status && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 max-w-md w-full mx-4">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">Win Disneyland Trip for 4 for Just 200!</h2>
                            <button
                                onClick={() => setShowSweepstakesPopup(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>
                        <div className="text-center mb-6">
                            <img
                                src="/logo.svg"
                                alt="Wheel of Fortune"
                                className="w-48 h-48 mx-auto mb-4"
                            />
                            <p className="text-gray-600 mb-4">
                                Enter for a Chance to Win Disneyland Trip for 4 by Redeeming Just 200 Points!
                            </p>
                        </div>
                        <div className="flex space-x-4">
                            <Button
                                variant="secondary"
                                className="flex-1"
                                onClick={() => setShowSweepstakesPopup(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                className="flex-1"
                                onClick={() => {
                                    handleSubmit();
                                }}
                            >
                                Submit
                            </Button>
                        </div>
                    </div>
                </div>
            )}
            {showSweepstakesPopup && status && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    {status === 'won' ? (
                        <div className="bg-white p-6 max-w-md w-full mx-4">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-bold">Win Disneyland Trip for 4 for Just 200!</h2>
                                <button
                                    onClick={() => setShowSweepstakesPopup(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <X className="h-6 w-6" />
                                </button>
                            </div>
                            <div className="text-center mb-6">
                                <img
                                    src="/logo.svg"
                                    alt="Wheel of Fortune"
                                    className="w-48 h-48 mx-auto mb-4"
                                />
                                <p className="text-gray-600 mb-4">
                                    Congratulations!
                                </p>
                                <p>You have won Disneyland Trip for 4</p>
                            </div>
                            <div className="flex space-x-4">
                                <Button
                                    variant="primary"
                                    className="flex-1"
                                    onClick={() => setShowSweepstakesPopup(false)}
                                >
                                    Close
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white p-6 max-w-md w-full mx-4">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-bold">Win Disneyland Trip for 4 for Just 200!</h2>
                                <button
                                    onClick={() => setShowSweepstakesPopup(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <X className="h-6 w-6" />
                                </button>
                            </div>
                            <div className="text-center mb-6">
                                <img
                                    src="/logo.svg"
                                    alt="Wheel of Fortune"
                                    className="w-48 h-48 mx-auto mb-4"
                                />
                                <p>We appreciate your entry, we regret to inform you that you were not selected as one of the winners this time.</p>
                            </div>
                            <div className="flex space-x-4">
                                <Button
                                    variant="primary"
                                    className="flex-1"
                                    onClick={() => setShowSweepstakesPopup(false)}
                                >
                                    Close
                                </Button>
                            </div>
                        </div>

                    )}
                </div>
            )}
        </div>
    )
}