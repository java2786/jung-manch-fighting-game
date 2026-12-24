import Phaser from 'phaser';
import { BootScene } from './game/scenes/BootScene';
import { AssetPreviewScene } from './game/scenes/AssetPreviewScene';
import './styles/main.css';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-root',
  width: 1280,
  height: 720,
  backgroundColor: '#111827',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1280,
    height: 720
  },
  scene: [BootScene, AssetPreviewScene]
});

window.addEventListener('beforeunload', () => game.destroy(true));
