import React from 'react';
import { Coins, RotateCw, Ticket } from 'lucide-react';

interface ControlsProps {
  credits: number;
  currentBet: number;
  onBetChange: (bet: number) => void;
  onSpin: () => void;
  onCashOut: () => void;
  onInsertTicket: () => void;
  disabled: boolean;
}

const BET_VALUES = [10, 50, 100, 500];

const Controls: React.FC<ControlsProps> = ({
  credits,
  currentBet,
  onBetChange,
  onSpin,
  onCashOut,
  onInsertTicket,
  disabled
}) => {
  return (
    <div className="flex flex-col items-center gap-4 mt-6">
      <div className="flex items-center gap-3 text-2xl font-bold text-yellow-400 bg-black 
        bg-opacity-50 px-6 py-3 rounded-full border border-yellow-400/30">
        <Coins className="w-7 h-7" />
        <span>{credits} Credits</span>
      </div>

      <div className="flex gap-2 mb-4">
        {BET_VALUES.map((bet) => (
          <button
            key={bet}
            onClick={() => onBetChange(bet)}
            className={`px-4 py-2 rounded-lg font-bold transition-all ${
              currentBet === bet
                ? 'bg-yellow-400 text-black scale-110 shadow-lg'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            {bet}x
          </button>
        ))}
      </div>

      <div className="flex gap-4">
        <button
          onClick={onInsertTicket}
          className="px-6 py-4 text-lg font-bold text-white bg-gradient-to-r from-blue-500 
            to-blue-600 rounded-full shadow-lg hover:from-blue-600 hover:to-blue-700 
            transform hover:scale-105 transition-all flex items-center gap-2"
        >
          <Ticket className="w-6 h-6" />
          Insert Ticket
        </button>
        
        <button
          onClick={onSpin}
          disabled={disabled || credits < currentBet}
          className="p-4 text-lg font-bold text-white bg-gradient-to-r from-purple-600 to-pink-600 
            rounded-full shadow-lg hover:from-purple-700 hover:to-pink-700 transform hover:scale-105 
            transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 
            disabled:hover:from-purple-600 disabled:hover:to-pink-600 group"
        >
          <RotateCw className={`w-8 h-8 ${!(disabled || credits < currentBet) && 'group-hover:animate-spin'}`} />
        </button>
        
        <button
          onClick={onCashOut}
          disabled={disabled}
          className="px-6 py-4 text-lg font-bold text-white bg-gradient-to-r from-emerald-500 
            to-teal-500 rounded-full shadow-lg hover:from-emerald-600 hover:to-teal-600 
            transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed 
            flex items-center gap-2"
        >
          <Coins className="w-6 h-6" />
          Cash Out
        </button>
      </div>
    </div>
  );
};

export default Controls;