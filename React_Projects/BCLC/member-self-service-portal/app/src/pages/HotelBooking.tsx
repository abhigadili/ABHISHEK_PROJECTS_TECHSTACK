import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '../components/AppContext';
import Card from '../components/Card';
import FBPurchaseForm from '../components/FBPurchaseForm';
import GuestManagement from '../components/GuestManagement';
import ReservationForm from '../components/ReservationForm';
import SpaPurchaseForm from '../components/SpaPurchaseForm';
import { Url } from '../enums/url';
import ApiClient from '../services/api/apiClient';
import { setStoreReservations } from '../store/reducers/reservations-reducer';
import { AppDispatch, RootState } from '../store/store';
import { FBTransaction, KeyValue, Reservation, SpaTransaction } from '../types';
import { balancePayload, generateReservationNumber, getAccrualPayload, getCheckinPayload, getFBSpaPayload, getOffers, getRepricePayload } from '../utils/reservationUtils';

export default function HotelBooking() {
    const { showError, appConfig } = useAppContext();
    const [pointsConversionRate, setPointsConversionRate] = useState<number>(0);
    const { setRefresh, startLoading, completeLoading } = useAppContext();
    const member: any = useSelector((state: RootState) => state.member);
    const navigate = useNavigate();
    const location = useLocation();
    const selectedLocation: any = useSelector((state: RootState) => state.location);
    const prevMemberRef = useRef<any>(null);
    const [coupon, setCoupon] = useState("");
    const dispatch = useDispatch<AppDispatch>();
    const [reservations, setReservations] = useState<Reservation[]>(useSelector((state: RootState) => state.reservations).resrevations);
    const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
    const [reprice, setReprice] = useState<any>();
    const [earnSummary, setEarnSummary] = useState<any>({});
    const [offers, setOffers] = useState<any[]>([]);
    const [memberPurses, setMemberPurses] = useState<KeyValue[]>([]);
    const [activeTab, setActiveTab] = useState<ActiveTab>('reservations');
    type ActiveTab = 'reservations' | 'fb' | 'spa';

    const handleNewReservation = (reservationData: any) => {
        const folioId = generateReservationNumber();
        const newReservation: Reservation = {
            ...reservationData,
            folioId,
            pointsApplied: 0,
            finalAmount: reservationData.totalAmount,
            fbTransactions: [],
            spaTransactions: []
        };
        setReservations([...reservations, newReservation]);
    };

    useEffect(() => {
        if (prevMemberRef.current && prevMemberRef.current.member.loyaltyId !== member.member.loyaltyId) {
            setReservations([]);
        }
        prevMemberRef.current = member;
        if (selectedLocation && selectedLocation.location.number && member?.member?.loyaltyId) {
            getPointsBalance();
        }
    }, [member]);


    useEffect(() => {
        if (selectedReservation && selectedReservation.folioId) {
            handleReprice(selectedReservation.folioId);
        }
        if (selectedLocation && selectedLocation.location.number && member?.member?.loyaltyId) {
            getPointsBalance();
        }
    }, [selectedLocation]);

    const getPointsBalance = async () => {
        const pointsData = await ApiClient.post(`${appConfig.config.REST_URL}/${Url.activity}`, { ...balancePayload(member.member.loyaltyId, selectedLocation.location.number) });
        const pointsBalance = pointsData.data.rdBalances;
        setMemberPurses(Object.keys(pointsBalance).map(key => ({
            key: key,
            value: pointsBalance[key]
        })));
    }

    const removeQueryParam = (param: string) => {
        const searchParams = new URLSearchParams(location.search);
        searchParams.delete(param);
        navigate({
            pathname: location.pathname,
            search: searchParams.toString(),
        });
    };

    useEffect(() => {
        // Get the query parameters from the URL
        const searchParams = new URLSearchParams(location.search);
        const couponParam = searchParams.get("coupon"); // Extract 'coupon' parameter

        if (couponParam) {
            setCoupon((atob(couponParam))); // Set coupon to state
        }
    }, [location.search]); // Run this whenever the URL search string changes


    useEffect(() => {
        dispatch(setStoreReservations(reservations));
    }, [reservations])

    const toggleRefresh = () => {
        setRefresh((prev) => !prev); // Correct: Using a function to toggle
    };

    const handleCheckIn = async (folioId: string, pointsConversionRate: number) => {
        const reservation: Reservation = reservations.find((res) => res.folioId === folioId) as Reservation;
        const payload = getCheckinPayload(
            member.member._id,
            reservation,
            selectedLocation.location.number
        );
        startLoading();
        await ApiClient.post(`${appConfig.config.REST_URL}/${Url.activity}`, { ...payload, couponCode: coupon });
        completeLoading();
        removeQueryParam('coupon');
        toggleRefresh();
        setReservations(
            reservations.map((res) =>
                res.folioId === folioId ? { ...res, status: 'checked-in', pointsConversionRate } : res
            )
        );
    };

    const handleReprice = async (folioId: string) => {
        try {
            const reservation: Reservation = reservations.find((res) => res.folioId === folioId) as Reservation;
            setEarnSummary({});
            setSelectedReservation(reservation);
            startLoading();
            const repriceResponse: any = await ApiClient.post(`${appConfig.config.REST_URL}/${Url.activity}?persist=false`, getRepricePayload(
                member.member.loyaltyId,
                reservation
            ));
            completeLoading();
            setOffers(getOffers(repriceResponse.data));
            setReprice(repriceResponse.data);
        }
        catch (e: any) {
            showError(e?.response?.data?.errors?.[0]?.message);
        }
    }

    const getAccrual = async (pointsApplied: number, selectedPurse: string) => {
        try {
            if (selectedReservation) {
                startLoading();
                const rewardsPreview: any = await ApiClient.post(`${appConfig.config.REST_URL}/${Url.activity}?persist=false`, getAccrualPayload(
                    member.member.loyaltyId,
                    selectedReservation,
                    reprice,
                    selectedLocation.location.number,
                    // offers.reduce((prev: number, curr: any) => prev + curr.value, 0),
                    pointsApplied,
                    pointsConversionRate,
                    selectedPurse
                ))
                completeLoading();
                setEarnSummary(rewardsPreview.data.earnSummary ?? {});
            }
        }
        catch (e: any) {
            showError(e?.response?.data?.errors?.[0]?.message);
        }

    }

    useEffect(() => {
        getAccrual(0, '')
    }, [reprice])

    const getPointsConversion = async () => {
        const payload = {
            "loyaltyID": member.member.loyaltyId,
            "type": "Personalization",
            "srcChannelType": "Web",
            "srcChannelID": "Corporate",
            "couponCode": "Points Conversion Rate",
            "date": new Date().toISOString(),
        };
        startLoading();
        const res: any = await ApiClient.post(`${appConfig.config.REST_URL}/${Url.activity}`, payload);
        setPointsConversionRate(res.data?.pointsConversionRate ?? 0);
        completeLoading();
    }

    useEffect(() => {
        if (member?.member?.loyaltyId) {
            getPointsConversion();
        }
    }, [member])


    const handleCheckOut = async (folioId: string, pointsApplied: number, selectedPurse: string = '') => {
        const reservation = reservations.find((res) => res.folioId === folioId);
        if (reservation) {
            startLoading();
            await ApiClient.post(`${appConfig.config.REST_URL}/${Url.activity}`, getAccrualPayload(
                member.member.loyaltyId,
                reservation,
                reprice,
                selectedLocation.location.number,
                // 0,
                pointsApplied,
                pointsConversionRate,
                selectedPurse
            ));
            completeLoading();
            toggleRefresh();

            setReservations(
                reservations.map((res) =>
                    res.folioId === folioId
                        ? {
                            ...res,
                            earnSummary,
                            status: 'checked-out',
                            pointsApplied,
                            finalAmount: Math.max(
                                0,
                                res.totalAmount +
                                (offers?.reduce((prev: number, curr: any) => prev + curr.value, 0) || 0) +
                                (res.fbTransactions?.reduce((sum: number, t: any) => sum + t.finalTotal, 0) || 0) +
                                (res.spaTransactions?.reduce((sum: number, t: any) => sum + t.finalTotal, 0) || 0) -
                                ((pointsApplied ?? 0) * res.pointsConversionRate)
                            )
                        }
                        : res
                )
            );
        }

    };

    const handleFbSpaAccrual = async (transactions: FBTransaction[] | SpaTransaction[], lob: 'Spa' | 'FB', folioClose: boolean) => {
        startLoading();
        await ApiClient.post(`${appConfig.config.REST_URL}/${Url.activity}`, getFBSpaPayload(
            member.member.loyaltyId, transactions, lob, folioClose, selectedLocation.location.number, 'Accrual',
        ));
        completeLoading();
        toggleRefresh();
    }

    const handleAddFBTransaction = async (folioId: string, transaction: Omit<FBTransaction, 'folioId'>) => {
        handleFbSpaAccrual([{ ...transaction, folioId }], 'FB', false)
        if (transaction.paymentType === 'room') {
            setReservations(
                reservations.map((res) =>
                    res.folioId === folioId
                        ? {
                            ...res,
                            fbTransactions: [
                                ...(res.fbTransactions || []),
                                {
                                    ...transaction,
                                    folioId: folioId,
                                }
                            ]
                        }
                        : res
                )
            );
        }
    };

    const handleAddSpaTransaction = (folioId: string, transaction: Omit<SpaTransaction, 'folioId'>) => {
        handleFbSpaAccrual([{ ...transaction, folioId }], 'Spa', false)
        if (transaction.paymentType === 'room') {
            setReservations(
                reservations.map((res) =>
                    res.folioId === folioId
                        ? {
                            ...res,
                            spaTransactions: [
                                ...(res.spaTransactions || []),
                                {
                                    ...transaction,
                                    folioId
                                }
                            ]
                        }
                        : res
                )
            );
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 pb-8 mt-8">
            {/* Tabs */}
            <div className="mb-8 flex justify-center">
                <div className="inline-flex rounded-lg border border-gray-200 bg-white p-1 mb-6">
                    <button
                        onClick={() => setActiveTab('reservations')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'reservations'
                            ? 'bg-blue-600 text-white'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Reservations
                    </button>
                    <button
                        onClick={() => setActiveTab('fb')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'fb'
                            ? 'bg-blue-600 text-white'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Food & Beverage
                    </button>
                    <button
                        onClick={() => setActiveTab('spa')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'spa'
                            ? 'bg-blue-600 text-white'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Spa Services
                    </button>
                </div>
            </div>

            {/* Tab Content */}
            <div>
                {(activeTab === 'reservations' && !!Object.keys(member.member).length) && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <Card title="New Reservation">
                            <ReservationForm onSubmit={handleNewReservation} />
                        </Card>
                        <Card title="Guest Management">
                            <GuestManagement
                                reservations={reservations}
                                earnSummary={earnSummary}
                                offers={offers}
                                reprice={reprice}
                                onCheckIn={handleCheckIn}
                                onCheckOut={handleCheckOut}
                                onReprice={handleReprice}
                                onAccrual={getAccrual}
                                memberPurses={memberPurses}
                                pointsConversionRate={pointsConversionRate}
                            />
                        </Card>
                    </div>
                )}

                {activeTab === 'fb' && (
                    <div>
                        <Card title="Food & Beverage">
                            <FBPurchaseForm
                                onAddFBTransaction={handleAddFBTransaction}
                            />
                        </Card>
                    </div>
                )}
                {activeTab === 'spa' && (
                    <div>
                        <Card title="Spa Services">
                            <SpaPurchaseForm
                                onAddSpaTransaction={handleAddSpaTransaction}
                            />
                        </Card>
                    </div>
                )}
            </div>
        </div>
    );
};
