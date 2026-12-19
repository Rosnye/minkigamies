// Reglas del juego, sin nada gráfico, para poder probarlas por separado.
import { CONFIG as C, BUGS, UPGRADES, type BugKind, type UpgradeId } from './config.ts'

export interface Bug { id: number; kind: BugKind; x: number; y: number; hp: number; maxHp: number; phase: number }
export type GameEvent =
  | { type: 'spawn'; bug: Bug }
  | { type: 'hit'; bug: Bug }
  | { type: 'kill'; bug: Bug }
  | { type: 'enter'; bug: Bug }
  | { type: 'toad'; bug: Bug }
  | { type: 'wave'; wave: number; boss: boolean }
  | { type: 'over' }

export function createGame(random: () => number = Math.random) {
  const s = {
    life: C.houseLife, coins: 0, wave: 0, over: false, kills: 0,
    bugs: [] as Bug[],
    levels: { force: 0, area: 0, toad: 0, repair: 0 } as Record<UpgradeId, number>,
  }
  let nextId = 1
  let queue: BugKind[] = []
  let spawnIn = 0
  let breakLeft = 1
  let toadIn = C.toadSeconds
  let events: GameEvent[] = []
  const flush = () => { const out = events; events = []; return out }

  function startWave() {
    s.wave++
    const pool = (Object.keys(BUGS) as BugKind[]).filter(k => BUGS[k].first <= s.wave)
    const total = pool.reduce((sum, k) => sum + BUGS[k].weight, 0)
    queue = Array.from({ length: C.waveBase + C.waveGrowth * (s.wave - 1) }, () => {
      let pick = random() * total
      return pool.find(k => (pick -= BUGS[k].weight) < 0) ?? 'ant'
    })
    const boss = s.wave % C.bossEvery === 0
    if (boss) queue.push('queen')
    events.push({ type: 'wave', wave: s.wave, boss })
  }

  function spawn(kind: BugKind) {
    const hp = BUGS[kind].hp * (1 + Math.floor((s.wave - 1) / C.hpEvery))
    const fromSide = random() < 0.3 && kind !== 'queen'
    const x = fromSide ? (random() < 0.5 ? -10 : 370) : 30 + random() * 300
    const y = fromSide ? 90 + random() * 220 : 40
    const bug = { id: nextId++, kind, x, y, hp, maxHp: hp, phase: random() * 6 }
    s.bugs.push(bug)
    events.push({ type: 'spawn', bug })
  }

  function hurt(bug: Bug, damage: number) {
    bug.hp -= damage
    if (bug.hp > 0) return void events.push({ type: 'hit', bug })
    s.bugs.splice(s.bugs.indexOf(bug), 1)
    s.coins += BUGS[bug.kind].coins
    s.kills++
    events.push({ type: 'kill', bug })
  }

  function move(bug: Bug, dt: number) {
    const speed = BUGS[bug.kind].speed * (1 + C.speedPerWave * (s.wave - 1))
    bug.phase += dt * 5
    // Cuanto más cerca de la casa, más se dirigen a la puerta.
    const pull = Math.max(0, (bug.y - 260) / (C.goalY - 260))
    const wiggle = bug.kind === 'fly' ? Math.cos(bug.phase) * 90 : Math.sin(bug.phase) * 14
    const inward = bug.x < 24 ? speed : bug.x > 336 ? -speed : 0
    bug.x += (wiggle + inward + (C.doorX - bug.x) * pull * 0.9) * dt
    bug.y += speed * dt
  }

  function update(dt: number): GameEvent[] {
    if (s.over) return []
    if (!queue.length && !s.bugs.length) {
      if ((breakLeft -= dt) <= 0) { startWave(); breakLeft = C.breakSeconds; spawnIn = 0.6 }
    } else if (queue.length && (spawnIn -= dt) <= 0) {
      spawnIn = Math.max(C.spawnMin, C.spawnStart - C.spawnStep * (s.wave - 1))
      spawn(queue.shift()!)
    }

    for (const bug of [...s.bugs]) {
      move(bug, dt)
      if (bug.y < C.goalY) continue
      s.bugs.splice(s.bugs.indexOf(bug), 1)
      s.life = Math.max(0, s.life - BUGS[bug.kind].damage)
      events.push({ type: 'enter', bug })
    }

    if (s.levels.toad && (toadIn -= dt) <= 0) {
      // el sapo ataca al insecto más cercano a la puerta
      const target = [...s.bugs].filter(b => b.y > 260).sort((a, b) => b.y - a.y)[0]
      if (target) {
        toadIn = C.toadSeconds / s.levels.toad
        events.push({ type: 'toad', bug: target })
        hurt(target, 1 + s.levels.force)
      }
    }

    if (s.life <= 0) { s.over = true; events.push({ type: 'over' }) }
    return flush()
  }

  const reach = () => C.tapReach + s.levels.area * C.areaStep

  // Sin mejora de área se golpea solo al insecto más cercano al dedo.
  function tap(x: number, y: number): GameEvent[] {
    if (s.over) return []
    const near = s.bugs
      .map(bug => ({ bug, d: Math.hypot(bug.x - x, bug.y - y) - (bug.kind === 'queen' ? 24 : 0) }))
      .filter(n => n.d <= reach())
      .sort((a, b) => a.d - b.d)
    for (const { bug } of s.levels.area ? near : near.slice(0, 1)) hurt(bug, 1 + s.levels.force)
    return flush()
  }

  const cost = (id: UpgradeId) => Math.round(UPGRADES[id].cost * UPGRADES[id].growth ** s.levels[id])

  function buy(id: UpgradeId) {
    if (s.over || s.coins < cost(id) || s.levels[id] >= UPGRADES[id].max) return false
    if (id === 'repair') {
      if (s.life >= C.houseLife) return false
      s.coins -= cost(id)
      s.life = Math.min(C.houseLife, s.life + C.repairAmount)
    } else s.coins -= cost(id)
    s.levels[id]++
    return true
  }

  return { s, update, tap, buy, cost, reach }
}

export type Game = ReturnType<typeof createGame>
