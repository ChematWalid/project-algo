import { useState, type DragEvent } from "react"
import { toast } from "sonner"

import { SectionCard } from "@/components/common/SectionCard"
import { LoadActions } from "@/components/editor/LoadActions"
import { RandomProblemForm } from "@/components/editor/RandomProblemForm"
import { useJsonFileLoader } from "@/components/editor/useJsonFileLoader"
import type { Problem } from "@/domain/problem"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"
import { cn } from "@/lib/utils"

type LoadCardProps = { problem: Problem; onLoad: (problem: Problem) => void }

export function LoadCard({ problem, onLoad }: LoadCardProps) {
  const { m } = useI18n()
  const [dragging, setDragging] = useState(false)
  const loadFile = useJsonFileLoader(onLoad)

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    const file = event.dataTransfer.files[0]
    if (file) void loadFile(file)
  }
  const loadRandom = (next: Problem) => {
    onLoad(next)
    toast.success(format(m.load.loadedRandom, { count: next.services.length }))
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn("rounded-xl transition-shadow", dragging && "ring-2 ring-selected ring-offset-2 ring-offset-background")}
    >
      <SectionCard title={m.load.title} description={dragging ? m.load.dropHere : `${m.load.description} ${m.load.dropHint}`}>
        <div className="grid gap-4">
          <LoadActions problem={problem} onLoad={onLoad} onFile={(file) => void loadFile(file)} />
          <RandomProblemForm onLoad={loadRandom} />
        </div>
      </SectionCard>
    </div>
  )
}
