// What a star or a world is made of, down there: which atoms, how they are bound, how far apart they are, how they move. Follows from its elements and how warm it is, like its surface does (`world` in render.ts).
// All lengths here are in angstrom, 1e-10 metres. The atom in the middle, the one the camera goes for, is at 0, 0, 0.
//
// Simplified, and only here: clouds of atoms in a crystal or in water are those of free atoms, laid over each other (in truth oxygen pulls some of the electrons over from its neighbours).
// Only the bond of H2 is worked out: both electrons, all their ways to avoid each other, 25 round waves; what came out is close to what BOND says. How the atoms move is in forces.ts and atoms.ts; time runs about a trillion times slower than in truth.
import { atom, at, pointAt, POINTS, BOHR, type Orbital } from './atom'
import { PAIRS, HYDROGEN, METAL, CARBON, WATER, STILL, KB, HASTE } from './forces'

type V3 = [number, number, number]
/** SITE numbers per atom, electron, proton or neutron: where it starts, what it is; speed (only of electrons), a random number. NUCLEI: room for protons and neutrons, before the other sites. */
export const SITE = 8, MOST_SITES = 9000, NUCLEI = 60
/** KINDS have a cloud: the eight elements, then hydrogen in H2, what the two share, and an electron that belongs to nobody. After those: a nucleus without electrons (a dot), a proton, a neutron. */
export const KINDS = 11, FREE = 10
const IN_H2 = 8, BOND = 9, BARE = 11, PROTON = 12, NEUTRON = 13
export const RINGS = 256, RIM = 4.5      // points of a cloud as seen from the side; there it ends
const DENSE = .10                        // electrons per cubic bohr. About where the clouds of two bound atoms meet
const PROTONS = [1, 2, 6, 8, 10, 12, 14, 26], WEIGHTS = [1, 4, 12, 16, 20, 24, 28, 56], NAMES = ['Hydrogen', 'Helium', 'Carbon', 'Oxygen', 'Neon', 'Magnesium', 'Silicon', 'Iron']
const TINTS: V3[] = [[.34, .60, 1], [1, .72, .26], [.42, .62, .70], [1, .26, .18], [.80, .40, 1], [.36, 1, .36], [1, .70, .34], [1, .46, .16], [.34, .60, 1], [.34, .60, 1], [.14, .26, 1]]
const GRIP = [13.598, 24.587, 11.260, 13.618, 21.565, 7.646, 8.152, 7.902]   // energy that takes the first electron away, in eV (NIST)
const FERMI = 1e-5                       // in angstrom: the size of a proton

/** name: what the line at the top calls it. sites: see SITE. wide: gas repeats itself after so much, 0 = a solid; reach: further out nothing is drawn; shake: how far neutrons tremble; focus: which cloud is in the middle, KINDS = none.
 *  from, atom, core: distances of the camera: where the first atoms show up, where one fills the picture, where its nucleus does. body: size of the whole star, in metres. tint: of the surface, or minus how hot it is. lone: the nucleus is a single proton. packed: the atoms touch.
 *  law: what moves them, STILL = nothing; box: repeats itself after so much; heat: in kelvin; tick: one step of time, in femtoseconds; fastest: at most so many femtoseconds per second; middle: number of the atom at 0, 0, 0; wild: it gets so hot first, to melt; blur, charge: see Forces. */
export interface Matter {
  name: string; sites: Float32Array<ArrayBuffer>; wide: number; reach: number; shake: number; focus: number; from: number; atom: number; core: number; body: number; tint: V3; haze: number; lone: boolean; packed: boolean
  law: number; box: V3; heat: number; tick: number; fastest: number; middle: number; wild: number; blur: number; charge: number
}
const luck = () => Math.random(), length = (p: V3) => Math.hypot(...p), clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const each = (f: (k: number) => number): V3 => [f(0), f(1), f(2)]
function site(s: number[], p: V3, what: number, v: V3 = [0, 0, 0], own = luck()) { s.push(...p, what, ...v, own) }
/** Any direction, all as likely. */
function way(long: number): V3 { const y = 2 * luck() - 1, a = 2 * Math.PI * luck(), r = Math.sqrt(1 - y * y); return [long * r * Math.cos(a), long * y, long * r * Math.sin(a)] }

/** How many of a kind of atom have lost an electron, 0 to 1: Saha's equation, only the first electron. t: kelvin, n: particles per cubic metre. */
export function torn(grip: number, t: number, n: number) { const s = 2.4146e21 * t ** 1.5 * Math.exp(-grip / (KB * t)) / n; return s > 1e9 ? 1 : (-s + Math.sqrt(s * s + 4 * s)) / 2 }
/** How much of the hydrogen is H2, 0 to 1: the same balance between two atoms and a molecule that turns (4.478 eV holds it together, its turning starts at 87.6 K). */
export function paired(t: number, n: number) { const k = 4 * 1.88e26 * .3535534 * t ** 1.5 * Math.exp(-4.478 / (KB * t)) * 175.2 / t / n; return k > 1e9 ? 0 : 1 - (-k + Math.sqrt(k * k + 8 * k)) / 4 }   // k = alone^2 / pairs

/** The protons and neutrons of an atom's nucleus: balls that hold together and cannot get into each other. How they really lie is not known: they have no fixed place. */
function nucleus(s: number[], protons: number, neutrons: number) {
  const n = protons + neutrons, p = Array.from({ length: n }, () => way(2 * luck()))
  for (let round = 0; round < 300; round++) for (let i = 0; i < n; i++) {
    const a = each(k => p[i][k] * .985)
    for (const b of p) if (b !== p[i]) { const x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2], far = Math.sqrt(x * x + y * y + z * z) + 1e-9, f = (1.7 - far) / far * .5; if (f > 0) { a[0] += x * f; a[1] += y * f; a[2] += z * f } }
    p[i] = a
  }
  for (let i = 0; i < n; i++) site(s, each(k => p[i][k] * FERMI), n === 1 || Math.floor((i + 1) * protons / n) > Math.floor(i * protons / n) ? PROTON : NEUTRON)   // spread evenly between the two sorts
  while (s.length < NUCLEI * SITE) s.push(0)
}
const coreOf = (e: number) => Math.max(1.2 * Math.cbrt(WEIGHTS[e]), 1) * FERMI * 3.4

/** A gas. parts: how many of 1000 particles are of each element; n: how many per cubic metre. */
export function gas(parts: number[], t: number, n: number): Matter {
  const many = 1400, wide = Math.cbrt(many / n) * 1e10, sum = parts.reduce((a, b) => a + b), most = parts.indexOf(Math.max(...parts)), bare = torn(GRIP[most], t, n), pairs = parts[0] > 0 ? paired(t, n) : 0, s: number[] = [], taken: V3[] = []
  nucleus(s, PROTONS[most], WEIGHTS[most] - PROTONS[most]); const anywhere = () => each(() => (luck() - .5) * wide)
  const focus = most === 0 && bare > .5 ? KINDS : most === 0 && pairs > .5 ? IN_H2 : most; let naked = false
  for (let i = 0; i < many; i++) {
    let e = most, p: V3 = [0, 0, 0]; if (i) { let x = luck() * sum; e = 0; while (e < 7 && x >= parts[e]) x -= parts[e++] }
    if (i) for (let tries = 0; tries < 20; tries++) { p = anywhere(); if (!taken.some(q => Math.abs(p[0] - q[0]) < 4 && Math.abs(p[1] - q[1]) < 4 && Math.abs(p[2] - q[2]) < 4)) break }   // not where another one is
    taken.push(p); const pair = e === 0 && (i ? luck() < pairs : focus === IN_H2), last = s.length; site(s, p, 0)
    if (pair) { const arm = way(.742); site(s, each(k => p[k] + arm[k]), 0); continue }
    const lost = i ? luck() < torn(GRIP[e], t, n) : focus === KINDS; if (lost && e === 0) naked = true; s[last + 3] = lost && e === 0 ? BARE : e
    if (lost) site(s, anywhere(), FREE, way(4 * Math.sqrt(KB * t * HASTE)))                                 // in truth 25 times as fast
  }
  return {
    name: bare > .5 ? `${NAMES[most]} plasma` : focus === IN_H2 ? 'Hydrogen molecules' : `${NAMES[most]} gas`, sites: new Float32Array(s), wide, reach: wide / 2, shake: 0, focus, from: wide * .42, atom: 3.4, core: coreOf(most), body: 7e8, tint: [1, .8, .5], haze: 0, lone: most === 0, packed: false,
    law: parts[0] > 0 ? HYDROGEN : PAIRS, box: [wide, wide, wide], heat: t, tick: .25, fastest: 1500, middle: 0, wild: 0, charge: 1, blur: naked ? Math.sqrt(KB * t / (8 * Math.PI * 14.4 * n * 1e-30)) : 0,
  }
}
function solid(name: string, s: number[], e: number, box: V3, t: number, law: number, middle: number): Matter {
  const reach = Math.min(...box) / 2
  return { name, sites: new Float32Array(s), wide: 0, reach, shake: 0, focus: e, from: reach * .75, atom: 3.4, core: coreOf(e), body: 6e6, tint: [.5, .5, .5], haze: 0, lone: false, packed: true, law, box, heat: t, tick: 1, fastest: 250, middle, wild: 0, blur: 0, charge: 1 }
}
/** A crystal: basis = what is in one cell of size a, places as parts of the cell; turns: how many cells in each direction. The first atom of the cell in the middle becomes the middle. */
function crystal(name: string, a: V3, basis: [at: V3, what: number][], turns: V3, t: number, law: number) {
  const e = basis[0][1], s: number[] = [], half = turns.map(n => Math.floor(n / 2)); let middle = 0; nucleus(s, PROTONS[e], WEIGHTS[e] - PROTONS[e])
  for (let x = 0; x < turns[0]; x++) for (let y = 0; y < turns[1]; y++) for (let z = 0; z < turns[2]; z++) {
    const cell = [x - half[0], y - half[1], z - half[2]]; if (!cell[0] && !cell[1] && !cell[2]) middle = s.length / SITE - NUCLEI
    for (const [p, what] of basis) site(s, each(k => (cell[k] + p[k] - basis[0][0][k]) * a[k]), what)
  }
  return solid(name, s, e, each(k => a[k] * turns[k]), t, law, middle)
}
/** From b to a, the short way around the box. */
const across = (a: V3, b: V3, box: V3) => each(k => { const d = a[k] - b[k]; return d - box[k] * Math.round(d / box[k]) })
/** Ice as in a snowflake: every oxygen has four others around it, 2.76 apart. Between two of them sits one hydrogen, close to one of them, and every oxygen has two of its own: Bernal's and Fowler's rule.
 *  To follow it, walk along the bonds in any order until every one has been used, and give each hydrogen to the oxygen you come from: who is walked through gets one and passes one. */
export function ice(t: number): Matter {
  const a: V3 = [4.52, 7.829, 7.36], turns = [7, 4, 4], box = each(k => a[k] * turns[k]), o: V3[] = [], s: number[] = []
  const basis = [[0, .3333, .0625], [.5, .8333, .0625], [0, .6667, .9375], [.5, .1667, .9375], [0, .3333, .4375], [.5, .8333, .4375], [0, .6667, .5625], [.5, .1667, .5625]]
  for (let x = 0; x < turns[0]; x++) for (let y = 0; y < turns[1]; y++) for (let z = 0; z < turns[2]; z++) for (const p of basis) o.push([(x + p[0]) * a[0], (y + p[1] - .3333) * a[1], (z + p[2] - .0625) * a[2]])
  const near = o.map((p, i) => o.flatMap((q, j) => i !== j && length(across(p, q, box)) < 3 ? [j] : [])), arms = o.map((): V3[] => [])
  for (let from = 0; from < o.length; from++) for (let here = from; near[here].length;) {
    const [to] = near[here].splice(Math.floor(luck() * near[here].length) % near[here].length, 1); near[to].splice(near[to].indexOf(here), 1)
    const p = across(o[to], o[here], box); arms[here].push(each(k => p[k] * .96 / 2.76)); here = to
  }
  nucleus(s, 8, 8); o.forEach((p, i) => { site(s, p, 3); for (const arm of arms[i]) site(s, each(k => p[k] + arm[k]), 0) })
  return { ...solid('Ice', s, 3, box, t, WATER, 0), tick: .5, fastest: 150 }
}
/** Water, H2O: .942 from oxygen to hydrogen and 107.4 degrees between them when it is alone; in the liquid they stretch. n: 33 molecules in a cube of 10 angstrom when it is liquid, otherwise steam. */
function water(name: string, t: number, n: number): Matter {
  const s: number[] = [], side = 11, many = side ** 3, middle = (many - 1) / 2, wide = Math.cbrt(many / n) * 1e10, gap = wide / side; nucleus(s, 8, 8)
  for (let i = 0; i < many; i++) {
    const cell = [i % side, Math.floor(i / side) % side, Math.floor(i / side / side)]; let p = each(k => (cell[k] - 5) * gap + (luck() - .5) * gap * .1); if (i === middle) p = [0, 0, 0]
    const own = luck(), one = way(1), flat = cross(one, way(1)), l = length(flat); site(s, p, 3, [0, 0, 0], own)
    site(s, each(k => p[k] + one[k] * .942), 0); site(s, each(k => p[k] + .942 * (one[k] * -.29904 + flat[k] / l * .95424)), 0)
  }
  const wet = n > 1e28
  return { ...solid(name, s, 3, [wide, wide, wide], t, WATER, middle * 3), wide, reach: wide / 2, from: wide * .42, tint: [.2, .4, .8], packed: wet, tick: .5, fastest: wet ? 200 : 1500 }
}

/** What star or world b (20 numbers, struct Body in render.ts) is made of. warm: how warm it is there when it does not shine, in kelvin. */
export function matterOf(b: ArrayLike<number>, warm: number): Matter {
  const e = Array.from({ length: 8 }, (_, k) => b[8 + k]), stage = b[17], temp = b[19], suns = Math.max(b[16] / Math.max(b[0], 1) ** (2 / 3), 1e-9), parts = e.map((x, k) => x / WEIGHTS[k])   // from shares of the mass to numbers of atoms
  if (stage === 8) {   // a neutron star: neutrons side by side, 1.9 fm apart, one proton for about 20 of them
    const s: number[] = Array(NUCLEI * SITE).fill(0)
    for (let x = -5; x < 6; x++) for (let y = -5; y < 6; y++) for (let z = -5; z < 6; z++) { const cell = [x, y, z], p = each(k => (cell[k] * 1.9 + (x || y || z ? (luck() - .5) * .7 : 0)) * FERMI); if (length(p) < 10 * FERMI) site(s, p, luck() < .05 ? PROTON : NEUTRON) }
    return { name: 'Neutrons side by side', sites: new Float32Array(s), wide: 0, reach: 1, shake: .2 * FERMI, focus: KINDS, from: 13 * FERMI, atom: 11 * FERMI, core: 7 * FERMI, body: 1.2e4, tint: [.6, .75, 1], haze: 0, lone: false, packed: false, law: STILL, box: [1, 1, 1], heat: 0, tick: 0, fastest: 0, middle: 0, wild: 0, blur: 0, charge: 0 }
  }
  if (stage === 7) {   // a white dwarf: a crystal of nuclei in a sea of electrons, at a ton per cubic centimetre, about a million degrees inside
    const one = e[3] > e[2] ? 3 : 2, m = crystal(`${NAMES[one]} nuclei in a sea of electrons`, [.0342, .0342, .0342], [[[0, 0, 0], one], [[.5, .5, .5], one]], [14, 14, 14], 1e6, PAIRS)
    for (let i = NUCLEI * SITE + 3; i < m.sites.length; i += SITE) m.sites[i] = BARE
    return { ...m, focus: KINDS, from: .2, atom: .05, body: 7e6, tint: [.7, .82, 1], haze: .35, packed: false, tick: 3e-4, fastest: .05, blur: .043, charge: PROTONS[one] }
  }
  if (temp > 0 || stage === 9) return { ...gas(parts, temp > 0 ? temp : 100, temp > 0 ? 1e23 : 1e21), body: temp > 0 ? 7e8 * suns ** .8 : 1e17, tint: temp > 0 ? [-temp, 0, 0] : [.2, .1, .14] }   // where the light of a star comes from: about 1e23 per cubic metre
  // the same chemistry as in `world`: magnesium and silicon take the oxygen first, what is left makes water with the hydrogen
  const t = Math.max(warm, 20), left = Math.max(e[3] - .916 * (e[5] + e[6]), 0), wet = Math.min(e[0] * 9, left * 1.125), size = 6.4e6 * (suns / 3e-6) ** .27, air = 1e5 / (1.380649e-23 * t)   // air: as many per cubic metre as at the pressure of ours
  if (e[0] + e[1] - wet / 9 > .5) return { ...gas([parts[0], parts[1], 0, 0, 0, 0, 0, 0], t, air), body: 7e7, tint: [.8, .6, .4] }
  if (wet > .15) return { ...(t < 273 ? ice(t) : t < 373 ? water('Water', t, 3.34e28) : water('Steam', t, air)), body: size, tint: t < 273 ? [.75, .85, .95] : [.1, .3, .7] }
  const stone = (e[5] + e[6]) * 1.916
  if (e[2] > stone && e[2] > e[7]) {   // graphite: sheets of six-sided rings, 1.46 from atom to atom with these forces (in truth 1.42) and 3.35 from sheet to sheet
    const rings: V3[] = [[0, 0, 0], [.5, .5, 0], [0, .3333, 0], [.5, .8333, 0], [0, .3333, .5], [.5, .8333, .5], [0, .6667, .5], [.5, .1667, .5]]
    return { ...crystal('Graphite', [2.529, 4.38, 6.76], rings.map(p => [p, 2]), [16, 9, 6], t, CARBON), body: size, tint: [.12, .12, .13], tick: .7, fastest: 120 }
  }
  if (e[7] > stone) {
    const melt = t > 1811, a = 2.8665 * (1 + 1.3e-5 * t) * (melt ? 1.012 : 1)   // heat makes it grow
    return { ...crystal(melt ? 'Molten iron' : 'Iron', [a, a, a], [[[0, 0, 0], 7], [[.5, .5, .5], 7]], [14, 14, 14], t, METAL), wild: melt ? 7000 : 0, tick: 2, body: size, tint: [.42, .24, .16] }
  }
  // rock: MgSiO3 as it is deep inside the earth, silicon between six oxygens. Near the surface the same atoms form long chains
  const melt = t > 1830, a = 3.455 * (1 + 1e-5 * t) * (melt ? 1.04 : 1)
  return { ...crystal(melt ? 'Molten rock, MgSiO3' : 'Rock, MgSiO3', [a, a, a], [[[.5, .5, .5], 6], [[0, 0, 0], 5], [[.5, .5, 0], 3], [[.5, 0, .5], 3], [[0, .5, .5], 3]], [10, 10, 10], t, PAIRS), wild: melt ? 6000 : 0, body: size, tint: [.5, .42, .34] }
}

/** How far from the middle point i of a cloud is, in angstrom. */
export const ring = (i: number) => (i / (RINGS - 1)) ** 2 * RIM
/** For each orbital: all of one electron that is behind a point so far from the middle, and the part of it weighted by (far / r)^2, which the dumbbells need. */
function seenThrough(whole: Orbital[], far: number) {
  const out = whole.map(() => [0, 0]); let before = 0
  for (let i = 0; i < 220; i++) {
    const z = 1e-4 * Math.exp(i * .055), step = z - before, mid = (z + before) / 2, r2 = far * far + mid * mid, x = Math.max(pointAt(Math.sqrt(r2)), 1), j = Math.floor(x); before = z; if (j + 1 >= POINTS) break
    for (let o = 0; o < out.length; o++) { const u = whole[o].u, w = u[j] * (1 - x + j) + u[j + 1] * (x - j), d = 2 * step * w * w / (4 * Math.PI * r2); out[o][0] += d; out[o][1] += d * far * far / r2 }
  }
  return out
}
/** The cloud of an element as seen from the side, RINGS points out to RIM, closer together in the middle. 8 numbers each: colour, how many electrons per square angstrom are behind that point,
 *  then the same for one electron in the dumbbell of the outer shell (carbon, oxygen, silicon), lying across and pointing at us, then the radius of the ball that is denser than DENSE. The inner shells are whiter. */
export function cloudOf(kind: number) {
  const out = new Float32Array(RINGS * 8), tint = TINTS[kind], two = BOHR * BOHR; let whole: Orbital[], k = 1, ball = 0
  if (kind >= IN_H2) {
    // the fit to H2: two hydrogens a little smaller than alone, and .327 electrons between them. A free electron is as blurred as its heat allows, here for 10000 K: 7.5 angstrom, drawn smaller
    const w = kind === BOND ? 1.568 : .35, u = Float64Array.from({ length: POINTS }, (_, i) => at(i) * (kind === IN_H2 ? 2 * 1.104 ** 1.5 * Math.exp(-1.104 * at(i)) : Math.sqrt(4 * Math.PI * (w / Math.PI) ** 1.5 * Math.exp(-w * at(i) ** 2))))
    k = kind === IN_H2 ? .8365 : kind === BOND ? .327 : 1; whole = [{ n: 1, l: 0, many: 1, energy: 0, u }]
  } else whole = atom(PROTONS[kind]).orbitals
  const outer = Math.max(...whole.map(o => o.n)); for (let i = 0; i < POINTS; i++) if (whole.reduce((d, o) => d + o.many * k * o.u[i] ** 2, 0) / (4 * Math.PI * at(i) ** 2) > DENSE) ball = at(i) * BOHR
  for (let i = 0; i < RINGS; i++) {
    const rgb = [0, 0, 0]; let sum = 0, wide = 0, along = 0
    for (const [q, [one, side]] of seenThrough(whole, ring(i) / BOHR).entries()) {
      const o = whole[q], here = one * o.many * k / two, white = 1 - .75 ** ((outer - o.n) * 1.6); sum += here; for (let c = 0; c < 3; c++) rgb[c] += here * (tint[c] + (1 - tint[c]) * white)
      if (o.l === 1 && o.n === outer) { wide = 3 * side / two; along = 3 * (one - side) / two }
    }
    out.set([...rgb.map(c => c / Math.max(sum, 1e-30)), sum, wide, along, ball], i * 8)
  }
  return out
}

/** The way down: so far the first atoms are there, and so far one of them fills the picture. */
export const SURFACE = .3, ALONE = .66
/** How far the camera is from the middle, in angstrom. dive: 0 = still above the surface, 1 = at the nucleus. */
export function depthAt(m: Matter, dive: number) {
  const stops = [m.body * 1e10, m.from, m.atom, m.core], turns = [0, SURFACE, ALONE, 1], i = dive < SURFACE ? 0 : dive < ALONE ? 1 : 2
  return stops[i] * (stops[i + 1] / stops[i]) ** clamp((dive - turns[i]) / (turns[i + 1] - turns[i]), 0, 1)
}
/** A length as people say it. */
export function lengthText(metres: number) {
  const [unit, name] = ([[9.4607e15, 'light years'], [1e3, 'km'], [1, 'm'], [1e-3, 'mm'], [1e-6, 'micrometres'], [1e-9, 'nanometres'], [1e-12, 'picometres']] as const).find(([u]) => metres >= .95 * u) ?? [1e-15, 'femtometres']
  const x = metres / unit, digits = 10 ** Math.floor(Math.log10(x)), n = x < 1 ? Math.round(x * 10) / 10 : x < 10 ? Math.round(x) : Math.round(Math.round(x / digits) * digits)
  if (n === 1) return `1 ${name.replace('metres', 'metre').replace('years', 'year')}`
  return `${n < 1 ? n.toFixed(1) : n < 1e6 ? n.toLocaleString('en') : n < 1e9 ? `${Math.floor(n / 1e6)} million` : `${Math.floor(n / 1e9)} billion`} ${name}`
}
/** The line at the top while the camera is inside. wide: of the picture, in metres; pace: femtoseconds per second. */
export function matterText(m: Matter, dive: number, wide: number, pace: number) {
  const what = m.body < 1e5 || dive < ALONE - .05 || m.focus >= KINDS && dive < .85 ? m.name : dive < .85 ? `${NAMES[m.focus >= 8 ? 0 : m.focus]} atom, its electron cloud` : m.lone ? 'One proton' : 'Protons and neutrons'
  if (pace <= 0 || dive < SURFACE || dive > .85) return `${what} · ${lengthText(wide)} across`
  const slow = 1e15 / pace, [n, name] = slow < 9.5e11 ? [slow / 1e9, 'billion'] : slow < 9.5e14 ? [slow / 1e12, 'trillion'] : [slow / 1e15, 'quadrillion'], digit = 10 ** Math.floor(Math.log10(n))   // so many times slower than in truth
  return `${what} · ${lengthText(wide)} across · ${Math.round(Math.round(n / digit) * digit)} ${name} times slower`
}
