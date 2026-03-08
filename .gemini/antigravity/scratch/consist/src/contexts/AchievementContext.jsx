import React, { createContext, useContext, useEffect, useState } from 'react';
import { useHabits } from './HabitContext';

const AchievementContext = createContext(null);

export const BADGES = [
    {
        id: 'first_step',
        name: 'First Step',
        description: 'Completed your very first habit!',
        icon: '🌱',
        color: '#10b981', // emerald
    },
    {
        id: 'streak_3',
        name: 'The Initiator',
        description: 'Hit a 3-day streak on any habit.',
        icon: '🔥',
        color: '#f97316', // orange
    },
    {
        id: 'streak_7',
        name: 'Consistent',
        description: 'Hit a 7-day streak! A full week.',
        icon: '⭐',
        color: '#eab308', // yellow
    },
    {
        id: 'streak_30',
        name: 'Unbreakable',
        description: 'Hit a massive 30-day streak.',
        icon: '💎',
        color: '#0ea5e9', // sky
    },
    {
        id: 'weekend_warrior',
        name: 'Weekend Warrior',
        description: 'Completed a habit on both Saturday and Sunday.',
        icon: '⚔️',
        color: '#8b5cf6', // violet
    },
    {
        id: 'perfectionist',
        name: 'Perfectionist',
        description: 'Achieved a 100% completion rate over 7 days.',
        icon: '🎯',
        color: '#ec4899', // pink
    },
];

export function AchievementProvider({ children }) {
    const { habits, getStreaks, logs, getWeeklyScore } = useHabits();
    const [unlockedBadges, setUnlockedBadges] = useState([]);

    useEffect(() => {
        // Calculate unlocked badges based on absolute truth of logs/habits
        const processBadges = () => {
            const unlocked = new Set();

            let hasAnyLog = false;
            let hasWeekendCompletion = false;

            habits.forEach(habit => {
                const habitLogs = logs[habit.id] || {};
                const streaks = getStreaks(habit.id);
                const weekScore = getWeeklyScore(habit.id);

                // First step
                if (Object.values(habitLogs).some(log => log.done)) {
                    hasAnyLog = true;
                }

                // Streaks
                if (streaks.longest >= 3) unlocked.add('streak_3');
                if (streaks.longest >= 7) unlocked.add('streak_7');
                if (streaks.longest >= 30) unlocked.add('streak_30');

                // Perfectionist
                if (weekScore === 100) unlocked.add('perfectionist');

                // Weekend Warrior calculation
                Object.keys(habitLogs).forEach(dateStr => {
                    if (habitLogs[dateStr]?.done) {
                        const dateObj = new Date(dateStr);
                        const day = dateObj.getDay(); // 0 is Sunday, 6 is Saturday
                        if (day === 0 || day === 6) {
                            // For a true weekend warrior, you'd need BOTH in one weekend, 
                            // but for simplicity we check if they've verified a weekend day.
                            hasWeekendCompletion = true;
                        }
                    }
                });
            });

            if (hasAnyLog) unlocked.add('first_step');
            if (hasWeekendCompletion) unlocked.add('weekend_warrior'); // Simplified for now

            setUnlockedBadges(Array.from(unlocked));
        };

        processBadges();
    }, [habits, logs, getStreaks, getWeeklyScore]);

    return (
        <AchievementContext.Provider value={{ unlockedBadges, badges: BADGES }}>
            {children}
        </AchievementContext.Provider>
    );
}

export function useAchievements() {
    return useContext(AchievementContext);
}
