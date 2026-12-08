import { Hotel, Spade } from 'lucide-react';
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../assets/icons/bclc-logo.png';
import Locations from './Locations';
import Profile from './Profie';

const Navigation: React.FC = () => {
  const location = useLocation();

  return (
    <nav className="bg-white shadow px-4 py-1 flex items-center justify-between h-70">
      {/* Logo */}
      <div className="text-2xl font-bold text-blue-600">
        <Link to="/">
          <img src={logo} alt="Logo" className="w-20" />
        </Link>
      </div>

      {/* Centered Menu Items */}
      <div className="flex justify-end space-x-4 items-center">
        <Link
          to="/hotel-booking"
          className={`h-70 flex items-center space-x-2 transition-colors px-4 border-b-2 ${
            location.pathname === '/hotel-booking'
              ? 'border-blue-500'
              : 'border-transparent hover:border-blue-300'
          }`}
        >
          <span className="flex items-center space-x-3">
            <Hotel />
            <span>Hotel Booking</span>
          </span>
        </Link>
        <Link
          to="/casino"
          className={`h-70 flex items-center space-x-2 transition-colors px-4 border-b-2 ${
            location.pathname === '/casino'
              ? 'border-blue-500'
              : 'border-transparent hover:border-blue-300'
          }`}
        >
          <span className="flex items-center space-x-3">
            <Spade />
            <span>Casino</span>
          </span>
        </Link>
        <Locations />
        <Profile />
      </div>
    </nav>
  );
};

export default Navigation;
