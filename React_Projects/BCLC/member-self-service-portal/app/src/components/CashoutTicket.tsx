import { Ticket as TicketIcon } from 'lucide-react';
import type { IEarnSummary, Ticket } from '../types';
import EarnSummary from './EarnSummary';

interface CashoutTicketProps {
  ticket: Ticket;
  earnSummary: IEarnSummary;
  onClose: () => void;
}

const CashoutTicket = ({ ticket, onClose, earnSummary }: CashoutTicketProps) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full relative machine-gradient 
        border-2 border-yellow-400 animate-bounce-slow">
        <div className="flex flex-col items-center gap-4">
          <div className="flex justify-center space-x-1 items-center">
            <TicketIcon className="w-16 h-16 text-yellow-400" />
            <h2 className="text-3xl font-bold text-white text-center">
              Ticket Printed!</h2>
          </div>

          <div className="w-full p-4 bg-white rounded-lg mt-4 max-h-[500px] overflow-y-auto">
            <div className="border-2 border-dashed border-gray-300 p-4 rounded">
              <div className="flex justify-between space-x-1 items-center">
                <p className="text-gray-500 text-sm">Ticket ID</p>
                <p className="font-mono text-lg">{ticket.id}</p>
              </div>
              <div className="border-t border-gray-200 my-3"></div>
              <div className="flex justify-between space-x-1 items-center">
              <p className="text-gray-500 text-sm">Balance</p>
              <p className="font-bold text-emerald-600">{ticket.balance} Credits</p>
              </div>
                <div className="border-t border-gray-200 my-3"></div>
                <p className="text-gray-400 text-xs">
                  {ticket.created.toLocaleString()}
                </p>
                <div className="border-t border-gray-200 my-3"></div>
              <EarnSummary earnSummary={earnSummary} />
            </div>
          </div>

          <button
            onClick={onClose}
            className="mt-4 px-6 py-3 text-lg font-bold text-white bg-gradient-to-r 
              from-purple-600 to-pink-600 rounded-full shadow-lg hover:from-purple-700 
              hover:to-pink-700 transform hover:scale-105 transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CashoutTicket;