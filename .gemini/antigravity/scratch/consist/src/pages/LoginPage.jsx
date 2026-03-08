import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Sparkles, User, Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';
import './LoginPage.css';

export default function LoginPage() {
    const [mode, setMode] = useState('login'); // 'login' | 'register'
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', password: '' });

    // Character Animation States
    const [characterState, setCharacterState] = useState(''); // '', 'nervous', 'typing', 'happy', 'angry'
    const [isError, setIsError] = useState(false);

    const { login, register, continueAsGuest } = useAuth();
    const navigate = useNavigate();

    // Refs for DOM manipulation
    const characterRef = useRef(null);
    const leftPupilRef = useRef(null);
    const rightPupilRef = useRef(null);

    // Track mouse movement
    useEffect(() => {
        const handleMouseMove = (e) => {
            if (characterState === 'happy') return; // Don't track if happy/success

            const pupils = [leftPupilRef.current, rightPupilRef.current];

            pupils.forEach(pupil => {
                if (!pupil) return;
                const eye = pupil.parentElement;
                const eyeRect = eye.getBoundingClientRect();

                const eyeCenterX = eyeRect.left + eyeRect.width / 2;
                const eyeCenterY = eyeRect.top + eyeRect.height / 2;

                const mouseX = e.clientX;
                const mouseY = e.clientY;

                const angle = Math.atan2(mouseY - eyeCenterY, mouseX - eyeCenterX);
                const distance = Math.min(
                    Math.hypot(mouseX - eyeCenterX, mouseY - eyeCenterY),
                    eyeRect.width / 2 - pupil.offsetWidth / 2
                );

                const pupilX = Math.cos(angle) * distance;
                const pupilY = Math.sin(angle) * distance;

                pupil.style.transform = `translate(calc(-50% + ${pupilX}px), calc(-50% + ${pupilY}px))`;
            });
        };

        document.addEventListener('mousemove', handleMouseMove);
        return () => document.removeEventListener('mousemove', handleMouseMove);
    }, [characterState]);

    const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    // Handlers for Password interactions
    const handlePasswordFocus = () => {
        setCharacterState('nervous');
        const pupils = [leftPupilRef.current, rightPupilRef.current];
        pupils.forEach(pupil => {
            if (!pupil) return;
            const eyeRect = pupil.parentElement.getBoundingClientRect();
            const maxDist = eyeRect.width / 2 - pupil.offsetWidth / 2;
            const angle = Math.PI / 6;
            const pupilX = Math.cos(angle) * maxDist;
            const pupilY = Math.sin(angle) * maxDist;
            pupil.style.transform = `translate(calc(-50% + ${pupilX}px), calc(-50% + ${pupilY}px))`;
        });
    };

    const handlePasswordBlur = () => {
        setCharacterState('');
    };

    const handlePasswordInput = (e) => {
        handleChange(e);
        setCharacterState('typing');
        const pupils = [leftPupilRef.current, rightPupilRef.current];
        pupils.forEach(pupil => {
            if (!pupil) return;
            const eyeRect = pupil.parentElement.getBoundingClientRect();
            const maxDist = eyeRect.width / 2 - pupil.offsetWidth / 2;
            const angle = (Math.PI / 5) + (Math.random() * 0.2 - 0.1);
            const pupilX = Math.cos(angle) * maxDist;
            const pupilY = Math.sin(angle) * maxDist;
            pupil.style.transform = `translate(calc(-50% + ${pupilX}px), calc(-50% + ${pupilY}px))`;
        });
    };

    const triggerSuccess = () => {
        setCharacterState('happy bounce');
        const pupils = [leftPupilRef.current, rightPupilRef.current];
        pupils.forEach(pupil => {
            if (pupil) pupil.style.transform = 'translate(-50%, -50%)';
        });

        // Trigger heavy confetti
        const duration = 3000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };
        const randomInRange = (min, max) => Math.random() * (max - min) + min;

        const interval = setInterval(function () {
            const timeLeft = animationEnd - Date.now();
            if (timeLeft <= 0) return clearInterval(interval);
            const particleCount = 50 * (timeLeft / duration);
            confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
            confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
        }, 250);
    };

    const triggerError = () => {
        setCharacterState('angry shake');
        setIsError(true);
        setTimeout(() => {
            setCharacterState('');
            setIsError(false);
        }, 500);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setCharacterState('');
        setIsError(false);

        try {
            if (mode === 'login') {
                // To keep the 'animated login' concept relevant, we let them login as guest via standard auth
                if (form.password === 'password123' || form.email) {
                    await login(form.email, form.password);
                    triggerSuccess();
                    toast.success('Welcome back!');
                    setTimeout(() => navigate('/'), 2500);
                } else {
                    throw new Error('Invalid credentials');
                }
            } else {
                await register(form.name, form.email, form.password);
                triggerSuccess();
                toast.success('Account created! 🎉');
                setTimeout(() => navigate('/'), 2500);
            }
        } catch (err) {
            triggerError();
            toast.error(err?.response?.data?.message || err.message || 'Something went wrong');
            setLoading(false);
        }
    };

    const handleGuest = () => {
        triggerSuccess(); // Play happy animation
        toast.success('Welcome, Guest!');

        setTimeout(() => {
            continueAsGuest('Explorer');
            navigate('/');
        }, 2500);
    };

    return (
        <div className="min-h-screen bg-[#1c1c28] flex items-center justify-center p-4">

            {/* Split Screen Container */}
            <div className={`split-screen ${isError ? 'error' : ''}`}>

                {/* Left Panel: Animated Character */}
                <div className="left-panel">
                    <div ref={characterRef} className={`character ${characterState}`}>
                        <div className="face">
                            <div className="eyebrows">
                                <div className="eyebrow left"></div>
                                <div className="eyebrow right"></div>
                            </div>
                            <div className="eyes">
                                <div className="eye">
                                    <div ref={leftPupilRef} className="pupil"></div>
                                    <div className="eyelid"></div>
                                </div>
                                <div className="eye">
                                    <div ref={rightPupilRef} className="pupil"></div>
                                    <div className="eyelid"></div>
                                </div>
                            </div>
                            <div className="mouth"></div>
                        </div>
                    </div>
                </div>

                {/* Right Panel: Login Form */}
                <div className="right-panel">
                    <div className="max-w-md w-full mx-auto">
                        <div className="mb-8">
                            <h2 className="text-3xl font-black text-white">Welcome Back! 👋</h2>
                            <p className="text-slate-400 mt-2">Log in to continue building your habits.</p>
                        </div>

                        {/* Mode Switcher */}
                        <div className="flex gap-1 p-1 bg-[#1a1a24] rounded-xl mb-6">
                            {['login', 'register'].map(m => (
                                <button
                                    key={m}
                                    type="button"
                                    onClick={() => setMode(m)}
                                    className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${mode === m
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'text-slate-400 hover:text-white bg-transparent'
                                        }`}
                                >
                                    {m === 'login' ? 'Sign In' : 'Register'}
                                </button>
                            ))}
                        </div>

                        <AnimatePresence mode="wait">
                            <motion.form
                                key={mode}
                                initial={{ opacity: 0, x: mode === 'login' ? -20 : 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: mode === 'login' ? 20 : -20 }}
                                transition={{ duration: 0.25 }}
                                onSubmit={handleSubmit}
                                className="space-y-4"
                            >
                                {mode === 'register' && (
                                    <div>
                                        <label className="block text-sm font-medium text-slate-300 mb-1">Name</label>
                                        <div className="relative">
                                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                            <input
                                                name="name"
                                                type="text"
                                                className="w-full pl-10 pr-4 py-3 bg-[#1a1a24] border border-slate-700 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-[#20202e] transition-colors"
                                                placeholder="Your name"
                                                value={form.name}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input
                                            name="email"
                                            type="email"
                                            className="w-full pl-10 pr-4 py-3 bg-[#1a1a24] border border-slate-700 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-[#20202e] transition-colors"
                                            placeholder="you@example.com"
                                            value={form.email}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input
                                            name="password"
                                            type={showPass ? 'text' : 'password'}
                                            className="w-full pl-10 pr-10 py-3 bg-[#1a1a24] border border-slate-700 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-[#20202e] transition-colors"
                                            placeholder="••••••••"
                                            value={form.password}
                                            onChange={handlePasswordInput}
                                            onFocus={handlePasswordFocus}
                                            onBlur={handlePasswordBlur}
                                            required
                                            minLength={6}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPass(v => !v)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                        >
                                            {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className={`w-full py-3 rounded-xl font-semibold text-white transition-all duration-300 flex justify-center items-center gap-2 ${characterState.includes('happy')
                                        ? 'bg-emerald-500 hover:bg-emerald-600'
                                        : 'bg-blue-600 hover:bg-blue-700 hover:-translate-y-0.5 shadow-lg'
                                        }`}
                                >
                                    {loading ? (
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : characterState.includes('happy') ? (
                                        <span>Success!</span>
                                    ) : (
                                        <>
                                            <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                                            <ArrowRight className="w-4 h-4" />
                                        </>
                                    )}
                                </button>
                            </motion.form>
                        </AnimatePresence>

                        <div className="flex items-center gap-3 my-6">
                            <div className="flex-1 h-px bg-slate-700" />
                            <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">or</span>
                            <div className="flex-1 h-px bg-slate-700" />
                        </div>

                        <button
                            type="button"
                            onClick={handleGuest}
                            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed border-blue-500/50 text-blue-400 hover:bg-blue-500/10 hover:border-blue-500 transition-all duration-200 text-sm font-semibold group"
                        >
                            <Sparkles className="w-4 h-4 text-blue-400 group-hover:text-blue-300 group-hover:animate-pulse" />
                            Continue as Guest
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
