import { motion } from 'framer-motion';

interface BlackJackCardProps {
  card: {
    suit: string;
    value: string;
  };
  hidden?: boolean;
}

const BlackJackCard = ({ card, hidden = false }: BlackJackCardProps) => {
  const getSuitColor = (suit: string) => {
    return suit === '♥' || suit === '♦' ? 'text-red-600' : 'text-black';
  };

  const getSuitSymbol = (suit: string) => {
    switch (suit) {
      case '♠': return '♠';
      case '♥': return '♥';
      case '♦': return '♦';
      case '♣': return '♣';
      default: return '';
    }
  };

  const getCardValue = (value: string) => {
    switch (value) {
      case 'A': return 'A';
      case 'K': return 'K';
      case 'Q': return 'Q';
      case 'J': return 'J';
      default: return value;
    }
  };

  return (
    <motion.div
      className={`relative w-[90px] h-[135px] bg-white rounded-xl 
        border-2 border-yellow-400 shadow-lg overflow-hidden transform transition-transform duration-300 
        ${hidden ? 'bg-gradient-to-br from-purple-900 to-black' : ''}`}
      initial={{ rotateY: hidden ? 180 : 0 }}
      animate={{ rotateY: hidden ? 180 : 0 }}
      transition={{ duration: 0.5 }}
    >
      {!hidden && (
        <>
          {/* Card Pattern Background */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute inset-0" style={{
              backgroundImage: `url('/card-pattern.png')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }} />
          </div>

          {/* Card Content */}
          <div className="absolute inset-0 p-2 flex flex-col justify-between">
            {/* Top Left */}
            <div className={`text-lg font-bold ${getSuitColor(card.suit)}`}>
              <div>{getCardValue(card.value)}</div>
              <div>{getSuitSymbol(card.suit)}</div>
            </div>

            {/* Center */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className={`text-4xl font-bold ${getSuitColor(card.suit)}`}>
                {getSuitSymbol(card.suit)}
              </div>
            </div>

            {/* Bottom Right */}
            <div className={`text-lg font-bold transform rotate-180 ${getSuitColor(card.suit)}`}>
              <div>{getCardValue(card.value)}</div>
              <div>{getSuitSymbol(card.suit)}</div>
            </div>
          </div>

          {/* Card Border Glow */}
          <div className="absolute inset-0 border-2 border-yellow-400 rounded-xl opacity-50" />
        </>
      )}
    </motion.div>
  );
};

export default BlackJackCard;