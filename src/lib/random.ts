import type { Rng } from '../content/types'

/** Whole number from min to max, both included. */
export const int = (r: Rng, min: number, max: number) => min + Math.floor(r() * (max - min + 1))

export const pick = <T,>(r: Rng, items: readonly T[]): T => items[Math.floor(r() * items.length)]

export function shuffle<T>(r: Rng, items: readonly T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** The answer plus nearby wrong numbers, shuffled. */
export function near(r: Rng, answer: number, min: number, max: number, size = 3): string[] {
  const set = new Set([answer])
  const spread = shuffle(r, [-1, 1, -2, 2, -10, 10, -3, 3, 4, -4])
  for (const d of spread) {
    if (set.size === size) break
    if (answer + d >= min && answer + d <= max) set.add(answer + d)
  }
  return shuffle(r, [...set]).map(String)
}
