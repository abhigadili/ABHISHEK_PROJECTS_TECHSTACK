import { useState, useEffect, useContext } from 'react';
import { motion } from 'framer-motion';
import BlackJackCard from '../components/BlackJackCard';
import Chip from '../components/Chip';
import { createDeck, dealCards, calculateHandValue } from '../utils/gameLogic';
import { generateReservationNumber } from '../utils/reservationUtils';
import TicketModal from '../components/TicketModal';
import CashoutTicket from '../components/CashoutTicket';
import { useAppContext } from '../components/AppContext';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import ApiClient from '../services/api/apiClient';
import { Url } from '../enums/url';
import { useLoyalty } from '../hooks/useLoyalty';
import type { Ticket } from '../types';
import { LoyaltyContext } from '../App';

function BlackJack() {
  const { setRefresh, startLoading, completeLoading, appConfig } = useAppContext();
  const [sessionStart, useSessionStart] = useState<string>(new Date().toISOString());
  const FIXED_PERCENTAGE = 0.05;
  const [deck, setDeck] = useState([]);
  const [playerHand, setPlayerHand] = useState<any>([]);
  const [dealerHand, setDealerHand] = useState<any>([]);
  const [gameState, setGameState] = useState('betting'); // betting, playing, dealerTurn, gameOver
  const [message, setMessage] = useState('Welcome to Blackjack!');
  const [bet, setBet] = useState(0);
  const [result, setResult] = useState('');
  const [dealerRevealed, setDealerRevealed] = useState(false);
  const [gameplayMode, setGameplayMode] = useState<'virtual' | 'live'>('virtual');
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [cashoutTicket, setCashoutTicket] = useState<Ticket | null>(null);
  const [earnSummary, setEarnSummary] = useState<Record<string, any>>({});
  const [credits, setCredits] = useState(0);
  const [coinIn, setCoinIn] = useState(0);
  const { loyaltyId } = useContext(LoyaltyContext);
  const baseMultiplier = 2;
  const [fspCredits, setFspCredits] = useState(0);

  const location: any = useSelector((state: RootState) => state.location);
  const { login, memberInfo, plays, logout, recordPlay } = useLoyalty();

  useEffect(() => {
    resetGame();
  }, []);

  useEffect(() => {
    login(generateReservationNumber());
    useSessionStart(new Date().toISOString());
  }, []);

  const resetGame = () => {
    const newDeck = createDeck();
    setDeck(newDeck);
    setPlayerHand([]);
    setDealerHand([]);
    setGameState('betting');
    setMessage('Welcome to Blackjack!');
    setBet(0);
    setResult('');
    setDealerRevealed(false);
  };

  const placeBet = (amount: number) => {
    setBet(bet + amount);
    setMessage('Welcome to Blackjack!');
    setCredits(credits - amount);
    if (memberInfo) {
      recordPlay(bet + amount)
    }
  };

  const startGame = () => {
    if (bet <= 0) {
      setMessage('You must place a bet first!');
      return;
    }

    const { updatedDeck, playerCards, dealerCards } = dealCards(deck);

    setDeck(updatedDeck);
    setPlayerHand(playerCards);
    setDealerHand(dealerCards);
    setGameState('playing');
    setMessage('Your turn! Hit or Stand?');

    // Check for natural blackjack
    const playerValue = calculateHandValue(playerCards);
    if (playerValue === 21) {
      handleDealerTurn(playerCards);
    }
  };

  const hit = () => {
    if (gameState !== 'playing') return;

    const newCard = deck.pop();
    const newHand = [...playerHand, newCard];
    setPlayerHand(newHand);
    setDeck([...deck]);

    const handValue = calculateHandValue(newHand);

    if (handValue > 21) {
      setMessage('Bust! You lose!');
      setGameState('gameOver');
      setResult('lose');
    } else if (handValue === 21) {
      setMessage('21! Dealer\'s turn.');
      handleDealerTurn(newHand);
    }
  };

  const stand = () => {
    if (gameState !== 'playing') return;
    handleDealerTurn();
  };

  const double = () => {
    const newCard = deck.pop();
    const newHand = [...playerHand, newCard];
    setPlayerHand(newHand);
    setDeck([...deck]);
    setBet(prev => prev * 2);
    handleDealerTurn();
  };

  const handleDealerTurn = (newPlayerHand: any = null) => {
    const p_hand = newPlayerHand || playerHand

    setGameState('dealerTurn');
    setDealerRevealed(true);

    let currentDealerHand = [...dealerHand];
    let currentDeck = [...deck];

    setTimeout(() => {
      let dealerValue = calculateHandValue(currentDealerHand);
      const playerValue = calculateHandValue(p_hand);
      const playerHasNaturalBlackjack = p_hand.length === 2 && playerValue === 21;

      const dealerOpenCardValue = currentDealerHand[1]?.value;
      const dealerHasStrongOpenCard = dealerOpenCardValue === 10 || dealerOpenCardValue === 11;

      const shouldDealerDraw = () => {
        // Case 1: Player has natural blackjack but dealer doesn't have a strong open card
        if (playerHasNaturalBlackjack && !dealerHasStrongOpenCard) {
          return false;
        }

        // If dealer has already reached or exceeded player's score with 17+, don't draw
        if (dealerValue >= 17 && dealerValue >= playerValue) {
          return false;
        }

        // If dealer has 21, stop drawing (can't get better than that)
        if (dealerValue === 21) {
          return false;
        }

        // Dealer should keep drawing if:
        // - Dealer's score is less than player's score (trying to win or tie)
        // - Dealer's score is less than minimum required (17)
        return dealerValue < 17 || dealerValue < playerValue;
      };

      // Dealer draws until 17 or higher
      const drawCard = () => {
        if (shouldDealerDraw()) {
          const newCard = currentDeck.pop();
          currentDealerHand = [...currentDealerHand, newCard];
          setDealerHand([...currentDealerHand]);
          setDeck([...currentDeck]);

          dealerValue = calculateHandValue(currentDealerHand);

          setTimeout(() => {
            if (dealerValue < 17 && dealerValue < playerValue) {
              drawCard();
            } else {
              determineWinner(currentDealerHand, p_hand);
            }
          }, 800);
        } else {
          determineWinner(currentDealerHand, p_hand);
        }
      };

      drawCard();
    }, 1000);
  };

  const determineWinner = (finalDealerHand: any, p_hand = null) => {
    const playerValue = calculateHandValue(p_hand || playerHand);
    const dealerValue = calculateHandValue(finalDealerHand);
    if (dealerValue > 21 || playerValue > dealerValue) {
      setCredits((prev) => prev + bet * baseMultiplier)
    }

    setGameState('gameOver');

    if (playerValue > 21) {
      setMessage('You bust! Dealer wins.');
      setResult('lose');
    } else if (dealerValue > 21) {
      setMessage(`Dealer busts! You win! ${bet * baseMultiplier} Credits`);
      setResult('win');
    } else if (playerValue > dealerValue) {
      setMessage(`You win! ${bet * baseMultiplier} Credits`);
      setResult('win');
    } else if (dealerValue > playerValue) {
      setMessage('Dealer wins.');
      setResult('lose');
    } else {
      setMessage('Push! It\'s a tie.');
      setResult('push');
    }
  };

  const newGame = () => {
    resetGame();
  };

  const insertTicket = (amount: number, fsp: number) => {
    setFspCredits(fsp);
    setCoinIn(prev => prev + amount + fsp);
    setCredits(prev => prev + amount + fsp);
    setShowTicketModal(false);
    setMessage('Welcome to Blackjack!');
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
      "value": amountWagered,
      "date": new Date().toISOString(),
      "ext": {
        "folioClose": false,
        "lob": "Gaming",
        "gaming": {
          coinIn: coinIn,
          "coinOut": ticket?.balance,
          "wagerAmount": amountWagered,
          "fpCredit": fspCredits,
          "denomination": FIXED_PERCENTAGE,
          sessionStartDate: sessionStart,
          "sessionEndDate": new Date(ticket.created).toISOString(),
          "gameSKU": gameplayMode === 'live' ? "Blackjack" : "eBlackjack"
        }
      }
    }
    const accrualResponse: any = await ApiClient.post(`${appConfig.config.REST_URL}/${Url.activity}?filter=data,error?persist=true`, payload);
    setRefresh((prev) => !prev);
    completeLoading();
    setEarnSummary(accrualResponse.data?.earnSummary);
  };

  const handleCashOut = async () => {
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
      <div className="machine-gradient p-8 rounded-2xl shadow-[0_0_50px_rgba(168,85,247,0.4)] 
        backdrop-blur-sm bg-opacity-90 transform hover:scale-[1.02] transition-all duration-300 w-full max-w-4xl">
        <h1 className="text-5xl font-bold text-center mb-8 text-transparent bg-clip-text 
          bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500">
          Blackjack
        </h1>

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
              eBlackjack
            </button>
            <button
              onClick={() => setGameplayMode('live')}
              className={`px-6 py-3 rounded-lg font-bold transition-all duration-300
                ${gameplayMode === 'live'
                  ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/50'
                  : 'bg-black text-yellow-400 border border-yellow-400/50 hover:border-yellow-400'
                }`}
            >
              Blackjack
            </button>
          </div>
        </div>

        {/* Game Areas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Dealer area */}
          <div className="bg-black bg-opacity-30 rounded-xl p-6 relative">
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <div className="bg-black bg-opacity-80 p-3 rounded-full border border-yellow-400">
                <h2 className="text-xl text-yellow-400">Dealer: {dealerRevealed ? calculateHandValue(dealerHand) : '?'}</h2>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 justify-center mt-4">
              {dealerHand.map((card: any, index: number) => (
                <motion.div
                  key={`dealer-${index}`}
                  initial={{ y: -100, opacity: 0, rotateZ: index % 2 === 0 ? 5 : -5 }}
                  animate={{ y: 0, opacity: 1, rotateZ: 0 }}
                  transition={{ delay: index * 0.2, duration: 0.5 }}
                >
                  <BlackJackCard
                    card={card}
                    hidden={index === 0 && !dealerRevealed}
                  />
                </motion.div>
              ))}
            </div>
          </div>

          {/* Player area */}
          <div className="bg-gradient-to-br from-purple-900/50 to-black/50 rounded-xl p-6 relative border-2 border-yellow-400 shadow-lg shadow-yellow-400/20">
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-3 rounded-full border border-yellow-400 shadow-lg">
                <h2 className="text-xl text-yellow-400">Your Hand: {playerHand.length > 0 ? calculateHandValue(playerHand) : '0'}</h2>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 justify-center mt-4">
              {playerHand.map((card: any, index: number) => (
                <motion.div
                  key={`player-${index}`}
                  initial={{ y: -100, opacity: 0, rotateZ: index % 2 === 0 ? -5 : 5 }}
                  animate={{ y: 0, opacity: 1, rotateZ: 0 }}
                  transition={{ delay: 0.5 + index * 0.2, duration: 0.5 }}
                >
                  <BlackJackCard card={card} />
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Message area */}
        <motion.div
          className="bg-black bg-opacity-30 p-6 rounded-xl mb-6 text-center border border-yellow-400"
          animate={{
            scale: result ? [1, 1.1, 1] : 1,
            backgroundColor: result === 'win' ? 'rgba(0, 128, 0, 0.3)' :
              result === 'lose' ? 'rgba(128, 0, 0, 0.3)' :
                'rgba(0, 0, 0, 0.3)'
          }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl font-bold text-yellow-400">{message}</h2>
          {gameState === 'betting' && (
            <div className="mt-4">
              <p className="text-xl text-yellow-400">Current bet: ${bet}</p>
            </div>
          )}
        </motion.div>

        {/* Controls area */}
        <div className="bg-black bg-opacity-30 p-6 rounded-xl border border-yellow-400">
          {/* Credits Display */}
          <div className="bg-black bg-opacity-50 p-2 rounded-lg mb-4 border border-[#c6a530]">
            <p className="text-[#c6a530] text-center font-bold text-lg">
              Credits: {credits}
            </p>
          </div>

          {gameState === 'betting' && (
            <div className="text-center">
              <h2 className="text-2xl font-bold text-yellow-400 mb-6">Add Chips to Play</h2>
              <div className="flex justify-center gap-4 mb-8">
                <Chip disabled={credits < 5} value={5} onClick={() => placeBet(5)} color="bg-red-500" />
                <Chip disabled={credits < 25} value={25} onClick={() => placeBet(25)} color="bg-green-500" />
                <Chip disabled={credits < 100} value={100} onClick={() => placeBet(100)} color="bg-blue-500" />
                <Chip disabled={credits < 500} value={500} onClick={() => placeBet(500)} color="bg-purple-500" />
              </div>
              <div className="flex justify-center gap-4 mb-6">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={startGame}
                  disabled={bet <= 0}
                  className={`px-8 py-3 rounded-full font-bold text-lg transition-all duration-300 
                    ${bet <= 0
                      ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/50 hover:shadow-xl hover:shadow-purple-500/50'
                    }`}
                >
                  Deal Cards
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setBet(0);
                    setMessage('Bet cleared.');
                  }}
                  disabled={bet <= 0}
                  className={`px-8 py-3 rounded-full font-bold text-lg transition-all duration-300 
                    ${bet <= 0
                      ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg shadow-red-500/50 hover:shadow-xl hover:shadow-red-500/50'
                    }`}
                >
                  Clear Bet
                </motion.button>
              </div>
              {/* Insert Ticket and Cashout Buttons */}
              <div className="flex justify-center gap-4">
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
                  className="px-6 py-2 rounded-lg bg-gradient-to-r from-red-500 to-pink-500 
                    text-white font-bold shadow-lg border border-[#c6a530]
                    disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cash Out
                </motion.button>
              </div>
            </div>
          )}

          {gameState === 'playing' && (
            <div className="flex justify-center gap-6">
              <button
                onClick={hit}
                disabled={!playerHand.length || calculateHandValue(playerHand) > 21}
                className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-bold py-3 px-8 rounded-full transition-colors text-xl shadow-lg hover:shadow-blue-500/50"
              >
                Hit
              </button>
              <button
                onClick={stand}
                disabled={!playerHand.length}
                className="bg-gradient-to-r from-red-500 to-pink-500 text-white font-bold py-3 px-8 rounded-full transition-colors text-xl shadow-lg hover:shadow-red-500/50"
              >
                Stand
              </button>
              <button
                onClick={double}
                disabled={!playerHand.length}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-8 rounded-full transition-colors text-xl shadow-lg hover:shadow-purple-500/50"
              >
                Double
              </button>
            </div>
          )}

          {gameState === 'gameOver' && (
            <div className="flex justify-center gap-4">
              <button
                onClick={newGame}
                className="bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 text-white font-bold py-3 px-8 rounded-full transition-colors text-xl shadow-lg hover:shadow-purple-500/50"
              >
                New Game
              </button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleCashOut}
                className="bg-gradient-to-r from-red-600 via-red-500 to-red-600 text-white font-bold py-3 px-8 rounded-full transition-colors text-xl shadow-lg hover:shadow-red-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cash Out
              </motion.button>
            </div>
          )}
        </div>
      </div>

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
            setDeck(createDeck());
            setPlayerHand([]);
            setDealerHand([]);
            setMessage('Welcome to Blackjack!')
          }}
        />
      )}
    </div>
  );
}

export default BlackJack;
