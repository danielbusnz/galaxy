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

const BLOOM_LEVELS = 6, MAX_PIXELS = 3e6   // big windows are drawn a little coarser to keep the speed
export const HDR: GPUTextureFormat = 'rgba16float'

/** How many stars and worlds the galaxy has. Phones get the smallest number, and a computer that cannot keep up goes down one step (see main.ts). ?stars=1000000 behind the address asks for another number, up to a million. */
export const STEPS_DOWN = [500000, 200000, 100000, 45000], ASKED = Math.min(Math.floor(Number(new URLSearchParams(location.search).get('stars'))) || 0, 1e6)
export const STARS = ASKED >= 1000 ? ASKED : Number(sessionStorage.getItem('stars')) || STEPS_DOWN[matchMedia('(pointer: coarse)').matches ? 3 : 0]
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

/** From the world to the view of the camera and back. Also used by the simulation, to know which stars are under the mouse. */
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
const SMALL = 5, UNIT = 2 ** 14   // up to how many pixels a star is just a point; the smallest step of light that is added
const LENS = /* wgsl */ `
/** dist: camera to what it looks at. That is the middle of the galaxy, or, the more pull there is, a star: on the way (part) from one to the next. */
struct Lens { cam: Cam, dist: f32, time: f32, start: f32, goal: f32, part: f32, pull: f32, hole: f32, exact: f32, pan: vec3f }   // hole: number of the heaviest black hole + 1, 0 = there is none; exact: 1 = speeds near it are what someone far away would measure
/** A star as it is drawn. at: middle on the screen, depth, half its width in pixels; who: its number; k: that width over the radius of the ball, how much of a ball it is, its own number from 0 to 1, radius of the ball in pixels. */
struct Item { at: vec4f, color: vec3f, who: u32, k: vec4f }
struct Point { at: vec2f, depth: f32, size: f32, color: vec3f, rest: f32 }`
const sorting = (n: number) => common(n) + LENS + /* wgsl */ `
@group(0) @binding(0) var<uniform> lens: Lens;
@group(0) @binding(1) var<storage, read> q: array<P>;
@group(0) @binding(2) var<storage, read> made: array<vec4f>;   // w: radius of the star, 0 once another one has swallowed it, below 0 for a black hole: then it is the size of its shadow. After those, four for every star: how it is lit, see shine in main.ts
@group(0) @binding(3) var<storage, read> body_of: array<Body>;
@group(0) @binding(4) var<storage, read> paths: array<f32>;    // how light gets away from a black hole, see light.ts
const DOT = ${.0095 * MANY ** -.2};     // radius of the point of light that a star is from far away
@group(0) @binding(5) var<storage, read_write> bodies: array<Item>;
@group(0) @binding(6) var<storage, read_write> lights: array<Item>;
@group(0) @binding(7) var<storage, read_write> points: array<Point>;
@group(0) @binding(8) var<storage, read_write> many: array<atomic<u32>, 12>;   // how many of each, in the way the draw calls want it: 1 = bodies, 5 = lights, 8 = groups of 64 points, 11 = points
${STAR}fn lookAt() -> vec3f { return mix(q[u32(lens.start)].pos, q[u32(lens.goal)].pos, lens.part) * lens.pull + lens.pan; }
fn seen(i: u32) -> vec3f { return turn(lens.cam, q[i].pos + q[i].acc - lookAt()) + vec3f(0, 0, lens.dist); }   // from the camera
const RS = 1. / 2.598;   // the edge of the hole is smaller than its shadow: light that comes closer than 3 / 2 * sqrt(3) times that falls in too
/** Middle of the shadow of black hole k. Light that goes along with its spin may pass closer, so the shadow sits a bit off to the other side. */
fn shade(k: u32) -> vec3f { let c = seen(k); let rg = -made[k].w * RS * .5; let s = turn(lens.cam, body_of[k].spin); let most = length(s) + 1e-20; let a = min(most / (rg * ${LIGHT}.+ 1e-20), 1.); return c + vec3f(-s.y, s.x, 0.) / most * 2. * rg * a; }
${LOOK_UP}
var<private> leaving: vec3f;   // the way the light sets out that reaches us, set by bent
/** Where a star seems to be when its light passes a black hole on the way. Light reaches us on two ways: around the near side and around the far side (second). It follows the exact paths of light.ts, but for stars very far behind a hole, where 4GM / (c^2 * distance) is as good. w: how much brighter that makes it. */
fn bent(o: vec3f, i: u32, second: bool) -> vec4f {
  leaving = -normalize(o); let none = vec4f(o, f32(!second)); if (lens.hole <= 0.) { return none; } let k = u32(lens.hole) - 1u; if (k == i || made[k].w >= 0.) { return none; } let h = seen(k); if (h.z < .002) { return none; }
  let rs = -made[k].w * RS; let away = o - h; let r = max(length(away), 1.02 * rs); let far = length(h); let to = -h / far; let up = away / r; let u = rs / r; let c = shade(k);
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
  if (lens.hole <= 0.) { return 1.; } let k = u32(lens.hole) - 1u; if (k == i || made[k].w >= 0.) { return 1.; } let d = q[i].pos - q[k].pos; let r = max(length(d), 1e-4);
  let deep = sqrt(max(1. + made[k].w * RS / r, .0004)); var w = q[i].vel - q[k].vel; if (lens.exact > 0.) { w = (w + d / r * dot(w, d / r) * (1. / deep - 1.)) / deep; }   // what someone right there would measure
  var v = turn(lens.cam, w) / ${LIGHT}.; v *= min(1., .98 / (length(v) + 1e-20)); return deep * sqrt(1. - dot(v, v)) / (1. - dot(v, leaving));
}
/** Works out what one star looks like, once for the whole picture, and puts it on the lists it belongs to: its ball, the light around it, or, if it is only a few pixels wide, a point. grow: how far it has turned from a point (0) into a ball (1). */
fn sort_one(i: u32, second: bool) {
  let hole = made[i].w < 0.; var real = seen(i); if (hole) { real = shade(i); }
  let wide = abs(made[i].w); if (wide < 2e-4 || real.z < .002) { return; }   // nothing to draw: before the costly part
  let way = bent(real, i, second); let o = way.xyz; if (o.z < .002 || way.w < .02) { return; }
  let b = &body_of[i]; let shining = (*b).temp > 0.; let whole = min(1., wide / ${BALL * .12});
  let px = FOCAL * .5 * lens.cam.size.y; let far = smoothstep(.12, .45, f32(i) / ${n}.); let h = own(i); let arm = clamp(q[i].heat, 0., 1.); let clear = clamp(1. + q[i].heat, 0., 1.); let hot = max(q[i].heat - 1., 0.); let shift = shifted(i);
  let point = DOT * px / o.z; let most = DOT * px / ${AWAY} * 1.3; let ball = wide * px / o.z; let gas = (*b).stage == 9.; let first = gas && (*b).light.z == 0.; let grow = select(smoothstep(.5 * most, 1.5 * most, ball), 0., gas);   // gas has no surface
  let there = smoothstep(.5, .53, o.z / lens.dist);                                                                                              // stars right in front of the camera are in the way
  let cold = glowing((*b).temp) * select(0., clamp(.8 * pow(weight(*b), .3), .5, 1.7), shining);   // a world that does not shine only glows when a crash heated it
  let glow = clamp(hot * shift, 0., 6.); let warm = mix(mix(cold, vec3f(1., .42, .10), min(glow * select(.3, 2., shining || gas), 1.)), vec3f(1., .88, .74), smoothstep(.8, 4., glow));     // rubbing heats: orange first, then white
  let tint = f32(!hole) * (1. + .5 * glow) * pow(min(shift, 1.6), 3.) * mix(warm * vec3f(1., .5, .2), warm, clamp(shift, 0., 1.));
  let grown = sqrt(clamp(way.w, .05, 4.)) * select(1., 1. + 8. * min(glow, 1.), gas); if (there <= 0.) { return; }
  let dot = ${MANY ** -.45} * way.w * mix(select(mix(vec3f(1., .55, .20), vec3f(.20, .42, 1.), far) * (.22 + mix(.5, 1.7, far) * arm) * select(vec3f(1.), vec3f(.30, .16, .22), gas), vec3f(.022, .024, .042), first), tint * select(1.5, .16, gas), min(max(glow, abs(1. - shift) * 3.), 1.)) * min(${Math.min(1, (2e5 / STARS) ** .4)}, point * point / 2.25) * whole * clear;                  // old gold middle, young blue arms. first: gas from the big bang that was in no star yet, clear: below 1 while it is one bright fog with everything around it
  let center = o.xy / o.z * px * 2. / lens.cam.size; let depth = .002 / o.z; let k = grow * there;
  if (grow > 0.) { let size = ball * grown + 1.5; if (all(abs(center) < 1. + size * 2. / lens.cam.size)) { let at = atomicAdd(&many[1], 1u); if (at < ${n}u) { bodies[at] = Item(vec4f(center, depth, size), tint, i, vec4f(size / (ball * grown), grow, h, ball * grown)); } else { atomicSub(&many[1], 1u); } } }
  let color = mix(dot, tint * ${.55 * Math.min(1, (STARS / 2e5) ** -.6)}, grow) * there; let size = grown * max(clamp(point, 1.5, max(most, 1.5)), ball * 3.4 * grow); if (hole || max(color.r, max(color.g, color.b)) < 1e-5 || any(abs(center) >= 1. + size * 2. / lens.cam.size)) { return; }
  if (grow == 0. && size <= ${SMALL}) { let at = atomicAdd(&many[11], 1u); points[at] = Point((center * vec2f(.5, -.5) + .5) * lens.cam.size, depth, size, color, 0.); if (at % 64u == 0u) { atomicAdd(&many[8], 1u); } return; }
  let at = atomicAdd(&many[5], 1u); if (at < ${n}u) { lights[at] = Item(vec4f(center, depth, size), color, i, vec4f(size / (ball * grown), k, h, ball * grown)); } else { atomicSub(&many[5], 1u); }
}
@compute @workgroup_size(64) fn sort(@builtin(global_invocation_id) id: vec3u) { if (id.x >= ${n}u) { return; } sort_one(id.x, false); if (lens.hole > 0.) { sort_one(id.x, true); } }   // behind a black hole every star shows twice
`
/** Small stars: straight into the picture, without triangles. Light only adds up, so the order does not matter. Whole numbers, because those can be added by many at once. */
const splatting = (n: number) => common(n) + LENS + /* wgsl */ `
@group(0) @binding(0) var<uniform> lens: Lens;
@group(0) @binding(1) var<storage, read> points: array<Point>;
@group(0) @binding(2) var<storage, read> many: array<u32, 12>;
@group(0) @binding(3) var<storage, read_write> sum: array<atomic<u32>>;
@group(0) @binding(4) var depth: texture_depth_2d;
@compute @workgroup_size(64) fn put(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= many[11]) { return; } let p = points[id.x]; let size = vec2i(lens.cam.size); let low = max(vec2i(ceil(p.at - p.size - .5)), vec2i(0)); let high = min(vec2i(floor(p.at + p.size - .5)), size - 1); let balls = many[1] > 0u;
  for (var y = low.y; y <= high.y; y++) { for (var x = low.x; x <= high.x; x++) {
    let d = (vec2f(vec2i(x, y)) + .5 - p.at) / p.size; let r2 = dot(d, d); if (r2 >= 1. || (balls && textureLoad(depth, vec2i(x, y), 0) > p.depth)) { continue; }   // behind a ball
    let c = vec3u(min(p.color * (1. - r2) * (1. - r2), vec3f(16.)) * ${UNIT}. + .5); let at = u32(y * size.x + x) * 3u;
    if (c.r > 0u) { atomicAdd(&sum[at], c.r); } if (c.g > 0u) { atomicAdd(&sum[at + 1u], c.g); } if (c.b > 0u) { atomicAdd(&sum[at + 2u], c.b); }
  } }
}`
const adding = (n: number) => common(n) + LENS + /* wgsl */ `
@group(0) @binding(0) var<uniform> lens: Lens;
@group(0) @binding(1) var<storage, read> sum: array<u32>;
@fragment fn added(f: Full) -> @location(0) vec4f { let p = vec2u(f.pos.xy); let at = (p.y * u32(lens.cam.size.x) + p.x) * 3u; return vec4f(min(vec3f(vec3u(sum[at], sum[at + 1u], sum[at + 2u])) / ${UNIT}., vec3f(6e4)), 0.); }`
const dots = (n: number) => common(n) + LENS + /* wgsl */ `
@group(0) @binding(0) var<uniform> lens: Lens;
@group(0) @binding(1) var<storage, read> items: array<Item>;
@group(0) @binding(2) var<storage, read> made: array<vec4f>;
@group(0) @binding(3) var<storage, read> body_of: array<Body>;
struct V { @invariant @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) @interpolate(flat) color: vec3f, @location(2) @interpolate(flat) k: vec4f, @location(3) @interpolate(flat) who: u32 }
${STAR}/** Four corners around everything on the list. */
@vertex fn corner(@builtin(vertex_index) v: u32, @builtin(instance_index) n: u32) -> V {
  let o = items[n]; let uv = vec2f(vec2u(v & 1u, v >> 1u)) * 2. - 1.; return V(vec4f(o.at.xy + uv * o.at.w * 2. / lens.cam.size, o.at.z, 1.), uv, o.color, o.k, o.who);
}
/** A soft point from afar; from close by a corona that starts at the edge of the ball. The max is for a pixel right in the middle of a star: 0 / 0 there would spread through the glow as a big black square. */
@fragment fn light(v: V) -> @location(0) vec4f {
  let r2 = dot(v.uv, v.uv); if (r2 > 1.) { discard; } let edge = (1. - r2) * (1. - r2); let d = sqrt(r2) * v.k.x;
  let corona = smoothstep(.985, 1.02, d) * (.55 * exp((1. - d) * 6.) + .09 / max(d * d, .01)); return vec4f(v.color * edge * mix(1., corona, v.k.y), 0);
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
@fragment fn shape(v: V) {
  if (length(v.uv) * v.k.x > 1. || v.k.y < fract(52.9829189 * fract(dot(v.clip.xy, vec2f(.06711056, .00583715))))) { discard; }                             // stars that appear or make way do so grain by grain
}
/** A world that does not shine: what it looks like follows from its elements and from how warm it is there. n: which way this place faces, p: the same on the turning surface, y: 1 = north pole. */
fn world(i: u32, n: vec3f, p: vec3f, y: f32, px: f32) -> vec3f {
  let e = body_of[i].light; let f = body_of[i].heavy; let sun = made[${n}u + 4u * i]; let shine = made[${n}u + 4u * i + 1u]; let block = made[${n}u + 4u * i + 2u]; let rest = made[${n}u + 4u * i + 3u]; let warm = rest.w;
  // chemistry: magnesium and silicon take the oxygen first (MgSiO3), what is left makes water with the hydrogen (H2O)
  let stone = (f.y + f.z) * 1.916; let left = max(e.w - .916 * (f.y + f.z), 0.); let water = min(e.x * 9., left * 1.125); let gas = max(e.x + e.y - water / 9., 0.); let iron = f.w; let coal = e.z;
  let fine = smoothstep(6., 40., px); let lumps = cloudy(p * 3.) - .5; let grit = (cloudy(p * 11.) - .5) * fine; var color: vec3f; var shiny = 0.; var own_light = vec3f(0.); var air = vec3f(0.);
  if (gas > .5) {                                                                       // bands of cloud, torn along by the wind
    let band = noise(vec3f(y * 7. + (rough(p * vec3f(2., 5., 2.)) - .5) * .9, own(i) * 90., 0.)); let h = own(i + 5u); let a = mix(vec3f(.80, .62, .42), vec3f(.30, .48, .80), step(.6, h)); let b = mix(vec3f(.42, .22, .12), vec3f(.62, .80, .90), step(.6, h));   // Jupiter, or Neptune where methane swallows the red
    color = mix(b, a, smoothstep(.25, .75, band)) * (1. + .5 * grit); air = a * .35;
  } else {
    let crater = grains(p * 5.); let pits = mix(1., .55 + .45 * smoothstep(.0, .5, crater), fine);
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
@fragment fn body(v: V) -> @location(0) vec4f {
  let uv = v.uv * v.k.x; let r = length(uv); let px = v.k.w; let solid = 1. - smoothstep(1. - 1.5 / px, 1., r);
  let mu = sqrt(max(1. - r * r, 0.)); let n = turnBack(lens.cam, vec3f(uv, -mu)); let me = &body_of[v.who]; let a = (*me).angle; let axis = (*me).spin / (length((*me).spin) + 1e-20); let east = normalize(cross(axis, vec3f(.31, .2, .93))); let m = vec3f(dot(n, east), dot(n, axis), dot(n, cross(axis, east))); let seed = v.k.z * 90.;
  let p = vec3f(cos(a) * m.x + sin(a) * m.z, m.y, cos(a) * m.z - sin(a) * m.x) + seed; let boil = vec3f(0, lens.time * .02, 0);
  if ((*me).temp == 0. && made[v.who].w > 0.) { return vec4f(world(v.who, n, p, p.y - seed, px) + v.color * (.25 + .75 * mu), 1.) * solid; }
  let flow = vec3f(rough(p * 3. + boil), rough(p * 3. + 31.), rough(p * 3. + 57.)) - .5; let detail = smoothstep(6., 40., px);
  let gas = cloudy(p * 8. + flow * 4. + boil * 3.) - .5; let fine = smoothstep(50., 180., px);
  var cells = .5; if (fine > 0.) { cells = mix(noise(p * 15. + flow * 5. + boil * 6.), grains(p * 36. + flow * 7. + boil * 16.), .55); }                                                             // bright bubbles with dark lanes between them
  let thread = pow(1. - abs(2. * cloudy(p * 3.5 + flow * 4. - boil) - 1.), 10.);
  let belt = 1. - smoothstep(.35, .6, abs(p.y - seed)); let spot = smoothstep(.77, .84, noise(p * 6. + flow * 1.5)) * belt * detail;                 // spots keep to a belt around the middle, as on the sun
  let hot = max(.8 + (gas * 1.25 + (cells - .5) * .7 * fine + thread * .3) * detail, .1) * (1. - .8 * spot);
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
  let c = mix(textureSampleLevel(scene, lin, f.uv, 0).rgb, textureSampleLevel(glow, lin, f.uv, 0).rgb, .14); let q = f.uv - .5;
  let grain = fract(sin(dot(f.pos.xy, vec2f(12.9898, 78.233))) * 43758.5453) - .5;                                           // hides banding in the dark
  return vec4f(pow(film(c * 1.15 * (1. - .7 * dot(q, q))), vec3f(1. / 2.2)) + grain / 255., 1);
}`

export function createRenderer(gpu: GPUDevice, canvas: HTMLCanvasElement, particles: GPUBuffer, count: number, timer: Timer, loose: boolean, made: GPUBuffer, bodies: GPUBuffer) {
  const ctx = canvas.getContext('webgpu')!, format = navigator.gpu.getPreferredCanvasFormat()
  ctx.configure({ device: gpu, format })
  const camera = gpu.createBuffer({ size: 64, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST }), lin = gpu.createSampler({ magFilter: 'linear', minFilter: 'linear' })
  const m = { sort: shader(gpu, 'sort', sorting(count)), put: shader(gpu, 'put', splatting(count)), added: shader(gpu, 'added', adding(count)), dots: shader(gpu, 'dots', dots(count)), balls: shader(gpu, 'balls', balls(count)), smooth: shader(gpu, 'smooth', smoothing(count)), shade: shader(gpu, 'shade', shading(count)), bloom: shader(gpu, 'bloom', bloom), print: shader(gpu, 'print', printing(count)) }
  const table = paths(), light = gpu.createBuffer({ size: table.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST }); gpu.queue.writeBuffer(light, 0, table)
  const add: GPUBlendState = { color: { srcFactor: 'one', dstFactor: 'one' }, alpha: { srcFactor: 'one', dstFactor: 'one' } }

  const screen = (module: GPUShaderModule, target: GPUTextureFormat) => gpu.createRenderPipeline({ layout: 'auto', vertex: { module, entryPoint: 'full' }, fragment: { module, targets: [{ format: target }] } })
  const compute = (module: GPUShaderModule, entryPoint: string, constants?: Record<string, number>) => gpu.createComputePipeline({ layout: 'auto', compute: { module, entryPoint, constants } })
  const surfacePipe = gpu.createRenderPipeline({ layout: 'auto', vertex: { module: m.balls, entryPoint: 'ball' }, fragment: { module: m.balls, entryPoint: 'nearest', targets: [{ format: 'r32float' }] }, primitive: { topology: 'triangle-strip' }, depthStencil: { format: 'depth32float', depthCompare: 'less', depthWriteEnabled: true } })
  const splatPipe = gpu.createRenderPipeline({ layout: 'auto', vertex: { module: m.balls, entryPoint: 'ball' }, fragment: { module: m.balls, entryPoint: 'splat', targets: [{ format: HDR, blend: add }, { format: HDR, blend: add }] }, primitive: { topology: 'triangle-strip' } })
  // stars: every one is worked out once (sort). First the balls: their outlines, for the depth (nearer = bigger number), then their surface where nothing is in front. Then the small ones as points (put, added), and the light around the big ones on top
  const depthStencil = (depthCompare: GPUCompareFunction, depthWriteEnabled = false): GPUDepthStencilState => ({ format: 'depth32float', depthCompare, depthWriteEnabled })
  const starPipe = (entryPoint: string, blend: GPUBlendState | undefined, depth: GPUDepthStencilState) => gpu.createRenderPipeline({ layout: starLayout, vertex: { module: m.dots, entryPoint: 'corner' }, fragment: { module: m.dots, entryPoint, targets: [{ format: HDR, blend, writeMask: entryPoint === 'shape' ? 0 : GPUColorWrite.ALL }] }, primitive: { topology: 'triangle-strip' }, depthStencil: depth })
  const V = GPUShaderStage.VERTEX, F = GPUShaderStage.FRAGMENT, starGroup = gpu.createBindGroupLayout({ entries: [{ binding: 0, visibility: V | F, buffer: { type: 'uniform' } }, { binding: 1, visibility: V, buffer: { type: 'read-only-storage' } }, { binding: 2, visibility: F, buffer: { type: 'read-only-storage' } }, { binding: 3, visibility: F, buffer: { type: 'read-only-storage' } }] }), starLayout = gpu.createPipelineLayout({ bindGroupLayouts: [starGroup] })
  const over: GPUBlendComponent = { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' }, ballPipes = [starPipe('shape', undefined, depthStencil('greater', true)), starPipe('body', { color: over, alpha: over }, depthStencil('equal'))], lightPipe = starPipe('light', add, depthStencil('greater-equal'))
  const sortPipe = compute(m.sort, 'sort'), putPipe = compute(m.put, 'put'), addedPipe = gpu.createRenderPipeline({ layout: 'auto', vertex: { module: m.added, entryPoint: 'full' }, fragment: { module: m.added, entryPoint: 'added', targets: [{ format: HDR, blend: add }] }, depthStencil: depthStencil('always') })
  const list = (size: number) => gpu.createBuffer({ size: loose ? size : 64, usage: GPUBufferUsage.STORAGE }), round = list(count * 48), lights = list(count * 48), points = list(count * 64), many = gpu.createBuffer({ size: 48, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.INDIRECT | GPUBufferUsage.COPY_DST })
  // twice across and down: first wide, then narrow to clean up the streaks of the first round
  const smoothPipes = [[1, 0, .045], [0, 1, .045], [1, 0, .02], [0, 1, .02]].map(([DX, DY, WIDTH]) => compute(m.smooth, 'melt', { DX, DY, WIDTH }))
  const shadePipe = screen(m.shade, HDR), downPipe = compute(m.bloom, 'down'), upPipe = compute(m.bloom, 'up'), printPipe = screen(m.print, format)

  const bind = (pipe: GPUPipelineBase, entries: Record<number, GPUBuffer | GPUTextureView | GPUSampler>) =>
    gpu.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: Object.entries(entries).map(([k, r]) => ({ binding: +k, resource: r instanceof GPUBuffer ? { buffer: r } : r })) })

  /** Everything that depends on the size of the window. */
  function build(w: number, h: number) {
    const all: { destroy(): void }[] = [], A = GPUTextureUsage.RENDER_ATTACHMENT, T = GPUTextureUsage.TEXTURE_BINDING, S = GPUTextureUsage.STORAGE_BINDING
    const tex = (format: GPUTextureFormat, usage: number, k = 0) => { const t = gpu.createTexture({ size: [Math.max(1, w >> k), Math.max(1, h >> k)], format, usage }); all.push(t); return t.createView() }
    const depth = tex('depth32float', A | T), near = tex('r32float', A | T | S), spare = tex('r32float', T | S), colors = tex(HDR, A | T), body = tex(HDR, A | T), scene = tex(HDR, A | T)
    const downs = Array.from({ length: BLOOM_LEVELS }, (_, i) => tex(HDR, T | S, i + 1)), ups = downs.slice(1).map((_, i) => tex(HDR, T | S, i + 1))
    const sum = gpu.createBuffer({ size: loose ? w * h * 12 : 64, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST }), stars = (list: GPUBuffer) => gpu.createBindGroup({ layout: starGroup, entries: [camera, list, made, bodies].map((buffer, binding) => ({ binding, resource: { buffer } })) }); all.push(sum)
    const size = (k: number) => [Math.ceil(Math.max(1, w >> k) / 8), Math.ceil(Math.max(1, h >> k) / 8)] as const
    return {
      w, h, depth, near, colors, body, scene, free: () => all.forEach(t => t.destroy()),
      round: stars(round), lights: stars(lights), sum, sort: bind(sortPipe, { 0: camera, 1: particles, 2: made, 3: bodies, 4: light, 5: round, 6: lights, 7: points, 8: many }), put: bind(putPipe, { 0: camera, 1: points, 2: many, 3: sum, 4: depth }), added: bind(addedPipe, { 0: camera, 1: sum }),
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
  let now: ReturnType<typeof build> | undefined

  return function draw(enc: GPUCommandEncoder, { yaw, pitch, dist, from, to, move, pull, pan, hole, exact, sky }: Lens, deep: Deep, sharp = 1) {
    const k = sharp * Math.min(devicePixelRatio, 2, Math.sqrt(MAX_PIXELS / (innerWidth * innerHeight))), w = Math.max(1, Math.round(innerWidth * k)), h = Math.max(1, Math.round(innerHeight * k))
    if (!now || now.w !== w || now.h !== h) { now?.free(); canvas.width = w; canvas.height = h; now = build(w, h) }
    gpu.queue.writeBuffer(camera, 0, new Float32Array([yaw, pitch, w, h, dist, performance.now() / 1000, from, to, move, pull, hole + 1, +exact, ...pan, 0])); const g = now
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
      gpu.queue.writeBuffer(many, 0, new Uint32Array([4, 0, 0, 0, 4, 0, 0, 0, 0, 1, 1, 0]))
      if (shown) { enc.clearBuffer(g.sum); step('sort', c => { c.setPipeline(sortPipe); c.setBindGroup(0, g.sort); c.dispatchWorkgroups(groups) }) }
      const b = enc.beginRenderPass({ timestampWrites: timer.pass('balls'), colorAttachments: [{ view: g.scene, loadOp: 'clear', storeOp: 'store', clearValue: [...sky, 1] }], depthStencilAttachment: { view: g.depth, depthClearValue: 0, depthLoadOp: 'clear', depthStoreOp: 'store' } })
      if (shown) { b.setBindGroup(0, g.round); for (const pipe of ballPipes) { b.setPipeline(pipe); b.drawIndirect(many, 0) } } b.end()
      if (shown) step('points', c => { c.setPipeline(putPipe); c.setBindGroup(0, g.put); c.dispatchWorkgroupsIndirect(many, 32) })
      const r = enc.beginRenderPass({ timestampWrites: timer.pass('lights'), colorAttachments: [{ view: g.scene, loadOp: 'load', storeOp: 'store' }], depthStencilAttachment: { view: g.depth, depthLoadOp: 'load', depthStoreOp: 'discard' } })
      if (shown) { r.setPipeline(addedPipe); r.setBindGroup(0, g.added); r.draw(3); r.setPipeline(lightPipe); r.setBindGroup(0, g.lights); r.drawIndirect(many, 16) } deep.draw(r, w, h); r.end()
    } else {
      render('surface', [g.near], surfacePipe, g.surface, count, g.depth)
      render('splat', [g.colors, g.body], splatPipe, g.splat, count)
      run('smooth', g.smooth)
      render('shade', [g.scene], shadePipe, g.shade)
    }
    run('bloom', g.bloom)
    render('print', [ctx.getCurrentTexture().createView()], printPipe, g.print)
  }
}
