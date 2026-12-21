import { MoonIcon, SunIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useI18n } from "@/i18n/I18nProvider"
import { useTheme } from "@/theme/ThemeProvider"

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const { m } = useI18n()
  const label = theme === "dark" ? m.header.lightTheme : m.header.darkTheme
  return (
    <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={label} title={label}>
      {theme === "dark" ? <SunIcon aria-hidden /> : <MoonIcon aria-hidden />}
    </Button>
  )
}
