/** Scoring and unlocking rules. No timers and no lost lives. */
import { ISLANDS } from '../content/islands'
import type { Island, Level, Question, Rng } from '../content/types'

export type Progress = Record<string, number> // "island/level" -> best stars (1 to 3)

export const key = (island: Island, level: Level) => `${island.id}/${level.id}`

/** A round of different questions. Calm mode is shorter. */
export function buildRound(level: Level, calm: boolean, r: Rng = Math.random): Question[] {
  const size = calm ? 5 : 6
  const seen = new Set<string>()
  const out: Question[] = []
  for (let tries = 0; out.length < size && tries < 200; tries++) {
    const q = level.make(r)
    const id = JSON.stringify([q.prompt, q.visual, q.answer])
    if (!seen.has(id)) {
      seen.add(id)
      out.push(q)
    }
  }
  return out
}

/** Finishing always earns a star. More right on the first try earns more. */
export const starsFor = (firstTry: number, total: number) => (firstTry >= total - 1 ? 3 : firstTry * 2 >= total ? 2 : 1)

export const totalStars = (p: Progress) => Object.values(p).reduce((a, b) => a + b, 0)

export const hasSticker = (island: Island, p: Progress) => island.levels.every((l) => p[key(island, l)])

/** Finish any one round on an island to sail to the next. */
export const isOpen = (index: number, p: Progress, openAll: boolean) =>
  openAll || index === 0 || ISLANDS[index - 1].levels.some((l) => p[key(ISLANDS[index - 1], l)]) || ISLANDS[index].levels.some((l) => p[key(ISLANDS[index], l)])

/** The furthest open island, where the boat waits. */
export function boatAt(p: Progress): number {
  let at = 0
  for (let i = 1; i < ISLANDS.length; i++) if (isOpen(i, p, false)) at = i
  return at
}
