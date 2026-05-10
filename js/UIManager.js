/*
 * UIManager.js — All DOM mutation.
 * Receives data as parameters; never reads game state directly.
 */

export class UIManager {
    constructor() {
        this._storyContainer   = document.getElementById('story-container');
        this._storyText        = document.getElementById('story-text');
        this._choicesContainer = document.querySelector('.choices-container');
        this._loveTrackers     = document.getElementById('love-trackers');
        this._otherGamesWidget = document.getElementById('other-games-widget');
        this._startOverlay     = document.getElementById('click-to-start-overlay');
        this._passwordModal    = document.getElementById('password-modal');
        this._passwordInput    = document.getElementById('password-input');
        this._passwordError    = document.getElementById('password-error-text');
        this._passwordHint     = document.getElementById('password-hint-text');
        this._passwordSubmit   = document.getElementById('password-submit');
        this._passwordCancel   = document.getElementById('password-cancel');

        // Callbacks wired by GameEngine
        this.onChoiceClick     = null;
        this.onPasswordSubmit  = null;
        this.onPasswordCancel  = null;
        this.onRestart         = null;
        this.onOtherGamesClick = null;

        this._bindStaticEvents();
    }

    // ── Bootstrap ────────────────────────────────────────────────────────────

    buildUIFromConfig(config) {
        const b = config.branding;

        // Start overlay
        const titleEl    = this._startOverlay.querySelector('.game-title');
        const subtitleEl = this._startOverlay.querySelector('.game-subtitle');
        const imgEl      = this._startOverlay.querySelector('.preview-image');
        if (titleEl)    titleEl.textContent    = b.gameTitle    || '';
        if (subtitleEl) subtitleEl.textContent = b.gameSubtitle || '';
        if (imgEl && b.coverImage) { imgEl.src = b.coverImage; imgEl.alt = b.gameTitle || ''; }

        // Page title
        document.title = b.gameTitle || 'Interactive Story';

        // Rebuild relationship bars from config
        this._buildRelationshipBars(config.characters || []);

        // Other games button
        if (b.otherGamesUrl) {
            this._otherGamesWidget.style.display = '';
            this._otherGamesWidget.addEventListener('click', () => {
                if (this.onOtherGamesClick) this.onOtherGamesClick(b.otherGamesUrl);
            }, { once: false });
        } else {
            this._otherGamesWidget.style.display = 'none';
        }
    }

    _buildRelationshipBars(characters) {
        // Remove any existing .love-tracker elements
        this._loveTrackers.querySelectorAll('.love-tracker').forEach(el => el.remove());

        for (const char of characters) {
            const tracker = document.createElement('div');
            tracker.className = 'love-tracker';
            tracker.innerHTML = `
                <div class="name">${this._escape(char.label)}</div>
                <div class="love-bar-container">
                    <div class="love-bar ${this._escape(char.colorClass || 'bar-a')}"
                         id="bar-${this._escape(char.id)}"></div>
                </div>
                <div class="love-hearts" id="hearts-${this._escape(char.id)}">♥ 0</div>
            `;
            // Insert before the "Other Games" widget
            this._loveTrackers.insertBefore(tracker, this._otherGamesWidget);
        }
    }

    // ── Scene rendering ──────────────────────────────────────────────────────

    renderScene(scene, state) {
        this._storyText.innerHTML = this._parseMarkdown(scene.text || '');

        if (scene.ending) {
            this._renderEnding();
        } else {
            this._renderChoices(scene.choices || []);
        }

        this.updateRelationshipBars(state.characters, window.GAME_CONFIG?.characters || []);
        this._storyContainer.classList.add('visible');
        this._loveTrackers.classList.add('visible');
    }

    _renderChoices(choices) {
        this._choicesContainer.innerHTML = '';
        for (const choice of choices) {
            const btn = document.createElement('button');
            btn.className = 'choice';
            btn.textContent = choice.label;
            btn.dataset.choiceId = choice.id;
            btn.addEventListener('click', () => {
                if (this.onChoiceClick) this.onChoiceClick(choice.id);
            });
            this._choicesContainer.appendChild(btn);
        }
    }

    _renderEnding() {
        this._choicesContainer.innerHTML = '';
        const btn = document.createElement('button');
        btn.className = 'restart-btn';
        btn.textContent = 'Play Again';
        btn.addEventListener('click', () => {
            if (this.onRestart) this.onRestart();
        });
        this._choicesContainer.appendChild(btn);
    }

    updateRelationshipBars(characters, charConfig) {
        for (const char of charConfig) {
            const score = characters[char.id] ?? 0;
            const bar   = document.getElementById(`bar-${char.id}`);
            const hearts = document.getElementById(`hearts-${char.id}`);
            if (bar)    bar.style.width = `${score}%`;
            if (hearts) hearts.textContent = `♥ ${score}`;
        }
    }

    // ── Start overlay ────────────────────────────────────────────────────────

    showStartOverlay(onStart) {
        this._startOverlay.classList.add('clickable');
        this._startOverlay.addEventListener('click', () => {
            this.hideStartOverlay();
            if (onStart) onStart();
        }, { once: true });
    }

    hideStartOverlay() {
        this._startOverlay.classList.add('hidden');
    }

    // ── Password modal ───────────────────────────────────────────────────────

    showPasswordModal(hintText) {
        this._passwordInput.value   = '';
        this._passwordError.textContent = '';
        this._passwordInput.classList.remove('shake');
        this._passwordHint.innerHTML = hintText
            ? `Enter the password to unlock <strong>${this._escape(hintText)}</strong>.`
            : 'Enter the password to continue.';
        this._passwordModal.classList.add('active');
        setTimeout(() => this._passwordInput.focus(), 100);
    }

    hidePasswordModal() {
        this._passwordModal.classList.remove('active');
        this._passwordInput.blur();
    }

    showPasswordError(message) {
        this._passwordError.textContent = message;
        this._passwordInput.classList.remove('shake');
        void this._passwordInput.offsetWidth; // force reflow to restart animation
        this._passwordInput.classList.add('shake');
        setTimeout(() => this._passwordInput.classList.remove('shake'), 500);
    }

    showPasswordSuccess(label) {
        this._passwordError.textContent = '';
        this._passwordError.style.color = '#34d399';
        this._passwordError.textContent = `Unlocked: ${label}`;
        setTimeout(() => {
            this._passwordError.style.color = '';
            this.hidePasswordModal();
        }, 1200);
    }

    // ── Internal helpers ─────────────────────────────────────────────────────

    _bindStaticEvents() {
        this._passwordSubmit.addEventListener('click', () => {
            if (this.onPasswordSubmit) this.onPasswordSubmit(this._passwordInput.value);
        });
        this._passwordCancel.addEventListener('click', () => {
            this.hidePasswordModal();
            if (this.onPasswordCancel) this.onPasswordCancel();
        });
        this._passwordInput.addEventListener('keydown', e => {
            if (e.key === 'Enter') {
                if (this.onPasswordSubmit) this.onPasswordSubmit(this._passwordInput.value);
            }
        });
    }

    _escape(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    // Minimal markdown: **bold**, *italic*, \n → <br>
    _parseMarkdown(text) {
        return this._escape(text)
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.+?)\*/g, '<em>$1</em>')
            .replace(/\n/g, '<br>');
    }
}
