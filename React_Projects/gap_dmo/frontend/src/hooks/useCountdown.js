import React, { useState, useEffect } from 'react';
import {
    Crown,
    Target,
    Clock,
    Gift,
    CheckCircle,
    Hourglass,
} from 'lucide-react';
import { formatNumber } from '../utils/formatter';

// Custom hook for countdown timer
export function useCountdown(expiryDate) {
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        if (!expiryDate) {
            setTimeLeft('');
            return;
        }

        const calculateTimeLeft = () => {
            const now = new Date().getTime();
            const expiry = new Date(expiryDate).getTime();
            const difference = expiry - now;

            if (difference <= 0) return 'Expired';

            const days = Math.floor(difference / (1000 * 60 * 60 * 24));
            const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((difference % (1000 * 60)) / 1000);

            const format = (n) => n.toString().padStart(2, '0');

            if (days > 0) {
                return `${days}d ${format(hours)}h ${format(minutes)}m ${format(seconds)}s`;
            }
            return `${format(hours)}h ${format(minutes)}m ${format(seconds)}s`;
        };

        setTimeLeft(calculateTimeLeft());
        const timer = setInterval(() => setTimeLeft(calculateTimeLeft()), 1000);
        return () => clearInterval(timer);
    }, [expiryDate]);

    return timeLeft;
}
