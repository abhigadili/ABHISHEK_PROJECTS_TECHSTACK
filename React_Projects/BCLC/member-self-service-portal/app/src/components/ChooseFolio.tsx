import { useSelector } from "react-redux";
import { RootState } from "../store/store";
import { Reservation } from "../types";

interface ChooseFolioProps {
  selectedReservation: Reservation| null;
  setSelectedReservation: (reservation: Reservation | null) => void;
}
export const ChooseFolio = ({ selectedReservation, setSelectedReservation }: ChooseFolioProps) => {
  const reservations: Reservation[] = useSelector((state: RootState) => state.reservations).resrevations.filter(x => x.status !== 'checked-out');

  const handleSearch = (folioId: string) => {
    const reservation = reservations.find(
      r => r.folioId === folioId.toUpperCase()
    );
    setSelectedReservation(reservation ?? null);
  };

  return (<>
    {reservations.length > 0 &&
      (<form className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Reservation Number</label>
            <select
            defaultValue=''
              className="form-select block w-full rounded-md border-gray-300 py-2 focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50 disabled:cursor-not-allowed"
              value={selectedReservation?.folioId}
              onChange={(e) => {
                handleSearch(e.target.value);
              }}
            >
              {reservations.filter(r => r.status !== 'checked-out').map((reservation) => (
                <option key={reservation.folioId} value={reservation.folioId}>
                  {reservation.firstName} {reservation.lastName} ({reservation.folioId})
                </option>
              ))}
              <option value=''>Proceed without a Folio</option>
            </select>
          </div>
        </div>
      </div>
      </form>)
    }
  </>)
}

export default ChooseFolio;