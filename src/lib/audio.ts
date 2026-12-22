/** Read-aloud and small chimes, both using what the browser already has. */

const spoken = (text: string) =>
  text
    .replace(/−/g, ' minus ')
    .replace(/\+/g, ' plus ')
    .replace(/×/g, ' times ')
    .replace(/\bcm\b/g, 'centimetres')
    .replace(/\bam\b(?= (or|is))/g, 'A M')
    .replace(/\bpm\b/g, 'P M')

export function speak(text: string, slow: boolean) {
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(spoken(text))
  u.lang = 'en-GB'
  u.rate = slow ? 0.8 : 1
  speechSynthesis.speak(u)
}

export const hush = () => {
  if ('speechSynthesis' in window) speechSynthesis.cancel()
}

let ctx: AudioContext | undefined

export function chime(kind: 'right' | 'wrong' | 'win') {
  try {
    ctx ??= new AudioContext()
    const notes = { right: [659, 880], wrong: [294], win: [523, 659, 784, 1047] }[kind]
    notes.forEach((freq, i) => {
      const at = ctx!.currentTime + i * 0.12
      const osc = ctx!.createOscillator()
      const gain = ctx!.createGain()
      osc.type = 'triangle'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.12, at)
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.25)
      osc.connect(gain).connect(ctx!.destination)
      osc.start(at)
      osc.stop(at + 0.25)
    })
  } catch {
    /* sound is a bonus, never required */
  }
}
