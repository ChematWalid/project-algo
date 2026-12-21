import { BookOpenIcon, DownloadIcon, UploadIcon } from "lucide-react"
import { useRef } from "react"
import { toast } from "sonner"

import { downloadText } from "@/components/editor/downloadText"
import { JsonEditDialog } from "@/components/editor/JsonEditDialog"
import { Button } from "@/components/ui/button"
import { workedExampleProblem } from "@/domain/examples"
import type { Problem } from "@/domain/problem"
import { problemToText } from "@/domain/problemJson"
import { useI18n } from "@/i18n/I18nProvider"

type LoadActionsProps = { problem: Problem; onLoad: (problem: Problem) => void; onFile: (file: File) => void }

export function LoadActions({ problem, onLoad, onFile }: LoadActionsProps) {
  const { m } = useI18n()
  const fileInput = useRef<HTMLInputElement>(null)
  const loadExample = () => {
    onLoad(workedExampleProblem())
    toast.success(m.load.loadedExample)
  }
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={loadExample}>
        <BookOpenIcon aria-hidden />
        {m.load.example}
      </Button>
      <Button variant="outline" onClick={() => fileInput.current?.click()}>
        <UploadIcon aria-hidden />
        {m.load.upload}
      </Button>
      <Button variant="outline" onClick={() => downloadText("problem.json", problemToText(problem))}>
        <DownloadIcon aria-hidden />
        {m.load.download}
      </Button>
      <JsonEditDialog problem={problem} onApply={onLoad} />
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) onFile(file)
          event.target.value = ""
        }}
      />
    </div>
  )
}
