import type { AudioCue } from './AudioSettings';
import { AudioSettings } from './AudioSettings';

export interface AudioBackend {
  has(key: string): boolean;
  play(key: string, options: { loop: boolean; volume: number }): AudioPlayback | null;
}

export interface AudioPlayback {
  stop(): void;
  setVolume?(volume: number): void;
  once?(event: 'complete', callback: () => void): unknown;
}

/** Centralizes mix preferences and makes missing optional sounds a safe no-op. */
export class AudioManager {
  private readonly stopListening: () => void;
  private music: AudioPlayback | null = null;
  private readonly effects = new Set<AudioPlayback>();

  public constructor(private readonly backend: AudioBackend, private readonly settings: AudioSettings, private readonly assets: Partial<Record<AudioCue, string>> = {}) {
    this.stopListening = settings.subscribe((preferences) => {
      try { this.music?.setVolume?.(preferences.muted ? 0 : preferences.musicVolume); } catch { /* Keep UI settings safe if a browser audio device is unavailable. */ }
    });
  }

  public startMusic(): void {
    const key = this.assets.music;
    const preferences = this.settings.current;
    if (!key || preferences.muted || preferences.musicVolume <= 0 || this.music) return;
    this.music = this.safePlay(key, true, preferences.musicVolume);
  }

  public play(cue: AudioCue): void {
    const key = this.assets[cue];
    const preferences = this.settings.current;
    if (!key || preferences.muted || preferences.effectsVolume <= 0) return;
    const playback = this.safePlay(key, false, preferences.effectsVolume);
    if (!playback) return;
    this.effects.add(playback);
    playback.once?.('complete', () => this.effects.delete(playback));
  }

  public dispose(): void {
    try { this.music?.stop(); } catch { /* Cleanup must not prevent scene teardown. */ }
    this.music = null;
    for (const effect of this.effects) {
      try { effect.stop(); } catch { /* Continue cleaning up remaining effects. */ }
    }
    this.effects.clear();
    this.stopListening();
  }

  private safePlay(key: string, loop: boolean, volume: number): AudioPlayback | null {
    try {
      return this.backend.has(key) ? this.backend.play(key, { loop, volume }) : null;
    } catch {
      // Missing files, locked browser audio, and unavailable output devices are non-fatal.
      return null;
    }
  }
}
