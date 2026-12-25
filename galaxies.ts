// Starting positions for the loose mode: one spinning galaxy, alone, so nothing disturbs it.
// Every particle starts on a circular orbit, as fast as the mass inside its orbit demands: slower would fall in, faster would fly off.
import { ripples, PATCH } from './cosmos'

type V3 = [number, number, number]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
const DISC = .97       // share of the particles in the flat disc, the others form a round cloud around it
const SIZE = 1.4       // of the round cloud
// Most of the pull comes from a smooth unseen halo, as in real galaxies. Held together by its own dots alone, a disc buckles into a bar and puffs up within seconds.
export const HALO = .6, HALO_CORE = .15   // speed squared of the outer orbits, radius inside which the pull gets weaker
export const OWN = .05                           // how much the dots pull each other at the start (the gravity slider changes it): much more and the disc falls into clumps
// Bar and spiral arms, as in the Milky Way: one slowly turning wave in the pull of the halo. Inside `bar` it is a straight bar, two main arms start at its ends. With minor above 0, two weaker ones run between them.
// Dots crowd together where the wave passes, then move on, so the arms never wind up. main, minor, barPull: share of the halo's pull; pitch: how open the arms are; turn: speed in radians.
export const ARMS = { main: .14, minor: 0, barPull: .3, bar: .25, pitch: 13 * Math.PI / 180, turn: .7 }
export const CALM = .1                    // how quickly a dot of the disc settles back onto its own orbit: sharper arms, and nothing drains to the middle
export const WOBBLE = .1     // random speed / orbital speed: 0 breaks into clumps, a lot blurs the arms

const axis = norm([.25, 1, .35]), e1 = norm(cross(axis, [0, 0, 1]))
/** The plane of the disc: what it turns around, and two directions in it. */
export const PLANE = { axis, e1, e2: cross(axis, e1) }

/** How far from the middle every star starts, the nearest first. The last bit says what it is: 0 = in the flat disc, 1 = in the round cloud. The rest of where it is and how fast is drawn by lot on the graphics card, see `born` in main.ts.
 *  Star i sits where the share i / n of them all is closer to the middle, a little shaken: so nothing has to be sorted. */
export function radii(n: number) {
  const out = new Float32Array(n), bits = new Uint32Array(out.buffer), CORE = .12 * SIZE, END = .6 * SIZE, EDGE = .98, ROWS = 8192
  const disc = (r: number) => 1 - (1 + r / .26) * Math.exp(-r / .26), round = (r: number) => r ** 3 / (r * r + CORE * CORE) ** 1.5, a = DISC / disc(EDGE), b = (1 - DISC) / round(END)   // share within r
  let row = 0, r0 = 0, r1 = 0, all0 = 0, all1 = 0, cloud0 = 0, cloud1 = 0, share = 0, due = .5   // the star lies between r0 and r1. share: of the cloud there, due: how much of its next star has come together
  for (let i = 0; i < n; i++) {
    const u = (i + Math.random()) / n
    while (all1 <= u && row < ROWS) { r0 = r1; all0 = all1; cloud0 = cloud1; r1 = EDGE * ++row / ROWS; cloud1 = b * round(Math.min(r1, END)); all1 = a * disc(r1) + cloud1; share = (cloud1 - cloud0) / (all1 - all0) }
    out[i] = r0 + (r1 - r0) * Math.min(1, (u - all0) / (all1 - all0)); due += share; if (due >= 1) { due--; bits[i] |= 1 } else bits[i] &= ~1
  }
  return bits
}

/** Numbers from 0 to `most`, brought into order: which is the smallest, the next one and so on. Good to 1 / 65536 of `most`, in time that only grows with n. */
function ranked(from: Float32Array, n: number, most: number) {
  const ROWS = 65536, first = new Uint32Array(ROWS + 1), row = new Uint16Array(n), out = new Uint32Array(n)
  for (let i = 0; i < n; i++) { const k = Math.min(ROWS - 1, from[i] / most * ROWS) | 0; row[i] = k; first[k + 1]++ }
  for (let k = 0; k < ROWS; k++) first[k + 1] += first[k]
  for (let i = 0; i < n; i++) out[first[row[i]]++] = i
  return out
}

export const GRID = { x1: norm([.62, .35, .7]), x2: norm(cross(norm([.62, .35, .7]), [.2, .9, -.4])), step: (n: number) => Math.cbrt(4.18879 * PATCH ** 3 / n * 2), waves: 220 }
/** All matter of the galaxy as it was right after the big bang: spread evenly, but for the ripples of cosmos.ts. Nothing is thrown outwards, space itself grows.
 *  Each dot keeps how much it will turn around the middle, and starts as far from the axis as it has to for that. stars: from radii(). Four numbers for each: its place on an even grid, a cube with a point in its middle, seen from an odd angle.
 *  `fog` in main.ts shakes it a little, so that no rows show, and adds the ripples: two times four numbers for each, which come after the stars. */
export function fog(stars: Uint32Array): Float32Array<ArrayBuffer> {
  const n = stars.length, half = GRID.step(n) / 2, R = PATCH * 1.03, room = Math.ceil(n * 1.15) + 999, q = new Float32Array(room * 3), far = new Float32Array(room), side = Math.ceil(R / half), { x1, x2 } = GRID, x3 = cross(x1, x2), { axis } = PLANE
  let m = 0
  for (let i = -side; i <= side; i++) for (let j = -side + (i + side & 1); j <= side; j += 2) {   // in half steps: all three even, or all three odd
    const a = i * half, b = j * half, left = R * R - a * a - b * b; if (left < 0) continue
    let k = Math.floor(Math.sqrt(left) / half); if (k + i & 1) k--
    for (let c = -k * half, last = -c + half / 2; c < last && m < room; c += 2 * half, m++) { for (let z = 0; z < 3; z++) q[m * 3 + z] = a * x1[z] + b * x2[z] + c * x3[z]; far[m] = Math.sqrt(a * a + b * b + c * c) }
  }
  const near = ranked(far, m, R), out = new Float32Array((n + 2 * GRID.waves) * 4); let round = 0; for (let i = 0; i < n; i++) round += stars[i] & 1   // the round cloud comes from the middle
  const off = new Float32Array(n - round); for (let i = round; i < n; i++) { const o = near[i], h = q[o * 3] * axis[0] + q[o * 3 + 1] * axis[1] + q[o * 3 + 2] * axis[2]; off[i - round] = Math.sqrt(Math.max(far[o] * far[o] - h * h, 0)) }
  const outer = ranked(off, n - round, R); let inside = 0, outside = 0
  for (let i = 0; i < n; i++) { const o = stars[i] & 1 ? near[inside++] : near[round + outer[outside++]]; for (let z = 0; z < 3; z++) out[i * 4 + z] = q[o * 3 + z] }
  ripples(GRID.waves).forEach(({ k, push, at }, i) => { const z = 2 * Math.random() - 1, a = 6.2832 * Math.random(), s = Math.sqrt(1 - z * z); out.set([s * Math.cos(a), s * Math.sin(a), z, k, push, at], (n + 2 * i) * 4) })
  return out
}
