import { useState } from "react"

import { readSaved, save } from "@/lib/storage"

export function useSavedChoice<T extends string>(key: string, choices: readonly T[], fallback: T) {
  const [choice, setChoice] = useState<T>(() => choices.find((option) => option === readSaved(key)) ?? fallback)
  const choose = (next: T) => {
    setChoice(next)
    save(key, next)
  }
  return [choice, choose] as const
}
