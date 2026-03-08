import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    BarChart3, TrendingUp, Calendar, Award, Target,
    ChevronDown, AlertCircle
} from 'lucide-react';
import {
    AreaChart, Area, BarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { format, subDays, getDay, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import { useAuth } from '../contexts/AuthContext';
import { useHabits } from '../contexts/HabitContext';
import ProGuard from '../components/ProGuard';
import ActivityHeatmap from '../components/ActivityHeatmap';

const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.1 }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="glass-card px-4 py-3 border border-white/10 shadow-xl backdrop-blur-md bg-[#0f0f1a]/90 min-w-[120px]">
            <p className="text-slate-400 text-xs mb-1.5 font-medium uppercase tracking-wider">{label}</p>
            {payload.map(p => (
                <div key={p.name} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color || '#8b5cf6' }} />
                    <p className="font-bold text-white text-sm">{p.name === 'done' ? 'Completion' : p.name}: {p.value}%</p>
                </div>
            ))}
        </div>
    );
};

function WeeklyChart({ habits, logs }) {
    const data = Array.from({ length: 7 }, (_, i) => {
        const date = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd');
        const label = format(subDays(new Date(), 6 - i), 'EEE');
        const activeHabits = habits.filter(h => !h.archived);
        const done = activeHabits.filter(h => logs[h.id]?.[date]?.done).length;
        const pct = activeHabits.length > 0 ? Math.round((done / activeHabits.length) * 100) : 0;
        return { label, pct, done, total: activeHabits.length };
    });

    return (
        <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="pct" name="Completion" radius={[6, 6, 0, 0]}>
                    {data.map((entry, index) => (
                        <Cell key={index} fill={entry.pct > 70 ? '#8b5cf6' : entry.pct > 40 ? '#0ea5e9' : '#374151'} />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
}

function TrendChart({ habitId, logs }) {
    const data = Array.from({ length: 30 }, (_, i) => {
        const date = format(subDays(new Date(), 29 - i), 'yyyy-MM-dd');
        const label = format(subDays(new Date(), 29 - i), 'MMM d');
        return {
            label,
            done: logs[habitId]?.[date]?.done ? 100 : 0,
        };
    });

    return (
        <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -30, bottom: 0 }}>
                <defs>
                    <linearGradient id="colorDone" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.5} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis dataKey="label" tick={false} axisLine={false} />
                <YAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(139,92,246,0.2)', strokeWidth: 2 }} />
                <Area
                    type="monotone"
                    dataKey="done"
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorDone)"
                    activeDot={{ r: 6, fill: '#fff', stroke: '#8b5cf6', strokeWidth: 2 }}
                />
            </AreaChart>
        </ResponsiveContainer>
    );
}

function getMostMissedDay(habitId, logs) {
    const counts = Array(7).fill(0);
    const totals = Array(7).fill(0);
    const thirtyDays = Array.from({ length: 30 }, (_, i) => format(subDays(new Date(), i), 'yyyy-MM-dd'));
    thirtyDays.forEach(date => {
        const dow = getDay(new Date(date + 'T00:00:00'));
        totals[dow]++;
        if (!logs[habitId]?.[date]?.done) counts[dow]++;
    });
    const missRates = counts.map((c, i) => ({ day: DAYS_OF_WEEK[i], rate: totals[i] > 0 ? Math.round((c / totals[i]) * 100) : 0 }));
    missRates.sort((a, b) => b.rate - a.rate);
    return missRates;
}

export default function AnalyticsPage() {
    const { habits, logs, loading, getCompletionRate, getWeeklyScore } = useHabits();
    const { isPro } = useAuth();
    const [selectedHabit, setSelectedHabit] = useState(null);

    const activeHabits = habits.filter(h => !h.archived);
    const selected = selectedHabit ? activeHabits.find(h => h.id === selectedHabit) : activeHabits[0];

    if (loading) return (
        <div className="page-container">
            <div className="space-y-4 mt-8">
                {[1, 2, 3].map(i => <div key={i} className="glass-card h-40 rounded-2xl animate-pulse" />)}
            </div>
        </div>
    );

    if (activeHabits.length === 0) return (
        <div className="page-container">
            <div className="glass-card p-12 text-center mt-8">
                <div className="text-5xl mb-4">📊</div>
                <h3 className="text-lg font-bold text-white mb-2">No habits to analyze</h3>
                <p className="text-slate-500 text-sm">Create some habits first, then come back here to see your insights.</p>
            </div>
        </div>
    );

    const missedDays = selected ? getMostMissedDay(selected.id, logs) : [];

    return (
        <div className="page-container space-y-6">
            <div>
                <h1 className="text-2xl font-black text-white">Analytics</h1>
                <p className="text-slate-500 text-sm mt-0.5">Understand your habits and patterns</p>
            </div>

            {/* Overview Stats */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="grid grid-cols-2 lg:grid-cols-4 gap-3"
            >
                {activeHabits.slice(0, 4).map(h => (
                    <motion.div
                        variants={itemVariants}
                        key={h.id}
                        whileHover={{ y: -2, scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedHabit(h.id)}
                        className={`glass-card p-4 cursor-pointer transition-all duration-200 ${selected?.id === h.id ? 'border-violet-500/40 bg-violet-500/5' : 'hover:border-white/15'}`}
                    >
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-lg">{h.icon}</span>
                            <span className="text-xs text-slate-400 truncate font-medium">{h.name}</span>
                        </div>
                        <div className="text-2xl font-black text-white">{getWeeklyScore(h.id)}%</div>
                        <div className="text-xs text-slate-500">7-day score</div>
                        {/* mini bar */}
                        <div className="mt-2 h-1 rounded-full bg-white/10">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${getWeeklyScore(h.id)}%` }}
                                transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
                                className="h-full rounded-full"
                                style={{ background: h.color }}
                            />
                        </div>
                    </motion.div>
                ))}
            </motion.div>

            {/* Heatmap Calendar */}
            <div className="glass-card p-6 border-violet-500/20">
                <h2 className="section-heading flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-violet-400" />
                    365-Day Consistency Graph
                </h2>
                <ActivityHeatmap />
            </div>

            {/* Weekly Completion Chart */}
            <div className="glass-card p-6">
                <h2 className="section-heading flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-violet-400" />
                    Overall Weekly Completion
                </h2>
                <WeeklyChart habits={activeHabits} logs={logs} />
            </div>

            {/* Habit Selector */}
            {activeHabits.length > 0 && (
                <div className="glass-card p-6 space-y-4">
                    <div className="flex items-center justify-between flex-wrap gap-3">
                        <h2 className="section-heading flex items-center gap-2 mb-0">
                            <TrendingUp className="w-4 h-4 text-violet-400" />
                            Habit Deep Dive
                        </h2>
                        <select
                            value={selected?.id || ''}
                            onChange={e => setSelectedHabit(e.target.value)}
                            className="input-field w-auto text-sm py-1.5"
                        >
                            {activeHabits.map(h => (
                                <option key={h.id} value={h.id}>{h.icon} {h.name}</option>
                            ))}
                        </select>
                    </div>

                    {selected && (
                        <div className="space-y-4">
                            {/* Core stats */}
                            <div className="grid grid-cols-3 gap-3">
                                <div className="stat-card rounded-xl">
                                    <p className="text-xs text-slate-500">7-day</p>
                                    <p className="text-xl font-black text-white">{getWeeklyScore(selected.id)}%</p>
                                </div>
                                <div className="stat-card rounded-xl">
                                    <p className="text-xs text-slate-500">30-day</p>
                                    <p className="text-xl font-black text-white">{getCompletionRate(selected.id, 30)}%</p>
                                </div>
                                <div className="stat-card rounded-xl">
                                    <p className="text-xs text-slate-500">All-time</p>
                                    <p className="text-xl font-black text-white">{getCompletionRate(selected.id, 90)}%</p>
                                </div>
                            </div>

                            {/* 30-day line chart */}
                            <div>
                                <p className="text-xs text-slate-500 mb-2">30-day trend</p>
                                <TrendChart habitId={selected.id} logs={logs} />
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* PRO features */}
            <div className="space-y-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    Advanced Insights
                    <span className="badge-pro text-xs">PRO</span>
                </h2>

                <ProGuard
                    title="Most Missed Day"
                    description="Discover which day of the week you struggle most, so you can plan around it."
                >
                    {/* Placeholder content for blur */}
                    <div className="glass-card p-6">
                        <div className="space-y-2">
                            {DAYS_OF_WEEK.map(d => (
                                <div key={d} className="flex items-center gap-3">
                                    <span className="text-sm w-8 text-slate-400">{d}</span>
                                    <div className="flex-1 h-3 bg-white/10 rounded-full">
                                        <div className="h-full bg-red-500/60 rounded-full" style={{ width: `${Math.random() * 70 + 10}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </ProGuard>

                <ProGuard
                    title="Detailed Mood & Note History"
                    description="Review your mood logs and miss reasons over time to identify patterns."
                >
                    <div className="glass-card p-6">
                        <div className="space-y-2">
                            {['😄 Great', '😴 Tired', '😊 Happy'].map(m => (
                                <div key={m} className="flex items-center gap-3 p-3 glass-card rounded-xl">
                                    <span>{m}</span>
                                    <div className="flex-1 h-2 bg-white/10 rounded-full">
                                        <div className="h-full bg-violet-500/60 rounded-full" style={{ width: `${Math.random() * 60 + 20}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </ProGuard>
            </div>
        </div>
    );
}
