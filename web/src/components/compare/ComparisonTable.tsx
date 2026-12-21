import { ComparisonRow } from "@/components/compare/ComparisonRow"
import { bestKnownPoints, type Comparison } from "@/components/compare/comparison"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ALGORITHMS, canRun } from "@/domain/algorithms"
import { useI18n } from "@/i18n/I18nProvider"

export function ComparisonTable({ comparison, serviceCount }: { comparison: Comparison; serviceCount: number }) {
  const { m } = useI18n()
  const best = bestKnownPoints(comparison)
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{m.compare.algorithm}</TableHead>
          <TableHead>{m.compare.type}</TableHead>
          <TableHead className="text-end">{m.solve.points}</TableHead>
          <TableHead className="text-end">{m.compare.gap}</TableHead>
          <TableHead className="text-end">{m.solve.cost}</TableHead>
          <TableHead className="text-end">{m.solve.time}</TableHead>
          <TableHead className="text-end">{m.solve.visited}</TableHead>
          <TableHead>{m.compare.status}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ALGORITHMS.map((info) => (
          <ComparisonRow key={info.id} info={info} record={comparison[info.id]} skipped={!canRun(info.id, serviceCount)} best={best} />
        ))}
      </TableBody>
    </Table>
  )
}
