/**
 * BootScene — Reads STORY.scenes, queues every referenced asset for
 * loading, shows a progress bar, then starts MenuScene.
 *
 * You never need to edit this file.
 */
class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    this._buildLoadingUI();
    this._queueAssets();
  }

  _buildLoadingUI() {
    const W  = this.scale.width;
    const H  = this.scale.height;
    const cx = W / 2;
    const cy = H / 2;

    this.add.rectangle(cx, cy, W, H, 0x050510);

    this.add.text(cx, cy - 72, STORY.title, {
      fontFamily: STORY.theme.font,
      fontSize:   '34px',
      color:      STORY.theme.titleColor,
    }).setOrigin(0.5);

    this.add.text(cx, cy - 28, 'Loading…', {
      fontFamily: STORY.theme.font,
      fontSize:   '18px',
      color:      '#888888',
    }).setOrigin(0.5);

    // Progress bar track
    this.add.rectangle(cx, cy + 14, 420, 16, 0x1a1a2e).setOrigin(0.5);
    const bar = this.add.rectangle(cx - 210, cy + 14, 0, 14, 0x7a2030).setOrigin(0, 0.5);
    const pct = this.add.text(cx, cy + 44, '0 %', {
      fontFamily: STORY.theme.font,
      fontSize:   '14px',
      color:      '#555577',
    }).setOrigin(0.5);

    this.load.on('progress', (v) => {
      bar.width = 420 * v;
      pct.setText(Math.round(v * 100) + ' %');
    });
  }

  _queueAssets() {
    const images = new Set();
    const audio  = new Set();
    const videos = new Set();

    // Scan every scene for referenced assets
    for (const node of Object.values(STORY.scenes)) {
      if (node.background) images.add(node.background);
      if (node.character)  images.add(node.character);
      if (node.music && node.music !== 'stop') audio.add(node.music);
      if (node.sfx)        audio.add(node.sfx);
      if (node.video)      videos.add(node.video);
    }

    // Optional dedicated menu background
    if (STORY.menuBackground) images.add(STORY.menuBackground);

    images.forEach(f => {
      this.load.image(assetKey(f), `assets/images/${f}`);
    });

    audio.forEach(f => {
      this.load.audio(assetKey(f), `assets/audio/${f}`);
    });

    // noAudio=false, noVideo=false keeps the video preloadable
    videos.forEach(f => {
      this.load.video(assetKey(f), `assets/video/${f}`, 'loadeddata', false, false);
    });
  }

  create() {
    this.scene.start('MenuScene');
  }
}
