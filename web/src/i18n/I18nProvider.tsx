import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"

import { MESSAGES, type Locale } from "@/i18n/locales"
import type { Messages } from "@/i18n/messages/en"
import { readSaved, save } from "@/lib/storage"

const STORAGE_KEY = "rsd-locale"

export type I18nValue = {
  locale: Locale
  setLocale: (locale: Locale) => void
  m: Messages
  number: (value: number) => string
}

const I18nContext = createContext<I18nValue | null>(null)

function initialLocale(): Locale {
  const saved = readSaved(STORAGE_KEY)
  if (saved === "fr" || saved === "en") return saved
  return navigator.language.toLowerCase().startsWith("fr") ? "fr" : "en"
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(initialLocale)

  useEffect(() => {
    save(STORAGE_KEY, locale)
    document.documentElement.lang = locale
    document.title = MESSAGES[locale].app.title
  }, [locale])

  const value = useMemo<I18nValue>(() => {
    const numbers = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 })
    return { locale, setLocale, m: MESSAGES[locale], number: (n) => numbers.format(n) }
  }, [locale])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext)
  if (!value) throw new Error("useI18n must be used inside I18nProvider")
  return value
}
