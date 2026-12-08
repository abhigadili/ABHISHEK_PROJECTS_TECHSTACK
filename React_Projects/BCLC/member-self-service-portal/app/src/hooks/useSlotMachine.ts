import { useState } from 'react';
import useSound from 'use-sound';
import type { Ticket, TicketHistoryEntry } from '../types';

const SYMBOLS = ['🍒', '🍋', '🍊', '💎', '7️⃣', '🎰'];
const SPIN_DURATION = 1000;
const WIN_MULTIPLIERS = {
  regular: 2,
  jackpot: 10
};

export const useSlotMachine = () => {
  const [reels, setReels] = useState(['🎰', '🎰', '🎰']);
  const [spinning, setSpinning] = useState(false);
  const [credits, setCredits] = useState(0);
  const [winning, setWinning] = useState(false);
  const [totalWin, setTotalWin] = useState(0);
  const [currentTicket, setCurrentTicket] = useState<Ticket | null>(null);
  const [ticketHistory, setTicketHistory] = useState<TicketHistoryEntry[]>([]);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [currentBet, setCurrentBet] = useState(10);

  const [playSpinSound] = useSound('https://assets.mixkit.co/active_storage/sfx/2003/2003-preview.mp3');
  const [playWinSound] = useSound('https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3');
  const [playTicketSound] = useSound('https://assets.mixkit.co/active_storage/sfx/2004/2004-preview.mp3');

  const checkWin = (newReels: any) => {
    const isWin = newReels.every((symbol: any) => symbol === newReels[0]);
    if (isWin) {
      const baseMultiplier = newReels[0] === '7️⃣' ? WIN_MULTIPLIERS.jackpot : WIN_MULTIPLIERS.regular;
      const totalWin = currentBet * baseMultiplier;
      setCredits(prev => prev + totalWin);
      setWinning(true);
      setTotalWin(totalWin);
      playWinSound();
    }
  };

  const spin = () => {
    if (credits < currentBet || spinning) return;

    setCredits(prev => prev - currentBet);
    setSpinning(true);
    setWinning(false);
    playSpinSound();

    setTimeout(() => {
      let newReels;
      if (Math.random() < 0.2) {
        // Force a win by setting all reels to the same symbol
        const winningSymbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
        newReels = Array(reels.length).fill(winningSymbol);
      } else {
        // Normal random spin
        newReels = reels.map(() => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]);
      }

      setReels(newReels);
      setSpinning(false);
      checkWin(newReels);
    }, SPIN_DURATION);
  };


  const insertTicket = (ticketBalance: number, fsp: number, id: string) => {
    playTicketSound();
    ticketBalance = ticketBalance + fsp;
    const newTicket: Ticket = {
      id,
      balance: ticketBalance,
      created: new Date(),
      fsp
    };

    setCurrentTicket(newTicket);
    setCredits(prev => prev + ticketBalance);
    setTicketHistory(prev => [...prev, {
      type: 'insert',
      ticket: newTicket,
      timestamp: new Date()
    }]);
    setWinning(false);
    setShowTicketModal(false);
  };

  const cashOut = () => {
    if (ticketHistory.length === 0) {
      return null;
    }
    playTicketSound();
    const newTicket: Ticket = {
      id: ticketHistory[0].ticket.id,
      balance: credits,
      created: new Date(),
      fsp: 0
    };
    setTicketHistory([]);
    setCredits(0);
    setCurrentTicket(null);
    return newTicket;
  };

  const getTicketHistory = () => ticketHistory;

  return {
    getTicketHistory,
    reels,
    spinning,
    credits,
    winning,
    totalWin,
    currentTicket,
    ticketHistory,
    showTicketModal,
    currentBet,
    setCurrentBet,
    setShowTicketModal,
    spin,
    insertTicket,
    cashOut
  };
};