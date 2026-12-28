import Phaser from 'phaser';
import { FightingScene } from './game/scenes/FightingScene';
import { OnlineLobbyView } from './game/network/OnlineLobbyView';
import { AudioManager, PlinkFxAudioBackend } from './game/audio/AudioManager';
import { AudioSettings, type AudioCue } from './game/audio/AudioSettings';
import { MainMenuView } from './game/ui/MainMenuView';
import type { GamepadDevice } from './game/input/GamepadInputAdapter';
import './styles/main.css';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-root',
  width: 1280,
  height: 720,
  backgroundColor: '#111827',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1280,
    height: 720
  },
  scene: [FightingScene]
});

const audioSettings = new AudioSettings();
const audioManager = new AudioManager(new PlinkFxAudioBackend(), audioSettings, {
  menuClick: 'menuClick', confirm: 'confirm', countdown: 'countdown',
  lightAttack: 'lightAttack', heavyAttack: 'heavyAttack', lightKick: 'lightKick', heavyKick: 'heavyKick',
  jump: 'jump', land: 'land', hit: 'hit', block: 'block', special: 'special', knockout: 'knockout', victory: 'victory', defeat: 'defeat'
});
const stopAudioGestureListeners = audioManager.unlockOnFirstGesture(window);

const menuRoot = document.createElement('div');
menuRoot.id = 'game-menu-root';
document.body.append(menuRoot);
const menu = new MainMenuView(menuRoot, audioSettings, (event, ...args) => game.events.emit(event, ...args));
game.events.on('menu:local-setup', () => menu.showLocalSetup());
game.events.on('input:devices', (devices: unknown, selectedIndex: unknown) => menu.setConnectedControllers(Array.isArray(devices) ? devices as GamepadDevice[] : [], typeof selectedIndex === 'number' ? selectedIndex : null));
game.events.once('game:ready', () => menu.show());

const lobbyRoot = document.createElement('div');
lobbyRoot.id = 'online-lobby-root';
document.body.append(lobbyRoot);
const onlineLobby = new OnlineLobbyView(lobbyRoot, () => { game.events.emit('online-lobby:closed'); menu.show(); }, (room, slot) => game.events.emit('online-match:connected', room, slot), (cue) => game.events.emit('audio:play', cue));
game.events.on('online-lobby:opened', () => onlineLobby.show());
game.events.on('menu:show', () => menu.show());
game.events.on('menu:hide', () => menu.hide());
game.events.on('menu:pause', () => menu.showPause());
game.events.on('menu:pause-hide', () => menu.hidePause());
game.events.on('menu:result', (details: unknown) => menu.showResult(details as Parameters<MainMenuView['showResult']>[0]));
game.events.on('menu:rematch-status', (own: unknown, opponent: unknown) => menu.setRematchStatus(Boolean(own), Boolean(opponent)));
game.events.on('audio:play', (cue: unknown) => { audioManager.unlock(); audioManager.startMusic(); audioManager.play(cue as AudioCue); });
game.events.on('menu:pause', () => audioManager.stopEffects());

window.addEventListener('beforeunload', () => {
  void onlineLobby.dispose();
  stopAudioGestureListeners();
  audioManager.dispose();
  game.destroy(true);
});
