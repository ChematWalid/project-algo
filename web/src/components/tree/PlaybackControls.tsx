import { ChevronsRightIcon, PauseIcon, PlayIcon, RotateCcwIcon, StepBackIcon, StepForwardIcon } from "lucide-react"

import { SPEEDS, type usePlayback } from "@/components/tree/usePlayback"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"

type PlaybackControlsProps = { playback: ReturnType<typeof usePlayback>; total: number }

export function PlaybackControls({ playback, total }: PlaybackControlsProps) {
  const { m } = useI18n()
  const { step, playing } = playback
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <div className="flex items-center gap-1" role="group" aria-label={m.tree.title}>
        <Button variant="outline" size="icon" aria-label={m.tree.restart} onClick={playback.restart} disabled={step <= 1}>
          <RotateCcwIcon aria-hidden />
        </Button>
        <Button variant="outline" size="icon" aria-label={m.tree.back} onClick={playback.back} disabled={step <= 1}>
          <StepBackIcon aria-hidden />
        </Button>
        <Button size="icon" aria-label={playing ? m.tree.pause : m.tree.play} onClick={playback.togglePlay}>
          {playing ? <PauseIcon aria-hidden /> : <PlayIcon aria-hidden />}
        </Button>
        <Button variant="outline" size="icon" aria-label={m.tree.forward} onClick={playback.forward} disabled={step >= total}>
          <StepForwardIcon aria-hidden />
        </Button>
        <Button variant="outline" size="icon" aria-label={m.tree.end} onClick={playback.end} disabled={step >= total}>
          <ChevronsRightIcon aria-hidden />
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <span id="speed-label" className="text-sm text-muted-foreground">{m.tree.speed}</span>
        <Slider
          aria-labelledby="speed-label"
          className="w-28 shrink-0 data-horizontal:w-28"
          min={0}
          max={SPEEDS.length - 1}
          step={1}
          value={[playback.speedIndex]}
          onValueChange={(value) => playback.setSpeedIndex(Array.isArray(value) ? value[0] : value)}
        />
        <span className="w-8 font-mono text-xs tabular-nums">×{SPEEDS[playback.speedIndex]}</span>
      </div>
      <p className="font-mono text-xs text-muted-foreground tabular-nums" aria-live="polite">
        {format(m.tree.step, { current: step, total })}
      </p>
    </div>
  )
}
