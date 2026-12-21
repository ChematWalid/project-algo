import { createId, type ClauseItem, type Problem, type WishItem } from "@/domain/problem"

export type RandomSettings = {
  serviceCount: number
  seed: number
}

const BUDGET_SHARE = 0.4
const WANTED_SERVICE_SHARE = 0.7
const MIN_COST = 10
const MAX_COST = 100
const MAX_SINGLE_POINTS = 20
const MAX_LINKED_POINTS = 10

type Random = () => number

function seededRandom(seed: number): Random {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function between(random: Random, low: number, high: number): number {
  return low + Math.floor(random() * (high - low + 1))
}

function pick(random: Random, names: string[], count: number): string[] {
  const pool = [...names]
  const chosen: string[] = []
  while (chosen.length < count && pool.length > 0) chosen.push(pool.splice(between(random, 0, pool.length - 1), 1)[0])
  return chosen
}

function randomRule(random: Random, names: string[]): ClauseItem {
  const roll = random()
  const [a, b, c] = pick(random, names, 3)
  if (roll < 0.55 || c === undefined) return { id: createId(), ifNames: [a], thenNames: [b] }
  if (roll < 0.85) return { id: createId(), ifNames: [a, b], thenNames: [] }
  if (roll < 0.95) return { id: createId(), ifNames: [a, b], thenNames: [c] }
  return { id: createId(), ifNames: [], thenNames: [a, b] }
}

function randomWishes(random: Random, names: string[]): WishItem[] {
  const wishes: WishItem[] = names
    .filter(() => random() < WANTED_SERVICE_SHARE)
    .map((name) => ({ id: createId(), ifNames: [], thenNames: [name], points: between(random, 1, MAX_SINGLE_POINTS) }))
  for (let index = 0; index < Math.floor(names.length / 3); index += 1) {
    const [a, b] = pick(random, names, 2)
    wishes.push({ id: createId(), ifNames: [a], thenNames: [b], points: between(random, 1, MAX_LINKED_POINTS) })
  }
  return wishes
}

export function randomProblem({ serviceCount, seed }: RandomSettings): Problem {
  const random = seededRandom(seed)
  const names = Array.from({ length: serviceCount }, (_, index) => `S${index + 1}`)
  const services = names.map((name) => ({ id: createId(), name, cost: between(random, MIN_COST, MAX_COST) }))
  const totalCost = services.reduce((sum, service) => sum + service.cost, 0)
  return {
    budget: Math.floor(totalCost * BUDGET_SHARE),
    services,
    rules: serviceCount < 2 ? [] : names.map(() => randomRule(random, names)),
    wishes: serviceCount < 2 ? [] : randomWishes(random, names),
  }
}
