import { Ticket, X } from 'lucide-react';
import React, { useState } from 'react';

interface TicketModalProps {
  id: string;
  onClose: () => void;
  onInsert: (amount: number, fsp: number, id: string) => void;
}

const TicketModal: React.FC<TicketModalProps> = ({ onClose, onInsert, id }) => {
  const [formData, setFormData] = useState({amount: '100', fsp: '0'});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseInt(formData.amount || '0', 10);
    const numFsp = parseInt(formData.fsp || '0', 10);
    if (numAmount > 0 || numFsp > 0) {
      onInsert(numAmount, numFsp, id);
    }else{
      alert(`Please enter a valid Ticket Amount or Free Credit.`);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-96 relative machine-gradient border-2 border-yellow-400">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-300 hover:text-white"
        >
          <X className="w-6 h-6" />
        </button>
        
        <div className="flex items-center gap-3 mb-6">
          <Ticket className="w-8 h-8 text-yellow-400" />
          <h2 className="text-2xl font-bold text-white">Insert Ticket</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
        <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              Ticket Amount (Credits)
            </label>
            <input
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData({...formData, amount: e.target.value})}
              className="w-full px-4 py-2 rounded-md bg-gray-800 text-white border border-gray-600 
                focus:border-yellow-400 focus:ring focus:ring-yellow-400/50 focus:ring-opacity-50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              Free Play
            </label>
            <input
              type="number"
              value={formData.fsp}
              onChange={(e) => setFormData({...formData, fsp: e.target.value})}
              className="w-full px-4 py-2 rounded-md bg-gray-800 text-white border border-gray-600 
                focus:border-yellow-400 focus:ring focus:ring-yellow-400/50 focus:ring-opacity-50"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 text-lg font-bold text-white bg-gradient-to-r from-yellow-500 
              to-yellow-600 rounded-md shadow-lg hover:from-yellow-600 hover:to-yellow-700 
              transform hover:scale-105 transition-all"
          >
            Insert Ticket
          </button>
        </form>
      </div>
    </div>
  );
};

export default TicketModal;