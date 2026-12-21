export function readSaved(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch (error) {
    console.warn(`Can't read "${key}" from browser storage`, error)
    return null
  }
}

export function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch (error) {
    console.warn(`Can't save "${key}" to browser storage`, error)
  }
}
