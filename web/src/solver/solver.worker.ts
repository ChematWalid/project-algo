import createSolverModule from "@/solver/generated/rsd_web.mjs"
import type { WorkerRequest, WorkerResponse } from "@/solver/solverTypes"

const modulePromise = createSolverModule()

void modulePromise.then(() => self.postMessage({ ready: true } satisfies WorkerResponse))

function reply(response: WorkerResponse) {
  self.postMessage(response)
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { id, instanceJson, algorithm, withTree } = event.data
  try {
    const solver = await modulePromise
    reply({ id, json: solver.solve(instanceJson, algorithm, withTree) })
  } catch (error) {
    reply({ id, crash: error instanceof Error ? error.message : String(error) })
  }
}
