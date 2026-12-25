import { AudioSettings } from '../audio/AudioSettings';
import type { GameMode } from '../input/PlayerController';
import type { PlayerSlot } from '@jung-manch/shared';

type MenuEmitter = (event: string, ...args: unknown[]) => void;
type ResultDetails = { title: string; player1Health: number; player2Health: number; duration: number; online: boolean; slot: PlayerSlot | null };

export class MainMenuView {
  public constructor(private readonly root: HTMLElement, private readonly audio: AudioSettings, private readonly emit: MenuEmitter) {
    root.innerHTML = `
      <section class="jm-menu-card" data-view="home" aria-labelledby="jm-title">
        <p class="jm-eyebrow">UTENSILS · FRUITS · FIGHTING</p><h1 id="jm-title">JUNG <span>MANCH</span></h1>
        <p class="jm-tagline">Step into the kitchen dojo.</p>
        <nav class="jm-menu-actions" aria-label="Main menu">
          <button data-play="SINGLE_PLAYER" class="jm-primary">Practice Mode</button>
          <button data-play="LOCAL_TWO_PLAYER">Local Two Player</button>
          <button data-play="ONLINE_TWO_PLAYER">Online Match</button>
          <button data-page="help">How to Play</button><button data-page="audio">Audio Settings</button><button data-page="credits">Credits</button>
        </nav>
        <p class="jm-hint">Keyboard game · Desktop recommended</p>
      </section>
      <section class="jm-menu-card jm-info-card" data-view="help" hidden><p class="jm-eyebrow">QUICK GUIDE</p><h2>How to Play</h2>
        <div class="jm-help-grid"><div><h3>Player 1</h3><p><b>A / D</b> Move · <b>W</b> Jump · <b>S</b> Crouch<br><b>J / K</b> Punch · <b>U / I</b> Kick · <b>O</b> Special · <b>L</b> Block</p></div>
        <div><h3>Player 2</h3><p><b>← / →</b> Move · <b>↑</b> Jump · <b>↓</b> Crouch<br><b>Num 1 / 2</b> Punch · <b>Num 4 / 5</b> Kick · <b>Num 6</b> Special · <b>Right Shift</b> Block</p></div></div>
        <p>Light attacks are quick. Heavy attacks hit harder. Specials deal the most damage and recover slowly. Hold Block to reduce an incoming hit to chip damage. Each fighter starts with 100 health; a KO wins, and the higher health wins on timeout.</p>
        <p>Online: create a private room, share its six-character code, then both players select Ready. Both players must agree to a rematch.</p>
        <button data-action="back" class="jm-secondary">Back</button></section>
      <section class="jm-menu-card jm-info-card" data-view="audio" hidden><p class="jm-eyebrow">SOUND</p><h2>Audio Settings</h2>
        <label class="jm-range">Music volume <output data-output="music">55%</output><input data-volume="music" type="range" min="0" max="100" value="55" /></label>
        <label class="jm-range">Sound effects <output data-output="effects">80%</output><input data-volume="effects" type="range" min="0" max="100" value="80" /></label>
        <label class="jm-check"><input data-mute type="checkbox" /> Mute all audio</label><p data-audio-status class="jm-note" aria-live="polite"></p>
        <button data-action="back" class="jm-secondary">Back</button></section>
      <section class="jm-menu-card jm-info-card" data-view="credits" hidden><p class="jm-eyebrow">ABOUT THIS BUILD</p><h2>Credits</h2>
        <p>Jung Manch is an original kitchen-crew fighting game. Built with Phaser, TypeScript, and Colyseus.</p>
        <p>SpoonTail, KettleRonin, and the dojo use the project’s supplied and processed artwork. Sound effects use plinkfx; background music is not included.</p>
        <button data-action="back" class="jm-secondary">Back</button></section>
      <section class="jm-menu-card jm-flow-card" data-view="pause" hidden role="dialog" aria-modal="true" aria-labelledby="jm-pause-title"><p class="jm-eyebrow">MATCH PAUSED</p><h2 id="jm-pause-title">Take a breath.</h2><p>Local match timer and game actions are paused.</p><button data-action="resume" class="jm-primary">Resume</button><button data-action="menu" class="jm-secondary">Return to Menu</button></section>
      <section class="jm-menu-card jm-flow-card" data-view="result" hidden role="dialog" aria-modal="true" aria-labelledby="jm-result-title"><p class="jm-eyebrow">MATCH COMPLETE</p><h2 data-result-title id="jm-result-title">Winner</h2><p data-result-summary></p><p data-rematch-status class="jm-note" aria-live="polite"></p><button data-action="rematch" class="jm-primary">Rematch</button><button data-action="cancel-rematch" class="jm-secondary" hidden>Cancel request</button><button data-action="menu" class="jm-secondary">Return to Menu</button></section>`;
    root.hidden = true;
    root.addEventListener('click', (event) => this.handleClick(event));
    root.addEventListener('keydown', (event) => this.handleMenuShortcut(event));
    root.addEventListener('input', (event) => this.handleInput(event));
    this.syncSettings();
  }

  public show(): void { this.showView('home'); }
  public hide(): void { this.root.hidden = true; }
  public showPause(): void { this.showView('pause'); }
  public hidePause(): void { if (this.currentView() === 'pause') this.hide(); }

  public showResult(details: ResultDetails): void {
    this.showView('result');
    this.root.querySelector<HTMLElement>('[data-result-title]')!.textContent = details.title;
    this.root.querySelector<HTMLElement>('[data-result-summary]')!.textContent = `SpoonTail ${details.player1Health} HP · KettleRonin ${details.player2Health} HP · ${formatDuration(details.duration)}`;
    const rematch = this.root.querySelector<HTMLButtonElement>('[data-action="rematch"]')!;
    const cancel = this.root.querySelector<HTMLButtonElement>('[data-action="cancel-rematch"]')!;
    rematch.hidden = details.online && details.slot === null;
    rematch.textContent = details.online ? 'Request Rematch' : 'Rematch';
    cancel.hidden = !details.online;
    this.root.querySelector<HTMLElement>('[data-rematch-status]')!.textContent = details.online ? 'Both players must agree. You can cancel your request.' : 'Ready for another round?';
  }

  public setRematchStatus(ownRequested: boolean, opponentRequested: boolean): void {
    const text = ownRequested ? 'Rematch requested · waiting for the other player.' : opponentRequested ? 'Opponent requested a rematch.' : 'Both players must agree. You can cancel your request.';
    const label = this.root.querySelector<HTMLElement>('[data-rematch-status]');
    if (label) label.textContent = text;
    const rematch = this.root.querySelector<HTMLButtonElement>('[data-action="rematch"]');
    const cancel = this.root.querySelector<HTMLButtonElement>('[data-action="cancel-rematch"]');
    if (rematch) rematch.hidden = ownRequested;
    if (cancel) cancel.hidden = !ownRequested;
  }

  private showView(name: string): void {
    this.root.hidden = false;
    this.root.querySelectorAll<HTMLElement>('[data-view]').forEach((section) => { section.hidden = section.dataset.view !== name; });
    this.root.querySelector<HTMLElement>(`[data-view="${name}"] button`)?.focus();
  }

  private currentView(): string | undefined { return this.root.querySelector<HTMLElement>('[data-view]:not([hidden])')?.dataset.view; }

  private handleClick(event: MouseEvent): void {
    const target = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!target) return;
    if (target.dataset.play) { this.emit('audio:play', 'confirm'); this.emit('menu:play', target.dataset.play as GameMode); return; }
    switch (target.dataset.page) {
      case 'help': case 'audio': case 'credits': this.emit('audio:play', 'menuClick'); this.showView(target.dataset.page); return;
    }
    switch (target.dataset.action) {
      case 'back': this.showView('home'); break;
      case 'resume': this.emit('pause:resume'); break;
      case 'menu': this.emit('menu:return'); break;
      case 'rematch': this.emit('menu:rematch', true); break;
      case 'cancel-rematch': this.emit('menu:rematch', false); break;
    }
    this.emit('audio:play', 'menuClick');
  }

  private handleMenuShortcut(event: KeyboardEvent): void {
    if (this.currentView() !== 'home') return;
    const mode = event.key === '1' ? 'SINGLE_PLAYER' : event.key === '2' ? 'LOCAL_TWO_PLAYER' : event.key === '3' ? 'ONLINE_TWO_PLAYER' : null;
    if (!mode) return;
    event.preventDefault();
    this.emit('audio:play', 'confirm');
    this.emit('menu:select-mode', mode);
  }

  private handleInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.matches('[data-volume="music"]')) this.audio.update({ musicVolume: Number(input.value) / 100 });
    else if (input.matches('[data-volume="effects"]')) this.audio.update({ effectsVolume: Number(input.value) / 100 });
    else if (input.matches('[data-mute]')) this.audio.update({ muted: input.checked });
    else return;
    this.syncSettings();
  }

  private syncSettings(): void {
    const preferences = this.audio.current;
    const music = this.root.querySelector<HTMLInputElement>('[data-volume="music"]');
    const effects = this.root.querySelector<HTMLInputElement>('[data-volume="effects"]');
    const mute = this.root.querySelector<HTMLInputElement>('[data-mute]');
    if (music) { music.value = String(Math.round(preferences.musicVolume * 100)); this.root.querySelector('[data-output="music"]')!.textContent = `${music.value}%`; }
    if (effects) { effects.value = String(Math.round(preferences.effectsVolume * 100)); this.root.querySelector('[data-output="effects"]')!.textContent = `${effects.value}%`; }
    if (mute) mute.checked = preferences.muted;
    const status = this.root.querySelector<HTMLElement>('[data-audio-status]');
    if (status) status.textContent = preferences.muted ? 'Audio is muted. Preferences are saved on this device.' : 'Sound effects play after your first input. Background music is not included yet.';
  }
}

function formatDuration(seconds: number): string { const total = Math.max(0, Math.floor(seconds)); return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`; }
