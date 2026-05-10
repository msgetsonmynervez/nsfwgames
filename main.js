/*
 * main.js — Bootstrap: wires all modules together and handles the user gesture.
 *
 * Game content lives entirely in game-config.js.
 * Engine code lives in js/*.js.
 * Branding/colors live in theme.css.
 */

import { GameEngine }      from './js/GameEngine.js';
import { PasswordManager } from './js/PasswordManager.js';
import { MediaManager }    from './js/MediaManager.js';
import { AudioManager }    from './js/AudioManager.js';
import { UIManager }       from './js/UIManager.js';

function waitForConfig() {
    return new Promise(resolve => {
        if (window.GAME_CONFIG) { resolve(window.GAME_CONFIG); return; }
        // game-config.js loads synchronously but may arrive just after DOMContentLoaded
        const check = setInterval(() => {
            if (window.GAME_CONFIG) { clearInterval(check); resolve(window.GAME_CONFIG); }
        }, 50);
    });
}

async function init() {
    const config = await waitForConfig();

    applyBranding(config);

    const passwordManager = new PasswordManager(config);
    const mediaManager    = new MediaManager();
    const audioManager    = new AudioManager();
    const uiManager       = new UIManager();

    uiManager.buildUIFromConfig(config);

    // Preload first few scenes' media in the background (metadata only)
    mediaManager.preloadSceneMedia(config.scenes);

    // Asset manifest check — logs warnings to console, never blocks play
    if (config.assetManifest) {
        mediaManager.checkAssetManifest(config.assetManifest);
    }

    const engine = new GameEngine({
        config,
        passwordManager,
        mediaManager,
        audioManager,
        uiManager,
    });

    // Gate everything behind a user gesture (required for autoplay on all browsers)
    uiManager.showStartOverlay(() => {
        audioManager.init();
        engine.start();
    });
}

function applyBranding(config) {
    const b = config.branding;
    if (!b) return;

    // Page title
    if (b.gameTitle) document.title = b.gameTitle;

    // Google Analytics — swap placeholder ID if config provides one
    if (b.gaTrackingId && b.gaTrackingId !== 'G-PLACEHOLDER') {
        if (window.gtag) {
            gtag('config', b.gaTrackingId);
        }
        // Update the script src to use the real tracking ID
        const gaScript = document.querySelector('script[src*="G-PLACEHOLDER"]');
        if (gaScript) {
            gaScript.src = gaScript.src.replace('G-PLACEHOLDER', b.gaTrackingId);
        }
    }
}

// Start once DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
