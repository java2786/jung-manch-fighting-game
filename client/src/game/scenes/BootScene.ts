import Phaser from 'phaser';
import { FOUNDATION_STAGE } from '@jung-manch/shared';

export class BootScene extends Phaser.Scene {
  public constructor() {
    super('BootScene');
  }

  public create(): void {
    const { width, height } = this.scale;
    this.game.canvas.dataset.stageTitle = `Project Foundation – ${FOUNDATION_STAGE}`;
    this.add
      .text(width / 2, height / 2 - 38, 'JUNG MANCH', {
        color: '#f9fafb',
        fontFamily: 'Arial, sans-serif',
        fontSize: '64px',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 + 38, `Project Foundation – ${FOUNDATION_STAGE}`, {
        color: '#93c5fd',
        fontFamily: 'Arial, sans-serif',
        fontSize: '28px'
      })
      .setOrigin(0.5);

    this.time.delayedCall(900, () => this.scene.start('AssetPreviewScene'));
  }
}
