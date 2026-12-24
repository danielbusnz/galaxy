// The electrons of an atom, worked out from the laws: only the charge of the nucleus and how many electrons sit in which orbital go in.
//
// Hydrogen has one electron and is exact. With more electrons nobody can solve Schroedinger's equation exactly, so this does what most of chemistry and solid state physics does (Kohn and Sham, 1965,
// local density approximation): each electron moves in the pull of the nucleus and the average push of all electrons, plus a correction for how they avoid each other, until the cloud that comes out is the cloud that went in.
// Not in it: relativity (it matters for the innermost electrons of iron, about 1 %) and spin.
// Units are those of atoms: lengths in bohr (.529 angstrom), energies in hartree (27.2 eV).

/** Points where everything is known: r = NEAR * e^(i * STEP), close together at the nucleus and wide apart outside. */
export const POINTS = 700, BOHR = .529177210903 // in angstrom
const NEAR = 1e-5, STEP = .0218, FOUR = 4 * Math.PI

/** n, l as usual, how many electrons are in it, their energy, and the wave: u = r * R(r), so that u^2 is where the electron is. */
export interface Orbital { n: number; l: number; many: number; energy: number; u: Float64Array }

export const at = (i: number) => NEAR * Math.exp(i * STEP), pointAt = (r: number) => Math.log(r / NEAR) / STEP
const R = Float64Array.from({ length: POINTS }, (_, i) => at(i)), R2 = R.map(r => r * r)

/** Which orbitals the electrons fill: the order of the periodic table. Good up to iron. */
function filled(z: number) {
  const out: [n: number, l: number, many: number][] = []
  for (const [n, l] of [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [4, 0], [3, 2]]) { const here = Math.min(z, 2 * (2 * l + 1)); if (!here) break; out.push([n, l, here]); z -= here }
  return out
}
/** How strongly the wave bends at point i, as Numerov's method wants it. l2: (l + 1/2)^2. */
const bend = (v: Float64Array, l2: number, e: number, i: number) => 1 - STEP * STEP / 12 * (l2 + 2 * R2[i] * (v[i] - e))
/** The wave of energy e in the potential v, from the nucleus outwards (Numerov on the logarithmic grid, u = sqrt(r) * y). Gives back how often it crosses zero. */
function outwards(v: Float64Array, l: number, e: number, y: Float64Array, to: number) {
  const half = l + .5, l2 = half * half; y[0] = R[0] ** half; y[1] = R[1] ** half
  let nodes = 0, a = bend(v, l2, e, 0), b = bend(v, l2, e, 1)
  for (let i = 2; i <= to; i++) {
    const d = bend(v, l2, e, i); if (d < .5) return nodes                  // so deep where the electron cannot be that the steps are too wide: no more crossings
    y[i] = ((12 - 10 * b) * y[i - 1] - a * y[i - 2]) / d
    if (y[i] < 0 !== y[i - 1] < 0) nodes++
    if (Math.abs(y[i]) > 1e200) return nodes                               // running away: no more crossings
    a = b; b = d
  }
  return nodes
}
/** Finds the orbital with n - l - 1 crossings: too much energy and the wave crosses once more, too little and it does not. */
function orbital(v: Float64Array, n: number, l: number, many: number, z: number): Orbital {
  const y = new Float64Array(POINTS), last = POINTS - 1, half = l + .5, l2 = half * half; let low = -z * z, high = .5
  while (high - low > 1e-9 * (1 - low)) { const e = (low + high) / 2; if (outwards(v, l, e, y, last) > n - l - 1) high = e; else low = e }
  // the wave runs away far outside however good e is, so there it is worked out from the outside in, and both meet where the electron would turn around
  const e = (low + high) / 2; let meet = last - 20; while (meet > 20 && v[meet] + .5 * l2 / R2[meet] > e) meet--
  outwards(v, l, e, y, meet); const there = y[meet]
  let end = last; while (end > meet + 2 && R2[end] * (v[end] - e) * STEP * STEP > 1) end--   // so far out that nothing is left
  y.fill(0, end); y[end] = 1e-30; y[end - 1] = 1e-30 * Math.exp(STEP * R[end] * Math.sqrt(2 * Math.max(v[end] - e, 0)))
  for (let i = end - 1; i > meet; i--) y[i - 1] = ((12 - 10 * bend(v, l2, e, i)) * y[i] - bend(v, l2, e, i + 1) * y[i + 1]) / bend(v, l2, e, i - 1)
  const k = there / y[meet]; for (let j = meet; j < POINTS; j++) y[j] *= k
  let sum = 0; for (let j = 0; j < POINTS; j++) sum += y[j] * y[j] * R2[j] * STEP
  return { n, l, many, energy: e, u: y.map((w, j) => w * Math.sqrt(R[j] / sum)) }
}
/** How electrons avoid each other, for a density d: energy per electron and what it adds to the potential. Exchange: Dirac; correlation: Perdew and Zunger 1981. */
function avoid(d: number): [number, number] {
  if (d < 1e-20) return [0, 0]
  const x = -Math.cbrt(3 * d / Math.PI), rs = Math.cbrt(3 / (FOUR * d)), s = Math.sqrt(rs), g = Math.log(rs), under = 1 + 1.0529 * s + .3334 * rs
  return rs >= 1 ? [.75 * x - .1423 / under, x - .1423 / under * (1 + 7 / 6 * 1.0529 * s + 4 / 3 * .3334 * rs) / under]
    : [.75 * x + .0311 * g - .048 + .002 * rs * g - .0116 * rs, x + .0311 * g - .048 - .0311 / 3 + 2 / 3 * .002 * rs * g + (2 * -.0116 - .002) / 3 * rs]
}
/** The push of the whole cloud: from what is further in as if it sat in the middle, plus the shells further out. */
function pushOf(density: Float64Array) {
  const out = new Float64Array(POINTS); let inside = 0, outside = 0
  for (let i = 0; i < POINTS; i++) { const part = FOUR * density[i] * R2[i] * R[i] * STEP; out[i] = (inside + part / 2) / R[i]; inside += part }
  for (let i = POINTS - 1; i >= 0; i--) { const part = FOUR * density[i] * R2[i] * STEP; out[i] += outside + part / 2; outside += part }
  return out
}
/** The atom with z protons and as many electrons. density: electrons per cubic bohr at each point, evened out over all directions. */
export function atom(z: number): { orbitals: Orbital[]; density: Float64Array; energy: number } {
  const shells = filled(z), v = R.map(r => -z / r * (z === 1 ? 1 : .3 + .7 * Math.exp(-r * Math.cbrt(z))))   // a first guess: the outer electrons see less of the nucleus
  let old = new Float64Array(POINTS), energy = 0
  for (let round = 0; ; round++) {
    const orbitals = shells.map(([n, l, many]) => orbital(v, n, l, many, z)), density = new Float64Array(POINTS)
    for (const o of orbitals) for (let i = 0; i < POINTS; i++) density[i] += o.many * o.u[i] * o.u[i] / (FOUR * R2[i])
    if (z === 1) return { orbitals, density, energy: orbitals[0].energy }                                   // one electron has nobody to avoid
    if (round) for (let i = 0; i < POINTS; i++) density[i] = .6 * old[i] + .4 * density[i]                  // a bit at a time, or it swings back and forth
    old = density; const push = pushOf(density); let total = orbitals.reduce((s, o) => s + o.many * o.energy, 0)
    for (let i = 0; i < POINTS; i++) { const [e, w] = avoid(density[i]); total += FOUR * density[i] * R2[i] * R[i] * STEP * (e - w - push[i] / 2); v[i] = -z / R[i] + push[i] + w }
    const change = Math.abs(total - energy); energy = total; if (round > 8 && change < 1e-6 * z * z || round === 79) return { orbitals, density, energy }
  }
}
