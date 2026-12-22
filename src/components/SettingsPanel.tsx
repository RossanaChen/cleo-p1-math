import { useState } from 'react'
import type { Settings } from '../lib/settings'

const TOGGLES: [keyof Settings, string, string][] = [
  ['autoRead', 'Read questions aloud', 'Speaks each new question.'],
  ['slowVoice', 'Slow voice', 'Reads at a gentler pace.'],
  ['sound', 'Sounds', 'Short chimes for answers and stars.'],
  ['calm', 'Calm mode', 'Soft colours, no movement, no chimes, shorter rounds.'],
  ['bigText', 'Bigger text', 'Larger words and numbers.'],
  ['openAll', 'Open all islands', 'Skip the unlocking, for revising any topic.'],
]

interface Props {
  settings: Settings
  onChange: (s: Settings) => void
  onReset: () => void
}

export function SettingsPanel({ settings, onChange, onReset }: Props) {
  const [sure, setSure] = useState(false)
  return (
    <div className="settings">
      <h1>For grown-ups</h1>
      <label className="name">
        Child's first name
        <input value={settings.name} maxLength={20} onChange={(e) => onChange({ ...settings, name: e.target.value })} />
      </label>
      {TOGGLES.map(([k, title, about]) => (
        <label key={k} className="toggle">
          <input type="checkbox" checked={Boolean(settings[k])} onChange={(e) => onChange({ ...settings, [k]: e.target.checked })} />
          <span>
            <strong>{title}</strong>
            <small>{about}</small>
          </span>
        </label>
      ))}
      <button
        className="plain"
        onClick={() => {
          if (sure) onReset()
          setSure(!sure)
        }}
      >
        {sure ? 'Tap again to erase all stars' : 'Erase all stars'}
      </button>
      <p className="note-text">
        The name, settings and stars stay in this browser on this device. There are no accounts, adverts or tracking. Questions are original practice, not official MOE material.
      </p>
    </div>
  )
}
