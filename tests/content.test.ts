import { describe, expect, it } from 'vitest'
import { ISLANDS, numberWord, timeText } from '../src/content/islands'
import type { Question } from '../src/content/types'
import { boatAt, buildRound, isOpen, key, starsFor } from '../src/lib/game'

/** A repeatable random source, so a failure can be reproduced. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const evaluate = (text: string) => {
  const parts = text.split(' ')
  return parts.slice(1).reduce((total, part, i) => (i % 2 ? (parts[i] === '+' ? total + Number(part) : total - Number(part)) : total), Number(parts[0]))
}

/** Works the answer out again from the picture, independently of the question maker. */
function check(q: Question) {
  const v = q.visual
  if (!v) return
  const n = Number(q.answer)
  switch (v.kind) {
    case 'sum':
      expect(n).toBe(evaluate(v.text))
      break
    case 'column':
      expect(n).toBe(v.op === '+' ? v.a + v.b : v.a - v.b)
      expect(n).toBeGreaterThan(0)
      expect(n).toBeLessThanOrEqual(100)
      break
    case 'bond':
      expect(n + v.part).toBe(v.whole)
      break
    case 'blocks':
      expect(n).toBe(v.tens * 10 + v.ones)
      break
    case 'scene': {
      const target = q.prompt.replace('How many ', '').replace('s can you find?', '')
      expect(n).toBe(v.shapes.filter((s) => s === target).length)
      if (target === 'rectangle') expect(v.shapes).not.toContain('square')
      break
    }
    case 'shape':
      expect(q.answer).toBe(v.shape)
      if (v.shape === 'square') expect(q.options).not.toContain('rectangle')
      break
    case 'queue': {
      const place = v.mark !== undefined ? v.mark : parseInt(q.prompt.match(/\d+/)![0]) - 1
      expect(q.answer).toBe(v.mark !== undefined ? q.options!.find((o) => parseInt(o) === place + 1) : v.animals[place])
      break
    }
    case 'sequence': {
      const gap = v.items.indexOf(null)
      const full = v.items.map((x, i) => (i === gap ? n : (x as number)))
      const steps = full.slice(1).map((x, i) => x - full[i])
      expect(new Set(steps).size).toBe(1)
      full.forEach((x) => expect(x >= 0 && x <= 100).toBe(true))
      break
    }
    case 'ruler':
      expect(n).toBe(v.length)
      expect(v.start + v.length).toBeLessThanOrEqual(15)
      break
    case 'groups':
      expect(v.groups * v.each).toBeLessThanOrEqual(40)
      if (q.options) expect(q.answer).toBe(`${v.groups} × ${v.each}`)
      else expect(n).toBe(v.groups * v.each)
      break
    case 'money': {
      const total = v.values.reduce((a, b) => a + b, 0)
      if (q.prompt.includes('cents')) {
        expect(n).toBe(total)
        expect(total).toBeLessThanOrEqual(100)
      } else {
        expect(n).toBe(total / 100)
        expect(total).toBeLessThanOrEqual(10000)
      }
      break
    }
    case 'clock':
      if (q.prompt === 'What time is it?') expect(q.answer).toBe(timeText(v.hour, v.minute))
      else expect(q.answer).toBe(q.prompt.includes('half an hour') ? timeText(v.hour, 30) : timeText(v.hour + 1, 0))
      break
    case 'objects': {
      const share = q.prompt.match(/among (\d+) friends|groups of (\d+)/)
      if (share) {
        expect(v.count).toBeLessThanOrEqual(20)
        expect(n * Number(share[1] ?? share[2])).toBe(v.count)
      } else if (q.prompt.includes('You find')) expect(n).toBe(v.count + Number(q.prompt.match(/find (\d+)/)![1]))
      else expect(n).toBe(v.count - (v.crossed ?? 0))
      break
    }
  }
}

describe.each(ISLANDS)('$title', (island) => {
  it.each(island.levels)('$title gives fair questions', (level) => {
    const r = seeded(42)
    for (let i = 0; i < 2000; i++) {
      const q = level.make(r)
      expect(q.prompt).toBeTruthy()
      expect(q.hint).toBeTruthy()
      expect(`${q.prompt} ${q.answer} ${q.options?.join(' ') ?? ''}`).not.toMatch(/undefined|NaN/)
      if (q.options) {
        expect(new Set(q.options).size).toBe(q.options.length)
        expect(q.options).toContain(q.answer)
      } else expect(q.answer).toMatch(/^\d{1,3}$/)
      check(q)
    }
  })

  it.each(island.levels)('$title fills a round', (level) => {
    for (let seed = 1; seed <= 50; seed++) {
      expect(buildRound(level, false, seeded(seed))).toHaveLength(6)
      expect(buildRound(level, true, seeded(seed))).toHaveLength(5)
    }
  })
})

describe('game rules', () => {
  it('writes numbers in words', () => {
    expect([numberWord(8), numberWord(13), numberWord(40), numberWord(57), numberWord(100)]).toEqual(['eight', 'thirteen', 'forty', 'fifty-seven', 'one hundred'])
  })
  it('always gives at least one star', () => {
    expect([starsFor(6, 6), starsFor(5, 6), starsFor(3, 6), starsFor(0, 6)]).toEqual([3, 3, 2, 1])
  })
  it('opens the next island after one round', () => {
    const p = { [key(ISLANDS[0], ISLANDS[0].levels[0])]: 1 }
    expect(isOpen(1, {}, false)).toBe(false)
    expect(isOpen(1, p, false)).toBe(true)
    expect(isOpen(2, p, false)).toBe(false)
    expect(boatAt(p)).toBe(1)
  })
})
