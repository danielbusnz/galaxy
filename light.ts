// How light finds its way out from close to a black hole, by Einstein's equations (Schwarzschild). Worked out once, when the page opens, and looked up for every star.
// A star at distance r (rs: radius of the hole), seen from the hole psi away from the direction of the camera: at which angle alpha from straight up does the light start that reaches us? Beyond half a turn it is light that went around the far side: the second image.
const ROWS = 56, COLUMNS = 288, LEAST = .012, MOST = .96, TURNS = 7   // rs / r of the first and the last row; psi of the last column

/** Angle that light sweeps from 1 / u1 to far away, when it would pass a mass without weight at distance b (all in rs). */
function swept(b: number, u1: number) {
  const n = 220; let sum = 0; for (let i = 0; i < n; i++) { const s = (i + .5) / n * Math.PI / 2, u = u1 * Math.sin(s); sum += u1 * Math.cos(s) / Math.sqrt(Math.max(1 / (b * b) - u * u + u * u * u, 1e-13)) } return sum * Math.PI / 2 / n
}
/** Cosine of alpha for every rs / r and psi. */
export function paths(): Float32Array<ArrayBuffer> {
  const out = new Float32Array(ROWS * COLUMNS), CRITICAL = 1.5 * Math.sqrt(3)
  for (let row = 0; row < ROWS; row++) {
    const u = (Math.sqrt(LEAST) + (Math.sqrt(MOST) - Math.sqrt(LEAST)) * row / (ROWS - 1)) ** 2, reach = 1 / u / Math.sqrt(1 - u), last = Math.asin(Math.min(1, CRITICAL / reach)), most = u < 2 / 3 ? Math.PI - last : last
    let psi0 = 0, cos0 = 1, column = 0
    for (let k = 1; k <= 260 && column < COLUMNS; k++) {   // ever smaller steps towards the light that circles the hole for ever
      const a = most * (1 - Math.exp(-k * .06)), b = reach * Math.sin(a); let psi: number
      if (a <= Math.PI / 2) psi = swept(b, u); else { const low = -2 / Math.sqrt(3) * b * Math.cos((Math.acos(Math.min(1, CRITICAL / b)) + 2 * Math.PI) / 3); psi = 2 * swept(b, 1 / low * (1 - 1e-9)) - swept(b, u) }   // first inwards, past its closest point, then out
      const cos = Math.cos(a); for (; column < COLUMNS && column / (COLUMNS - 1) * TURNS <= psi; column++) out[row * COLUMNS + column] = cos0 + (cos - cos0) * ((column / (COLUMNS - 1) * TURNS) ** 2 - psi0 ** 2) / Math.max(psi ** 2 - psi0 ** 2, 1e-12)
      psi0 = psi; cos0 = cos
    }
    for (; column < COLUMNS; column++) out[row * COLUMNS + column] = cos0
  }
  return out
}
/** Looks it up. `light` is the table, bound in render.ts. */
export const LOOK_UP = /* wgsl */ `const LEAST = ${LEAST};
fn leaves(u: f32, psi: f32) -> f32 {
  let y = clamp((sqrt(u) - ${Math.sqrt(LEAST)}) / ${Math.sqrt(MOST) - Math.sqrt(LEAST)}, 0., .9999) * ${ROWS - 1}.; let x = clamp(psi / ${TURNS}., 0., .9999) * ${COLUMNS - 1}.; let at = u32(y) * ${COLUMNS}u + u32(x); let whole = floor(x); let f = (x * x - whole * whole) / (2. * whole + 1.);   // a cosine starts out flat, like a square
  return mix(mix(paths[at], paths[at + 1u], f), mix(paths[at + ${COLUMNS}u], paths[at + ${COLUMNS + 1}u], f), fract(y));
}`
/** The same in TypeScript, to check it. */
export function leaves(table: Float32Array, u: number, psi: number) {
  const y = Math.min(.9999, Math.max(0, (Math.sqrt(u) - Math.sqrt(LEAST)) / (Math.sqrt(MOST) - Math.sqrt(LEAST)))) * (ROWS - 1), x = Math.min(.9999, psi / TURNS) * (COLUMNS - 1), at = Math.floor(y) * COLUMNS + Math.floor(x), w = Math.floor(x), f = (x * x - w * w) / (2 * w + 1), g = y % 1
  return (table[at] * (1 - f) + table[at + 1] * f) * (1 - g) + (table[at + COLUMNS] * (1 - f) + table[at + COLUMNS + 1] * f) * g
}
