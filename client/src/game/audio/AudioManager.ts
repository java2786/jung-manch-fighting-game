import type { AudioCue } from './AudioSettings';
import { AudioSettings } from './AudioSettings';
import { play as plinkPlay, muted as plinkMuted, stopAll as plinkStopAll, unlockAudio } from 'plinkfx/core';
import { block, click, confirm, countdown, enemyDie, gameOver, hit, hitHeavy, jump, land, punch, swordHit, victory, whoosh } from 'plinkfx/sounds';

export interface AudioBackend {
  has(key: string): boolean;
  play(key: string, options: { loop: boolean; volume: number }): AudioPlayback | null;
}

export interface AudioPlayback {
  stop(): void;
  setVolume?(volume: number): void;
  once?(event: 'complete', callback: () => void): unknown;
}

const PLINKFX_SOUNDS = {
  menuClick: click, confirm, countdown, lightAttack: punch, heavyAttack: hitHeavy,
  lightKick: whoosh, heavyKick: swordHit, jump, land, hit, block, special: swordHit,
  knockout: enemyDie, victory, defeat: gameOver
} as const;

/** Adapts the small, selected plinkfx sound set to the game's audio boundary. */
export class PlinkFxAudioBackend implements AudioBackend {
  public has(key: string): boolean { return key in PLINKFX_SOUNDS; }

  public play(key: string, options: { loop: boolean; volume: number }): AudioPlayback | null {
    const sound = PLINKFX_SOUNDS[key as keyof typeof PLINKFX_SOUNDS];
    if (!sound) return null;
    const voice = plinkPlay(sound, { loop: options.loop, volume: options.volume, voices: 3 });
    if (!voice) return null;
    return {
      stop: () => voice.stop(),
      once: (_event, callback) => { voice.node.addEventListener('ended', callback, { once: true }); }
    };
  }
}

/** Centralizes mix preferences and makes missing optional sounds a safe no-op. */
export class AudioManager {
  private readonly stopListening: () => void;
  private music: AudioPlayback | null = null;
  private readonly effects = new Set<AudioPlayback>();

  public constructor(private readonly backend: AudioBackend, private readonly settings: AudioSettings, private readonly assets: Partial<Record<AudioCue, string>> = {}) {
    this.stopListening = settings.subscribe((preferences) => {
      try {
        plinkMuted(preferences.muted);
        this.music?.setVolume?.(preferences.muted ? 0 : preferences.musicVolume);
      } catch { /* Keep UI settings safe if a browser audio device is unavailable. */ }
    });
  }

  public startMusic(): void {
    const key = this.assets.music;
    const preferences = this.settings.current;
    if (!key || preferences.muted || preferences.musicVolume <= 0 || this.music) return;
    this.music = this.safePlay(key, true, preferences.musicVolume);
  }

  public unlock(): void {
    try { unlockAudio(); } catch { /* A missing or denied audio device must not affect gameplay. */ }
  }

  public unlockOnFirstGesture(target: Window): () => void {
    const onGesture = (): void => { this.unlock(); cleanup(); };
    const cleanup = (): void => {
      target.removeEventListener('pointerdown', onGesture, true);
      target.removeEventListener('keydown', onGesture, true);
    };
    target.addEventListener('pointerdown', onGesture, { capture: true, once: true });
    target.addEventListener('keydown', onGesture, { capture: true, once: true });
    return cleanup;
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
    try { plinkStopAll(); } catch { /* Audio cleanup remains best-effort. */ }
    this.stopListening();
  }

  public stopEffects(): void {
    for (const effect of this.effects) {
      try { effect.stop(); } catch { /* Continue cleaning up remaining effects. */ }
    }
    this.effects.clear();
    try { plinkStopAll(); } catch { /* Audio cleanup remains best-effort. */ }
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
