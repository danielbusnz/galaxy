// How the real universe grew: the equations of Friedmann with the numbers that the Planck satellite measured.
//
// The big bang is worked out in a frame that grows with space (comoving). In it matter that is spread evenly stands still, and with the time step dt / a^2 the pull is
// exactly G x a, for a constant G: a = size of space, 1 = today. No drag has to be added. So `gravity` rises in the big bang because the frame grows, not because gravity gets stronger.
import { STARS } from './render'

// Planck 2018 results VI (arXiv 1807.06209), the numbers of its summary, from Planck alone; the temperature of the background light from Fixsen 2009
const HUBBLE = .674        // how fast space grows today, in 100 km/s per megaparsec
const MATTER = .315        // share of all matter in what there is, light and dark
const BARYONS = .0493      // of that ordinary matter
const TILT = .965          // of the first ripples: a little weaker the smaller they are
const RIPPLES = .811       // how strong they would be today in balls of 8 / HUBBLE megaparsecs
const LIGHT_NOW = 2.7255   // kelvin
const LIGHTLIKE = 9.209e-5 // share of light and neutrinos: follows from the temperature
const DARK_ENERGY = 1 - MATTER - LIGHTLIKE
export const YEAR = 3.15576e7, MPC = 3.0857e22   // seconds, metres
const PER_YEAR = HUBBLE * 1e5 / MPC * YEAR

// All the matter that ends up in the galaxy and its dark halo, 1.5e12 suns, and the ball that it filled when it was spread evenly, in megaparsecs of today and in lengths of the simulation
export const PATCH_MPC = 2.081, PATCH = 1.2
// The ball was a little denser than the rest. By so much that it falls together when space has a third of today's size (3.3 billion years): 1.686 is where that happens (sums for an even ball)
export const FALLS_AT = 1 / 3
const FALLS = 1.686

/** Temperature after so many seconds, before 1000 seconds. From the energy of light, neutrinos, electrons, positrons and muons; the first three rows, with quarks, are only good to about 10 %. */
const EARLY = [[1e-6, 6.3e12], [1.2e-6, 5.8e12], [1.94e-5, 1.8e12], [5.8e-5, 1.16e12], [1e-3, 3.10e11], [.01, 9.98e10], [.1, 3.15e10], [1, 1.003e10], [10, 3.335e9], [30, 2.061e9], [100, 1.249e9], [180, 9.69e8], [300, 7.66e8], [1000, 4.22e8]]

const ROWS = 1400, FROM = -20   // rows of the table below; logarithm of a in the first one, the last one is today
/** One row for every size of space. time: logarithm of the years. tau: the time step of the frame added up, in units of the simulation. grown: how much ripples have grown, 1 = today, if they stayed small. ball: how big the ball is against evenly spread matter. */
export interface Row { a: number; time: number; tau: number; grown: number; ball: number }
export interface Cosmos { rows: Row[]; pull: number }

const expansion = (a: number) => Math.sqrt(LIGHTLIKE / a ** 4 + MATTER / a ** 3 + DARK_ENERGY)
/** How the growth of ripples changes: matter pulls them on, the growth of space slows them down. x: logarithm of a. */
const bent = (x: number, d: number, v: number) => { const a = Math.exp(x), e2 = expansion(a) ** 2; return 1.5 * MATTER / a ** 3 / e2 * d - (2 - (4 * LIGHTLIKE / a ** 4 + 3 * MATTER / a ** 3) / (2 * e2)) * v }

/** unit: years that go by per unit of the simulation when space is so big that the ball falls together. */
export function cosmos(unit: number): Cosmos {
  const step = -FROM / (ROWS - 1), parts = 8, h = step / parts, one = unit / FALLS_AT ** 2, pull = .5 * MATTER * (PER_YEAR * one) ** 2 * PATCH ** 3, rows: Row[] = []   // one: years x (1 / a^2) in one unit
  let years = .5 / (PER_YEAR * Math.sqrt(LIGHTLIKE)) * Math.exp(FROM) ** 2, tau = 0, d = 1, v = 0
  for (let i = 0; i < ROWS; i++) {
    const x = FROM + i * step; rows.push({ a: Math.exp(x), time: Math.log(years), tau, grown: d, ball: 1 })
    for (let k = 0; k < parts; k++) {
      const y = x + k * h, mid = Math.exp(y + h / 2), rate = 1 / (PER_YEAR * expansion(mid)); years += rate * h; tau += rate / mid ** 2 * h / one
      const v1 = bent(y, d, v), d2 = v + h / 2 * v1, v2 = bent(y + h / 2, d + h / 2 * v, d2); d += h * d2; v += h * v2
    }
  }
  const today = rows[ROWS - 1].grown; for (const r of rows) r.grown /= today
  // the ball by itself: shells of an even ball never cross, so the laws of Kepler are enough
  const more = FALLS / atSize(rows, FALLS_AT).grown, first = rows.findIndex(r => r.a >= 1e-3); for (let i = 0; i <= first; i++) rows[i].ball = 1 - more * rows[i].grown / 3
  let s = rows[first].ball, w = (s - rows[first - 1].ball) / (rows[first].tau - rows[first - 1].tau)
  for (let i = first; i < ROWS - 1; i++) {
    const from = rows[i], to = rows[i + 1], n = 40, dt = (to.tau - from.tau) / n
    for (let k = 0; k < n; k++) {
      if (s <= .1) { s = .1; w = 0; break }   // from here on it is a round cloud, not a point
      const half = s + w * dt / 2; w += pull / PATCH ** 3 * (from.a + (to.a - from.a) * (k + .5) / n) * (half - 1 / half ** 2) * dt; s = half + w * dt / 2
    }
    to.ball = s
  }
  return { rows, pull }
}
const between = (a: Row, b: Row, f: number): Row => ({ a: a.a * (b.a / a.a) ** f, time: a.time + (b.time - a.time) * f, tau: a.tau + (b.tau - a.tau) * f, grown: a.grown + (b.grown - a.grown) * f, ball: a.ball + (b.ball - a.ball) * f })
export function atSize(rows: Row[], a: number) { const x = Math.min(Math.max((Math.log(a) - FROM) / -FROM * (ROWS - 1), 0), ROWS - 1 - 1e-6), i = Math.floor(x); return between(rows[i], rows[i + 1], x - i) }
/** What the universe was like after so many years. */
export function after({ rows }: Cosmos, years: number): Row {
  const t = Math.log(years); let low = 0, high = ROWS - 1; if (t <= rows[0].time) return { ...rows[0], a: rows[0].a * Math.exp((t - rows[0].time) / 2), time: t }
  while (high - low > 1) { const mid = low + high >> 1; if (rows[mid].time <= t) low = mid; else high = mid }
  return between(rows[low], rows[high], Math.min((t - rows[low].time) / (rows[high].time - rows[low].time), 1))
}
/** In kelvin, of the light and, in the first 400,000 years, of everything. */
export function heatOf(c: Cosmos, years: number) {
  const s = years * YEAR; if (s >= 1000) return LIGHT_NOW / after(c, years).a
  let k = 0; while (k + 2 < EARLY.length && s > EARLY[k + 1][0]) k++
  const [a, b] = [EARLY[k], EARLY[k + 1]]; return a[1] * (b[1] / a[1]) ** (Math.log(s / a[0]) / Math.log(b[0] / a[0]))
}

/** How strong ripples of this size are against the big ones (Bardeen and others 1986, with the ordinary matter of Sugiyama 1995). k: per megaparsec x HUBBLE. */
function passed(k: number) {
  const q = k / (MATTER * HUBBLE * Math.exp(-BARYONS * (1 + Math.sqrt(2 * HUBBLE) / MATTER)))
  return Math.log(1 + 2.34 * q) / (2.34 * q) * (1 + 3.89 * q + (16.1 * q) ** 2 + (5.46 * q) ** 3 + (6.71 * q) ** 4) ** -.25
}
const power = (k: number) => k ** (3 + TILT) * passed(k) ** 2   // per step of the logarithm of k
/** How uneven matter is in balls of this radius (megaparsecs / HUBBLE), before `RIPPLES` sets the scale. */
export function uneven(r: number) {
  const n = 1200; let sum = 0
  for (let i = 0; i < n; i++) { const k = 10 ** (-4 + 7 * (i + .5) / n), y = k * r, ball = y < .01 ? 1 : 3 * (Math.sin(y) - y * Math.cos(y)) / y ** 3; sum += power(k) * ball * ball * 7 * Math.LN10 / n }
  return Math.sqrt(sum)
}
export const scale = () => RIPPLES / uneven(8)
/** The ripples in the ball: waves of all sizes that fit in there, as strong as measured. k: how close together; push: how far they have moved matter by today, had they stayed small. Which way they go is up to the caller. */
export function ripples(count: number) {
  const low = Math.PI / PATCH, high = Math.PI / Math.cbrt(4.18879 * PATCH ** 3 / STARS), part = Math.log(high / low) / count, much = scale()   // from one wave across the ball (what is longer is what makes it denser as a whole) to two dots per wave: finer ones the dots cannot show
  return Array.from({ length: count }, (_, i) => { const k = low * Math.exp((i + Math.random()) * part); return { k, push: much * Math.sqrt(2 * power(k * PATCH / PATCH_MPC / HUBBLE) * part) / k, at: Math.random() * 2 * Math.PI } })
}
