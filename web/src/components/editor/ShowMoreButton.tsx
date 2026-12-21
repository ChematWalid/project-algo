import { Button } from "@/components/ui/button"
import { PAGE_SIZE } from "@/components/editor/useVisibleCount"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"

export function ShowMoreButton({ hidden, onClick }: { hidden: number; onClick: () => void }) {
  const { m } = useI18n()
  if (hidden <= 0) return null
  return (
    <Button variant="outline" size="sm" className="mt-2 w-full" onClick={onClick}>
      {format(m.editor.showMore, { count: Math.min(hidden, PAGE_SIZE) })}
    </Button>
  )
}
