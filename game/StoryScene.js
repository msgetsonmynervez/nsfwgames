/**
 * StoryScene — The main gameplay scene.
 *
 * This scene NEVER restarts between story nodes; it clears and redraws
 * content in-place. That means music crossfades work naturally without
 * any extra plumbing.
 *
 * You never need to edit this file — change story.js instead.
 */
class StoryScene extends Phaser.Scene {
  constructor() {
    super({ key: 'StoryScene' });
  }

  // ── Lifecycle ────────────────────────────────────────────────────

  create(data) {
    this._sceneObjects  = [];   // all game objects created for the current node
    this._music         = null; // active Phaser Sound object
    this._musicKey      = null; // asset key of active music
    this._typeTimer     = null; // typewriter Phaser TimerEvent
    this._busy          = false;// true while a fade transition is running

    this.cameras.main.fadeIn(600, 0, 0, 0);
    this._gotoNode(data.sceneId || STORY.startScene);
  }

  // ── Navigation ───────────────────────────────────────────────────

  _gotoNode(nodeId) {
    if (this._busy) return;
    this._busy = true;

    this.cameras.main.fadeOut(380, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this._clearNode();
      this._renderNode(nodeId);
      this.cameras.main.fadeIn(380, 0, 0, 0);
      this.cameras.main.once('camerafadeincomplete', () => {
        this._busy = false;
      });
    });
  }

  // ── Object tracking ──────────────────────────────────────────────

  _track(obj) {
    this._sceneObjects.push(obj);
    return obj;
  }

  _clearNode() {
    // Cancel typewriter first so its callback doesn't fire after clear
    if (this._typeTimer) {
      this._typeTimer.remove();
      this._typeTimer = null;
    }
    this._sceneObjects.forEach(o => { if (o && o.active) o.destroy(); });
    this._sceneObjects = [];
  }

  // ── Node rendering ───────────────────────────────────────────────

  _renderNode(nodeId) {
    const node = STORY.scenes[nodeId];
    if (!node) {
      console.error(`[StoryScene] Unknown scene id: "${nodeId}"`);
      return;
    }
    this._currentNode = node;

    if (node.type === 'video') {
      this._renderVideoNode(node);
    } else {
      this._renderStoryNode(node);
    }
  }

  _renderStoryNode(node) {
    this._renderBackground(node.background);
    this._handleMusic(node.music);
    if (node.sfx) this._playSfx(node.sfx);
    if (node.character) this._renderCharacter(node.character);
    this._renderDialog(node);
  }

  // ── Background ───────────────────────────────────────────────────

  _renderBackground(bgFile) {
    const W = this.scale.width;
    const H = this.scale.height;

    if (bgFile && this.textures.exists(assetKey(bgFile))) {
      const img = this._track(this.add.image(W / 2, H / 2, assetKey(bgFile)));
      img.setScale(Math.max(W / img.width, H / img.height));
    } else {
      this._track(this.add.rectangle(W / 2, H / 2, W, H, 0x050510));
    }
  }

  // ── Character portrait ───────────────────────────────────────────

  _renderCharacter(charFile) {
    const W   = this.scale.width;
    const H   = this.scale.height;
    const key = assetKey(charFile);
    if (!this.textures.exists(key)) return;

    const char  = this._track(this.add.image(W * 0.20, H * 0.50, key));
    const maxH  = H * 0.58;
    if (char.height > maxH) char.setScale(maxH / char.height);
  }

  // ── Music ────────────────────────────────────────────────────────

  _handleMusic(musicField) {
    // null  → keep current music unchanged
    // "stop"→ silence everything
    // <str> → crossfade to new track

    if (musicField === null || musicField === undefined) return;

    const newKey = (musicField === 'stop') ? null : assetKey(musicField);

    if (newKey === this._musicKey) return; // already playing this track

    // Fade out whatever is playing
    if (this._music && this._music.isPlaying) {
      const fading = this._music;
      this.tweens.add({
        targets:  fading,
        volume:   0,
        duration: 800,
        onComplete: () => fading.stop(),
      });
    }
    this._music    = null;
    this._musicKey = null;

    if (newKey && this.cache.audio.exists(newKey)) {
      const track = this.sound.add(newKey, { loop: true, volume: 0 });
      track.play();
      this.tweens.add({ targets: track, volume: 0.7, duration: 800 });
      this._music    = track;
      this._musicKey = newKey;
    }
  }

  _playSfx(sfxFile) {
    const key = assetKey(sfxFile);
    if (this.cache.audio.exists(key)) this.sound.play(key);
  }

  // ── Dialog ───────────────────────────────────────────────────────

  _renderDialog(node) {
    const W     = this.scale.width;
    const H     = this.scale.height;
    const theme = STORY.theme;

    // Layout
    const pad    = 18;
    const panelX = W * 0.04;
    const panelW = W * 0.92;
    const panelH = H * 0.40;
    const panelY = H - panelH - 10;

    // Panel background
    const g = this._track(this.add.graphics());
    g.fillStyle(theme.dialogBackground, theme.dialogAlpha);
    g.fillRoundedRect(panelX, panelY, panelW, panelH, 12);
    g.lineStyle(2, theme.dialogBorder, 0.85);
    g.strokeRoundedRect(panelX, panelY, panelW, panelH, 12);

    let curY = panelY + pad;

    // Speaker name + divider
    if (node.speaker) {
      this._track(this.add.text(panelX + pad, curY, node.speaker, {
        fontFamily: theme.font,
        fontSize:   '20px',
        color:      theme.speakerColor,
        fontStyle:  'bold',
      }));
      curY += 28;

      const divG = this._track(this.add.graphics());
      divG.lineStyle(1, theme.dialogBorder, 0.4);
      divG.lineBetween(panelX + pad, curY, panelX + panelW - pad, curY);
      curY += 10;
    }

    // Calculate how tall the choice area will be
    const isEnding  = node.type === 'ending' || !node.choices || node.choices.length === 0;
    const btnH      = 36;
    const btnGap    = 8;
    const choiceCount = isEnding ? 0 : node.choices.length;
    const choiceAreaH = choiceCount > 0 ? choiceCount * (btnH + btnGap) - btnGap + pad : 0;

    // Story text
    const textObj = this._track(this.add.text(panelX + pad, curY, '', {
      fontFamily: theme.font,
      fontSize:   '18px',
      color:      theme.textColor,
      wordWrap:   { width: panelW - pad * 2 },
      lineSpacing: 5,
    }));

    // Invisible zone over the whole panel — click to skip typewriter.
    // It destroys itself once text is fully revealed.
    const skipZone = this._track(
      this.add.zone(panelX, panelY, panelW, panelH)
        .setOrigin(0, 0)
        .setInteractive()
    );

    let revealed = false;

    const onTextDone = () => {
      if (revealed) return;
      revealed = true;
      skipZone.destroy();

      if (isEnding) {
        this._showRestartButton(panelX + panelW / 2, panelY + panelH + 18);
      } else {
        this._showChoices(
          node.choices,
          panelX, panelY, panelW, panelH,
          pad, btnH, btnGap
        );
      }
    };

    skipZone.on('pointerdown', () => {
      if (this._typeTimer) {
        this._typeTimer.remove();
        this._typeTimer = null;
      }
      textObj.setText(node.text || '');
      // Small delay so this click doesn't immediately activate a choice button
      this.time.delayedCall(80, onTextDone);
    });

    this._startTypewriter(node.text || '', textObj, onTextDone);
  }

  // ── Typewriter ───────────────────────────────────────────────────

  _startTypewriter(text, textObj, onComplete) {
    let i = 0;
    this._typeTimer = this.time.addEvent({
      delay:  22, // ms per character — lower = faster
      repeat: text.length - 1,
      callback: () => {
        i++;
        textObj.setText(text.substring(0, i));
        if (i >= text.length) {
          this._typeTimer = null;
          if (onComplete) onComplete();
        }
      },
    });
  }

  // ── Choices ──────────────────────────────────────────────────────

  _showChoices(choices, panelX, panelY, panelW, panelH, pad, btnH, btnGap) {
    const theme  = STORY.theme;
    const btnW   = panelW - pad * 2;
    const totalH = choices.length * (btnH + btnGap) - btnGap;
    let   startY = panelY + panelH - pad - totalH;

    choices.forEach((choice, idx) => {
      const bx = panelX + pad;
      const by = startY + idx * (btnH + btnGap);

      const bg = this._track(this.add.graphics());
      const draw = (hover) => {
        bg.clear();
        bg.fillStyle(hover ? theme.choiceHover : theme.choiceBackground, 0.92);
        bg.fillRoundedRect(bx, by, btnW, btnH, 6);
        bg.lineStyle(1, hover ? theme.choiceHover : theme.dialogBorder, hover ? 0.9 : 0.45);
        bg.strokeRoundedRect(bx, by, btnW, btnH, 6);
      };
      draw(false);

      this._track(this.add.text(bx + 12, by + btnH / 2, `▶  ${choice.text}`, {
        fontFamily: theme.font,
        fontSize:   '16px',
        color:      theme.choiceText,
      }).setOrigin(0, 0.5));

      this._track(
        this.add.zone(bx, by, btnW, btnH)
          .setOrigin(0, 0)
          .setInteractive({ useHandCursor: true })
          .on('pointerover',  () => draw(true))
          .on('pointerout',   () => draw(false))
          .on('pointerdown',  () => {
            if (!this._busy) this._gotoNode(choice.next);
          })
      );
    });
  }

  // ── Restart button (endings) ──────────────────────────────────────

  _showRestartButton(cx, y) {
    const theme = STORY.theme;
    const btn   = this._track(
      this.add.text(cx, y, '[ Play Again ]', {
        fontFamily: theme.font,
        fontSize:   '20px',
        color:      theme.speakerColor,
      }).setOrigin(0.5).setInteractive({ useHandCursor: true })
    );
    btn.on('pointerover',  () => btn.setStyle({ color: '#ffffff' }));
    btn.on('pointerout',   () => btn.setStyle({ color: theme.speakerColor }));
    btn.on('pointerdown',  () => {
      if (this._busy) return;
      this._busy = true;

      // Fade out music before returning to menu
      if (this._music) {
        const m = this._music;
        this.tweens.add({
          targets: m, volume: 0, duration: 500,
          onComplete: () => { m.stop(); },
        });
        this._music    = null;
        this._musicKey = null;
      }

      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('MenuScene');
      });
    });
  }

  // ── Video node ───────────────────────────────────────────────────

  _renderVideoNode(node) {
    const W     = this.scale.width;
    const H     = this.scale.height;
    const theme = STORY.theme;

    this._track(this.add.rectangle(W / 2, H / 2, W, H, 0x000000));
    this._handleMusic(node.music !== undefined ? node.music : null);

    if (node.text) {
      // Brief title card before the video plays
      const txt = this._track(
        this.add.text(W / 2, H / 2, node.text, {
          fontFamily: theme.font,
          fontSize:   '24px',
          color:      theme.textColor,
          align:      'center',
          wordWrap:   { width: W * 0.68 },
        }).setOrigin(0.5).setAlpha(0)
      );
      this.tweens.add({
        targets:  txt,
        alpha:    1,
        duration: 600,
        hold:     2000,
        yoyo:     true,
        onComplete: () => this._playVideo(node),
      });
    } else {
      this._playVideo(node);
    }
  }

  _playVideo(node) {
    const W   = this.scale.width;
    const H   = this.scale.height;
    const key = node.video ? assetKey(node.video) : null;

    if (!key || !this.cache.video.exists(key)) {
      // Video not available — skip straight to the next node
      this._gotoNode(node.next);
      return;
    }

    const video = this._track(this.add.video(W / 2, H / 2, key));
    const vw    = video.width  || W;
    const vh    = video.height || H;
    video.setScale(Math.max(W / vw, H / vh));
    video.play();

    // Skip button
    const skip = this._track(
      this.add.text(W - 24, 24, 'Skip ▶▶', {
        fontFamily: STORY.theme.font,
        fontSize:   '15px',
        color:      '#888888',
      }).setOrigin(1, 0).setInteractive({ useHandCursor: true })
    );
    skip.on('pointerover',  () => skip.setStyle({ color: '#cccccc' }));
    skip.on('pointerout',   () => skip.setStyle({ color: '#888888' }));
    skip.on('pointerdown',  () => { video.stop(); this._gotoNode(node.next); });

    video.on('complete', () => this._gotoNode(node.next));
  }
}
