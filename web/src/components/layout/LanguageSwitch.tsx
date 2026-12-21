import { LanguagesIcon } from "lucide-react"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useI18n } from "@/i18n/I18nProvider"
import { LOCALES, type Locale } from "@/i18n/locales"

const ITEMS = LOCALES.map((locale) => ({ value: locale.id, label: locale.label }))

export function LanguageSwitch() {
  const { locale, setLocale, m } = useI18n()
  return (
    <Select items={ITEMS} value={locale} onValueChange={(value) => value && setLocale(value as Locale)}>
      <SelectTrigger aria-label={m.header.language} className="h-8">
        <LanguagesIcon aria-hidden />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {ITEMS.map((item) => (
          <SelectItem key={item.value} value={item.value} lang={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
