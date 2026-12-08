import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MapPin } from 'lucide-react';
import { useLocations } from '../../hooks/useLocations';
import { setSelectedLocation } from '../../store/slices/locationSlice';

export function LocationSelector({ disabled = false }) {
  const dispatch = useDispatch();
  const { isLoading, error } = useLocations();
  const { locations, selectedLocation } = useSelector(state => state.location);

  const handleLocationChange = (locationNumber) => {
    const newLocation = locations.find(loc => loc.number === locationNumber);
    if (newLocation) {
      dispatch(setSelectedLocation(newLocation));
    }
  };

  return (
    <div className="space-y-2">
      <div className="relative w-full">
        <select
          value={selectedLocation?.number || ''}
          onChange={(e) => handleLocationChange(e.target.value)}
          disabled={disabled || isLoading || error}
          className="w-[250px] appearance-none bg-white border border-gray-300 rounded-md py-1 pl-10 pr-4 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="" className="pl-10">
            Select a location
          </option>
          {locations.map((location) => (
            <option key={location._id} value={location.number} className="pl-5">
              {location.name} - {location.country} - {location.desc}
            </option>
          ))}
        </select>

        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
          <MapPin className="h-5 w-5 text-gray-400" />
        </div>
      </div>
    </div>
  );
}