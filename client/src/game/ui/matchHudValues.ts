const GREEN = 0x22c55e;
const YELLOW = 0xeab308;
const RED = 0xef4444;

export function healthColorAtRatio(ratio: number): number {
  const value = clamp(ratio, 0, 1);
  return value >= 0.5 ? mixColor(YELLOW, GREEN, (value - 0.5) * 2) : mixColor(RED, YELLOW, value * 2);
}

export function specialReadiness(cooldownRemaining: number, cooldownDuration: number): number {
  if (cooldownDuration <= 0) return 1;
  return clamp(1 - Math.max(0, cooldownRemaining) / cooldownDuration, 0, 1);
}

export function formatMatchTime(seconds: number): string {
  const wholeSeconds = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(wholeSeconds / 60)).padStart(2, '0')}:${String(wholeSeconds % 60).padStart(2, '0')}`;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function mixColor(from: number, to: number, amount: number): number {
  const t = clamp(amount, 0, 1);
  const channel = (shift: number): number => Math.round(((from >> shift) & 0xff) + (((to >> shift) & 0xff) - ((from >> shift) & 0xff)) * t);
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
}
