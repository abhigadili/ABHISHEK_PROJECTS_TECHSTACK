import React from 'react';
import { Loader2 } from 'lucide-react';

interface SlotReelProps {
  symbol: string;
  spinning: boolean;
}

const SlotReel: React.FC<SlotReelProps> = ({ symbol, spinning }) => {
  return (
    <div className="relative w-24 h-24 border-4 border-yellow-400 rounded-lg bg-gradient-to-b 
      from-gray-900 to-gray-800 overflow-hidden shadow-[inset_0_0_15px_rgba(0,0,0,0.6)]">
      <div className="absolute inset-0 flex items-center justify-center text-4xl">
        {spinning ? (
          <Loader2 className="w-12 h-12 text-yellow-400 animate-spin" />
        ) : (
          symbol
        )}
      </div>
    </div>
  );
};

export default SlotReel;