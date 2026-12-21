import { WholeNumberInput } from "@/components/editor/WholeNumberInput"
import { useI18n } from "@/i18n/I18nProvider"

type WishPointsInputProps = { points: number; number: number; onChange: (points: number) => void }

export function WishPointsInput({ points, number, onChange }: WishPointsInputProps) {
  const { m } = useI18n()
  return <WholeNumberInput value={points} aria-label={`${m.editor.points} · #${number}`} onCommit={onChange} className="font-mono" />
}
