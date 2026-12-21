import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useI18n } from "@/i18n/I18nProvider"

type ServicePickerProps = {
  label: string
  names: string[]
  selected: string[]
  joiner: string
  onChange: (names: string[]) => void
}

export function ServicePicker({ label, names, selected, joiner, onChange }: ServicePickerProps) {
  const { m } = useI18n()
  return (
    <Select multiple value={selected} onValueChange={(value) => onChange(names.filter((name) => (value as string[]).includes(name)))}>
      <SelectTrigger aria-label={label} className="h-auto min-h-8 w-full justify-between">
        <SelectValue placeholder={m.editor.choose} className="whitespace-normal">
          {(value: string[]) => (value.length > 0 ? value.join(joiner) : m.editor.choose)}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {names.map((name) => (
          <SelectItem key={name} value={name}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
