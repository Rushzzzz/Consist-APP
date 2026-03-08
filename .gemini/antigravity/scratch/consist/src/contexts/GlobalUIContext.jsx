import React, { createContext, useContext, useState, useEffect } from 'react';

const GlobalUIContext = createContext(null);

export function GlobalUIProvider({ children }) {
    const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
    const [isNotificationCenterOpen, setIsNotificationCenterOpen] = useState(false);

    // Close overlays on escape
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setIsCommandPaletteOpen(false);
                setIsNotificationCenterOpen(false);
            }
            // Global shortcut for command palette (Ctrl/Cmd + K)
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setIsCommandPaletteOpen(prev => !prev);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const toggleCommandPalette = () => setIsCommandPaletteOpen(prev => !prev);
    const toggleNotificationCenter = () => setIsNotificationCenterOpen(prev => !prev);

    return (
        <GlobalUIContext.Provider value={{
            isCommandPaletteOpen,
            setIsCommandPaletteOpen,
            toggleCommandPalette,
            isNotificationCenterOpen,
            setIsNotificationCenterOpen,
            toggleNotificationCenter
        }}>
            {children}
        </GlobalUIContext.Provider>
    );
}

export function useGlobalUI() {
    return useContext(GlobalUIContext);
}
