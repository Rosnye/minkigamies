import Phaser from 'phaser'
import { W } from '../art.ts'
import { button, style } from '../ui.ts'
import { createRun, type Cause } from '../state.ts'

const TITLES: Record<Cause, string> = {
  cold: 'Te venció\nel frío',
  hunger: 'Te venció\nel hambre',
  thirst: 'Te venció\nla sed',
  health: 'No resististe\nlas heridas',
}

export class EndScene extends Phaser.Scene {
  constructor() { super('end') }

  create({ days, cause }: { days: number; cause: Cause }) {
    const best = Number(localStorage.getItem('fogata-best-days') ?? 0)
    if (days > best) localStorage.setItem('fogata-best-days', String(days))

    this.add.text(W / 2, 190, TITLES[cause], style(42, '#ffc468')).setOrigin(0.5)
    this.add.text(W / 2, 320, `Días sobrevividos: ${days}`, style(22)).setOrigin(0.5)
    this.add.text(W / 2, 362, days > best ? '¡Nuevo récord!' : `Récord: ${best}`, style(18, '#c9d6ee')).setOrigin(0.5)

    // pequeña pausa para no reiniciar con un toque que venía de la partida
    this.time.delayedCall(600, () => {
      button(this, W / 2, 500, 230, 68, 'Acampar otra vez', () => this.scene.start('shop', { run: createRun() }))
      button(this, W / 2, 584, 230, 54, 'Menú', () => this.scene.start('menu'))
    })
  }
}
