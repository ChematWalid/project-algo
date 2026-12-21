import { GitBranchIcon } from "lucide-react"

import { AboutDialog } from "@/components/layout/AboutDialog"
import { LanguageSwitch } from "@/components/layout/LanguageSwitch"
import { ThemeToggle } from "@/components/layout/ThemeToggle"
import { buttonVariants } from "@/components/ui/button"
import project from "@/data/project.json"
import { useI18n } from "@/i18n/I18nProvider"

export function AppHeader() {
  const { m } = useI18n()
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-md bg-primary font-mono text-[0.65rem] font-semibold text-primary-foreground">
            C2
          </span>
          <span className="truncate font-mono text-sm font-medium">{project.variant}</span>
        </div>
        <nav className="ms-auto flex items-center gap-1" aria-label={m.header.about}>
          <AboutDialog />
          <a
            className={buttonVariants({ variant: "ghost", size: "sm" })}
            href={project.repositoryUrl}
            target="_blank"
            rel="noreferrer"
          >
            <GitBranchIcon aria-hidden />
            <span className="max-sm:sr-only">{m.header.source}</span>
          </a>
          <LanguageSwitch />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}
