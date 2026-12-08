import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { FormControl, MenuItem, Select } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { useLocationService } from '@/hooks/useLocationService';
import { setLocation } from '@/store/slices/locationSlice';

interface Location {
  name: string;
  number: string;
  ext: {
    operator?: string;
    hideInMSSP?: boolean;
  };
}

const LocationSelect = () => {
  const dispatch = useDispatch();
  const { getLocations } = useLocationService();
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedLocation, setSelectedLocation] = useState('');

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const data = await getLocations();
        const filteredLocations = data.filter(
          (location: Location) => !location.ext.hideInMSSP
        );
        setLocations(filteredLocations);
        if (filteredLocations.length > 0) {
          handleLocationChange(filteredLocations[0].number);
        }
      } catch (error) {
        console.error('Error fetching locations:', error);
      }
    };

    fetchLocations();
  }, [getLocations]);

  const handleLocationChange = (value: string) => {
    setSelectedLocation(value);
    dispatch(setLocation(value));
  };

  return (
    <FormControl size="small" sx={{ minWidth: 200 }}>
      <Select
        value={selectedLocation}
        onChange={(e) => handleLocationChange(e.target.value)}
        startAdornment={<LocationOnIcon sx={{ mr: 1 }} />}
      >
        {locations.map((location) => (
          <MenuItem key={location.number} value={location.number}>
            {location.ext.operator && location.ext.operator !== 'PlayNow'
              ? `${location.ext.operator} - `
              : ''}
            {location.name}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

export default LocationSelect;