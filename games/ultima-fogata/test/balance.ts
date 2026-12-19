// Simula partidas: sin tocar nada se pierde pronto; jugando con atención se avanzan varias noches.
import { buy, createNight, createRun, type Run } from '../src/state.ts'
import type { ItemId } from '../src/config.ts'

function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

function shop(run: Run) {
  if (run.day >= 2) buy(run, 'umbrella')
  const wanted: [ItemId, number][] = [['water', 3], ['food', 2], ['wood', 7], ['spray', 3], ['rocks', 8], ['water', 5], ['food', 3], ['wood', 10]]
  for (const [id, amount] of wanted) while (run.inv[id] < amount && buy(run, id));
}

// reaction = segundos entre una acción del jugador y la siguiente
function play(seed: number, reaction: number | null) {
  const random = seeded(seed)
  const run = createRun()
  let cause = ''
  while (!cause && run.day <= 30) {
    if (reaction !== null) shop(run)
    const night = createNight(run, random)
    const { s } = night
    let wait = 0
    while (!s.over) {
      for (const e of night.update(0.1)) if (e.type === 'over') cause = e.cause
      if (reaction === null || (wait -= 0.1) > 0) continue
      wait = reaction
      const has = (k: string) => s.threats.find(t => t.kind === k)
      const animal = has('snake') ?? has('bear') ?? has('bat')
      if (!!has('rain') !== s.umbrellaOpen && run.inv.umbrella) night.use('umbrella')
      else if (has('mosquito') && run.inv.spray) night.use('spray')
      else if (animal && (animal.kind === 'bat' || run.inv.rocks)) night.hit(animal.id)
      else if (s.fire < 60 && run.inv.wood) night.use('log')
      else if (run.thirst < 55 && run.inv.water) night.use('drink')
      else if (run.hunger < 55 && run.inv.food) night.use('eat')
    }
  }
  return { days: run.day - 1, cause }
}

function average(reaction: number | null) {
  const runs = Array.from({ length: 200 }, (_, i) => play(i + 1, reaction))
  const causes: Record<string, number> = {}
  for (const r of runs) causes[r.cause || 'vivo'] = (causes[r.cause || 'vivo'] ?? 0) + 1
  return { days: Number((runs.reduce((a, r) => a + r.days, 0) / runs.length).toFixed(1)), causes }
}

const idle = average(null)
const slow = average(1.3)
const fast = average(0.6)
console.log(JSON.stringify({ idle, slow, fast }))

if (idle.days > 0) throw new Error('Sin jugar no se debe pasar la primera noche')
if (fast.days < 4) throw new Error('Jugando bien cuesta demasiado avanzar')
if (fast.days >= 29) throw new Error('Jugando bien nunca se pierde')
