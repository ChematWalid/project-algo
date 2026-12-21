export type SolverModule = {
  solve(instanceJson: string, algorithm: string, withTree: boolean): string
}

export default function createSolverModule(): Promise<SolverModule>
