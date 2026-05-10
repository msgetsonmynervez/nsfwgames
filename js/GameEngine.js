/*
 * GameEngine.js — Scene state machine orchestrator.
 * Coordinates StoryEngine, PasswordManager, MediaManager, AudioManager, UIManager.
 */

import { getScene, getFirstScene, applyEffects, markVisited, saveState, clearState, loadState, buildInitialState } from './StoryEngine.js';

export class GameEngine {
    constructor({ config, storyEngine, passwordManager, mediaManager, audioManager, uiManager }) {
        this._config          = config;
        this._passwordManager = passwordManager;
        this._media           = mediaManager;
        this._audio           = audioManager;
        this._ui              = uiManager;

        this._state           = null;
        this._pendingSceneId  = null;  // scene awaiting password unlock

        // Wire UI callbacks
        this._ui.onChoiceClick    = id => this.handleChoice(id);
        this._ui.onPasswordSubmit = code => this._handlePasswordSubmit(code);
        this._ui.onPasswordCancel = () => { this._pendingSceneId = null; };
        this._ui.onRestart        = () => this.restart();
        this._ui.onOtherGamesClick = url => window.open(url, '_blank', 'noopener');
    }

    start() {
        const saved = loadState(this._config);
        this._state = saved || buildInitialState(this._config);

        // Validate saved scene still exists in config
        const savedScene = this._state.currentSceneId
            ? getScene(this._state.currentSceneId, this._config)
            : null;
        const firstScene = getFirstScene(this._config);

        this.enterScene(savedScene ? this._state.currentSceneId : firstScene.id);
    }

    async enterScene(sceneId) {
        const scene = getScene(sceneId, this._config);
        if (!scene) {
            console.warn(`[GameEngine] Scene not found: ${sceneId}`);
            return;
        }

        // Password gate check
        if (!this._passwordManager.isUnlocked(scene)) {
            this._pendingSceneId = sceneId;
            const entry = this._passwordManager.getPasswordEntryForScene(sceneId);
            this._ui.showPasswordModal(entry?.label || null);
            return;
        }

        // Update state
        this._state = markVisited(sceneId, this._state);
        this._state = { ...this._state, currentSceneId: sceneId };
        saveState(this._state, this._config);

        // Trigger media transitions concurrently
        const mediaPromise = this._media.transitionBackground(scene);
        this._audio.transitionMusic(scene.audio);
        this._media.updateOverlay(scene.overlay || null);

        await mediaPromise;
        this._ui.renderScene(scene, this._state);
    }

    handleChoice(choiceId) {
        const scene = getScene(this._state.currentSceneId, this._config);
        if (!scene) return;
        const choice = scene.choices.find(c => c.id === choiceId);
        if (!choice) return;

        // Apply relationship effects
        if (choice.effects) {
            this._state = applyEffects(choice.effects, this._state);
        }

        // Optional per-choice SFX
        if (choice.sfx) this._audio.playSfx(choice.sfx);

        this.enterScene(choice.nextScene);
    }

    _handlePasswordSubmit(code) {
        if (!code || !code.trim()) {
            this._ui.showPasswordError('Please enter a password.');
            return;
        }

        const result = this._passwordManager.validateAndUnlock(code);
        if (!result.success) {
            this._ui.showPasswordError('Incorrect password. Try again.');
            return;
        }

        // Success — proceed to the pending scene
        this._ui.showPasswordSuccess(result.label);
        const target = this._pendingSceneId;
        this._pendingSceneId = null;
        setTimeout(() => this.enterScene(target), 1300);
    }

    restart() {
        clearState(this._config);
        this._passwordManager.clearAll();
        this._state = buildInitialState(this._config);
        const firstScene = getFirstScene(this._config);
        this.enterScene(firstScene.id);
    }
}
