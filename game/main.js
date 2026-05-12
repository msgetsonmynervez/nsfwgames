/**
 * main.js — Phaser configuration and game start.
 * This file is loaded last so all scene classes are already defined.
 */

/** Convert an asset filename to a safe Phaser cache key. */
function assetKey(filename) {
  return filename.replace(/[^a-zA-Z0-9]/g, '_');
}

const game = new Phaser.Game({
  type:            Phaser.AUTO,
  width:           1280,
  height:          720,
  backgroundColor: '#000000',
  parent:          'game-container',
  scale: {
    mode:       Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  audio: {
    disableWebAudio: false,
  },
  scene: [BootScene, MenuScene, StoryScene],
});
