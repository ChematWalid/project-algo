import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ALGORITHMS, type AlgorithmId } from "@/domain/algorithms"
import { useI18n } from "@/i18n/I18nProvider"

type AlgorithmSelectProps = { id: string; value: AlgorithmId; onChange: (value: AlgorithmId) => void }

export function AlgorithmSelect({ id, value, onChange }: AlgorithmSelectProps) {
  const { m } = useI18n()
  const items = ALGORITHMS.map((info) => ({ value: info.id, label: m.algorithms[info.id].name }))
  return (
    <Select items={items} value={value} onValueChange={(next) => next && onChange(next as AlgorithmId)}>
      <SelectTrigger id={id} className="w-full sm:w-80">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {ALGORITHMS.map((info) => (
          <SelectItem key={info.id} value={info.id}>
            <span className="flex w-full items-center justify-between gap-3">
              {m.algorithms[info.id].name}
              <Badge variant={info.exact ? "secondary" : "outline"}>{info.exact ? m.solve.exact : m.solve.heuristic}</Badge>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
