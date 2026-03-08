import confetti from 'canvas-confetti';

export function fireConfetti() {
    const count = 200;
    const defaults = { origin: { y: 0.7 } };

    function fire(particleRatio, opts) {
        confetti({
            ...defaults,
            ...opts,
            particleCount: Math.floor(count * particleRatio),
            colors: ['#8b5cf6', '#0ea5e9', '#06b6d4', '#a78bfa', '#38bdf8'],
        });
    }

    fire(0.25, { spread: 26, startVelocity: 55 });
    fire(0.2, { spread: 60 });
    fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
    fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
    fire(0.1, { spread: 120, startVelocity: 45 });
}

export function fireStreakConfetti() {
    confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#ef4444', '#f97316'],
    });
}

export function xpToLevel(xp) {
    return Math.floor(xp / 100) + 1;
}

export function levelProgress(xp) {
    return xp % 100;
}

export function formatDate(dateStr) {
    // 'yyyy-MM-dd' → 'Mon 3'
    const d = new Date(dateStr + 'T00:00:00');
    return {
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        date: d.getDate(),
    };
}

export function getMoodEmoji(mood) {
    const map = { great: '😄', happy: '😊', okay: '😐', tired: '😴', stressed: '😤' };
    return map[mood] || '';
}

export function getReasonLabel(reason) {
    const map = { busy: '📅 Busy', tired: '😴 Tired', lazy: '😑 Lazy', forgot: '🤦 Forgot', sick: '🤒 Sick', other: '🤷 Other' };
    return map[reason] || '';
}
