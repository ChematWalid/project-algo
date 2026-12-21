import { Metric } from "@/components/solve/Metric"
import { formatMilliseconds } from "@/components/solve/formatMilliseconds"
import { Badge } from "@/components/ui/badge"
import { algorithmInfo, type AlgorithmId } from "@/domain/algorithms"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"
import type { SolverAnswer } from "@/solver/solverTypes"

type AnswerDetailsProps = { algorithm: AlgorithmId; answer: SolverAnswer; budget: number }

export function AnswerDetails({ algorithm, answer, budget }: AnswerDetailsProps) {
  const { m, number } = useI18n()
  const { counters } = answer
  const prunes = algorithm === "bnb" || algorithm === "bnb-johnson"
  return (
    <div className="grid gap-4">
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Metric label={m.solve.points} value={answer.found ? number(answer.points) : "–"} />
        <Metric label={m.solve.cost} value={answer.found ? number(answer.cost) : "–"} hint={format(m.solve.ofBudget, { budget: number(budget) })} />
        <Metric label={m.solve.time} value={formatMilliseconds(m, number, answer.milliseconds)} />
        {algorithmInfo(algorithm).exact && <Metric label={m.solve.visited} value={number(counters.visited)} />}
        {prunes && <Metric label={m.solve.prunedBudget} value={number(counters.prunedByBudget)} />}
        {prunes && <Metric label={m.solve.prunedRules} value={number(counters.prunedByRules)} />}
        {prunes && <Metric label={m.solve.prunedBound} value={number(counters.prunedByBound)} />}
      </dl>
      {answer.found && (
        <section aria-labelledby="enabled-title">
          <h3 id="enabled-title" className="mb-2 text-sm font-medium">{m.solve.enabled}</h3>
          {answer.enabled.length === 0 ? (
            <p className="text-sm text-muted-foreground">{m.solve.noneEnabled}</p>
          ) : (
            <ul className="flex flex-wrap gap-1.5">
              {answer.enabled.map((name) => (
                <li key={name}>
                  <Badge variant="secondary" className="font-mono">{name}</Badge>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}
