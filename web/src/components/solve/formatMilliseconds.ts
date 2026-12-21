import { format } from "@/i18n/locales"
import type { Messages } from "@/i18n/messages/en"

const SMALLEST_SHOWN_MS = 0.01

export function formatMilliseconds(m: Messages, number: (value: number) => string, milliseconds: number): string {
  if (milliseconds < SMALLEST_SHOWN_MS) return format(m.solve.lessThan, { value: number(SMALLEST_SHOWN_MS) })
  return format(m.solve.milliseconds, { value: number(milliseconds) })
}
