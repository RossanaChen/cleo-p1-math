import { useEffect, useState } from 'react'
import type { Progress } from './game'

export interface Settings {
  name: string
  sound: boolean
  autoRead: boolean
  slowVoice: boolean
  calm: boolean
  bigText: boolean
  openAll: boolean
}

const defaults: Settings = { name: '', sound: true, autoRead: true, slowVoice: true, calm: false, bigText: false, openAll: false }

/** Storage can be blocked or empty; the app still works without it. */
function load<T>(storageKey: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(storageKey)
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback
  } catch {
    return fallback
  }
}

/** State that is remembered on this device only. Nothing is sent anywhere. */
function useStored<T extends object>(storageKey: string, fallback: T) {
  const [value, setValue] = useState<T>(() => load(storageKey, fallback))
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value))
    } catch {
      /* private browsing: keep in memory */
    }
  }, [storageKey, value])
  return [value, setValue] as const
}

export const useSettings = () => useStored<Settings>('island-settings', defaults)
export const useProgress = () => useStored<Progress>('island-progress', {})
