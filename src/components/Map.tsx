/** The sea map: one island per topic, joined by a sailing route. */
import { useEffect, useRef } from 'react'
import { ISLANDS } from '../content/islands'
import { boatAt, isOpen, key, type Progress } from '../lib/game'

const ROW = 168
const x = (i: number) => (i % 2 ? 70 : 30)

export function SeaMap({ progress, openAll }: { progress: Progress; openAll: boolean }) {
  const boat = boatAt(progress)
  const current = useRef<HTMLLIElement>(null)

  useEffect(() => {
    if (boat > 1) current.current?.scrollIntoView({ block: 'center' })
  }, [boat])

  const route = ISLANDS.map((_, i) => {
    const y = i * ROW + 60
    if (i === 0) return `M ${x(i)} ${y}`
    return `C ${x(i - 1)} ${y - ROW / 2}, ${x(i)} ${y - ROW / 2}, ${x(i)} ${y}`
  }).join(' ')

  return (
    <div className="sea">
      <svg className="route" viewBox={`0 0 100 ${ISLANDS.length * ROW}`} preserveAspectRatio="none" style={{ height: ISLANDS.length * ROW }} aria-hidden="true">
        <path d={route} />
      </svg>
      <ol>
        {ISLANDS.map((island, i) => {
          const open = isOpen(i, progress, openAll)
          const earned = island.levels.reduce((n, l) => n + (progress[key(island, l)] ?? 0), 0)
          const inner = (
            <>
              <span className="land">
                <span aria-hidden="true">{open ? island.picture : '🔒'}</span>
                {i === boat && <span className="boat" aria-label="your boat is here">⛵</span>}
              </span>
              <strong>{island.title}</strong>
              <small>{island.topic}</small>
              {open && <small className="count">★ {earned} of {island.levels.length * 3}</small>}
            </>
          )
          return (
            <li key={island.id} ref={i === boat ? current : undefined} className={i % 2 ? 'right' : 'left'} style={{ height: ROW }}>
              {open ? (
                <a className="island" href={`#/${island.id}`}>{inner}</a>
              ) : (
                <span className="island locked" aria-label={`${island.title}, locked. Play the island before it first.`}>{inner}</span>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
