import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { playLevelUp } from '../utils/audio';

const AuthContext = createContext(null);

const XP_PER_COMPLETION = 10;
const XP_PER_STREAK_BONUS = 5; // extra per 7-day streak milestone

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);       // null = not loaded yet
    const [isGuest, setIsGuest] = useState(false);
    const [loading, setLoading] = useState(true);
    const [levelUpData, setLevelUpData] = useState(null);

    useEffect(() => {
        try {
            const storedGuest = localStorage.getItem('consist_guest');
            const storedUser = localStorage.getItem('consist_user');
            const token = localStorage.getItem('consist_token');

            if (storedGuest === 'true') {
                const rawGuestData = localStorage.getItem('consist_guest_data');
                const guestData = rawGuestData && rawGuestData !== 'undefined' ? JSON.parse(rawGuestData) : {};
                setUser({
                    id: 'guest',
                    name: guestData.name || 'Guest',
                    email: 'guest@consist.app',
                    plan: 'free',
                    xp: guestData.xp || 0,
                    level: guestData.level || 1,
                    isGuest: true,
                });
                setIsGuest(true);
            } else if (storedUser && storedUser !== 'undefined' && token) {
                const parsed = JSON.parse(storedUser);
                setUser(parsed);
                axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            }
        } catch (error) {
            console.error('Auth Context initialization error:', error);
            // Clear corrupted state
            localStorage.removeItem('consist_guest');
            localStorage.removeItem('consist_user');
            localStorage.removeItem('consist_token');
        } finally {
            setLoading(false);
        }
    }, []);

    const login = async (email, password) => {
        await new Promise(resolve => setTimeout(resolve, 800)); // Artificial network delay
        const res = await axios.post('/api/auth/login', { email, password });
        const { token, user: u } = res.data;
        localStorage.setItem('consist_token', token);
        localStorage.setItem('consist_user', JSON.stringify(u));
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setUser(u);
        setIsGuest(false);
        return u;
    };

    const register = async (name, email, password) => {
        await new Promise(resolve => setTimeout(resolve, 800)); // Artificial network delay
        const res = await axios.post('/api/auth/register', { name, email, password });
        const { token, user: u } = res.data;
        localStorage.setItem('consist_token', token);
        localStorage.setItem('consist_user', JSON.stringify(u));
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setUser(u);
        setIsGuest(false);
        return u;
    };

    const continueAsGuest = (name = 'Guest') => {
        const guestUser = {
            id: 'guest',
            name,
            email: 'guest@consist.app',
            plan: 'free',
            xp: 0,
            level: 1,
            isGuest: true,
            hasCompletedOnboarding: false,
        };
        localStorage.setItem('consist_guest', 'true');
        localStorage.setItem('consist_guest_data', JSON.stringify({ name, xp: 0, level: 1, hasCompletedOnboarding: false }));
        setUser(guestUser);
        setIsGuest(true);
    };

    const logout = () => {
        localStorage.removeItem('consist_token');
        localStorage.removeItem('consist_user');
        localStorage.removeItem('consist_guest');
        localStorage.removeItem('consist_guest_data');
        delete axios.defaults.headers.common['Authorization'];
        setUser(null);
    };

    const toggleSound = () => {
        setUser(prev => {
            if (!prev) return prev;
            const updated = { ...prev, soundEnabled: !prev.soundEnabled };
            if (prev.isGuest) {
                localStorage.setItem('consist_guest_data', JSON.stringify({ ...prev, soundEnabled: updated.soundEnabled }));
            } else {
                localStorage.setItem('consist_user', JSON.stringify(updated));
                axios.patch('/api/auth/profile', { soundEnabled: updated.soundEnabled }).catch(() => { });
            }
            return updated;
        });
    };

    const completeOnboarding = async () => {
        setUser(prev => {
            if (!prev) return prev;
            const updated = { ...prev, hasCompletedOnboarding: true };
            if (prev.isGuest) {
                const guestData = JSON.parse(localStorage.getItem('consist_guest_data') || '{}');
                localStorage.setItem('consist_guest_data', JSON.stringify({ ...guestData, hasCompletedOnboarding: true }));
            } else {
                localStorage.setItem('consist_user', JSON.stringify(updated));
                axios.patch('/api/auth/profile', { hasCompletedOnboarding: true }).catch(() => { });
            }
            return updated;
        });
    };

    const addXP = (amount) => {
        setUser(prev => {
            if (!prev) return prev;
            const newXP = (prev.xp || 0) + amount;
            const newLevel = Math.floor(newXP / 100) + 1;

            // Check for level up
            if (newLevel > prev.level) {
                // Set state to trigger modal externally if desired
                setLevelUpData(newLevel);
                if (prev.soundEnabled !== false) {
                    playLevelUp();
                }
            }

            const updated = { ...prev, xp: newXP, level: newLevel };
            if (prev.isGuest) {
                localStorage.setItem('consist_guest_data', JSON.stringify({ name: prev.name, xp: newXP, level: newLevel, soundEnabled: prev.soundEnabled }));
            } else {
                localStorage.setItem('consist_user', JSON.stringify(updated));
                // Also update server
                axios.patch('/api/auth/xp', { xp: newXP, level: newLevel }).catch(() => { });
            }
            return updated;
        });
    };

    return (
        <AuthContext.Provider value={{
            user,
            isGuest: user?.isGuest || false,
            loading,
            isPro: user?.plan === 'pro',
            login,
            register,
            continueAsGuest,
            logout,
            addXP,
            toggleSound,
            completeOnboarding,
            levelUpData,
            setLevelUpData,
            hasCompletedOnboarding: user?.hasCompletedOnboarding ?? true,
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
