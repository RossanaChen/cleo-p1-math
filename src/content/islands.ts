/**
 * Question makers for each island, in the order Primary 1 usually meets the topics.
 * Every question is generated, so a round is different each time.
 * Limits follow the MOE 2021 Primary 1 content: numbers to 100, × within 40,
 * ÷ within 20, money to $1 / $100, time to 5 minutes.
 */
import { int, near, pick, shuffle } from '../lib/random'
import type { Island, Question, Rng, ShapeName, Visual } from './types'

const THINGS = [
  { emoji: '🐚', one: 'shell', many: 'shells' },
  { emoji: '🦀', one: 'crab', many: 'crabs' },
  { emoji: '🐠', one: 'fish', many: 'fish' },
  { emoji: '🥥', one: 'coconut', many: 'coconuts' },
  { emoji: '⭐', one: 'starfish', many: 'starfish' },
  { emoji: '🍌', one: 'banana', many: 'bananas' },
] as const

const SHAPES: ShapeName[] = ['circle', 'square', 'rectangle', 'triangle', 'half circle', 'quarter circle']
const ANIMALS = ['🐢', '🦀', '🐙', '🐬', '🦜', '🐒', '🐘', '🐸', '🦆', '🐇']
const ORDINALS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th']

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
export const numberWord = (n: number): string =>
  n === 100 ? 'one hundred' : n < 20 ? WORDS[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${WORDS[n % 10]}` : '')

const num = (prompt: string, answer: number, hint: string, visual?: Visual): Question => ({ prompt, answer: String(answer), hint, visual })
const choose = (prompt: string, answer: string, options: string[], hint: string, visual?: Visual): Question => ({ prompt, answer, options, hint, visual })

// ---------- Numbers to 10 ----------
const count = (r: Rng) => {
  const t = pick(r, THINGS)
  const n = int(r, 1, 10)
  return num(`How many ${t.many} are there?`, n, 'Touch each one as you count.', { kind: 'objects', emoji: t.emoji, count: n })
}
const bonds = (r: Rng) => {
  const whole = int(r, 4, 10)
  const part = int(r, 1, whole - 1)
  return num(`${part} and what make ${whole}?`, whole - part, `Start at ${part} and count up to ${whole}.`, { kind: 'bond', whole, part })
}
const more = (r: Rng) => {
  const [x, y] = shuffle(r, THINGS)
  const a = int(r, 1, 10)
  let b = int(r, 1, 10)
  if (b === a) b = a === 10 ? 9 : a + 1
  const askMore = r() < 0.5
  const win = askMore === a > b ? x : y
  return choose(`Which group has ${askMore ? 'more' : 'fewer'}?`, win.many, [x.many, y.many], 'Count both groups, then compare.', {
    kind: 'twoSets',
    a: { emoji: x.emoji, count: a },
    b: { emoji: y.emoji, count: b },
  })
}

// ---------- Add and subtract ----------
const addTo = (max: number) => (r: Rng) => {
  const a = int(r, 1, max - 1)
  const b = int(r, 1, max - a)
  return num(`What is ${a} + ${b}?`, a + b, `Start at ${Math.max(a, b)} and count on ${Math.min(a, b)}.`, { kind: 'sum', text: `${a} + ${b}` })
}
const takeFrom = (max: number) => (r: Rng) => {
  const a = int(r, 2, max)
  const b = int(r, 1, a - 1)
  return num(`What is ${a} − ${b}?`, a - b, `Start at ${a} and count back ${b}.`, { kind: 'sum', text: `${a} − ${b}` })
}
const addThree = (r: Rng) => {
  const [a, b, c] = [int(r, 1, 9), int(r, 1, 6), int(r, 1, 5)]
  return num(`What is ${a} + ${b} + ${c}?`, a + b + c, `Add ${a} and ${b} first.`, { kind: 'sum', text: `${a} + ${b} + ${c}` })
}
const stories = (max: number) => (r: Rng) => {
  const t = pick(r, THINGS)
  const plus = r() < 0.5
  const a = int(r, 3, max - 2)
  const b = plus ? int(r, 2, max - a) : int(r, 1, a - 1)
  return plus
    ? num(`You have ${a} ${t.many}. You find ${b} more. How many ${t.many} do you have now?`, a + b, 'Finding more means add.', { kind: 'objects', emoji: t.emoji, count: a })
    : num(`There are ${a} ${t.many}. You give away ${b}. How many are left?`, a - b, 'Giving away means take away.', { kind: 'objects', emoji: t.emoji, count: a, crossed: b })
}

// ---------- Shapes ----------
const nameShape = (r: Rng) => {
  const s = pick(r, SHAPES)
  // A square is also a kind of rectangle, so never offer "rectangle" for a square.
  const others = shuffle(r, SHAPES.filter((x) => x !== s && !(s === 'square' && x === 'rectangle'))).slice(0, 2)
  return choose('What shape is this?', s, shuffle(r, [s, ...others]), 'Look at the sides. Are they straight or curved?', { kind: 'shape', shape: s })
}
const countShape = (r: Rng) => {
  const target = pick(r, SHAPES)
  const n = int(r, 1, 4)
  // Squares stay out of a rectangle hunt, because a square is also a rectangle.
  const fillers = SHAPES.filter((x) => x !== target && !(target === 'rectangle' && x === 'square'))
  const rest = Array.from({ length: int(r, 3, 5) }, () => pick(r, fillers))
  const shapes = shuffle(r, [...Array<ShapeName>(n).fill(target), ...rest])
  return num(`How many ${target}s can you find?`, n, 'Point to each one as you count.', { kind: 'scene', shapes })
}
const pattern = (r: Rng): Question => {
  const unit = shuffle(r, SHAPES).slice(0, pick(r, [2, 3]))
  const items = Array.from({ length: unit.length * 2 + int(r, 0, unit.length - 1) }, (_, i) => unit[i % unit.length])
  const answer = unit[items.length % unit.length]
  const extra = pick(r, SHAPES.filter((x) => !unit.includes(x)))
  return { ...choose('Which shape comes next?', answer, shuffle(r, [...unit, extra]), 'Say the shapes out loud. Listen for the repeat.', { kind: 'pattern', items }), shapeOptions: true }
}

// ---------- Ordinal numbers ----------
const findPlace = (r: Rng) => {
  const animals = shuffle(r, ANIMALS).slice(0, int(r, 5, 8))
  const i = int(r, 0, animals.length - 1)
  const others = shuffle(r, animals.filter((_, k) => k !== i)).slice(0, 2)
  return choose(`They are racing to the flag. Who is ${ORDINALS[i]}?`, animals[i], shuffle(r, [animals[i], ...others]), 'Start counting from the one next to the flag.', { kind: 'queue', animals })
}
const sayPlace = (r: Rng) => {
  const animals = shuffle(r, ANIMALS).slice(0, int(r, 5, 10))
  const i = int(r, 0, animals.length - 1)
  const options = shuffle(r, [i, ...shuffle(r, animals.map((_, k) => k).filter((k) => k !== i)).slice(0, 2)]).map((k) => ORDINALS[k])
  return choose('What place is the animal in the yellow ring?', ORDINALS[i], options, 'Start counting from the one next to the flag.', { kind: 'queue', animals, mark: i })
}

// ---------- Place value and order ----------
const tensOnes = (min: number, max: number) => (r: Rng) => {
  const n = int(r, min, max)
  return num('What number do the blocks show?', n, 'Each long rod is 10. Count the tens first, then the ones.', { kind: 'blocks', tens: Math.floor(n / 10), ones: n % 10 })
}
const beforeAfter = (max: number) => (r: Rng) => {
  const n = int(r, 2, max - 1)
  const after = r() < 0.5
  const ans = after ? n + 1 : n - 1
  return num(`What number comes just ${after ? 'after' : 'before'} ${n}?`, ans, after ? 'Count one more.' : 'Count one less.')
}
const biggest = (max: number) => (r: Rng) => {
  const set = new Set<number>()
  while (set.size < 3) set.add(int(r, 1, max))
  const ns = [...set]
  const big = r() < 0.5
  return choose(`Which number is the ${big ? 'greatest' : 'smallest'}?`, String(big ? Math.max(...ns) : Math.min(...ns)), ns.map(String), 'Compare the tens first. Then compare the ones.')
}
const words = (r: Rng) => {
  const n = int(r, 11, 100)
  const options = near(r, n, 11, 100)
  if (r() < 0.5) return choose(`Which number is "${numberWord(n)}"?`, String(n), options, 'Listen for the tens, then the ones.')
  return choose(`How do you write ${n} in words?`, numberWord(n), options.map((x) => numberWord(Number(x))), 'Say the number slowly.')
}
const patterns = (r: Rng) => {
  const step = pick(r, [1, 2, 5, 10])
  const down = r() < 0.3
  const start = down ? int(r, step * 4, 100) : int(r, 0, 100 - step * 4)
  const seq = Array.from({ length: 5 }, (_, i) => start + (down ? -i : i) * step)
  const gap = int(r, 1, 4)
  return num('Which number is missing?', seq[gap], `The numbers ${down ? 'go down' : 'go up'} by ${step}.`, { kind: 'sequence', items: seq.map((n, i) => (i === gap ? null : n)) })
}

// ---------- Add and subtract within 100 ----------
const column = (op: '+' | '−') => (r: Rng) => {
  const a = op === '+' ? int(r, 12, 80) : int(r, 25, 99)
  const b = op === '+' ? int(r, 11, 100 - a) : int(r, 11, a - 2)
  return num(`What is ${a} ${op} ${b}?`, op === '+' ? a + b : a - b, 'Work out the ones first, then the tens.', { kind: 'column', a, b, op })
}
const mental = (r: Rng) => {
  const tens = r() < 0.5
  const plus = r() < 0.6
  const a = int(r, 21, 79)
  let b: number
  if (tens) b = plus ? int(r, 1, Math.floor((100 - a) / 10)) * 10 : int(r, 1, Math.floor(a / 10)) * 10
  else {
    const ones = a % 10
    // No renaming: the ones never cross a ten.
    const safe = ones === 0 ? (plus ? 9 : 0) : plus ? 9 - ones : ones
    if (safe < 1) return num(`What is ${a} + 10?`, a + 10, 'Only the tens change.', { kind: 'sum', text: `${a} + 10` })
    b = int(r, 1, safe)
  }
  const op = plus ? '+' : '−'
  return num(`What is ${a} ${op} ${b}?`, plus ? a + b : a - b, tens ? 'Only the tens change.' : 'Only the ones change.', { kind: 'sum', text: `${a} ${op} ${b}` })
}

// ---------- Picture graphs ----------
const graphRows = (r: Rng) => {
  const counts = shuffle(r, [2, 3, 4, 5, 6, 7, 8]).slice(0, 3)
  return shuffle(r, THINGS).slice(0, 3).map((t, i) => ({ label: t.many, emoji: t.emoji, count: counts[i] }))
}
const readGraph = (r: Rng) => {
  const rows = graphRows(r)
  if (r() < 0.6) {
    const row = pick(r, rows)
    return num(`How many ${row.label} are there?`, row.count, `Count the pictures in the ${row.label} row.`, { kind: 'graph', rows })
  }
  const most = r() < 0.5
  const win = [...rows].sort((a, b) => (most ? b.count - a.count : a.count - b.count))[0]
  return choose(`What is there the ${most ? 'most' : 'fewest'} of?`, win.label, rows.map((x) => x.label), 'Find the longest and shortest rows.', { kind: 'graph', rows })
}
const compareGraph = (r: Rng) => {
  const rows = graphRows(r)
  const [a, b] = shuffle(r, rows).slice(0, 2).sort((x, y) => y.count - x.count)
  return r() < 0.6
    ? num(`How many more ${a.label} than ${b.label}?`, a.count - b.count, 'Match them one to one. Count the extras.', { kind: 'graph', rows })
    : num(`How many ${a.label} and ${b.label} are there altogether?`, a.count + b.count, 'Altogether means add.', { kind: 'graph', rows })
}

// ---------- Length ----------
const measure = (r: Rng) => {
  const length = int(r, 2, 12)
  const start = r() < 0.7 ? 0 : int(r, 1, 3)
  return num('How long is the pencil in cm?', length, start ? `It starts at ${start}, not 0. Count the spaces.` : 'Look at where the pencil ends.', { kind: 'ruler', length, start })
}
const longer = (r: Rng) => {
  const lengths = shuffle(r, [3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 3)
  const sticks = ['A', 'B', 'C'].map((label, i) => ({ label, length: lengths[i] }))
  const long = r() < 0.5
  const win = [...sticks].sort((a, b) => (long ? b.length - a.length : a.length - b.length))[0]
  return choose(`Which stick is the ${long ? 'longest' : 'shortest'}?`, win.label, ['A', 'B', 'C'], 'All the sticks start at the same line. Look at the ends.', { kind: 'sticks', sticks })
}

// ---------- Multiply and divide ----------
const SIZES: [number, number][] = []
for (let g = 2; g <= 8; g++) for (let e = 2; e <= 10; e++) if (g * e <= 40 && e <= 6) SIZES.push([g, e])

const groupsOf = (r: Rng) => {
  const t = pick(r, THINGS)
  const [groups, each] = pick(r, SIZES)
  return num(`${groups} groups of ${each}. How many ${t.many} altogether?`, groups * each, `Add ${each}, ${groups} times.`, { kind: 'groups', emoji: t.emoji, groups, each })
}
const timesSentence = (r: Rng) => {
  const t = pick(r, THINGS)
  const [groups, each] = pick(r, SIZES.filter(([g, e]) => g !== e))
  const answer = `${groups} × ${each}`
  const options = shuffle(r, [answer, `${groups} × ${each + 1}`, `${groups + 1} × ${each}`])
  return choose('Which one matches the picture?', answer, options, 'Count the groups, then count how many are in one group.', { kind: 'groups', emoji: t.emoji, groups, each })
}
const DIVS: [number, number][] = []
for (let k = 2; k <= 5; k++) for (let e = 2; e <= 10; e++) if (k * e <= 20) DIVS.push([k, e])

const share = (r: Rng) => {
  const t = pick(r, THINGS)
  const [friends, each] = pick(r, DIVS)
  const total = friends * each
  return num(`Share ${total} ${t.many} equally among ${friends} friends. How many does each friend get?`, each, 'Give one to each friend, again and again.', { kind: 'objects', emoji: t.emoji, count: total })
}
const grouping = (r: Rng) => {
  const t = pick(r, THINGS)
  const [size, groups] = pick(r, DIVS)
  const total = size * groups
  return num(`Put ${total} ${t.many} into groups of ${size}. How many groups are there?`, groups, `Circle ${size} at a time.`, { kind: 'objects', emoji: t.emoji, count: total })
}

// ---------- Time ----------
export const timeText = (h: number, m: number) => `${h}:${String(m).padStart(2, '0')}`
const clockRead = (minutes: (r: Rng) => number) => (r: Rng) => {
  const hour = int(r, 1, 12)
  const minute = minutes(r)
  const answer = timeText(hour, minute)
  const next = (hour % 12) + 1
  const wrong = shuffle(r, [timeText(next, minute), timeText(hour, (minute + 30) % 60), timeText(hour, (minute + 5) % 60), timeText(((hour + 10) % 12) + 1, minute)])
  return choose('What time is it?', answer, shuffle(r, [answer, ...wrong.slice(0, 2)]), 'The short hand shows the hour. The long hand shows the minutes.', { kind: 'clock', hour, minute })
}
const DAY = [
  ['You eat breakfast at 7 o\'clock.', 'am'],
  ['You go to bed at 9 o\'clock.', 'pm'],
  ['School starts at half past 7 in the morning.', 'am'],
  ['You eat dinner at 7 o\'clock.', 'pm'],
  ['The sun rises at about 7 o\'clock.', 'am'],
  ['The sun sets at about 7 o\'clock.', 'pm'],
  ['You play in the afternoon at 4 o\'clock.', 'pm'],
  ['You brush your teeth after waking up.', 'am'],
] as const
const amPm = (r: Rng) => {
  if (r() < 0.55) {
    const [text, answer] = pick(r, DAY)
    return choose(`${text} Is it am or pm?`, answer, ['am', 'pm'], 'am is before noon. pm is after noon.')
  }
  const start = int(r, 1, 9)
  const half = r() < 0.5
  const answer = half ? timeText(start, 30) : timeText(start + 1, 0)
  const options = shuffle(r, [timeText(start, 30), timeText(start + 1, 0), timeText(start + 2, 0)])
  return choose(`A show starts at ${start} o'clock. It lasts ${half ? 'half an hour' : '1 hour'}. When does it end?`, answer, options, half ? 'Half an hour is 30 minutes.' : 'One hour later, the hour goes up by 1.', { kind: 'clock', hour: start, minute: 0 })
}

// ---------- Money ----------
const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0)
const cents = (r: Rng) => {
  let values: number[]
  do values = Array.from({ length: int(r, 2, 5) }, () => pick(r, [5, 10, 20, 50]))
  while (sum(values) > 100)
  values.sort((a, b) => b - a)
  return num('How many cents are there?', sum(values), 'Start with the biggest coin and count on.', { kind: 'money', values })
}
const dollars = (r: Rng) => {
  let values: number[]
  do values = Array.from({ length: int(r, 2, 4) }, () => pick(r, [100, 200, 500, 1000, 5000]))
  while (sum(values) > 10000)
  values.sort((a, b) => b - a)
  return num('How many dollars are there?', sum(values) / 100, 'Start with the biggest amount and count on.', { kind: 'money', values })
}

export const ISLANDS: Island[] = [
  { id: 'count', title: 'Count Cove', topic: 'Numbers to 10', picture: '🐚', sticker: { emoji: '🐠', name: 'Clownfish' }, semester: 1,
    levels: [{ id: 'count', title: 'Count them', make: count }, { id: 'bonds', title: 'Number bonds', make: bonds }, { id: 'more', title: 'More or fewer', make: more }] },
  { id: 'plus', title: 'Plus and Minus Beach', topic: 'Add and subtract within 10', picture: '🏖️', sticker: { emoji: '🦀', name: 'Crab' }, semester: 1,
    levels: [{ id: 'add', title: 'Add', make: addTo(10) }, { id: 'take', title: 'Take away', make: takeFrom(10) }, { id: 'story', title: 'Story sums', make: stories(10) }] },
  { id: 'shapes', title: 'Shape Rocks', topic: 'Shapes and patterns', picture: '🔺', sticker: { emoji: '🐙', name: 'Octopus' }, semester: 1,
    levels: [{ id: 'name', title: 'Name the shape', make: nameShape }, { id: 'find', title: 'Find the shapes', make: countShape }, { id: 'pattern', title: 'What comes next', make: pattern }] },
  { id: 'order', title: 'Turtle Track', topic: '1st to 10th', picture: '🐢', sticker: { emoji: '🐢', name: 'Turtle' }, semester: 1,
    levels: [{ id: 'who', title: 'Who is it', make: findPlace }, { id: 'place', title: 'Which place', make: sayPlace }] },
  { id: 'twenty', title: 'Twenty Reef', topic: 'Numbers to 20', picture: '🪸', sticker: { emoji: '🐡', name: 'Pufferfish' }, semester: 1,
    levels: [{ id: 'blocks', title: 'Tens and ones', make: tensOnes(11, 20) }, { id: 'next', title: 'Before and after', make: beforeAfter(20) }, { id: 'big', title: 'Greatest and smallest', make: biggest(20) }] },
  { id: 'bay', title: 'Twenty Bay', topic: 'Add and subtract within 20', picture: '🌊', sticker: { emoji: '🐬', name: 'Dolphin' }, semester: 1,
    levels: [{ id: 'add', title: 'Add', make: addTo(20) }, { id: 'take', title: 'Take away', make: takeFrom(20) }, { id: 'three', title: 'Add three numbers', make: addThree }, { id: 'story', title: 'Story sums', make: stories(20) }] },
  { id: 'graph', title: 'Graph Palms', topic: 'Picture graphs', picture: '🌴', sticker: { emoji: '🦜', name: 'Parrot' }, semester: 1,
    levels: [{ id: 'read', title: 'Read the graph', make: readGraph }, { id: 'compare', title: 'Compare', make: compareGraph }] },
  { id: 'hundred', title: 'Hundred Hill', topic: 'Numbers to 100', picture: '⛰️', sticker: { emoji: '🦩', name: 'Flamingo' }, semester: 1,
    levels: [{ id: 'blocks', title: 'Tens and ones', make: tensOnes(21, 99) }, { id: 'words', title: 'Number words', make: words }, { id: 'big', title: 'Greatest and smallest', make: biggest(100) }, { id: 'pattern', title: 'Number patterns', make: patterns }] },
  { id: 'harbour', title: 'Big Sum Harbour', topic: 'Add and subtract within 100', picture: '⚓', sticker: { emoji: '🐳', name: 'Whale' }, semester: 2,
    levels: [{ id: 'mental', title: 'In your head', make: mental }, { id: 'add', title: 'Add big numbers', make: column('+') }, { id: 'take', title: 'Take away big numbers', make: column('−') }] },
  { id: 'ruler', title: 'Ruler Pier', topic: 'Length in cm', picture: '📏', sticker: { emoji: '🦭', name: 'Seal' }, semester: 2,
    levels: [{ id: 'measure', title: 'Measure it', make: measure }, { id: 'compare', title: 'Longer or shorter', make: longer }] },
  { id: 'times', title: 'Group Grove', topic: 'Multiplication', picture: '🥥', sticker: { emoji: '🐒', name: 'Monkey' }, semester: 2,
    levels: [{ id: 'groups', title: 'Equal groups', make: groupsOf }, { id: 'sentence', title: 'Times sentences', make: timesSentence }] },
  { id: 'share', title: 'Sharing Shore', topic: 'Division', picture: '🍌', sticker: { emoji: '🐘', name: 'Elephant' }, semester: 2,
    levels: [{ id: 'share', title: 'Share equally', make: share }, { id: 'group', title: 'Make groups', make: grouping }] },
  { id: 'clock', title: 'Clock Lighthouse', topic: 'Time', picture: '🕰️', sticker: { emoji: '🦉', name: 'Owl' }, semester: 2,
    levels: [{ id: 'half', title: "O'clock and half past", make: clockRead((r) => pick(r, [0, 30])) }, { id: 'five', title: 'Every 5 minutes', make: clockRead((r) => int(r, 0, 11) * 5) }, { id: 'day', title: 'My day', make: amPm }] },
  { id: 'market', title: 'Treasure Market', topic: 'Money', picture: '🪙', sticker: { emoji: '🧜‍♀️', name: 'Mermaid' }, semester: 2,
    levels: [{ id: 'cents', title: 'Count the cents', make: cents }, { id: 'dollars', title: 'Count the dollars', make: dollars }] },
]
