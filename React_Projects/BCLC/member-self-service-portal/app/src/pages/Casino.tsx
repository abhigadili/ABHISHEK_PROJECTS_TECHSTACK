import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import SlotTab from '../components/SlotTab';
import BlackJack from './BlackJack';
import { Coins, CreditCard } from 'lucide-react';
import CustomGame from '../components/CustomGame';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';

function Casino() {
  const [activeTab, setActiveTab] = useState('slots');
  const location: any = useSelector((state: RootState) => state.location);

  useEffect(() => {
    if(activeTab === 'blackjack' && location.location.type === 'Online'){
      setActiveTab('slots')
    }
  }, [location]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 to-black">
      {/* Tab Navigation */}
      <div className="bg-black bg-opacity-50 p-4">
        <div className="max-w-4xl mx-auto flex justify-center gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveTab('slots')}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all duration-300 
              ${activeTab === 'slots'
                ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/50'
                : 'bg-black text-yellow-400 border border-yellow-400/50 hover:border-yellow-400'
              }`}
          >
            <Coins className="w-6 h-6" />
            Slots
          </motion.button>
          {location.location.type !== 'Online' && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab('blackjack')}
              className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all duration-300 
              ${activeTab === 'blackjack'
                  ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/50'
                  : 'bg-black text-yellow-400 border border-yellow-400/50 hover:border-yellow-400'
                }`}
            >
              <CreditCard className="w-6 h-6" />
              Blackjack
            </motion.button>)}
          {/* <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveTab('roulette')}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all duration-300 
              ${activeTab === 'roulette'
                ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/50'
                : 'bg-black text-yellow-400 border border-yellow-400/50 hover:border-yellow-400'
              }`}
          >
            <Gamepad2 className="w-6 h-6" />
            Roulette
          </motion.button> */}
          {/* <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveTab('custom')}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all duration-300 
              ${activeTab === 'custom'
                ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/50'
                : 'bg-black text-yellow-400 border border-yellow-400/50 hover:border-yellow-400'
              }`}
          >
            <Dice5 className="w-6 h-6" />
            Custom
          </motion.button> */}
        </div>
      </div>

      {/* Game Content */}
      <div className="container mx-auto py-8">
        {activeTab === 'slots' && <SlotTab />}
        {activeTab === 'blackjack' && <BlackJack />}
        {activeTab === 'custom' && <CustomGame />}
      </div>
    </div>
  );
}

export default Casino; 