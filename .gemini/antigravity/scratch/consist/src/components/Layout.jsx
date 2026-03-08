import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard, BarChart3, Settings, LogOut,
    Zap, Moon, Sun, Menu, X, Crown, ChevronRight, Trophy, Users,
    Search, Bell
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useGlobalUI } from '../contexts/GlobalUIContext';
import CommandPalette from './CommandPalette';
import NotificationCenter from './NotificationCenter';

const NAV_ITEMS = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/achievements', icon: Trophy, label: 'Achievements' },
    { to: '/social', icon: Users, label: 'Social' },
    { to: '/settings', icon: Settings, label: 'Settings' },
];

const staggerNavVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
};

const navItemVariants = {
    hidden: { opacity: 0, x: -20 },
    show: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

function XPBar({ user }) {
    const xpInLevel = (user.xp || 0) % 100;
    return (
        <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Level {user.level || 1}</span>
                <span className="text-violet-400 font-semibold">{user.xp || 0} XP</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                    className="h-full xp-bar rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${xpInLevel}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                />
            </div>
            <p className="text-xs text-slate-600">{xpInLevel}/100 XP to Level {(user.level || 1) + 1}</p>
        </div>
    );
}

export default function Layout({ children }) {
    const { user, logout, isPro } = useAuth();
    const { isDark, toggleTheme } = useTheme();
    const { toggleCommandPalette, toggleNotificationCenter } = useGlobalUI();
    const [mobileOpen, setMobileOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const sidebarContent = (
        <div className="flex flex-col h-full">
            {/* Logo */}
            <div className="px-6 py-5 border-b border-white/5">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-primary-500 flex items-center justify-center glow-violet flex-shrink-0">
                        <Zap className="w-5 h-5 text-white" fill="white" />
                    </div>
                    <div>
                        <h1 className="font-black text-lg text-gradient leading-none">Consist</h1>
                        <p className="text-xs text-slate-500">Stay consistent</p>
                    </div>
                </div>
            </div>

            {/* Nav */}
            <motion.nav
                variants={staggerNavVariants}
                initial="hidden"
                animate="show"
                className="flex-1 px-4 py-4 space-y-1"
            >
                {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
                    <motion.div key={to} variants={navItemVariants}>
                        <NavLink
                            to={to}
                            end={to === '/'}
                            onClick={() => setMobileOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${isActive
                                    ? 'bg-violet-500/20 text-violet-300 border border-violet-500/20'
                                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-violet-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                                    {label}
                                    {isActive && (
                                        <motion.div layoutId="nav-indicator" className="ml-auto w-1 h-4 rounded-full bg-violet-500" />
                                    )}
                                </>
                            )}
                        </NavLink>
                    </motion.div>
                ))}
            </motion.nav>

            {/* User info */}
            <div className="px-4 pb-4 space-y-3">
                {/* Pro badge / upgrade */}
                {!isPro && (
                    <div className="glass-card p-3 border border-amber-500/20 bg-amber-500/5">
                        <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-1.5">
                                <Crown className="w-3.5 h-3.5 text-amber-400" />
                                <span className="text-xs font-bold text-amber-400">Upgrade to Pro</span>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-amber-400/60" />
                        </div>
                        <p className="text-xs text-slate-500">Unlock streak freezes, advanced analytics & more.</p>
                    </div>
                )}
                {isPro && (
                    <div className="glass-card p-2.5 border border-amber-500/30">
                        <div className="flex items-center gap-2">
                            <Crown className="w-4 h-4 text-amber-400" />
                            <span className="text-xs font-bold text-gradient-gold">Pro Member</span>
                        </div>
                    </div>
                )}

                {/* XP bar */}
                {user && <XPBar user={user} />}

                {/* User row */}
                <div className="flex items-center gap-3 p-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-primary-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                        {user?.name?.[0]?.toUpperCase() || 'G'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{user?.name || 'Guest'}</p>
                        <p className="text-xs text-slate-500 truncate">{user?.isGuest ? 'Guest mode' : user?.email}</p>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                    <motion.button
                        id="theme-toggle-btn"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={toggleTheme}
                        className="btn-ghost flex-1 flex items-center justify-center gap-1.5 py-3 text-xs min-h-[40px]"
                    >
                        {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                        {isDark ? 'Light' : 'Dark'}
                    </motion.button>
                    <motion.button
                        id="logout-btn"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleLogout}
                        className="flex-1 flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-medium min-h-[40px] rounded-xl border border-red-500/40 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-all duration-200"
                    >
                        <LogOut className="w-3.5 h-3.5 flex-shrink-0" />
                        Logout
                    </motion.button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-animated flex">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:flex flex-col w-64 glass border-r border-white/5 fixed h-full z-30">
                {sidebarContent}
            </aside>

            {/* Mobile overlay */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-40 lg:hidden"
                    >
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
                        <motion.aside
                            initial={{ x: -280 }}
                            animate={{ x: 0 }}
                            exit={{ x: -280 }}
                            transition={{ type: 'spring', damping: 25 }}
                            className="absolute left-0 top-0 bottom-0 w-72 glass border-r border-white/5 z-50"
                        >
                            <div className="absolute top-4 right-4">
                                <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            {sidebarContent}
                        </motion.aside>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main content */}
            <main className="flex-1 lg:ml-64 min-h-screen flex flex-col relative">
                {/* Desktop Top Bar */}
                <header className="hidden lg:flex items-center justify-end px-8 py-4 sticky top-0 z-20 backdrop-blur-md bg-[#0f0f1a]/80 border-b border-white/5">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={toggleCommandPalette}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors text-slate-400 group"
                        >
                            <Search className="w-4 h-4 text-slate-500 group-hover:text-slate-300 transition-colors" />
                            <span className="text-sm font-medium group-hover:text-white transition-colors">Search...</span>
                            <kbd className="hidden sm:inline-block px-2 py-0.5 rounded bg-white/10 text-[10px] font-mono ml-4 text-slate-400 group-hover:text-white transition-colors">Ctrl+K</kbd>
                        </button>

                        <button
                            onClick={toggleNotificationCenter}
                            className="relative p-2.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:text-white transition-colors text-slate-400"
                        >
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border border-[#0f0f1a] animate-pulse"></span>
                        </button>
                    </div>
                </header>

                {/* Mobile header */}
                <div className="lg:hidden sticky top-0 z-20 backdrop-blur-md bg-[#0f0f1a]/80 border-b border-white/5 px-4 py-3 flex items-center justify-between">
                    <button onClick={() => setMobileOpen(true)} className="p-2 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 text-slate-400">
                        <Menu className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2">
                        <Zap className="w-5 h-5 text-violet-400" fill="currentColor" />
                        <span className="font-black text-gradient">Consist</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={toggleCommandPalette} className="p-2 rounded-xl bg-white/5 text-slate-400">
                            <Search className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Page */}
                <div className="flex-1 w-full relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="h-full"
                    >
                        {children}
                    </motion.div>
                </div>

                <CommandPalette />
                <NotificationCenter />
            </main>
        </div>
    );
}
