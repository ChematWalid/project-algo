import { InfoIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import project from "@/data/project.json"
import { useI18n } from "@/i18n/I18nProvider"

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-3 py-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  )
}

export function AboutDialog() {
  const { m } = useI18n()
  const members = project.members as string[]
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="ghost" size="sm" />}>
        <InfoIcon aria-hidden />
        <span className="max-sm:sr-only">{m.header.about}</span>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{m.about.title}</DialogTitle>
          <DialogDescription>
            {project.university} · {project.master} · {project.year}
          </DialogDescription>
        </DialogHeader>
        <dl className="divide-y divide-border text-sm">
          <Row label={m.about.module}>{project.module}</Row>
          <Row label={m.about.variant}>
            <span className="font-mono">{project.variant}</span>
          </Row>
          <Row label={m.about.group}>{project.group ?? m.about.toBeAdded}</Row>
          <Row label={m.about.members}>{members.length > 0 ? members.join(", ") : m.about.toBeAdded}</Row>
          <Row label={m.about.source}>
            <a className="underline underline-offset-4 hover:text-selected" href={project.repositoryUrl} target="_blank" rel="noreferrer">
              {project.repositoryUrl.replace("https://", "")}
            </a>
          </Row>
        </dl>
      </DialogContent>
    </Dialog>
  )
}
