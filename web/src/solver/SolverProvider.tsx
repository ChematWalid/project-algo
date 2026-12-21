import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react"

import type { AlgorithmId } from "@/domain/algorithms"
import { SolverClient } from "@/solver/solverClient"
import type { SolveOutcome } from "@/solver/solverTypes"

export type RunRecord = {
  algorithm: AlgorithmId
  outcome: SolveOutcome
  problemText: string
  timeLimitSeconds: number | null
}

export type RunRequest = {
  algorithm: AlgorithmId
  problemText: string
  withTree: boolean
  timeLimitSeconds: number | null
}

type SolverValue = {
  busy: boolean
  run: (request: RunRequest) => Promise<RunRecord>
  stop: () => void
}

const SolverContext = createContext<SolverValue | null>(null)

export function SolverProvider({ children }: { children: ReactNode }) {
  const client = useRef<SolverClient | null>(null)
  const [busy, setBusy] = useState(false)

  const run = useCallback(async ({ algorithm, problemText, withTree, timeLimitSeconds }: RunRequest) => {
    client.current ??= new SolverClient()
    setBusy(true)
    try {
      const outcome = await client.current.solve({ instanceJson: problemText, algorithm, withTree }, timeLimitSeconds === null ? null : timeLimitSeconds * 1000)
      return { algorithm, outcome, problemText, timeLimitSeconds }
    } finally {
      setBusy(false)
    }
  }, [])

  const stop = useCallback(() => client.current?.cancel(), [])
  const value = useMemo(() => ({ busy, run, stop }), [busy, run, stop])
  return <SolverContext.Provider value={value}>{children}</SolverContext.Provider>
}

export function useSolver(): SolverValue {
  const value = useContext(SolverContext)
  if (!value) throw new Error("useSolver must be used inside SolverProvider")
  return value
}
