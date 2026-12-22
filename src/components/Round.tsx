import { useCallback, useEffect, useState } from 'react'
import type { Level, Question, ShapeName } from '../content/types'
import { chime, hush, speak } from '../lib/audio'
import { buildRound, starsFor } from '../lib/game'
import type { Settings } from '../lib/settings'
import { Picture, Shape } from './Visual'

const PRAISE = ['Yes!', 'You got it!', 'Well done!', 'Nice counting!', 'Super!']

interface Props {
  level: Level
  settings: Settings
  /** Called once, when the last question is finished. */
  onFinish: (stars: number) => void
}

export function Round({ level, settings, onFinish }: Props) {
  const [questions] = useState<Question[]>(() => buildRound(level, settings.calm))
  const [index, setIndex] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [entry, setEntry] = useState('')
  const [solved, setSolved] = useState(false)
  const [shown, setShown] = useState(false)
  const [firstTry, setFirstTry] = useState(0)

  const q = questions[index]
  const done = solved || shown
  const sound = settings.sound && !settings.calm
  const read = useCallback(() => speak(q.prompt, settings.slowVoice), [q, settings.slowVoice])

  useEffect(() => {
    if (settings.autoRead) read()
    return hush
  }, [read, settings.autoRead])

  const answer = useCallback(
    (value: string) => {
      if (done || value === '') return
      if (value === q.answer) {
        setSolved(true)
        if (wrong.length === 0) setFirstTry((n) => n + 1)
        if (sound) chime('right')
      } else {
        setWrong((w) => [...w, value])
        setEntry('')
        if (sound) chime('wrong')
      }
    },
    [done, q, wrong.length, sound],
  )

  const next = () => {
    if (index + 1 === questions.length) {
      if (sound) chime('win')
      onFinish(starsFor(firstTry, questions.length))
      return
    }
    setIndex(index + 1)
    setWrong([])
    setEntry('')
    setSolved(false)
    setShown(false)
  }

  // A keyboard works too, for laptops.
  useEffect(() => {
    if (q.options || done) return
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) setEntry((v) => (v + e.key).slice(0, 3))
      else if (e.key === 'Backspace') setEntry((v) => v.slice(0, -1))
      else if (e.key === 'Enter') answer(entry)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [q, done, entry, answer])

  return (
    <div className="round">
      <div className="steps" role="img" aria-label={`Question ${index + 1} of ${questions.length}`}>
        {questions.map((_, i) => (
          <span key={i} className={i < index || (i === index && done) ? 'full' : i === index ? 'now' : ''} />
        ))}
      </div>

      <div className="card">
        <p className="prompt">{q.prompt}</p>
        <button className="listen" onClick={read}>🔊 Listen</button>
        {q.visual && <Picture visual={q.visual} />}
      </div>

      <div className="feedback" aria-live="polite">
        {solved && <p className="good">{PRAISE[index % PRAISE.length]}</p>}
        {shown && <p className="good">The answer is {q.shapeOptions ? `the ${q.answer}` : q.answer}.</p>}
        {!done && wrong.length === 1 && <p>Not yet. Try again.</p>}
        {!done && wrong.length >= 2 && <p className="hint">💡 {q.hint}</p>}
      </div>

      {done ? (
        <button className="primary" onClick={next} autoFocus>
          {index + 1 === questions.length ? 'See my stars' : 'Next'}
        </button>
      ) : q.options ? (
        <div className={q.shapeOptions ? 'choices shapes' : q.options.some((o) => o.length > 14 || (o.includes('-') && o.length > 8)) ? 'choices long' : 'choices'}>
          {q.options.map((o) => (
            <button key={o} className={/^\p{Extended_Pictographic}/u.test(o) ? 'choice animal' : 'choice'} disabled={wrong.includes(o)} onClick={() => answer(o)} aria-label={o}>
              {q.shapeOptions ? <Shape name={o as ShapeName} /> : o}
            </button>
          ))}
        </div>
      ) : (
        <div className="pad">
          <output aria-label="your answer">{entry || '?'}</output>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <button key={n} onClick={() => setEntry((v) => (v + n).slice(0, 3))}>{n}</button>
          ))}
          <button onClick={() => setEntry((v) => v.slice(0, -1))} aria-label="rub out">⌫</button>
          <button onClick={() => setEntry((v) => (v + '0').slice(0, 3))}>0</button>
          <button className="ok" onClick={() => answer(entry)} disabled={!entry}>OK</button>
        </div>
      )}

      {!done && wrong.length >= 3 && (
        <button className="plain" onClick={() => setShown(true)}>Show me</button>
      )}
    </div>
  )
}
