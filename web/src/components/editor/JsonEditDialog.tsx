import { BracesIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import type { Problem } from "@/domain/problem"
import { problemFromText, problemToText } from "@/domain/problemJson"
import { useI18n } from "@/i18n/I18nProvider"

type JsonEditDialogProps = { problem: Problem; onApply: (problem: Problem) => void }

export function JsonEditDialog({ problem, onApply }: JsonEditDialogProps) {
  const { m } = useI18n()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState("")
  const [error, setError] = useState<string | null>(null)

  const openWith = (next: boolean) => {
    setOpen(next)
    if (next) {
      setText(problemToText(problem))
      setError(null)
    }
  }

  const apply = () => {
    const result = problemFromText(text)
    if (!result.ok) return setError(result.error)
    onApply(result.problem)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={openWith}>
      <DialogTrigger render={<Button variant="ghost" size="sm" />}>
        <BracesIcon aria-hidden />
        {m.load.editJson}
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{m.load.jsonTitle}</DialogTitle>
          <DialogDescription>{m.load.jsonDescription}</DialogDescription>
        </DialogHeader>
        <Textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          spellCheck={false}
          aria-label={m.load.jsonTitle}
          aria-invalid={error !== null}
          aria-describedby={error ? "json-error" : undefined}
          className="h-80 font-mono text-xs"
        />
        {error && (
          <p id="json-error" role="alert" className="text-sm text-destructive">
            {m.load.jsonError} <span className="font-mono text-xs">{error}</span>
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>{m.load.cancel}</Button>
          <Button onClick={apply}>{m.load.apply}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
