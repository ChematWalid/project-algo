import { en, type Messages } from "@/i18n/messages/en"
import { fr } from "@/i18n/messages/fr"

export type Locale = "fr" | "en"

export const LOCALES: { id: Locale; label: string }[] = [
  { id: "fr", label: "Français" },
  { id: "en", label: "English" },
]

export const MESSAGES: Record<Locale, Messages> = { fr, en }

export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match))
}
