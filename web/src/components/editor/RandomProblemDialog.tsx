import { ShuffleIcon } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { RandomProblemForm } from "@/components/editor/RandomProblemForm"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import type { Problem } from "@/domain/problem"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"

export function RandomProblemDialog({ onLoad }: { onLoad: (problem: Problem) => void }) {
  const { m } = useI18n()
  const [open, setOpen] = useState(false)
  const load = (problem: Problem) => {
    onLoad(problem)
    setOpen(false)
    toast.success(format(m.load.loadedRandom, { count: problem.services.length }))
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="ghost" size="sm" />}>
        <ShuffleIcon aria-hidden />
        {m.load.random}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{m.load.random}</DialogTitle>
          <DialogDescription>{m.load.randomDescription}</DialogDescription>
        </DialogHeader>
        <RandomProblemForm onLoad={load} />
      </DialogContent>
    </Dialog>
  )
}
