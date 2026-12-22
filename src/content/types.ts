export type ShapeName = 'circle' | 'square' | 'rectangle' | 'triangle' | 'half circle' | 'quarter circle'

/** The picture shown above a question. */
export type Visual =
  | { kind: 'objects'; emoji: string; count: number; crossed?: number }
  | { kind: 'twoSets'; a: { emoji: string; count: number }; b: { emoji: string; count: number } }
  | { kind: 'bond'; whole: number; part: number }
  | { kind: 'sum'; text: string }
  | { kind: 'column'; a: number; b: number; op: '+' | '−' }
  | { kind: 'shape'; shape: ShapeName }
  | { kind: 'scene'; shapes: ShapeName[] }
  | { kind: 'pattern'; items: ShapeName[] }
  | { kind: 'queue'; animals: string[]; mark?: number }
  | { kind: 'blocks'; tens: number; ones: number }
  | { kind: 'sequence'; items: (number | null)[] }
  | { kind: 'graph'; rows: { label: string; emoji: string; count: number }[] }
  | { kind: 'ruler'; length: number; start: number }
  | { kind: 'sticks'; sticks: { label: string; length: number }[] }
  | { kind: 'groups'; emoji: string; groups: number; each: number }
  | { kind: 'clock'; hour: number; minute: number }
  | { kind: 'money'; values: number[] } // in cents

export interface Question {
  prompt: string
  visual?: Visual
  /** Shown after two wrong tries. */
  hint: string
  answer: string
  /** Leave out to answer on the number pad. */
  options?: string[]
  /** Draw the options as shapes instead of words. */
  shapeOptions?: boolean
}

export type Rng = () => number

export interface Level {
  id: string
  title: string
  make: (r: Rng) => Question
}

export interface Island {
  id: string
  title: string
  topic: string
  picture: string
  sticker: { emoji: string; name: string }
  semester: 1 | 2
  levels: Level[]
}
