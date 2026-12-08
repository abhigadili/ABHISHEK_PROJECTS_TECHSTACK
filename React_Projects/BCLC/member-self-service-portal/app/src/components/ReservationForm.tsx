import { CalendarDays, CreditCard, Mail, Moon, User } from 'lucide-react';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import ProductService from '../services/products/ProductService';
import { RootState } from '../store/store';
import { Reservation, Room } from '../types';
import { formatCurrency } from '../utils/calculations';
import { calculateNights, formatDateForInput } from '../utils/dateUtils';
import { useAppContext } from './AppContext';
import { LoyaltyContext } from '../App';

interface ReservationFormProps {
  onSubmit: (reservation: Partial<Reservation>) => void;
}

export default function ReservationForm({ onSubmit }: ReservationFormProps) {
  const { startLoading, completeLoading, appConfig } = useAppContext();
  const { loyaltyId } = useContext(LoyaltyContext);

  const member: any = useSelector((state: RootState) => state.member);
  const firstNameRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    loyaltyNumber: '',
    roomNumber: '',
    checkIn: '',
    checkOut: '',
  });
  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);

  useEffect(() => {
    firstNameRef.current?.focus();
  }, []);

  useEffect(() => {
    getHotels();
  }, [])

  useEffect(() => {
    if (member?.member) {
      setFormData({
        firstName: member.member.firstName,
        lastName: member.member.lastName,
        email: member.member.email,
        loyaltyNumber: loyaltyId,
        roomNumber: '',
        checkIn: '',
        checkOut: '',
      });
    }
  }, [member]);

  const getHotels = async () => {
    startLoading();
    const availableRooms: Room[] = await ProductService.getProducts('Hotel', appConfig.config.REST_URL);
    setAvailableRooms(availableRooms);
    completeLoading();
  }

  const nights = calculateNights(formData.checkIn, formData.checkOut);
  const selectedRoom = availableRooms.find(r => r.sku === formData.roomNumber) as Room;
  const roomRate = selectedRoom?.cost || 0;
  const taxRate = 0.10; // 10% tax
  const taxAmount = roomRate * taxRate;
  const totalPerNight = roomRate + taxAmount;
  const totalAmount = totalPerNight * nights;

  const handleSubmit = (e: React.FormEvent) => {
    if (!availableRooms.length) {
      return
    }
    e.preventDefault();
    onSubmit({
      ...formData,
      room: selectedRoom,
      status: 'reserved',
      totalAmount,
    });
    setFormData({
      firstName: member.member.firstName,
      lastName: member.member.lastName,
      email: member.member.email,
      loyaltyNumber: member.member.loyaltyId,
      roomNumber: '',
      checkIn: '',
      checkOut: '',
    });
    firstNameRef.current?.focus();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">First Name</label>
          <div className="relative rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <User className="h-4 w-4 text-gray-400" />
            </div>
            <input
              ref={firstNameRef}
              type="text"
              required
              className="form-input block w-full rounded-md border-gray-300 pl-10 py-2 focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Last Name</label>
          <div className="relative rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <User className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              required
              className="form-input block w-full rounded-md border-gray-300 pl-10 py-2 focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Email</label>
          <div className="relative rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Mail className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="email"
              required
              className="form-input block w-full rounded-md border-gray-300 pl-10 py-2 focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Loyalty Number</label>
          <div className="relative rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <CreditCard className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              disabled
              title="Loyalty Member # cannot be updated."
              className="form-input block w-full rounded-md border-gray-300 pl-10 py-2 disabled:text-gray-500 disabled:cursor-not-allowed"
              value={formData.loyaltyNumber}
            />
          </div>
        </div>
      </div>

      {
        !!availableRooms.length && (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Room</label>
            <select
              required
              className="form-select block w-full rounded-md border-gray-300 py-2 focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              value={formData.roomNumber}
              onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
            >
              <option value="">Select a room</option>
              {availableRooms.map((room) => (
                <option key={room.sku} value={room.sku}>
                  {room.name} - {formatCurrency(room.cost)}/night + 10% tax
                </option>
              ))}
            </select>
          </div>
        )
      }

      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Check-in Date</label>
          <div className="relative rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <CalendarDays className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="date"
              required
              className="form-input block w-full rounded-md border-gray-300 pl-10 py-2 focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              value={formatDateForInput(formData.checkIn) ?? ''}
              onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })}
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Check-out Date</label>
          <div className="relative rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <CalendarDays className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="date"
              required
              className="form-input block w-full rounded-md border-gray-300 pl-10 py-2 focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              value={formatDateForInput(formData.checkOut) ?? ''}
              onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
            />
          </div>
        </div>
      </div>

      {nights > 0 && roomRate > 0 && (
        <div className="bg-gray-50 rounded-lg p-4 space-y-2">
          <div className="flex items-center justify-between text-gray-700">
            <div className="flex items-center">
              <Moon className="h-4 w-4 mr-2" />
              <span>{nights} night{nights !== 1 ? 's' : ''} × {formatCurrency(roomRate)}</span>
            </div>
            <span>{formatCurrency(roomRate * nights)}</span>
          </div>
          <div className="flex items-center justify-between text-gray-600">
            <span>Tax (10%)</span>
            <span>{formatCurrency(taxAmount * nights)}</span>
          </div>
          <div className="flex items-center justify-between text-lg font-semibold text-gray-900 pt-2 border-t border-gray-200">
            <span>Total</span>
            <span>{formatCurrency(totalAmount)}</span>
          </div>
        </div>
      )}

      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-2.5 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200"
      >
        Make Reservation
      </button>
    </form>
  );
}
