import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, CheckCircle, AlertTriangle, Info, Star } from 'lucide-react';
import { useGlobalUI } from '../contexts/GlobalUIContext';

// Dummy data for visual presentation
const DUMMY_NOTIFICATIONS = [
    { id: 1, type: 'success', title: 'Streak Milestone!', message: 'You reached a 7-day streak for Morning Reading. +50 XP awarded.', time: '2m ago' },
    { id: 2, type: 'info', title: 'Weekly Goal Insight', message: 'You are on track to complete 80% of your goals this week. Keep it up!', time: '1h ago' },
    { id: 3, type: 'reward', title: 'Level Up', message: 'Congratulations! You reached Level 5. A new theme color has been unlocked.', time: 'Yesterday' }
];

const iconMap = {
    'success': <CheckCircle className="w-5 h-5 text-emerald-400" />,
    'info': <Info className="w-5 h-5 text-sky-400" />,
    'reward': <Star className="w-5 h-5 text-amber-400" />,
    'warning': <AlertTriangle className="w-5 h-5 text-rose-400" />
};

export default function NotificationCenter() {
    const { isNotificationCenterOpen, setIsNotificationCenterOpen } = useGlobalUI();

    return (
        <AnimatePresence>
            {isNotificationCenterOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsNotificationCenterOpen(false)}
                        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
                    />

                    {/* Sidebar Panel */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed right-0 top-0 bottom-0 w-80 max-w-[85vw] z-50 glass-dark border-l border-white/10 shadow-2xl flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-5 border-b border-white/10">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-xl bg-violet-500/20 text-violet-400">
                                    <Bell className="w-5 h-5" />
                                </div>
                                <h2 className="text-lg font-bold text-white tracking-wide">Notifications</h2>
                            </div>
                            <button
                                onClick={() => setIsNotificationCenterOpen(false)}
                                className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Content area */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {DUMMY_NOTIFICATIONS.length > 0 ? (
                                DUMMY_NOTIFICATIONS.map((notif) => (
                                    <div key={notif.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors relative overflow-hidden group">
                                        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b opacity-50 group-hover:opacity-100 transition-opacity"
                                            style={{ background: notif.type === 'success' ? '#34d399' : notif.type === 'reward' ? '#fbbf24' : '#38bdf8' }}
                                        />
                                        <div className="flex gap-3 relative z-10">
                                            <div className="shrink-0 mt-0.5">
                                                {iconMap[notif.type]}
                                            </div>
                                            <div>
                                                <div className="flex items-start justify-between gap-2 mb-1">
                                                    <h3 className="font-semibold text-slate-200 text-sm">{notif.title}</h3>
                                                    <span className="text-[10px] font-mono whitespace-nowrap text-slate-500 uppercase">{notif.time}</span>
                                                </div>
                                                <p className="text-sm text-slate-400 leading-relaxed">{notif.message}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
                                    <Bell className="w-12 h-12 mb-4 opacity-20" />
                                    <p>You have no new notifications.</p>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="p-4 border-t border-white/10">
                            <button className="w-full text-center py-2 text-sm font-semibold text-slate-400 hover:text-white transition-colors">
                                Mark all as read
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
