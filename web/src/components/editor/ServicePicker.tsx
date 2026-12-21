import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type ServicePickerProps = {
  label: string
  names: string[]
  selected: string[]
  joiner: string
  emptyText: string
  onChange: (names: string[]) => void
}

export function ServicePicker({ label, names, selected, joiner, emptyText, onChange }: ServicePickerProps) {
  return (
    <Select multiple value={selected} onValueChange={(value) => onChange(names.filter((name) => (value as string[]).includes(name)))}>
      <SelectTrigger aria-label={label} className="h-auto min-h-8 w-full justify-between">
        <SelectValue placeholder={emptyText} className="whitespace-normal">
          {(value: string[]) => (value.length > 0 ? value.join(joiner) : <span className="block truncate text-muted-foreground">{emptyText}</span>)}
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
