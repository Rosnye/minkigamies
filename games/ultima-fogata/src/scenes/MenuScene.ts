import Phaser from 'phaser'
import { W, createCamp } from '../art.ts'
import { button, style } from '../ui.ts'
import { muted, toggleMute } from '../audio.ts'
import { createRun } from '../state.ts'

export class MenuScene extends Phaser.Scene {
  constructor() { super('menu') }

  create() {
    createCamp(this)
    this.add.text(W / 2, 100, 'Última\nFogata', style(52, '#ffc468')).setOrigin(0.5)
    const best = localStorage.getItem('fogata-best-days') ?? '0'
    this.add.text(W / 2, 200, `Récord: ${best} días`, style(18)).setOrigin(0.5)
    this.add.text(W / 2, 265,
      'Compra de día, resiste de noche.\nCuida el fuego, come y bebe,\ny toca a los animales que se acerquen.',
      style(14, '#c9d6ee')).setOrigin(0.5)
    button(this, W / 2, 590, 230, 68, 'Sentarse a acampar', () => this.scene.start('shop', { run: createRun() }))
    const sound = button(this, W / 2, 668, 160, 48, muted ? 'Sonido: no' : 'Sonido: sí',
      () => sound.text.setText(toggleMute() ? 'Sonido: no' : 'Sonido: sí'))
  }
}
