import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Target, TrendingUp, Zap, Award, ChevronRight, Activity, Sparkles, CheckCircle2 } from 'lucide-react';

const DashboardMockup = () => (
    <motion.div
        initial={{ y: 150, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, type: 'spring', stiffness: 60, damping: 20 }}
        className="relative mx-auto mt-20 max-w-5xl rounded-t-3xl border border-white/10 bg-[#0f0f1a]/80 backdrop-blur-3xl shadow-2xl overflow-hidden"
    >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-px bg-gradient-to-r from-transparent via-violet-500/80 to-transparent" />

        {/* Mock OS Header */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-white/5">
            <div className="w-3 h-3 rounded-full bg-rose-500/80" />
            <div className="w-3 h-3 rounded-full bg-amber-500/80" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
        </div>

        {/* Mock Content */}
        <div className="p-4 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 opacity-70 pointer-events-none">
            {/* Sidebar mock */}
            <div className="hidden md:block col-span-3 space-y-4">
                <div className="h-8 rounded bg-white/10 w-3/4 mb-8" />
                <div className="space-y-3">
                    {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-10 rounded-xl bg-white/5" />)}
                </div>
            </div>
            {/* Main Mock */}
            <div className="col-span-12 md:col-span-9 space-y-6">
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 h-32 rounded-2xl bg-gradient-to-br from-violet-500/20 to-primary-500/10 border border-violet-500/20" />
                    <div className="flex-1 h-32 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/20" />
                    <div className="flex-1 h-32 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/20" />
                </div>
                <div className="h-64 rounded-2xl bg-white/5 border border-white/10" />
            </div>
        </div>

        {/* Gradient Overlay for bottom fade out */}
        <div className="absolute bottom-0 left-0 w-full h-40 bg-gradient-to-t from-[#05050A] to-transparent pointer-events-none" />
    </motion.div>
);

export default function LandingPage() {
    const navigate = useNavigate();
    const { scrollYProgress } = useScroll();
    const yTransform = useTransform(scrollYProgress, [0, 1], [0, 200]);

    const features = [
        { icon: <Target className="w-6 h-6" />, title: "Precision Tracking", desc: "Build & maintain routines effortlessly with our intuitive interface." },
        { icon: <TrendingUp className="w-6 h-6" />, title: "Deep Analytics", desc: "Visualize progress with beautiful, real-time charts and insights." },
        { icon: <Zap className="w-6 h-6" />, title: "Maintain Momentum", desc: "Earn daily streaks and build unstoppable momentum." },
        { icon: <Award className="w-6 h-6" />, title: "Gamified Growth", desc: "Experience a rewarding system with XP, levels, and achievements." }
    ];

    return (
        <div className="min-h-screen bg-[#05050A] text-slate-100 font-sans overflow-hidden selection:bg-violet-500/30">
            {/* Elegant Background Glows - No Noise */}
            <div className="fixed inset-0 z-0 pointer-events-none flex items-center justify-center">
                <div className="absolute top-[20%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-indigo-900/40 rounded-full blur-[150px] opacity-70" />
                <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-violet-800/30 rounded-full blur-[120px]" />
            </div>

            {/* Navbar */}
            <nav className="relative z-20 flex justify-between items-center px-6 md:px-12 py-6 max-w-7xl mx-auto border-b border-white/5">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                    className="flex items-center gap-3 group cursor-pointer"
                >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/25">
                        <Activity className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-2xl font-bold tracking-tight text-white">Consist<span className="text-violet-400">.</span></span>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                >
                    <button
                        onClick={() => navigate('/login')}
                        className="px-6 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-sm font-semibold text-white hover:bg-white/[0.1] hover:border-white/[0.15] transition-all backdrop-blur-md hidden sm:block"
                    >
                        Sign In / Register
                    </button>
                    <button
                        onClick={() => navigate('/login')}
                        className="p-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] sm:hidden"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </motion.div>
            </nav>

            {/* Hero Section */}
            <main className="relative z-10 flex flex-col items-center pt-24 pb-0 px-4 text-center mx-auto min-h-screen">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 font-medium text-sm mb-8 shadow-[0_0_20px_rgba(139,92,246,0.15)] backdrop-blur-md"
                >
                    <Sparkles className="w-4 h-4" />
                    <span>Consist 2.0 is now live</span>
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
                    className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter leading-[1.05] mb-6 text-white max-w-5xl"
                >
                    Build Lasting <br className="hidden sm:block" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400">
                        Consistency.
                    </span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                    className="text-lg md:text-xl text-slate-400 max-w-2xl mb-12 leading-relaxed"
                >
                    Transform your goals into unbreakable routines. Track progress, complete daily tasks, and level up your life with our premium gamified tracking platform.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
                    className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto z-20 mb-8"
                >
                    <button
                        onClick={() => navigate('/login')}
                        className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 bg-violet-600 text-white font-bold rounded-2xl text-lg transition-all hover:bg-violet-500 hover:-translate-y-1 shadow-[0_10px_40px_-5px_rgba(139,92,246,0.5)] overflow-hidden"
                    >
                        <span className="relative z-10">Start Tracking Free</span>
                        <ChevronRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
                        <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    </button>

                    <div className="flex items-center justify-center gap-2 text-sm text-slate-400 mt-2 sm:mt-0 sm:ml-4">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>No credit card required</span>
                    </div>
                </motion.div>

                {/* The Mockup Layer */}
                <div className="w-full relative z-10 px-4 md:px-8">
                    <DashboardMockup />
                </div>
            </main>

            {/* Feature Grid Section */}
            <section className="relative z-10 bg-[#05050A] pt-32 pb-40 px-6 border-t border-white/5">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-20">
                        <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white mb-6">Designed for <span className="text-violet-400">Success</span></h2>
                        <p className="text-lg text-slate-400 max-w-2xl mx-auto">Everything you need to stay disciplined and motivated, beautifully integrated into one single workspace.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {features.map((feature, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-100px" }}
                                transition={{ delay: idx * 0.1, duration: 0.5 }}
                                className="p-8 rounded-3xl bg-white/[0.02] border border-white/[0.05] hover:border-violet-500/30 hover:bg-white/[0.04] transition-all duration-300 group"
                            >
                                <div className="w-14 h-14 rounded-2xl bg-white/[0.05] flex items-center justify-center text-slate-300 group-hover:scale-110 group-hover:bg-violet-500/20 group-hover:text-violet-400 transition-all duration-300 mb-6">
                                    {feature.icon}
                                </div>
                                <h3 className="font-semibold text-xl text-white mb-3">{feature.title}</h3>
                                <p className="text-slate-400 leading-relaxed">{feature.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
