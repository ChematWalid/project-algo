export type AlgorithmId = "brute" | "brute-recursive" | "bnb" | "bnb-johnson" | "greedy" | "johnson"

export type AlgorithmInfo = {
  id: AlgorithmId
  exact: boolean
  drawsTree: boolean
  maxServices: number
}

const NO_LIMIT = Number.POSITIVE_INFINITY

export const ALGORITHMS: AlgorithmInfo[] = [
  { id: "bnb", exact: true, drawsTree: true, maxServices: NO_LIMIT },
  { id: "bnb-johnson", exact: true, drawsTree: true, maxServices: NO_LIMIT },
  { id: "brute", exact: true, drawsTree: false, maxServices: 30 },
  { id: "brute-recursive", exact: true, drawsTree: false, maxServices: 30 },
  { id: "johnson", exact: false, drawsTree: false, maxServices: NO_LIMIT },
  { id: "greedy", exact: false, drawsTree: false, maxServices: NO_LIMIT },
]

export const MAX_DRAWN_TREE_SERVICES = 10

export function algorithmInfo(id: AlgorithmId): AlgorithmInfo {
  const info = ALGORITHMS.find((item) => item.id === id)
  if (!info) throw new Error(`unknown algorithm ${id}`)
  return info
}

export function canRun(id: AlgorithmId, serviceCount: number): boolean {
  return serviceCount <= algorithmInfo(id).maxServices
}
