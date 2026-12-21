import { GitForkIcon, LoaderCircleIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import type { AlgorithmId } from "@/domain/algorithms"
import { useI18n } from "@/i18n/I18nProvider"

export const TREE_ALGORITHMS: AlgorithmId[] = ["bnb", "bnb-johnson"]

type TreeBuildControlsProps = {
  algorithm: AlgorithmId
  onAlgorithmChange: (algorithm: AlgorithmId) => void
  busy: boolean
  disabled: boolean
  onBuild: () => void
}

export function TreeBuildControls({ algorithm, onAlgorithmChange, busy, disabled, onBuild }: TreeBuildControlsProps) {
  const { m } = useI18n()
  return (
    <div className="flex flex-wrap items-center gap-2">
      <ToggleGroup value={[algorithm]} onValueChange={(value) => value[0] && onAlgorithmChange(value[0] as AlgorithmId)} variant="outline" spacing={1} className="max-w-full flex-wrap" aria-label={m.solve.algorithm}>
        {TREE_ALGORITHMS.map((id) => (
          <ToggleGroupItem key={id} value={id}>
            {m.algorithms[id].name}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Button onClick={onBuild} disabled={busy || disabled}>
        {busy ? <LoaderCircleIcon aria-hidden className="animate-spin" /> : <GitForkIcon aria-hidden />}
        {busy ? m.tree.building : m.tree.build}
      </Button>
    </div>
  )
}
