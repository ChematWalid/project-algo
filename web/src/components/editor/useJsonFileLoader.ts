import { toast } from "sonner"

import type { Problem } from "@/domain/problem"
import { problemFromText } from "@/domain/problemJson"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"

export function useJsonFileLoader(onLoad: (problem: Problem) => void) {
  const { m } = useI18n()
  return async (file: File) => {
    const result = problemFromText(await file.text())
    if (!result.ok) {
      toast.error(format(m.load.readError, { name: file.name }), { description: result.error })
      return
    }
    onLoad(result.problem)
    toast.success(format(m.load.loadedFile, { name: file.name }))
  }
}
