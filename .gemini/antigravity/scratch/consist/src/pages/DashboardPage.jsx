import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Filter, Flame, Trophy, Zap, CheckCircle2, Archive, RotateCcw } from 'lucide-react';
import { useHabits } from '../contexts/HabitContext';
import { useAuth } from '../contexts/AuthContext';
import HabitRow from '../components/HabitRow';
import HabitModal from '../components/HabitModal';
import AICoachWidget from '../components/AICoachWidget';
import toast from 'react-hot-toast';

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

function StatBadge({ icon, label, value, accent = 'violet' }) {
    const colors = {
        violet: 'from-violet-600/20 to-violet-600/5 border-violet-500/20 text-violet-400',
        orange: 'from-orange-500/20 to-orange-500/5 border-orange-500/20 text-orange-400',
        primary: 'from-primary-500/20 to-primary-500/5 border-primary-500/20 text-primary-400',
        green: 'from-green-500/20 to-green-500/5 border-green-500/20 text-green-400',
    };
    return (
        <div className={`glass-card bg-gradient-to-br ${colors[accent]} p-4 flex items-center gap-3`}>
            <div className="text-2xl">{icon}</div>
            <div>
                <p className="text-xl font-black text-white">{value}</p>
                <p className="text-xs text-slate-500 font-medium">{label}</p>
            </div>
        </div>
    );
}

export default function DashboardPage() {
    const {
        habits, logs, loading,
        addHabit, updateHabit, deleteHabit,
        getFilteredHabits, getArchivedHabits, getLastNDaysForHabit,
        searchQuery, setSearchQuery, toggleArchive, getStreaks
    } = useHabits();
    const { user } = useAuth();

    const [showModal, setShowModal] = useState(false);
    const [editingHabit, setEditingHabit] = useState(null);
    const [showArchived, setShowArchived] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [showTutorial, setShowTutorial] = useState(() => {
        return localStorage.getItem('consist_tutorial_done') !== 'true';
    });

    const handleDismissTutorial = () => {
        localStorage.setItem('consist_tutorial_done', 'true');
        setShowTutorial(false);
    };

    const [filterStatus, setFilterStatus] = useState('all');
    const [sortBy, setSortBy] = useState('manual');

    const filtered = getFilteredHabits();
    const archived = getArchivedHabits();
    const dates = getLastNDaysForHabit(14);

    // Stats
    const totalHabits = habits.filter(h => !h.archived).length;
    const today = new Date().toISOString().split('T')[0];
    const doneToday = habits.filter(h => !h.archived && logs[h.id]?.[today]?.done).length;
    const maxStreak = Math.max(0, ...habits.filter(h => !h.archived).map(h => getStreaks(h.id).current), 0);
    const totalXP = user?.xp || 0;

    let displayHabits = [...filtered];

    // Apply Status Filter
    if (filterStatus === 'done') {
        displayHabits = displayHabits.filter(h => logs[h.id]?.[today]?.done);
    } else if (filterStatus === 'pending') {
        displayHabits = displayHabits.filter(h => !logs[h.id]?.[today]?.done);
    }

    // Apply Sorting
    if (sortBy === 'streak') {
        displayHabits.sort((a, b) => getStreaks(b.id).current - getStreaks(a.id).current);
    } else if (sortBy === 'name') {
        displayHabits.sort((a, b) => a.name.localeCompare(b.name));
    }

    const handleSave = async (formData) => {
        if (editingHabit) {
            await updateHabit(editingHabit.id, formData);
            toast.success('Habit updated!');
            setEditingHabit(null);
        } else {
            await addHabit(formData);
            toast.success(`${formData.icon} Habit created!`);
        }
        setShowModal(false);
    };

    const handleEdit = (habit) => {
        setEditingHabit(habit);
        setShowModal(true);
    };

    const handleDelete = (id) => {
        setDeleteConfirm(id);
    };

    const confirmDelete = async () => {
        await deleteHabit(deleteConfirm);
        toast.success('Habit deleted');
        setDeleteConfirm(null);
    };

    if (loading) {
        return (
            <div className="page-container">
                <div className="space-y-4 mt-8">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="glass-card h-32 rounded-2xl animate-pulse" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="page-container">
            {/* AI Coach */}
            <AICoachWidget />

            {/* Header */}
            <div className="flex items-start justify-between mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-black text-white">
                        Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
                        <span className="text-gradient">{user?.name?.split(' ')[0] || 'there'}</span>! 👋
                    </h1>
                    <p className="text-slate-500 text-sm mt-0.5">
                        {doneToday === 0
                            ? "Let's start building those habits!"
                            : doneToday === totalHabits
                                ? "You've completed all habits today! 🎉"
                                : `${doneToday}/${totalHabits} habits done today. Keep it up!`}
                    </p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { setEditingHabit(null); setShowModal(true); }}
                    className="btn-primary flex items-center gap-2 flex-shrink-0"
                >
                    <Plus className="w-4 h-4" />
                    <span className="hidden sm:inline">New Habit</span>
                    <span className="sm:hidden">Add</span>
                </motion.button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                <StatBadge icon="✅" label="Done Today" value={`${doneToday}/${totalHabits}`} accent="green" />
                <StatBadge icon="🔥" label="Top Streak" value={`${maxStreak}d`} accent="orange" />
                <StatBadge icon="⚡" label="Total XP" value={totalXP} accent="violet" />
                <StatBadge icon="🏆" label="Level" value={user?.level || 1} accent="primary" />
            </div>

            {/* Control Bar */}
            <div className="flex flex-col md:flex-row gap-3 mb-6 items-center">
                {totalHabits > 0 && (
                    <div className="relative flex-1 w-full relative group">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-violet-400 transition-colors" />
                        <input
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="input-field pl-10 bg-white/[0.02]"
                            placeholder="Search habits..."
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors text-xs"
                            >
                                ×
                            </button>
                        )}
                    </div>
                )}

                <div className="flex gap-3 w-full md:w-auto">
                    <div className="relative flex-1 md:w-40">
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="input-field py-2.5 pl-4 pr-10 text-sm w-full cursor-pointer appearance-none bg-white/[0.02] text-slate-300"
                        >
                            <option value="all" className="bg-[#1a1a2e]">All Status</option>
                            <option value="pending" className="bg-[#1a1a2e]">Pending</option>
                            <option value="done" className="bg-[#1a1a2e]">Completed</option>
                        </select>
                        <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                    </div>

                    <div className="relative flex-1 md:w-40">
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="input-field py-2.5 pl-4 pr-10 text-sm w-full cursor-pointer appearance-none bg-white/[0.02] text-slate-300"
                        >
                            <option value="manual" className="bg-[#1a1a2e]">Manual Order</option>
                            <option value="streak" className="bg-[#1a1a2e]">Highest Streak</option>
                            <option value="name" className="bg-[#1a1a2e]">Alphabetical</option>
                        </select>
                        <Flame className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                    </div>
                </div>
            </div>

            {/* Habit List */}
            <AnimatePresence mode="popLayout">
                {filtered.length === 0 && !searchQuery && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-12 text-center"
                    >
                        <div className="text-5xl mb-4">🌱</div>
                        <h3 className="text-lg font-bold text-white mb-2">No habits yet</h3>
                        <p className="text-slate-500 text-sm mb-6">Start building your first habit. Small steps lead to big changes.</p>
                        <button
                            onClick={() => setShowModal(true)}
                            className="btn-primary inline-flex items-center gap-2"
                        >
                            <Plus className="w-4 h-4" />
                            Create your first habit
                        </button>
                    </motion.div>
                )}

                {filtered.length === 0 && searchQuery && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="glass-card p-8 text-center"
                    >
                        <div className="text-4xl mb-3">🔍</div>
                        <p className="text-slate-400">No habits match "{searchQuery}"</p>
                    </motion.div>
                )}

                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="space-y-3"
                >
                    {displayHabits.map((habit, index) => (
                        <motion.div key={habit.id} variants={itemVariants} layout>
                            <HabitRow
                                habit={habit}
                                dates={dates}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                                showTutorial={index === 0 && showTutorial}
                                onDismissTutorial={handleDismissTutorial}
                            />
                        </motion.div>
                    ))}
                </motion.div>
            </AnimatePresence>

            {/* Archived section */}
            {archived.length > 0 && (
                <div className="mt-6">
                    <button
                        onClick={() => setShowArchived(v => !v)}
                        className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-300 transition-colors mb-3"
                    >
                        <Archive className="w-4 h-4" />
                        {showArchived ? 'Hide' : 'Show'} archived ({archived.length})
                    </button>
                    <AnimatePresence>
                        {showArchived && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="space-y-3 opacity-60"
                            >
                                {archived.map(habit => (
                                    <div key={habit.id} className="glass-card p-4 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <span className="text-xl">{habit.icon}</span>
                                            <span className="text-sm text-slate-400">{habit.name}</span>
                                        </div>
                                        <button
                                            onClick={() => { toggleArchive(habit.id); toast('Habit unarchived!'); }}
                                            className="flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 transition-colors"
                                        >
                                            <RotateCcw className="w-3 h-3" />
                                            Restore
                                        </button>
                                    </div>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            )}

            {/* Modals */}
            {showModal && (
                <HabitModal
                    habit={editingHabit}
                    onClose={() => { setShowModal(false); setEditingHabit(null); }}
                    onSave={handleSave}
                />
            )}

            {/* Delete confirm */}
            <AnimatePresence>
                {deleteConfirm && (
                    <div className="modal-overlay">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="glass-card border-gradient w-full max-w-sm p-6 text-center"
                        >
                            <div className="text-4xl mb-3">🗑️</div>
                            <h3 className="font-bold text-white mb-1">Delete this habit?</h3>
                            <p className="text-sm text-slate-500 mb-6">All logs and streaks will be permanently deleted.</p>
                            <div className="flex gap-3">
                                <button onClick={() => setDeleteConfirm(null)} className="btn-ghost flex-1">Cancel</button>
                                <button onClick={confirmDelete} className="btn-danger flex-1">Delete</button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
