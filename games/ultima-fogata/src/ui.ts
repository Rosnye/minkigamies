import Phaser from 'phaser'

export const style = (size: number, color = '#fdf1d6'): Phaser.Types.GameObjects.Text.TextStyle => ({
  fontFamily: '"Courier New", monospace',
  fontSize: `${size}px`,
  fontStyle: 'bold',
  color,
  align: 'center',
})

export function button(scene: Phaser.Scene, x: number, y: number, w: number, h: number, label: string, onTap: () => void) {
  const bg = scene.add.rectangle(0, 0, w, h, 0x3a2a1c).setStrokeStyle(4, 0xf0a84b)
  const shadow = scene.add.rectangle(4, 4, w, h, 0x000000, 0.55)
  const shine = scene.add.rectangle(0, -h / 2 + 6, w - 12, 4, 0x6a4a2c)
  const text = scene.add.text(0, 0, label, style(19)).setOrigin(0.5)
  const box = scene.add.container(x, y, [shadow, bg, shine, text]).setDepth(20)
  bg.setInteractive().on('pointerdown', () => {
    scene.tweens.add({ targets: box, scale: { from: 0.93, to: 1 }, duration: 120 })
    onTap()
  })
  return { box, text }
}
