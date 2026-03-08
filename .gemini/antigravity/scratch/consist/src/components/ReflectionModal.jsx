import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send } from 'lucide-react';

const MOODS = [
    { value: 'great', label: 'Great', emoji: '😄' },
    { value: 'happy', label: 'Happy', emoji: '😊' },
    { value: 'okay', label: 'Okay', emoji: '😐' },
    { value: 'tired', label: 'Tired', emoji: '😴' },
    { value: 'stressed', label: 'Stressed', emoji: '😤' },
];

export function ReflectionModal({ onSelect, onClose }) {
    const [selectedMood, setSelectedMood] = useState(null);
    const [reason, setReason] = useState('');

    const handleSubmit = () => {
        onSelect(selectedMood, reason);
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
                    className="glass-card border-gradient w-full max-w-md p-6 shadow-2xl"
                    onClick={e => e.stopPropagation()}
                >
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="font-bold text-white text-lg">Daily Reflection</h3>
                            <p className="text-sm text-slate-400 mt-1">How did this habit feel today?</p>
                        </div>
                        <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 text-slate-400 transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="mb-6">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 block">Mood</label>
                        <div className="flex justify-between gap-2">
                            {MOODS.map(m => (
                                <motion.button
                                    key={m.value}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => setSelectedMood(m.value)}
                                    className={`flex-1 flex flex-col items-center gap-2 p-3 rounded-2xl transition-all border ${selectedMood === m.value
                                        ? 'bg-violet-500/20 border-violet-500/50 text-violet-300'
                                        : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                                        }`}
                                >
                                    <span className="text-2xl">{m.emoji}</span>
                                    <span className="text-xs font-medium">{m.label}</span>
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    <div className="mb-6">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 block">Notes (Optional)</label>
                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="What went well? Any obstacles?"
                            className="input-field w-full rounded-2xl bg-white/5 border border-white/10 p-4 text-white placeholder-slate-500 min-h-[100px] resize-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => onSelect(null, null)}
                            className="flex-1 py-3 px-4 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                        >
                            Skip
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={!selectedMood && !reason}
                            className={`flex-[2] py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${selectedMood || reason
                                ? 'bg-gradient-to-r from-violet-600 to-primary-500 hover:from-violet-500 hover:to-primary-400 text-white shadow-lg shadow-violet-500/25'
                                : 'bg-white/5 text-slate-500 cursor-not-allowed'
                                }`}
                        >
                            Log Entry <Send className="w-4 h-4" />
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
