import { ShuffleIcon } from "lucide-react"
import { useState } from "react"

import { WholeNumberInput } from "@/components/editor/WholeNumberInput"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { randomProblem } from "@/domain/randomProblem"
import type { Problem } from "@/domain/problem"
import { useI18n } from "@/i18n/I18nProvider"

const DEFAULT_SERVICE_COUNT = 8
const DEFAULT_SEED = 1
const MAX_SERVICES = 1000

export function RandomProblemForm({ onLoad }: { onLoad: (problem: Problem) => void }) {
  const { m } = useI18n()
  const [serviceCount, setServiceCount] = useState(DEFAULT_SERVICE_COUNT)
  const [seed, setSeed] = useState(DEFAULT_SEED)

  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        onLoad(randomProblem({ serviceCount, seed }))
        setSeed((current) => current + 1)
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="random-count">{m.load.serviceCount}</Label>
        <WholeNumberInput id="random-count" value={serviceCount} min={1} max={MAX_SERVICES} onCommit={setServiceCount} className="w-24" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="random-seed">{m.load.seed}</Label>
        <WholeNumberInput id="random-seed" value={seed} onCommit={setSeed} className="w-24" />
      </div>
      <Button type="submit" variant="outline">
        <ShuffleIcon aria-hidden />
        {m.load.random}
      </Button>
    </form>
  )
}
