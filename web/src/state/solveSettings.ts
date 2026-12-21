import type { AlgorithmId } from "@/domain/algorithms"

export type SolveSettings = {
  algorithm: AlgorithmId
  timeLimitSeconds: number
}

export const DEFAULT_SOLVE_SETTINGS: SolveSettings = { algorithm: "bnb", timeLimitSeconds: 10 }
