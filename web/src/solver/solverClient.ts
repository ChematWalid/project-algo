import type {
  SolveOutcome,
  SolveRequest,
  SolverAnswer,
  SolverFailure,
  WorkerAnswer,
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

function toOutcome(response: WorkerAnswer): SolveOutcome {
  if ("crash" in response) return { status: "crashed", error: response.crash }
  const parsed = JSON.parse(response.json) as SolverAnswer | SolverFailure
  return parsed.ok ? { status: "done", answer: parsed } : { status: "invalid", error: parsed.error }
}

export class SolverClient {
  private worker = createWorker()
  private nextId = 1
  private pending = new Map<number, Pending>()
  private ready: Promise<void> = Promise.resolve()
  private markReady = () => {}

  constructor() {
    this.listen()
  }

  solve(request: SolveRequest, timeLimitMs: number | null): Promise<SolveOutcome> {
    const id = this.nextId++
    return new Promise((resolve) => {
      const pending: Pending = { resolve, timer: undefined }
      this.pending.set(id, pending)
      const message: WorkerRequest = { ...request, id }
      this.worker.postMessage(message)
      if (timeLimitMs !== null) void this.ready.then(() => this.startClock(id, pending, timeLimitMs))
    })
  }

  cancel() {
    this.stopAll({ status: "cancelled" })
  }

  private startClock(id: number, pending: Pending, timeLimitMs: number) {
    if (this.pending.get(id) !== pending) return
    pending.timer = setTimeout(() => this.stopAll({ status: "timeout" }), timeLimitMs)
  }

  private listen() {
    this.ready = new Promise((resolve) => (this.markReady = resolve))
    this.worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      if ("ready" in event.data) this.markReady()
      else this.finish(event.data.id, toOutcome(event.data))
    }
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
