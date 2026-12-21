import { useEffect, useState } from "react"

export const SPEEDS = [1, 2, 4, 8, 16]
const DEFAULT_SPEED_INDEX = 1

export function usePlayback(total: number) {
  const [step, setStep] = useState(1)
  const [playing, setPlaying] = useState(false)
  const [speedIndex, setSpeedIndex] = useState(DEFAULT_SPEED_INDEX)

  useEffect(() => {
    setStep(1)
    setPlaying(false)
  }, [total])

  useEffect(() => {
    if (!playing) return
    if (step >= total) {
      setPlaying(false)
      return
    }
    const timer = setTimeout(() => setStep((current) => Math.min(current + 1, total)), 1000 / SPEEDS[speedIndex])
    return () => clearTimeout(timer)
  }, [playing, step, total, speedIndex])

  const goTo = (next: number) => setStep(Math.max(1, Math.min(total, next)))
  return {
    step,
    playing,
    speedIndex,
    setSpeedIndex,
    togglePlay: () => {
      if (step >= total) setStep(1)
      setPlaying((current) => !current)
    },
    back: () => goTo(step - 1),
    forward: () => goTo(step + 1),
    restart: () => goTo(1),
    end: () => goTo(total),
  }
}
