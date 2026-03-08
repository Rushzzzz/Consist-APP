import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { HabitProvider } from './contexts/HabitContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { AchievementProvider } from './contexts/AchievementContext';
import { GlobalUIProvider } from './contexts/GlobalUIContext';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const AchievementsPage = lazy(() => import('./pages/AchievementsPage'));
const SocialPage = lazy(() => import('./pages/SocialPage'));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));
const LandingPage = lazy(() => import('./pages/LandingPage'));
import Layout from './components/Layout';
import PageTransition from './components/PageTransition';
import LevelUpModal from './components/LevelUpModal';

function ProtectedRoute({ children, requireOnboarding = true }) {
    const { user, loading, hasCompletedOnboarding } = useAuth();
    if (loading) return (
        <div className="min-h-screen bg-animated flex items-center justify-center">
            <div className="text-center">
                <div className="w-16 h-16 rounded-full border-4 border-violet-500/30 border-t-violet-500 animate-spin mx-auto mb-4" />
                <p className="text-slate-400 text-sm animate-pulse">Loading Consist...</p>
            </div>
        </div>
    );
    if (!user) return <Navigate to="/welcome" replace />;
    if (requireOnboarding && !hasCompletedOnboarding) return <Navigate to="/onboarding" replace />;
    if (!requireOnboarding && hasCompletedOnboarding) return <Navigate to="/" replace />;
    return children;
}

const PageLoader = () => (
    <div className="min-h-screen bg-animated flex items-center justify-center">
        <div className="w-16 h-16 rounded-full border-4 border-violet-500/30 border-t-violet-500 animate-spin" />
    </div>
);

function AppRoutes() {
    const { user, levelUpData, setLevelUpData } = useAuth();
    const location = useLocation();

    return (
        <AnimatePresence mode="wait">
            <Suspense fallback={<PageLoader />}>
                <Routes location={location} key={location.pathname}>
                    <Route path="/welcome" element={
                        user ? <Navigate to="/" replace /> :
                            <PageTransition><LandingPage /></PageTransition>
                    } />
                    <Route path="/login" element={
                        user ? <Navigate to="/" replace /> :
                            <PageTransition><LoginPage /></PageTransition>
                    } />
                    <Route path="/" element={
                        <ProtectedRoute>
                            <HabitProvider>
                                <AchievementProvider>
                                    <Layout>
                                        <PageTransition><DashboardPage /></PageTransition>
                                    </Layout>
                                </AchievementProvider>
                            </HabitProvider>
                        </ProtectedRoute>
                    } />
                    <Route path="/onboarding" element={
                        <ProtectedRoute requireOnboarding={false}>
                            <HabitProvider>
                                <PageTransition><OnboardingPage /></PageTransition>
                            </HabitProvider>
                        </ProtectedRoute>
                    } />
                    <Route path="/analytics" element={
                        <ProtectedRoute>
                            <HabitProvider>
                                <AchievementProvider>
                                    <Layout>
                                        <PageTransition><AnalyticsPage /></PageTransition>
                                    </Layout>
                                </AchievementProvider>
                            </HabitProvider>
                        </ProtectedRoute>
                    } />
                    <Route path="/settings" element={
                        <ProtectedRoute>
                            <HabitProvider>
                                <AchievementProvider>
                                    <Layout>
                                        <PageTransition><SettingsPage /></PageTransition>
                                    </Layout>
                                </AchievementProvider>
                            </HabitProvider>
                        </ProtectedRoute>
                    } />
                    <Route path="/achievements" element={
                        <ProtectedRoute>
                            <HabitProvider>
                                <AchievementProvider>
                                    <Layout>
                                        <PageTransition><AchievementsPage /></PageTransition>
                                    </Layout>
                                </AchievementProvider>
                            </HabitProvider>
                        </ProtectedRoute>
                    } />
                    <Route path="/social" element={
                        <ProtectedRoute>
                            <HabitProvider>
                                <AchievementProvider>
                                    <Layout>
                                        <PageTransition><SocialPage /></PageTransition>
                                    </Layout>
                                </AchievementProvider>
                            </HabitProvider>
                        </ProtectedRoute>
                    } />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Suspense>

            {user && levelUpData && (
                <LevelUpModal
                    level={levelUpData}
                    onClose={() => setLevelUpData(null)}
                />
            )}
        </AnimatePresence>
    );
}

export default function App() {
    return (
        <GlobalUIProvider>
            <ThemeProvider>
                <AuthProvider>
                    <BrowserRouter>
                        <AppRoutes />
                        <Toaster
                            position="top-right"
                            toastOptions={{
                                style: {
                                    background: 'rgba(22, 22, 42, 0.9)',
                                    color: '#e2e8f0',
                                    border: '1px solid rgba(255,255,255,0.08)',
                                    backdropFilter: 'blur(12px)',
                                    borderRadius: '12px',
                                    fontSize: '14px',
                                },
                                success: {
                                    iconTheme: { primary: '#8b5cf6', secondary: '#fff' },
                                    duration: 2500,
                                },
                                error: {
                                    iconTheme: { primary: '#ef4444', secondary: '#fff' },
                                    duration: 3000,
                                },
                            }}
                        />
                    </BrowserRouter>
                </AuthProvider>
            </ThemeProvider>
        </GlobalUIProvider>
    );
}
