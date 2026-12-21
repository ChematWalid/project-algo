import { PlusIcon } from "lucide-react"

import { EmptyState } from "@/components/common/EmptyState"
import { BudgetField } from "@/components/editor/BudgetField"
import { SectionCard } from "@/components/common/SectionCard"
import { ServiceRow } from "@/components/editor/ServiceRow"
import { ShowMoreButton } from "@/components/editor/ShowMoreButton"
import { useVisibleCount } from "@/components/editor/useVisibleCount"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import type { Problem } from "@/domain/problem"
import { useI18n } from "@/i18n/I18nProvider"
import { nextServiceName, type ProblemAction } from "@/state/problemReducer"

type ServicesCardProps = { problem: Problem; dispatch: (action: ProblemAction) => void }

export function ServicesCard({ problem, dispatch }: ServicesCardProps) {
  const { m } = useI18n()
  const { shown, hidden, showMore } = useVisibleCount(problem.services.length)
  const isNameTaken = (name: string, id: string) => problem.services.some((item) => item.id !== id && item.name === name)
  const addButton = (
    <Button variant="outline" size="sm" onClick={() => dispatch({ type: "addService", name: nextServiceName(problem) })}>
      <PlusIcon aria-hidden />
      {m.editor.addService}
    </Button>
  )

  return (
    <SectionCard title={m.editor.services} description={m.editor.servicesDescription} action={problem.services.length > 0 && addButton}>
      <BudgetField problem={problem} dispatch={dispatch} />
      <Separator className="my-4" />
      {problem.services.length === 0 ? (
        <EmptyState action={addButton}>{m.editor.noServices}</EmptyState>
      ) : (
        <>
          <div className="grid grid-cols-[1fr_7rem_auto] gap-2 pe-10 text-xs font-medium text-muted-foreground" aria-hidden>
            <span>{m.editor.name}</span>
            <span>{m.editor.cost}</span>
          </div>
          <ul>
            {problem.services.slice(0, shown).map((service) => (
              <ServiceRow key={service.id} service={service} isNameTaken={isNameTaken} dispatch={dispatch} />
            ))}
          </ul>
          <ShowMoreButton hidden={hidden} onClick={showMore} />
        </>
      )}
    </SectionCard>
  )
}
