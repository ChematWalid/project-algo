import { Trash2Icon } from "lucide-react"
import { useEffect, useState } from "react"

import { WholeNumberInput } from "@/components/editor/WholeNumberInput"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { ServiceItem } from "@/domain/problem"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"
import type { ProblemAction } from "@/state/problemReducer"

type ServiceRowProps = {
  service: ServiceItem
  isNameTaken: (name: string, id: string) => boolean
  dispatch: (action: ProblemAction) => void
}

export function ServiceRow({ service, isNameTaken, dispatch }: ServiceRowProps) {
  const { m } = useI18n()
  const [name, setName] = useState(service.name)
  useEffect(() => setName(service.name), [service.name])
  const trimmed = name.trim()
  const error = trimmed !== service.name && isNameTaken(trimmed, service.id) ? m.editor.nameTaken : null
  const errorId = `service-${service.id}-error`

  const commitName = () => {
    if (trimmed && !error) dispatch({ type: "renameService", id: service.id, name: trimmed })
    else setName(service.name)
  }

  return (
    <li className="grid grid-cols-[1fr_7rem_auto] items-start gap-2 py-1.5">
      <div>
        <Input
          value={name}
          aria-label={m.editor.name}
          aria-invalid={error !== null || trimmed === ""}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => setName(event.target.value)}
          onBlur={commitName}
          onKeyDown={(event) => event.key === "Enter" && commitName()}
          spellCheck={false}
        />
        {error && <p id={errorId} className="mt-1 text-xs text-destructive">{error}</p>}
      </div>
      <WholeNumberInput value={service.cost} aria-label={`${m.editor.cost} · ${service.name}`} onCommit={(cost) => dispatch({ type: "setCost", id: service.id, cost })} />
      <Button
        variant="ghost"
        size="icon"
        aria-label={format(m.editor.removeService, { name: service.name })}
        onClick={() => dispatch({ type: "removeService", id: service.id })}
      >
        <Trash2Icon aria-hidden />
      </Button>
    </li>
  )
}
