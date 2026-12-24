import type Phaser from 'phaser';
import type { MovementState } from './FighterModel';

type AnimationFrame = { frame: number; file: string };
type AnimationDefinition = { id: string; frameRate: number; loop: boolean; frames: AnimationFrame[] };
type CharacterMetadata = { character: string; animations: AnimationDefinition[] };

const MOVEMENT_ANIMATIONS: readonly MovementState[] = ['idle', 'walking', 'jumping', 'crouching'];

export function loadCharacterMetadata(scene: Phaser.Scene, characterId: string): CharacterMetadata | null {
  const value = scene.cache.json.get(`animations-${characterId}`) as CharacterMetadata | undefined;
  return value && value.character === characterId && Array.isArray(value.animations) ? value : null;
}

export function registerCharacterAnimations(scene: Phaser.Scene, characterId: string, metadata: CharacterMetadata | null): void {
  if (!metadata) return;
  for (const id of MOVEMENT_ANIMATIONS) {
    const sourceId = id === 'walking' ? 'walk' : id === 'jumping' ? 'jump' : id === 'crouching' ? 'crouch' : 'idle';
    const definition = metadata.animations.find((animation) => animation.id === sourceId);
    if (!definition || definition.frames.length === 0) continue;
    const key = animationKey(characterId, id);
    if (scene.anims.exists(key)) continue;
    scene.anims.create({
      key,
      frames: definition.frames.map(({ file }) => ({ key: `${characterId}-frame-${file}` })),
      frameRate: definition.frameRate,
      repeat: definition.loop ? -1 : 0
    });
  }
}

export function animationKey(characterId: string, state: MovementState): string {
  return `${characterId}-${state}`;
}

export function playMovementAnimation(sprite: Phaser.GameObjects.Sprite, characterId: string, state: MovementState): void {
  const key = animationKey(characterId, state);
  if (sprite.anims.currentAnim?.key !== key && sprite.scene.anims.exists(key)) sprite.play(key);
}

export function metadataFramePaths(metadata: CharacterMetadata | null): string[] {
  return metadata?.animations.flatMap((animation) => animation.frames.map((frame) => frame.file)) ?? [];
}
