import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    User, Bell, Shield, Crown, LogOut, Trash2,
    Moon, Sun, Smartphone, Globe, ChevronRight, Check,
    Volume2, VolumeX
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

function SettingsSection({ title, children }) {
    return (
        <div className="glass-card divide-y divide-white/5">
            <div className="px-5 py-3">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">{title}</h3>
            </div>
            {children}
        </div>
    );
}

function SettingsRow({ icon: Icon, label, description, right, onClick, danger = false }) {
    return (
        <motion.button
            whileHover={{ backgroundColor: 'rgba(255,255,255,0.03)' }}
            onClick={onClick}
            className={`w-full flex items-center gap-4 px-5 py-4 text-left transition-colors ${danger ? 'hover:bg-red-500/5' : ''}`}
        >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${danger ? 'bg-red-500/10' : 'bg-white/5'}`}>
                <Icon className={`w-4 h-4 ${danger ? 'text-red-400' : 'text-slate-400'}`} />
            </div>
            <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${danger ? 'text-red-400' : 'text-white'}`}>{label}</p>
                {description && <p className="text-xs text-slate-500 mt-0.5">{description}</p>}
            </div>
            {right || <ChevronRight className="w-4 h-4 text-slate-600 flex-shrink-0" />}
        </motion.button>
    );
}

const PLAN_FEATURES = {
    free: ['Up to 10 habits', 'Basic analytics', '14-day grid view', 'Guest mode'],
    pro: ['Unlimited habits', 'Advanced analytics', 'Streak freeze', 'Mood & reason history', 'Multi-device sync', 'Priority support'],
};

export default function SettingsPage() {
    const { user, isPro, logout, toggleSound } = useAuth();
    const { isDark, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [showUpgrade, setShowUpgrade] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
        toast.success('Logged out');
    };

    return (
        <div className="page-container space-y-6">
            <div>
                <h1 className="text-2xl font-black text-white">Settings</h1>
                <p className="text-slate-500 text-sm mt-0.5">Manage your account and preferences</p>
            </div>

            {/* Profile card */}
            <div className="glass-card p-5 flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-primary-500 flex items-center justify-center text-2xl font-black text-white flex-shrink-0">
                    {user?.name?.[0]?.toUpperCase() || 'G'}
                </div>
                <div className="flex-1">
                    <div className="flex items-center gap-2">
                        <p className="font-bold text-white text-lg">{user?.name || 'Guest'}</p>
                        {isPro && <span className="badge-pro">PRO</span>}
                    </div>
                    <p className="text-slate-400 text-sm">{user?.email || 'Guest mode — no account'}</p>
                    <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-violet-400 font-semibold">Level {user?.level || 1}</span>
                        <span className="text-xs text-slate-600">•</span>
                        <span className="text-xs text-slate-500">{user?.xp || 0} XP</span>
                    </div>
                </div>
            </div>

            {/* Plan */}
            <SettingsSection title="Plan">
                <div className="px-5 py-4 space-y-3">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-semibold text-white">{isPro ? 'Pro Plan' : 'Free Plan'}</p>
                            <p className="text-xs text-slate-500">{isPro ? 'All features unlocked' : 'Upgrade for advanced features'}</p>
                        </div>
                        {!isPro && (
                            <button
                                onClick={() => setShowUpgrade(true)}
                                className="badge-pro px-3 py-1.5 rounded-xl"
                            >
                                <Crown className="w-3 h-3" />
                                Upgrade
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        {PLAN_FEATURES[isPro ? 'pro' : 'free'].map(f => (
                            <div key={f} className="flex items-center gap-2 text-xs text-slate-400">
                                <Check className="w-3 h-3 text-violet-400 flex-shrink-0" />
                                {f}
                            </div>
                        ))}
                    </div>
                </div>
            </SettingsSection>

            {/* Appearance */}
            <SettingsSection title="Appearance">
                <SettingsRow
                    icon={isDark ? Moon : Sun}
                    label="Theme"
                    description={isDark ? 'Dark mode active' : 'Light mode active'}
                    onClick={toggleTheme}
                    right={
                        <div className={`w-11 h-6 rounded-full transition-colors duration-200 flex items-center px-0.5 ${isDark ? 'bg-violet-600' : 'bg-slate-600'}`}>
                            <motion.div
                                layout
                                className="w-5 h-5 rounded-full bg-white shadow"
                                animate={{ x: isDark ? 20 : 0 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                            />
                        </div>
                    }
                />
                <SettingsRow
                    icon={user?.soundEnabled !== false ? Volume2 : VolumeX}
                    label="Sound Effects"
                    description={user?.soundEnabled !== false ? 'UI sounds are active' : 'UI sounds are muted'}
                    onClick={toggleSound}
                    right={
                        <div className={`w-11 h-6 rounded-full transition-colors duration-200 flex items-center px-0.5 ${user?.soundEnabled !== false ? 'bg-violet-600' : 'bg-slate-600'}`}>
                            <motion.div
                                layout
                                className="w-5 h-5 rounded-full bg-white shadow"
                                animate={{ x: user?.soundEnabled !== false ? 20 : 0 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                            />
                        </div>
                    }
                />
            </SettingsSection>

            {/* Unlockables */}
            <SettingsSection title="Unlockables">
                <div className="px-5 py-4">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-bold text-white">Themes</span>
                        <span className="text-xs text-slate-500">More at Level 5</span>
                    </div>
                    <div className="flex gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-900 border-2 border-violet-500 ring-2 ring-violet-500/20" title="Default Dark" />
                        <div className="w-10 h-10 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center opacity-50 relative" title="Light Theme (Level 3)">
                            {(user?.level || 1) < 3 && <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center backdrop-blur-[1px]"><Shield className="w-4 h-4 text-white" /></div>}
                        </div>
                    </div>
                </div>
            </SettingsSection>

            {/* Account */}
            <SettingsSection title="Account">
                {user?.isGuest ? (
                    <SettingsRow
                        icon={User}
                        label="Create Account"
                        description="Sync your data across devices"
                        onClick={() => navigate('/login')}
                    />
                ) : (
                    <SettingsRow
                        icon={User}
                        label="Edit Profile"
                        description="Update your name and email"
                        onClick={() => toast('Profile editing coming soon!')}
                    />
                )}
                <SettingsRow
                    icon={Shield}
                    label="Privacy"
                    description="Your data stays private"
                    onClick={() => toast('Privacy settings coming soon!')}
                />
            </SettingsSection>

            {/* Danger zone */}
            <SettingsSection title="Danger Zone">
                <SettingsRow
                    icon={LogOut}
                    label="Sign Out"
                    description="You will return to the login screen"
                    onClick={handleLogout}
                    danger
                />
            </SettingsSection>

            {/* Upgrade modal */}
            {showUpgrade && (
                <div className="modal-overlay">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className="glass-card border-gradient w-full max-w-md p-8 text-center shadow-2xl"
                    >
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mx-auto mb-4 glow-amber">
                            <Crown className="w-8 h-8 text-white" />
                        </div>
                        <h2 className="text-2xl font-black text-white mb-2">Unlock Pro</h2>
                        <p className="text-slate-400 text-sm mb-6">Get the most out of Consist with advanced insights and unlimited features.</p>

                        <div className="space-y-2 text-left mb-6">
                            {PLAN_FEATURES.pro.map(f => (
                                <div key={f} className="flex items-center gap-3 glass-card p-2.5 rounded-xl">
                                    <Check className="w-4 h-4 text-amber-400 flex-shrink-0" />
                                    <span className="text-sm text-slate-300">{f}</span>
                                </div>
                            ))}
                        </div>

                        <div className="flex items-baseline justify-center gap-1 mb-6">
                            <span className="text-4xl font-black text-gradient-gold">$4.99</span>
                            <span className="text-slate-500">/month</span>
                        </div>

                        <button
                            className="w-full badge-pro py-3 rounded-xl text-sm font-bold justify-center flex items-center gap-2 mb-3"
                            onClick={() => { toast.success('Payment integration coming soon!'); setShowUpgrade(false); }}
                        >
                            <Crown className="w-4 h-4" />
                            Upgrade to Pro
                        </button>
                        <button onClick={() => setShowUpgrade(false)} className="text-xs text-slate-500 hover:text-slate-400 transition-colors">
                            Maybe later
                        </button>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
