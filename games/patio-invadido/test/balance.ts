// Simula partidas: sin tocar se pierde pronto; tocando con atención se avanzan varias oleadas.
import { createGame } from '../src/state.ts'

function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

// reaction = segundos entre un toque y el siguiente
function play(seed: number, reaction: number | null) {
  const game = createGame(seeded(seed))
  const { s } = game
  let wait = 0
  let seconds = 0
  while (!s.over && seconds < 1500) {
    game.update(0.05)
    seconds += 0.05
    if (reaction === null || (wait -= 0.05) > 0) continue
    wait = reaction
    if (s.life <= 6) game.buy('repair')
    for (const id of ['force', 'toad', 'area'] as const) game.buy(id)
    const bug = [...s.bugs].filter(b => b.y > 60).sort((a, b) => b.y - a.y)[0]
    if (bug) game.tap(bug.x, bug.y)
  }
  return { wave: s.wave - (s.over ? 1 : 0), seconds }
}

function average(reaction: number | null) {
  const runs = Array.from({ length: 100 }, (_, i) => play(i + 1, reaction))
  const mean = (f: (r: (typeof runs)[number]) => number) => Math.round(runs.reduce((a, r) => a + f(r), 0) / runs.length)
  return { wave: mean(r => r.wave), seconds: mean(r => r.seconds) }
}

const idle = average(null)
const slow = average(0.45)
const fast = average(0.22)
console.log(JSON.stringify({ idle, slow, fast }))

if (idle.wave > 1) throw new Error('Sin tocar no se debe avanzar')
if (slow.wave < 4) throw new Error('Cuesta demasiado avanzar')
if (fast.seconds >= 1500) throw new Error('Jugando bien nunca se pierde')
