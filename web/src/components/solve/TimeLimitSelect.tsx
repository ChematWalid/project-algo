import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"

export const TIME_LIMITS_SECONDS = [2, 10, 30, 60]

type TimeLimitSelectProps = { id: string; value: number; onChange: (value: number) => void }

export function TimeLimitSelect({ id, value, onChange }: TimeLimitSelectProps) {
  const { m } = useI18n()
  const items = TIME_LIMITS_SECONDS.map((seconds) => ({ value: seconds, label: format(m.solve.seconds, { count: seconds }) }))
  return (
    <Select items={items} value={value} onValueChange={(next) => next !== null && onChange(next as number)}>
      <SelectTrigger id={id} className="w-28">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
