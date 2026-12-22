/** Draws the picture for a question. All artwork here is simple original SVG and emoji. */
import { timeText } from '../content/islands'
import type { ShapeName, Visual } from '../content/types'

const FILL: Record<ShapeName, string> = {
  circle: '#e8604c',
  square: '#1f7a8c',
  rectangle: '#3e8e5b',
  triangle: '#e09b1a',
  'half circle': '#7a5ab5',
  'quarter circle': '#c2477f',
}

export function Shape({ name, size = 64 }: { name: ShapeName; size?: number }) {
  const fill = FILL[name]
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="shape">
      {name === 'circle' && <circle cx="50" cy="50" r="44" fill={fill} />}
      {name === 'square' && <rect x="10" y="10" width="80" height="80" fill={fill} />}
      {name === 'rectangle' && <rect x="2" y="24" width="96" height="52" fill={fill} />}
      {name === 'triangle' && <polygon points="50,8 95,88 5,88" fill={fill} />}
      {name === 'half circle' && <path d="M4 72 A46 46 0 0 1 96 72 Z" fill={fill} />}
      {name === 'quarter circle' && <path d="M14 88 L14 12 A76 76 0 0 1 90 88 Z" fill={fill} />}
    </svg>
  )
}

/** Rows of five, so numbers can be seen as fives and ones. */
function Objects({ emoji, count, crossed = 0 }: { emoji: string; count: number; crossed?: number }) {
  return (
    <div className={count > 10 ? 'objects many' : 'objects'} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={i >= count - crossed ? 'crossed' : ''}>
          {emoji}
        </span>
      ))}
    </div>
  )
}

function Clock({ hour, minute }: { hour: number; minute: number }) {
  const hand = (turn: number, length: number) => {
    const a = turn * 2 * Math.PI
    return { x2: 100 + Math.sin(a) * length, y2: 100 - Math.cos(a) * length }
  }
  return (
    <svg className="clock" viewBox="0 0 200 200" role="img" aria-label="clock face">
      <circle cx="100" cy="100" r="96" fill="#fff" stroke="#16324f" strokeWidth="6" />
      {Array.from({ length: 60 }, (_, i) => (
        <line key={i} x1="100" y1="8" x2="100" y2={i % 5 ? 13 : 19} stroke="#16324f" strokeWidth={i % 5 ? 1 : 3} transform={`rotate(${i * 6} 100 100)`} />
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const p = hand((i + 1) / 12, 66)
        return (
          <text key={i} x={p.x2} y={p.y2 + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill="#16324f">
            {i + 1}
          </text>
        )
      })}
      <line x1="100" y1="100" {...hand((hour + minute / 60) / 12, 36)} stroke="#c8432f" strokeWidth="9" strokeLinecap="round" />
      <line x1="100" y1="100" {...hand(minute / 60, 55)} stroke="#1f7a8c" strokeWidth="5" strokeLinecap="round" />
      <circle cx="100" cy="100" r="7" fill="#16324f" />
    </svg>
  )
}

function Ruler({ length, start }: { length: number; start: number }) {
  const max = 15
  const x = (cm: number) => 15 + cm * 22
  return (
    <svg className="wide" viewBox="0 0 360 110" role="img" aria-label="pencil above a ruler">
      <rect x={x(start)} y="16" width={length * 22 - 16} height="22" fill="#e09b1a" />
      <polygon points={`${x(start + length) - 16},16 ${x(start + length)},27 ${x(start + length) - 16},38`} fill="#f6d88f" />
      <polygon points={`${x(start + length) - 6},23 ${x(start + length)},27 ${x(start + length) - 6},31`} fill="#16324f" />
      {[x(start), x(start + length)].map((px) => (
        <line key={px} x1={px} y1="38" x2={px} y2="56" stroke="#16324f" strokeDasharray="3 3" />
      ))}
      <rect x="4" y="56" width="352" height="46" rx="6" fill="#fff" stroke="#16324f" strokeWidth="2" />
      {Array.from({ length: max + 1 }, (_, i) => (
        <g key={i}>
          <line x1={x(i)} y1="56" x2={x(i)} y2="72" stroke="#16324f" strokeWidth="2" />
          <text x={x(i)} y="90" textAnchor="middle" fontSize="15" fontWeight="700" fill="#16324f">{i}</text>
        </g>
      ))}
      <text x="352" y="99" textAnchor="end" fontSize="10" fill="#16324f">cm</text>
    </svg>
  )
}

/** Plain practice coins and notes, not copies of real currency. */
function Money({ values }: { values: number[] }) {
  return (
    <div className="money">
      {values.map((v, i) =>
        v < 200 ? (
          <span key={i} className={`coin ${v >= 100 ? 'gold' : ''}`}>{v < 100 ? `${v}¢` : '$1'}</span>
        ) : (
          <span key={i} className="note">${v / 100}</span>
        ),
      )}
    </div>
  )
}

export function Picture({ visual: v }: { visual: Visual }) {
  switch (v.kind) {
    case 'objects':
      return <Objects emoji={v.emoji} count={v.count} crossed={v.crossed} />
    case 'twoSets':
      return (
        <div className="two-sets">
          <Objects {...v.a} />
          <Objects {...v.b} />
        </div>
      )
    case 'bond':
      return (
        <svg className="bond" viewBox="0 0 220 160" role="img" aria-label={`number bond: whole ${v.whole}, one part ${v.part}`}>
          <path d="M110 45 L55 115 M110 45 L165 115" stroke="#16324f" strokeWidth="4" />
          {[[110, 40, v.whole], [55, 118, v.part], [165, 118, '?']].map(([cx, cy, label], i) => (
            <g key={i}>
              <circle cx={cx as number} cy={cy as number} r="34" fill={i === 2 ? '#f6d88f' : '#fff'} stroke="#16324f" strokeWidth="4" />
              <text x={cx as number} y={(cy as number) + 11} textAnchor="middle" fontSize="32" fontWeight="700" fill="#16324f">{label}</text>
            </g>
          ))}
        </svg>
      )
    case 'sum':
      return <p className="bignum">{v.text}</p>
    case 'column':
      return (
        <table className="column">
          <tbody>
            <tr><td /><td>{Math.floor(v.a / 10)}</td><td>{v.a % 10}</td></tr>
            <tr className="rule"><td>{v.op}</td><td>{Math.floor(v.b / 10)}</td><td>{v.b % 10}</td></tr>
          </tbody>
        </table>
      )
    case 'shape':
      return <Shape name={v.shape} size={150} />
    case 'scene':
      return (
        <div className="scene">
          {v.shapes.map((s, i) => (
            <Shape key={i} name={s} size={54} />
          ))}
        </div>
      )
    case 'pattern':
      return (
        <div className="pattern">
          {v.items.map((s, i) => (
            <Shape key={i} name={s} size={40} />
          ))}
          <span className="gap">?</span>
        </div>
      )
    case 'queue':
      return (
        <div className="queue">
          <span aria-label="finish flag">🏁</span>
          {v.animals.map((a, i) => (
            <span key={i} className={v.mark === i ? 'marked' : ''}>{a}</span>
          ))}
        </div>
      )
    case 'blocks':
      return (
        <div className="blocks" role="img" aria-label="tens rods and ones cubes">
          {Array.from({ length: v.tens }, (_, i) => (
            <span key={`t${i}`} className="rod" />
          ))}
          <span className="ones">
            {Array.from({ length: v.ones }, (_, i) => (
              <span key={i} className="cube" />
            ))}
          </span>
        </div>
      )
    case 'sequence':
      return (
        <div className="sequence">
          {v.items.map((n, i) => (
            <span key={i} className={n === null ? 'gap' : ''}>{n ?? '?'}</span>
          ))}
        </div>
      )
    case 'graph':
      return (
        <table className="graph">
          <tbody>
            {v.rows.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                <td>{Array.from({ length: row.count }, (_, i) => <span key={i}>{row.emoji}</span>)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    case 'ruler':
      return <Ruler length={v.length} start={v.start} />
    case 'sticks':
      return (
        <div className="sticks">
          {v.sticks.map((s) => (
            <div key={s.label}>
              <b>{s.label}</b>
              <span style={{ width: `${(s.length / 12) * 100}%` }} />
            </div>
          ))}
        </div>
      )
    case 'groups':
      return (
        <div className={v.each > 3 ? 'groups full' : 'groups'}>
          {Array.from({ length: v.groups }, (_, i) => (
            <div key={i}>{Array.from({ length: v.each }, (_, k) => <span key={k}>{v.emoji}</span>)}</div>
          ))}
        </div>
      )
    case 'clock':
      return (
        <div data-time={timeText(v.hour, v.minute)}>
          <Clock hour={v.hour} minute={v.minute} />
        </div>
      )
    case 'money':
      return <Money values={v.values} />
  }
}
