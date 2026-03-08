import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import {
    Pin, PinOff, Archive, Trash2, Edit3, ChevronDown,
    Flame, Snowflake, Lock, MoreHorizontal, Play, Check, Coffee
} from 'lucide-react';
import { useHabits } from '../contexts/HabitContext';
import { useAuth } from '../contexts/AuthContext';
import { MissReasonSelector } from './MoodSelector';
import { ReflectionModal } from './ReflectionModal';
import FocusTimerModal from './FocusTimerModal';
import { fireConfetti, formatDate, getMoodEmoji } from '../utils/helpers';
import { playPop } from '../utils/audio';
import toast from 'react-hot-toast';

const today = () => format(new Date(), 'yyyy-MM-dd');

export default function HabitRow({ habit, dates, onEdit, onDelete, showTutorial, onDismissTutorial }) {
    const { toggleDay, freezeDay, getLog, getStreaks, togglePin, toggleArchive } = useHabits();
    const { isPro, user } = useAuth();
    const [showReflection, setShowReflection] = useState(false);
    const [showFocusTimer, setShowFocusTimer] = useState(false);
    const [showReason, setShowReason] = useState(false);
    const [pendingDate, setPendingDate] = useState(null);
    const [showMenu, setShowMenu] = useState(false);
    const [expanded, setExpanded] = useState(false);

    const streaks = getStreaks(habit.id);
    const todayLog = getLog(habit.id, today());

    const handleCellClick = (date) => {
        const isToday = date === today();
        const log = getLog(habit.id, date);

        // Strict mode: only allow today's date
        if (!isToday) {
            toast('Past days are locked in Strict Mode', { icon: '🔒' });
            return;
        }

        if (log?.done) {
            // Uncheck today
            toggleDay(habit.id, date, null, null);
            return;
        }

        // Not done — mark as done, show reflection modal
        setPendingDate(date);
        setShowReflection(true);
    };

    const handleReflectionSubmit = async (mood, reason) => {
        setShowReflection(false);
        await toggleDay(habit.id, pendingDate, mood, reason);
        fireConfetti();
        if (user?.soundEnabled !== false) playPop();
        toast.success(`${habit.icon} Habit logged! +10 XP`, { duration: 2000 });
        setPendingDate(null);
    };

    const handleTimerComplete = async () => {
        setShowFocusTimer(false);
        await toggleDay(habit.id, today(), null, null);
    };

    const handleMissReason = async (reason) => {
        setShowReason(false);
        await toggleDay(habit.id, pendingDate, null, reason);
        setPendingDate(null);
        toast('Logged. Keep going tomorrow! 💪', { icon: '📝' });
    };

    const handleFreeze = async (date) => {
        if (!isPro) {
            toast.error('Streak Freeze is a Pro feature 🔒', { icon: '👑' });
            return;
        }
        await freezeDay(habit.id, date);
        toast.success('❄️ Streak frozen for today!');
    };

    const getCellStyle = (date, log) => {
        if (log?.frozen) return 'frozen';
        if (log?.done) return 'done';
        if (date === today()) return 'today';
        if (date < today()) return 'missed';
        return 'future';
    };

    return (
        <>
            <motion.div
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                whileHover={{ scale: 1.01, rotate: [-0.5, 0.5, 0] }}
                transition={{ duration: 0.3 }}
                className="glass-card rounded-2xl overflow-hidden group hover:border-white/15 transition-all duration-300"
            >
                {/* Color accent line */}
                <div className="h-0.5 w-full" style={{ background: `linear-gradient(90deg, ${habit.color}, transparent)` }} />

                <div className="p-4">
                    {/* Top row */}
                    <div className="flex items-start gap-3 items-center">
                        {/* Quick Check Button */}
                        <button
                            onClick={() => handleCellClick(today())}
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${todayLog?.done ? 'bg-blue-500 border-blue-500 text-white' : 'border-slate-500 hover:border-slate-400 text-transparent'}`}
                        >
                            <Check className="w-4 h-4" strokeWidth={3} />
                        </button>

                        {/* Icon  */}
                        <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 transition-transform duration-200 group-hover:scale-105"
                            style={{ backgroundColor: habit.color + '20', border: `1px solid ${habit.color}40` }}
                        >
                            {habit.icon}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <h3 className="font-bold text-white text-sm truncate">{habit.name}</h3>
                                {habit.pinned && <Pin className="w-3 h-3 text-amber-400 flex-shrink-0" fill="currentColor" />}
                            </div>
                            {habit.description && (
                                <p className="text-xs text-slate-500 truncate mt-0.5">{habit.description}</p>
                            )}

                            {/* Streaks */}
                            <div className="flex items-center gap-3 mt-1.5">
                                <div className="flex items-center gap-1">
                                    <Flame className={`w-3.5 h-3.5 ${streaks.current > 0 ? 'text-orange-400 streak-pulse' : 'text-slate-600'}`} />
                                    <span className={`text-xs font-bold ${streaks.current > 0 ? 'text-orange-400' : 'text-slate-600'}`}>
                                        {streaks.current}d
                                    </span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <span className="text-xs text-slate-600">Best: {streaks.longest}d</span>
                                </div>
                                {todayLog?.mood && (
                                    <span className="text-xs">{getMoodEmoji(todayLog.mood)}</span>
                                )}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1 flex-shrink-0">
                            {/* Expand toggle */}
                            <button
                                onClick={() => setExpanded(v => !v)}
                                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-500 hover:text-slate-300 transition-all"
                            >
                                <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                            </button>

                            {/* More menu */}
                            <div className="relative">
                                <button
                                    onClick={() => {
                                        setShowMenu(v => !v);
                                        if (showTutorial && onDismissTutorial) onDismissTutorial();
                                    }}
                                    className={`p-1.5 rounded-lg transition-all relative z-10 ${showTutorial ? 'bg-blue-500/20 text-blue-400 border border-blue-500 ring-2 ring-blue-500/50 ring-offset-2 ring-offset-[#1c1c28]' : 'hover:bg-white/10 text-slate-500 hover:text-slate-300'}`}
                                >
                                    <MoreHorizontal className="w-4 h-4" />
                                </button>

                                {showTutorial && (
                                    <div className="absolute right-0 top-full mt-4 w-48 bg-[#4ade80] text-[#14532d] p-3 rounded-xl shadow-xl z-30 before:content-[''] before:absolute before:-top-2 before:right-4 before:border-8 before:border-transparent before:border-b-[#4ade80]">
                                        <h4 className="font-bold text-sm mb-1">More actions</h4>
                                        <p className="text-xs font-medium opacity-90 leading-tight">Tap the '...' button to find more actions.</p>
                                    </div>
                                )}

                                <AnimatePresence>
                                    {showMenu && (
                                        <>
                                            <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.9, y: -5 }}
                                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                className="absolute right-0 top-8 z-20 glass-card w-48 py-2 shadow-xl border border-white/10"
                                            >
                                                {[
                                                    { icon: Coffee, label: 'Take a day off', action: () => { handleFreeze(today()); setShowMenu(false); } },
                                                    { icon: Edit3, label: 'Edit', action: () => { onEdit(habit); setShowMenu(false); } },
                                                    { icon: habit.pinned ? PinOff : Pin, label: habit.pinned ? 'Unpin' : 'Pin', action: () => { togglePin(habit.id); setShowMenu(false); } },
                                                    { icon: Archive, label: 'Archive', action: () => { toggleArchive(habit.id); setShowMenu(false); toast('Habit archived'); } },
                                                    { icon: Trash2, label: 'Delete', action: () => { onDelete(habit.id); setShowMenu(false); }, danger: true },
                                                ].map(({ icon: Icon, label, action, danger }) => (
                                                    <button
                                                        key={label}
                                                        onClick={action}
                                                        className={`w-full flex items-center gap-3 px-4 py-2 text-sm font-medium hover:bg-white/10 transition-colors ${danger ? 'text-red-400 hover:text-red-300' : 'text-slate-200'}`}
                                                    >
                                                        <Icon className="w-4 h-4" />
                                                        {label}
                                                    </button>
                                                ))}
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>

                    {/* 14-day grid */}
                    <div className="mt-4 flex gap-1 overflow-x-auto pb-1">
                        {dates.map(date => {
                            const log = getLog(habit.id, date);
                            const style = getCellStyle(date, log);
                            const { day, date: d } = formatDate(date);

                            return (
                                <div key={date} className="flex flex-col items-center gap-1 flex-shrink-0">
                                    <span className="text-[9px] text-slate-600 uppercase">{day[0]}</span>
                                    <motion.button
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => handleCellClick(date)}
                                        title={date}
                                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold transition-all duration-200 relative ${style === 'done'
                                            ? 'bg-gradient-to-br from-violet-600 to-primary-500 text-white glow-violet'
                                            : style === 'frozen'
                                                ? 'bg-cyan-500/20 border border-cyan-500/40 text-cyan-400'
                                                : style === 'today'
                                                    ? 'border-2 text-slate-300 hover:border-violet-500/60 hover:bg-violet-500/10'
                                                    : style === 'missed'
                                                        ? 'bg-red-500/10 border border-red-500/20 text-red-400/60'
                                                        : 'bg-white/3 text-slate-700'
                                            }`}
                                        style={style === 'today' ? { borderColor: habit.color + '60' } : {}}
                                    >
                                        {style === 'done' ? '✓' : style === 'frozen' ? <Snowflake className="w-3 h-3" /> : style === 'missed' ? '×' : style === 'today' ? <span className="text-[10px] font-semibold">{d}</span> : ''}
                                    </motion.button>
                                    {style === 'today' && <Lock className="w-2 h-2 text-slate-700" />}
                                </div>
                            );
                        })}
                    </div>

                    {/* Expanded detail row */}
                    <AnimatePresence>
                        {expanded && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                            >
                                <div className="pt-4 border-t border-white/5 mt-4 flex gap-3 flex-wrap">
                                    <div className="stat-card flex-1 min-w-[100px] rounded-xl">
                                        <p className="text-xs text-slate-500">7-day</p>
                                        <p className="text-lg font-bold text-white">{getStreaks(habit.id).current}d</p>
                                        <p className="text-xs text-slate-600">streak</p>
                                    </div>
                                    <div className="stat-card flex-1 min-w-[100px] rounded-xl">
                                        <p className="text-xs text-slate-500">Lifetime</p>
                                        <p className="text-lg font-bold text-white">{getStreaks(habit.id).longest}d</p>
                                        <p className="text-xs text-slate-600">best streak</p>
                                    </div>
                                    {/* Focus Timer Button */}
                                    <button
                                        onClick={() => setShowFocusTimer(true)}
                                        className="flex-1 min-w-[100px] p-3 rounded-xl flex flex-col items-center gap-1 border border-violet-500/30 bg-violet-500/5 hover:bg-violet-500/10 text-violet-400 transition-all"
                                    >
                                        <Play className="w-4 h-4 ml-0.5" />
                                        <span className="text-xs font-medium">Focus</span>
                                    </button>

                                    {/* Freeze button */}
                                    <button
                                        onClick={() => handleFreeze(today())}
                                        className={`flex-1 min-w-[100px] p-3 rounded-xl flex flex-col items-center gap-1 border transition-all ${isPro
                                            ? 'border-cyan-500/30 bg-cyan-500/5 hover:bg-cyan-500/10 text-cyan-400'
                                            : 'border-white/5 bg-white/3 text-slate-600 cursor-not-allowed'
                                            }`}
                                    >
                                        <Snowflake className="w-4 h-4" />
                                        <span className="text-xs font-medium">Freeze</span>
                                        {!isPro && <span className="text-[9px] text-amber-400">PRO</span>}
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>

            {/* Modals */}
            {showReflection && <ReflectionModal onSelect={handleReflectionSubmit} onClose={() => { setShowReflection(false); setPendingDate(null); }} />}
            {showFocusTimer && <FocusTimerModal habit={habit} onComplete={handleTimerComplete} onClose={() => setShowFocusTimer(false)} />}
            {showReason && <MissReasonSelector onSelect={handleMissReason} onClose={() => { setShowReason(false); setPendingDate(null); }} />}
        </>
    );
}
