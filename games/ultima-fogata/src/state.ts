// Reglas del juego, sin nada gráfico, para poder probarlas por separado.
import { CONFIG as C, SHOP, THREATS, MOSQUITO_DRAIN, type ItemId, type ThreatKind } from './config.ts'

export interface Run {
  day: number
  money: number
  inv: Record<ItemId, number>
  health: number
  hunger: number
  thirst: number
}
export interface Threat { id: number; kind: ThreatKind; left: number; hits: number }
export type Cause = 'cold' | 'hunger' | 'thirst' | 'health'
export type Action = 'log' | 'eat' | 'drink' | 'spray' | 'umbrella'
export type GameEvent =
  | { type: 'spawn'; threat: Threat }
  | { type: 'remove'; threat: Threat; beaten: boolean }
  | { type: 'hurt'; kind: ThreatKind }
  | { type: 'dawn'; pay: number }
  | { type: 'over'; cause: Cause }

const clamp = (v: number) => Math.max(0, Math.min(100, v))

export const createRun = (): Run => ({
  day: 1, money: C.startMoney, inv: { ...C.startInv }, health: 100, hunger: 80, thirst: 80,
})

export function buy(run: Run, id: ItemId) {
  const item = SHOP.find(i => i.id === id)!
  const max = id === 'umbrella' ? 1 : C.maxStack
  if (run.money < item.price || run.inv[id] >= max) return false
  run.money -= item.price
  run.inv[id] = Math.min(max, run.inv[id] + item.amount)
  return true
}

export function createNight(run: Run, random: () => number = Math.random) {
  const s = { fire: 70, warmth: 100, time: 0, over: false, umbrellaOpen: false, threats: [] as Threat[] }
  let nextId = 1
  let events: GameEvent[] = []
  const delay = (kind: ThreatKind) =>
    (THREATS[kind].every * (0.6 + random() * 0.8)) / (1 + C.threatPerNight * (run.day - 1))
  const timers = new Map(
    (Object.keys(THREATS) as ThreatKind[])
      .filter(kind => run.day >= THREATS[kind].first)
      .map(kind => [kind, delay(kind) * 0.7]),
  )

  const flush = () => { const out = events; events = []; return out }
  const find = (kind: ThreatKind) => s.threats.find(t => t.kind === kind)

  function remove(threat: Threat, beaten: boolean) {
    s.threats.splice(s.threats.indexOf(threat), 1)
    events.push({ type: 'remove', threat, beaten })
  }

  function update(dt: number): GameEvent[] {
    if (s.over) return []

    s.fire = clamp(s.fire - C.fireDecay * (1 + C.fireDecayPerNight * (run.day - 1)) * dt)
    const heat = s.fire >= C.warmthLine ? C.warmthGain : -(C.warmthLine - s.fire) * C.warmthLoss
    s.warmth = clamp(s.warmth + heat * dt)
    run.hunger = clamp(run.hunger - C.hungerDecay * dt)
    run.thirst = clamp(run.thirst - C.thirstDecay * dt)

    if (find('mosquito')) run.health = clamp(run.health - MOSQUITO_DRAIN * dt)
    if (find('rain') && !s.umbrellaOpen) {
      s.fire = clamp(s.fire - C.rainFire * dt)
      s.warmth = clamp(s.warmth - (C.rainWarmth + Math.max(0, heat)) * dt)
    }

    for (const threat of [...s.threats]) {
      threat.left -= dt
      if (threat.left > 0) continue
      remove(threat, false)
      const { damage } = THREATS[threat.kind]
      if (!damage) continue
      run.health = clamp(run.health - damage)
      events.push({ type: 'hurt', kind: threat.kind })
    }

    for (const [kind, left] of timers) {
      if (left - dt > 0) { timers.set(kind, left - dt); continue }
      timers.set(kind, delay(kind))
      if (find(kind)) continue
      const threat = { id: nextId++, kind, left: THREATS[kind].patience, hits: THREATS[kind].hits }
      s.threats.push(threat)
      events.push({ type: 'spawn', threat })
    }

    s.time += dt
    const cause: Cause | undefined =
      s.warmth <= 0 ? 'cold' : run.hunger <= 0 ? 'hunger' : run.thirst <= 0 ? 'thirst' : run.health <= 0 ? 'health' : undefined
    if (cause) {
      s.over = true
      events.push({ type: 'over', cause })
    } else if (s.time >= C.nightSeconds) {
      s.over = true
      const pay = C.reward + C.rewardPerDay * run.day
      run.money += pay
      run.health = clamp(run.health + C.dayHeal)
      run.day++
      events.push({ type: 'dawn', pay })
    }
    return flush()
  }

  // Tocar un animal. Serpiente y oso gastan una piedra por golpe.
  function hit(id: number): { ok: boolean; events: GameEvent[] } {
    const threat = s.threats.find(t => t.id === id)
    if (!threat || s.over || !threat.hits) return { ok: false, events: [] }
    if (threat.kind !== 'bat') {
      if (run.inv.rocks <= 0) return { ok: false, events: [] }
      run.inv.rocks--
    }
    if (--threat.hits === 0) remove(threat, true)
    return { ok: true, events: flush() }
  }

  // Devuelve un mensaje si la acción no se puede hacer.
  function use(action: Action): { error?: string; events: GameEvent[] } {
    const fail = (error: string) => ({ error, events: [] })
    if (s.over) return fail('')
    if (action === 'umbrella') {
      if (!run.inv.umbrella) return fail('No tienes paraguas')
      s.umbrellaOpen = !s.umbrellaOpen
      return { events: [] }
    }
    if (action === 'log') {
      if (!run.inv.wood) return fail('No te queda leña')
      run.inv.wood--
      s.fire = clamp(s.fire + C.logFire)
    } else if (action === 'spray') {
      if (!run.inv.spray) return fail('No te queda repelente')
      const mosquito = find('mosquito')
      if (!mosquito) return fail('No hay mosquitos')
      run.inv.spray--
      remove(mosquito, true)
    } else {
      if (s.umbrellaOpen) return fail('Cierra el paraguas primero')
      if (action === 'eat') {
        if (!run.inv.food) return fail('No te queda comida')
        if (s.fire < C.cookMinFire) return fail('Aviva el fuego para cocinar')
        run.inv.food--
        run.hunger = clamp(run.hunger + C.foodHunger)
      } else {
        if (!run.inv.water) return fail('No te queda agua')
        run.inv.water--
        run.thirst = clamp(run.thirst + C.waterThirst)
      }
    }
    return { events: flush() }
  }

  return { s, run, update, hit, use }
}

export type Night = ReturnType<typeof createNight>
