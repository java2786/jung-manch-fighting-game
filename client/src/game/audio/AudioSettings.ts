export type AudioPreferences = { musicVolume: number; effectsVolume: number; muted: boolean };
export type AudioCue = 'music' | 'menuClick' | 'confirm' | 'countdown' | 'lightAttack' | 'heavyAttack' | 'lightKick' | 'heavyKick' | 'jump' | 'land' | 'hit' | 'block' | 'special' | 'knockout' | 'victory' | 'defeat';
export interface StoragePort { getItem(key: string): string | null; setItem(key: string, value: string): void }

const STORAGE_KEY = 'jung-manch.audio.v1';
const DEFAULTS: Readonly<AudioPreferences> = { musicVolume: 0.55, effectsVolume: 0.8, muted: false };

export class AudioSettings {
  private preferences: AudioPreferences;
  private readonly listeners = new Set<(preferences: Readonly<AudioPreferences>) => void>();

  public constructor(private readonly storage: StoragePort | null = safeStorage()) {
    this.preferences = this.readStoredPreferences();
  }

  public get current(): Readonly<AudioPreferences> { return { ...this.preferences }; }

  public update(patch: Partial<AudioPreferences>): Readonly<AudioPreferences> {
    this.preferences = {
      musicVolume: clampVolume(patch.musicVolume ?? this.preferences.musicVolume),
      effectsVolume: clampVolume(patch.effectsVolume ?? this.preferences.effectsVolume),
      muted: typeof patch.muted === 'boolean' ? patch.muted : this.preferences.muted
    };
    try { this.storage?.setItem(STORAGE_KEY, JSON.stringify(this.preferences)); } catch { /* Storage can be disabled by the browser. */ }
    const snapshot = this.current;
    for (const listener of this.listeners) listener(snapshot);
    return snapshot;
  }

  public subscribe(listener: (preferences: Readonly<AudioPreferences>) => void): () => void {
    this.listeners.add(listener);
    listener(this.current);
    return () => this.listeners.delete(listener);
  }

  private readStoredPreferences(): AudioPreferences {
    try {
      const raw = this.storage?.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULTS };
      const parsed = JSON.parse(raw) as Partial<AudioPreferences>;
      return { musicVolume: clampVolume(parsed.musicVolume ?? DEFAULTS.musicVolume), effectsVolume: clampVolume(parsed.effectsVolume ?? DEFAULTS.effectsVolume), muted: typeof parsed.muted === 'boolean' ? parsed.muted : DEFAULTS.muted };
    } catch { return { ...DEFAULTS }; }
  }
}

function clampVolume(value: number): number { return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0; }
function safeStorage(): StoragePort | null { try { return globalThis.localStorage ?? null; } catch { return null; } }
