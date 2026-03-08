import React from 'react';
import { format, subDays, eachDayOfInterval, startOfWeek, endOfWeek } from 'date-fns';
import { motion } from 'framer-motion';
import { useHabits } from '../contexts/HabitContext';

// Helper to get exactly 365 days ago to today
const getYearMatrix = () => {
    const todayDate = new Date();
    // Start exactly 52 weeks ago (to align columns)
    const startDate = startOfWeek(subDays(todayDate, 364));
    const endDate = endOfWeek(todayDate);

    return eachDayOfInterval({ start: startDate, end: endDate });
};

export default function ActivityHeatmap() {
    const { habits, logs } = useHabits();

    // Generate dates
    const days = getYearMatrix();

    // Group days by week (7 days per column)
    const weeks = [];
    let currentWeek = [];
    days.forEach(day => {
        currentWeek.push(day);
        if (currentWeek.length === 7) {
            weeks.push(currentWeek);
            currentWeek = [];
        }
    });

    // Calculate intensity for a specific date across all habits
    const getIntensity = (dateStr) => {
        const activeHabits = habits.filter(h => !h.archived);
        if (activeHabits.length === 0) return 0;

        let doneCount = 0;
        activeHabits.forEach(habit => {
            if (logs[habit.id]?.[dateStr]?.done) {
                doneCount++;
            }
        });

        return Math.min(4, Math.ceil((doneCount / activeHabits.length) * 4)); // 0-4 scale
    };

    // Color mapping based on intensity
    const intensityColors = {
        0: 'bg-white/5 border border-white/5',
        1: 'bg-violet-500/20 shadow-[0_0_8px_rgba(139,92,246,0.2)]',
        2: 'bg-violet-500/40 shadow-[0_0_8px_rgba(139,92,246,0.4)]',
        3: 'bg-violet-500/70 shadow-[0_0_8px_rgba(139,92,246,0.6)]',
        4: 'bg-violet-500 shadow-[0_0_12px_rgba(139,92,246,0.8)]',
    };

    return (
        <div className="w-full overflow-x-auto pb-4 custom-scrollbar">
            <div className="min-w-max flex gap-1">
                {/* Y-axis Labels (Mon, Wed, Fri) */}
                <div className="flex flex-col gap-1 pr-2 pt-5 text-[10px] text-slate-500 font-medium">
                    <span className="h-4 leading-4 invisible">Sun</span>
                    <span className="h-4 leading-4">Mon</span>
                    <span className="h-4 leading-4 invisible">Tue</span>
                    <span className="h-4 leading-4">Wed</span>
                    <span className="h-4 leading-4 invisible">Thu</span>
                    <span className="h-4 leading-4">Fri</span>
                    <span className="h-4 leading-4 invisible">Sat</span>
                </div>

                {/* Grid */}
                {weeks.map((week, weekIdx) => (
                    <div key={`week-${weekIdx}`} className="flex flex-col gap-1 relative group/col">
                        {/* Month Label (only show on the first week of the month) */}
                        {week[0].getDate() <= 7 && (
                            <div className="absolute -top-5 text-[10px] text-slate-500 font-medium whitespace-nowrap">
                                {format(week[0], 'MMM')}
                            </div>
                        )}

                        {week.map((day, dayIdx) => {
                            const dateStr = format(day, 'yyyy-MM-dd');
                            const intensity = getIntensity(dateStr);
                            const isFuture = day > new Date();

                            return (
                                <motion.div
                                    key={`day-${dayIdx}`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: weekIdx * 0.01 + dayIdx * 0.01 }}
                                    className={`w-4 h-4 rounded-[4px] relative group/cell cursor-pointer transition-transform hover:scale-125 hover:z-10 ${isFuture ? 'bg-transparent' : intensityColors[intensity]
                                        }`}
                                >
                                    {/* Tooltip */}
                                    {!isFuture && (
                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-[10px] whitespace-nowrap rounded pointer-events-none opacity-0 group-hover/cell:opacity-100 transition-opacity z-20">
                                            {format(day, 'MMM d, yyyy')}
                                            {intensity > 0 && <span className="block text-violet-300">Level {intensity} Intensity</span>}
                                        </div>
                                    )}
                                </motion.div>
                            );
                        })}
                    </div>
                ))}
            </div>

            {/* Legend */}
            <div className="mt-6 flex items-center justify-end gap-2 text-[10px] text-slate-500 font-medium">
                <span>Less</span>
                <div className={`w-3 h-3 rounded-[3px] ${intensityColors[0]}`} />
                <div className={`w-3 h-3 rounded-[3px] ${intensityColors[1]}`} />
                <div className={`w-3 h-3 rounded-[3px] ${intensityColors[2]}`} />
                <div className={`w-3 h-3 rounded-[3px] ${intensityColors[3]}`} />
                <div className={`w-3 h-3 rounded-[3px] ${intensityColors[4]}`} />
                <span>More</span>
            </div>
        </div>
    );
}
