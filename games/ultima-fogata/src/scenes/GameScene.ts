import Phaser from 'phaser'
import { W, H, PX, createCamp } from '../art.ts'
import { button, style } from '../ui.ts'
import { sfx } from '../audio.ts'
import { CONFIG as C, type ThreatKind } from '../config.ts'
import { createNight, type Action, type GameEvent, type Night, type Run, type Threat } from '../state.ts'

const SPOTS: Record<Exclude<ThreatKind, 'rain'>, [number, number]> = {
  mosquito: [290, 345],
  bat: [80, 275],
  snake: [100, 535],
  bear: [58, 420],
}

export class GameScene extends Phaser.Scene {
  private night!: Night
  private sprites = new Map<number, Phaser.GameObjects.Sprite>()
  private bars!: Phaser.GameObjects.Graphics
  private camp!: ReturnType<typeof createCamp>
  private rain!: Phaser.GameObjects.Particles.ParticleEmitter
  private umbrella!: Phaser.GameObjects.Image
  private moon!: Phaser.GameObjects.Image
  private message!: Phaser.GameObjects.Text
  private labels: { text: Phaser.GameObjects.Text; value: () => string }[] = []

  constructor() { super('game') }

  create({ run }: { run: Run }) {
    this.night = createNight(run)
    this.sprites.clear()
    this.labels = []

    this.camp = createCamp(this)
    this.moon = this.add.image(40, 190, 'moon').setScale(PX)
    this.umbrella = this.add.image(262, 374, 'umbrella').setScale(PX).setVisible(false)
    this.rain = this.add.particles(0, 0, 'drop', {
      x: { min: 0, max: W + 80 }, y: 150, speedY: 620, speedX: -150, lifespan: 700, frequency: 8, emitting: false, scale: PX,
    }).setDepth(8)

    this.bars = this.add.graphics()
    ;['Fuego', 'Calor', 'Hambre', 'Sed', 'Salud'].forEach((name, i) => this.add.text(14, 12 + i * 22, name, style(14)))
    this.add.text(W / 2, 126, `Noche ${run.day}`, style(17)).setOrigin(0.5, 0)
    this.message = this.add.text(W / 2, 215, '', style(19, '#ffc468')).setOrigin(0.5).setDepth(10)

    const { inv } = run
    this.action(64, 610, 'log', () => `Leña\n${inv.wood}`)
    this.action(180, 610, 'eat', () => `Comer\n${inv.food}`)
    this.action(296, 610, 'drink', () => `Beber\n${inv.water}`)
    this.action(64, 678, 'spray', () => `Repelente\n${inv.spray}`)
    this.action(180, 678, 'umbrella', () =>
      !inv.umbrella ? 'Sin\nparaguas' : this.night.s.umbrellaOpen ? 'Cerrar\nparaguas' : 'Abrir\nparaguas')
    const rocks = this.add.text(296, H - 42, '', style(16, '#c9d6ee')).setOrigin(0.5)
    this.labels.push({ text: rocks, value: () => `Piedras\n${inv.rocks}` })

    this.say('Cae la noche...')
  }

  private action(x: number, y: number, action: Action, value: () => string) {
    const { text } = button(this, x, y, 108, 60, '', () => {
      const { error, events } = this.night.use(action)
      if (error) return this.say(error)
      if (action === 'log') { sfx.log(); this.camp.burst() }
      else if (action === 'spray') sfx.shoo()
      else if (action === 'umbrella') sfx.pick()
      else sfx.eat()
      this.handle(events)
    })
    text.setFontSize(16)
    this.labels.push({ text, value })
  }

  update(_time: number, delta: number) {
    // Limitar el salto de tiempo evita perder de golpe al volver a la app.
    this.handle(this.night.update(Math.min(delta, 100) / 1000))
    this.draw()
  }

  private say(text: string) {
    this.tweens.killTweensOf(this.message)
    this.message.setText(text).setAlpha(1)
    this.tweens.add({ targets: this.message, alpha: 0, delay: 1400, duration: 500 })
  }

  private handle(events: GameEvent[]) {
    for (const e of events) {
      if (e.type === 'spawn') this.addThreat(e.threat)
      else if (e.type === 'remove') this.removeThreat(e.threat, e.beaten)
      else if (e.type === 'hurt') {
        sfx.growl()
        this.cameras.main.shake(220, 0.012)
        this.say(e.kind === 'bear' ? '¡Zarpazo del oso!' : e.kind === 'snake' ? '¡Te mordió!' : '¡Te arañó el murciélago!')
      } else if (e.type === 'dawn') {
        sfx.dawn()
        this.scene.start('shop', { run: this.night.run, pay: e.pay })
        return
      } else {
        sfx.over()
        this.scene.start('end', { days: this.night.run.day - 1, cause: e.cause })
        return
      }
    }
  }

  private addThreat(threat: Threat) {
    if (threat.kind === 'rain') {
      sfx.gust()
      this.rain.start()
      this.say('¡Está lloviendo!')
      return
    }
    if (threat.kind === 'bear') { sfx.growl(); this.say('¡Un oso! Usa la resortera') }
    if (threat.kind === 'mosquito') this.say('¡Mosquitos!')
    if (threat.kind === 'snake') this.say('¡Una serpiente!')
    const [x, y] = SPOTS[threat.kind]
    const sprite = this.add.sprite(x, y, `${threat.kind}0`).setScale(PX).setDepth(5).play(threat.kind)
    if (threat.kind === 'mosquito') {
      this.tweens.add({ targets: sprite, x: x - 30, y: y + 18, duration: 420, yoyo: true, repeat: -1 })
    } else {
      sprite.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
        const { ok, events } = this.night.hit(threat.id)
        if (!ok) return this.say('No te quedan piedras')
        sfx.shoo()
        sprite.setTintFill(0xffffff)
        this.time.delayedCall(70, () => sprite.active && sprite.clearTint())
        this.handle(events)
      })
      if (threat.kind === 'bat') this.tweens.add({ targets: sprite, x: 290, duration: 1300, yoyo: true, repeat: -1 })
      else this.tweens.add({ targets: sprite, x: x + 40, duration: threat.left * 1000 })
    }
    this.sprites.set(threat.id, sprite)
  }

  private removeThreat(threat: Threat, beaten: boolean) {
    if (threat.kind === 'rain') return void this.rain.stop()
    const sprite = this.sprites.get(threat.id)
    if (!sprite) return
    this.sprites.delete(threat.id)
    this.tweens.killTweensOf(sprite)
    sprite.disableInteractive()
    this.tweens.add({
      targets: sprite, alpha: 0, y: beaten ? sprite.y - 40 : sprite.y, duration: 220,
      onComplete: () => sprite.destroy(),
    })
  }

  private draw() {
    const { s, run } = this.night
    this.camp.setFire(s.fire / 100)
    this.umbrella.setVisible(s.umbrellaOpen)
    const night = s.time / C.nightSeconds
    this.moon.setPosition(Math.round((30 + night * 300) / PX) * PX, Math.round((205 - Math.sin(night * Math.PI) * 40) / PX) * PX)

    this.bars.clear()
    const values = [[s.fire, 0xff8a2b], [s.warmth, 0xe8505b], [run.hunger, 0x7ac74f], [run.thirst, 0x46b4e0], [run.health, 0xd96bd0]]
    values.forEach(([value, color], i) => {
      const y = 15 + i * 22
      const blink = value < 25 && Math.floor(this.time.now / 250) % 2 === 0
      this.bars.fillStyle(0x000000, 0.7).fillRect(80, y - 2, 268, 16)
      this.bars.fillStyle(blink ? 0xffffff : color)
      for (let n = 0; n < Math.ceil(value / 5); n++) this.bars.fillRect(84 + n * 13, y + 1, 11, 10)
    })
    for (const label of this.labels) label.text.setText(label.value())
  }
}
