import { useEffect, useReducer } from "react"

import { workedExampleProblem } from "@/domain/examples"
import type { Problem } from "@/domain/problem"
import { problemFromText, problemToText } from "@/domain/problemJson"
import { problemReducer } from "@/state/problemReducer"
import { readSaved, save } from "@/lib/storage"

const STORAGE_KEY = "rsd-problem"

function initialProblem(): Problem {
  const saved = readSaved(STORAGE_KEY)
  if (saved) {
    const result = problemFromText(saved)
    if (result.ok) return result.problem
    console.warn("Ignoring the saved problem, it can't be read:", result.error)
  }
  return workedExampleProblem()
}

export function useProblem() {
  const [problem, dispatch] = useReducer(problemReducer, undefined, initialProblem)

  useEffect(() => {
    save(STORAGE_KEY, problemToText(problem))
  }, [problem])

  return { problem, dispatch }
}
