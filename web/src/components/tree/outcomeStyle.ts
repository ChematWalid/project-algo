import { BanIcon, CircleDotIcon, GaugeIcon, StarIcon, WalletIcon, type LucideIcon } from "lucide-react"

import type { NodeOutcome } from "@/solver/solverTypes"

export const OUTCOME_ICONS: Record<NodeOutcome, LucideIcon> = {
  explored: CircleDotIcon,
  budget: WalletIcon,
  rule: BanIcon,
  bound: GaugeIcon,
  best: StarIcon,
}

export const OUTCOME_CLASSES: Record<NodeOutcome, string> = {
  explored: "border-border bg-card text-card-foreground",
  budget: "border-outcome-budget bg-card text-card-foreground border-s-4",
  rule: "border-outcome-rule bg-card text-card-foreground border-s-4",
  bound: "border-outcome-bound bg-card text-card-foreground border-s-4",
  best: "border-primary bg-primary text-primary-foreground",
}

export const OUTCOME_SWATCHES: Record<NodeOutcome, string> = {
  explored: "border border-border bg-card",
  budget: "bg-outcome-budget",
  rule: "bg-outcome-rule",
  bound: "bg-outcome-bound",
  best: "bg-primary",
}
