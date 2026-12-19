import Phaser from 'phaser'
import { W } from '../art.ts'
import { button, style } from '../ui.ts'
import { sfx } from '../audio.ts'
import { SHOP } from '../config.ts'
import { buy, type Run } from '../state.ts'

export class ShopScene extends Phaser.Scene {
  constructor() { super('shop') }

  create({ run, pay }: { run: Run; pay?: number }) {
    this.add.text(W / 2, 34, `Día ${run.day}: la tienda`, style(28, '#ffc468')).setOrigin(0.5)
    if (pay) this.add.text(W / 2, 66, `Sobreviviste la noche: +$${pay}`, style(15, '#9be08a')).setOrigin(0.5)
    const money = this.add.text(W / 2, 94, '', style(22)).setOrigin(0.5)

    const rows = SHOP.map((item, i) => {
      const y = 152 + i * 72
      const row = button(this, W / 2, y, 328, 64, '', () => {
        if (buy(run, item.id)) { sfx.pick(); refresh() }
        else this.cameras.main.shake(120, 0.006)
      })
      row.text.setFontSize(13)
      return { item, row }
    })

    const refresh = () => {
      money.setText(`Dinero: $${run.money}`)
      for (const { item, row } of rows) {
        const owned = item.id === 'umbrella' ? (run.inv.umbrella ? 'ya lo tienes' : 'no tienes') : `tienes ${run.inv[item.id]}`
        row.text.setText(`${item.name}  ·  $${item.price}\n${item.info} (${owned})`)
        row.box.setAlpha(run.money < item.price || (item.id === 'umbrella' && run.inv.umbrella) ? 0.5 : 1)
      }
    }
    refresh()

    const news = run.day === 2 ? 'Vienen nubes... y hay serpientes.' : run.day === 3 ? 'Se han visto huellas de oso.' : ''
    this.add.text(W / 2, 594, news, style(15, '#c9d6ee')).setOrigin(0.5)
    button(this, W / 2, 656, 240, 68, 'Que anochezca', () => this.scene.start('game', { run }))
  }
}
