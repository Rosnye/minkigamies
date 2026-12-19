// Todos los valores de dificultad. Cambia aquí para ajustar el juego.
export const CONFIG = {
  nightSeconds: 60,
  startMoney: 30,
  startInv: { wood: 5, food: 2, water: 2, spray: 2, rocks: 4, umbrella: 0 },
  maxStack: 20,
  fireDecay: 2.6, // por segundo en la noche 1
  fireDecayPerNight: 0.08,
  logFire: 28,
  warmthLine: 35, // bajo este fuego pierdes calor
  warmthGain: 4,
  warmthLoss: 0.15,
  hungerDecay: 1.0,
  thirstDecay: 1.3,
  foodHunger: 35,
  waterThirst: 40,
  cookMinFire: 20,
  dayHeal: 25,
  reward: 70,
  rewardPerDay: 5,
  threatPerNight: 0.12, // cada noche llegan más seguido
  rainFire: 3,
  rainWarmth: 2,
}

export type ItemId = keyof typeof CONFIG.startInv
export type ThreatKind = 'mosquito' | 'bat' | 'snake' | 'rain' | 'bear'

export const SHOP: { id: ItemId; name: string; info: string; price: number; amount: number }[] = [
  { id: 'wood', name: 'Leña x3', info: 'Aviva el fuego', price: 10, amount: 3 },
  { id: 'food', name: 'Lata de comida', info: 'Quita el hambre', price: 8, amount: 1 },
  { id: 'water', name: 'Botella de agua', info: 'Quita la sed', price: 5, amount: 1 },
  { id: 'spray', name: 'Repelente x3', info: 'Contra mosquitos', price: 12, amount: 3 },
  { id: 'rocks', name: 'Piedras x5', info: 'Para la resortera', price: 8, amount: 5 },
  { id: 'umbrella', name: 'Paraguas', info: 'Contra la lluvia', price: 30, amount: 1 },
]

// first: noche en la que aparece · every: segundos entre apariciones · patience: cuánto espera
export const THREATS: Record<ThreatKind, { first: number; every: number; patience: number; damage: number; hits: number }> = {
  mosquito: { first: 1, every: 17, patience: 8, damage: 0, hits: 0 },
  bat: { first: 1, every: 9, patience: 4, damage: 10, hits: 1 },
  snake: { first: 2, every: 19, patience: 5, damage: 20, hits: 1 },
  rain: { first: 2, every: 30, patience: 12, damage: 0, hits: 0 },
  bear: { first: 3, every: 34, patience: 8, damage: 35, hits: 3 },
}
export const MOSQUITO_DRAIN = 2.5
