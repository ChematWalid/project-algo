import { useEffect, useState } from "react"

import { Input } from "@/components/ui/input"

type WholeNumberInputProps = {
  value: number
  onCommit: (value: number) => void
  min?: number
  max?: number
  id?: string
  className?: string
  "aria-label"?: string
  "aria-describedby"?: string
}

function parseWholeNumber(text: string, min: number, max: number): number | null {
  if (!/^\d+$/.test(text.trim())) return null
  const value = Number(text)
  return value >= min && value <= max ? value : null
}

export function WholeNumberInput({ value, onCommit, min = 0, max = Number.MAX_SAFE_INTEGER, ...props }: WholeNumberInputProps) {
  const [text, setText] = useState(String(value))
  useEffect(() => setText(String(value)), [value])
  const parsed = parseWholeNumber(text, min, max)

  return (
    <Input
      {...props}
      inputMode="numeric"
      autoComplete="off"
      value={text}
      aria-invalid={parsed === null}
      className={`font-mono tabular-nums ${props.className ?? ""}`}
      onChange={(event) => {
        setText(event.target.value)
        const next = parseWholeNumber(event.target.value, min, max)
        if (next !== null) onCommit(next)
      }}
      onBlur={() => setText(String(value))}
    />
  )
}
