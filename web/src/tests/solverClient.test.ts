import { afterEach, describe, expect, it, vi } from "vitest"

import { SolverClient } from "@/solver/solverClient"
import type { SolveRequest, WorkerRequest } from "@/solver/solverTypes"

class SilentWorker {
  static created = 0
  static answer: ((request: WorkerRequest) => string) | null = null
  static loads = true
  onmessage: ((event: { data: unknown }) => void) | null = null
  onerror: ((event: { message: string }) => void) | null = null
  terminated = false

  constructor() {
    SilentWorker.created += 1
    if (SilentWorker.loads) queueMicrotask(() => this.onmessage?.({ data: { ready: true } }))
  }

  postMessage(request: WorkerRequest) {
    const answer = SilentWorker.answer
    if (answer) queueMicrotask(() => this.onmessage?.({ data: { id: request.id, json: answer(request) } }))
  }

  terminate() {
    this.terminated = true
  }
}

vi.stubGlobal("Worker", SilentWorker)

const request: SolveRequest = { instanceJson: "{}", algorithm: "bnb", withTree: false }

afterEach(() => {
  SilentWorker.created = 0
  SilentWorker.answer = null
  SilentWorker.loads = true
})

describe("solver client", () => {
  it("returns the worker's answer", async () => {
    SilentWorker.answer = () => '{"ok":false,"error":"no services"}'
    expect(await new SolverClient().solve(request, 1000)).toEqual({ status: "invalid", error: "no services" })
  })

  it("stops a run that passes the time limit and starts a fresh worker", async () => {
    const outcome = await new SolverClient().solve(request, 5)
    expect(outcome).toEqual({ status: "timeout" })
    expect(SilentWorker.created).toBe(2)
  })

  it("starts the clock only once the solver has loaded", async () => {
    SilentWorker.loads = false
    const client = new SolverClient()
    const running = client.solve(request, 5)
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(SilentWorker.created).toBe(1)
    client.cancel()
    expect(await running).toEqual({ status: "cancelled" })
  })

  it("cancels a running solve", async () => {
    const client = new SolverClient()
    const running = client.solve(request, 1000)
    client.cancel()
    expect(await running).toEqual({ status: "cancelled" })
  })
})

describe("solver client without a time limit", () => {
  it("waits for the answer however long it takes", async () => {
    vi.useFakeTimers()
    SilentWorker.answer = null
    const client = new SolverClient()
    let settled = false
    const running = client.solve(request, null).then((outcome) => {
      settled = true
      return outcome
    })
    await vi.advanceTimersByTimeAsync(60_000)
    expect(settled).toBe(false)
    vi.useRealTimers()
    client.cancel()
    expect(await running).toEqual({ status: "cancelled" })
  })
})
