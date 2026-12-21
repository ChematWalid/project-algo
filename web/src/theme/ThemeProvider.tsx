import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { readSaved, save } from "@/lib/storage"

export type Theme = "light" | "dark"

const STORAGE_KEY = "rsd-theme"

type ThemeValue = { theme: Theme; toggleTheme: () => void }

const ThemeContext = createContext<ThemeValue | null>(null)

function initialTheme(): Theme {
  const saved = readSaved(STORAGE_KEY)
  if (saved === "light" || saved === "dark") return saved
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(initialTheme)

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark")
    save(STORAGE_KEY, theme)
  }, [theme])

  const value = useMemo<ThemeValue>(
    () => ({ theme, toggleTheme: () => setTheme((current) => (current === "dark" ? "light" : "dark")) }),
    [theme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext)
  if (!value) throw new Error("useTheme must be used inside ThemeProvider")
  return value
}
