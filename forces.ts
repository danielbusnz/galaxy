// The forces between atoms, as tables for atoms.ts: energy and its slope for every pair of sorts of atoms, at ROWS distances.
// Lengths in angstrom, energies in eV, masses in units of 1/12 carbon, time in femtoseconds (1e-15 s).
//
// Hydrogen comes from Schroedinger's equation: two electrons and two protons, 54 waves, every way to place both electrons in them. Everything else are formulas that others have fitted to measurements:
// iron: Finnis and Sinclair 1984; carbon: Tersoff 1988, with a weak pull between the sheets; MgSiO3: Matsui 1994; water: Habershon, Markland and Manolopoulos 2009 (q-TIP4P/F); helium and neon: their measured wells.
// Not there: other elements that react in a gas (they only bounce), electrons that jump to a higher shell or are knocked off, and that light atoms are blurred themselves.
import { BOHR } from './atom'

export const ROWS = 2048
export const HASTE = 9.648533e-3   // 1 eV per angstrom makes a mass of 1 this much faster, angstrom per fs^2
export const KB = 8.617333e-5      // eV per kelvin
const COULOMB = 14.399645, HARTREE = 27.211386   // e^2 / (4 pi eps0), eV angstrom; eV

/** Which formula binds the atoms. PAIRS: nothing but the tables; HYDROGEN: atoms that share electrons; METAL: each atom sits in the electrons of all its neighbours; CARBON: bonds that care about angles; WATER: whole molecules; STILL: nothing moves. */
export const PAIRS = 0, HYDROGEN = 1, METAL = 2, CARBON = 3, WATER = 4, STILL = 9

// two hydrogens so far apart (in bohr): energy (in hartree) with opposite spins, and with equal ones
const APART = [.4, .5, .6, .7, .8, .9, 1, 1.1, 1.2, 1.3, 1.4, 1.45, 1.5, 1.6, 1.7, 1.8, 1.9, 2, 2.2, 2.4, 2.6, 2.8, 3, 3.25, 3.5, 3.75, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 9]
const OPPOSITE = [.8833797, .4767342, .2335374, .0808824, -.0174061, -.0812210, -.1222757, -.1478998, -.1628393, -.1702791, -.1724160, -.1719981, -.1707960, -.1665271, -.1604057, -.1530238, -.1448185, -.1361176, -.1181599, -.1005076, -.0839570, -.0689627, -.0557524, -.0418444, -.0307292, -.0221328, -.0156794, -.0075787, -.0035514, -.0016454, -.0007654, -.0003619, -.0001760, -.0000891, -.0000473, -.0000153]
const ALIKE = [1.5341618, 1.1028660, .8359401, .6608692, .5410158, .4481513, .3783999, .3243455, .2812052, .2458316, .2161293, .2029480, .1907004, .1686050, .1492073, .1320592, .1168363, .1032927, .0804938, .0624393, .0481947, .0370118, .0282770, .0200484, .0140949, .0098233, .0067847, .0031443, .0013942, .0005826, .0002217, .0000697, .0000107, -.0000090, -.0000133, -.0000093]

/** A smooth line through points (a cubic spline). */
function curve(x: number[], y: number[]) {
  const n = x.length, m = x.map(() => 0), u = x.map(() => 0)
  for (let i = 1; i < n - 1; i++) {
    const s = (x[i] - x[i - 1]) / (x[i + 1] - x[i - 1]), p = s * m[i - 1] + 2; m[i] = (s - 1) / p
    u[i] = (6 * ((y[i + 1] - y[i]) / (x[i + 1] - x[i]) - (y[i] - y[i - 1]) / (x[i] - x[i - 1])) / (x[i + 1] - x[i - 1]) - s * u[i - 1]) / p
  }
  for (let i = n - 2; i >= 0; i--) m[i] = m[i] * m[i + 1] + u[i]
  return (t: number) => {
    let i = 0; while (i + 2 < n && x[i + 1] < t) i++
    const h = x[i + 1] - x[i], a = (x[i + 1] - t) / h, b = (t - x[i]) / h; return a * y[i] + b * y[i + 1] + ((a * a * a - a) * m[i] + (b * b * b - b) * m[i + 1]) * h * h / 6
  }
}
// What two hydrogens have whatever their spins do, and what sharing adds or takes (as a logarithm): the energy is both + sharing with opposite spins, both - sharing with equal ones. Sharing is below 0.
const mean = curve(APART, APART.map((_, i) => (OPPOSITE[i] + ALIKE[i]) / 2)), swap = curve(APART, APART.map((_, i) => Math.log((ALIKE[i] - OPPOSITE[i]) / 2)))
export function bothOf(far: number) {
  const r = far / BOHR, v = (r > 9 ? 0 : mean(Math.max(r, .4))) + (r < .4 ? .8 * (1 / r - 2.5) : 0), fade = r < 9 ? Math.exp(-((9 / r - 1) ** 2)) : 1
  return HARTREE * (v - 6.499 / r ** 6 * fade)   // and the weak pull that even closed shells have
}
export function sharingOf(far: number) { return far >= 6.5 ? 0 : -HARTREE * Math.exp(swap(Math.max(far / BOHR, .4))) * (far > 4 ? Math.cos(Math.PI / 2 * (far - 4) / 2.5) ** 2 : 1) }

/** Two atoms that do not bind: well = how deep, in kelvin, at the distance rm (Hepburn's, Scoles' and Penco's shape). */
function shy(r: number, rm: number, well: number) { const fade = r < 1.28 * rm ? Math.exp(-((1.28 * rm / r - 1) ** 2)) : 1; return well * KB / 7.5 * (6 * Math.exp(13.5 * (1 - r / rm)) - 13.5 * (rm / r) ** 6 * fade) }
/** 1 - erf, good to 1e-7 (Numerical Recipes). */
function erfc(x: number) { const t = 1 / (1 + .5 * x); return t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (.37409196 + t * (.09678418 + t * (-.18628806 + t * (.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-.82215223 + t * .17087277))))))))) }
/** Charges, with those further away than `end` evened out (Fennell and Gezelter 2006). */
function charges(r: number, qq: number, end: number, soft: number) {
  if (r >= end) return 0; const edge = erfc(soft * end) / end, slope = edge / end + 2 * soft / Math.sqrt(Math.PI) * Math.exp(-soft * soft * end * end) / end
  return COULOMB * qq * (erfc(soft * r) / r - edge + slope * (r - end))
}
// MgSiO3, for O, Mg, Si: charge, size, softness, pull
const ROCK = [[-.945, 1.8215, .138, 90.61], [.945, .8940, .040, 29.05], [1.890, .7204, .023, 49.30]]
function stony(a: number, b: number, r: number) { const soft = ROCK[a][2] + ROCK[b][2]; return .0433641 * soft * Math.exp((ROCK[a][1] + ROCK[b][1] - r) / soft) - ROCK[a][3] * ROCK[b][3] * .0103643 / r ** 6 }
// where two free atoms of an element pull hardest, angstrom, and how hard, kelvin. Helium, neon and magnesium are measured, hydrogen's is the one with equal spins, the others are only about right
const SHY = [[4.15, 6.46], [2.967, 10.95], [3.9, 50], [3.5, 50], [3.087, 42.25], [3.89, 610], [4.2, 200], [3.6, 200]]

/** Everything about the forces in one matter. sorts: the kinds of atoms (see KINDS in matter.ts), numbered as the tables are; end: no force further away; blur: how far a charge reaches in a plasma or in a white dwarf; charge: of a bare nucleus. */
export interface Forces { law: number; sorts: number[]; end: number; blur: number; charge: number }
export const ROCKY = [3, 5, 6]   // the sorts of MgSiO3

/** The energy of two atoms of sorts a and b, by how far apart they are. */
function pair({ law, sorts, end, blur, charge }: Forces, a: number, b: number): (r: number) => number {
  const x = sorts[a], y = sorts[b], k = Math.min(x, y)
  if (law === METAL) return r => r < 3.4 ? (r - 3.4) ** 2 * (1.2371147 - .3592185 * r - .0385607 * r * r) : 0
  if (law === CARBON) return r => { const q = (3.41 / r) ** 6, away = Math.min(1, Math.max(0, (r - 2.6) / .5)); return .00956 * (q * q - q) * away * away * (3 - 2 * away) }
  if (law === WATER) return a && b ? r => charges(r, .5564 ** 2 * (a === 2 ? -2 : 1) * (b === 2 ? -2 : 1), end, .15) : r => { const q = (3.1589 / r) ** 6; return a || b ? 0 : 4 * .0080310 * (q * q - q) }
  if (sorts === ROCKY) return r => charges(r, ROCK[a][0] * ROCK[b][0], end, .2) + stony(a, b, r) + (r < 1.2 ? 120 * (1.2 - r) ** 2 : 0)
  if (k >= 8) return r => COULOMB * charge * charge / r * Math.exp(-r / blur)   // nuclei without electrons
  if (x >= 8 || y >= 8) return r => shy(r, SHY[k][0] * .7, SHY[k][1]) - COULOMB * .33 / (r * r + 1.5) ** 2
  return r => shy(r, (SHY[x][0] + SHY[y][0]) / 2, Math.sqrt(SHY[x][1] * SHY[y][1]))
}
/** How closely the electrons of a neighbour sit around an iron atom. */
const crowding = (r: number) => r < 3.569745 ? (r - 3.569745) ** 2 + 1.8 * (r - 3.569745) ** 3 / 3.569745 : 0

/** All tables behind each other: sorts x sorts, then two more that hydrogen and iron need. Row i is at end * (i / ROWS)^2, so that they are finer where it is steep. */
export function forceTables(f: Forces) {
  const { law, end } = f, n = f.sorts.length, out = new Float32Array((n * n + 2) * (ROWS + 1) * 2), h = end * 1e-6, least = law === WATER ? .5 : law === HYDROGEN ? .1 : end < 1 ? .002 : .4
  const fill = (tables: number[], e: (r: number) => number, last = 0, lean = 0) => {   // last, lean: taken off so that the pull ends softly
    for (let i = 0; i < ROWS; i++) { const r = Math.max(end * (i / ROWS) ** 2, least), v = e(r) - last - lean * (r - end), d = (e(r + h) - e(r - h)) / 2 / h - lean; for (const k of tables) { const at = (k * (ROWS + 1) + i) * 2; out[at] = v; out[at + 1] = d } }
  }
  for (let a = 0; a < n; a++) for (let b = a; b < n; b++) if (law !== HYDROGEN || a || b) { const e = pair(f, a, b); fill([...new Set([a * n + b, b * n + a])], e, e(end), (e(end) - e(end - h)) / h) }
  if (law === METAL) fill([n * n], crowding)
  if (law === HYDROGEN) { fill([n * n], bothOf, bothOf(end)); fill([n * n + 1], sharingOf) }
  return out
}
