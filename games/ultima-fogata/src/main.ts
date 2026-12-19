import Phaser from 'phaser'
import { W, H } from './art.ts'
import { MenuScene } from './scenes/MenuScene.ts'
import { GameScene } from './scenes/GameScene.ts'
import { ShopScene } from './scenes/ShopScene.ts'
import { EndScene } from './scenes/EndScene.ts'

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W,
  height: H,
  backgroundColor: '#070b16',
  pixelArt: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [MenuScene, ShopScene, GameScene, EndScene],
})

// Pausa completa al salir de la app.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) game.loop.sleep()
  else game.loop.wake()
})

if (import.meta.env.DEV) Object.assign(window, { game })
