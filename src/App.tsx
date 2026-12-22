import { useEffect, useState } from 'react'
import { SeaMap } from './components/Map'
import { Round } from './components/Round'
import { SettingsPanel } from './components/SettingsPanel'
import { ISLANDS } from './content/islands'
import type { Island, Level } from './content/types'
import { hasSticker, key, totalStars, type Progress } from './lib/game'
import { useProgress, useSettings, type Settings } from './lib/settings'

/** Hash routes keep the phone's Back button working without a router library. */
function useRoute() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const onChange = () => {
      setHash(location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash.replace(/^#\/?/, '').split('/')
}

const Stars = ({ n }: { n: number }) => (
  <span className="stars" role="img" aria-label={`${n} of 3 stars`}>
    {[1, 2, 3].map((i) => (
      <span key={i} className={i <= n ? 'on' : ''}>★</span>
    ))}
  </span>
)

/** Plays a round, then shows the result. */
function Play({ island, level, settings, progress, onStars }: { island: Island; level: Level; settings: Settings; progress: Progress; onStars: (n: number) => void }) {
  const [result, setResult] = useState<{ stars: number; newSticker: boolean }>()
  const [attempt, setAttempt] = useState(0)
  const nextIsland = ISLANDS[ISLANDS.indexOf(island) + 1]

  if (!result)
    return (
      <Round
        key={attempt}
        level={level}
        settings={settings}
        onFinish={(stars) => {
          const after = { ...progress, [key(island, level)]: Math.max(stars, progress[key(island, level)] ?? 0) }
          setResult({ stars, newSticker: !hasSticker(island, progress) && hasSticker(island, after) })
          onStars(stars)
        }}
      />
    )

  return (
    <div className="result">
      <h1>Round done{settings.name ? `, ${settings.name}` : ''}!</h1>
      <Stars n={result.stars} />
      {result.newSticker && (
        <div className="reward">
          <span aria-hidden="true">{island.sticker.emoji}</span>
          <p>New sticker: {island.sticker.name}</p>
        </div>
      )}
      <button className="primary" onClick={() => { setResult(undefined); setAttempt(attempt + 1) }}>Play again</button>
      <a className="button" href={`#/${island.id}`}>Back to {island.title}</a>
      {nextIsland && <a className="button" href={`#/${nextIsland.id}`}>Sail to {nextIsland.title}</a>}
    </div>
  )
}

export function App() {
  const [settings, setSettings] = useSettings()
  const [progress, setProgress] = useProgress()
  const [first, levelId] = useRoute()
  const island = ISLANDS.find((i) => i.id === first)
  const level = island?.levels.find((l) => l.id === levelId)

  useEffect(() => {
    document.documentElement.classList.toggle('calm', settings.calm)
    document.documentElement.classList.toggle('big', settings.bigText)
  }, [settings.calm, settings.bigText])

  const atMap = !island && first !== 'settings' && first !== 'stickers'

  return (
    <>
      <header>
        {atMap ? (
          <a className="nav" href="#/settings">⚙️ Grown-ups</a>
        ) : (
          <a className="nav" href={level ? `#/${island!.id}` : '#/'}>← {level ? 'Back' : 'Map'}</a>
        )}
        <span className="score">
          <span className="nav" aria-label={`${totalStars(progress)} stars so far`}>★ {totalStars(progress)}</span>
          <a className="nav" href="#/stickers">Stickers</a>
        </span>
      </header>

      <main>
        {first === 'settings' ? (
          <SettingsPanel settings={settings} onChange={setSettings} onReset={() => setProgress({})} />
        ) : first === 'stickers' ? (
          <>
            <h1>Sticker book</h1>
            <p className="centre">Finish every game on an island to get its sticker.</p>
            <ul className="stickers">
              {ISLANDS.map((i) => {
                const got = hasSticker(i, progress)
                return (
                  <li key={i.id} className={got ? 'got' : ''}>
                    <span aria-hidden="true">{got ? i.sticker.emoji : '?'}</span>
                    <small>{got ? i.sticker.name : i.title}</small>
                  </li>
                )
              })}
            </ul>
          </>
        ) : island && level ? (
          <Play
            key={key(island, level)}
            island={island}
            level={level}
            settings={settings}
            progress={progress}
            onStars={(n) => setProgress((p) => ({ ...p, [key(island, level)]: Math.max(n, p[key(island, level)] ?? 0) }))}
          />
        ) : island ? (
          <>
            <h1>{island.picture} {island.title}</h1>
            <p className="centre">{island.topic}</p>
            <nav className="levels">
              {island.levels.map((l) => (
                <a key={l.id} href={`#/${island.id}/${l.id}`}>
                  <strong>{l.title}</strong>
                  <Stars n={progress[key(island, l)] ?? 0} />
                </a>
              ))}
            </nav>
          </>
        ) : (
          <>
            <h1 className="title">Number Island</h1>
            <p className="centre">{settings.name ? `Ahoy, ${settings.name}! ` : ''}Tap an island to play.</p>
            <SeaMap progress={progress} openAll={settings.openAll} />
          </>
        )}
      </main>
    </>
  )
}
