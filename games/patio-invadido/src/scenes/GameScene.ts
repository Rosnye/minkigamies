import Phaser from 'phaser'
import { W, PX, createPatio } from '../art.ts'
import { button, style } from '../ui.ts'
import { sfx } from '../audio.ts'
import { CONFIG as C, UPGRADES, type UpgradeId } from '../config.ts'
import { createGame, type Bug, type Game, type GameEvent } from '../state.ts'

const TOAD = { x: 250, y: 525 }
const NAMES: Record<UpgradeId, string> = { force: 'Fuerza', area: 'Área', toad: 'Sapo', repair: 'Reparar' }

export class GameScene extends Phaser.Scene {
  private game_!: Game
  private sprites = new Map<number, Phaser.GameObjects.Sprite>()
  private bars!: Phaser.GameObjects.Graphics
  private info!: Phaser.GameObjects.Text
  private message!: Phaser.GameObjects.Text
  private toad!: Phaser.GameObjects.Sprite
  private shop: { id: UpgradeId; box: Phaser.GameObjects.Container; text: Phaser.GameObjects.Text }[] = []

  constructor() { super('game') }

  create() {
    this.game_ = createGame()
    this.sprites.clear()
    createPatio(this)
    this.input.addPointer(2)

    this.toad = this.add.sprite(TOAD.x, TOAD.y, 'toad0').setScale(PX).setDepth(4).play('toad').setVisible(false)
    this.bars = this.add.graphics().setDepth(9)
    this.add.text(12, 8, 'Casa', style(15)).setDepth(10)
    this.info = this.add.text(W - 12, 8, '', style(15)).setOrigin(1, 0).setDepth(10)
    this.message = this.add.text(W / 2, 140, '', style(24, '#fff3b0')).setOrigin(0.5).setDepth(10)
      .setStroke('#14210f', 6)

    this.shop = (Object.keys(NAMES) as UpgradeId[]).map((id, i) => {
      const { box, text } = button(this, 46 + i * 89, 680, 82, 62, '', () => {
        if (this.game_.buy(id)) sfx.eat()
        else this.cameras.main.shake(90, 0.004)
      })
      text.setFontSize(12)
      return { id, box, text }
    })

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (p.worldY > 640) return // zona de mejoras
      const swat = this.add.image(p.worldX, p.worldY, 'swat').setDepth(8)
        .setScale((this.game_.reach() * 2) / 15)
      this.tweens.add({ targets: swat, alpha: 0, duration: 140, onComplete: () => swat.destroy() })
      this.handle(this.game_.tap(p.worldX, p.worldY))
    })
  }

  update(_time: number, delta: number) {
    this.handle(this.game_.update(Math.min(delta, 100) / 1000))
    this.draw()
  }

  private handle(events: GameEvent[]) {
    for (const e of events) {
      if (e.type === 'spawn') {
        const sprite = this.add.sprite(e.bug.x, e.bug.y, `${e.bug.kind}0`).setScale(PX).setDepth(3).play(e.bug.kind)
        this.sprites.set(e.bug.id, sprite)
      } else if (e.type === 'hit') {
        sfx.pick()
        const sprite = this.sprites.get(e.bug.id)
        sprite?.setTintFill(0xffffff)
        this.time.delayedCall(60, () => sprite?.active && sprite.clearTint())
      } else if (e.type === 'kill') {
        sfx.log()
        this.splat(e.bug)
        this.drop(e.bug)
      } else if (e.type === 'enter') {
        sfx.growl()
        this.cameras.main.shake(200, 0.012)
        this.drop(e.bug)
      } else if (e.type === 'toad') {
        const tongue = this.add.line(0, 0, TOAD.x, TOAD.y - 8, e.bug.x, e.bug.y, 0xff6f91).setOrigin(0).setLineWidth(3).setDepth(5)
        this.time.delayedCall(120, () => tongue.destroy())
      } else if (e.type === 'wave') {
        sfx.dawn()
        this.say(e.boss ? `Oleada ${e.wave}\n¡Llega la reina!` : `Oleada ${e.wave}`)
      } else {
        sfx.over()
        this.scene.start('end', { waves: Math.max(0, this.game_.s.wave - 1), kills: this.game_.s.kills })
        return
      }
    }
  }

  private say(text: string) {
    this.tweens.killTweensOf(this.message)
    this.message.setText(text).setAlpha(1)
    this.tweens.add({ targets: this.message, alpha: 0, delay: 1200, duration: 500 })
  }

  private splat(bug: Bug) {
    const mark = this.add.image(bug.x, bug.y, 'splat').setScale(PX).setDepth(2)
    this.tweens.add({ targets: mark, alpha: 0, delay: 1400, duration: 900, onComplete: () => mark.destroy() })
    const bits = this.add.particles(bug.x, bug.y, 'px', {
      speed: { min: 40, max: 130 }, lifespan: 350, scale: PX, tint: 0xd8f26a, emitting: false,
    }).setDepth(7)
    bits.explode(8)
    this.time.delayedCall(400, () => bits.destroy())
  }

  private drop(bug: Bug) {
    this.sprites.get(bug.id)?.destroy()
    this.sprites.delete(bug.id)
  }

  private draw() {
    const { s } = this.game_
    for (const bug of s.bugs) this.sprites.get(bug.id)?.setPosition(bug.x, bug.y)

    this.bars.clear()
    this.bars.fillStyle(0x000000, 0.6).fillRect(0, 0, W, 50).fillRect(0, 640, W, 80)
    for (let i = 0; i < C.houseLife; i++) {
      this.bars.fillStyle(i < s.life ? 0xe8505b : 0x4a3a3a).fillRect(12 + i * 18, 30, 15, 12)
    }
    // vida de los insectos que aguantan más de un golpe
    for (const bug of s.bugs) {
      if (bug.hp === bug.maxHp) continue
      this.bars.fillStyle(0x000000).fillRect(bug.x - 20, bug.y - 44, 40, 6)
      this.bars.fillStyle(0xffd23f).fillRect(bug.x - 19, bug.y - 43, 38 * (bug.hp / bug.maxHp), 4)
    }
    this.info.setText(`Oleada ${s.wave}\n$${s.coins}`).setAlign('right')
    this.toad.setVisible(s.levels.toad > 0)

    for (const { id, box, text } of this.shop) {
      const maxed = s.levels[id] >= UPGRADES[id].max
      const usable = !maxed && s.coins >= this.game_.cost(id) && (id !== 'repair' || s.life < C.houseLife)
      const level = id === 'repair' ? `+${C.repairAmount}` : `Nv ${s.levels[id]}`
      text.setText(`${NAMES[id]}\n${level}\n${maxed ? 'MAX' : '$' + this.game_.cost(id)}`)
      box.setAlpha(usable ? 1 : 0.5)
    }
  }
}
