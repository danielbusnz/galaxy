// Starting positions for the loose mode: one spinning galaxy, alone, so nothing disturbs it.
// Every particle starts on a circular orbit, as fast as the mass inside its orbit demands: slower would fall in, faster would fly off.
import { ripples, PATCH, type Row } from './cosmos'

type V3 = [number, number, number]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random())
const DISC = .97       // share of the particles in the flat disc, the others form a round cloud around it
const SIZE = 1.4       // of the round cloud
// Most of the pull comes from a smooth unseen halo, as in real galaxies. Held together by its own dots alone, a disc buckles into a bar and puffs up within seconds.
export const HALO = .6, HALO_CORE = .15   // speed squared of the outer orbits, radius inside which the pull gets weaker
const OWN = .05                           // how much the dots pull each other at the start (the gravity slider changes it): much more and the disc falls into clumps
// Bar and spiral arms, as in the Milky Way: one slowly turning wave in the pull of the halo. Inside `bar` it is a straight bar, two main arms start at its ends. With minor above 0, two weaker ones run between them.
// Dots crowd together where the wave passes, then move on, so the arms never wind up. main, minor, barPull: share of the halo's pull; pitch: how open the arms are; turn: speed in radians.
export const ARMS = { main: .14, minor: 0, barPull: .3, bar: .25, pitch: 13 * Math.PI / 180, turn: .7 }
export const CALM = .1                    // how quickly a dot of the disc settles back onto its own orbit: sharper arms, and nothing drains to the middle
const WOBBLE = .1     // random speed / orbital speed: 0 breaks into clumps, a lot blurs the arms

const axis = norm([.25, 1, .35]), e1 = norm(cross(axis, [0, 0, 1]))
/** The plane of the disc: what it turns around, and two directions in it. */
export const PLANE = { axis, e1, e2: cross(axis, e1) }

/** 12 numbers per particle, as in struct P. soft = softening of gravity in the simulation. */
export function galaxy(n: number, soft: number): Float32Array {
  const data = new Float32Array(n * 12), { axis, e1, e2 } = PLANE, stars: { x: V3; r: number; spin: V3 }[] = []
  while (stars.length < n) {
    if (stars.length < n * DISC) {
      const r = -.26 * Math.log((1 - Math.random()) * (1 - Math.random())), a = Math.random() * 6.2832, h = gauss() * .011; if (r > .98) continue
      stars.push({ x: [0, 1, 2].map(k => r * (Math.cos(a) * e1[k] + Math.sin(a) * e2[k]) + h * axis[k]) as V3, r, spin: axis })
    } else {
      const r = .12 * SIZE / Math.sqrt((1 - Math.random()) ** (-2 / 3) - 1), d = norm([gauss(), gauss(), gauss()]); if (!(r < .6 * SIZE)) continue
      stars.push({ x: [d[0] * r, d[1] * r, d[2] * r], r, spin: norm([gauss(), gauss(), gauss()]) })     // round cloud: orbits in all directions
    }
  }
  stars.sort((a, b) => a.r - b.r).forEach(({ x, r, spin }, i) => {
    const speed = r * Math.sqrt(HALO / (r * r + HALO_CORE ** 2) + OWN * i / n / (r * r + soft) ** 1.5), way = norm(cross(spin, x))              // i / n = mass closer to the middle
    data.set([...x, 0, ...way.map(v => (v + gauss() * WOBBLE) * speed), 0, 0, 0, 0, spin === axis ? r * speed : 0], i * 12)   // last: spin that a disc dot returns to, 0 = belongs to the round cloud
  })
  return data
}

/** All matter of the galaxy as it was right after the big bang: spread evenly, but for the ripples of cosmos.ts. Nothing is thrown outwards, space itself grows.
 *  Each dot keeps how much it will turn around the middle, and starts as far from the axis as it has to for that. stars: from galaxy(). first: how the ball and its ripples are at the beginning. until: how long the arms have to wait, by the clock of the dots. */
export function fog(stars: Float32Array, until: number, first: Row): Float32Array<ArrayBuffer> {
  const n = stars.length / 12, data = new Float32Array(n * 12), waves = ripples(220).map(w => ({ ...w, way: norm([gauss(), gauss(), gauss()]) }))
  // an even grid, a cube with a point in its middle, seen from an odd angle and a little shaken so that no rows show
  const step = Math.cbrt(4.18879 * PATCH ** 3 / n * 2), side = Math.ceil(PATCH / step) + 1, x1 = norm([.62, .35, .7]), x2 = norm(cross(x1, [.2, .9, -.4])), x3 = cross(x1, x2), shaken = () => (Math.random() - .5) * .8, places: { q: V3; far: number }[] = []
  for (let i = -side; i <= side; i++) for (let j = -side; j <= side; j++) for (let k = -side; k <= side; k++) for (const half of [0, .5]) {
    const a = (i + half + shaken()) * step, b = (j + half + shaken()) * step, c = (k + half + shaken()) * step, q = [0, 1, 2].map(z => a * x1[z] + b * x2[z] + c * x3[z]) as V3, far = Math.hypot(...q); if (far < PATCH * 1.06) places.push({ q, far })
  }
  places.sort((a, b) => a.far - b.far); let round = 0; for (let i = 0; i < n; i++) if (!stars[i * 12 + 11]) round++   // the round cloud comes from the middle
  const inner = places.slice(0, round).values(), outer = places.slice(round, n).map(({ q }) => ({ q, far: Math.hypot(...cross(q, PLANE.axis)) })).sort((a, b) => a.far - b.far).values()
  for (let i = 0; i < n; i++) {
    const spin = stars[i * 12 + 11], { q } = (spin ? outer : inner).next().value!, push = [0, 0, 0]
    for (const { way, k, push: much, at } of waves) { const p = much * Math.sin(k * (q[0] * way[0] + q[1] * way[1] + q[2] * way[2]) + at); push[0] += way[0] * p; push[1] += way[1] * p; push[2] += way[2] * p }
    data.set([q[0] * first.ball + push[0] * first.grown, q[1] * first.ball + push[1] * first.grown, q[2] * first.ball + push[2] * first.grown, -until, ...push, -1, 0, 0, 0, spin], i * 12)   // speed: how far the ripples move it by today, see swell
  }
  return data
}
