import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { format, subDays, parseISO } from 'date-fns';
import axios from 'axios';
import { useAuth } from './AuthContext';

const HabitContext = createContext(null);

const LS_HABITS_KEY = 'consist_habits';
const LS_LOGS_KEY = 'consist_logs';

// Utility: today's date string
const today = () => format(new Date(), 'yyyy-MM-dd');

// Utility: generate last N days array
const getLastNDays = (n) => {
    const days = [];
    for (let i = n - 1; i >= 0; i--) {
        days.push(format(subDays(new Date(), i), 'yyyy-MM-dd'));
    }
    return days;
};

// streak calc from logs for a habit
function calcStreaks(logs = {}) {
    let current = 0;
    let longest = 0;
    let temp = 0;
    const sortedDates = Object.keys(logs).sort();
    if (!sortedDates.length) return { current: 0, longest: 0 };

    // current streak (going back from today)
    let d = new Date();
    while (true) {
        const ds = format(d, 'yyyy-MM-dd');
        if (logs[ds]?.done) {
            current++;
            d = subDays(d, 1);
        } else if (ds === format(new Date(), 'yyyy-MM-dd')) {
            // today not done yet — check yesterday for ongoing
            d = subDays(d, 1);
            if (!logs[format(d, 'yyyy-MM-dd')]?.done) break;
        } else {
            break;
        }
    }

    // longest streak
    for (let i = 0; i < sortedDates.length; i++) {
        if (logs[sortedDates[i]]?.done) {
            temp++;
            if (temp > longest) longest = temp;
        } else {
            temp = 0;
        }
    }

    return { current, longest };
}

export function HabitProvider({ children }) {
    const { user, isGuest, addXP } = useAuth();
    const [habits, setHabits] = useState([]);
    const [logs, setLogs] = useState({});   // { habitId: { 'yyyy-MM-dd': { done, mood, reason, frozen } } }
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // --- Load data ---
    useEffect(() => {
        if (!user) return;
        if (isGuest) {
            const h = JSON.parse(localStorage.getItem(LS_HABITS_KEY) || '[]');
            const l = JSON.parse(localStorage.getItem(LS_LOGS_KEY) || '{}');
            setHabits(h);
            setLogs(l);
            setLoading(false);
        } else {
            // Load from API
            Promise.all([
                axios.get('/api/habits'),
                axios.get('/api/logs'),
            ]).then(([hRes, lRes]) => {
                setHabits(hRes.data);
                setLogs(lRes.data);
                setLoading(false);
            }).catch(() => {
                // Fallback to local if offline
                const h = JSON.parse(localStorage.getItem(LS_HABITS_KEY) || '[]');
                const l = JSON.parse(localStorage.getItem(LS_LOGS_KEY) || '{}');
                setHabits(h);
                setLogs(l);
                setLoading(false);
            });
        }
    }, [user, isGuest]);

    // --- Persist (guest) ---
    const persistLocal = (h, l) => {
        localStorage.setItem(LS_HABITS_KEY, JSON.stringify(h));
        localStorage.setItem(LS_LOGS_KEY, JSON.stringify(l));
    };

    // --- CRUD Habits ---
    const addHabit = async (habitData) => {
        const newHabit = {
            id: Date.now().toString(),
            name: habitData.name,
            description: habitData.description || '',
            color: habitData.color || '#8b5cf6',
            icon: habitData.icon || '⭐',
            pinned: false,
            archived: false,
            createdAt: new Date().toISOString(),
        };

        if (isGuest) {
            const updated = [newHabit, ...habits];
            setHabits(updated);
            persistLocal(updated, logs);
        } else {
            const res = await axios.post('/api/habits', newHabit);
            setHabits(prev => [res.data, ...prev]);
        }
        return newHabit;
    };

    const updateHabit = async (id, updates) => {
        if (isGuest) {
            const updated = habits.map(h => h.id === id ? { ...h, ...updates } : h);
            setHabits(updated);
            persistLocal(updated, logs);
        } else {
            await axios.put(`/api/habits/${id}`, updates);
            setHabits(prev => prev.map(h => h.id === id ? { ...h, ...updates } : h));
        }
    };

    const deleteHabit = async (id) => {
        if (isGuest) {
            const updated = habits.filter(h => h.id !== id);
            const newLogs = { ...logs };
            delete newLogs[id];
            setHabits(updated);
            setLogs(newLogs);
            persistLocal(updated, newLogs);
        } else {
            await axios.delete(`/api/habits/${id}`);
            setHabits(prev => prev.filter(h => h.id !== id));
        }
    };

    const togglePin = (id) => updateHabit(id, { pinned: !habits.find(h => h.id === id)?.pinned });
    const toggleArchive = (id) => updateHabit(id, { archived: !habits.find(h => h.id === id)?.archived });

    // --- Logging ---
    const getLog = (habitId, date) => logs[habitId]?.[date] || null;

    const toggleDay = async (habitId, date, mood = null, reason = null) => {
        const existing = logs[habitId]?.[date];
        const isDone = !existing?.done;
        const logEntry = { done: isDone, mood, reason, frozen: false };

        const newLogs = {
            ...logs,
            [habitId]: {
                ...(logs[habitId] || {}),
                [date]: logEntry,
            }
        };

        setLogs(newLogs);

        if (isDone) {
            const { current } = calcStreaks(newLogs[habitId]);
            const streakBonus = current > 0 && current % 7 === 0 ? 5 : 0;
            addXP(10 + streakBonus);
        }

        if (isGuest) {
            persistLocal(habits, newLogs);
        } else {
            await axios.post(`/api/logs/${habitId}/${date}`, logEntry).catch(() => { });
        }
    };

    const freezeDay = async (habitId, date) => {
        const newLogs = {
            ...logs,
            [habitId]: {
                ...(logs[habitId] || {}),
                [date]: { done: false, frozen: true },
            }
        };
        setLogs(newLogs);
        if (isGuest) {
            persistLocal(habits, newLogs);
        } else {
            await axios.post(`/api/logs/${habitId}/${date}`, { done: false, frozen: true }).catch(() => { });
        }
    };

    // --- Computed ---
    const getStreaks = (habitId) => calcStreaks(logs[habitId] || {});

    const getCompletionRate = (habitId, days = 30) => {
        const dates = getLastNDays(days);
        const habitLogs = logs[habitId] || {};
        const done = dates.filter(d => habitLogs[d]?.done || habitLogs[d]?.frozen).length;
        return Math.round((done / days) * 100);
    };

    const getWeeklyScore = (habitId) => {
        const dates = getLastNDays(7);
        const habitLogs = logs[habitId] || {};
        const done = dates.filter(d => habitLogs[d]?.done).length;
        return Math.round((done / 7) * 100);
    };

    const getFilteredHabits = () => {
        const active = habits.filter(h => !h.archived);
        const q = searchQuery.toLowerCase();
        const filtered = q
            ? active.filter(h => h.name.toLowerCase().includes(q) || h.description.toLowerCase().includes(q))
            : active;
        return [
            ...filtered.filter(h => h.pinned),
            ...filtered.filter(h => !h.pinned),
        ];
    };

    const getArchivedHabits = () => habits.filter(h => h.archived);

    const getLastNDaysForHabit = (n = 14) => getLastNDays(n);

    return (
        <HabitContext.Provider value={{
            habits, logs, loading, searchQuery, setSearchQuery,
            addHabit, updateHabit, deleteHabit, togglePin, toggleArchive,
            toggleDay, freezeDay, getLog,
            getStreaks, getCompletionRate, getWeeklyScore,
            getFilteredHabits, getArchivedHabits, getLastNDaysForHabit,
        }}>
            {children}
        </HabitContext.Provider>
    );
}

export function useHabits() {
    return useContext(HabitContext);
}
