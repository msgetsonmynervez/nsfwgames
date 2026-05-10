/*
 * PasswordManager.js — Password validation and unlock persistence.
 * Unlocked scene IDs are stored in localStorage so fans don't re-enter on revisit.
 */

const UNLOCK_KEY_PREFIX = 'adventure_unlocks_';

function _unlockKey(config) {
    return UNLOCK_KEY_PREFIX + (config.branding.gameTitle || 'game').replace(/\s+/g, '_');
}

export class PasswordManager {
    constructor(config) {
        this._config = config;
        this._unlockedScenes = new Set();
        this._load();
    }

    _load() {
        try {
            const raw = localStorage.getItem(_unlockKey(this._config));
            if (raw) {
                const arr = JSON.parse(raw);
                if (Array.isArray(arr)) this._unlockedScenes = new Set(arr);
            }
        } catch (_) { /* storage unavailable */ }
    }

    _save() {
        try {
            localStorage.setItem(
                _unlockKey(this._config),
                JSON.stringify([...this._unlockedScenes])
            );
        } catch (_) { /* ignore */ }
    }

    // Returns true if the scene is free or has been unlocked by a password.
    isUnlocked(scene) {
        if (!scene.passwordRequired) return true;
        return this._unlockedScenes.has(scene.id);
    }

    // Returns the password config entry whose unlocks list includes this scene.
    getPasswordEntryForScene(sceneId) {
        return this._config.passwords.find(p => p.unlocks.includes(sceneId)) || null;
    }

    // Attempts to validate a code. Returns { success, label, count } on match.
    validateAndUnlock(code) {
        const normalised = code.trim().toUpperCase();
        const entry = this._config.passwords.find(
            p => p.code.toUpperCase() === normalised
        );
        if (!entry) return { success: false };

        let newlyUnlocked = 0;
        for (const sceneId of entry.unlocks) {
            if (!this._unlockedScenes.has(sceneId)) {
                this._unlockedScenes.add(sceneId);
                newlyUnlocked++;
            }
        }
        this._save();
        return { success: true, label: entry.label, count: entry.unlocks.length };
    }

    // Checks whether a given password code is already fully unlocked (for UX hints).
    isCodeAlreadyUsed(code) {
        const normalised = code.trim().toUpperCase();
        const entry = this._config.passwords.find(p => p.code.toUpperCase() === normalised);
        if (!entry) return false;
        return entry.unlocks.every(id => this._unlockedScenes.has(id));
    }

    clearAll() {
        this._unlockedScenes.clear();
        try { localStorage.removeItem(_unlockKey(this._config)); } catch (_) { /* ignore */ }
    }
}
