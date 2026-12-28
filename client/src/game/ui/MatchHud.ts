import Phaser from 'phaser';
import { formatMatchTime, healthColorAtRatio, specialReadiness } from './matchHudValues';
export { formatMatchTime, healthColorAtRatio, specialReadiness } from './matchHudValues';

export type PortraitRegion = { left: number; top: number; width: number; height: number };

export type MatchHudState = {
  player1Health: number;
  player2Health: number;
  maxHealth: number;
  player1SpecialCooldown: number;
  player2SpecialCooldown: number;
  specialCooldownSeconds: number;
  timeRemainingSeconds: number;
  player2Role: string;
  status: string;
};

export class MatchHud {
  private readonly width: number;
  private readonly frames: Phaser.GameObjects.Graphics;
  private readonly healthGraphics: Phaser.GameObjects.Graphics;
  private readonly specialGraphics: Phaser.GameObjects.Graphics;
  private readonly timerText: Phaser.GameObjects.Text;
  private readonly stateText: Phaser.GameObjects.Text;
  private readonly player1Name: Phaser.GameObjects.Text;
  private readonly player2Name: Phaser.GameObjects.Text;
  private readonly player2Role: Phaser.GameObjects.Text;
  private readonly player1HealthText: Phaser.GameObjects.Text;
  private readonly player2HealthText: Phaser.GameObjects.Text;
  private readonly player1SpecialText: Phaser.GameObjects.Text;
  private readonly player2SpecialText: Phaser.GameObjects.Text;
  private readonly player1Portrait: Phaser.GameObjects.Image;
  private readonly player2Portrait: Phaser.GameObjects.Image;
  private player1DisplayedHealth: number;
  private player2DisplayedHealth: number;

  public constructor(
    private readonly scene: Phaser.Scene,
    width: number,
    maxHealth: number,
    player1PortraitTexture: string,
    player1PortraitRegion?: PortraitRegion,
    player2PortraitTexture?: string,
    player2PortraitRegion?: PortraitRegion
  ) {
    this.width = width;
    this.player1DisplayedHealth = maxHealth;
    this.player2DisplayedHealth = maxHealth;
    const sideWidth = (width - 32 - 144) / 2;
    const left = 16;
    const right = width - 16 - sideWidth;
    const portraitBox = 82;
    const portraitY = 22;
    const contentInset = 112;
    const barWidth = sideWidth - contentInset - 10;
    const player1BarX = left + contentInset;
    const player2BarX = right + 10;
    const barY = 70;
    const barHeight = 24;
    const meterY = 638;
    const meterHeight = 14;
    const meterWidth = Math.min(350, barWidth - 60);

    this.frames = scene.add.graphics().setDepth(5);
    const player1MeterX = player1BarX;
    const player2MeterX = player2BarX + barWidth - meterWidth;
    this.drawFrames(left, right, sideWidth, portraitY, portraitBox, player1BarX, player2BarX, barWidth, barY, barHeight, player1MeterX, player2MeterX, meterY, meterWidth, meterHeight);
    this.healthGraphics = scene.add.graphics().setDepth(6);
    this.specialGraphics = scene.add.graphics().setDepth(6);

    this.player1Portrait = this.makePortrait(player1PortraitTexture, player1PortraitRegion, left + 10 + portraitBox / 2, portraitY + portraitBox / 2, false);
    this.player2Portrait = this.makePortrait(player2PortraitTexture ?? player1PortraitTexture, player2PortraitRegion, right + sideWidth - 10 - portraitBox / 2, portraitY + portraitBox / 2, true);
    const contentLeft = player1BarX;
    const contentRight = player2BarX + barWidth;
    const player2MeterLabelX = player2MeterX + meterWidth;
    this.addLabel(left + contentInset, 28, 'P1', '#fbbf24', 'left');
    this.player1Name = this.addLabel(left + contentInset + 30, 28, 'SPOONTAIL', '#fff7ed', 'left', 'bold', 18);
    this.addLabel(contentRight, 28, 'P2', '#fbbf24', 'right');
    this.player2Name = this.addLabel(contentRight - 30, 28, 'KETTLERONIN', '#fff7ed', 'right', 'bold', 18);
    this.player2Role = this.addLabel(player2BarX, 52, 'COMPUTER', '#b7c8d8', 'left', 'bold', 11);
    this.player1HealthText = this.addLabel(contentLeft, 52, '', '#dbeafe', 'left', 'bold', 13);
    this.player2HealthText = this.addLabel(contentRight, 52, '', '#dbeafe', 'right', 'bold', 13);
    this.addLabel(contentLeft, 612, 'SPECIAL COOLDOWN', '#7dd3fc', 'left', 'bold', 11);
    this.addLabel(player2MeterX, 612, 'SPECIAL COOLDOWN', '#7dd3fc', 'left', 'bold', 11);
    this.player1SpecialText = this.addLabel(contentLeft + meterWidth + 10, 612, '', '#dbeafe', 'left', 'bold', 11);
    this.player2SpecialText = this.addLabel(player2MeterLabelX, 612, '', '#dbeafe', 'right', 'bold', 11);

    const centerX = width / 2;
    this.timerText = scene.add.text(centerX, 47, '', { color: '#fff1b8', fontSize: '34px', fontStyle: 'bold', fontFamily: 'Georgia, serif', stroke: '#241b08', strokeThickness: 4 }).setOrigin(0.5).setDepth(7);
    scene.add.text(centerX, 80, 'MATCH TIME', { color: '#fbbf24', fontSize: '10px', fontStyle: 'bold', letterSpacing: 2 }).setOrigin(0.5).setDepth(7);
    this.stateText = scene.add.text(centerX, 107, '', { color: '#cbd5e1', fontSize: '10px', fontStyle: 'bold', align: 'center', wordWrap: { width: 128 } }).setOrigin(0.5).setDepth(7);
  }

  public update(state: MatchHudState, deltaSeconds: number): void {
    const maxHealth = Math.max(1, state.maxHealth);
    const easing = Phaser.Math.Clamp(Math.max(0, deltaSeconds) * 12, 0, 1);
    this.player1DisplayedHealth = Phaser.Math.Linear(this.player1DisplayedHealth, state.player1Health, easing);
    this.player2DisplayedHealth = Phaser.Math.Linear(this.player2DisplayedHealth, state.player2Health, easing);
    this.player1HealthText.setText(`${Math.round(state.player1Health)} / ${maxHealth}`);
    this.player2HealthText.setText(`${Math.round(state.player2Health)} / ${maxHealth}`);
    this.player2Role.setText(state.player2Role);
    const formattedTime = formatMatchTime(state.timeRemainingSeconds);
    this.timerText.setText(formattedTime);
    this.timerText.setColor(state.timeRemainingSeconds <= 10 ? '#fb7185' : '#fff1b8');
    this.stateText.setText(state.status);
    this.drawHealthBars(this.player1DisplayedHealth / maxHealth, this.player2DisplayedHealth / maxHealth);
    this.drawSpecialMeters(state.player1SpecialCooldown, state.player2SpecialCooldown, state.specialCooldownSeconds);
    this.scene.game.canvas.dataset.hudP1Health = `${Math.round(state.player1Health)}/${maxHealth}`;
    this.scene.game.canvas.dataset.hudP2Health = `${Math.round(state.player2Health)}/${maxHealth}`;
    this.scene.game.canvas.dataset.hudTime = formattedTime;
    this.scene.game.canvas.dataset.hudP1SpecialReady = String(state.player1SpecialCooldown <= 0);
    this.scene.game.canvas.dataset.hudP2SpecialReady = String(state.player2SpecialCooldown <= 0);
  }

  public destroy(): void {
    this.frames.destroy();
    this.healthGraphics.destroy();
    this.specialGraphics.destroy();
    this.timerText.destroy();
    this.stateText.destroy();
    this.player1Name.destroy();
    this.player2Name.destroy();
    this.player2Role.destroy();
    this.player1HealthText.destroy();
    this.player2HealthText.destroy();
    this.player1SpecialText.destroy();
    this.player2SpecialText.destroy();
    this.player1Portrait.destroy();
    this.player2Portrait.destroy();
  }

  private drawFrames(left: number, right: number, sideWidth: number, portraitY: number, portraitBox: number, p1BarX: number, p2BarX: number, barWidth: number, barY: number, barHeight: number, p1MeterX: number, p2MeterX: number, meterY: number, meterWidth: number, meterHeight: number): void {
    const graphics = this.frames;
    graphics.fillStyle(0x071321, 0.88).fillRoundedRect(left, 12, sideWidth, 116, 14);
    graphics.fillStyle(0x071321, 0.88).fillRoundedRect(right, 12, sideWidth, 116, 14);
    graphics.lineStyle(2, 0x8090a0, 0.86).strokeRoundedRect(left, 12, sideWidth, 116, 14).strokeRoundedRect(right, 12, sideWidth, 116, 14);
    graphics.lineStyle(1, 0xfbbf24, 0.7).lineBetween(left + 105, 20, left + sideWidth - 10, 20).lineBetween(right + 10, 20, right + sideWidth - 105, 20);

    const portraitLeft = left + 10;
    const portraitRight = right + sideWidth - 10 - portraitBox;
    for (const x of [portraitLeft, portraitRight]) {
      graphics.fillStyle(0x0b1624, 1).fillRoundedRect(x, portraitY, portraitBox, portraitBox, 10);
      graphics.lineStyle(2, 0xfbbf24, 0.95).strokeRoundedRect(x, portraitY, portraitBox, portraitBox, 10);
      graphics.lineStyle(1, 0xffffff, 0.2).strokeRoundedRect(x + 4, portraitY + 4, portraitBox - 8, portraitBox - 8, 7);
    }

    for (const x of [p1BarX, p2BarX]) {
      graphics.fillStyle(0x020812, 1).fillRoundedRect(x - 3, barY - 3, barWidth + 6, barHeight + 6, 6);
      graphics.lineStyle(1, 0x94a3b8, 0.9).strokeRoundedRect(x - 3, barY - 3, barWidth + 6, barHeight + 6, 6);
      graphics.fillStyle(0x172536, 0.94).fillRoundedRect(x, barY, barWidth, barHeight, 4);
    }
    for (const x of [p1MeterX, p2MeterX]) graphics.fillStyle(0x132235, 0.95).fillRoundedRect(x, meterY, meterWidth, meterHeight, 4);
    graphics.fillStyle(0x09111b, 0.98).fillRoundedRect(this.width / 2 - 62, 8, 124, 124, 18);
    graphics.lineStyle(2, 0xfbbf24, 0.95).strokeRoundedRect(this.width / 2 - 62, 8, 124, 124, 18);
    graphics.lineStyle(1, 0xffe6a0, 0.28).strokeRoundedRect(this.width / 2 - 56, 14, 112, 112, 14);
  }

  private makePortrait(texture: string, region: PortraitRegion | undefined, centerX: number, centerY: number, flipX: boolean): Phaser.GameObjects.Image {
    const image = this.scene.add.image(centerX, centerY, texture).setOrigin(0.5).setDepth(7).setFlipX(flipX);
    if (region && region.width > 0 && region.height > 0) {
      image.setCrop(region.left, region.top, region.width, region.height);
      image.setScale(Math.min(74 / region.width, 74 / region.height));
    } else {
      image.setDisplaySize(74, 62);
    }
    return image;
  }

  private drawHealthBars(player1Ratio: number, player2Ratio: number): void {
    const graphics = this.healthGraphics;
    graphics.clear();
    const sideWidth = (this.width - 32 - 144) / 2;
    const player1X = 16 + 112;
    const player2X = this.width - 16 - sideWidth + 10;
    const barWidth = sideWidth - 122;
    const barY = 70;
    const barHeight = 24;
    const healthColor = healthColorAtRatio(Math.max(player1Ratio, 0));
    const opponentHealthColor = healthColorAtRatio(Math.max(player2Ratio, 0));
    const player1Width = barWidth * Phaser.Math.Clamp(player1Ratio, 0, 1);
    const player2Width = barWidth * Phaser.Math.Clamp(player2Ratio, 0, 1);
    graphics.fillStyle(healthColor, 1).fillRoundedRect(player1X, barY, player1Width, barHeight, 4);
    graphics.fillStyle(opponentHealthColor, 1).fillRoundedRect(player2X + barWidth - player2Width, barY, player2Width, barHeight, 4);
    graphics.fillStyle(0xffffff, 0.22).fillRect(player1X + 4, barY + 3, Math.max(0, player1Width - 8), 3);
    graphics.fillStyle(0xffffff, 0.22).fillRect(player2X + barWidth - player2Width + 4, barY + 3, Math.max(0, player2Width - 8), 3);
    if (player1Ratio <= 0.25) graphics.lineStyle(2, 0xf97316, 0.94).strokeRoundedRect(player1X - 3, barY - 3, barWidth + 6, barHeight + 6, 6);
    if (player2Ratio <= 0.25) graphics.lineStyle(2, 0xf97316, 0.94).strokeRoundedRect(player2X - 3, barY - 3, barWidth + 6, barHeight + 6, 6);
  }

  private drawSpecialMeters(player1Cooldown: number, player2Cooldown: number, cooldownDuration: number): void {
    const graphics = this.specialGraphics;
    graphics.clear();
    const sideWidth = (this.width - 32 - 144) / 2;
    const player1X = 16 + 112;
    const player2X = this.width - 16 - sideWidth + 10;
    const meterWidth = Math.min(350, sideWidth - 182);
    const meterY = 638;
    const meterHeight = 14;
    const player1Ready = specialReadiness(player1Cooldown, cooldownDuration);
    const player2Ready = specialReadiness(player2Cooldown, cooldownDuration);
    graphics.fillStyle(0x38bdf8, 0.94).fillRoundedRect(player1X, meterY, meterWidth * player1Ready, meterHeight, 4);
    const player2MeterX = player2X + (sideWidth - 122) - meterWidth;
    graphics.fillStyle(0x38bdf8, 0.94).fillRoundedRect(player2MeterX + meterWidth * (1 - player2Ready), meterY, meterWidth * player2Ready, meterHeight, 4);
    graphics.fillStyle(0xe0f2fe, 0.35).fillRect(player1X + 3, meterY + 2, Math.max(0, meterWidth * player1Ready - 6), 2);
    graphics.fillStyle(0xe0f2fe, 0.35).fillRect(player2MeterX + meterWidth * (1 - player2Ready) + 3, meterY + 2, Math.max(0, meterWidth * player2Ready - 6), 2);
    this.player1SpecialText.setText(player1Cooldown <= 0 ? 'READY' : `${player1Cooldown.toFixed(1)}s`);
    this.player2SpecialText.setText(player2Cooldown <= 0 ? 'READY' : `${player2Cooldown.toFixed(1)}s`);
  }

  private addLabel(x: number, y: number, text: string, color: string, align: 'left' | 'center' | 'right', fontStyle = 'normal', fontSize = 14): Phaser.GameObjects.Text {
    return this.scene.add.text(x, y, text, { color, fontSize: `${fontSize}px`, fontStyle, align }).setOrigin(align === 'left' ? 0 : align === 'right' ? 1 : 0.5).setDepth(7);
  }
}

