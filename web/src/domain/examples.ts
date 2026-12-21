import workedExample from "@/data/workedExample.json"
import { problemFromText } from "@/domain/problemJson"
import type { Problem } from "@/domain/problem"

export function workedExampleProblem(): Problem {
  const result = problemFromText(JSON.stringify(workedExample))
  if (!result.ok) throw new Error(`the bundled worked example is invalid: ${result.error}`)
  return result.problem
}
