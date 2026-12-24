import Phaser from 'phaser';
import { FightingScene } from './game/scenes/FightingScene';
import { OnlineLobbyView } from './game/network/OnlineLobbyView';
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

const lobbyRoot = document.createElement('div');
lobbyRoot.id = 'online-lobby-root';
document.body.append(lobbyRoot);
const onlineLobby = new OnlineLobbyView(lobbyRoot, () => game.events.emit('online-lobby:closed'));
game.events.on('online-lobby:opened', () => onlineLobby.show());

window.addEventListener('beforeunload', () => {
  void onlineLobby.dispose();
  game.destroy(true);
});
