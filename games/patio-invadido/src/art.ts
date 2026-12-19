// Pixel art dibujado con código: cada píxel de arte mide PX puntos en pantalla.
import Phaser from 'phaser'

export const W = 360
export const H = 720
export const PX = 4

type Ctx = CanvasRenderingContext2D

function texture(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: Ctx) => void) {
  const canvas = scene.textures.createCanvas(key, w, h)!
  draw(canvas.context)
  canvas.refresh()
}

const rect = (c: Ctx, color: string, x: number, y: number, w = 1, h = 1) => {
  c.fillStyle = color
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}

function oval(c: Ctx, color: string, cx: number, cy: number, rx: number, ry: number) {
  for (let y = -ry; y <= ry; y++) {
    const half = Math.round(rx * Math.sqrt(1 - (y / (ry + 0.5)) ** 2))
    rect(c, color, cx - half, cy + y, half * 2 + 1, 1)
  }
}

function line(c: Ctx, color: string, x1: number, y1: number, x2: number, y2: number) {
  const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1)
  for (let i = 0; i <= steps; i++) rect(c, color, x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps)
}

const noise = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453
  return v - Math.floor(v)
}

function drawPatio(c: Ctx) {
  // césped en franjas
  for (let y = 0; y < 180; y += 8) rect(c, (y / 8) % 2 ? '#4f9a46' : '#57a54c', 0, y, 90, 8)
  for (let i = 0; i < 380; i++) {
    const x = Math.floor(noise(i + 3) * 90)
    const y = 20 + Math.floor(noise(i + 500) * 116)
    rect(c, i % 3 ? '#3f8339' : '#74bd5c', x, y, 1, i % 4 ? 1 : 2)
  }
  // flores
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(noise(i + 40) * 86) + 2
    const y = 24 + Math.floor(noise(i + 90) * 100)
    rect(c, ['#ffffff', '#ffd84d', '#ff7fae'][i % 3], x - 1, y, 3, 1)
    rect(c, ['#ffffff', '#ffd84d', '#ff7fae'][i % 3], x, y - 1, 1, 3)
    rect(c, '#f29b27', x, y)
  }
  // camino de piedras hasta la puerta
  for (let i = 0; i < 9; i++) {
    const x = 45 + Math.round(Math.sin(i * 1.3) * 5)
    const y = 30 + i * 12
    oval(c, '#8d8a80', x, y + 1, 7, 4)
    oval(c, '#b9b4a6', x, y, 7, 4)
    rect(c, '#d3cec0', x - 4, y - 2, 6, 1)
  }
  // cerca
  rect(c, '#8a6238', 0, 9, 90, 2)
  rect(c, '#8a6238', 0, 16, 90, 2)
  for (let x = 1; x < 90; x += 7) {
    rect(c, '#c8945a', x, 6, 5, 15)
    rect(c, '#c8945a', x + 1, 4, 3, 2)
    rect(c, '#e0b07a', x, 6, 1, 15)
    rect(c, '#6e4c2a', x + 4, 7, 1, 14)
  }
  rect(c, '#356e32', 0, 21, 90, 2)
  // alberca inflable
  oval(c, '#d94f6a', 16, 62, 13, 10)
  oval(c, '#f27a8f', 16, 61, 12, 9)
  oval(c, '#56c1e8', 16, 62, 10, 7)
  rect(c, '#bfeaff', 10, 59, 6, 1)
  rect(c, '#bfeaff', 18, 64, 4, 1)
  // mesa con sombrilla
  oval(c, '#356e32', 74, 92, 11, 5)
  rect(c, '#dddddd', 73, 76, 2, 16)
  oval(c, '#f4f1e8', 74, 76, 13, 9)
  for (const dx of [-9, -1, 7]) rect(c, '#e65a4b', 74 + dx, 70, 4, 13)
  oval(c, '#ffffff', 74, 76, 2, 2)
  // macetas
  for (const [x, y] of [[8, 104], [83, 122], [80, 40]]) {
    oval(c, '#2f6e32', x, y - 4, 5, 4)
    rect(c, '#c4643a', x - 4, y, 9, 6)
    rect(c, '#e0825a', x - 5, y, 11, 2)
    rect(c, '#ff7fae', x - 2, y - 6, 2, 2)
    rect(c, '#ffd84d', x + 2, y - 4, 2, 2)
  }
  // casa
  rect(c, '#e8d3a2', 0, 137, 90, 43)
  for (let y = 141; y < 160; y += 4) rect(c, '#d4bd8a', 0, y, 90, 1)
  rect(c, '#a83f34', 0, 132, 90, 6)
  for (let x = 0; x < 90; x += 6) rect(c, '#c9584a', x, 132, 4, 4)
  rect(c, '#7d2d26', 0, 137, 90, 2)
  for (const x of [8, 68]) {
    rect(c, '#6b4a2a', x, 144, 15, 12)
    rect(c, '#ffe38a', x + 2, 146, 11, 8)
    rect(c, '#6b4a2a', x + 7, 146, 1, 8)
    rect(c, '#6b4a2a', x + 2, 150, 11, 1)
    rect(c, '#3f8339', x, 156, 15, 3)
    for (let i = 1; i < 14; i += 4) rect(c, '#ff7fae', x + i, 155, 2, 2)
  }
  rect(c, '#5c3b22', 37, 136, 17, 24)
  rect(c, '#8a5a33', 39, 138, 13, 22)
  rect(c, '#6b4226', 41, 141, 9, 7)
  rect(c, '#6b4226', 41, 150, 9, 7)
  rect(c, '#ffd84d', 49, 149, 2, 2)
  rect(c, '#9a9a9a', 35, 134, 21, 2)
  rect(c, '#3b2a1c', 0, 160, 90, 20)
}

// Insectos vistos desde arriba, mirando hacia abajo; dos cuadros mueven patas o alas.
function drawCrawler(c: Ctx, w: number, h: number, body: string, shine: string, frame: number) {
  const cx = Math.floor(w / 2)
  const rx = Math.floor(w * 0.24)
  for (let i = 0; i < 3; i++) {
    const y = Math.round(h * (0.32 + i * 0.2))
    const step = (i + frame) % 2
    line(c, '#1d130e', cx - rx, y, 0, y - 1 + step * 2)
    line(c, '#1d130e', cx + rx, y, w - 1, y + 1 - step * 2)
  }
  oval(c, body, cx, Math.round(h * 0.42), rx, Math.round(h * 0.28))
  oval(c, body, cx, Math.round(h * 0.72), Math.max(1, rx - 1), Math.round(h * 0.13))
  rect(c, shine, cx - rx + 1, Math.round(h * 0.28), 1, Math.round(h * 0.25))
  rect(c, '#000000', cx, Math.round(h * 0.22), 1, Math.round(h * 0.36))
  rect(c, '#ffffff', cx - 2, Math.round(h * 0.73))
  rect(c, '#ffffff', cx + 1, Math.round(h * 0.73))
  line(c, '#1d130e', cx - 1, Math.round(h * 0.83), cx - 4 + frame, h - 1)
  line(c, '#1d130e', cx + 1, Math.round(h * 0.83), cx + 4 - frame, h - 1)
}

function drawAnt(c: Ctx, frame: number) {
  for (let i = 0; i < 3; i++) {
    const step = (i + frame) % 2
    line(c, '#1d130e', 4, 4 + i * 2, 0, 3 + i * 3 + step)
    line(c, '#1d130e', 6, 4 + i * 2, 10, 4 + i * 3 - step)
  }
  oval(c, '#3a1d14', 5, 2, 2, 2)
  oval(c, '#54291a', 5, 6, 1, 1)
  oval(c, '#3a1d14', 5, 10, 2, 2)
  rect(c, '#ffffff', 4, 11)
  rect(c, '#ffffff', 6, 11)
  line(c, '#1d130e', 4, 12, 2 + frame, 13)
  line(c, '#1d130e', 6, 12, 8 - frame, 13)
}

function drawFly(c: Ctx, frame: number) {
  const wing = frame ? 'rgba(220,235,255,0.55)' : 'rgba(220,235,255,0.95)'
  oval(c, wing, 3, frame ? 6 : 4, 3, 2)
  oval(c, wing, 11, frame ? 6 : 4, 3, 2)
  oval(c, '#2b3140', 7, 6, 2, 4)
  rect(c, '#e0405a', 5, 9, 2, 2)
  rect(c, '#e0405a', 8, 9, 2, 2)
}

function drawToad(c: Ctx, frame: number) {
  oval(c, '#356e2a', 8, 9, 7, 4)
  oval(c, '#6fbf3f', 8, 8, 6, 4)
  oval(c, '#6fbf3f', 4, 4, 2, 2)
  oval(c, '#6fbf3f', 12, 4, 2, 2)
  rect(c, '#111111', 4, 3, 1, frame ? 1 : 2)
  rect(c, '#111111', 12, 3, 1, frame ? 1 : 2)
  rect(c, '#2a4a1a', 5, 9, 7, 1)
  oval(c, '#d8e88a', 8, 11, 3, 1 + frame)
}

function drawPlant(c: Ctx, sway: number) {
  for (let i = 0; i < 18; i++) {
    const x = 3 + noise(i + 7) * 11
    const y = 3 + noise(i + 70) * 7
    oval(c, ['#1f5c2c', '#2c7a3a', '#3f9a48'][i % 3], x + (y < 6 ? sway : 0), y, 2, 2)
  }
}

export function makeArt(scene: Phaser.Scene) {
  if (scene.textures.exists('patio')) return
  const set = (key: string, w: number, h: number, rate: number, draw: (c: Ctx, i: number) => void) => {
    const keys = [`${key}0`, `${key}1`]
    keys.forEach((k, i) => texture(scene, k, w, h, c => draw(c, i)))
    scene.anims.create({ key, frames: keys.map(k => ({ key: k })), frameRate: rate, repeat: -1 })
  }
  texture(scene, 'patio', 90, 180, drawPatio)
  texture(scene, 'px', 1, 1, c => rect(c, '#ffffff', 0, 0))
  texture(scene, 'splat', 13, 11, c => {
    oval(c, '#b7d94a', 6, 5, 4, 3)
    for (let i = 0; i < 10; i++) rect(c, '#9cc23a', noise(i) * 12, noise(i + 30) * 10, 2, 1)
  })
  texture(scene, 'swat', 15, 15, c => {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      line(c, '#ffffff', 7 + Math.cos(a) * 4, 7 + Math.sin(a) * 4, 7 + Math.cos(a) * 7, 7 + Math.sin(a) * 7)
    }
  })
  set('ant', 11, 14, 9, drawAnt)
  set('fly', 15, 12, 16, drawFly)
  set('roach', 13, 18, 10, (c, i) => drawCrawler(c, 13, 18, '#8a4a20', '#c9803f', i))
  set('beetle', 17, 19, 6, (c, i) => drawCrawler(c, 17, 19, '#2f4a9a', '#7f9ae8', i))
  set('queen', 29, 36, 5, (c, i) => {
    drawCrawler(c, 29, 36, '#7a2a3a', '#d0607a', i)
    rect(c, '#ffd23f', 10, 22, 9, 3)
    for (const x of [10, 14, 18]) rect(c, '#ffd23f', x, 25, 1, 2)
  })
  set('toad', 17, 14, 1.2, drawToad)
  set('plant', 17, 13, 1.3, drawPlant)
}

export function createPatio(scene: Phaser.Scene) {
  makeArt(scene)
  scene.add.image(0, 0, 'patio').setOrigin(0).setScale(PX)
  const plants = [[14, 118], [346, 250], [24, 372], [342, 470], [40, 556], [320, 556]]
  plants.forEach(([x, y], i) => {
    scene.add.sprite(x, y, 'plant0').setScale(PX).setDepth(y > 500 ? 6 : 1).play({ key: 'plant', startFrame: i % 2 })
  })
}
