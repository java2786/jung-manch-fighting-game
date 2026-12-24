export type AttackId = 'light-punch' | 'heavy-punch' | 'light-kick' | 'heavy-kick' | 'special';

export interface Rectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface AttackDefinition {
  id: AttackId;
  animation: AttackId;
  damage: number;
  startupSeconds: number;
  activeSeconds: number;
  recoverySeconds: number;
  cooldownSeconds: number;
  hitbox: { width: number; height: number; offsetX: number; offsetY: number };
  blockable: boolean;
  knockback: number;
  hitStunSeconds: number;
}

export const ATTACKS: Readonly<Record<AttackId, Readonly<AttackDefinition>>> = {
  'light-punch': { id: 'light-punch', animation: 'light-punch', damage: 5, startupSeconds: 0.12, activeSeconds: 0.10, recoverySeconds: 0.22, cooldownSeconds: 0.55, hitbox: { width: 88, height: 52, offsetX: 18, offsetY: 112 }, blockable: true, knockback: 34, hitStunSeconds: 0.24 },
  'heavy-punch': { id: 'heavy-punch', animation: 'heavy-punch', damage: 10, startupSeconds: 0.20, activeSeconds: 0.12, recoverySeconds: 0.38, cooldownSeconds: 0.90, hitbox: { width: 104, height: 58, offsetX: 20, offsetY: 112 }, blockable: true, knockback: 58, hitStunSeconds: 0.32 },
  'light-kick': { id: 'light-kick', animation: 'light-kick', damage: 7, startupSeconds: 0.16, activeSeconds: 0.12, recoverySeconds: 0.30, cooldownSeconds: 0.75, hitbox: { width: 112, height: 48, offsetX: 26, offsetY: 78 }, blockable: true, knockback: 48, hitStunSeconds: 0.28 },
  'heavy-kick': { id: 'heavy-kick', animation: 'heavy-kick', damage: 12, startupSeconds: 0.24, activeSeconds: 0.14, recoverySeconds: 0.42, cooldownSeconds: 1.10, hitbox: { width: 126, height: 58, offsetX: 28, offsetY: 86 }, blockable: true, knockback: 76, hitStunSeconds: 0.38 },
  special: { id: 'special', animation: 'special', damage: 20, startupSeconds: 0.32, activeSeconds: 0.18, recoverySeconds: 0.60, cooldownSeconds: 1.40, hitbox: { width: 156, height: 78, offsetX: 32, offsetY: 104 }, blockable: true, knockback: 108, hitStunSeconds: 0.48 }
};

export const MAX_HEALTH = 100;
export const BLOCK_DAMAGE_MULTIPLIER = 0.25;
export const HURTBOX = { width: 76, height: 108, offsetY: 108 } as const;

export function createAttackHitbox(x: number, y: number, facing: 'left' | 'right', definition: Readonly<AttackDefinition>): Rectangle {
  const { width, height, offsetX, offsetY } = definition.hitbox;
  return {
    x: facing === 'right' ? x + offsetX : x - offsetX - width,
    y: y - offsetY,
    width,
    height
  };
}

export function createHurtbox(x: number, y: number): Rectangle {
  return { x: x - HURTBOX.width / 2, y: y - HURTBOX.offsetY, width: HURTBOX.width, height: HURTBOX.height };
}

export function rectanglesOverlap(a: Rectangle, b: Rectangle): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
