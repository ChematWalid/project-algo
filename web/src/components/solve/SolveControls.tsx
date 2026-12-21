import { PlayIcon, SquareIcon } from "lucide-react"

import { AlgorithmSelect } from "@/components/solve/AlgorithmSelect"
import { TimeLimitSelect } from "@/components/solve/TimeLimitSelect"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { algorithmInfo, canRun } from "@/domain/algorithms"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"
import type { SolveSettings } from "@/state/solveSettings"

type SolveControlsProps = {
  settings: SolveSettings
  onSettingsChange: (settings: SolveSettings) => void
  serviceCount: number
  busy: boolean
  onRun: () => void
  onStop: () => void
}

export function SolveControls({ settings, onSettingsChange, serviceCount, busy, onRun, onStop }: SolveControlsProps) {
  const { m } = useI18n()
  const allowed = canRun(settings.algorithm, serviceCount)
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="algorithm">{m.solve.algorithm}</Label>
          <AlgorithmSelect id="algorithm" value={settings.algorithm} onChange={(algorithm) => onSettingsChange({ ...settings, algorithm })} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="time-limit">{m.solve.timeLimit}</Label>
          <TimeLimitSelect id="time-limit" value={settings.timeLimitSeconds} onChange={(timeLimitSeconds) => onSettingsChange({ ...settings, timeLimitSeconds })} />
        </div>
        {busy ? (
          <Button size="lg" variant="outline" onClick={onStop}>
            <SquareIcon aria-hidden />
            {m.solve.stop}
          </Button>
        ) : (
          <Button size="lg" onClick={onRun} disabled={!allowed || serviceCount === 0}>
            <PlayIcon aria-hidden />
            {m.solve.run}
          </Button>
        )}
      </div>
      <p className="text-sm text-pretty text-muted-foreground">{m.algorithms[settings.algorithm].description}</p>
      {!allowed && (
        <p className="text-sm text-destructive">{format(m.solve.tooLarge, { count: algorithmInfo(settings.algorithm).maxServices })}</p>
      )}
    </div>
  )
}
