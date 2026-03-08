import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Home, Activity, Settings, User, Terminal, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useGlobalUI } from '../contexts/GlobalUIContext';

export default function CommandPalette() {
    const { isCommandPaletteOpen, setIsCommandPaletteOpen } = useGlobalUI();
    const [searchQuery, setSearchQuery] = useState('');
    const inputRef = useRef(null);
    const navigate = useNavigate();

    const actions = [
        { id: 'dashboard', icon: Home, label: 'Go to Dashboard', shortcut: 'G D', action: () => navigate('/') },
        { id: 'analytics', icon: Activity, label: 'View Analytics', shortcut: 'G A', action: () => navigate('/analytics') },
        { id: 'social', icon: User, label: 'Community Feed', shortcut: 'G S', action: () => navigate('/social') },
        { id: 'settings', icon: Settings, label: 'System Settings', shortcut: 'G ,', action: () => navigate('/settings') },
        { id: 'new-habit', icon: Terminal, label: 'Create New Habit', shortcut: 'C H', action: () => { navigate('/'); setTimeout(() => document.dispatchEvent(new CustomEvent('open-habit-modal')), 100); } }
    ];

    useEffect(() => {
        if (isCommandPaletteOpen && inputRef.current) {
            setTimeout(() => inputRef.current.focus(), 50);
        } else {
            setSearchQuery('');
        }
    }, [isCommandPaletteOpen]);

    const filteredActions = actions.filter(action =>
        action.label.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleAction = (actionFn) => {
        actionFn();
        setIsCommandPaletteOpen(false);
    };

    return (
        <AnimatePresence>
            {isCommandPaletteOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="modal-overlay items-start pt-[15vh]"
                    onClick={() => setIsCommandPaletteOpen(false)}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -20 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="glass-card w-full max-w-xl overflow-hidden shadow-2xl relative"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Fake background glow */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120%] h-32 bg-primary-500/20 blur-[60px] pointer-events-none rounded-full" />

                        <div className="relative flex items-center px-4 py-4 border-b border-white/10">
                            <Search className="w-5 h-5 text-slate-400 mr-3" />
                            <input
                                ref={inputRef}
                                type="text"
                                placeholder="Search for actions, habits or pages..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="flex-1 bg-transparent border-none outline-none text-slate-200 placeholder-slate-500 font-medium text-lg"
                            />
                            <div className="text-xs text-slate-500 font-mono tracking-wider bg-white/5 px-2 py-1 rounded border border-white/5">ESC</div>
                        </div>

                        <div className="max-h-[60vh] overflow-y-auto p-2">
                            {filteredActions.length > 0 ? (
                                <div className="space-y-1">
                                    <div className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                        Suggested Actions
                                    </div>
                                    {filteredActions.map((action, index) => {
                                        const Icon = action.icon;
                                        return (
                                            <button
                                                key={action.id}
                                                onClick={() => handleAction(action.action)}
                                                className="w-full flex items-center justify-between px-3 py-3 rounded-xl hover:bg-white/10 transition-colors group text-left"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 rounded-lg bg-white/5 text-slate-300 group-hover:text-primary-400 group-hover:bg-primary-400/10 transition-colors">
                                                        <Icon className="w-4 h-4" />
                                                    </div>
                                                    <span className="text-slate-300 group-hover:text-white font-medium transition-colors">
                                                        {action.label}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    {action.shortcut && (
                                                        <span className="text-xs font-mono text-slate-500 tracking-widest">{action.shortcut}</span>
                                                    )}
                                                    <ChevronRight className="w-4 h-4 text-slate-500" />
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="px-4 py-12 text-center text-slate-500">
                                    No results found for "{searchQuery}". Try searching for something else.
                                </div>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
