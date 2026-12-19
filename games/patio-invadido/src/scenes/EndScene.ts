import Phaser from 'phaser'
import { W } from '../art.ts'
import { button, style } from '../ui.ts'

export class EndScene extends Phaser.Scene {
  constructor() { super('end') }

  create({ waves, kills }: { waves: number; kills: number }) {
    const best = Number(localStorage.getItem('patio-best') ?? 0)
    if (waves > best) localStorage.setItem('patio-best', String(waves))
    this.add.text(W / 2, 190, '¡Entraron\na la casa!', style(38, '#ffc468')).setOrigin(0.5)
    this.add.text(W / 2, 310, `Oleadas superadas: ${waves}`, style(20)).setOrigin(0.5)
    this.add.text(W / 2, 346, `Insectos aplastados: ${kills}`, style(18)).setOrigin(0.5)
    this.add.text(W / 2, 390, waves > best ? '¡Nuevo récord!' : `Récord: ${best}`, style(17, '#d6e8c9')).setOrigin(0.5)
    // pequeña pausa para no reiniciar con un toque que venía de la partida
    this.time.delayedCall(800, () => {
      button(this, W / 2, 500, 230, 68, 'Otra vez', () => this.scene.start('game'))
      button(this, W / 2, 584, 230, 54, 'Menú', () => this.scene.start('menu'))
    })
  }
}
