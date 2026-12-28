import type Phaser from 'phaser';
import type { FighterState } from './FighterModel';

export type PortraitRegion = { left: number; top: number; width: number; height: number };
type AnimationFrame = { frame: number; file: string; sourceRegion?: PortraitRegion };
type AnimationDefinition = { id: string; frameRate: number; loop: boolean; frames: AnimationFrame[] };
type CharacterMetadata = { character: string; animations: AnimationDefinition[] };

const ANIMATION_BY_STATE: Partial<Record<FighterState, string>> = {
  idle: 'idle', walking: 'walk', jumping: 'jump', crouching: 'crouch', blocking: 'block',
  'attack-startup': 'light-punch', 'attack-active': 'light-punch', 'attack-recovery': 'light-punch', 'hit-reaction': 'hit'
};

export function loadCharacterMetadata(scene: Phaser.Scene, characterId: string): CharacterMetadata | null {
  const value = scene.cache.json.get(`animations-${characterId}`) as CharacterMetadata | undefined;
  return value && value.character === characterId && Array.isArray(value.animations) ? value : null;
}

export function loadPortraitRegion(metadata: CharacterMetadata | null): PortraitRegion | undefined {
  return metadata?.animations.find((animation) => animation.id === 'idle')?.frames[0]?.sourceRegion;
}

export function registerCharacterAnimations(scene: Phaser.Scene, characterId: string, metadata: CharacterMetadata | null): void {
  if (!metadata) return;
  const sourceIds = ['idle', 'walk', 'jump', 'crouch', 'block', 'light-punch', 'heavy-punch', 'light-kick', 'heavy-kick', 'special', 'hit', 'victory', 'defeat'];
  for (const sourceId of sourceIds) {
    const definition = metadata.animations.find((animation) => animation.id === sourceId);
    if (!definition || definition.frames.length === 0) continue;
    const key = `${characterId}-${sourceId}`;
    if (scene.anims.exists(key)) continue;
    scene.anims.create({
      key,
      frames: definition.frames.map(({ file }) => ({ key: `${characterId}-frame-${file}` })),
      frameRate: definition.frameRate,
      repeat: definition.loop ? -1 : 0
    });
  }
}

export function animationKey(characterId: string, state: FighterState, attackId?: string, poseOverride?: string): string {
  const sourceAnimation = poseOverride ?? attackId ?? ANIMATION_BY_STATE[state] ?? 'idle';
  return `${characterId}-${sourceAnimation}`;
}

export function playFighterAnimation(sprite: Phaser.GameObjects.Sprite, characterId: string, state: FighterState, attackId?: string, poseOverride?: string): void {
  const key = animationKey(characterId, state, attackId, poseOverride);
  if (sprite.anims.currentAnim?.key !== key && sprite.scene.anims.exists(key)) sprite.play(key);
}

export function metadataFramePaths(metadata: CharacterMetadata | null): string[] {
  return metadata?.animations.flatMap((animation) => animation.frames.map((frame) => frame.file)) ?? [];
}
