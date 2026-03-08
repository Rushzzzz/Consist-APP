import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Palette, Hash } from 'lucide-react';

const COLORS = [
    '#8b5cf6', '#ec4899', '#ef4444', '#f97316',
    '#eab308', '#22c55e', '#14b8a6', '#06b6d4',
    '#3b82f6', '#a855f7', '#f43f5e', '#84cc16',
];

const ICONS = ['⭐', '🔥', '💪', '🧠', '📚', '🏃', '🎯', '✍️', '🧘', '💧', '🎸', '🍎', '😴', '💡', '🏋️', '🌿'];

export default function HabitModal({ habit, onClose, onSave }) {
    const [form, setForm] = useState({
        name: habit?.name || '',
        description: habit?.description || '',
        color: habit?.color || '#8b5cf6',
        icon: habit?.icon || '⭐',
    });

    const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!form.name.trim()) return;
        onSave(form);
    };

    return (
        <AnimatePresence>
            <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    className="glass-card border-gradient w-full max-w-md p-6 shadow-2xl"
                    onClick={e => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div
                                className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                                style={{ backgroundColor: form.color + '30', border: `1px solid ${form.color}50` }}
                            >
                                {form.icon}
                            </div>
                            <h2 className="text-lg font-bold text-white">
                                {habit ? 'Edit Habit' : 'New Habit'}
                            </h2>
                        </div>
                        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors">
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Name */}
                        <div>
                            <label className="label">Habit Name *</label>
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                className="input-field"
                                placeholder="e.g. Morning Meditation"
                                maxLength={50}
                                required
                                autoFocus
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="label">Description</label>
                            <input
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                className="input-field"
                                placeholder="Optional notes about this habit"
                                maxLength={100}
                            />
                        </div>

                        {/* Icon picker */}
                        <div>
                            <label className="label flex items-center gap-1"><Hash className="w-3 h-3" /> Icon</label>
                            <div className="flex flex-wrap gap-2">
                                {ICONS.map(icon => (
                                    <button
                                        key={icon}
                                        type="button"
                                        onClick={() => setForm(f => ({ ...f, icon }))}
                                        className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg transition-all duration-150 ${form.icon === icon
                                            ? 'bg-violet-500/30 border border-violet-500/50 scale-110'
                                            : 'bg-white/5 border border-white/10 hover:bg-white/10'
                                            }`}
                                    >
                                        {icon}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Color picker */}
                        <div>
                            <label className="label flex items-center gap-1"><Palette className="w-3 h-3" /> Color</label>
                            <div className="flex flex-wrap gap-2">
                                {COLORS.map(color => (
                                    <button
                                        key={color}
                                        type="button"
                                        onClick={() => setForm(f => ({ ...f, color }))}
                                        className={`w-8 h-8 rounded-lg transition-all duration-150 ${form.color === color ? 'scale-125 ring-2 ring-white/40' : 'hover:scale-110'
                                            }`}
                                        style={{ backgroundColor: color }}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-2">
                            <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
                            <button type="submit" className="btn-primary flex-1">
                                {habit ? 'Save Changes' : 'Create Habit'}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
