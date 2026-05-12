/**
 * MenuScene — Title / start screen.
 * Reads STORY.title, STORY.subtitle, and STORY.menuBackground.
 *
 * You never need to edit this file — change the story data instead.
 */
class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    const W     = this.scale.width;
    const H     = this.scale.height;
    const cx    = W / 2;
    const theme = STORY.theme;

    this.cameras.main.fadeIn(700, 0, 0, 0);

    // ── Background ────────────────────────────────────────────────
    const mbKey = STORY.menuBackground ? assetKey(STORY.menuBackground) : null;
    if (mbKey && this.textures.exists(mbKey)) {
      const bg = this.add.image(cx, H / 2, mbKey);
      bg.setScale(Math.max(W / bg.width, H / bg.height));
    } else {
      this.add.rectangle(cx, H / 2, W, H, 0x050510);
      this._atmosphere(W, H);
    }

    // Dark gradient overlay so text always reads cleanly
    const overlay = this.add.graphics();
    overlay.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0.6, 0.6, 0, 0);
    overlay.fillRect(0, H * 0.2, W, H * 0.8);

    // ── Title ─────────────────────────────────────────────────────
    this.add.text(cx, H * 0.30, STORY.title, {
      fontFamily: theme.font,
      fontSize:   '56px',
      color:      theme.titleColor,
      stroke:     '#000000',
      strokeThickness: 4,
      shadow: { blur: 24, color: theme.titleColor, fill: true },
    }).setOrigin(0.5);

    if (STORY.subtitle) {
      this.add.text(cx, H * 0.44, STORY.subtitle, {
        fontFamily: theme.font,
        fontSize:   '22px',
        color:      '#bbbbbb',
        fontStyle:  'italic',
      }).setOrigin(0.5);
    }

    // ── Start button ──────────────────────────────────────────────
    const btnW = 280;
    const btnH = 56;
    const bx   = cx - btnW / 2;
    const by   = H * 0.64 - btnH / 2;

    const btnGfx = this.add.graphics();
    const draw   = (hover) => {
      btnGfx.clear();
      btnGfx.fillStyle(hover ? theme.choiceHover : theme.choiceBackground, 0.95);
      btnGfx.fillRoundedRect(bx, by, btnW, btnH, 8);
      btnGfx.lineStyle(2, hover ? theme.choiceHover : theme.dialogBorder, 1);
      btnGfx.strokeRoundedRect(bx, by, btnW, btnH, 8);
    };
    draw(false);

    this.add.text(cx, H * 0.64, '▶  Begin Adventure', {
      fontFamily: theme.font,
      fontSize:   '22px',
      color:      '#ffffff',
    }).setOrigin(0.5);

    this.add.zone(bx, by, btnW, btnH)
      .setOrigin(0, 0)
      .setInteractive({ useHandCursor: true })
      .on('pointerover',  () => draw(true))
      .on('pointerout',   () => draw(false))
      .on('pointerdown',  () => {
        this.cameras.main.fadeOut(500, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.start('StoryScene', { sceneId: STORY.startScene });
        });
      });

    // ── Hint ──────────────────────────────────────────────────────
    this.add.text(cx, H * 0.92, 'Click the dialog to skip text  •  Choose wisely', {
      fontFamily: theme.font,
      fontSize:   '14px',
      color:      '#444444',
    }).setOrigin(0.5);
  }

  // Subtle animated circles for the default dark background
  _atmosphere(W, H) {
    const count  = 7;
    const colors = [0x7a2030, 0x3a1060, 0x102050];
    for (let i = 0; i < count; i++) {
      const x = Phaser.Math.Between(W * 0.05, W * 0.95);
      const y = Phaser.Math.Between(H * 0.05, H * 0.85);
      const r = Phaser.Math.Between(60, 200);
      const c = colors[i % colors.length];
      const circle = this.add.circle(x, y, r, c, 0.06);
      this.tweens.add({
        targets:  circle,
        alpha:    0.02,
        yoyo:     true,
        repeat:   -1,
        duration: Phaser.Math.Between(2500, 5000),
        ease:     'Sine.easeInOut',
        delay:    Phaser.Math.Between(0, 2000),
      });
    }
  }
}
