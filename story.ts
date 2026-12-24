// The big bang: what happens when, how fast time runs, what the clock shows. The physics behind it is in cosmos.ts.
import { AWAY } from './render'
import { after, cosmos, heatOf, FALLS_AT, MPC, PATCH, PATCH_MPC, YEAR } from './cosmos'

/** In time of the simulation: when the first stars light up, when the disc has formed, when it looks like today. */
export const AGES = { first: 1e-4, stars: 1.4, disc: 4, today: 17 }
const SECOND = 1 / YEAR   // in years
/** The same in years, with what happens. From entry to entry the clock runs evenly in powers of ten. Only how fast we watch is chosen here, all the rest follows from the years. */
const STORY: [age: number, years: number, name: string][] = [
  [0, 1e-6 * SECOND, 'Quarks and light'], [.1, 2e-5 * SECOND, 'Protons and neutrons form'], [.25, SECOND, 'Neutrinos break free'], [.35, 180 * SECOND, 'Helium forms'], [.5, 1200 * SECOND, 'Hot fog'], [.9, 3.7e5, 'Light breaks free'], [1.15, 3e6, 'Dark ages'],
  [AGES.stars, 1e8, 'First stars'], [2.6, 8e8, 'Matter falls together'], [AGES.disc, 3.27e9, 'A disc forms'], [9, 7e9, 'Spiral arms'], [AGES.today, 1.379e10, 'Today']]
const PULL = 2         // until here ripples are small and grow by a formula, from here on every dot pulls on every other one
const HANDOVER = 3.4   // from here to 4.8 the gas cools and sinks into the middle of its dark halo. We follow it there: from 800,000 light years across to 100,000
export const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

/** Which entry, and how many years after the beginning. */
export function yearsAt(age: number): [years: number, name: string] {
  const k = STORY.filter(entry => age >= entry[0]).length - 1, [from, y, name] = STORY[k], next = STORY[k + 1]; return [next ? y * (next[1] / y) ** ((age - from) / (next[0] - from)) : y, name]
}
const at = (age: number) => after(space, yearsAt(age)[0])
/** How the universe grows. In years per unit of the simulation just before the disc forms: there the frame of cosmos.ts changes into that of the galaxy. */
export const space = cosmos(Math.log(3.27e9 / 8e8) / (AGES.disc - 2.6) * 3.27e9)
/** For fog() in galaxies.ts: how it all begins, and how long the arms have to wait, by the clock of the dots, which stands still until PULL. */
export const beginning = () => at(AGES.first), armsWait = () => at(AGES.disc - 1e-9).tau - at(PULL).tau + .5

/** What the big bang changes for the shaders, see struct Dials in main.ts: hot, gone, thin, swell, ball and its padding, grown and its padding. */
export const CALM_SPACE = [0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0]
/** One picture further in the story. now: the dials [dt, gravity, rest, visc, stick, hand], changed in place. pace: the slider, 0 to 1. gravity: value of its slider, only today's galaxy listens to it. rest: density at the right end of its slider.
 *  Gives back the new age, 0 = the story is over, what the clock shows, the colour of the background, and where the camera has to be if it rides along. */
export function tell(age: number, now: number[], pace: number, gravity: number, rest: number): { age: number; text: string; space: number[]; sky: number[]; dist?: number } {
  const [years, name] = yearsAt(age); if (age >= AGES.today) return { age: 0, text: `${name} · ${inTime(years)}`, space: CALM_SPACE, sky: [0, 0, 0] }
  const later = age + .004 * Math.min(1, 1.3 * Math.sqrt(pace)) * (1 + .5 * smooth(5, 7, age)), heat = heatOf(space, years), from = after(space, years), to = at(later)
  const dt = age < AGES.disc ? to.tau - from.tau : later - age, rate = Math.max(dt, 1e-12)
  const ours = smooth(HANDOVER, 4.8, age), pull = space.pull * Math.min((from.a + to.a) / 2, FALLS_AT)   // ours: 0 = the universe, 1 = the galaxy alone, with a frame that no longer grows. pull: G is the same at all times
  now[0] = dt; now[1] = pull + (gravity - pull) * ours; if (age < AGES.disc + .8) { now[2] = rest; now[3] = now[4] = 0 }   // too crowded for neighbours before that
  const light = shineOf(heat), close = 1 - .5 * smooth(2.2, 3.6, age) * (1 - smooth(4.1, 6, age))   // close: follows what falls together
  return {
    age: later, text: `${name} · ${inTime(years)} · ${inKelvin(heat)}` + (age < 2.6 ? ` · ${inLength(2 * PATCH_MPC * MPC * from.a * from.ball)} across` : ''),   // all the matter of this galaxy
    space: [light, 1 - ours, pull / PATCH ** 3 * (1 - smooth(HANDOVER, AGES.disc, age)), age >= PULL ? 0 : later >= PULL ? 2 : 1, from.ball, to.ball, (to.ball - from.ball) / rate, 0, from.grown, to.grown, (to.grown - from.grown) / rate, 0],
    sky: colorOf(heat).map(v => v * light),   // the first light, it comes from everywhere. What is left of it today is the cosmic microwave background
    dist: age < 6 ? AWAY * (1 + 9 * (1 - smooth(0, 1.6, age)) ** 2) * close : undefined,   // space grows a million million times over, on screen 10 times
  }
}
/** How bright gas or the sky looks at this heat: blinding as long as it is fog. After that what the eye can see of it falls by itself, as Planck's law says; the eye gets used to the dark. */
const shineOf = (heat: number) => heat >= 3000 ? 1 : Math.exp(-25690 * (1 / heat - 1 / 3000) * .35)
/** The colour of something so hot (Planck's law at the wavelengths of red, green and blue; sunlight is white). */
function colorOf(heat: number) { const c = [610, 550, 465].map(wave => (Math.exp(1.4388e7 / wave / 5772) - 1) / (Math.exp(1.4388e7 / wave / Math.max(heat, 700)) - 1)), most = Math.max(...c); return c.map(v => v / most) }

const digits = (y: number) => Number(y.toPrecision(2)).toLocaleString('en')
export const inYears = (y: number) => y >= 1e9 ? `${(y / 1e9).toFixed(1)} billion years` : y >= 1e6 ? `${digits(y / 1e6)} million years` : digits(y) === '1' ? '1 year' : `${digits(y)} years`
/** Any time from a millionth of a second up. */
export function inTime(years: number) {
  const s = years / SECOND; if (s >= .96 * YEAR) return inYears(Math.max(years, 1))
  const [long, name] = ([[86400, 'day'], [3600, 'hour'], [60, 'minute'], [1, 'second'], [1e-3, 'millisecond'], [1e-6, 'microsecond']] as const).find(([long]) => s >= .96 * long) ?? [1e-6, 'microsecond'], n = digits(Math.max(s / long, 1)); return `${n} ${name}${n === '1' ? '' : 's'}`
}
export function inKelvin(heat: number) { for (const [much, name] of [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']] as const) if (heat >= .96 * much) return `${digits(Math.max(heat / much, 1))} ${name} K`; return `${digits(heat)} K` }
/** As people say it, one digit is enough. From kilometres up. */
export function inLength(metres: number) {
  const [unit, name] = metres >= .95 * 9.4607e15 ? [9.4607e15, 'light years'] : [1e3, 'km'], x = Number((metres / unit).toPrecision(1)), [much, word] = x >= 1e9 ? [1e9, ' billion'] : x >= 1e6 ? [1e6, ' million'] : [1, '']
  return x === 1 ? `1 ${name.replace('years', 'year')}` : `${(x / much).toLocaleString('en')}${word} ${name}`
}
