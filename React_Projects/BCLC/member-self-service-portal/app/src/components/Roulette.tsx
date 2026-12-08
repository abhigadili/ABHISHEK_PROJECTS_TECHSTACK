import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateReservationNumber } from '../utils/reservationUtils';
import TicketModal from './TicketModal';
import CashoutTicket from './CashoutTicket';
import { useAppContext } from './AppContext';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import ApiClient from '../services/api/apiClient';
import { Url } from '../enums/url';
import { useLoyalty } from '../hooks/useLoyalty';
import type { Ticket } from '../types';
import { LoyaltyContext } from '../App';
import { useContext } from 'react';

const ROULETTE_NUMBERS = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
];

const BET_TYPES = [
  { name: '1 to 18', multiplier: 1 },
  { name: 'EVEN', multiplier: 1 },
  { name: 'RED', multiplier: 1 },
  { name: 'BLACK', multiplier: 1 },
  { name: 'ODD', multiplier: 1 },
  { name: '19 to 36', multiplier: 1 },
];

const CHIPS = [1, 5, 10, 100];

function Roulette() {
  const { setRefresh, startLoading, completeLoading, appConfig } = useAppContext();
  const [sessionStart, useSessionStart] = useState<string>(new Date().toISOString());
  const FIXED_PERCENTAGE = 0.05;
  const [currentBet, setCurrentBet] = useState(0);
  const [betType, setBetType] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [showResultModal, setShowResultModal] = useState(false);
  const [isWin, setIsWin] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [gameplayMode, setGameplayMode] = useState<'virtual' | 'live'>('virtual');
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [cashoutTicket, setCashoutTicket] = useState<Ticket | null>(null);
  const [earnSummary, setEarnSummary] = useState<Record<string, any>>({});
  const [credits, setCredits] = useState(0);
  const [coinIn, setCoinIn] = useState(0);
  const { loyaltyId } = useContext(LoyaltyContext);
  // const baseMultiplier = 8;

  // const member: any = useSelector((state: RootState) => state.member);
  const location: any = useSelector((state: RootState) => state.location);
  // const { login, memberInfo, plays, logout, recordPlay } = useLoyalty();
  const { login, plays, logout } = useLoyalty();

  const placeBet = (type: string) => {
    if (isSpinning) return;
    setBetType(type);
  };

  useEffect(() => {
    login(generateReservationNumber());
    useSessionStart(new Date().toISOString());
  }, []);

  const addChip = (amount: number) => {
    if (isSpinning) return;
    setCurrentBet(prev => prev + amount);
  };

  const clearBet = () => {
    if (isSpinning) return;
    setBetType(null);
    setCurrentBet(0);
  };

  const startNewGame = () => {
    setShowResultModal(false);
    setBetType(null);
    setCurrentBet(0);
    setResult(null);
    setWheelRotation(0);
  };

  const spin = () => {
    if (!betType || !currentBet || isSpinning) return;

    setIsSpinning(true);

    // Determine result first
    const winningNumber = ROULETTE_NUMBERS[Math.floor(Math.random() * ROULETTE_NUMBERS.length)];
    const isEven = winningNumber % 2 === 0 && winningNumber !== 0;
    const isInRange1to18 = winningNumber >= 1 && winningNumber <= 18;
    const isInRange19to36 = winningNumber >= 19 && winningNumber <= 36;
    const isRed = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(winningNumber);

    const isWin = (
      (betType === 'EVEN' && isEven) ||
      (betType === 'ODD' && !isEven && winningNumber !== 0) ||
      (betType === '1 to 18' && isInRange1to18) ||
      (betType === '19 to 36' && isInRange19to36) ||
      (betType === 'RED' && isRed) ||
      (betType === 'BLACK' && !isRed && winningNumber !== 0)
    );

    // Calculate final rotation to land on winning number
    const targetIndex = ROULETTE_NUMBERS.indexOf(winningNumber);
    const targetAngle = (targetIndex * 360) / 37;
    const finalRotation = 360 * 10 + targetAngle;

    // Animate the wheel
    setWheelRotation(finalRotation);

    // Show result after animation
    setTimeout(() => {
      setResult(winningNumber);
      setIsSpinning(false);
      setIsWin(isWin);
      setShowResultModal(true);
    }, 5000);
  };

  const insertTicket = (amount: number, fsp: number) => {
    setCoinIn(prev => prev + amount + fsp);
    setCredits(prev => prev + amount + fsp);
    setShowTicketModal(false);
  };

  const cardOut = async (ticket: Ticket) => {
    startLoading();
    const amountWagered = plays.reduce((prev, next) => prev + next.amount, 0);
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
          coinIn: coinIn,
          "coinOut": ticket?.balance,
          "fspCredit": 0,
          "denomination": FIXED_PERCENTAGE,
          sessionStartDate: sessionStart,
          "sessionEndDate": new Date(ticket.created).toISOString(),
          "gameType": "Roulette"
        }
      }
    }
    const accrualResponse: any = await ApiClient.post(`${appConfig.config.REST_URL}/${Url.activity}?filter=data,error?persist=true`, payload);
    setRefresh((prev) => !prev);
    completeLoading();
    setEarnSummary(accrualResponse.data.earnSummary);
  };

  const handleCashOut = async () => {
    if (credits <= 0) return;

    const ticket: Ticket = {
      id: generateReservationNumber(),
      balance: credits,
      created: new Date(),
      fsp: 0
    };

    await cardOut(ticket);
    setCashoutTicket(ticket);
    setCredits(0);
  };

  return (
    <div className="casino-bg flex items-center justify-center p-4">
      <div className="machine-gradient p-6 rounded-2xl shadow-[0_0_50px_rgba(168,85,247,0.4)] 
        backdrop-blur-sm bg-opacity-90 transform hover:scale-[1.02] transition-all duration-300 w-full max-w-5xl">

        {/* Gameplay Mode Selection */}
        <div className="mb-10 text-center">
          <h3 className="text-[#c6a530] font-bold mb-4 text-xl">Gameplay Mode</h3>
          <div className="flex gap-4 justify-center mb-6">
            <button
              onClick={() => setGameplayMode('virtual')}
              className={`px-6 py-3 rounded-lg font-bold transition-all duration-300
                ${gameplayMode === 'virtual'
                  ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/50'
                  : 'bg-black text-yellow-400 border border-yellow-400/50 hover:border-yellow-400'
                }`}
            >
              Online
            </button>
            <button
              onClick={() => setGameplayMode('live')}
              className={`px-6 py-3 rounded-lg font-bold transition-all duration-300
                ${gameplayMode === 'live'
                  ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/50'
                  : 'bg-black text-yellow-400 border border-yellow-400/50 hover:border-yellow-400'
                }`}
            >
              At the Casino
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Column - Wheel */}
          <div className="flex-none">
            <div className="relative w-[400px] h-[400px] mx-auto">
              {/* Wheel Container */}
              <motion.div
                className="absolute inset-0 rounded-full bg-[#2d2d2d] shadow-lg overflow-hidden"
                animate={{ rotate: wheelRotation }}
                transition={{ duration: 5, ease: "easeOut" }}
              >
                {/* Numbers Ring */}
                <div className="absolute inset-0 rounded-full border-8 border-[#c6a530]">
                  {ROULETTE_NUMBERS.map((num, index) => {
                    const angle = (index * 360) / 37;
                    const isRed = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(num);
                    const radius = 160; // Increased radius
                    const x = Math.sin((angle * Math.PI) / 180) * radius;
                    const y = -Math.cos((angle * Math.PI) / 180) * radius;

                    return (
                      <div
                        key={num}
                        className={`absolute w-8 h-12 flex items-center justify-center text-white font-bold text-lg
                          transform-gpu ${isRed ? 'bg-red-600' : num === 0 ? 'bg-green-600' : 'bg-black'}`}
                        style={{
                          left: `calc(50% - 16px + ${x}px)`,
                          top: `calc(50% - 24px + ${y}px)`,
                          transform: `rotate(${angle + 90}deg)`,
                          transformOrigin: 'center center',
                          clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
                        }}
                      >
                        {num}
                      </div>
                    );
                  })}
                </div>

                {/* Center Design */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-32 h-32 rounded-full bg-[#2d2d2d] border-4 border-[#c6a530] 
                    flex items-center justify-center">
                    <div className="w-24 h-24 rounded-full bg-[#1a1a1a] border-2 border-[#c6a530]" />
                  </div>
                </div>
              </motion.div>

              {/* Ball */}
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                animate={{ rotate: -wheelRotation }}
                transition={{ duration: 5, ease: "easeOut" }}
              >
                <div className="w-4 h-4 bg-white rounded-full shadow-xl border border-[#c6a530] 
                  transform translate-y-[-180px]" />
              </motion.div>
            </div>
          </div>

          {/* Right Column - Betting Table */}
          <div className="flex-1 bg-green-800 p-4 rounded-xl border-4 border-[#c6a530]">
            {/* Credits Display */}
            <div className="bg-black bg-opacity-50 p-2 rounded-lg mb-4 border border-[#c6a530]">
              <p className="text-[#c6a530] text-center font-bold text-lg">
                Credits: ${credits}
              </p>
            </div>

            {/* Current Bet Display */}
            <div className="bg-black bg-opacity-50 p-2 rounded-lg mb-4 border border-[#c6a530]">
              <p className="text-[#c6a530] text-center font-bold text-lg">
                Current Bet: ${currentBet}
              </p>
            </div>

            {/* Betting Grid */}
            <div className="grid gap-4">
              {/* Main Betting Options */}
              <div className="grid grid-cols-6 gap-1">
                {BET_TYPES.map((type) => (
                  <button
                    key={type.name}
                    onClick={() => placeBet(type.name)}
                    className={`p-2 border-2 border-[#c6a530] text-white font-bold text-sm
                      ${betType === type.name
                        ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 shadow-lg shadow-purple-500/50'
                        : type.name === 'RED'
                          ? 'bg-red-600 hover:bg-red-700'
                          : type.name === 'BLACK'
                            ? 'bg-black hover:bg-gray-900'
                            : 'bg-green-700 hover:bg-green-800'
                      }`}
                  >
                    {type.name}
                  </button>
                ))}
              </div>

              {/* Chip Selection */}
              <div className="flex justify-center gap-2 mt-4">
                {CHIPS.map((chip) => (
                  <motion.button
                    key={chip}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => addChip(chip)}
                    disabled={isSpinning}
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-black font-bold
                      ${chip === 1 ? 'bg-white' :
                        chip === 5 ? 'bg-red-500' :
                          chip === 10 ? 'bg-blue-500' :
                            'bg-yellow-500'} 
                      shadow-lg border-2 border-[#c6a530] disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    ${chip}
                  </motion.button>
                ))}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={clearBet}
                  disabled={isSpinning || !currentBet}
                  className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center text-white font-bold
                    shadow-lg border-2 border-[#c6a530] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ✕
                </motion.button>
              </div>

              {/* Spin Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={spin}
                disabled={!betType || !currentBet || isSpinning}
                className="mt-4 py-3 rounded-lg bg-gradient-to-r from-yellow-500 to-yellow-600 
                  text-black font-bold text-xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed
                  border-2 border-[#c6a530]"
              >
                {isSpinning ? 'Spinning...' : 'SPIN'}
              </motion.button>

              {/* Insert Ticket and Cashout Buttons */}
              <div className="flex justify-center gap-4 mt-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowTicketModal(true)}
                  className="px-6 py-2 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 
                    text-white font-bold shadow-lg border border-[#c6a530]"
                >
                  Insert Ticket
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleCashOut}
                  disabled={credits <= 0}
                  className="px-6 py-2 rounded-lg bg-gradient-to-r from-red-500 to-pink-500 
                    text-white font-bold shadow-lg border border-[#c6a530]
                    disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cash Out
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Result Modal */}
      <AnimatePresence>
        {showResultModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="bg-black p-6 rounded-xl border border-[#c6a530] max-w-sm w-full mx-4"
            >
              <h2 className="text-2xl font-bold text-center mb-3 text-[#c6a530]">
                {isWin ? 'Congratulations!' : 'Better Luck Next Time!'}
              </h2>
              <div className="text-center mb-4">
                <p className="text-xl font-bold text-[#c6a530] mb-1">
                  The ball landed on {result}
                </p>
                <p className="text-lg text-[#c6a530]">
                  {isWin
                    ? `You won $${currentBet * (BET_TYPES.find(type => type.name === betType)?.multiplier || 1)}!`
                    : `You lost $${currentBet}`
                  }
                </p>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={startNewGame}
                className="w-full py-2 rounded-lg bg-gradient-to-r from-yellow-500 to-yellow-600 
                  text-black font-bold text-lg shadow-lg border border-[#c6a530]"
              >
                Play Again
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {showTicketModal && (
        <TicketModal
          onClose={() => setShowTicketModal(false)}
          onInsert={(amount, fsp) => insertTicket(amount, fsp)}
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
}

export default Roulette; 