import { BudgetMeter } from "@/components/solve/BudgetMeter"
import { Metric } from "@/components/solve/Metric"
import { formatMilliseconds } from "@/components/solve/formatMilliseconds"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { algorithmInfo, type AlgorithmId } from "@/domain/algorithms"
import { useI18n } from "@/i18n/I18nProvider"
import type { SolverAnswer } from "@/solver/solverTypes"

type AnswerDetailsProps = { algorithm: AlgorithmId; answer: SolverAnswer; budget: number }

function EnabledServices({ names }: { names: string[] }) {
  const { m } = useI18n()
  return (
    <section aria-labelledby="enabled-title" className="grid gap-2">
      <h3 id="enabled-title" className="text-xs text-muted-foreground">{m.solve.enabled}</h3>
      {names.length === 0 ? (
        <p className="text-sm text-muted-foreground">{m.solve.noneEnabled}</p>
      ) : (
        <ul className="flex flex-wrap gap-1.5">
          {names.map((name) => (
            <li key={name}>
              <Badge variant="secondary" className="font-mono">{name}</Badge>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function AnswerDetails({ algorithm, answer, budget }: AnswerDetailsProps) {
  const { m, number } = useI18n()
  const { counters } = answer
  const prunes = algorithm === "bnb" || algorithm === "bnb-johnson"
  return (
    <div className="grid gap-5">
      {answer.found && (
        <div className="grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
          <div>
            <p className="text-xs text-muted-foreground">{m.solve.points}</p>
            <p className="font-mono text-5xl font-semibold tracking-tight tabular-nums">{number(answer.points)}</p>
          </div>
          <div className="grid gap-4">
            <BudgetMeter cost={answer.cost} budget={budget} />
            <EnabledServices names={answer.enabled} />
          </div>
        </div>
      )}
      <Separator />
      <dl className="flex flex-wrap gap-x-6 gap-y-2">
        <Metric label={m.solve.time} value={formatMilliseconds(m, number, answer.milliseconds)} />
        {algorithmInfo(algorithm).exact && <Metric label={m.solve.visited} value={number(counters.visited)} />}
        {prunes && <Metric label={m.solve.prunedBudget} value={number(counters.prunedByBudget)} />}
        {prunes && <Metric label={m.solve.prunedRules} value={number(counters.prunedByRules)} />}
        {prunes && <Metric label={m.solve.prunedBound} value={number(counters.prunedByBound)} />}
      </dl>
    </div>
  )
}
