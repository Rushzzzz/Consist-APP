import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

const MOODS = [
    { value: 'great', label: 'Great', emoji: '😄' },
    { value: 'happy', label: 'Happy', emoji: '😊' },
    { value: 'okay', label: 'Okay', emoji: '😐' },
    { value: 'tired', label: 'Tired', emoji: '😴' },
    { value: 'stressed', label: 'Stressed', emoji: '😤' },
];

const REASONS = [
    { value: 'busy', label: 'Too Busy', emoji: '📅' },
    { value: 'tired', label: 'Too Tired', emoji: '😴' },
    { value: 'lazy', label: 'Low Motivation', emoji: '😑' },
    { value: 'forgot', label: 'Forgot', emoji: '🤦' },
    { value: 'sick', label: 'Sick', emoji: '🤒' },
    { value: 'other', label: 'Other', emoji: '🤷' },
];

export function MoodSelector({ onSelect, onClose }) {
    return (
        <AnimatePresence>
            <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="glass-card border-gradient w-full max-w-sm p-6 shadow-2xl"
                    onClick={e => e.stopPropagation()}
                >
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="font-bold text-white">How do you feel?</h3>
                            <p className="text-xs text-slate-500">Log your mood for this completion</p>
                        </div>
                        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                        {MOODS.map(m => (
                            <motion.button
                                key={m.value}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => onSelect(m.value)}
                                className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-white/10 transition-colors group"
                            >
                                <span className="text-2xl group-hover:animate-bounce">{m.emoji}</span>
                                <span className="text-xs text-slate-500 group-hover:text-slate-300">{m.label}</span>
                            </motion.button>
                        ))}
                    </div>
                    <button
                        onClick={() => onSelect(null)}
                        className="w-full mt-3 text-xs text-slate-500 hover:text-slate-400 py-1"
                    >
                        Skip
                    </button>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}

export function MissReasonSelector({ onSelect, onClose }) {
    return (
        <AnimatePresence>
            <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="glass-card border-gradient w-full max-w-sm p-6 shadow-2xl"
                    onClick={e => e.stopPropagation()}
                >
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="font-bold text-white">Why did you miss?</h3>
                            <p className="text-xs text-slate-500">Be honest — this helps you improve</p>
                        </div>
                        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        {REASONS.map(r => (
                            <motion.button
                                key={r.value}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => onSelect(r.value)}
                                className="flex flex-col items-center gap-1.5 p-3 rounded-xl hover:bg-red-500/10 border border-white/5 hover:border-red-500/20 transition-all"
                            >
                                <span className="text-xl">{r.emoji}</span>
                                <span className="text-xs text-slate-400 text-center leading-tight">{r.label}</span>
                            </motion.button>
                        ))}
                    </div>
                    <button
                        onClick={() => onSelect(null)}
                        className="w-full mt-3 text-xs text-slate-500 hover:text-slate-400 py-1"
                    >
                        Skip
                    </button>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
