import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, UserPlus, Flame, Target, MessageCircle, Heart, Share2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getMoodEmoji } from '../utils/helpers';
import toast from 'react-hot-toast';

const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.1 }
    }
};

const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    show: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

const MOCK_FRIENDS = [
    { id: 1, name: 'Alex M.', avatar: 'A', topStreak: 42, score: 98, lastHabit: 'Reading (30m)', lastMood: 'happy', lastTime: '2 hours ago' },
    { id: 2, name: 'Sarah K.', avatar: 'S', topStreak: 21, score: 85, lastHabit: 'Morning Run', lastMood: 'great', lastTime: '5 hours ago' },
    { id: 3, name: 'David L.', avatar: 'D', topStreak: 5, score: 62, lastHabit: 'Meditation', lastMood: 'okay', lastTime: '1 day ago' },
];

export default function SocialPage() {
    const { user } = useAuth();
    const [friends, setFriends] = useState(MOCK_FRIENDS);
    const [showAdd, setShowAdd] = useState(false);
    const [email, setEmail] = useState('');

    const handleAddFriend = (e) => {
        e.preventDefault();
        if (!email) return;
        toast.success(`Request sent to ${email}!`);
        setEmail('');
        setShowAdd(false);
    };

    const handleCheer = (name) => {
        toast(`Cheered on ${name}! 🎉`, { icon: '👏' });
    };

    return (
        <div className="max-w-4xl mx-auto p-4 lg:p-8 space-y-6">

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-white flex items-center gap-2">
                        <Users className="w-6 h-6 text-violet-400" />
                        Accountability
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">Stay consistent together.</p>
                </div>

                <button
                    onClick={() => setShowAdd(true)}
                    className="btn-primary py-2.5 px-4 text-sm flex items-center gap-2 w-full sm:w-auto"
                >
                    <UserPlus className="w-4 h-4" /> Add Friend
                </button>
            </div>

            {/* Add Friend Modal */}
            <AnimatePresence>
                {showAdd && (
                    <div className="modal-overlay z-50 fixed inset-0 flex items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && setShowAdd(false)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="glass-card p-6 w-full max-w-sm relative"
                        >
                            <h3 className="text-lg font-bold text-white mb-2">Find a Friend</h3>
                            <p className="text-xs text-slate-400 mb-4">Enter their email to send an invite.</p>
                            <form onSubmit={handleAddFriend} className="space-y-4">
                                <input
                                    type="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    placeholder="friend@email.com"
                                    className="input-field w-full"
                                    autoFocus
                                />
                                <div className="flex gap-2">
                                    <button type="button" onClick={() => setShowAdd(false)} className="btn-ghost flex-1 py-2">Cancel</button>
                                    <button type="submit" className="btn-primary flex-1 py-2">Send</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Main Feed */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="lg:col-span-2 space-y-4"
                >
                    <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-2">Friend Activity</h2>

                    {friends.map((friend, idx) => (
                        <motion.div
                            variants={itemVariants}
                            key={friend.id}
                            className="glass-card p-4 hover:border-white/10 transition-colors"
                        >
                            <div className="flex gap-4">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-600 to-primary-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow-lg relative">
                                    {friend.avatar}
                                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-slate-800 rounded-full flex items-center justify-center text-[10px] border border-white/10">
                                        {getMoodEmoji(friend.lastMood)}
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-1">
                                        <h4 className="font-bold text-white text-sm">{friend.name}</h4>
                                        <span className="text-[10px] text-slate-500">{friend.lastTime}</span>
                                    </div>
                                    <p className="text-sm text-slate-400">
                                        Completed <strong className="text-slate-200">{friend.lastHabit}</strong>
                                    </p>
                                    <div className="flex items-center gap-3 mt-3 text-xs text-slate-500 font-medium">
                                        <div className="flex items-center gap-1 text-orange-400">
                                            <Flame className="w-3.5 h-3.5" /> {friend.topStreak}d streak
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 pt-3 border-t border-white/5 flex gap-2">
                                <button
                                    onClick={() => handleCheer(friend.name)}
                                    className="flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 text-xs font-medium text-slate-400 hover:text-pink-400 hover:bg-pink-500/10 transition-colors"
                                >
                                    <Heart className="w-3.5 h-3.5" /> Cheer
                                </button>
                                <button className="flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
                                    <MessageCircle className="w-3.5 h-3.5" /> Nudge
                                </button>
                            </div>
                        </motion.div>
                    ))}

                    <div className="text-center py-6">
                        <p className="text-sm text-slate-500">You're all caught up! ✨</p>
                    </div>
                </motion.div>

                {/* Leaderboard */}
                <div className="space-y-4">
                    <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-2">Weekly Leaderboard</h2>
                    <div className="glass-card p-1 rounded-2xl overflow-hidden">
                        {[
                            { name: user?.name || 'You', score: 100, isMe: true }, // mocked
                            ...friends
                        ].sort((a, b) => b.score - a.score).map((person, idx) => (
                            <div
                                key={person.name}
                                className={`flex items-center gap-3 p-3 rounded-xl ${person.isMe ? 'bg-violet-500/20 border border-violet-500/30' : 'hover:bg-white/5'}`}
                            >
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${idx === 0 ? 'bg-amber-500 text-amber-900 shadow-[0_0_10px_rgba(245,158,11,0.5)]' :
                                    idx === 1 ? 'bg-slate-300 text-slate-800' :
                                        idx === 2 ? 'bg-amber-700 text-amber-100' :
                                            'text-slate-500 font-normal'
                                    }`}>
                                    {idx + 1}
                                </div>
                                <div className="flex-1 truncate text-sm font-medium">
                                    <span className={person.isMe ? 'text-white font-bold' : 'text-slate-300'}>{person.name}</span>
                                </div>
                                <div className="flex items-center gap-1 text-sm font-bold text-violet-400">
                                    {person.score} <Target className="w-3.5 h-3.5 text-violet-500/50" />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="glass-card p-4 text-center">
                        <div className="w-12 h-12 rounded-full bg-violet-500/20 text-violet-400 mx-auto flex items-center justify-center mb-3">
                            <Share2 className="w-5 h-5" />
                        </div>
                        <h3 className="font-bold text-sm text-white mb-1">Invite Friends</h3>
                        <p className="text-xs text-slate-400 mb-3">People with accountability partners are 65% more likely to succeed.</p>
                        <button className="text-xs font-bold text-violet-400 hover:text-violet-300 transition-colors" onClick={() => setShowAdd(true)}>
                            Invite via Email &rarr;
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
