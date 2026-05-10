/*
 * AudioManager.js — Background music crossfade and fire-and-forget SFX.
 *
 * Uses two <audio> elements for music crossfade (mirrors the video pattern).
 * AudioContext.init() must be called inside a user-gesture handler to satisfy
 * browser autoplay policy.
 */

export class AudioManager {
    constructor() {
        this._music1 = new Audio();
        this._music2 = new Audio();
        this._music1.preload = 'auto';
        this._music2.preload = 'auto';

        this._activeMusic = null;  // currently playing <audio> element
        this._currentSrc  = null;

        this._masterVolume = 0.6;

        // Pause/resume on page visibility change
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) this._pauseMusic();
            else                  this._resumeMusic();
        });
    }

    // Must be called once inside a user gesture.
    init() {
        // Attempt a silent play to unlock audio on iOS/Safari
        [this._music1, this._music2].forEach(a => {
            a.volume = 0;
            a.play().catch(() => { /* expected before src set */ });
            a.pause();
            a.volume = this._masterVolume;
        });
    }

    // Transitions to a new audio config for the current scene.
    transitionMusic(audioConfig) {
        if (!audioConfig) return;

        // One-shot SFX on scene entry (independent of music)
        if (audioConfig.sfx) this.playSfx(audioConfig.sfx);

        const newSrc = audioConfig.music;
        // null → keep current track unchanged
        if (newSrc === null) return;
        // Same track already playing → no change
        if (newSrc === this._currentSrc && this._activeMusic && !this._activeMusic.paused) return;

        const fadeMs = audioConfig.fadeMs ?? 1000;
        this._currentSrc = newSrc;

        const next = this._idleMusic();
        next.src  = newSrc;
        next.loop = audioConfig.loop ?? true;
        next.volume = 0;
        next.load();

        const startPlayback = () => {
            next.play().catch(() => { /* autoplay policy */ });
            this._crossfade(next, fadeMs);
        };

        if (next.readyState >= 3) {
            startPlayback();
        } else {
            next.addEventListener('canplay', startPlayback, { once: true });
            next.addEventListener('error', () => {
                console.warn(`[AUDIO] Failed to load: ${newSrc}`);
            }, { once: true });
        }
    }

    // Fire-and-forget sound effect.
    playSfx(url) {
        if (!url) return;
        const sfx = new Audio(url);
        sfx.volume = this._masterVolume;
        sfx.play().catch(() => { /* ignore autoplay blocks for SFX */ });
    }

    setMasterVolume(v) {
        this._masterVolume = Math.min(1, Math.max(0, v));
        if (this._activeMusic) this._activeMusic.volume = this._masterVolume;
    }

    _idleMusic() {
        return this._activeMusic === this._music1 ? this._music2 : this._music1;
    }

    _crossfade(nextAudio, fadeMs) {
        const prev = this._activeMusic;
        const steps = 20;
        const interval = fadeMs / steps;
        const targetVol = this._masterVolume;

        let step = 0;
        const ticker = setInterval(() => {
            step++;
            const ratio = step / steps;
            nextAudio.volume = Math.min(targetVol, targetVol * ratio);
            if (prev) prev.volume = Math.max(0, targetVol * (1 - ratio));
            if (step >= steps) {
                clearInterval(ticker);
                if (prev) { prev.pause(); prev.src = ''; prev.volume = targetVol; }
                nextAudio.volume = targetVol;
            }
        }, interval);

        this._activeMusic = nextAudio;
    }

    _pauseMusic() {
        if (this._activeMusic && !this._activeMusic.paused) this._activeMusic.pause();
    }

    _resumeMusic() {
        if (this._activeMusic && this._activeMusic.src && this._activeMusic.paused) {
            this._activeMusic.play().catch(() => { /* ignore */ });
        }
    }
}
