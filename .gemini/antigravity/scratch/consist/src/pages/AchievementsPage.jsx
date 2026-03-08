import React from 'react';
import { motion } from 'framer-motion';
import { BADGES, useAchievements } from '../contexts/AchievementContext';
import { Trophy, Lock } from 'lucide-react';

const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.05 }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

export default function AchievementsPage() {
    const { unlockedBadges } = useAchievements();

    const unlockedCount = unlockedBadges.length;
    const totalCount = BADGES.length;
    const percentage = Math.round((unlockedCount / totalCount) * 100);

    return (
        <div className="max-w-4xl mx-auto p-4 lg:p-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div>
                    <h2 className="text-3xl font-black text-white flex items-center gap-3">
                        <Trophy className="w-8 h-8 text-amber-400" />
                        Achievements
                    </h2>
                    <p className="text-slate-400 mt-2">Unlock badges by staying consistent.</p>
                </div>

                <div className="glass-card p-5 border border-white/10 rounded-2xl flex items-center gap-6">
                    <div className="text-center">
                        <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">Unlocked</p>
                        <p className="text-2xl font-bold text-white">
                            <span className="text-amber-400">{unlockedCount}</span>
                            <span className="text-slate-600 text-lg"> / {totalCount}</span>
                        </p>
                    </div>

                    <div className="w-32">
                        <div className="flex justify-between text-[10px] text-slate-500 mb-1.5 font-bold">
                            <span>PROGRESS</span>
                            <span>{percentage}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                            <motion.div
                                className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 rounded-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${percentage}%` }}
                                transition={{ duration: 1, ease: 'easeOut' }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Badges Grid */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
                {BADGES.map((badge, idx) => {
                    const isUnlocked = unlockedBadges.includes(badge.id);

                    return (
                        <motion.div
                            variants={itemVariants}
                            key={badge.id}
                            className={`glass-card p-5 relative overflow-hidden group transition-all duration-300 ${isUnlocked
                                ? 'border border-white/20 hover:border-white/40'
                                : 'opacity-70 grayscale border border-white/5'
                                }`}
                        >
                            {/* Color Glow Indicator */}
                            {isUnlocked && (
                                <div
                                    className="absolute -top-10 -right-10 w-24 h-24 rounded-full blur-2xl opacity-20 transition-opacity group-hover:opacity-40"
                                    style={{ backgroundColor: badge.color }}
                                />
                            )}

                            <div className="flex items-start gap-4">
                                <div
                                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-inner flex-shrink-0"
                                    style={{
                                        backgroundColor: isUnlocked ? badge.color + '20' : 'rgba(255,255,255,0.05)',
                                        border: `1px solid ${isUnlocked ? badge.color + '40' : 'rgba(255,255,255,0.1)'}`
                                    }}
                                >
                                    {isUnlocked ? badge.icon : <Lock className="w-6 h-6 text-slate-500" />}
                                </div>

                                <div>
                                    <h3 className={`font-bold ${isUnlocked ? 'text-white' : 'text-slate-400'}`}>
                                        {badge.name}
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                                        {badge.description}
                                    </p>

                                    {isUnlocked && (
                                        <div className="mt-3 inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                                            Unlocked
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </motion.div>
        </div>
    );
}
