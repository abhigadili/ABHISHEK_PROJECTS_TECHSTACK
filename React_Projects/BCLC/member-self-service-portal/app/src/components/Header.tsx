import { useLocation } from 'react-router-dom';
import { Hotel, Dices } from 'lucide-react';

export default function Header() {
  const location = useLocation(); // Get the current route path

  // Check if the current route matches specific paths
  const isHotelBooking = location.pathname === '/hotel-booking';

  return (
    <div className="text-slate-800 py-6 px-4">
      <div className="max-w-7xl mx-auto flex items-center justify-center">
        {isHotelBooking ? (
            <>
              <Hotel className="h-10 w-10 mr-3" />
              <div>
                <h1 className="text-3xl font-bold">Hotel Management System</h1>
                <p className="text-slate-500 mt-1">Manage reservations and guest services</p>
              </div>
            </>
          ) :  (
            <>
              <Dices className="h-10 w-10 mr-3" />
              <div>
                <h1 className="text-3xl font-bold">Casino Management System</h1>
                <p className="text-slate-500 mt-1">Experience world-class gaming and entertainment</p>
              </div>
            </>
          )}
      </div>
    </div>
  );
}
