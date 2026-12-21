import { Button } from "@/components/ui/button"
import { useI18n } from "@/i18n/I18nProvider"

type FormulaSuggestionsProps = { names: string[]; onPick: (name: string) => void }

export function FormulaSuggestions({ names, onPick }: FormulaSuggestionsProps) {
  const { m } = useI18n()
  if (names.length === 0) return null
  return (
    <ul aria-label={m.formula.suggestions} className="flex flex-wrap gap-1">
      {names.map((name) => (
        <li key={name}>
          <Button type="button" variant="secondary" size="xs" className="font-mono" onMouseDown={(event) => event.preventDefault()} onClick={() => onPick(name)}>
            {name}
          </Button>
        </li>
      ))}
    </ul>
  )
}
