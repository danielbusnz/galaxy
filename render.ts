// Loose mode: every particle is a star of its own, a point of light from afar and a small sun from close by (dots), then bloom and print.
// Liquid mode: draws the particles as one liquid ("screen-space fluid") and adds glow:
//   surface  every particle as a ball, only the distance to the nearest one is kept
//   splat    every particle adds colour, thickness and heat, so neighbours blend into each other
//   smooth   melts the bumps between the balls into one surface
//   shade    reflection, refraction, absorption and heat, in HDR
//   bloom    spreads bright light over the picture (down and up again)
//   print    adds the glow, tone maps, writes to the canvas
import { shader, type Timer } from './gpu'
import type { Deep } from './deep'
import { LOOK_UP, paths } from './light'
import { createRemnants } from './remnants'

const BLOOM_LEVELS = 6, MAX_PIXELS = 3e6   // big windows are drawn a little coarser to keep the speed
export const HDR: GPUTextureFormat = 'rgba16float'

/** How many stars and worlds the galaxy has. Phones get the smallest number, and a computer that cannot keep up goes down one step (see main.ts). ?stars=200000 behind the address asks for another number, up to a million: more than that and one buffer would be bigger than the 128 MB that every graphics card allows. */
export const STEPS_DOWN = [1000000, 500000, 200000, 100000, 45000], ASKED = Math.min(Math.floor(Number(new URLSearchParams(location.search).get('stars'))) || 0, 1e6)
/** How many this tab went down to because more were too many, 0 = it did not. Some browsers forbid to look. */
const before = () => { try { return Number(sessionStorage.getItem('stars')) || 0 } catch { return 0 } }
export const STARS = ASKED >= 1000 ? ASKED : before() || STEPS_DOWN[matchMedia('(pointer: coarse)').matches ? 4 : 0]
const MANY = STARS / 4500, FINE = 1 / Math.cbrt(MANY) // the look was tuned with 4500 stars: with more of them each one is smaller and has less mass
export const SUNS = STARS * 2.33               // mass of all of them together, in suns
export const AWAY = 4.6, BALL = .0028 * FINE   // camera to the galaxy: more = smaller on screen; radius of a star
export const GROWTH = .009                    // radius that swallowed stars add: the more, the bigger the planets
/** The speed of light, in the units of the simulation: stars in the disc do about .8. How big a black hole is follows from it, and how much light bends and time slows. */
export const LIGHT = 5
/** Radius of a ball made of `mass` stars. The same in TypeScript and in the shaders. */
export const size = (mass: number) => BALL + GROWTH * FINE * (Math.cbrt(mass) - 1)
export const LIQUID_AWAY = 3                    // camera to the middle of the liquid
export interface Lens { yaw: number; pitch: number; dist: number; from: number; to: number; move: number; pull: number; pan: number[]; hole: number; exact: boolean; sky: number[] }

/** From the world to the view of the camera and back. Also used by the simulation, to know which worlds the camera sees. */
export const FOCAL = 1.7, TURN = /* wgsl */ `struct Cam { yaw: f32, pitch: f32, size: vec2f }
fn turn(cam: Cam, p: vec3f) -> vec3f {   // world to view, z points away from the camera
  let s = sin(vec2f(cam.yaw, cam.pitch)); let c = cos(vec2f(cam.yaw, cam.pitch));
  let q = vec3f(c.x*p.x + s.x*p.z, p.y, c.x*p.z - s.x*p.x); return vec3f(q.x, c.y*q.y - s.y*q.z, s.y*q.y + c.y*q.z);
}
fn turnBack(cam: Cam, p: vec3f) -> vec3f {
  let s = sin(vec2f(cam.yaw, cam.pitch)); let c = cos(vec2f(cam.yaw, cam.pitch));
  let q = vec3f(p.x, c.y*p.y + s.y*p.z, c.y*p.z - s.y*p.y); return vec3f(c.x*q.x - s.x*q.z, q.y, s.x*q.x + c.x*q.z);
}
`
/** Random numbers and the size of a star. Shared with the simulation: a star that swallowed others gets bigger, `mass` counts the stars in it. */
export const STAR = /* wgsl */ `/** Stars that merged. mass: how many stars it is made of, 0 = swallowed; host: by whom, -1 = it is a black hole, -9 to -2 = just torn apart, waiting for the stars in it to come out; goal: number + 1 of the star it is about to fall into, 0 = none, -1 = being torn apart; orbit: the one it was born on (see calm).
spin: how it turns around itself, as angular momentum per mass, along its axis; angle: how far it has turned.
light, heavy: which part of it is hydrogen, helium, carbon, oxygen; neon, magnesium, silicon, iron. suns: how much of that there is, in masses of the sun, added up over the stars in it.
stage: 0 = nothing fuses, 1 to 6 = fuses hydrogen, helium, carbon, neon, oxygen, silicon, 7 = white dwarf, 8 = neutron star, 9 = cloud of gas; done: how much of that stage is over, 0 to 1; temp: of the surface, in kelvin, 0 = does not shine. */
struct Body { mass: f32, host: f32, goal: f32, orbit: f32, spin: vec3f, angle: f32, light: vec4f, heavy: vec4f, suns: f32, stage: f32, done: f32, temp: f32 }
fn hash(p: vec3f) -> f32 { let v = vec3u(vec3i(floor(p)) + 32768) * vec3u(1597334677u, 3812015801u, 2798796415u); let h = (v.x ^ v.y ^ v.z) * 1597334677u; return f32((h ^ (h >> 16u)) & 0xffffffu) / 16777215.; }
fn own(i: u32) -> f32 { return hash(vec3f(f32(i), 7., 3.)); }     // a number of its own for every star
fn size(mass: f32) -> f32 { return ${BALL} + ${GROWTH * FINE} * (pow(mass, 1. / 3.) - 1.); }
/** The kind of thing star i is born as: 0 = star, 1 = gas giant, 2 = ice, 3 = rock, 4 = iron, 5 = carbon. */
fn kind(i: u32) -> i32 { let k = own(i + 60013u); return i32(k > .7) + i32(k > .8) + i32(k > .88) + i32(k > .95) + i32(k > .98); }
/** Its mass in suns. The big blue ones live in the disc, the old middle has only small ones left. */
fn birth(i: u32) -> f32 {
  let k = kind(i); let h = own(i); 
  switch k { case 1: { return .0003 * pow(40., h); } case 2: { return 1e-6 * pow(50., h); } case 3: { return 3e-7 * pow(50., h); } case 4: { return 5e-8 * pow(20., h); } case 5: { return 3e-6 * pow(5., h); } default: {} }   // from a third of Jupiter to 12 of them, up to Neptune, Mars to 5 earths, Mercury and smaller
  let blue = hash(vec3f(f32(i), 5., 9.)) < smoothstep(.12, .45, f32(i) / ${STARS}.); return select(.4 + .6 * h, 2.3 + 4. * h + select(0., 8., h > .985), blue);
}
/** Its mass now, for everything that depends on how heavy a star is. Balls are drawn far too big, so they count for less than the sum of their stars. */
fn weight(b: Body) -> f32 { return b.suns / pow(max(b.mass, 1.), 2. / 3.); }
/** Colour of something that hot: red, orange, white, blue. Stronger than the eye would see it. */
fn glowing(temp: f32) -> vec3f {
  let t = clamp(log2(max(temp, 500.) / 2800.) / 3.16, 0., 1.);
  return mix(mix(mix(vec3f(1., .22, .04), vec3f(1., .50, .14), smoothstep(0., .25, t)), vec3f(1., .84, .62), smoothstep(.25, .42, t)), mix(vec3f(.55, .74, 1.), vec3f(.20, .42, 1.), smoothstep(.58, 1., t)), smoothstep(.42, .58, t));
}
/** What it is drawn with: no two stars are quite the same. Worlds are smaller than stars, old stars swell up, burnt-out ones shrink. */
fn radius(i: u32, b: Body) -> f32 {
  let h = own(i); let stage = i32(b.stage); var k = 1.; if (stage == 0) { k = select(.5, .8, b.light.x > .5); } if (stage >= 2 && stage <= 6) { k = 1.7; } if (stage == 7) { k = .35; } if (stage == 8) { k = .22; }
  return (size(max(b.mass, 1.)) + ${BALL} * (.9 * h * h - .4)) * k; }
`
const common = (n: number) => /* wgsl */ `
struct P { pos: vec3f, rho: f32, vel: vec3f, heat: f32, acc: vec3f, du: f32 }
const R = ${.058 * Math.cbrt(4096 / n)};      // radius of a drawn ball, a bit more than the distance between particles
const FOCAL = ${FOCAL};
const DIST = f32(${LIQUID_AWAY});     // camera to centre
const SUN = vec3f(.48, .62, -.62);
${TURN}fn viewAt(cam: Cam, px: vec2f, z: f32) -> vec3f { let n = (px / cam.size * 2. - 1.) * vec2f(cam.size.x / cam.size.y, -1.) / FOCAL; return vec3f(n, 1.) * z; }
struct Full { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
@vertex fn full(@builtin(vertex_index) i: u32) -> Full { let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u)); return Full(vec4f(p.x * 2. - 1., 1. - p.y * 2., 0., 1.), p); }
`
const balls = (n: number) => common(n) + /* wgsl */ `
@group(0) @binding(0) var<uniform> cam: Cam;
@group(0) @binding(1) var<storage, read> q: array<P>;
@group(0) @binding(2) var surface: texture_2d<f32>;
struct V { @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) @interpolate(flat) z: f32, @location(2) @interpolate(flat) color: vec3f, @location(3) @interpolate(flat) heat: f32 }
@vertex fn ball(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> V {
  let uv = vec2f(vec2u(v & 1u, v >> 1u)) * 2. - 1.; let o = turn(cam, q[i].pos) + vec3f(0, 0, DIST); let xy = (o.xy + uv * R) * FOCAL;
  if (o.z < .2) { return V(vec4f(0, 0, -1, 1), uv, 0., vec3f(0), 0.); }   // behind the camera
  let color = select(vec3f(.95, .30, .07), vec3f(.05, .36, .90), i < ${Math.ceil(n / 2)}u);
  return V(vec4f(xy.x * cam.size.y / cam.size.x, xy.y, (o.z - .1) * 1.01, o.z), uv, o.z, color, q[i].heat);
}
struct Near { @location(0) z: f32, @builtin(frag_depth) depth: f32 }
@fragment fn nearest(v: V) -> Near {
  let r2 = dot(v.uv, v.uv); if (r2 > 1.) { discard; } let z = v.z - R * sqrt(1. - r2); return Near(z, (z - .1) * 1.01 / z);
}
struct Sum { @location(0) color: vec4f, @location(1) body: vec4f }
@fragment fn splat(v: V) -> Sum {
  let r2 = dot(v.uv, v.uv); if (r2 > 1.) { discard; } let h = 1. - r2;
  let front = textureLoad(surface, vec2i(v.clip.xy), 0).x; let w = h * h * exp(-max(v.z - R - front, 0.) / .05);   // colour comes from what lies near the surface
  return Sum(vec4f(v.color * w, w), vec4f(2. * R * sqrt(h) * .18, v.heat * w, 0, 0));                               // .18: the balls overlap, count their water once
}`
const TINY = 4, SMALL = 5, UNIT = 2 ** 14   // up to how many pixels a ball and a light are drawn without triangles, which cost more than so few pixels; the smallest step of light that is added
/** Colours of a star that nothing disturbs: gold in the old middle, blue in the young arms, and anything between. */
const LENS = /* wgsl */ `
const OLD = vec3f(1., .55, .20); const YOUNG = vec3f(.20, .42, 1.);
/** dist: camera to what it looks at. That is the middle of the galaxy, or, the more pull there is, a star: on the way (part) from one to the next. */
struct Lens { cam: Cam, dist: f32, time: f32, start: f32, goal: f32, part: f32, pull: f32, hole: f32, exact: f32, pan: vec3f, slice: f32, sky: vec3f }   // hole: number of the heaviest black hole + 1, 0 = there is none; exact: 1 = speeds near it are what someone far away would measure
/** A star as it is drawn. at: middle on the screen, depth, half its width in pixels; who: its number; k: that width over the radius of the ball, how much of a ball it is, its own number from 0 to 1, radius of the ball in pixels. */
struct Item { at: vec4f, color: vec3f, who: u32, k: vec4f }
struct Point { at: vec2f, depth: f32, size: f32, color: vec3f, plain: bool }   // plain: color is only how much of OLD and how much of YOUNG
/** A colour in 4 bytes, with one exponent for all three. */
fn tight(color: vec3f) -> u32 { let e = clamp(frexp(max(color.r, max(color.g, color.b)) + 1e-9).exp, -15, 16); let c = min(vec3u(ldexp(max(color, vec3f(0.)), vec3i(9 - e)) + .5), vec3u(511u)); return c.r | (c.g << 9u) | (c.b << 18u) | (u32(e + 15) << 27u); }
fn loose(c: u32) -> vec3f { return ldexp(vec3f(vec3u(c, c >> 9u, c >> 18u) & vec3u(511u)), vec3i(i32(c >> 27u) - 24)); }
/** A small star in 16 bytes: middle in 1/2048 of a pixel, size in 1/4096, if it is plain, depth, colour. */
fn pack(p: Point) -> vec4u {
  let x = vec2u((p.at + 16.) * 2048.); let s = u32(p.size * 4096. + .5) | (u32(p.plain) << 15u); return vec4u(x.x | (s << 24u), x.y | ((s >> 8u) << 24u), bitcast<u32>(p.depth), tight(p.color));
}
fn unpack(p: vec4u) -> Point { return Point(vec2f(p.xy & vec2u(0xffffffu)) / 2048. - 16., bitcast<f32>(p.z), f32((p.x >> 24u) | (((p.y >> 24u) & 127u) << 8u)) / 4096., loose(p.w), (p.y >> 31u) > 0u); }
/** What is the same for all stars, worked out once per picture (aim). x, y, z: how the camera is turned; look: what it looks at; for the heaviest black hole: where it is seen, its radius (0 = there is none), the middle of its shadow, where it is and how it moves. pairs: 1 = no place is so bright that three colours do not fit into two numbers (see splat); unit: steps of light per 1 for plain stars, 0 = too bright for one number; peak: brightest place of the last picture. */
struct Aim { x: vec3f, y: vec3f, z: vec3f, look: vec3f, hole: vec3f, rs: f32, shadow: vec3f, pairs: f32, at: vec3f, unit: f32, vel: vec3f, peak: f32 }`
const sorting = (n: number) => common(n) + LENS + /* wgsl */ `
@group(0) @binding(0) var<uniform> lens: Lens;
@group(0) @binding(1) var<storage, read> q: array<P>;
@group(0) @binding(2) var<storage, read> made: array<vec4f>;   // w: radius of the star, 0 once another one has swallowed it, below 0 for a black hole: then it is the size of its shadow. After those, four for every star: how it is lit, see shine in main.ts
@group(0) @binding(3) var<storage, read> body_of: array<Body>;
@group(0) @binding(4) var<storage, read> paths: array<f32>;    // how light gets away from a black hole, see light.ts
const DOT = ${.0095 * MANY ** -.2};     // radius of the point of light that a star is from far away
@group(0) @binding(5) var<storage, read_write> bodies: array<Item>;
@group(0) @binding(6) var<storage, read_write> lights: array<Item>;
@group(0) @binding(7) var<storage, read_write> points: array<vec4u>;   // small stars. After those, four in one, the look of every star, see looks
@group(0) @binding(8) var<storage, read_write> many: array<atomic<u32>, 24>;   // how many of each, in the way the draw calls want it: 1 = are there small balls, 5 = big lights, 8 = groups of 64 points, 11 = points, 13 = big balls, 16 = groups of 64 small balls, 19 = small balls, 20 and 23 = the same for small lights. In the lists small ones stand in front, big ones at the end
@group(0) @binding(9) var<uniform> aim: Aim;
@group(0) @binding(10) var<storage, read_write> aiming: Aim;
${STAR}fn turned(v: vec3f) -> vec3f { return vec3f(dot(aim.x, v), dot(aim.y, v), dot(aim.z, v)); }
fn seen(i: u32) -> vec3f { return turned(q[i].pos + q[i].acc - aim.look) + vec3f(0, 0, lens.dist); }   // from the camera
const RS = 1. / 2.598;   // the edge of the hole is smaller than its shadow: light that comes closer than 3 / 2 * sqrt(3) times that falls in too
/** Middle of the shadow of a black hole that is seen at c, wide: how big, s: its spin. Light that goes along with its spin may pass closer, so the shadow sits a bit off to the other side. */
fn shade(c: vec3f, wide: f32, s: vec3f) -> vec3f { let rg = wide * RS * .5; let most = length(s) + 1e-20; let a = min(most / (rg * ${LIGHT}.+ 1e-20), 1.); return c + vec3f(-s.y, s.x, 0.) / most * 2. * rg * a; }
${LOOK_UP}
var<private> leaving: vec3f;   // the way the light sets out that reaches us, set by bent
/** Where a star seems to be when its light passes a black hole on the way. Light reaches us on two ways: around the near side and around the far side (second). It follows the exact paths of light.ts, but for stars very far behind a hole, where 4GM / (c^2 * distance) is as good. w: how much brighter that makes it. */
fn bent(o: vec3f, i: u32, second: bool) -> vec4f {
  leaving = -normalize(o); let none = vec4f(o, f32(!second)); if (aim.rs <= 0. || aim.hole.z < .002 || i == u32(lens.hole) - 1u) { return none; } let h = aim.hole;
  let rs = aim.rs; let away = o - h; let r = max(length(away), 1.02 * rs); let far = length(h); let to = -h / far; let up = away / r; let u = rs / r; let c = aim.shadow;
  if (u < LEAST) {
    if (o.z <= h.z) { return none; } let d = o.xy / o.z - c.xy / c.z; let a = length(d) + 1e-6; let ring = sqrt(2. * rs * (o.z - c.z) / (c.z * o.z)); let v = a / ring; let root = sqrt(v * v + 4.);
    let there = .5 * ring * select(v + root, v - root, second); let more = (v * v + 2.) / (2. * v * root) + select(.5, -.5, second); return vec4f((c.xy / c.z + d / a * there) * o.z, o.z, min(more, 4.));
  }
  let front = dot(up, to); let mild = smoothstep(0., .6, front) * smoothstep(.12, .05, u); if (second && mild > .9) { return vec4f(0.); }   // in front of it and far from it: nothing is bent
  var side = away - to * dot(away, to); side = side / (length(side) + 1e-9); if (second) { side = -side; } let turned = acos(clamp(front, -1., 1.)); let psi = select(turned, 6.2831853 - turned, second); let reach = r / sqrt(1. - u);
  // the camera is not infinitely far away: find the angle at which the light comes in, so that it fits the path (Newton's method)
  let plain = atan2(r * sin(turned), far - r * front); var at = select(plain, 2.7 * rs / far, second); var start = 0.; var steep = 0.;
  for (var n = 0; n < 3; n++) {
    start = leaves(u, psi + at); let next = leaves(u, psi + at + .03); let b = reach * sqrt(max(1. - start * start, 0.)); steep = (next - start) / .03; let slope = (reach * sqrt(max(1. - next * next, 0.)) - b) / .03 - far * cos(at);
    at = clamp(at - (b - far * sin(at)) / min(slope, -.15 * far), 0., 1.4);
  }
  let more = clamp(-steep / max(sin(turned), .03), 0., 4.); let off = (c.xy - h.xy) / h.z * min(1., 3. * rs / (far * sin(at) + 1e-6)); if (!second) { at = mix(at, plain, mild); } let way = -to * cos(at) + side * sin(at); if (way.z < .02) { return vec4f(0.); }
  let onward = to - up * front; leaving = up * start + onward / (length(onward) + 1e-9) * sqrt(max(1. - start * start, 0.)) * select(1., -1., second); return vec4f((way.xy / way.z + off) * o.z, o.z, mix(more, f32(!second), mild));
}
/** How the light of a star changes on its way out: 1 = not at all, less = redder and dimmer. Clocks run slower close to a mass (sqrt(1 - rs / r)) and at high speed, and what sets out towards us looks bluer and brighter. A star and the hole can each be just below the speed of light and pass each other faster than that: held back here, or the light would turn negative and the glow would spread it as a black patch. */
fn shifted(i: u32) -> f32 {
  if (aim.rs <= 0. || i == u32(lens.hole) - 1u) { return 1.; } let d = q[i].pos - aim.at; let r = max(length(d), 1e-4);
  let deep = sqrt(max(1. - aim.rs / r, .0004)); var w = q[i].vel - aim.vel; if (lens.exact > 0.) { w = (w + d / r * dot(w, d / r) * (1. / deep - 1.)) / deep; }   // what someone right there would measure
  var v = turned(w) / ${LIGHT}.; v *= min(1., .98 / (length(v) + 1e-20)); return deep * sqrt(1. - dot(v, v)) / (1. - dot(v, leaving));
}
/** The look of a star that follows from what it is made of: the light it gives off by itself, and if it shines, is gas, is gas that was in no star yet. Changes slowly and is costly, so it is kept, in 4 bytes, and worked out anew for an eighth of the stars per picture. */
struct Look { cold: vec3f, shining: bool, gas: bool, first: bool }
fn lookOf(i: u32) -> Look { let b = &body_of[i]; let shining = (*b).temp > 0.; let gas = (*b).stage == 9.; return Look(glowing((*b).temp) * select(0., clamp(.8 * pow(weight(*b), .3), .5, 1.7), shining), shining, gas, gas && (*b).light.z == 0.); }   // a world that does not shine only glows when a crash heated it
fn kept(i: u32) -> Look { let k = points[${2 * n}u + i / 4u][i % 4u]; let c = vec3f(vec3u(k, k >> 10u, k >> 20u) & vec3u(1023u, 1023u, 511u)) / vec3f(1023., 1023., 511.); return Look(c * c * 1.7, ((k >> 29u) & 1u) > 0u, ((k >> 30u) & 1u) > 0u, (k >> 31u) > 0u); }
@compute @workgroup_size(64) fn looks(@builtin(global_invocation_id) id: vec3u) {
  let i = (id.x + u32(lens.slice)) * 4u; if (i >= ${n}u) { return; } var out: vec4u;
  for (var k = 0u; k < 4u && i + k < ${n}u; k++) { let l = lookOf(i + k); let c = vec3u(sqrt(min(l.cold / 1.7, vec3f(1.))) * vec3f(1023., 1023., 511.) + .5); out[k] = c.r | (c.g << 10u) | (c.b << 20u) | (u32(l.shining) << 29u) | (u32(l.gas) << 30u) | (u32(l.first) << 31u); }
  points[${2 * n}u + i / 4u] = out;
}
@compute @workgroup_size(1) fn aimed() {
  let s = sin(vec2f(lens.cam.yaw, lens.cam.pitch)); let c = cos(vec2f(lens.cam.yaw, lens.cam.pitch)); let look = mix(q[u32(lens.start)].pos, q[u32(lens.goal)].pos, lens.part) * lens.pull + lens.pan;
  aiming.x = vec3f(c.x, 0., s.x); aiming.y = vec3f(s.y * s.x, c.y, -s.y * c.x); aiming.z = vec3f(-c.y * s.x, s.y, c.y * c.x); aiming.look = look; aiming.rs = 0.;   // the same as turn
  let room = exp2(floor(log2(16384. / max(aiming.peak, 1.)))); aiming.pairs = f32(aiming.peak > 0. && aiming.peak < 32.); aiming.unit = select(0., room, aiming.peak > 0. && room >= 1024.); aiming.peak = 0.;   // both leave room for four times the light of the last picture
  if (lens.hole > 0.) { let k = u32(lens.hole) - 1u; let wide = -made[k].w; let h = turn(lens.cam, q[k].pos + q[k].acc - look) + vec3f(0., 0., lens.dist); aiming.hole = h; aiming.rs = max(wide, 0.) * RS; aiming.shadow = shade(h, wide, turn(lens.cam, body_of[k].spin)); aiming.at = q[k].pos; aiming.vel = q[k].vel; }
}
var<workgroup> small: array<vec4u, 128>; var<workgroup> few: atomic<u32>; var<workgroup> first_at: u32;
/** Works out what one star looks like, once for the whole picture, and puts it on the lists it belongs to: its ball, the light around it, or, if it is only a few pixels wide, a point. grow: how far it has turned from a point (0) into a ball (1). */
fn sort_one(i: u32, second: bool) {
  let hole = made[i].w < 0.; let wide = abs(made[i].w); if (wide < 2e-4) { return; } var real = seen(i); if (hole) { real = shade(real, wide, turned(body_of[i].spin)); } if (real.z < .002) { return; }   // nothing to draw: before the costly part
  let way = bent(real, i, second); let o = way.xyz; if (o.z < .002 || way.w < .02) { return; } let there = smoothstep(.5, .53, o.z / lens.dist); if (there <= 0.) { return; }                      // stars right in front of the camera are in the way
  let px = FOCAL * .5 * lens.cam.size.y; let point = DOT * px / o.z; let most = DOT * px / ${AWAY} * 1.3; let ball = wide * px / o.z; let center = o.xy / o.z * px * 2. / lens.cam.size;
  if (any(abs(center) >= 1. + (18. * max(max(most, 1.5), ball * 3.4) + 2.) * 2. / lens.cam.size)) { return; }                                                                                  // beside the picture, however much it glows
  let heat = q[i].heat; let hot = max(heat - 1., 0.); let shift = shifted(i); var grow = smoothstep(.5 * most, 1.5 * most, ball); var look: Look; if (grow > 0. || hot > 7.) { look = lookOf(i); } else { look = kept(i); } let gas = look.gas; if (gas) { grow = 0.; }   // gas has no surface
  let far = smoothstep(.12, .45, f32(i) / ${n}.); let arm = clamp(heat, 0., 1.); let clear = clamp(1. + heat, 0., 1.); let glow = clamp(hot * shift, 0., 6.); let s3 = min(shift, 1.6);
  let warm = mix(mix(look.cold, vec3f(1., .42, .10), min(glow * select(.3, 2., look.shining || gas), 1.)), vec3f(1., .88, .74), smoothstep(.8, 4., glow));     // rubbing heats: orange first, then white
  let tint = f32(!hole) * (1. + .5 * glow) * s3 * s3 * s3 * mix(warm * vec3f(1., .5, .2), warm, clamp(shift, 0., 1.));
  let grown = sqrt(clamp(way.w, .05, 4.)) * select(1., 1. + 8. * min(glow, 1.), gas);
  let odd = min(max(glow, abs(1. - shift) * 3.), 1.); let plain = odd == 0. && !gas && grow == 0.; let dot = ${MANY ** -.45} * way.w * mix(select(select(mix(OLD, YOUNG, far), vec3f(1. - far, far, 0.), plain) * (.22 + mix(.5, 1.7, far) * arm) * select(vec3f(1.), vec3f(.30, .16, .22), gas), vec3f(.022, .024, .042), look.first), tint * select(1.5, .16, gas), odd) * min(${Math.min(1, (2e5 / STARS) ** .4)}, point * point / 2.25) * min(1., wide / ${BALL * .12}) * clear;                  // old gold middle, young blue arms. first: gas from the big bang that was in no star yet, clear: below 1 while it is one bright fog with everything around it
  let depth = .002 / o.z; let k = grow * there; let edge = 2. / lens.cam.size; let h = select(own(i), -1. - own(i), !look.shining && !hole);   // below 0: a world that does not shine
  if (grow > 0.) { let size = ball * grown + 1.5; if (all(abs(center) < 1. + size * edge)) { 
    let it = Item(vec4f(center, depth, size), tint, i, vec4f(size / (ball * grown), grow, h, ball * grown));
    if (ball * grown > ${TINY}.) { let at = atomicAdd(&many[13], 1u); if (at < ${n}u) { bodies[${n - 1}u - at] = it; } else { atomicSub(&many[13], 1u); } }
    else { let at = atomicAdd(&many[19], 1u); if (at < ${n}u) { bodies[at] = it; if (at % 64u == 0u) { atomicAdd(&many[16], 1u); atomicStore(&many[1], 1u); } } }
  } }
  let color = mix(dot, tint * ${.55 * Math.min(1, (STARS / 2e5) ** -.6)}, grow) * there; let size = grown * max(clamp(point, 1.5, max(most, 1.5)), ball * 3.4 * grow); if (hole || max(color.r, max(color.g, color.b)) < 1e-5 || any(abs(center) >= 1. + size * edge)) { return; }
  if (grow == 0. && size <= ${SMALL}) { small[atomicAdd(&few, 1u)] = pack(Point((center * vec2f(.5, -.5) + .5) * lens.cam.size, depth, size, color, plain)); return; }
  let it = Item(vec4f(center, depth, size), color, i, vec4f(size / (ball * grown), k, h, ball * grown));
  if (size > ${SMALL}) { let at = atomicAdd(&many[5], 1u); if (at < ${n}u) { lights[${n - 1}u - at] = it; } else { atomicSub(&many[5], 1u); } }
  else { let at = atomicAdd(&many[23], 1u); if (at < ${n}u) { lights[at] = it; if (at % 64u == 0u) { atomicAdd(&many[20], 1u); } } }
}
@compute @workgroup_size(64) fn sort(@builtin(global_invocation_id) id: vec3u, @builtin(local_invocation_index) me: u32) {
  if (id.x < ${n}u) { sort_one(id.x, false); if (aim.rs > 0.) { sort_one(id.x, true); } }   // behind a black hole every star shows twice
  workgroupBarrier(); if (me == 0u) { let c = atomicLoad(&few); let at = atomicAdd(&many[11], c); first_at = at; atomicAdd(&many[8], (at + c + 63u) / 64u - (at + 63u) / 64u); }   // the whole group asks for room at once: a million stars at one counter would wait for each other
  workgroupBarrier(); let c = atomicLoad(&few); if (me < c) { points[first_at + me] = small[me]; } if (me + 64u < c) { points[first_at + me + 64u] = small[me + 64u]; }
}
`
/** The light around a ball, d: how far out, 1 = the edge of the ball. */
const CORONA = 'fn corona(d: f32) -> f32 { return smoothstep(.985, 1.02, d) * (.55 * exp((1. - d) * 6.) + .09 / max(d * d, .01)); }\n'
/** Small stars: straight into the picture, without triangles. Light only adds up, so the order does not matter. Whole numbers, because those can be added by many at once.
Every adding costs, so there are as few as possible. Three colours fit into two numbers, 21 bits red and 11 green, 21 blue and 11 green: green is added to both, moved up by 21 and by 10 bits, and what runs over at the top of the first is found at the top of the second. Plain stars, nearly all in a galaxy at rest, need one number, 16 bits for how much OLD and 16 for how much YOUNG. Where that could run over, every colour gets a number of its own. */
const splatting = (n: number) => common(n) + LENS + CORONA + /* wgsl */ `
@group(0) @binding(0) var<uniform> lens: Lens;
@group(0) @binding(1) var<storage, read> points: array<vec4u>;
@group(0) @binding(2) var<storage, read> many: array<u32, 24>;
@group(0) @binding(3) var<storage, read_write> sum: array<atomic<u32>>;
@group(0) @binding(4) var depth: texture_depth_2d;
@group(0) @binding(5) var<storage, read> lights: array<Item>;
@group(0) @binding(6) var<uniform> aim: Aim;
@group(0) @binding(7) var<storage, read_write> aimed: array<atomic<u32>, 32>;   // the same, 23 = pairs, 27 = unit, 31 = peak
@compute @workgroup_size(64) fn put(@builtin(global_invocation_id) id: vec3u) { if (id.x < many[11]) { splat(unpack(points[id.x]), 0., 0.); } }
@compute @workgroup_size(64) fn halo(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= many[23]) { return; } let o = lights[id.x]; splat(Point((o.at.xy * vec2f(.5, -.5) + .5) * lens.cam.size, o.at.z, min(o.at.w, ${SMALL}.), o.color, false), o.k.x, o.k.y);
}
/** Looks for the brightest place, at every fourth pixel across and down: bright is where many stars crowd, and that is never just one pixel. The next picture has room for four times as much. */
@compute @workgroup_size(8, 8) fn glance(@builtin(global_invocation_id) id: vec3u) {
  let size = vec2u(lens.cam.size); let p = id.xy * 4u; if (any(p >= size)) { return; } let at = (p.y * size.x + p.x) * 3u; let c = atomicLoad(&sum[at + 2u]);
  let a = atomicLoad(&sum[at]); var light = vec2f(vec2u(a, c)) / ${UNIT}.; if (bitcast<f32>(atomicLoad(&aimed[23])) > 0.) { light = vec2f(vec2u(a, atomicLoad(&sum[at + 1u]) - ((a >> 21u) << 10u)) & vec2u(0x1fffffu)) / ${UNIT}. + vec2f(vec2u(c & 0xffffu, c >> 16u)) / max(bitcast<f32>(atomicLoad(&aimed[27])), 1.); }
  let most = bitcast<u32>(max(light.x, light.y)); if (most > atomicLoad(&aimed[31])) { atomicMax(&aimed[31], most); }   // red and blue. Positive numbers sort the same way as their bits
}
/** wide_as: how many times as wide as its ball, round: how much of a ball it is, both as in light below. */
fn splat(p: Point, wide_as: f32, round: f32) {
  let duo = p.plain && aim.unit > 0.; let tone = select(p.color, OLD * p.color.r + YOUNG * p.color.g, p.plain && !duo) * select(${UNIT}., aim.unit, duo);
  let size = vec2i(lens.cam.size); let low = max(i32(ceil(p.at.y - p.size - .5)), 0); let high = min(i32(floor(p.at.y + p.size - .5)), size.y - 1); let balls = many[1] + many[13] > 0u;
  for (var y = low; y <= high; y++) {
    let dy = (f32(y) + .5 - p.at.y) / p.size; let left = 1. - dy * dy; if (left <= 0.) { continue; } let wide = sqrt(left) * p.size; let last = min(i32(floor(p.at.x + wide - .5)), size.x - 1);   // only what is inside of the circle
    for (var x = max(i32(ceil(p.at.x - wide - .5)), 0); x <= last; x++) {
      if (balls && textureLoad(depth, vec2i(x, y), 0) > p.depth) { continue; } let dx = (f32(x) + .5 - p.at.x) / p.size; let h = max(left - dx * dx, 0.);   // behind a ball
      var edge = h * h; if (round > 0.) { let d = sqrt(1. - h) * wide_as; edge *= mix(1., corona(d), round); }
      let c = vec3u(min(tone * edge, vec3f(262144.)) + .5); let to = u32(y * size.x + x); if (duo) { atomicAdd(&sum[to * 3u + 2u], c.r | (c.g << 16u)); continue; } let at = to * 3u;
      if (aim.pairs == 0.) { if (c.r > 0u) { atomicAdd(&sum[at], c.r); } if (c.g > 0u) { atomicAdd(&sum[at + 1u], c.g); } if (c.b > 0u) { atomicAdd(&sum[at + 2u], c.b); } continue; }
      atomicAdd(&sum[at], c.r + (c.g << 21u)); atomicAdd(&sum[at + 1u], c.b + (c.g << 10u));
    }
  }
}`
const adding = (n: number) => common(n) + LENS + /* wgsl */ `
@group(0) @binding(0) var<uniform> lens: Lens;
@group(0) @binding(1) var<storage, read> sum: array<u32>;
@group(0) @binding(2) var<uniform> aim: Aim;
@fragment fn added(f: Full) -> @location(0) vec4f {
  let p = vec2u(f.pos.xy); let to = (p.y * u32(lens.cam.size.x) + p.x) * 3u; let a = sum[to]; let c = sum[to + 2u]; if (aim.pairs == 0.) { return vec4f(min(vec3f(vec3u(a, sum[to + 1u], c)) / ${UNIT}., vec3f(6e4)), 0.); } let low = a >> 21u; let b = sum[to + 1u] - (low << 10u);
  var light = vec3f(vec3u(a & 0x1fffffu, low | ((b >> 21u) << 11u), b & 0x1fffffu)) / ${UNIT}.; if (c > 0u) { light += (OLD * f32(c & 0xffffu) + YOUNG * f32(c >> 16u)) / aim.unit; }
  return vec4f(light, 0.);
}`
const dots = (n: number) => common(n) + LENS + CORONA + /* wgsl */ `
@group(0) @binding(0) var<uniform> lens: Lens;
@group(0) @binding(1) var<storage, read> items: array<Item>;
@group(0) @binding(2) var<storage, read> made: array<vec4f>;
@group(0) @binding(3) var<storage, read> body_of: array<Body>;
struct V { @invariant @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) @interpolate(flat) color: vec3f, @location(2) @interpolate(flat) k: vec4f, @location(3) @interpolate(flat) who: u32 }
${STAR}/** Four corners around everything big on the list. */
@vertex fn corner(@builtin(vertex_index) v: u32, @builtin(instance_index) k: u32) -> V {
  let o = items[${n - 1}u - k]; let uv = vec2f(vec2u(v & 1u, v >> 1u)) * 2. - 1.; return V(vec4f(o.at.xy + uv * o.at.w * 2. / lens.cam.size, o.at.z, 1.), uv, o.color, o.k, o.who);
}
/** A soft point from afar; from close by a corona that starts at the edge of the ball. The max is for a pixel right in the middle of a star: 0 / 0 there would spread through the glow as a big black square. */
@fragment fn light(v: V) -> @location(0) vec4f {
  let r2 = dot(v.uv, v.uv); if (r2 >= 1.) { return vec4f(0.); } let edge = (1. - r2) * (1. - r2); if (v.k.y == 0.) { return vec4f(v.color * edge, 0.); } return vec4f(v.color * edge * mix(1., corona(sqrt(r2) * v.k.x), v.k.y), 0);
}
fn noise(p: vec3f) -> f32 {
  let i = floor(p); let f = p - i; let u = f * f * (3. - 2. * f); let e = vec2f(0, 1);
  return mix(mix(mix(hash(i), hash(i + e.yxx), u.x), mix(hash(i + e.xyx), hash(i + e.yyx), u.x), u.y), mix(mix(hash(i + e.xxy), hash(i + e.yxy), u.x), mix(hash(i + e.xyy), hash(i + e.yyy), u.x), u.y), u.z);
}
fn rough(p: vec3f) -> f32 { return noise(p) * .66 + noise(p * 2.03 + 11.) * .34; }
fn cloudy(p: vec3f) -> f32 { return noise(p) * .5 + noise(p * 2.03 + 11.) * .27 + noise(p * 4.1 + 23.) * .15 + noise(p * 8.3 + 5.) * .08; }
/** Distance to the nearest of many scattered points, turned into round bubbles: 1 in the middle of one, 0 in the lanes between. */
fn grains(p: vec3f) -> f32 {
  let c = floor(p); var a = 9.; var b = 9.;
  for (var i = 0; i < 27; i++) { let o = c + vec3f(vec3i(i % 3, i / 3 % 3, i / 9)) - 1.; let d = distance(p, o + vec3f(hash(o), hash(o + 71.), hash(o + 139.))); if (d < a) { b = a; a = d; } else if (d < b) { b = d; } }
  return smoothstep(-.1, .5, b - a);
}
/** Only the outline, for the depth: so the costly surface is worked out once per pixel, for the nearest star. */
@fragment fn shape(v: V) { if (gone(v)) { discard; } }
fn gone(v: V) -> bool { return length(v.uv) * v.k.x > 1. || v.k.y < fract(52.9829189 * fract(dot(v.clip.xy, vec2f(.06711056, .00583715)))); }                             // stars that appear or make way do so grain by grain
@group(0) @binding(4) var<storage, read_write> front: array<atomic<u32>>;   // per pixel: how near the nearest small ball is (its depth, positive numbers sort the same way as their bits), 0 = none
@group(0) @binding(5) var<storage, read_write> paint: array<u32>;              // and its colour
@group(0) @binding(6) var<storage, read> many: array<u32, 24>;
/** Small balls, most are just two pixels wide: first who is in front, then the colour of the one that is. */
fn tiny(n: u32, paints: bool) {
  if (n >= many[19]) { return; } let o = items[n]; let size = vec2i(lens.cam.size); let at = (o.at.xy * vec2f(.5, -.5) + .5) * lens.cam.size; let r = min(o.k.w, ${TINY}.); let low = max(vec2i(ceil(at - r - .5)), vec2i(0)); let high = min(vec2i(floor(at + r - .5)), size - 1); let near = bitcast<u32>(o.at.z);
  for (var y = low.y; y <= high.y; y++) { for (var x = low.x; x <= high.x; x++) {
    let p = vec2f(vec2i(x, y)) + .5; let v = V(vec4f(p, o.at.z, 1.), (p - at) * vec2f(1., -1.) / o.at.w, o.color, o.k, o.who); if (gone(v)) { continue; } let to = u32(y * size.x + x);
    if (!paints) { atomicMax(&front[to], near); } else if (atomicLoad(&front[to]) == near) { let c = surface(v); paint[to] = tight(c.rgb + lens.sky * (1. - c.a)); }
  } }
}
@compute @workgroup_size(64) fn nearest_of(@builtin(global_invocation_id) id: vec3u) { tiny(id.x, false); }
@compute @workgroup_size(64) fn painted(@builtin(global_invocation_id) id: vec3u) { tiny(id.x, true); }
struct Seen { @location(0) color: vec4f, @builtin(frag_depth) depth: f32 }
/** Puts them into the picture, and wipes for the next one. */
@fragment fn shown(f: Full) -> Seen {
  let p = vec2u(f.pos.xy); let at = p.y * u32(lens.cam.size.x) + p.x; let near = atomicLoad(&front[at]); if (near == 0u) { discard; } atomicStore(&front[at], 0u); return Seen(vec4f(loose(paint[at]), 1.), bitcast<f32>(near));
}
/** A world that does not shine: what it looks like follows from its elements and from how warm it is there. n: which way this place faces, p: the same on the turning surface, y: 1 = north pole. */
fn world(i: u32, n: vec3f, p: vec3f, y: f32, px: f32) -> vec3f {
  let e = body_of[i].light; let f = body_of[i].heavy; let sun = made[${n}u + 4u * i]; let shine = made[${n}u + 4u * i + 1u]; let block = made[${n}u + 4u * i + 2u]; let rest = made[${n}u + 4u * i + 3u]; let warm = rest.w;
  // chemistry: magnesium and silicon take the oxygen first (MgSiO3), what is left makes water with the hydrogen (H2O)
  let stone = (f.y + f.z) * 1.916; let left = max(e.w - .916 * (f.y + f.z), 0.); let water = min(e.x * 9., left * 1.125); let gas = max(e.x + e.y - water / 9., 0.); let iron = f.w; let coal = e.z;
  let fine = smoothstep(6., 40., px); let lumps = cloudy(p * 3.) - .5; var grit = 0.; if (fine > 0.) { grit = (cloudy(p * 11.) - .5) * fine; } var color: vec3f; var shiny = 0.; var own_light = vec3f(0.); var air = vec3f(0.);
  if (gas > .5) {                                                                       // bands of cloud, torn along by the wind
    let band = noise(vec3f(y * 7. + (rough(p * vec3f(2., 5., 2.)) - .5) * .9, own(i) * 90., 0.)); let h = own(i + 5u); let a = mix(vec3f(.80, .62, .42), vec3f(.30, .48, .80), step(.6, h)); let b = mix(vec3f(.42, .22, .12), vec3f(.62, .80, .90), step(.6, h));   // Jupiter, or Neptune where methane swallows the red
    color = mix(b, a, smoothstep(.25, .75, band)) * (1. + .5 * grit); air = a * .35;
  } else {
    var pits = 1.; if (fine > 0.) { pits = mix(1., .55 + .45 * smoothstep(.0, .5, grains(p * 5.)), fine); }
    let rock = mix(vec3f(.34, .27, .21), vec3f(.52, .47, .41), smoothstep(-.2, .2, lumps)) * pits; let metal = mix(vec3f(.30, .29, .30), vec3f(.42, .16, .07), smoothstep(-.05, .15, lumps) * min(left * 8. + .25, 1.)) * pits;   // iron, rusty where there is oxygen
    let soot = vec3f(.045, .042, .045) * (1. + 2. * grit) + vec3f(.5) * step(.985, hash(p * 90.)) * fine;                                                                                                        // graphite, with a few diamonds
    color = (rock * stone + metal * iron * 1.2 + soot * coal * 1.6) / (stone + iron * 1.2 + coal * 1.6 + 1e-5); shiny = iron * .5;
    if (water > .15) {
      let cold = 1. - smoothstep(255., 285., warm - 40. * abs(y)); let crack = smoothstep(.0, .12, abs(cloudy(p * 4.) - .5)); let ice = mix(vec3f(.42, .34, .30), vec3f(.80, .88, .95), crack); let sea = vec3f(.015, .07, .19);
      let land = smoothstep(.04, .09, lumps); let cloud = smoothstep(.02, .22, cloudy(p * 5. + vec3f(lens.time * .01, 0., 0.)) - .47); let steam = smoothstep(360., 400., warm);                                  // ice below 273 K, sea and clouds, steam above 373 K
      color = mix(mix(mix(sea, color, land), vec3f(.85), max(cloud, steam)), ice, cold); shiny = (1. - cold) * (1. - land) * (1. - cloud); air = vec3f(.12, .28, .55) * (1. - cold);
    }
    let melt = smoothstep(1300., 1700., warm); own_light = glowing(warm) * melt * smoothstep(-.1, .1, lumps) * .8; color *= 1. - .7 * melt;                                                                               // rock melts at about 1500 K
  }
  // light: from the brightest star near, softly shadowed by whatever stands in between
  let at = n * made[i].w; let to = sun.xyz - at; let far = length(to); let way = to / max(far, 1e-9); let high = dot(n, way); let soft = clamp(sun.w / max(far, 1e-9), .02, .5); var lit = smoothstep(-soft, soft, high) * max(high, soft * .3);
  if (block.w > 0.) { let c = block.xyz - at; let t = dot(c, way); if (t > 0.) { let blur = sun.w * t / far + block.w * .03; lit *= smoothstep(block.w - blur, block.w + blur, length(c - way * t)); } }
  let view = turnBack(lens.cam, vec3f(0., 0., -1.)); let gleam = pow(max(dot(n, normalize(way + view)), 0.), 60.) * shiny * 1.5; let edge = pow(1. - max(dot(n, view), 0.), 3.);
  let day = shine.rgb * shine.w * step(1e-6, sun.w); return color * (day * lit * 1.5 + shine.rgb * .15 * max(dot(n, rest.xyz), 0.) + .012) + day * (gleam + air * edge * 1.5) * lit + own_light;
}
/** The surface of a sun: boiling gas, dark spots, bright threads, darker and redder towards the edge. It turns with the spin of the star. turned: the axis, and how far. */
@fragment fn body(v: V) -> @location(0) vec4f { return surface(v); }
fn surface(v: V) -> vec4f {
  let uv = v.uv * v.k.x; let r = length(uv); let px = v.k.w; let solid = 1. - smoothstep(1. - 1.5 / px, 1., r); let mu = sqrt(max(1. - r * r, 0.)); let detail = smoothstep(6., 40., px); let dark = v.k.z < 0.; var hot = .8;
  if (dark || detail > 0.) {                                                                                                                                  // on a tiny one nothing of this would show
    let n = turnBack(lens.cam, vec3f(uv, -mu)); let me = &body_of[v.who]; let a = (*me).angle; let axis = (*me).spin / (length((*me).spin) + 1e-20); let east = normalize(cross(axis, vec3f(.31, .2, .93))); let m = vec3f(dot(n, east), dot(n, axis), dot(n, cross(axis, east))); let seed = select(v.k.z, -1. - v.k.z, dark) * 90.;
    let p = vec3f(cos(a) * m.x + sin(a) * m.z, m.y, cos(a) * m.z - sin(a) * m.x) + seed; let boil = vec3f(0, lens.time * .02, 0);
    if (dark) { return vec4f(world(v.who, n, p, p.y - seed, px) + v.color * (.25 + .75 * mu), 1.) * solid; }
    let flow = vec3f(rough(p * 3. + boil), rough(p * 3. + 31.), rough(p * 3. + 57.)) - .5;
    let gas = cloudy(p * 8. + flow * 4. + boil * 3.) - .5; let fine = smoothstep(50., 180., px);
    var cells = .5; if (fine > 0.) { cells = mix(noise(p * 15. + flow * 5. + boil * 6.), grains(p * 36. + flow * 7. + boil * 16.), .55); }                                                             // bright bubbles with dark lanes between them
    let thread = pow(1. - abs(2. * cloudy(p * 3.5 + flow * 4. - boil) - 1.), 10.);
    let belt = 1. - smoothstep(.35, .6, abs(p.y - seed)); let spot = smoothstep(.77, .84, noise(p * 6. + flow * 1.5)) * belt * detail;                 // spots keep to a belt around the middle, as on the sun
    hot = max(.8 + (gas * 1.25 + (cells - .5) * .7 * fine + thread * .3) * detail, .1) * (1. - .8 * spot);
  }
  let blue = smoothstep(-.3, .3, v.color.b - v.color.r); let ramp = mix(vec3f(.8, 1.5, 2.3), vec3f(1.7, 1.25, .8), blue);                             // cooler places are darker and deeper in colour
  let color = v.color * pow(vec3f(hot), ramp) * pow(vec3f(.14 + .86 * mu), ramp * .75);
  return vec4f(color * 1.15, 1.) * solid;
}`
const smoothing = (n: number) => common(n) + /* wgsl */ `
@group(0) @binding(0) var<uniform> cam: Cam;
@group(0) @binding(1) var src: texture_2d<f32>;
@group(0) @binding(2) var dst: texture_storage_2d<r32float, write>;
override DX = 1; override DY = 0; override WIDTH = .05;   // direction and width of the blur in the world
const TAPS = 14;
/** Narrow-range filter: nearer things do not bleed over farther ones, farther ones pull only a little, so edges stay sharp. */
@compute @workgroup_size(8, 8) fn melt(@builtin(global_invocation_id) id: vec3u) {
  let p = vec2i(id.xy); let n = vec2i(textureDimensions(src)); if (any(p >= n)) { return; } let z = textureLoad(src, p, 0).x;
  if (z == 0.) { textureStore(dst, p, vec4f(0)); return; }
  let sigma = WIDTH * FOCAL * .5 * cam.size.y / z; let stride = max(1., 2. * sigma / f32(TAPS)); var sum = z; var ws = 1.;
  for (var i = 1; i <= TAPS; i++) {
    let o = vec2i(round(f32(i) * stride * vec2f(f32(DX), f32(DY)))); let g = exp(-.5 * pow(f32(i) * stride / sigma, 2.));
    var a = 0.; var b = 0.; if (all(p - o >= vec2i(0))) { a = textureLoad(src, p - o, 0).x; } if (all(p + o < n)) { b = textureLoad(src, p + o, 0).x; }
    let lim = R * 1.5; if (a == 0. || b == 0. || a < z - lim || b < z - lim) { continue; }   // in pairs, so that slopes keep their slope
    sum += g * (min(a, z + lim) + min(b, z + lim)); ws += 2. * g;
  }
  textureStore(dst, p, vec4f(sum / ws));
}`
const shading = (n: number) => common(n) + /* wgsl */ `
@group(0) @binding(0) var<uniform> cam: Cam;
@group(0) @binding(1) var surface: texture_2d<f32>;
@group(0) @binding(2) var colors: texture_2d<f32>;
@group(0) @binding(3) var bodies: texture_2d<f32>;
/** The only thing around the liquid that it can mirror: the sun. The background itself stays black. */
fn sunlight(d: vec3f) -> vec3f {
  let s = max(dot(d, normalize(SUN)), 0.); return vec3f(1, .93, .82) * (60. * smoothstep(.9985, .9995, s) + .5 * pow(s, 40.) + .10 * pow(s, 5.));
}
@fragment fn shade(f: Full) -> @location(0) vec4f {
  let at = vec2i(f.pos.xy); let z = textureLoad(surface, at, 0).x; let v = normalize(viewAt(cam, f.pos.xy, 1.)); if (z == 0.) { return vec4f(0, 0, 0, 1); }
  // normal: from the neighbour on whichever side is closer in depth, so edges do not smear
  let p = viewAt(cam, f.pos.xy, z); var t = array<vec3f, 2>();
  for (var k = 0; k < 2; k++) {
    let o = select(vec2i(0, 1), vec2i(1, 0), k == 0); let za = textureLoad(surface, at - o, 0).x; let zb = textureLoad(surface, at + o, 0).x;
    let a = p - viewAt(cam, f.pos.xy - vec2f(o), za); let b = viewAt(cam, f.pos.xy + vec2f(o), zb) - p; t[k] = select(b, a, zb == 0. || (za != 0. && abs(a.z) < abs(b.z)));
  }
  var n = normalize(cross(t[0], t[1])); if (dot(n, v) > 0.) { n = -n; }
  let sum = textureLoad(colors, at, 0); let body = textureLoad(bodies, at, 0); let w = max(sum.a, 1e-5); let color = sum.rgb / w; let heat = body.y / w; let thick = body.x;
  let sun = turn(cam, normalize(SUN)); let nl = dot(n, sun);
  let fresnel = .02 + .98 * pow(clamp(1. + dot(v, n), 0., 1.), 5.);
  let wrap = max((nl + .35) / 1.35, 0.); let inside = color * (.035 + 1.0 * wrap * wrap + .5 * exp(-thick * 5.) * pow(max(dot(v, sun), 0.), 3.)) * (1. - exp(-thick * 7.));
  let hot = vec3f(1., .22, .03) * heat + vec3f(1., .62, .25) * heat * heat;                                                      // dark red to yellow-white
  let water = mix(inside, sunlight(turnBack(cam, reflect(v, n))), fresnel) + hot;
  // the outline follows the thickness, not the single balls
  return vec4f(water * smoothstep(.155 * R, .293 * R, thick), 1);
}`
// down and up: adapted from rallybench, src/render/post/light.wgsl (MIT, see THIRD_PARTY_LICENSES.txt)
const bloom = /* wgsl */ `
@group(0) @binding(0) var a: texture_2d<f32>;
@group(0) @binding(1) var b: texture_2d<f32>;
@group(0) @binding(2) var lin: sampler;
@group(0) @binding(3) var dst: texture_storage_2d<rgba16float, write>;
@compute @workgroup_size(8, 8) fn down(@builtin(global_invocation_id) id: vec3u) {
  let s = 1. / vec2f(textureDimensions(a)); let p = vec2f(id.xy * 2u + 1u) * s; let d = .75 * s;
  textureStore(dst, id.xy, .25 * (textureSampleLevel(a, lin, p - d, 0) + textureSampleLevel(a, lin, p + d, 0) + textureSampleLevel(a, lin, p + vec2f(d.x, -d.y), 0) + textureSampleLevel(a, lin, p + vec2f(-d.x, d.y), 0)));
}
@compute @workgroup_size(8, 8) fn up(@builtin(global_invocation_id) id: vec3u) {
  let uv = (vec2f(id.xy) + .5) / vec2f(textureDimensions(a)); textureStore(dst, id.xy, mix(textureLoad(a, id.xy, 0), textureSampleLevel(b, lin, uv, 0), .62));
}`
const printing = (n: number) => common(n) + /* wgsl */ `
@group(0) @binding(0) var scene: texture_2d<f32>;
@group(0) @binding(1) var glow: texture_2d<f32>;
@group(0) @binding(2) var lin: sampler;
fn film(x: vec3f) -> vec3f { return clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), vec3f(0), vec3f(1)); }   // ACES curve, Narkowicz fit
@fragment fn print(f: Full) -> @location(0) vec4f {
  let c = mix(textureLoad(scene, vec2i(f.pos.xy), 0).rgb, textureSampleLevel(glow, lin, f.uv, 0).rgb, .14); let q = f.uv - .5;
  let grain = fract(sin(dot(f.pos.xy, vec2f(12.9898, 78.233))) * 43758.5453) - .5;                                           // hides banding in the dark
  return vec4f(pow(film(c * 1.15 * (1. - .7 * dot(q, q))), vec3f(1. / 2.2)) + grain / 255., 1);
}`

export async function createRenderer(gpu: GPUDevice, canvas: HTMLCanvasElement, particles: GPUBuffer, count: number, timer: Timer, loose: boolean, made: GPUBuffer, bodies: GPUBuffer) {
  const ctx = canvas.getContext('webgpu')!, format = navigator.gpu.getPreferredCanvasFormat()
  ctx.configure({ device: gpu, format })
  const aim = gpu.createBuffer({ size: 144, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.STORAGE }), camera = gpu.createBuffer({ size: 80, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST }), lin = gpu.createSampler({ magFilter: 'linear', minFilter: 'linear' })
  const m = { sort: shader(gpu, 'sort', sorting(count)), put: shader(gpu, 'put', splatting(count)), added: shader(gpu, 'added', adding(count)), dots: shader(gpu, 'dots', dots(count)), ...(loose ? {} : { balls: shader(gpu, 'balls', balls(count)), smooth: shader(gpu, 'smooth', smoothing(count)), shade: shader(gpu, 'shade', shading(count)) }) as Record<'balls' | 'smooth' | 'shade', GPUShaderModule>, bloom: shader(gpu, 'bloom', bloom), print: shader(gpu, 'print', printing(count)) }
  const table = paths(), light = gpu.createBuffer({ size: table.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST }); gpu.queue.writeBuffer(light, 0, table)
  const add: GPUBlendState = { color: { srcFactor: 'one', dstFactor: 'one' }, alpha: { srcFactor: 'one', dstFactor: 'one' } }

  // All of them are made ready at the same time and off to the side (Async), and the loose mode leaves out those of the liquid: nearly the whole time until the first picture is spent on that
  const none = Promise.resolve(undefined as never), screen = (module: GPUShaderModule, target: GPUTextureFormat) => gpu.createRenderPipelineAsync({ layout: 'auto', vertex: { module, entryPoint: 'full' }, fragment: { module, targets: [{ format: target }] } })
  const compute = (module: GPUShaderModule, entryPoint: string, constants?: Record<string, number>) => gpu.createComputePipelineAsync({ layout: 'auto', compute: { module, entryPoint, constants } })
  const surfacePipe = loose ? none : gpu.createRenderPipelineAsync({ layout: 'auto', vertex: { module: m.balls, entryPoint: 'ball' }, fragment: { module: m.balls, entryPoint: 'nearest', targets: [{ format: 'r32float' }] }, primitive: { topology: 'triangle-strip' }, depthStencil: { format: 'depth32float', depthCompare: 'less', depthWriteEnabled: true } })
  const splatPipe = loose ? none : gpu.createRenderPipelineAsync({ layout: 'auto', vertex: { module: m.balls, entryPoint: 'ball' }, fragment: { module: m.balls, entryPoint: 'splat', targets: [{ format: HDR, blend: add }, { format: HDR, blend: add }] }, primitive: { topology: 'triangle-strip' } })
  // stars: every one is worked out once (sort). First the balls: the big ones as triangles, their outlines, for the depth (nearer = bigger number), then their surface where nothing is in front; the small ones pixel by pixel in a compute shader (tiny, shown), because half a million balls of two pixels cost far more as triangles. Then the light: points and small halos (put, halo, added), and the halos of the big ones on top
  const depthStencil = (depthCompare: GPUCompareFunction, depthWriteEnabled = false): GPUDepthStencilState => ({ format: 'depth32float', depthCompare, depthWriteEnabled })
  const starPipe = (entryPoint: string, blend: GPUBlendState | undefined, depth: GPUDepthStencilState) => gpu.createRenderPipelineAsync({ layout: starLayout, vertex: { module: m.dots, entryPoint: 'corner' }, fragment: { module: m.dots, entryPoint, targets: [{ format: HDR, blend, writeMask: entryPoint === 'shape' ? 0 : GPUColorWrite.ALL }] }, primitive: { topology: 'triangle-strip' }, depthStencil: depth })
  const V = GPUShaderStage.VERTEX, F = GPUShaderStage.FRAGMENT, starGroup = gpu.createBindGroupLayout({ entries: [{ binding: 0, visibility: V | F, buffer: { type: 'uniform' } }, { binding: 1, visibility: V, buffer: { type: 'read-only-storage' } }, { binding: 2, visibility: F, buffer: { type: 'read-only-storage' } }, { binding: 3, visibility: F, buffer: { type: 'read-only-storage' } }] }), starLayout = gpu.createPipelineLayout({ bindGroupLayouts: [starGroup] })
  const over: GPUBlendComponent = { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' }, ballPipes = Promise.all([starPipe('shape', undefined, depthStencil('greater', true)), starPipe('body', { color: over, alpha: over }, depthStencil('equal'))]), lightPipe = starPipe('light', add, depthStencil('greater-equal'))
  const nearestPipe = compute(m.dots, 'nearest_of'), paintedPipe = compute(m.dots, 'painted'), haloPipe = compute(m.put, 'halo'), peakPipe = compute(m.put, 'glance'), shownPipe = gpu.createRenderPipelineAsync({ layout: 'auto', vertex: { module: m.dots, entryPoint: 'full' }, fragment: { module: m.dots, entryPoint: 'shown', targets: [{ format: HDR }] }, depthStencil: depthStencil('greater', true) })
  const sortPipe = compute(m.sort, 'sort'), aimPipe = compute(m.sort, 'aimed'), looksPipe = compute(m.sort, 'looks'), putPipe = compute(m.put, 'put'), addedPipe = gpu.createRenderPipelineAsync({ layout: 'auto', vertex: { module: m.added, entryPoint: 'full' }, fragment: { module: m.added, entryPoint: 'added', targets: [{ format: HDR, blend: add }] }, depthStencil: depthStencil('always') })
  const list = (size: number) => gpu.createBuffer({ size: loose ? size : 64, usage: GPUBufferUsage.STORAGE }), round = list(count * 48), lights = list(count * 48), points = list(count * 36 + 16), many = gpu.createBuffer({ size: 96, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.INDIRECT | GPUBufferUsage.COPY_DST })
  // twice across and down: first wide, then narrow to clean up the streaks of the first round
  const smoothPipes = Promise.all(loose ? [] : [[1, 0, .045], [0, 1, .045], [1, 0, .02], [0, 1, .02]].map(([DX, DY, WIDTH]) => compute(m.smooth, 'melt', { DX, DY, WIDTH })))
  const shadePipe = loose ? none : screen(m.shade, HDR), downPipe = compute(m.bloom, 'down'), upPipe = compute(m.bloom, 'up'), printPipe = screen(m.print, format)
  return Promise.all([surfacePipe, splatPipe, ballPipes, lightPipe, sortPipe, aimPipe, looksPipe, nearestPipe, paintedPipe, shownPipe, putPipe, haloPipe, peakPipe, addedPipe, smoothPipes, shadePipe, downPipe, upPipe, printPipe]).then(([surfacePipe, splatPipe, ballPipes, lightPipe, sortPipe, aimPipe, looksPipe, nearestPipe, paintedPipe, shownPipe, putPipe, haloPipe, peakPipe, addedPipe, smoothPipes, shadePipe, downPipe, upPipe, printPipe]) => {

  const bind = (pipe: GPUPipelineBase, entries: Record<number, GPUBuffer | GPUTextureView | GPUSampler>) => !pipe ? undefined as never :   // not of this mode
    gpu.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: Object.entries(entries).map(([k, r]) => ({ binding: +k, resource: r instanceof GPUBuffer ? { buffer: r } : r })) })

  /** Everything that depends on the size of the window. */
  function build(w: number, h: number) {
    const all: { destroy(): void }[] = [], A = GPUTextureUsage.RENDER_ATTACHMENT, T = GPUTextureUsage.TEXTURE_BINDING, S = GPUTextureUsage.STORAGE_BINDING, wet = loose ? 31 : 0   // wet: only the liquid needs these, otherwise they are one pixel: 24 bytes for every pixel of the picture
    const tex = (format: GPUTextureFormat, usage: number, k = 0) => { const t = gpu.createTexture({ size: [Math.max(1, w >> k), Math.max(1, h >> k)], format, usage }); all.push(t); return t.createView() }
    const depth = tex('depth32float', A | T), near = tex('r32float', A | T | S, wet), spare = tex('r32float', T | S, wet), colors = tex(HDR, A | T, wet), body = tex(HDR, A | T, wet), scene = tex(HDR, A | T)
    const downs = Array.from({ length: BLOOM_LEVELS }, (_, i) => tex(HDR, T | S, i + 1)), ups = downs.slice(1).map((_, i) => tex(HDR, T | S, i + 1))
    const [sum, front, paint] = [12, 4, 4].map(k => { const b = gpu.createBuffer({ size: loose ? w * h * k : 64, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST }); all.push(b); return b }), stars = (list: GPUBuffer) => gpu.createBindGroup({ layout: starGroup, entries: [camera, list, made, bodies].map((buffer, binding) => ({ binding, resource: { buffer } })) });
    const size = (k: number) => [Math.ceil(Math.max(1, w >> k) / 8), Math.ceil(Math.max(1, h >> k) / 8)] as const
    return {
      w, h, depth, near, colors, body, scene, free: () => all.forEach(t => t.destroy()),
      round: stars(round), lights: stars(lights), sum, sort: bind(sortPipe, { 0: camera, 1: particles, 2: made, 3: bodies, 4: light, 5: round, 6: lights, 7: points, 8: many, 9: aim }), aim: bind(aimPipe, { 0: camera, 1: particles, 2: made, 3: bodies, 10: aim }), looks: bind(looksPipe, { 0: camera, 3: bodies, 7: points }), put: bind(putPipe, { 0: camera, 1: points, 2: many, 3: sum, 4: depth, 6: aim }), peaks: bind(peakPipe, { 0: camera, 3: sum, 7: aim }), halo: bind(haloPipe, { 0: camera, 2: many, 3: sum, 4: depth, 5: lights, 6: aim }),
      nearest: bind(nearestPipe, { 0: camera, 1: round, 2: made, 3: bodies, 4: front, 5: paint, 6: many }), painted: bind(paintedPipe, { 0: camera, 1: round, 2: made, 3: bodies, 4: front, 5: paint, 6: many }), shown: bind(shownPipe, { 0: camera, 4: front, 5: paint }), added: bind(addedPipe, { 0: camera, 1: sum, 2: aim }),
      surface: bind(surfacePipe, { 0: camera, 1: particles }), splat: bind(splatPipe, { 0: camera, 1: particles, 2: near }),
      smooth: smoothPipes.map((pipe, i) => ({ pipe, group: bind(pipe, { 0: camera, 1: i % 2 ? spare : near, 2: i % 2 ? near : spare }), size: size(0) })),
      shade: bind(shadePipe, { 0: camera, 1: near, 2: colors, 3: body }),
      bloom: [
        ...downs.map((dst, i) => ({ pipe: downPipe, group: bind(downPipe, { 0: i ? downs[i - 1] : scene, 2: lin, 3: dst }), size: size(i + 1) })),
        ...ups.map((dst, i) => ({ pipe: upPipe, group: bind(upPipe, { 0: downs[i], 1: ups[i + 1] ?? downs[i + 1], 2: lin, 3: dst }), size: size(i + 1) })).reverse(),
      ],
      print: bind(printPipe, { 0: scene, 1: ups[0], 2: lin }),
    }
  }
  let now: ReturnType<typeof build> | undefined, turn = -1   // turn: whose look is worked out anew
  const remnants = loose ? createRemnants(gpu, particles, bodies, camera) : undefined; if (import.meta.env.DEV) Object.assign(globalThis, { remnants })

  return function draw(enc: GPUCommandEncoder, { yaw, pitch, dist, from, to, move, pull, pan, hole, exact, sky }: Lens, deep: Deep, sharp = 1, dt = 0) {
    const part = Math.ceil(count / 2048), k = sharp * Math.min(devicePixelRatio, 2, Math.sqrt(MAX_PIXELS / (innerWidth * innerHeight))), w = Math.max(1, Math.round(innerWidth * k)), h = Math.max(1, Math.round(innerHeight * k))
    if (!now || now.w !== w || now.h !== h) { now?.free(); canvas.width = w; canvas.height = h; now = build(w, h) }
    gpu.queue.writeBuffer(camera, 0, new Float32Array([yaw, pitch, w, h, dist, performance.now() / 1000, from, to, move, pull, hole + 1, +exact, ...pan, turn < 0 ? 0 : turn % 8 * part * 64, ...sky, 0])); const g = now
    const render = (name: string, views: GPUTextureView[], pipe: GPURenderPipeline, group: GPUBindGroup, instances = 0, depth?: GPUTextureView) => {
      const r = enc.beginRenderPass({ timestampWrites: timer.pass(name), colorAttachments: views.map(view => ({ view, loadOp: 'clear', storeOp: 'store' })), depthStencilAttachment: depth && { view: depth, depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'discard' } })
      r.setPipeline(pipe); r.setBindGroup(0, group); if (instances) r.draw(4, instances); else r.draw(3); r.end()
    }
    const run = (name: string, steps: { pipe: GPUComputePipeline; group: GPUBindGroup; size: readonly [number, number] }[]) => {
      const c = enc.beginComputePass({ timestampWrites: timer.pass(name) }); for (const s of steps) { c.setPipeline(s.pipe); c.setBindGroup(0, s.group); c.dispatchWorkgroups(...s.size) } c.end()
    }
    if (loose) {
      const shown = deep.cover < 1, groups = Math.ceil(count / 64)   // inside of a star nothing else can be seen
      const step = (name: string, work: (c: GPUComputePassEncoder) => void) => { const c = enc.beginComputePass({ timestampWrites: timer.pass(name) }); work(c); c.end() }
      gpu.queue.writeBuffer(many, 0, new Uint32Array([3, 0, 0, 0, 4, 0, 0, 0, 0, 1, 1, 0, 4, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 0]))
      if (shown) { enc.clearBuffer(g.sum); step('remnants', c => remnants!.watch(c, dt)); step('sort', c => { c.setPipeline(aimPipe); c.setBindGroup(0, g.aim); c.dispatchWorkgroups(1); c.setPipeline(looksPipe); c.setBindGroup(0, g.looks); c.dispatchWorkgroups(turn++ < 0 ? part * 8 : part); c.setPipeline(sortPipe); c.setBindGroup(0, g.sort); c.dispatchWorkgroups(groups) }) }
      if (shown) step('tiny', c => { c.setPipeline(nearestPipe); c.setBindGroup(0, g.nearest); c.dispatchWorkgroupsIndirect(many, 64); c.setPipeline(paintedPipe); c.setBindGroup(0, g.painted); c.dispatchWorkgroupsIndirect(many, 64) })
      const b = enc.beginRenderPass({ timestampWrites: timer.pass('balls'), colorAttachments: [{ view: g.scene, loadOp: 'clear', storeOp: 'store', clearValue: [...sky, 1] }], depthStencilAttachment: { view: g.depth, depthClearValue: 0, depthLoadOp: 'clear', depthStoreOp: 'store' } })
      if (shown) { b.setBindGroup(0, g.round); for (const pipe of ballPipes) { b.setPipeline(pipe); b.drawIndirect(many, 48) } b.setPipeline(shownPipe); b.setBindGroup(0, g.shown); b.drawIndirect(many, 0) } b.end()
      if (shown) step('points', c => { c.setPipeline(putPipe); c.setBindGroup(0, g.put); c.dispatchWorkgroupsIndirect(many, 32); c.setPipeline(haloPipe); c.setBindGroup(0, g.halo); c.dispatchWorkgroupsIndirect(many, 80); c.setPipeline(peakPipe); c.setBindGroup(0, g.peaks); c.dispatchWorkgroups(Math.ceil(w / 32), Math.ceil(h / 32)) })
      const r = enc.beginRenderPass({ timestampWrites: timer.pass('lights'), colorAttachments: [{ view: g.scene, loadOp: 'load', storeOp: 'store' }], depthStencilAttachment: { view: g.depth, depthLoadOp: 'load', depthStoreOp: 'discard' } })
      if (shown) { r.setPipeline(addedPipe); r.setBindGroup(0, g.added); r.draw(3); r.setPipeline(lightPipe); r.setBindGroup(0, g.lights); r.drawIndirect(many, 16) } if (shown) remnants!.draw(r); deep.draw(r, w, h); r.end()
    } else {
      render('surface', [g.near], surfacePipe, g.surface, count, g.depth)
      render('splat', [g.colors, g.body], splatPipe, g.splat, count)
      run('smooth', g.smooth)
      render('shade', [g.scene], shadePipe, g.shade)
    }
    run('bloom', g.bloom)
    render('print', [ctx.getCurrentTexture().createView()], printPipe, g.print)
  }
})
}
