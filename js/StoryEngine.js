/*
 * StoryEngine.js — Pure game-data functions, no DOM access.
 * All functions are side-effect-free except saveState / loadState.
 */

const SAVE_KEY_PREFIX = 'adventure_save_';

function _saveKey(config) {
    return SAVE_KEY_PREFIX + (config.branding.gameTitle || 'game').replace(/\s+/g, '_');
}

export function buildInitialState(config) {
    const characters = {};
    for (const char of (config.characters || [])) {
        characters[char.id] = 0;
    }
    return {
        currentSceneId: config.scenes[0]?.id || null,
        characters,
        visitedScenes: [],
    };
}

export function applyEffects(effects, state) {
    if (!effects) return state;
    const updated = { ...state, characters: { ...state.characters } };
    for (const [charId, delta] of Object.entries(effects)) {
        const current = updated.characters[charId] ?? 0;
        updated.characters[charId] = Math.min(100, Math.max(0, current + delta));
    }
    return updated;
}

export function markVisited(sceneId, state) {
    if (state.visitedScenes.includes(sceneId)) return state;
    return { ...state, visitedScenes: [...state.visitedScenes, sceneId] };
}

export function saveState(state, config) {
    try {
        const serialised = {
            ...state,
            visitedScenes: state.visitedScenes,
        };
        localStorage.setItem(_saveKey(config), JSON.stringify(serialised));
    } catch (_) {
        // localStorage unavailable (private browsing, storage full) — silently skip
    }
}

export function loadState(config) {
    try {
        const raw = localStorage.getItem(_saveKey(config));
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        // Validate required shape
        if (typeof parsed.currentSceneId !== 'string') return null;
        if (!Array.isArray(parsed.visitedScenes)) return null;
        return parsed;
    } catch (_) {
        return null;
    }
}

export function clearState(config) {
    try {
        localStorage.removeItem(_saveKey(config));
    } catch (_) { /* ignore */ }
}

export function getScene(sceneId, config) {
    return config.scenes.find(s => s.id === sceneId) || null;
}

export function getFirstScene(config) {
    return config.scenes[0] || null;
}
