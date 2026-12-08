// LoaderContext.tsx
import React, { createContext, useState, useContext, ReactNode } from 'react';

// Create a global loader state that can be accessed outside React components
export const globalLoaderState = {
    isLoading: false,
    setLoading: (loading: boolean) => {
        globalLoaderState.isLoading = loading;
        // Notify all subscribers
        globalLoaderState.subscribers.forEach(callback => callback(loading));
    },
    subscribers: new Set<(loading: boolean) => void>(),
    subscribe: (callback: (loading: boolean) => void) => {
        globalLoaderState.subscribers.add(callback);
        return () => {
            globalLoaderState.subscribers.delete(callback);
        };
    }
};

// React context for the loader
interface LoaderContextType {
    isLoading: boolean;
    setIsLoading: (loading: boolean) => void;
}

const LoaderContext = createContext<LoaderContextType>({ isLoading: false, setIsLoading: () => { } });

export const useLoaderContext = () => useContext(LoaderContext);

interface LoaderProviderProps {
    children: ReactNode;
}

export const LoaderProvider: React.FC<LoaderProviderProps> = ({ children }) => {
    const [isLoading, setIsLoading] = useState(false);

    // Subscribe to global loader state changes
    React.useEffect(() => {
        const unsubscribe = globalLoaderState.subscribe((loading) => {
            // Force a React state update when global state changes
            setIsLoading(loading);
        });

        // Initialize with current state
        setIsLoading(globalLoaderState.isLoading);

        return unsubscribe;
    }, []);

    // Function to update both local and global state
    const updateLoading = (loading: boolean) => {
        setIsLoading(loading);
        globalLoaderState.setLoading(loading);
    };

    return (
        <LoaderContext.Provider value={{ isLoading, setIsLoading: updateLoading }}>
            {children}
        </LoaderContext.Provider>
    );
};