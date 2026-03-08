import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, X, RotateCcw, Check } from 'lucide-react';
import { fireConfetti } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function FocusTimerModal({ habit, onClose, onComplete }) {
    const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes
    const [isActive, setIsActive] = useState(false);

    // Calculate progress for circular ring
    const totalTime = 25 * 60;
    const progress = ((totalTime - timeLeft) / totalTime) * 100;

    useEffect(() => {
        let interval = null;
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft(time => time - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            clearInterval(interval);
            setIsActive(false);
            fireConfetti();
            toast.success(`Focus session completed for ${habit.name}!`);
            onComplete();
        }
        return () => clearInterval(interval);
    }, [isActive, timeLeft, habit.name, onComplete]);

    const toggleTimer = () => setIsActive(!isActive);
    const resetTimer = () => {
        setIsActive(false);
        setTimeLeft(25 * 60);
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <AnimatePresence>
            <div className="modal-overlay z-50 fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm"
                onClick={e => e.target === e.currentTarget && onClose()}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    className="glass-card border-gradient relative w-[90%] max-w-sm p-8 flex flex-col items-center justify-center shadow-2xl"
                    style={{ borderColor: habit.color + '40' }}
                    onClick={e => e.stopPropagation()}
                >
                    <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 text-slate-400 transition-colors">
                        <X className="w-5 h-5" />
                    </button>

                    <div className="text-center mb-8 mt-2">
                        <span className="text-4xl mb-2 block">{habit.icon}</span>
                        <h3 className="font-bold text-xl text-white">Focus on {habit.name}</h3>
                        <p className="text-sm text-slate-400 mt-1">Stay focused for 25 minutes.</p>
                    </div>

                    {/* Circular Timer Display */}
                    <div className="relative w-48 h-48 flex items-center justify-center mb-8">
                        {/* Background Ring */}
                        <svg className="absolute inset-0 w-full h-full -rotate-90">
                            <circle
                                cx="96" cy="96" r="88"
                                className="stroke-slate-800"
                                strokeWidth="8"
                                fill="none"
                            />
                            {/* Progress Ring */}
                            <motion.circle
                                cx="96" cy="96" r="88"
                                className="transition-all duration-1000 ease-linear"
                                stroke={habit.color}
                                strokeWidth="8"
                                strokeLinecap="round"
                                fill="none"
                                strokeDasharray={2 * Math.PI * 88}
                                strokeDashoffset={2 * Math.PI * 88 * ((100 - progress) / 100)}
                            />
                        </svg>

                        <div className="z-10 text-5xl font-mono font-bold text-white tracking-wider">
                            {formatTime(timeLeft)}
                        </div>
                    </div>

                    {/* Controls */}
                    <div className="flex items-center gap-4 w-full justify-center">
                        <button
                            onClick={resetTimer}
                            className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
                        >
                            <RotateCcw className="w-6 h-6" />
                        </button>

                        <button
                            onClick={toggleTimer}
                            className="p-5 rounded-2xl text-white shadow-lg transition-transform hover:scale-105 active:scale-95 flex items-center justify-center w-24"
                            style={{ backgroundColor: habit.color }}
                        >
                            {isActive ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
                        </button>

                        <button
                            onClick={onComplete}
                            className="p-4 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 transition-colors"
                            title="Mark directly as completed"
                        >
                            <Check className="w-6 h-6" />
                        </button>
                    </div>

                </motion.div>
            </div>
        </AnimatePresence>
    );
}
