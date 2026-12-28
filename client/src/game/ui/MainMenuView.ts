import { AudioSettings } from '../audio/AudioSettings';
import type { GameMode } from '../input/PlayerController';
import type { PlayerSlot } from '@jung-manch/shared';
import type { GamepadDevice } from '../input/GamepadInputAdapter';
import type { LocalInputConfiguration } from '../input/ControllerMappings';

type MenuEmitter = (event: string, ...args: unknown[]) => void;
type ResultDetails = { title: string; player1Health: number; player2Health: number; duration: number; online: boolean; slot: PlayerSlot | null };

export class MainMenuView {
  private localConfiguration: LocalInputConfiguration = 'P1_GAMEPAD';
  private connectedControllers: GamepadDevice[] = [];
  private selectedControllerIndex: number | null = null;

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
        <div class="jm-help-grid"><div><h3>Mac keyboard</h3><p><b>A / D</b> Move · <b>W</b> Jump · <b>S</b> Crouch<br><b>J / K</b> Punch · <b>U / I</b> Kick · <b>O</b> Special · <b>L</b> Block</p></div>
        <div><h3>Xbox controller</h3><p><b>Left stick / D-pad</b> Move · <b>A</b> Jump · <b>B</b> Crouch<br><b>X / Y</b> Punch · <b>LB / RB</b> Kick · <b>RT</b> Special · <b>LT</b> Block · <b>Menu</b> Start / Pause</p></div>
        <div><h3>Keyboard-only fallback · Player 2</h3><p><b>← / →</b> Move · <b>↑</b> Jump · <b>↓</b> Crouch<br><b>N / M</b> Punch · <b>, / .</b> Kick · <b>/</b> Special · <b>Right Shift</b> Block<br>Numpad 1/2/4/5/6 remain supported as aliases.</p></div></div>
        <p>Light attacks are quick. Heavy attacks hit harder. Specials deal the most damage and recover slowly. Hold Block to reduce an incoming hit to chip damage. Each fighter starts with 100 health; a KO wins, and the higher health wins on timeout.</p>
        <p>Online: create a private room, share its six-character code, then both players select Ready. Both players must agree to a rematch.</p>
        <button data-action="back" class="jm-secondary">Back</button></section>
      <section class="jm-menu-card jm-info-card" data-view="local-setup" hidden><p class="jm-eyebrow">LOCAL MATCH SETUP</p><h2>Choose player devices</h2>
        <p>Pick who uses the first connected controller. The other player uses the Mac keyboard.</p>
        <div class="jm-device-options" role="group" aria-label="Local player device assignment">
          <button data-local-config="P1_GAMEPAD" aria-pressed="true">Player 1: Controller<br>Player 2: Keyboard</button>
          <button data-local-config="P2_GAMEPAD" aria-pressed="false">Player 1: Keyboard<br>Player 2: Controller</button>
          <button data-local-config="KEYBOARD_ONLY" aria-pressed="false">Both players: Keyboard</button>
        </div>
        <label class="jm-controller-select">Connected controller<select data-controller-select aria-label="Select Xbox controller"></select></label>
        <p data-controller-status class="jm-note" aria-live="polite"></p>
        <p class="jm-note"><b>Xbox:</b> Left stick / D-pad move · A jump · B crouch · X/Y punch · LB/RB kick · RT special · LT block.</p>
        <p class="jm-note"><b>Mac keyboard:</b> A/D move · W jump · S crouch · J/K punch · U/I kick · O special · L block.</p>
        <button data-action="start-local" class="jm-primary">Start Local Match</button><button data-action="back" class="jm-secondary">Back</button></section>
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
    root.addEventListener('change', (event) => this.handleControllerChange(event));
    this.syncSettings();
  }

  public show(): void { this.showView('home'); }
  public hide(): void { this.root.hidden = true; }
  public showPause(): void { this.showView('pause'); }
  public showLocalSetup(): void { this.showView('local-setup'); this.updateLocalSetup(); }
  public hidePause(): void { if (this.currentView() === 'pause') this.hide(); }

  public setConnectedControllers(devices: GamepadDevice[], selectedIndex: number | null): void {
    this.connectedControllers = devices;
    this.selectedControllerIndex = devices.some((device) => device.index === selectedIndex) ? selectedIndex : devices[0]?.index ?? null;
    this.updateLocalSetup();
  }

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
    this.root.dataset.activeView = name;
    this.root.querySelectorAll<HTMLElement>('[data-view]').forEach((section) => { section.hidden = section.dataset.view !== name; });
    this.root.querySelector<HTMLElement>(`[data-view="${name}"] button`)?.focus();
  }

  private currentView(): string | undefined { return this.root.querySelector<HTMLElement>('[data-view]:not([hidden])')?.dataset.view; }

  private handleClick(event: MouseEvent): void {
    const target = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!target) return;
    if (target.dataset.localConfig) {
      this.localConfiguration = target.dataset.localConfig as LocalInputConfiguration;
      this.root.querySelectorAll<HTMLButtonElement>('[data-local-config]').forEach((button) => button.setAttribute('aria-pressed', String(button === target)));
      this.updateLocalSetup();
      return;
    }
    if (target.dataset.action === 'start-local') {
      if (target.disabled) return;
      this.emit('audio:play', 'confirm');
      this.emit('menu:local-start', this.localConfiguration, this.selectedControllerIndex);
      return;
    }
    if (target.dataset.play === 'LOCAL_TWO_PLAYER') { this.emit('audio:play', 'menuClick'); this.emit('menu:local-setup-request'); this.showLocalSetup(); return; }
    if (target.dataset.play) { this.emit('audio:play', 'confirm'); this.emit('menu:play', target.dataset.play as GameMode); return; }
    switch (target.dataset.page) {
      case 'help': case 'audio': case 'credits': this.emit('audio:play', 'menuClick'); this.showView(target.dataset.page); return;
    }
    switch (target.dataset.action) {
      case 'back': if (this.currentView() === 'local-setup') this.emit('menu:local-setup-cancel'); this.showView('home'); break;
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

  private handleControllerChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    if (!target.matches('[data-controller-select]')) return;
    const index = target.value === '' ? null : Number(target.value);
    this.selectedControllerIndex = index;
    if (index !== null) this.emit('menu:controller-select', index);
    this.updateLocalSetup();
  }

  private updateLocalSetup(): void {
    const select = this.root.querySelector<HTMLSelectElement>('[data-controller-select]');
    const status = this.root.querySelector<HTMLElement>('[data-controller-status]');
    const start = this.root.querySelector<HTMLButtonElement>('[data-action="start-local"]');
    if (!select || !status || !start) return;
    select.replaceChildren();
    for (const device of this.connectedControllers) {
      const option = document.createElement('option');
      option.value = String(device.index);
      option.textContent = device.label;
      option.selected = device.index === this.selectedControllerIndex;
      select.append(option);
    }
    if (this.connectedControllers.length === 0) {
      const option = document.createElement('option'); option.value = ''; option.textContent = 'No controller detected'; select.append(option);
    }
    select.disabled = this.connectedControllers.length < 2;
    const needsController = this.localConfiguration !== 'KEYBOARD_ONLY';
    const selectedDevice = this.connectedControllers.find((device) => device.index === this.selectedControllerIndex);
    start.disabled = needsController && !selectedDevice?.standardMapping;
    status.textContent = this.connectedControllers.length === 0
      ? (needsController ? 'No controller detected. Connect an Xbox controller with USB or Bluetooth, then press a controller button. Choose Both players: Keyboard to play without one.' : 'No controller detected. Keyboard-only mode is ready.')
      : selectedDevice && !selectedDevice.standardMapping
        ? `${selectedDevice.label} is connected, but this browser does not expose its standard Xbox mapping. Try another controller or use keyboard-only mode.`
        : `${this.connectedControllers.length} controller${this.connectedControllers.length === 1 ? '' : 's'} connected · ${this.selectedControllerIndex === null ? 'select a controller' : `using ${selectedDevice?.label ?? 'selected controller'}`}`;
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
