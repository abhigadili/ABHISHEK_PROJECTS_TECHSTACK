import { motion } from 'framer-motion';

interface ChipProps {
  value: number;
  onClick: () => void;
  color: string;
  disabled?: boolean;
}

const Chip: React.FC<ChipProps> = ({ value, onClick, disabled = false }) => {
  const getChipColor = () => {
    if (disabled) {
      // Muted colors when disabled
      switch (value) {
        case 5: return 'bg-red-300';
        case 25: return 'bg-green-300';
        case 100: return 'bg-blue-300';
        case 500: return 'bg-purple-300';
        default: return 'bg-gray-300';
      }
    } else {
      // Original colors
      switch (value) {
        case 5: return 'bg-red-500';
        case 25: return 'bg-green-500';
        case 100: return 'bg-blue-500';
        case 500: return 'bg-purple-500';
        default: return 'bg-gray-500';
      }
    }
  };

  const handleClick = () => {
    if (!disabled) {
      onClick();
    }
  };

  return (
    <motion.div
      className={`relative w-16 h-16 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
      whileHover={disabled ? {} : { scale: 1.1 }}
      whileTap={disabled ? {} : { scale: 0.95 }}
      onClick={handleClick}
    >
      <div className={`absolute inset-0 rounded-full ${getChipColor()} shadow-lg ${disabled ? 'opacity-70' : ''}`}>
        {/* Chip border */}
        <div className="absolute inset-0 rounded-full border-4 border-white/30"></div>
        
        {/* Chip inner circle */}
        <div className="absolute inset-2 rounded-full bg-white/10"></div>
        
        {/* Chip value */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white font-bold text-xl">${value}</span>
        </div>
        
        {/* Chip dots */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-2 border-white/20 flex items-center justify-center">
            <div className="w-8 h-8 rounded-full border-2 border-white/20"></div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Chip;