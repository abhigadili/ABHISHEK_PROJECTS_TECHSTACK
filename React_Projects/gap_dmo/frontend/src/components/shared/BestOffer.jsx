import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { usePointsToDollars } from '../../hooks/usePointsToDollars';

const BestOffer = ({ offers }) => {
    const [currentOffers, setCurrentOffers] = useState([]);
    const { selectedLocation } = useSelector(state => state.location);
    const { pointsToCad } = usePointsToDollars();
    
    useEffect(() => {
        const offersArray = Array.isArray(offers) ? offers : Object.values(offers);
        setCurrentOffers(offersArray);
    }, [offers]);

    if (!currentOffers.length) {
        return null;
    }

    return (
        <div className="space-y-4">
            {currentOffers.map((offer) => (
                <div key={offer._id} className="flex justify-between">
                    <span className="font-small text-green-600 font-semibold">{offer.name}</span>
                    {selectedLocation?.country === 'Canada' && pointsToCad ? (
                        <span className="text-green-600 font-semibold">
                            -CA${Math.abs((offer.discount || offer.value))?.toFixed(2)}
                        </span>
                    ) : (
                        <span className="text-green-600 font-semibold">
                            -${Math.abs(offer.discount || offer.value)?.toFixed(2)}
                        </span>
                    )}
                </div>
            ))}
        </div>
    );
};

export default BestOffer;