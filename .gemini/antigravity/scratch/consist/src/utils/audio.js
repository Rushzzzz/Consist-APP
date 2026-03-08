// audio.js - A lightweight Web Audio API synthesizer for UI sound effects

let audioCtx = null;

const initAudio = () => {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
};

export const playPop = () => {
    try {
        initAudio();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        osc.type = 'sine';

        // Quick frequency sweep down
        osc.frequency.setValueAtTime(600, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.05);

        // Quick volume envelope
        gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
        console.warn('Audio play failed', e);
    }
};

export const playLevelUp = () => {
    try {
        initAudio();
        const playTone = (freq, startTime, duration, vol = 0.3) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.type = 'triangle';
            osc.frequency.value = freq;

            gain.gain.setValueAtTime(0, startTime);
            gain.gain.linearRampToValueAtTime(vol, startTime + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

            osc.connect(gain);
            gain.connect(audioCtx.destination);

            osc.start(startTime);
            osc.stop(startTime + duration);
        };

        const t = audioCtx.currentTime;
        // Triumphant arpeggio: C4, E4, G4, C5
        playTone(261.63, t, 0.2);       // C4
        playTone(329.63, t + 0.15, 0.2);  // E4
        playTone(392.00, t + 0.3, 0.2);  // G4
        playTone(523.25, t + 0.45, 0.6, 0.4); // C5 (held longer)
    } catch (e) {
        console.warn('Level up audio failed', e);
    }
};
