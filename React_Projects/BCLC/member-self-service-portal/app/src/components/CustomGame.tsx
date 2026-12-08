import { useContext, useState } from 'react';
import { useSelector } from 'react-redux';
import { LoyaltyContext } from '../App';
import blackJackImage from '../assets/icons/Blackjack.jpeg';
import eBlackJackImage from '../assets/icons/eBlackjack.jpeg';
import eRoulette from '../assets/icons/eRoulette.jpeg';
import iSlotImage from '../assets/icons/iSlot.jpeg';
import roulette from '../assets/icons/Roulette.jpeg';
import slotImage from '../assets/icons/slot.jpeg';
import { Url } from '../enums/url';
import ApiClient from '../services/api/apiClient';
import { RootState } from '../store/store';
import { Ticket } from '../types';
import { generateReservationNumber } from '../utils/reservationUtils';
import { useAppContext } from './AppContext';
import CashoutTicket from './CashoutTicket';


const CustomGame = () => {
    const { appConfig } = useAppContext();
    const [gameType, setGameType] = useState('Roulette');
    const [cashIn, setCashIn] = useState(100);
    const [freeSlotPlay, setFreeSlotPlay] = useState(0);
    const [amountWagered, setAmountWagered] = useState(50);
    const [ticket, setTicket] = useState<Ticket | null>();
    const [cashOut, setCashOut] = useState(120);
    const [earnSummary, setEarnSummary] = useState<Record<string, any>>({});
    const location: any = useSelector((state: RootState) => state.location);
    const { loyaltyId } = useContext(LoyaltyContext);
    const FIXED_PERCENTAGE = 0.05;

    const gameOptions = [
        { value: 'Slot', label: 'Slot' },
        { value: 'ISlot', label: 'ISlot' },
        { value: 'Blackjack', label: 'Blackjack' },
        { value: 'eBlackjack', label: 'eBlackjack' },
        { value: 'Roulette', label: 'Roulette' },
        { value: 'eRoulette', label: 'eRoulette' }
    ];

    const gameImages: any = {
        Slot: slotImage,
        ISlot: iSlotImage,
        Blackjack: blackJackImage,
        eBlackjack: eBlackJackImage,
        Roulette: roulette,
        eRoulette: eRoulette
    };

    const handleApply = async () => {
        setTicket({ id: generateReservationNumber(), balance: cashOut, created: new Date(), fsp: freeSlotPlay });

        let payload = {
            "type": "Accrual",
            "srcChannelType": "Web",
            "srcChannelID": location.location.number,
            "currencyCode": "CAD",
            "loyaltyID": loyaltyId,
            "value": amountWagered * FIXED_PERCENTAGE,
            "date": new Date().toISOString(),
            "ext": {
                "folioClose": false,
                "lob": "Gaming",
                "gaming": {
                    coinIn: cashIn,
                    "coinOut": cashOut,
                    "wagerAmount": amountWagered,
                    "fpCredit": freeSlotPlay,
                    "denomination": FIXED_PERCENTAGE,
                    // sessionStartDate: sessionStart,
                    // "sessionEndDate": new Date(ticket.created).toISOString(),
                    "gameSKU": gameType
                }
            }
        }
        const reprice: any = await ApiClient.post(`${appConfig.config.REST_URL}/${Url.activity}?filter=data,error?persist=false`, payload);
        setEarnSummary(reprice.data?.earnSummary);
        await ApiClient.post(`${Url.activity}?filter=data,error?persist=true`, payload);
    };

    return (
        <div className="casino-bg flex items-center justify-center p-4">
            <div className="machine-gradient p-8 rounded-2xl shadow-[0_0_50px_rgba(168,85,247,0.4)] 
        backdrop-blur-sm bg-opacity-90 transform hover:scale-[1.02] transition-all duration-300 w-full max-w-4xl">
                <h1 className="text-5xl font-bold text-center mb-8 text-transparent bg-clip-text 
          bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500">
                    Casino Game Selection
                </h1>

                <div className="flex gap-4 justify-center mb-8">
                    {/* Game Image Section - Left Half */}
                    <div className="md:w-1/2 p-6 flex items-center justify-center bg-black bg-opacity-30 rounded-xl">
                        <div className="relative w-full h-96 rounded-lg overflow-hidden border-4 border-yellow-500">
                            <img
                                src={gameImages[gameType]}
                                alt={`${gameType} game preview`}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-70 p-3">
                                <h3 className="text-xl font-bold text-yellow-500 text-center">{gameType}</h3>
                            </div>
                        </div>
                    </div>

                    {/* Controls Section - Right Half */}
                    <div className="md:w-1/2 p-6 items-center justify-center bg-black bg-opacity-30 rounded-xl">
                        <h2 className="text-3xl font-bold text-yellow-500 text-center">Game Settings</h2>

                        <div className="space-y-4">
                            {/* Game Type Dropdown */}
                            <div className="form-group">
                                <label className="block text-yellow-300 mb-2 font-medium">Game Type</label>
                                <select
                                    value={gameType}
                                    onChange={(e) => setGameType(e.target.value)}
                                    className="w-full p-3 bg-black border-2 border-yellow-500 rounded-md text-yellow-300  focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                >
                                    {gameOptions.map(option => (
                                        <option key={option.value} value={option.value}>{option.label}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Cash In Input */}
                            <div className="form-group">
                                <label className="block text-yellow-300 mb-2 font-medium">Cash In ($)</label>
                                <input
                                    type="number"
                                    value={cashIn}
                                    onChange={(e) => setCashIn(Number(e.target.value))}
                                    className="w-full p-3 bg-black border-2 border-yellow-500 rounded-md text-yellow-300 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                />
                            </div>

                            {/* Free Slot Play Input */}
                            <div className="form-group">
                                <label className="block text-yellow-300 mb-2 font-medium">Free Slot Play ($)</label>
                                <input
                                    type="number"
                                    value={freeSlotPlay}
                                    onChange={(e) => setFreeSlotPlay(Number(e.target.value))}
                                    className="w-full p-3 bg-black border-2 border-yellow-500 rounded-md text-yellow-300  focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                />
                            </div>

                            {/* Amount Wagered Input */}
                            <div className="form-group">
                                <label className="block text-yellow-300 mb-2 font-medium">Amount Wagered ($)</label>
                                <input
                                    type="number"
                                    value={amountWagered}
                                    onChange={(e) => setAmountWagered(Number(e.target.value))}
                                    className="w-full p-3 bg-black border-2 border-yellow-500 rounded-md text-yellow-300  focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                />
                            </div>

                            {/* Cash Out Input */}
                            <div className="form-group">
                                <label className="block text-yellow-300 mb-2 font-medium">Cash Out ($)</label>
                                <input
                                    type="number"
                                    value={cashOut}
                                    onChange={(e) => setCashOut(Number(e.target.value))}
                                    className="w-full p-3 bg-black border-2 border-yellow-500 rounded-md text-yellow-300  focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                />
                            </div>

                            {/* Apply Button */}
                            <button
                                onClick={handleApply}
                                className="w-full py-4 mt-6 bg-yellow-500 hover:bg-yellow-600 text-black text-lg font-bold rounded-md transition duration-300 shadow-lg"
                            >
                                Apply
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {ticket && Object.keys(earnSummary).length > 0 && (
                <CashoutTicket
                    ticket={ticket}
                    earnSummary={earnSummary}
                    onClose={() => {
                        setTicket(null);
                        setEarnSummary({});
                    }}
                />
            )}
        </div>
    );
};

export default CustomGame;