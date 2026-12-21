import type {
  SolveOutcome,
  SolveRequest,
  SolverAnswer,
  SolverFailure,
  WorkerRequest,
  WorkerResponse,
} from "@/solver/solverTypes"

type Pending = {
  resolve: (outcome: SolveOutcome) => void
  timer: ReturnType<typeof setTimeout> | undefined
}

function createWorker(): Worker {
  return new Worker(new URL("./solver.worker.ts", import.meta.url), { type: "module" })
}

function toOutcome(response: WorkerResponse): SolveOutcome {
  if ("crash" in response) return { status: "crashed", error: response.crash }
  const parsed = JSON.parse(response.json) as SolverAnswer | SolverFailure
  return parsed.ok ? { status: "done", answer: parsed } : { status: "invalid", error: parsed.error }
}

export class SolverClient {
  private worker = createWorker()
  private nextId = 1
  private pending = new Map<number, Pending>()

  constructor() {
    this.listen()
  }

  solve(request: SolveRequest, timeLimitMs: number | null): Promise<SolveOutcome> {
    const id = this.nextId++
    return new Promise((resolve) => {
      const timer = timeLimitMs === null ? undefined : setTimeout(() => this.stopAll({ status: "timeout" }), timeLimitMs)
      this.pending.set(id, { resolve, timer })
      const message: WorkerRequest = { ...request, id }
      this.worker.postMessage(message)
    })
  }

  cancel() {
    this.stopAll({ status: "cancelled" })
  }

  private listen() {
    this.worker.onmessage = (event: MessageEvent<WorkerResponse>) => this.finish(event.data.id, toOutcome(event.data))
    this.worker.onerror = (event) => this.stopAll({ status: "crashed", error: event.message })
  }

  private finish(id: number, outcome: SolveOutcome) {
    const pending = this.pending.get(id)
    if (!pending) return
    clearTimeout(pending.timer)
    this.pending.delete(id)
    pending.resolve(outcome)
  }

  private stopAll(outcome: SolveOutcome) {
    this.worker.terminate()
    for (const id of [...this.pending.keys()]) this.finish(id, outcome)
    this.worker = createWorker()
    this.listen()
  }
}
