export const SERVICE_SIZE = { width: 184, height: 56 }
export const CLAUSE_SIZE = { width: 232, height: 60 }
export const COLUMN_GAP = 120
export const ROW_GAP = 16
export const HEADER_HEIGHT = 56

export const COLUMN_X = {
  rule: 0,
  service: CLAUSE_SIZE.width + COLUMN_GAP,
  wish: CLAUSE_SIZE.width + COLUMN_GAP + SERVICE_SIZE.width + COLUMN_GAP,
}

export function serviceY(index: number): number {
  return HEADER_HEIGHT + index * (SERVICE_SIZE.height + ROW_GAP)
}

export function stackNearLinks(linkedYs: number[][]): number[] {
  const wanted = linkedYs.map((ys) => (ys.length === 0 ? HEADER_HEIGHT : ys.reduce((sum, y) => sum + y, 0) / ys.length))
  const order = wanted.map((_, index) => index).sort((a, b) => wanted[a] - wanted[b])
  const placed = new Array<number>(wanted.length)
  let nextFree = HEADER_HEIGHT
  for (const index of order) {
    placed[index] = Math.max(wanted[index], nextFree)
    nextFree = placed[index] + CLAUSE_SIZE.height + ROW_GAP
  }
  return placed
}
