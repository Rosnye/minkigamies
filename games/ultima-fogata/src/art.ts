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

function line(c: Ctx, color: string, x1: number, y1: number, x2: number, y2: number, size = 1) {
  const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1)
  for (let i = 0; i <= steps; i++) rect(c, color, x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps, size, size)
}

// "Azar" repetible para que el bosque sea igual en cada partida.
const noise = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453
  return v - Math.floor(v)
}

function pine(c: Ctx, x: number, base: number, height: number, dark: string, light: string, lean = 0) {
  rect(c, '#2a1a14', x - 1, base - 3, 2, 4)
  for (let row = 0; row < height; row++) {
    const tier = (row % 6) / 6
    const half = Math.max(0, Math.round((row / height) * height * 0.28 + tier * 3 - 1))
    const shift = Math.round(lean * (1 - row / height))
    const y = base - height + row
    rect(c, dark, x - half + shift, y, half * 2 + 1, 1)
    if (row % 6 > 3) rect(c, light, x - half + shift, y, Math.ceil(half * 0.7), 1)
  }
}

function drawBackground(c: Ctx) {
  const sky = ['#070a1c', '#0b1028', '#111936', '#182345', '#213055']
  sky.forEach((color, i) => {
    rect(c, color, 0, i * 20, 90, 20)
    if (i) for (let x = 0; x < 90; x += 2) rect(c, color, x + (i % 2), i * 20 - 1)
  })
  for (let x = 0; x < 90; x++) {
    const ridge = Math.round(78 + Math.sin(x / 11) * 7 + Math.sin(x / 4) * 2)
    rect(c, '#1a2544', x, ridge, 1, 105 - ridge)
    rect(c, '#2b3a63', x, ridge)
  }
  for (let i = 0; i < 16; i++) pine(c, i * 6 + 1, 104, 22 + Math.floor(noise(i) * 14), '#12243a', '#172e47')

  rect(c, '#14261f', 0, 101, 90, 79)
  oval(c, '#1d3327', 45, 126, 42, 20)
  oval(c, '#2b3a2a', 45, 127, 26, 10)
  oval(c, '#3a3a29', 46, 128, 15, 5)
  for (let i = 0; i < 260; i++) {
    const x = Math.floor(noise(i + 3) * 90)
    const y = 104 + Math.floor(noise(i + 500) * 74)
    rect(c, i % 3 ? '#27452f' : '#0e1b17', x, y, 1, i % 5 ? 1 : 2)
  }
  for (let i = 0; i < 14; i++) {
    const x = Math.floor(noise(i + 40) * 90)
    const y = 134 + Math.floor(noise(i + 90) * 10)
    rect(c, i % 2 ? '#e8d46a' : '#c9d6ee', x, y)
    rect(c, '#2f5c38', x, y + 1)
  }

  for (let i = 0; i < 4; i++) {
    pine(c, i * 5 - 1, 110 + (i % 2) * 4, 56 - i * 5, '#0a1915', '#102620')
    pine(c, 91 - i * 5, 110 + (i % 2) * 4, 52 - i * 4, '#0a1915', '#102620')
  }

  // tienda
  for (let y = 0; y <= 25; y++) {
    const half = Math.round(y * 0.62)
    rect(c, '#c25b3f', 27 - half, 87 + y, half * 2 + 1, 1)
    rect(c, '#8f3d2c', 27 + Math.round(half * 0.35), 87 + y, Math.round(half * 0.65) + 1, 1)
    rect(c, '#e37a54', 27 - half, 87 + y, 2, 1)
    if (y > 10) rect(c, '#2a100e', 27 - Math.round((y - 10) * 0.45), 87 + y, Math.round((y - 10) * 0.9) + 1, 1)
  }
  line(c, '#d9c7a0', 27, 87, 27, 84)
  line(c, '#8a7a5a', 11, 112, 6, 116)

  // tronco donde se sienta el campista
  rect(c, '#5c3b22', 60, 120, 23, 6)
  rect(c, '#7a5030', 60, 120, 23, 2)
  for (let x = 63; x < 82; x += 5) rect(c, '#3d2616', x, 123, 3, 1)
  oval(c, '#c9975f', 82, 123, 2, 3)
  rect(c, '#8a5a33', 82, 122, 1, 3)

  // piedras y leños de la fogata
  for (let i = 0; i < 7; i++) {
    const x = 37 + i * 3
    const y = 127 + Math.round(Math.sin((i / 6) * Math.PI) * 2)
    rect(c, '#6d7480', x, y, 3, 2)
    rect(c, '#9aa3b0', x, y, 2, 1)
  }
  line(c, '#6b4226', 39, 126, 50, 122, 2)
  line(c, '#8a5a33', 39, 122, 50, 126, 2)
}

// El campista: dos cuadros para respirar y uno para parpadear.
function drawCamper(c: Ctx, breathe: number, blink: boolean) {
  const b = breathe
  rect(c, '#1b1b22', 2, 33, 7, 3)
  line(c, '#34455e', 6, 25, 4, 31, 4)
  rect(c, '#34455e', 6, 24, 14, 5)
  rect(c, '#46597a', 6, 24, 14, 1)
  rect(c, '#2e6e5e', 13, 14 + b, 12, 12 - b)
  rect(c, '#3f8f7a', 13, 14 + b, 8, 11 - b)
  rect(c, '#d9534f', 14, 13 + b, 9, 2)
  line(c, '#357a68', 16, 17 + b, 8, 21, 3)
  rect(c, '#f0c29a', 5, 20, 3, 3)
  rect(c, '#f0c29a', 12, 4 + b, 10, 9)
  rect(c, '#d99e76', 20, 6 + b, 2, 7)
  rect(c, '#d9a21b', 12, 1 + b, 11, 4)
  rect(c, '#f2c53d', 13, 1 + b, 6, 1)
  rect(c, '#b3820f', 11, 5 + b, 13, 1)
  rect(c, '#d9a21b', 16, b, 3, 1)
  rect(c, '#7a4a2a', 21, 6 + b, 2, 4)
  rect(c, '#1b1b22', 13, 8 + b + (blink ? 1 : 0), 2, blink ? 1 : 2)
  rect(c, '#1b1b22', 17, 8 + b + (blink ? 1 : 0), 2, blink ? 1 : 2)
  rect(c, '#c4785a', 14, 11 + b, 3, 1)
}

// Llama: perfil que se ondula distinto en cada cuadro.
function drawFlame(c: Ctx, w: number, h: number, frame: number, frames: number) {
  const phase = (frame / frames) * Math.PI * 2
  const layers = [['#c22f1d', 1], ['#f2701d', 0.76], ['#ffc02e', 0.52], ['#fff3b0', 0.28]] as const
  for (const [color, size] of layers) {
    const height = Math.round((h - 2) * (size * 0.7 + 0.3))
    for (let i = 0; i < height; i++) {
      const t = i / height
      const half = (w / 2 - 1) * size * Math.sin(Math.PI * (0.22 + t * 0.78)) * (1 + 0.18 * Math.sin(phase * 2 + i * 0.9))
      const sway = Math.sin(phase + i * 0.55) * t * 2
      if (half >= 0.3) rect(c, color, w / 2 - half + sway, h - 1 - i, Math.max(1, half * 2), 1)
    }
  }
  for (let i = 0; i < 3; i++) {
    const rise = (frame / frames + i / 3) % 1
    rect(c, i ? '#ff9a2e' : '#ffd86b', w / 2 + Math.sin(phase + i * 2) * (w / 3), h * (0.55 - rise * 0.55))
  }
}

function drawBear(c: Ctx, step: number) {
  oval(c, '#5e3d27', 6, 8, 4, 4)
  oval(c, '#5e3d27', 22, 8, 4, 4)
  oval(c, '#c49a72', 6, 8, 1, 1)
  oval(c, '#c49a72', 22, 8, 1, 1)
  oval(c, '#7a5236', 14, 23, 12, 10)
  oval(c, '#7a5236', 14, 13, 10, 9)
  oval(c, '#8d6343', 12, 10, 6, 4)
  oval(c, '#c49a72', 14, 17, 4, 3)
  rect(c, '#111111', 13, 15, 3, 2)
  rect(c, '#111111', 14, 18, 1, 2)
  rect(c, '#111111', 9, 11, 2, 2)
  rect(c, '#111111', 18, 11, 2, 2)
  rect(c, '#ffffff', 9, 11)
  rect(c, '#ffffff', 18, 11)
  rect(c, '#5e3d27', 3, 30 - step, 8, 4)
  rect(c, '#5e3d27', 18, 29 + step, 8, 4)
  for (const x of [4, 7, 19, 22]) rect(c, '#e8dcc0', x, x < 14 ? 33 - step : 32 + step)
}

function drawBat(c: Ctx, up: boolean) {
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const lift = up ? -Math.round(i * 0.7) : Math.round(i * 0.45)
      rect(c, '#7b55a0', 9 + side * (2 + i), 5 + lift, 1, 5 - Math.floor(i / 2))
      rect(c, '#4c3468', 9 + side * (2 + i), 5 + lift)
    }
  }
  oval(c, '#4c3468', 9, 7, 2, 3)
  rect(c, '#4c3468', 7, 2, 1, 3)
  rect(c, '#4c3468', 11, 2, 1, 3)
  rect(c, '#ff5050', 8, 6)
  rect(c, '#ff5050', 10, 6)
}

function drawSnake(c: Ctx, phase: number) {
  for (let x = 1; x < 17; x++) {
    const y = 7 + Math.round(Math.sin(x / 2.2 + phase) * 2.4)
    rect(c, x % 3 ? '#8fbf3f' : '#d8c94a', x, y, 1, x < 4 ? 2 : 3)
  }
  rect(c, '#8fbf3f', 16, 6, 5, 4)
  rect(c, '#111111', 19, 7)
  if (phase < 1) rect(c, '#ff4060', 21, 9, 2, 1)
}

function drawMosquitoes(c: Ctx, frame: number) {
  ;[[3, 5], [9, 3], [12, 8], [6, 9]].forEach(([x, y], i) => {
    const dy = (frame + i) % 2
    rect(c, '#dfe7f5', x - 1, y + dy - 1 + dy)
    rect(c, '#dfe7f5', x + 1, y + dy - 1 + dy)
    rect(c, '#05070d', x, y + dy, 1, 2)
  })
}

// Arbusto y hierba: la punta se desplaza en el segundo cuadro (viento).
function drawBush(c: Ctx, sway: number) {
  for (let i = 0; i < 26; i++) {
    const x = 3 + noise(i + 7) * 16
    const y = 3 + noise(i + 70) * 9
    oval(c, ['#1c4a2c', '#26603a', '#34794a'][i % 3], x + (y < 7 ? sway : 0), y, 3, 2)
  }
  for (let i = 0; i < 4; i++) rect(c, '#e0405a', 5 + i * 4 + sway, 4 + ((i * 3) % 6))
}

function drawGrass(c: Ctx, sway: number) {
  for (let i = 0; i < 9; i++) {
    const x = 2 + i
    const top = 1 + Math.floor(noise(i + 11) * 5)
    line(c, i % 2 ? '#3f7a45' : '#2c5c36', x, 11, x + (i - 4) * 0.7 + sway, top)
  }
}

function drawFern(c: Ctx, sway: number) {
  for (let f = -2; f <= 2; f++) {
    for (let i = 0; i < 11; i++) {
      const x = 14 + f * i * 0.75 + (i > 5 ? sway : 0)
      const y = 17 - i * (1.45 - Math.abs(f) * 0.28) + (i * i) / 22
      rect(c, '#2f6e42', x, y, 1, 2)
      if (i % 2) rect(c, '#48945a', x - 2, y, 5, 1)
    }
  }
}

export function makeArt(scene: Phaser.Scene) {
  if (scene.textures.exists('bg')) return
  const anim = (key: string, textures: string[], frameRate: number) =>
    scene.anims.create({ key, frames: textures.map(t => ({ key: t })), frameRate, repeat: -1 })
  const set = (key: string, n: number, w: number, h: number, rate: number, draw: (c: Ctx, i: number) => void) => {
    const keys = Array.from({ length: n }, (_, i) => `${key}${i}`)
    keys.forEach((k, i) => texture(scene, k, w, h, c => draw(c, i)))
    anim(key, keys, rate)
  }

  texture(scene, 'bg', 90, 180, drawBackground)
  texture(scene, 'px', 1, 1, c => rect(c, '#ffffff', 0, 0))
  texture(scene, 'drop', 2, 5, c => line(c, '#9cc4ff', 1, 0, 0, 4))
  texture(scene, 'glow', 32, 32, c => {
    for (let r = 15; r > 2; r -= 3) oval(c, 'rgba(255,255,255,0.16)', 16, 16, r, r)
  })
  texture(scene, 'moon', 11, 11, c => {
    oval(c, '#fdf1d6', 5, 5, 5, 5)
    oval(c, '#e0d3b0', 3, 4, 1, 1)
    oval(c, '#e0d3b0', 7, 7, 1, 1)
  })
  texture(scene, 'umbrella', 34, 30, c => {
    line(c, '#9a9a9a', 17, 6, 13, 29)
    for (let y = 0; y < 12; y++) {
      const half = Math.round(16 * Math.sqrt(1 - ((11 - y) / 12) ** 2))
      rect(c, '#3b6fd1', 17 - half, y + 1, half * 2, 1)
      rect(c, '#5c8ee8', 17 - half, y + 1, Math.ceil(half * 0.6), 1)
    }
    for (let x = 1; x < 34; x += 6) rect(c, '#274c96', x, 13, 3, 1)
    rect(c, '#dddddd', 17, 0)
  })

  texture(scene, 'camper0', 28, 36, c => drawCamper(c, 0, false))
  texture(scene, 'camper1', 28, 36, c => drawCamper(c, 1, false))
  texture(scene, 'camper2', 28, 36, c => drawCamper(c, 0, true))
  scene.anims.create({
    key: 'camper', repeat: -1,
    frames: [['camper0', 900], ['camper1', 900], ['camper0', 900], ['camper1', 900], ['camper2', 140]]
      .map(([key, duration]) => ({ key: key as string, duration: duration as number })),
    frameRate: 1000,
  })

  ;[[10, 12], [14, 19], [18, 27]].forEach(([w, h], size) =>
    set(`flame${size}-`, 8, w, h, 11, (c, i) => drawFlame(c, w, h, i, 8)))
  set('bear', 2, 28, 34, 3, (c, i) => drawBear(c, i))
  set('bat', 2, 19, 13, 9, (c, i) => drawBat(c, i === 0))
  set('snake', 4, 23, 13, 8, (c, i) => drawSnake(c, (i * Math.PI) / 2))
  set('mosquito', 2, 16, 13, 14, (c, i) => drawMosquitoes(c, i))
  set('bush', 2, 23, 15, 1.4, (c, i) => drawBush(c, i))
  set('grass', 2, 13, 12, 2, (c, i) => drawGrass(c, i))
  set('fern', 2, 29, 20, 1.2, (c, i) => drawFern(c, i))
}

const plant = (scene: Phaser.Scene, key: string, x: number, y: number, frame: number, flip = false) =>
  scene.add.sprite(x, y, `${key}0`).setOrigin(0.5, 1).setScale(PX).setFlipX(flip)
    .play({ key, startFrame: frame % 2, delay: frame * 230 })

// Escenario completo: bosque, estrellas, luciérnagas, follaje, campista y fogata.
export function createCamp(scene: Phaser.Scene) {
  makeArt(scene)
  scene.add.image(0, 0, 'bg').setOrigin(0).setScale(PX)

  for (let i = 0; i < 38; i++) {
    const star = scene.add.image(Math.floor(noise(i + 1) * 90) * PX, Math.floor(noise(i + 200) * 62) * PX, 'px')
      .setOrigin(0).setScale(i % 7 ? PX / 2 : PX)
    scene.tweens.add({ targets: star, alpha: 0.15, duration: 700 + noise(i) * 1500, yoyo: true, repeat: -1 })
  }

  plant(scene, 'bush', 196, 420, 1)
  plant(scene, 'bush', 340, 452, 0, true)
  plant(scene, 'fern', 20, 512, 0)
  plant(scene, 'grass', 176, 452, 1)
  plant(scene, 'grass', 344, 532, 1, true)

  const glow = scene.add.image(180, 500, 'glow').setTint(0xff9a3c).setBlendMode('ADD')
  const camper = scene.add.sprite(216, 370, 'camper0').setOrigin(0).setScale(PX).play('camper')
  const smoke = scene.add.particles(180, 450, 'px', {
    speedY: { min: -46, max: -24 }, speedX: { min: -8, max: 16 }, lifespan: 2600, frequency: 260,
    scale: { start: PX, end: PX * 2.5 }, alpha: { start: 0.22, end: 0 }, tint: 0x8c93a8,
  })
  const flame = scene.add.sprite(180, 508, 'flame1-0').setOrigin(0.5, 1).setScale(PX).play('flame1-')
  const sparks = scene.add.particles(180, 478, 'px', {
    speedY: { min: -120, max: -45 }, speedX: { min: -30, max: 30 }, lifespan: { min: 500, max: 1300 }, frequency: 90,
    scale: PX, alpha: { start: 1, end: 0 }, tint: [0xffe08a, 0xff8a2b, 0xe0481f],
  })

  // follaje en primer plano
  plant(scene, 'fern', 4, 590, 1).setDepth(6)
  plant(scene, 'fern', 356, 588, 0, true).setDepth(6)
  plant(scene, 'bush', 40, 596, 2).setDepth(6)
  plant(scene, 'bush', 318, 598, 1, true).setDepth(6)
  for (let i = 0; i < 7; i++) plant(scene, 'grass', 76 + i * 36, 584 + (i % 2) * 8, i).setDepth(6)

  scene.add.particles(0, 0, 'px', {
    x: { min: 10, max: W - 10 }, y: { min: 300, max: 560 }, speedX: { min: -14, max: 14 }, speedY: { min: -14, max: 8 },
    lifespan: 2800, frequency: 420, scale: PX, tint: 0xd8ff7a, blendMode: 'ADD',
    alpha: { onEmit: () => 0, onUpdate: (_p, _k, t) => Math.abs(Math.sin(t * Math.PI * 3)) * (1 - t) },
  }).setDepth(7)

  // heat va de 0 (apagado) a 1
  function setFire(heat: number) {
    const size = heat > 0.62 ? 2 : heat > 0.3 ? 1 : 0
    flame.setVisible(heat > 0).play(`flame${size}-`, true)
    glow.setScale(4 + Math.round(heat * 9)).setAlpha(0.12 + heat * 0.4 + Math.sin(scene.time.now / 90) * 0.02)
    sparks.emitting = heat > 0.15
    smoke.emitting = true
  }
  setFire(0.7)

  return { camper, setFire, burst: () => sparks.explode(18) }
}
