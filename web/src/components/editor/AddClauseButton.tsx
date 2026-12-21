import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { ClauseKind } from "@/domain/problem"
import { useI18n } from "@/i18n/I18nProvider"

type AddClauseButtonProps = { kind: ClauseKind; disabled: boolean; onAdd: () => void }

export function AddClauseButton({ kind, disabled, onAdd }: AddClauseButtonProps) {
  const { m } = useI18n()
  return (
    <Button variant="outline" size="sm" disabled={disabled} onClick={onAdd}>
      <PlusIcon aria-hidden />
      {kind === "rules" ? m.editor.addRule : m.editor.addWish}
    </Button>
  )
}
