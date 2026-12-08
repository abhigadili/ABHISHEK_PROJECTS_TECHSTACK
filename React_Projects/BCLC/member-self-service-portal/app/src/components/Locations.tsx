import { MapPinIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Url } from "../enums/url";
import ApiClient from "../services/api/apiClient";
import { setLocation } from "../store/reducers/location-reducer";
import { AppDispatch, RootState } from "../store/store";
import { useAppContext } from "./AppContext";
import { useSearchParams } from "react-router-dom";

const Locations = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { startLoading, appConfig, completeLoading } = useAppContext();

  const location = useSelector((state: RootState) => state.location).location;

  const [locations, setLocations] = useState([]);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    getLocations();
  }, []);

  const getLocations = async () => {
    startLoading();
    const response: any = await ApiClient.get(`${appConfig.config.REST_URL}/${Url.locations}`);
    const msspLocations = response.filter((location: any) => !location.ext.hideInMSSP);
    completeLoading();
    const urlLocationNumber = searchParams.get('location');
    let defaultLocation = msspLocations[0];

    if (urlLocationNumber) {
      const locationFromUrl = msspLocations.find(
        (loc: any) => loc.number === urlLocationNumber
      );

      if (locationFromUrl) {
        defaultLocation = locationFromUrl;
      }
    }

    setLocations(msspLocations);
    dispatch(
      setLocation({
        name: defaultLocation.name,
        number: defaultLocation.number,
        type: defaultLocation?.ext?.type || '',
        operator: defaultLocation?.ext?.operator || ''
      })
    );
  };

  const updateLocation = (number: string) => {
    const selectedLocation: any = locations.find(
      (loc: any) => loc.number === number
    );
    if (selectedLocation) {
      dispatch(setLocation({ name: selectedLocation.name, number: selectedLocation.number, type: selectedLocation?.ext?.type, operator: selectedLocation?.ext?.operator }));
    }
  };

  return (
    locations.length > 0 && (
      <div className="relative">
        <select
          onChange={(e) => updateLocation(e.target.value)}
          value={location.number}
          className="bg-white border border-gray-300 rounded pl-10 pr-8 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 appearance-none h-10"
        >
          {locations.map((loc: any, id: number) => (
            <option key={id} value={loc.number}>
              {((loc.ext.operator && loc.ext.operator !== 'PlayNow') ? loc.ext.operator + ' - ' : '') + loc.name || "Unnamed Location"}
            </option>
          ))}
        </select>
        <span className="absolute inset-y-0 left-3 flex items-center text-gray-500 pointer-events-none">
          <MapPinIcon className="h-5 w-5" />
        </span>
      </div>
    )
  );
};

export default Locations;
