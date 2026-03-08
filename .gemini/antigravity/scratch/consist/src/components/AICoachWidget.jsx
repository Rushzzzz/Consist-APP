import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, MessageSquare, AlertCircle, X, ChevronRight } from 'lucide-react';
import { useHabits } from '../contexts/HabitContext';

export default function AICoachWidget() {
    const { habits, logs, getStreaks, getWeeklyScore } = useHabits();
    const [message, setMessage] = useState(null);
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        if (!habits || habits.length === 0) {
            setMessage({
                type: 'welcome',
                text: "Hi, I'm your Consist AI Coach! Create your first habit and I'll help you stick to it.",
                icon: <Sparkles className="w-5 h-5 text-violet-400" />
            });
            return;
        }

        // Extremely simple heuristic logic to simulate an "AI" analysis
        const activeHabits = habits.filter(h => !h.archived);
        let lowestScore = 100;
        let lowestHabit = null;
        let highestStreak = 0;
        let highestHabit = null;

        activeHabits.forEach(h => {
            const score = getWeeklyScore(h.id);
            const streak = getStreaks(h.id).current;

            if (score < lowestScore) {
                lowestScore = score;
                lowestHabit = h;
            }
            if (streak > highestStreak) {
                highestStreak = streak;
                highestHabit = h;
            }
        });

        // Determine message priority
        if (lowestScore === 0 && lowestHabit) {
            setMessage({
                type: 'warning',
                text: `You haven't done "${lowestHabit.name}" at all recently. Want to lower the goal or try attaching it to an existing routine?`,
                icon: <AlertCircle className="w-5 h-5 text-amber-400" />
            });
        } else if (highestStreak >= 7 && highestHabit) {
            setMessage({
                type: 'praise',
                text: `Incredible work on "${highestHabit.name}"! A ${highestStreak}-day streak means it's turning into a permanent neural pathway.`,
                icon: <Sparkles className="w-5 h-5 text-emerald-400" />
            });
        } else if (activeHabits.length > 5 && lowestScore < 50) {
            setMessage({
                type: 'advice',
                text: `You have ${activeHabits.length} active habits. It might be better to pause a few and master 2-3 core habits first. Quality over quantity!`,
                icon: <MessageSquare className="w-5 h-5 text-blue-400" />
            });
        } else {
            setMessage({
                type: 'neutral',
                text: 'Consistency isn\'t about never messing up, it\'s about never giving up. What\'s your focus for today?',
                icon: <MessageSquare className="w-5 h-5 text-violet-400" />
            });
        }
    }, [habits, logs, getStreaks, getWeeklyScore]);

    if (!isVisible || !message) return null;

    const bgs = {
        welcome: 'from-violet-500/10 to-violet-600/5 border-violet-500/20',
        warning: 'from-amber-500/10 to-amber-600/5 border-amber-500/20',
        praise: 'from-emerald-500/10 to-emerald-600/5 border-emerald-500/20',
        advice: 'from-blue-500/10 to-blue-600/5 border-blue-500/20',
        neutral: 'from-violet-500/10 to-primary-500/5 border-violet-500/20',
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`w-full relative overflow-hidden rounded-2xl border bg-gradient-to-r ${bgs[message.type]} p-4 mb-6 shadow-lg shadow-black/20`}
            >
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mt-10 -mr-10 pointer-events-none" />

                <div className="flex items-start gap-4 relative z-10">
                    <div className="p-2.5 rounded-xl bg-slate-900/50 backdrop-blur-md border border-white/5 shadow-inner flex-shrink-0">
                        {message.icon}
                    </div>

                    <div className="flex-1 min-w-0 pr-6">
                        <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-sm font-bold text-slate-200">AI Habit Coach</h3>
                            <span className="text-[9px] font-bold tracking-wider uppercase bg-violet-500/20 text-violet-300 px-1.5 py-0.5 rounded">Beta</span>
                        </div>
                        <p className="text-sm text-slate-300 leading-relaxed max-w-[95%]">
                            {message.text}
                        </p>
                    </div>

                    <button
                        onClick={() => setIsVisible(false)}
                        className="absolute top-0 right-0 p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/10 transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
