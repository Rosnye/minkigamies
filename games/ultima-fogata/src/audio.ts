// Sonidos generados con Web Audio: no hay archivos de audio.
let ctx: AudioContext | undefined
export let muted = localStorage.getItem('fogata-muted') === '1'

export function toggleMute() {
  muted = !muted
  localStorage.setItem('fogata-muted', muted ? '1' : '0')
  return muted
}

function tone(from: number, to: number, seconds: number, type: OscillatorType, volume = 0.12, delay = 0) {
  if (muted) return
  ctx ??= new AudioContext()
  void ctx.resume()
  const start = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(from, start)
  osc.frequency.exponentialRampToValueAtTime(to, start + seconds)
  gain.gain.setValueAtTime(volume, start)
  gain.gain.exponentialRampToValueAtTime(0.001, start + seconds)
  osc.connect(gain).connect(ctx.destination)
  osc.start(start)
  osc.stop(start + seconds)
}

export const sfx = {
  pick: () => tone(440, 880, 0.1, 'triangle'),
  log: () => { tone(160, 60, 0.18, 'square'); tone(900, 300, 0.08, 'sawtooth', 0.05, 0.05) },
  eat: () => { tone(300, 200, 0.08, 'sine'); tone(350, 240, 0.08, 'sine', 0.12, 0.12) },
  shoo: () => tone(700, 200, 0.2, 'sawtooth', 0.08),
  growl: () => tone(110, 55, 0.5, 'sawtooth', 0.18),
  gust: () => tone(250, 90, 0.7, 'triangle', 0.1),
  dawn: () => [523, 659, 784].forEach((f, i) => tone(f, f, 0.25, 'triangle', 0.1, i * 0.15)),
  over: () => [392, 311, 233].forEach((f, i) => tone(f, f * 0.97, 0.4, 'sine', 0.14, i * 0.25)),
}
