// Teoria musical usada pela página Treinar: notas, acordes, escalas, campos e progressões.

const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
const SOLFA = { C: 'Dó', D: 'Ré', E: 'Mi', F: 'Fá', G: 'Sol', A: 'Lá', B: 'Si' }

// tons como aparecem no seletor
export const KEYS = [
  { pc: 0, name: 'C' }, { pc: 1, name: 'Db' }, { pc: 2, name: 'D' }, { pc: 3, name: 'Eb' },
  { pc: 4, name: 'E' }, { pc: 5, name: 'F' }, { pc: 6, name: 'F#' }, { pc: 7, name: 'G' },
  { pc: 8, name: 'Ab' }, { pc: 9, name: 'A' }, { pc: 10, name: 'Bb' }, { pc: 11, name: 'B' },
]

const FLAT_MAJOR = new Set([1, 3, 5, 8, 10])
const FLAT_MINOR = new Set([0, 2, 3, 5, 7, 10])
export const prefersFlats = (tonic, minor = false) => (minor ? FLAT_MINOR : FLAT_MAJOR).has(tonic)

export const pcOf = (midi) => ((midi % 12) + 12) % 12
export const noteName = (pc, flats = false) => (flats ? FLAT : SHARP)[pcOf(pc)]
export const midiName = (midi, flats = false) => noteName(midi, flats) + (Math.floor(midi / 12) - 1)
export const solfa = (name) => SOLFA[name[0]] + (name.includes('#') ? '♯' : name.includes('b') ? '♭' : '')
export const pretty = (name) => name.replace('#', '♯').replace(/(?<=^[A-G])b/, '♭')

export const CHORD_TYPES = {
  '': { ints: [0, 4, 7], long: 'maior' },
  m: { ints: [0, 3, 7], long: 'menor' },
  dim: { ints: [0, 3, 6], long: 'diminuto' },
  aug: { ints: [0, 4, 8], long: 'aumentado' },
  sus4: { ints: [0, 5, 7], long: 'suspenso' },
  7: { ints: [0, 4, 7, 10], long: 'com sétima' },
  '7M': { ints: [0, 4, 7, 11], long: 'com sétima maior' },
  m7: { ints: [0, 3, 7, 10], long: 'menor com sétima' },
  'm7(b5)': { ints: [0, 3, 6, 10], long: 'meio-diminuto' },
}

export function chord(root, type = '', flats = false) {
  const t = CHORD_TYPES[type]
  const rootName = noteName(root, flats)
  return {
    root: pcOf(root),
    type,
    name: pretty(rootName) + type.replace('b5', '♭5'),
    long: `${solfa(rootName)} ${t.long}`,
    pcs: t.ints.map((i) => pcOf(root + i)),
    notes: t.ints.map((i) => pretty(noteName(root + i, flats))),
  }
}

// voicing em posição fundamental perto do Dó central, para ouvir
export const voicing = (c, base = 60) => {
  const r = base + c.root
  return CHORD_TYPES[c.type].ints.map((i) => r + i)
}

// reconhece o acorde a partir das classes de nota tocadas
export function detectChord(pcsList, flats = false) {
  const pcs = [...new Set(pcsList.map(pcOf))]
  if (pcs.length < 3) return null
  for (const root of pcs) {
    const set = pcs.map((p) => (p - root + 12) % 12).sort((a, b) => a - b).join()
    for (const [type, t] of Object.entries(CHORD_TYPES)) {
      if ([...t.ints].sort((a, b) => a - b).join() === set) return chord(root, type, flats)
    }
  }
  return null
}

export const SCALES = {
  maior: { label: 'Maior', ints: [0, 2, 4, 5, 7, 9, 11], minor: false },
  menor: { label: 'Menor natural', ints: [0, 2, 3, 5, 7, 8, 10], minor: true },
  pentaMaior: { label: 'Pentatônica maior', ints: [0, 2, 4, 7, 9], minor: false },
  pentaMenor: { label: 'Pentatônica menor', ints: [0, 3, 5, 7, 10], minor: true },
  blues: { label: 'Blues', ints: [0, 3, 5, 6, 7, 10], minor: true },
}

export function scale(tonic, kind) {
  const s = SCALES[kind]
  const flats = prefersFlats(tonic, s.minor)
  const pcs = [...s.ints.map((i) => pcOf(tonic + i)), pcOf(tonic)]
  return { pcs, flats, names: pcs.map((p) => pretty(noteName(p, flats))) }
}

const FIELDS = {
  maior: {
    romans: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'],
    ints: [0, 2, 4, 5, 7, 9, 11],
    triads: ['', 'm', 'm', '', '', 'm', 'dim'],
    tetrads: ['7M', 'm7', 'm7', '7M', '7', 'm7', 'm7(b5)'],
  },
  menor: {
    romans: ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'],
    ints: [0, 2, 3, 5, 7, 8, 10],
    triads: ['m', 'dim', '', 'm', 'm', '', ''],
    tetrads: ['m7', 'm7(b5)', '7M', 'm7', 'm7', '7M', '7'],
  },
}

export function harmonicField(tonic, mode = 'maior', tetrads = false) {
  const f = FIELDS[mode]
  const flats = prefersFlats(tonic, mode === 'menor')
  return f.ints.map((i, k) => ({ roman: f.romans[k], ...chord(tonic + i, (tetrads ? f.tetrads : f.triads)[k], flats) }))
}

const P = (roman, off, type = '') => ({ roman, off, type })
export const PROGRESSIONS = [
  { id: 'pop', name: 'Pop ballad', style: 'Pop', steps: [P('I', 0), P('vi', 9, 'm'), P('IV', 5), P('V', 7)] },
  { id: 'praise', name: 'Praise', style: 'Louvor', steps: [P('I', 0), P('V', 7), P('vi', 9, 'm'), P('IV', 5)] },
  { id: 'worship', name: 'Worship', style: 'Louvor', steps: [P('I', 0), P('IV', 5), P('vi', 9, 'm'), P('V', 7)] },
  { id: 'sertanejo', name: 'Sertanejo', style: 'Sertanejo', steps: [P('I', 0), P('V', 7), P('IV', 5), P('V', 7)] },
  { id: 'doowop', name: 'Doo-wop anos 50', style: 'Retrô', steps: [P('I', 0), P('vi', 9, 'm'), P('ii', 2, 'm'), P('V', 7)] },
  { id: 'minorpop', name: 'Pop menor', style: 'Pop', steps: [P('vi', 9, 'm'), P('IV', 5), P('I', 0), P('V', 7)] },
  { id: 'bossa', name: 'Bossa nova', style: 'MPB', steps: [P('ii7', 2, 'm7'), P('V7', 7, '7'), P('I7M', 0, '7M')] },
  { id: 'neosoul', name: 'Neo-soul', style: 'Soul', steps: [P('vi7', 9, 'm7'), P('V7', 7, '7'), P('IV7M', 5, '7M')] },
  { id: 'jazz', name: 'Turnaround de jazz', style: 'Jazz', steps: [P('I7M', 0, '7M'), P('vi7', 9, 'm7'), P('ii7', 2, 'm7'), P('V7', 7, '7')] },
  { id: 'andaluza', name: 'Cadência andaluza', style: 'Flamenco', steps: [P('vi', 9, 'm'), P('V', 7), P('IV', 5), P('III', 4)] },
  { id: 'rnb', name: 'R&B moderno', style: 'R&B', steps: [P('IV7M', 5, '7M'), P('III7', 4, '7'), P('vi7', 9, 'm7'), P('I7', 0, '7')] },
  { id: 'pachelbel', name: 'Pachelbel', style: 'Clássico', steps: [P('I', 0), P('V', 7), P('vi', 9, 'm'), P('iii', 4, 'm'), P('IV', 5), P('I', 0), P('IV', 5), P('V', 7)] },
]

export const progressionChords = (prog, tonic) => {
  const flats = prefersFlats(tonic)
  return prog.steps.map((s) => ({ roman: s.roman, ...chord(tonic + s.off, s.type, flats) }))
}

export const shuffle = (arr) => arr[Math.floor(Math.random() * arr.length)]
