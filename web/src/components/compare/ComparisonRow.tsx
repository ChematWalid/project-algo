import { comparisonCells } from "@/components/compare/comparisonCells"
import { Badge } from "@/components/ui/badge"
import { TableCell, TableRow } from "@/components/ui/table"
import type { AlgorithmInfo } from "@/domain/algorithms"
import { useI18n } from "@/i18n/I18nProvider"
import type { RunRecord } from "@/solver/SolverProvider"

type ComparisonRowProps = { info: AlgorithmInfo; record?: RunRecord; skipped: boolean; best: number | null }

const NUMBER_CELL = "text-end font-mono tabular-nums"

export function ComparisonRow(props: ComparisonRowProps) {
  const { m, number } = useI18n()
  const cells = comparisonCells(m, number, props)
  const { info } = props
  return (
    <TableRow>
      <TableCell className="font-medium">{m.algorithms[info.id].name}</TableCell>
      <TableCell>
        <Badge variant={info.exact ? "secondary" : "outline"}>{info.exact ? m.solve.exact : m.solve.heuristic}</Badge>
      </TableCell>
      <TableCell className={NUMBER_CELL}>{cells.points}</TableCell>
      <TableCell className={NUMBER_CELL}>{cells.gap}</TableCell>
      <TableCell className={NUMBER_CELL}>{cells.cost}</TableCell>
      <TableCell className={NUMBER_CELL}>{cells.time}</TableCell>
      <TableCell className={NUMBER_CELL}>{cells.visited}</TableCell>
      <TableCell className="max-w-56 text-xs whitespace-normal text-muted-foreground">{cells.status}</TableCell>
    </TableRow>
  )
}
