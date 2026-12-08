import { Trophy } from 'lucide-react';
import { useContext, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import CashoutTicket from '../components/CashoutTicket';
import Controls from '../components/Controls';
import SlotReel from '../components/SlotReel';
import TicketModal from '../components/TicketModal';
import { Url } from '../enums/url';
import { useLoyalty } from '../hooks/useLoyalty';
import { useSlotMachine } from '../hooks/useSlotMachine';
import ApiClient from '../services/api/apiClient';
import { RootState } from '../store/store';
import type { Ticket } from '../types';
import { generateReservationNumber } from '../utils/reservationUtils';
import { useAppContext } from './AppContext';
import { LoyaltyContext } from '../App';

const SlotTab = () => {
  const { setRefresh, startLoading, completeLoading, appConfig } = useAppContext();
  const [sessionStart, useSessionStart] = useState<string>(new Date().toISOString());
  const FIXED_PERCENTAGE = 0.05;
  const [gameplayMode, setGameplayMode] = useState<'virtual' | 'live'>('virtual');
  const { loyaltyId } = useContext(LoyaltyContext);


  const {
    reels,
    spinning,
    credits,
    winning,
    totalWin,
    showTicketModal,
    currentBet,
    setCurrentBet,
    setShowTicketModal,
    spin,
    insertTicket,
    cashOut,
    getTicketHistory
  } = useSlotMachine();

  const location: any = useSelector((state: RootState) => state.location);
  const [earnSummary, setEarnSummary] = useState<Record<string, any>>({});

  useEffect(() => {
    login(generateReservationNumber());
    useSessionStart(new Date().toISOString());
  }, []);

  useEffect(() => {
    setGameplayMode(location.location.type === 'Online' ? 'virtual' : 'live');
  }, [location]);

  const { memberInfo, login, recordPlay, plays, logout } = useLoyalty();
  const [cashoutTicket, setCashoutTicket] = useState<Ticket | null>(null);

  const handleSpin = () => {
    spin();
    if (memberInfo) {
      recordPlay(currentBet);
    }
  };

  const cardOut = async (ticket: Ticket) => {
    startLoading();
    const amountWagered = plays.reduce((prev, next) => prev + next.amount, 0);
    const ticketHistory = getTicketHistory();
    let { coinIn, fsp } = ticketHistory.reduce((acc, ticket) => {
      acc.coinIn += ticket.ticket.balance;
      acc.fsp += ticket.ticket.fsp;
      return acc;
    }, { coinIn: 0, fsp: 0 });
    let payload = {
      "type": "Accrual",
      "srcChannelType": "Web",
      "srcChannelID": location.location.number,
      "currencyCode": "CAD",
      "loyaltyID": loyaltyId,
      "value": amountWagered,
      "date": new Date().toISOString(),
      "ext": {
        "folioClose": false,
        "lob": "Gaming",
        "gaming": {
          coinIn,
          "wagerAmount": amountWagered,
          "coinOut": ticket?.balance,
          "fpCredit": fsp,
          "denomination": FIXED_PERCENTAGE,
          sessionStartDate: sessionStart,
          "sessionEndDate": new Date(ticket.created).toISOString(),
          "gameSKU": gameplayMode === 'live' ? 'Slot' : 'iSlot',
        }
      }
    }
    const accrualResponse: any = await ApiClient.post(`${appConfig.config.REST_URL}/${Url.activity}?filter=data,error?persist=true`, payload);
    setRefresh((prev) => !prev);
    completeLoading();
    setEarnSummary(accrualResponse.data.earnSummary);
  }

  const handleCashOut = async () => {
    const ticket = cashOut();
    if (ticket) {
      await cardOut(ticket);
      setCashoutTicket(ticket);
    }
  };

  return (
    <div className="casino-bg flex items-center justify-center p-4">
      <div className="machine-gradient p-8 rounded-2xl shadow-[0_0_50px_rgba(168,85,247,0.4)] 
        backdrop-blur-sm bg-opacity-90 transform hover:scale-[1.02] transition-all duration-300 w-full max-w-4xl">
        <h1 className="text-5xl font-bold text-center mb-8 text-transparent bg-clip-text 
          bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500">
          Slots
        </h1>

        {/* Gameplay Mode Selection */}
        <div className="mb-10 text-center">
          <h3 className="text-[#c6a530] font-bold mb-4 text-xl">Gameplay Mode</h3>
          <div className="flex gap-4 justify-center mb-6">
            {location.location.type !== 'Online' && (
              <button
                onClick={() => setGameplayMode('live')}
                className={`px-6 py-3 rounded-lg font-bold transition-all duration-300
                ${gameplayMode === 'live'
                    ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/50'
                    : 'bg-black text-yellow-400 border border-yellow-400/50 hover:border-yellow-400'
                  }`}
              >
                Slot
              </button>
            )}
            {location.location.type === 'Online' && (
              <button
                onClick={() => setGameplayMode('virtual')}
                className={`px-6 py-3 rounded-lg font-bold transition-all duration-300
                ${gameplayMode === 'virtual'
                    ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/50'
                    : 'bg-black text-yellow-400 border border-yellow-400/50 hover:border-yellow-400'
                  }`}
              >
                iSlot
              </button>)}
          </div>
        </div>

        {/* Game Content */}
        {(
          <>
            <div className="relative">
              {winning && (
                <div className="absolute inset-0 flex items-center justify-center z-10">
                  <div className="bg-black bg-opacity-80 p-6 rounded-lg shadow-lg
                    animate-bounce flex items-center gap-3 border border-yellow-400">
                    <Trophy className="w-8 h-8 text-yellow-400" />
                    <span className="text-3xl font-bold text-yellow-400">Winner!</span>
                    {totalWin > 0 && (
                      <span className="text-xl font-bold text-yellow-400">Won {totalWin} Credits !</span>
                    )}
                  </div>
                </div>
              )}

              <div className="flex gap-4 justify-center mb-8 p-6 bg-black bg-opacity-30 rounded-xl">
                {reels.map((symbol, index) => (
                  <SlotReel key={index} symbol={symbol} spinning={spinning} />
                ))}
              </div>
            </div>

            <Controls
              credits={credits}
              currentBet={currentBet}
              onBetChange={setCurrentBet}
              onSpin={handleSpin}
              onCashOut={handleCashOut}
              onInsertTicket={() => setShowTicketModal(true)}
              disabled={spinning}
            />
          </>
        )}

      </div>

      {showTicketModal && (
        <TicketModal
          onClose={() => {
            setShowTicketModal(false);
          }}
          onInsert={insertTicket}
          id={generateReservationNumber()}
        />
      )}

      {cashoutTicket && (
        <CashoutTicket
          ticket={cashoutTicket}
          earnSummary={earnSummary}
          onClose={() => {
            setCashoutTicket(null);
            setEarnSummary({});
            logout();
          }}
        />
      )}
    </div>
  );
};

export default SlotTab;