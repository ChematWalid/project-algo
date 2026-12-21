import { AppShell } from "@/components/layout/AppShell"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { I18nProvider } from "@/i18n/I18nProvider"
import { SolverProvider } from "@/solver/SolverProvider"
import { ThemeProvider } from "@/theme/ThemeProvider"

export default function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <SolverProvider>
          <TooltipProvider>
            <AppShell />
            <Toaster position="bottom-right" />
          </TooltipProvider>
        </SolverProvider>
      </I18nProvider>
    </ThemeProvider>
  )
}
