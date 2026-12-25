import { describe, expect, it } from 'vitest';
import { AudioManager, type AudioBackend } from '../../client/src/game/audio/AudioManager';
import { AudioSettings, type StoragePort } from '../../client/src/game/audio/AudioSettings';

class MemoryStorage implements StoragePort {
  private readonly values = new Map<string, string>();
  public getItem(key: string): string | null { return this.values.get(key) ?? null; }
  public setItem(key: string, value: string): void { this.values.set(key, value); }
}

class FakeAudioBackend implements AudioBackend {
  public readonly known = new Set<string>();
  public readonly plays: Array<{ key: string; loop: boolean; volume: number }> = [];
  public readonly completed: Array<() => void> = [];
  public stopCount = 0;
  public has(key: string): boolean { return this.known.has(key); }
  public play(key: string, options: { loop: boolean; volume: number }): { stop(): void; setVolume?(volume: number): void } {
    this.plays.push({ key, ...options });
    return { stop: () => { this.stopCount += 1; }, setVolume() {}, once: (_event, callback) => this.completed.push(callback) };
  }
}

describe('audio preferences and optional assets', () => {
  it('clamps volume and persists music, effects, and mute preferences', () => {
    const storage = new MemoryStorage();
    const settings = new AudioSettings(storage);
    settings.update({ musicVolume: 1.4, effectsVolume: -1, muted: true });
    expect(settings.current).toEqual({ musicVolume: 1, effectsVolume: 0, muted: true });
    expect(new AudioSettings(storage).current).toEqual(settings.current);
  });

  it('does nothing when optional audio files are missing and applies the stored effects volume when present', () => {
    const settings = new AudioSettings(new MemoryStorage());
    const backend = new FakeAudioBackend();
    const manager = new AudioManager(backend, settings, { menuClick: 'ui-click' });
    manager.play('menuClick');
    expect(backend.plays).toHaveLength(0);
    backend.known.add('ui-click');
    settings.update({ effectsVolume: 0.3 });
    manager.play('menuClick');
    expect(backend.plays).toEqual([{ key: 'ui-click', loop: false, volume: 0.3 }]);
    settings.update({ muted: true });
    manager.play('menuClick');
    expect(backend.plays).toHaveLength(1);
    manager.dispose();
  });

  it('starts music once, removes completed effects, and stops all active playback on dispose', () => {
    const settings = new AudioSettings(new MemoryStorage());
    const backend = new FakeAudioBackend();
    backend.known.add('music');
    backend.known.add('hit');
    const manager = new AudioManager(backend, settings, { music: 'music', hit: 'hit' });
    manager.startMusic();
    manager.startMusic();
    manager.play('hit');
    manager.play('hit');
    expect(backend.plays).toHaveLength(3);
    backend.completed[0]?.();
    manager.dispose();
    expect(backend.stopCount).toBe(2);
  });

  it('treats browser audio playback errors as non-fatal', () => {
    const settings = new AudioSettings(new MemoryStorage());
    const backend: AudioBackend = { has: () => true, play: () => { throw new Error('audio is locked'); } };
    const manager = new AudioManager(backend, settings, { music: 'music', menuClick: 'click' });
    expect(() => { manager.startMusic(); manager.play('menuClick'); }).not.toThrow();
    manager.dispose();
  });
});
