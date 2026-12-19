import Phaser from 'phaser'
import { W, PX, createPatio } from '../art.ts'
import { button, style } from '../ui.ts'
import { muted, toggleMute } from '../audio.ts'

export class MenuScene extends Phaser.Scene {
  constructor() { super('menu') }

  create() {
    createPatio(this)
    this.add.rectangle(W / 2, 250, 330, 300, 0x14210f, 0.82).setStrokeStyle(4, 0xf0a84b).setDepth(2)
    this.add.text(W / 2, 155, 'Patio\nInvadido', style(46, '#ffc468')).setOrigin(0.5).setDepth(3)
    this.add.text(W / 2, 258, `Récord: ${localStorage.getItem('patio-best') ?? 0} oleadas`, style(17)).setOrigin(0.5).setDepth(3)
    this.add.text(W / 2, 330, 'Toca los insectos antes de\nque entren a tu casa.\nGana monedas y mejora.', style(15, '#d6e8c9'))
      .setOrigin(0.5).setDepth(3)
    ;['ant', 'roach', 'beetle', 'fly'].forEach((kind, i) =>
      this.add.sprite(75 + i * 70, 448, `${kind}0`).setScale(PX).setDepth(3).play(kind))
    button(this, W / 2, 620, 230, 68, 'Defender la casa', () => this.scene.start('game'))
    const sound = button(this, W / 2, 690, 160, 46, muted ? 'Sonido: no' : 'Sonido: sí',
      () => sound.text.setText(toggleMute() ? 'Sonido: no' : 'Sonido: sí'))
  }
}
