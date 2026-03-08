import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { fireConfetti } from '../utils/helpers';

export default function LevelUpModal({ level, onClose }) {
    useEffect(() => {
        // Fire big confetti blast on mount
        setTimeout(() => fireConfetti(true), 300);
    }, []);

    return (
        <AnimatePresence>
            <div className="modal-overlay z-50 fixed inset-0 flex items-center justify-center bg-black/80 backdrop-blur-md"
                onClick={e => e.target === e.currentTarget && onClose()}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.5, y: 50 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                    className="glass-card border-gradient relative w-[90%] max-w-sm p-10 flex flex-col items-center justify-center shadow-2xl overflow-hidden"
                    onClick={e => e.stopPropagation()}
                >
                    {/* Background glow */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-amber-500/20 blur-3xl rounded-full" />

                    <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', delay: 0.2, damping: 15 }}
                        className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center mb-6 shadow-[0_0_40px_rgba(251,191,36,0.5)] z-10"
                    >
                        <Trophy className="w-12 h-12 text-white" />
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="text-center z-10"
                    >
                        <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500 mb-2">
                            Level Up!
                        </h2>
                        <p className="text-slate-300 text-lg mb-6">
                            You are now Level <span className="font-bold text-amber-400">{level}</span>
                        </p>

                        <button
                            onClick={onClose}
                            className="w-full py-4 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold shadow-xl transition-all hover:scale-105 active:scale-95"
                        >
                            AWESOME
                        </button>
                    </motion.div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
