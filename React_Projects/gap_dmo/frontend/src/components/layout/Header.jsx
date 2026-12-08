import React, { useContext, useState, useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import { LoyaltyContext } from '../../App';
import { useMemberData } from '../../hooks/useMemberData';
import { LocationSelector } from '../shared/LocationSelector';
import { LayoutGrid, ShoppingBag, Gift, History, Wallet } from 'lucide-react';
import './Header.css';

import { clearCart } from '../../store/slices/cartSlice';
import { useDispatch } from 'react-redux';

  

const Header = () => {
  const { loyaltyId, setLoyaltyId } = useContext(LoyaltyContext);
  const [inputLoyaltyId, setInputLoyaltyId] = useState(loyaltyId);
  const cartItems = useSelector(state => state.cart.totalQuantity);
  const { memberData } = useMemberData(loyaltyId);
  const location = useLocation();
  const prevLoyaltyIdRef = useRef(null);
  const dispatch = useDispatch();

  const pointsBalance =
    memberData?.purses?.find((p) => p.name === 'Points')?.availBalance || 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSwitchMember();
  };

  useEffect(() => {
    if (prevLoyaltyIdRef.current !== null && prevLoyaltyIdRef.current !== loyaltyId) {
      // Call your functionality here
      dispatch(clearCart());
    }

    // Update the previous loyaltyId value
    prevLoyaltyIdRef.current = loyaltyId;
  }, [loyaltyId]); // Runs when loyaltyId changes


  const handleSwitchMember = () => {
    if (!inputLoyaltyId.trim()) return;
    localStorage.setItem('lid', inputLoyaltyId);
    setLoyaltyId(inputLoyaltyId);
  };

  const navLinks = [
    { path: '/', icon: <LayoutGrid size={18} />, label: 'Dashboard' },
    { path: '/products', icon: <ShoppingBag size={18} />, label: 'Purchase' },
    { path: '/rewards', icon: <Gift size={18} />, label: 'Rewards' },
    { path: '/purchase-history', icon: <History size={18} />, label: 'Purchase History' },
  ];

  return (
    <header className="w-full bg-black text-white">
      <div className="flex items-center justify-between h-16 px-6">
        <div className="flex items-center space-x-8">
          <Link to="/" className="logo">
            <img src="/logo.svg" alt="GAP logo" className="h-[30px] invert" />
          </Link>

          <nav className="flex">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center px-4 h-16 text-white hover:text-[#0076bd] transition-colors border-b-2 ${location.pathname === link.path
                  ? 'border-[#0076bd]'
                  : 'border-transparent hover:border-[#0076bd]'
                  }`}
              >
                <span className="mr-2">{link.icon}</span>
                <span className="text-sm">{link.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center space-x-6">
          <LocationSelector onChange={(e) => console.log(e)} />

          <div className="relative">
            <form onSubmit={handleSubmit} className="relative">
              <input
                type="text"
                value={inputLoyaltyId}
                onChange={(e) => setInputLoyaltyId(e.target.value)}
                placeholder="Enter Loyalty ID"
                className="form-input w-[140px] pl-3 pr-8 py-1 bg-transparent border border-gray-600 text-white placeholder-gray-400 text-sm"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-200 transition-colors"
              >
                <img src="/assets/user.svg" alt="User" className="h-3" />
              </button>
            </form>
          </div>

          {memberData && (
            <div className="flex items-center space-x-4">
              <div>
                <p className="text-sm">
                  {memberData.firstName} {memberData.lastName}
                </p>
                <div className="flex items-center space-x-2 text-xs text-gray-400">
                  <span>{memberData.tiers.find(t => t.primary)?.level.name}</span>
                  <span>|</span>
                  <span>{pointsBalance.toLocaleString()} Points</span>
                </div>
              </div>
            </div>
          )}

          <div className="relative w-8 h-8">
            <img
              src={cartItems ? "/assets/shopping-bag-white.svg" : "/assets/shopping-bag.svg"}
              alt="Shopping Bag"
              className="w-full h-full"
            />
            <Link to="shopping-bag">
              <span className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-[18%] text-black text-xs font-bold w-4 h-4 flex items-center justify-center rounded-full">
                {cartItems}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;