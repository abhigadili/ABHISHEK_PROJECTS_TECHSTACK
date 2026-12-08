import React, { useEffect, useRef, useState } from 'react';
import { MdSearch } from 'react-icons/md';
import { ApiService } from "../services/APIServices";
import { Layers } from 'lucide-react';

interface Location {
    name: string;
    city: string;
    state: string;
    zipCode: string;
    _id: string;
    status: string;
}


function LocationsPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [city, setCity] = useState('');
    const [state, setState] = useState('');
    const [zip, setZip] = useState('');
    const [storeId, setStoreId] = useState('');
    const [locations, setLocations] = useState<Location[]>([]);
    const [selectedType, setSelectedType] = useState('Individual Selection');
    const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const locationsPerPage = 15;
    const hasFetched = useRef(false);
    const selectAllRef = useRef<HTMLInputElement>(null);

    // Update the filtering logic
    const filteredLocations = locations.filter(location => {
        // Check if no filter is applied
        if (!searchTerm && !city && !state && !zip && !storeId) {
            return true; // Return all locations when no filter is applied
        }

        // Apply filters if they are set
        const matchesSearchTerm = location.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCity = location.city?.toLowerCase().includes(city.toLowerCase());
        const matchesState = location.state?.toLowerCase().includes(state.toLowerCase());
        const matchesZip = location.zipCode?.toLowerCase().includes(zip.toLowerCase());
        const matchesStoreId = location._id.toLowerCase().includes(storeId.toLowerCase());
        return matchesSearchTerm && matchesCity && matchesState && matchesZip && matchesStoreId;
    });

    // Pagination
    const indexOfLastLocation = currentPage * locationsPerPage;
    const indexOfFirstLocation = indexOfLastLocation - locationsPerPage;
    const currentLocations = filteredLocations.slice(indexOfFirstLocation, indexOfLastLocation);


    useEffect(() => {
        if (!hasFetched.current) {
            fetchLocations();
            hasFetched.current = true;
        }
    }, []);

    useEffect(() => {
        if (selectAllRef.current) {
            selectAllRef.current.indeterminate =
                selectedLocations.length > 0 && selectedLocations.length < currentLocations.length;
        }
    }, [selectedLocations]);

    // Select all checkbox handler
    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedLocations(currentLocations.map(loc => loc._id));
        } else {
            setSelectedLocations([]);
        }
    };


    // Individual location selection handler
    const handleLocationSelect = (id: string) => {
        setSelectedLocations(prev =>
            prev.includes(id)
                ? prev.filter(locId => locId !== id)
                : [...prev, id]
        );
    };
    const fetchLocations = async () => {
        try {
            let data = await ApiService.getLocations();
            setLocations(data);
            if (data.length > 0) {
                setSelectedType(data[0].name); // Default to first item
            }
        } catch (err) {
            console.error("Failed to fetch Named Lists");
        }
    };



    // Pagination handlers
    const pageNumbers = [];
    for (let i = 1; i <= Math.ceil(filteredLocations.length / locationsPerPage); i++) {
        pageNumbers.push(i);
    }

    return (
        <div className="bg-white rounded-lg shadow-md border border-[1px] border-gray-300 border-solid">
            <div className="border-b border-b-[1px] border-gray-300 border-solid">
                <h2 className="text-xl font-bold p-6">Locations</h2>
            </div>
            <div className="p-6">
                {/* Search and Manage Named List Row */}
                <div className="flex justify-between mb-4">
                    <div className="flex items-center w-2/4 mr-4">
                        <div className="relative w-full">
                            <input
                                type="text"
                                placeholder="Search locations..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <MdSearch className="absolute left-3 top-3 text-gray-400" />
                        </div>
                    </div>
                    <button
                        className="w-1/ bg-blue-500 text-white px-4 py-2 rounded-md flex items-center hover:bg-blue-600 transition-colors"
                    >
                        <Layers className="mr-2" /> Manage Named List
                    </button>
                </div>

                {/* Filter Row */}
                <div className="grid grid-cols-4 gap-4 mb-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                        <input
                            type="text"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="Enter city"
                            className="w-full border border-gray-300 rounded-md p-2"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                        <input
                            type="text"
                            value={state}
                            onChange={(e) => setState(e.target.value)}
                            placeholder="Enter state"
                            className="w-full border border-gray-300 rounded-md p-2"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">ZIP</label>
                        <input
                            type="text"
                            value={zip}
                            onChange={(e) => setZip(e.target.value)}
                            placeholder="Enter ZIP"
                            className="w-full border border-gray-300 rounded-md p-2"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Store ID</label>
                        <input
                            type="text"
                            value={storeId}
                            onChange={(e) => setStoreId(e.target.value)}
                            placeholder="Enter Store ID"
                            className="w-full border border-gray-300 rounded-md p-2"
                        />
                    </div>
                </div>

                <table className="w-full border-collapse">
                    <thead>
                        <tr className="bg-gray-100">
                            {/* Select All Checkbox */}
                            <th className="py-2 pl-2 w-12">
                                <input
                                    type="checkbox"
                                    ref={selectAllRef}
                                    onChange={handleSelectAll}
                                    checked={selectedLocations.length === currentLocations.length && currentLocations.length > 0}
                                />
                            </th>
                            <th className="p-2 text-left">Select All</th>

                            {/* Select Type Dropdown */}
                            <th className="p-2 text-left w-48">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Select Type</label>
                                    <select
                                        value={selectedType}
                                        onChange={(e) => setSelectedType(e.target.value)}
                                        className="border border-gray-300 rounded-md p-2"
                                    >
                                        <option>Individual Location</option>
                                    </select>
                                </div>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentLocations.map((location) => (
                            <tr key={location._id} className="hover:bg-gray-50">
                                {/* Individual checkboxes */}
                                <td className="py-2 pl-4 w-12">
                                    <input
                                        type="checkbox"
                                        checked={selectedLocations.includes(location._id)}
                                        onChange={() => handleLocationSelect(location._id)}
                                    />
                                </td>
                                <td className="p-2">
                                    <div className="font-semibold">{location.name}</div>
                                    <div className="text-sm text-gray-500">
                                        {location.city}, {location.state} {location.zipCode} (Store ID: {location._id})
                                    </div>
                                </td>
                                {/* Status Column */}
                                <td className="p-2">
                                    <span className={`
                        px-2 py-1 rounded-full text-xs 
                        ${location.status === 'Active'
                                            ? 'bg-green-200 text-green-800'
                                            : 'bg-red-200 text-red-800'
                                        }
                    `}>
                                        {location.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>


                {/* Pagination */}
                <div className="flex justify-center mt-4">
                    {pageNumbers.map(number => (
                        <button
                            key={number}
                            onClick={() => setCurrentPage(number)}
                            className={`mx-1 px-3 py-1 rounded ${currentPage === number
                                ? 'bg-blue-500 text-white'
                                : 'bg-gray-200 text-gray-700'
                                }`}
                        >
                            {number}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default LocationsPage;