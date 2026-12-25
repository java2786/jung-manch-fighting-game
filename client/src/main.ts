import Phaser from 'phaser';
import { FightingScene } from './game/scenes/FightingScene';
import { OnlineLobbyView } from './game/network/OnlineLobbyView';
import { AudioManager } from './game/audio/AudioManager';
import { AudioSettings, type AudioCue } from './game/audio/AudioSettings';
import { MainMenuView } from './game/ui/MainMenuView';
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
const audioManager = new AudioManager({
  has: (key) => game.cache.audio.exists(key),
  play: (key, options) => {
    const instance = game.sound.add(key, options);
    if (!instance.play()) {
      instance.destroy();
      return null;
    }
    return instance;
  }
}, audioSettings);

const menuRoot = document.createElement('div');
menuRoot.id = 'game-menu-root';
document.body.append(menuRoot);
const menu = new MainMenuView(menuRoot, audioSettings, (event, ...args) => game.events.emit(event, ...args));
game.events.once('game:ready', () => menu.show());

const lobbyRoot = document.createElement('div');
lobbyRoot.id = 'online-lobby-root';
document.body.append(lobbyRoot);
const onlineLobby = new OnlineLobbyView(lobbyRoot, () => { game.events.emit('online-lobby:closed'); menu.show(); }, (room, slot) => game.events.emit('online-match:connected', room, slot));
game.events.on('online-lobby:opened', () => onlineLobby.show());
game.events.on('menu:show', () => menu.show());
game.events.on('menu:hide', () => menu.hide());
game.events.on('menu:pause', () => menu.showPause());
game.events.on('menu:pause-hide', () => menu.hidePause());
game.events.on('menu:result', (details: unknown) => menu.showResult(details as Parameters<MainMenuView['showResult']>[0]));
game.events.on('menu:rematch-status', (own: unknown, opponent: unknown) => menu.setRematchStatus(Boolean(own), Boolean(opponent)));
game.events.on('audio:play', (cue: unknown) => { audioManager.startMusic(); audioManager.play(cue as AudioCue); });

window.addEventListener('beforeunload', () => {
  void onlineLobby.dispose();
  audioManager.dispose();
  game.destroy(true);
});
