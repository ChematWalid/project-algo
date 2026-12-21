import type { ClauseItem } from "@/domain/problem"
import { describeClause } from "@/i18n/describeClause"
import { useI18n } from "@/i18n/I18nProvider"

export function ClauseSentences({ clauses }: { clauses: ClauseItem[] }) {
  const { m } = useI18n()
  if (clauses.length === 1) {
    const sentence = describeClause(m, clauses[0])
    return (
      <p className="min-w-0 flex-1 truncate text-sm font-medium" title={sentence}>
        {sentence}
      </p>
    )
  }
  return (
    <ul className="min-w-0 flex-1 list-disc ps-4 text-sm font-medium">
      {clauses.map((clause) => (
        <li key={clause.id}>{describeClause(m, clause)}</li>
      ))}
    </ul>
  )
}
