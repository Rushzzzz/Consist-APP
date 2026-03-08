import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useHabits } from '../contexts/HabitContext';

// Icons using SVG paths
const Icons = {
    Heart: () => <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>,
    Brain: () => <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>,
    Leaf: () => <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>,
    Target: () => <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>,
    People: () => <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>,
    Moon: () => <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>,
    Book: () => <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>,
    Palette: () => <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>,
    Journal: () => <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>,
    Check: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>,
};

const TARGETS = [
    { id: 'productivity', title: 'Boost Productivity', icon: 'Target', color: 'text-blue-400' },
    { id: 'mindfulness', title: 'Practice Mindfulness', icon: 'Brain', color: 'text-blue-300' },
    { id: 'fitness', title: 'Improve Fitness', icon: 'Heart', color: 'text-green-400' },
    { id: 'learning', title: 'Learn New Skills', icon: 'Book', color: 'text-yellow-400' },
    { id: 'wellness', title: 'Enhance Wellness', icon: 'Leaf', color: 'text-teal-400' },
    { id: 'rest', title: 'Optimize Rest', icon: 'Moon', color: 'text-indigo-400' },
];

const HABITS = [
    { id: 'deepwork', title: 'Deep Work Session', icon: 'Brain', color: '#60a5fa', emoji: '⚡' },
    { id: 'meditation', title: 'Daily Meditation', icon: 'Leaf', color: '#a78bfa', emoji: '🧘' },
    { id: 'exercise', title: 'Morning Workout', icon: 'Heart', color: '#fcd34d', emoji: '🏃' },
    { id: 'reading', title: 'Read 10 Pages', icon: 'Book', color: '#38bdf8', emoji: '📖' },
    { id: 'planning', title: 'Evening Planning', icon: 'Journal', color: '#34d399', emoji: '📝' },
];

const ScrollPicker = ({ items, value, onChange, formatLabel, itemHeight, containerHeight, textClass = "text-3xl" }) => {
    const containerRef = useRef(null);
    const padHeight = (containerHeight - itemHeight) / 2;

    useEffect(() => {
        if (containerRef.current) {
            const index = items.indexOf(value);
            if (index !== -1) {
                containerRef.current.scrollTop = index * itemHeight;
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleScroll = (e) => {
        const index = Math.round(e.target.scrollTop / itemHeight);
        if (items[index] !== undefined && items[index] !== value) {
            onChange(items[index]);
        }
    };

    return (
        <div
            ref={containerRef}
            onScroll={handleScroll}
            className="overflow-y-auto no-scrollbar snap-y snap-mandatory flex flex-col items-center z-10 w-full"
            style={{ height: containerHeight }}
        >
            <div style={{ height: padHeight, flexShrink: 0 }} />
            {items.map((item, idx) => (
                <div
                    key={idx}
                    onClick={() => {
                        const index = items.indexOf(item);
                        containerRef.current.scrollTo({ top: index * itemHeight, behavior: 'smooth' });
                        onChange(item);
                    }}
                    className={`flex items-center justify-center font-bold cursor-pointer shrink-0 snap-center transition-all w-full ${textClass}
                        ${value === item ? 'text-white' : 'text-slate-500 scale-75'}`}
                    style={{ height: itemHeight }}
                >
                    {formatLabel ? formatLabel(item) : String(item).padStart(2, '0')}
                </div>
            ))}
            <div style={{ height: padHeight, flexShrink: 0 }} />
        </div>
    );
};

export default function OnboardingPage() {
    const navigate = useNavigate();
    const { completeOnboarding } = useAuth();
    const { addHabit } = useHabits();

    const [step, setStep] = useState(1);
    const [target, setTarget] = useState(null);
    const [habit, setHabit] = useState(null);
    const [customHabit, setCustomHabit] = useState('');
    const [goal, setGoal] = useState(15);
    const [endHour, setEndHour] = useState(23);
    const [endMinute, setEndMinute] = useState(0);
    const [progress, setProgress] = useState(0);
    const [generatingText, setGeneratingText] = useState('Analyzing your time schedule...');

    // Generating effect
    useEffect(() => {
        if (step === 5) {
            const duration = 3000;
            const interval = 50;
            const steps = duration / interval;
            let current = 0;

            const timer = setInterval(() => {
                current++;
                setProgress(Math.min(100, Math.round((current / steps) * 100)));

                if (current === Math.floor(steps * 0.4)) {
                    setGeneratingText('Finding the best time slots...');
                } else if (current === Math.floor(steps * 0.7)) {
                    setGeneratingText('Finalizing your journey...');
                }

                if (current >= steps) {
                    clearInterval(timer);
                    finishOnboarding();
                }
            }, interval);
            return () => clearInterval(timer);
        }
    }, [step]);

    const finishOnboarding = async () => {
        // Create the habit
        const selectedHabit = customHabit.trim() ? { title: customHabit, color: '#8b5cf6', emoji: '🎯' } : HABITS.find(h => h.id === habit);

        if (selectedHabit) {
            await addHabit({
                name: selectedHabit.title,
                description: `Daily goal: ${goal} minutes`,
                color: selectedHabit.color,
                icon: selectedHabit.emoji,
            });
        }

        // Complete onboarding
        await completeOnboarding();
        navigate('/');
    };

    const nextStep = () => setStep(s => Math.min(5, s + 1));
    const prevStep = () => setStep(s => Math.max(1, s - 1));

    const renderHeader = () => {
        if (step === 5) return null;
        return (
            <div className="flex items-center mb-8 px-6 pt-6 gap-4">
                <button onClick={prevStep} className="p-2 -ml-2 text-slate-400 hover:text-white transition-colors" disabled={step === 1}>
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                </button>
                <div className="flex-1 flex gap-2">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-blue-500' : 'bg-slate-700'}`} />
                    ))}
                </div>
            </div>
        );
    };

    const slideVariants = {
        enter: (direction) => ({ x: direction > 0 ? 50 : -50, opacity: 0 }),
        center: { zIndex: 1, x: 0, opacity: 1 },
        exit: (direction) => ({ zIndex: 0, x: direction < 0 ? 50 : -50, opacity: 0 })
    };

    return (
        <div className="min-h-screen bg-[#1c1c28] text-slate-100 flex flex-col font-sans max-w-md mx-auto relative overflow-hidden">
            {renderHeader()}

            <div className="flex-1 overflow-y-auto px-6 pb-24 no-scrollbar">
                <AnimatePresence mode="wait" custom={1}>
                    {step === 1 && (
                        <motion.div key="step1" variants={slideVariants} initial="enter" animate="center" exit="exit" className="flex flex-col h-full">
                            <h1 className="text-3xl font-bold text-center mb-2">What's your target?</h1>
                            <p className="text-slate-400 text-center mb-10">Help us understand your needs better</p>

                            <div className="grid grid-cols-2 gap-4 flex-1">
                                {TARGETS.map(t => {
                                    const Icon = Icons[t.icon];
                                    const isSelected = target === t.id;
                                    return (
                                        <button
                                            key={t.id}
                                            onClick={() => setTarget(t.id)}
                                            className={`relative p-6 rounded-2xl flex flex-col items-center justify-center gap-4 transition-all ${isSelected ? 'bg-blue-500 text-white' : 'bg-[#2a2a3c] text-slate-300 hover:bg-[#323246]'
                                                }`}
                                        >
                                            {isSelected && (
                                                <div className="absolute top-3 right-3 bg-white text-blue-500 rounded-full p-0.5">
                                                    <Icons.Check />
                                                </div>
                                            )}
                                            <div className={`${isSelected ? 'text-white' : t.color}`}>
                                                <Icon />
                                            </div>
                                            <span className="font-semibold text-center leading-tight">{t.title}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                onClick={nextStep}
                                disabled={!target}
                                className="w-full mt-8 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:hover:bg-blue-500 text-white font-bold py-4 rounded-full transition-colors"
                            >
                                NEXT
                            </button>
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div key="step2" variants={slideVariants} initial="enter" animate="center" exit="exit" className="flex flex-col h-full">
                            <h1 className="text-3xl font-bold text-center mb-10">Choose the first habit that you'd like to build</h1>

                            <div className="flex flex-col gap-3">
                                {HABITS.map(h => {
                                    const Icon = Icons[h.icon];
                                    const isSelected = habit === h.id;
                                    return (
                                        <button
                                            key={h.id}
                                            onClick={() => { setHabit(h.id); setCustomHabit(''); }}
                                            className={`p-4 rounded-xl flex items-center gap-4 transition-all ${isSelected ? 'bg-blue-500 text-white' : 'bg-[#2a2a3c] hover:bg-[#323246]'}`}
                                        >
                                            <div className={`${isSelected ? 'text-white' : ''}`} style={{ color: isSelected ? 'white' : h.color }}>
                                                <Icon />
                                            </div>
                                            <span className="font-semibold text-lg">{h.title}</span>
                                        </button>
                                    );
                                })}

                                <div className="flex items-center gap-4 my-4">
                                    <div className="h-px bg-slate-700 flex-1" />
                                    <span className="text-slate-400 text-sm">Or type your own</span>
                                    <div className="h-px bg-slate-700 flex-1" />
                                </div>

                                <div className={`p-4 rounded-xl flex items-center gap-4 transition-all ${customHabit ? 'bg-[#323246] border border-blue-500' : 'bg-[#2a2a3c]'}`}>
                                    <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                    <input
                                        type="text"
                                        placeholder="Your first habit is..."
                                        value={customHabit}
                                        onChange={(e) => { setCustomHabit(e.target.value); setHabit(null); }}
                                        className="bg-transparent border-none outline-none flex-1 font-semibold text-lg placeholder:text-slate-500"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4 mt-auto pt-8">
                                <button
                                    onClick={() => { setHabit(null); setCustomHabit(''); nextStep(); }}
                                    className="flex-1 bg-[#2a2a3c] hover:bg-[#323246] text-white font-bold py-4 rounded-full transition-colors"
                                >
                                    SKIP
                                </button>
                                <button
                                    onClick={nextStep}
                                    disabled={!habit && !customHabit.trim()}
                                    className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:hover:bg-blue-500 text-white font-bold py-4 rounded-full transition-colors"
                                >
                                    NEXT
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {step === 3 && (
                        <motion.div key="step3" variants={slideVariants} initial="enter" animate="center" exit="exit" className="flex flex-col h-full text-center">
                            <p className="text-slate-400 mb-2">{customHabit || HABITS.find(h => h.id === habit)?.title || 'Custom Habit'}</p>
                            <h1 className="text-3xl font-bold mb-16">Do you need a goal?</h1>

                            <div className="flex-1 flex items-center justify-center relative w-full px-8">
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-12 border-t border-b border-blue-500/50 pointer-events-none" />
                                <ScrollPicker
                                    items={[10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 25, 30, 45, 60]}
                                    value={goal}
                                    onChange={setGoal}
                                    formatLabel={(item) => `${item} min`}
                                    itemHeight={48}
                                    containerHeight={192}
                                    textClass="text-3xl"
                                />
                            </div>

                            <div className="flex gap-4 mt-auto pt-8">
                                <button
                                    onClick={nextStep}
                                    className="flex-1 bg-[#2a2a3c] hover:bg-[#323246] text-white font-bold py-4 rounded-full transition-colors"
                                >
                                    SKIP
                                </button>
                                <button
                                    onClick={nextStep}
                                    className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold py-4 rounded-full transition-colors"
                                >
                                    NEXT
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {step === 4 && (
                        <motion.div key="step4" variants={slideVariants} initial="enter" animate="center" exit="exit" className="flex flex-col h-full text-center">
                            <h1 className="text-3xl font-bold mb-4">What time do you usually end your day?</h1>
                            <p className="text-slate-400 mb-16">We'll remind you to finish your checklist before that</p>

                            <div className="flex-1 flex justify-center items-center gap-8 relative mx-auto font-mono w-full px-8">
                                {/* Selection highlights */}
                                <div className="absolute top-1/2 left-12 right-12 -translate-y-1/2 h-14 border-t border-b border-blue-500/50 pointer-events-none" />

                                <div className="flex-1">
                                    <ScrollPicker
                                        items={Array.from({ length: 24 }).map((_, i) => i)}
                                        value={endHour}
                                        onChange={setEndHour}
                                        itemHeight={56}
                                        containerHeight={224}
                                        textClass="text-4xl"
                                    />
                                </div>

                                <div className="text-4xl font-bold text-slate-500 z-10 pb-1">:</div>

                                <div className="flex-1">
                                    <ScrollPicker
                                        items={[0, 15, 30, 45]}
                                        value={endMinute}
                                        onChange={setEndMinute}
                                        itemHeight={56}
                                        containerHeight={224}
                                        textClass="text-4xl"
                                    />
                                </div>
                            </div>

                            <div className="mt-auto pt-8">
                                <button
                                    onClick={nextStep}
                                    className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-4 rounded-full transition-colors"
                                >
                                    NEXT
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {step === 5 && (
                        <motion.div key="step5" variants={slideVariants} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-full text-center">
                            <h1 className="text-3xl font-bold mb-20 px-4 mt-20">Generating your habit plan...</h1>

                            <div className="relative w-64 h-64 flex items-center justify-center mb-16">
                                {/* Background Circle */}
                                <svg className="absolute inset-0 w-full h-full -rotate-90">
                                    <circle
                                        cx="128"
                                        cy="128"
                                        r="120"
                                        stroke="#2a2a3c"
                                        strokeWidth="16"
                                        fill="none"
                                    />
                                    {/* Progress Circle */}
                                    <circle
                                        cx="128"
                                        cy="128"
                                        r="120"
                                        stroke="#3b82f6"
                                        strokeWidth="16"
                                        fill="none"
                                        strokeDasharray="753.98"
                                        strokeDashoffset={753.98 - (753.98 * progress) / 100}
                                        strokeLinecap="round"
                                        className="transition-all duration-300 ease-linear"
                                    />
                                </svg>
                                <span className="text-6xl font-bold">{progress}%</span>
                            </div>

                            <p className="text-xl font-semibold text-slate-300 animate-pulse">{generatingText}</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <style>{`
                .no-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .no-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </div>
    );
}
