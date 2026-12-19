// Todos los valores de dificultad. Cambia aquí para ajustar el juego.
export const CONFIG = {
  houseLife: 10,
  goalY: 532, // al llegar aquí el insecto entra a la casa
  doorX: 180,
  tapReach: 30, // tolerancia del dedo
  areaStep: 16, // radio que suma cada mejora de área
  waveBase: 8,
  waveGrowth: 2,
  spawnStart: 1.25, // segundos entre insectos
  spawnStep: 0.07,
  spawnMin: 0.16,
  hpEvery: 4, // cada tantas oleadas los insectos aguantan más
  speedPerWave: 0.05, // +5 % de velocidad por oleada
  bossEvery: 5,
  breakSeconds: 3,
  toadSeconds: 3.6,
  repairAmount: 3,
}

export type BugKind = 'ant' | 'fly' | 'roach' | 'beetle' | 'queen'
export type UpgradeId = 'force' | 'area' | 'toad' | 'repair'

export const BUGS: Record<BugKind, { hp: number; speed: number; damage: number; coins: number; first: number; weight: number }> = {
  ant: { hp: 1, speed: 42, damage: 1, coins: 2, first: 1, weight: 6 },
  fly: { hp: 1, speed: 72, damage: 1, coins: 3, first: 2, weight: 3 },
  roach: { hp: 3, speed: 50, damage: 2, coins: 6, first: 3, weight: 3 },
  beetle: { hp: 6, speed: 28, damage: 3, coins: 10, first: 6, weight: 2 },
  queen: { hp: 24, speed: 18, damage: 10, coins: 60, first: 99, weight: 0 },
}

export const UPGRADES: Record<UpgradeId, { cost: number; growth: number; max: number }> = {
  force: { cost: 40, growth: 2.2, max: 5 },
  area: { cost: 50, growth: 2, max: 3 },
  toad: { cost: 60, growth: 1.8, max: 5 },
  repair: { cost: 30, growth: 1.35, max: 99 },
}
