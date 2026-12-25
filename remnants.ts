// What dying stars leave behind, as far as it shines: the shell of gas around a new white dwarf, the cloud of a supernova, and the pulsar in it. The stars themselves live and die in `burn` (main.ts); this only watches them and draws the gas, it moves nothing.
import { BALL, FOCAL, HDR, STAR, STARS, TURN } from './render'
import { shader } from './gpu'

const SHELLS = 48, CLOUDS = 14, NEAR_SHELLS = 4, NEAR_CLOUDS = 2, ALL = SHELLS + CLOUDS + NEAR_SHELLS + NEAR_CLOUDS // for how many of them there is room: in the whole galaxy, and more close to what the camera looks at. Every dot stands for very many stars, with all of them the galaxy would drown in fog
const LIFE = { shell: .45, cloud: 1.1 } // how long they are seen, in the time of the galaxy (at the usual speed .0072 in a second: one and two and a half minutes). Far too long, and they are drawn far too big (WIDE), or nobody would ever see one
const DAY = .03 / 77 // of the light of a supernova: half of the cobalt is gone after 77 days, here after 4 seconds
const TURNS = 125, SLOWING = 3.6, MOST = .00025 // of a pulsar: how often it turns in that time when it is new, how fast that gets less, and how much time can pass for it in one picture, or you would only see it flicker
const GRAIN = 32 // of the block of random numbers: so many to each side, then it starts over
const PARTS = 8 // an eighth of the stars is looked through for new ones in each picture

/** The shaders. A function, because render.ts and this file need each other: what is taken from there is not ready before it is called. */
function shaders() {
const WIDE = { shell: 7 * BALL + .003, cloud: 16 * BALL + .016 } // how far they reach in the end
const common = /* wgsl */ `
struct P { pos: vec3f, rho: f32, vel: vec3f, heat: f32, acc: vec3f, du: f32 }
${TURN}${STAR}
struct View { cam: Cam, dist: f32, time: f32, start: f32, goal: f32, part: f32, pull: f32, hole: f32, exact: f32, pan: vec3f }   // the beginning of struct Lens in render.ts
struct Now { time: f32, seconds: f32, first: u32, turned: f32 }   // time: of the galaxy; turned: the same for pulsars, see MOST; seconds: of the clock on the wall; first: star to look from
@group(0) @binding(0) var<uniform> lens: View;
@group(0) @binding(1) var<uniform> now: Now;
@group(0) @binding(2) var<storage, read> q: array<P>;
@group(0) @binding(3) var<storage, read> body_of: array<Body>;
fn lookAt() -> vec3f { return mix(q[u32(lens.start)].pos, q[u32(lens.goal)].pos, lens.part) * lens.pull + lens.pan; }
fn cloudy(at: u32) -> bool { return (at >= ${SHELLS}u && at < ${SHELLS + CLOUDS}u) || at >= ${SHELLS + CLOUDS + NEAR_SHELLS}u; }   // which places are for supernovas
fn life(cloud: bool) -> f32 { return select(${LIFE.shell}, ${LIFE.cloud}, cloud); }
fn reach() -> f32 { return clamp(lens.dist, .02, .25); }   // so close to what the camera looks at a star has to be for the extra places
`
const watching = common + /* wgsl */ `
struct Item { who: atomic<u32>, born: f32, seen: f32, spun: f32 }   // who: number of the star + 1, 0 = free; seen: since when it is drawn; spun: when it was born by the clock for pulsars
@group(0) @binding(4) var<storage, read_write> items: array<Item>;
/** Gives back the places of those that are over: the gas has thinned out, or something else happened to the star. */
@compute @workgroup_size(${ALL}) fn tend(@builtin(global_invocation_id) id: vec3u) {
  let who = atomicLoad(&items[id.x].who); if (who == 0u) { return; } let b = &body_of[who - 1u]; let cloud = cloudy(id.x); let far = id.x >= ${SHELLS + CLOUDS}u && (lens.dist > 1. || distance(q[who - 1u].pos, lookAt()) > 2. * reach());
  if ((*b).stage != select(7., 8., cloud) || (*b).mass < 1. || far || now.time - items[id.x].born > life(cloud)) { atomicStore(&items[id.x].who, 0u); }
}
fn claim(at: u32, i: u32, age: f32) { if (atomicLoad(&items[at].who) == 0u && atomicCompareExchangeWeak(&items[at].who, 0u, i + 1u).exchanged) { items[at].born = now.time - age; items[at].seen = select(now.seconds, now.seconds - 9., age < .01); items[at].spun = now.turned - age; } }
@compute @workgroup_size(64) fn find(@builtin(global_invocation_id) id: vec3u) {
  let i = now.first + id.x; if (i >= ${STARS}u) { return; } let b = &body_of[i]; let stage = (*b).stage; if ((stage != 7. && stage != 8.) || (*b).mass < 1. || (*b).host == -1.) { return; }
  let cloud = stage == 8.; let age = (*b).done * 20.; if (age > .8 * life(cloud)) { return; } let lot = u32(own(i + 5501u) * 16777215.);   // done: see burn, both stages take 20
  let place = select(lot % ${SHELLS}u, ${SHELLS}u + lot % ${CLOUDS}u, cloud); if (atomicLoad(&items[place].who) == i + 1u) { return; }
  if (age < .04 && own(i + 8807u) < select(${Math.min(1, .0085e6 / STARS).toFixed(7)}, ${Math.min(1, .0043e6 / STARS).toFixed(7)}, cloud)) { claim(place, i, age); return; }   // so few of them that new ones come one by one
  if (lens.dist < 1. && distance(q[i].pos, lookAt()) < reach()) { claim(${SHELLS + CLOUDS}u + select(lot % ${NEAR_SHELLS}u, ${NEAR_SHELLS}u + lot % ${NEAR_CLOUDS}u, cloud), i, age); }
}`
const drawing = common + /* wgsl */ `
struct Item { who: u32, born: f32, seen: f32, spun: f32 }
@group(0) @binding(4) var<storage, read> items: array<Item>;
struct V { @builtin(position) clip: vec4f, @location(0) @interpolate(flat) middle: vec4f, @location(1) @interpolate(flat) axis: vec4f, @location(2) @interpolate(flat) beam: vec4f, @location(3) @interpolate(flat) k: vec4f }   // middle: from the camera, w: radius of the gas; axis: how the star turns, w: a number of its own; beam: magnetic pole, from the camera, w: how strong; k: age from 0 to 1, how bright, 1 = supernova, light of the explosion
const LONG = ${9 * BALL};   // a beam
/** Light of a supernova after so many days, 1 = at the peak: nickel turns into cobalt (half of it in 6.1 days) and that into iron (77 days), and what this sets free keeps the gas hot (Nadyozhin 1994). It takes about two weeks to get out. */
fn explosion(days: f32) -> f32 { return (6.45 * exp(-days / 8.8) + 1.45 * exp(-days / 111.3)) / 1.9 * (1. - exp(-days * days / 150.)); }
@vertex fn corner(@builtin(vertex_index) v: u32, @builtin(instance_index) n: u32) -> V {
  let none = V(vec4f(2., 2., 2., 1.), vec4f(0.), vec4f(0.), vec4f(0.), vec4f(0.)); let it = items[n]; if (it.who == 0u) { return none; } let i = it.who - 1u; let cloud = cloudy(n); let age = max(now.time - it.born, 0.); let t = age / life(cloud);
  let c = turn(lens.cam, q[i].pos + q[i].acc - lookAt()) + vec3f(0., 0., lens.dist); let h = own(i + 77u); var bright = smoothstep(0., 1.5, now.seconds - it.seen) * smoothstep(1., .7, t);
  if (lens.hole > 0.) { bright *= smoothstep(.35, .6, distance(q[i].pos, q[u32(lens.hole) - 1u].pos)); }   // there the way of light is bent, and gas is torn apart
  // a supernova: at first nothing holds the gas up, then it sweeps up what is in its way and slows down (Sedov 1946: radius ~ time^(2/5)). The wind of a dying sun just drifts off
  let gas = select(${WIDE.shell} * (.8 + .4 * h) * (.12 + .88 * t), ${WIDE.cloud} * (.8 + .4 * h) * min(t * 10.5, pow(t, .4)), cloud); let boom = select(0., explosion(age / ${DAY}), cloud);
  let spin = normalize(body_of[i].spin + vec3f(1e-9, 2e-9, 1e-9)); var beam = vec4f(0.);
  if (cloud) {   // the magnetic poles are not where the axis is, and a turning magnet loses energy: the turns get slower as 1 / sqrt(1 + age). Really it starts with about 50 turns in a second: here with one
    let side = normalize(cross(spin, vec3f(.31, .2, .93))); let turns = ${TURNS / SLOWING} * (sqrt(1. + ${2 * SLOWING} * max(now.turned - it.spun, 0.)) - 1.); let at = fract(turns) * 6.2831853; let tilt = .35 + .8 * own(i + 99u);
    beam = vec4f(turn(lens.cam, spin * cos(tilt) + (side * cos(at) + cross(spin, side) * sin(at)) * sin(tilt)), smoothstep(.02, .06, t));
  }
  let r = max(gas, select(0., max(LONG, ${WIDE.cloud * .55} * smoothstep(.01, .2, boom)), cloud)); if (bright <= 0. || c.z < -r) { return none; }
  let px = ${FOCAL} * .5 * lens.cam.size.y; let uv = vec2f(vec2u(v & 1u, v >> 1u)) * 2. - 1.; var clip = vec4f(uv, .002 / max(c.z, .002), 1.);
  if (c.z > 1.3 * r) { clip = vec4f((c.xy / c.z * px + uv * (r * px / sqrt(c.z * c.z - r * r) * 1.15 + 1.)) * 2. / lens.cam.size, clip.z, 1.); }   // else it is all around the camera
  return V(clip, vec4f(c, gas), vec4f(spin, h), beam, vec4f(t, bright, f32(cloud), boom));
}
@group(0) @binding(5) var random: texture_3d<f32>;
@group(0) @binding(6) var smooth_: sampler;
/** Four kinds of noise at once, read from a small block of random numbers: far cheaper than working them out for every step through the gas. */
fn noise4(p: vec3f) -> vec4f { let i = floor(p); let f = p - i; return textureSampleLevel(random, smooth_, (i + f * f * (3. - 2. * f) + .5) / ${GRAIN}., 0.); }
fn hump(x: f32, wide: f32) -> f32 { return exp(-x * x / (wide * wide)); }
// The colours are those of single atoms: helium 469 nm, oxygen 501 nm, hydrogen and nitrogen 656 nm, sulphur 672 nm
const HELIUM = vec3f(.22, .38, 1.); const OXYGEN = vec3f(.08, .95, .62); const HYDROGEN = vec3f(1., .20, .16); const SULPHUR = vec3f(.95, .10, .03);
/** The shell of a dying sun, p: 1 = as far as the gas has come. Its hot core lights it up in layers: helium takes the most energy, so it shines only close by, then oxygen, and hydrogen as far out as the light gets. */
fn shell(p: vec3f, axis: vec3f, h: f32, t: f32, fine: bool) -> vec3f {
  let u = dot(p, axis); let out = length(p) + 1e-5; let big = noise4(p * 3.2 + h * 40.); var lumps = big.x; if (fine) { lumps = lumps * .55 + noise4(p * 8.5 + h * 70.).y * .28 + noise4(p * 19. + h * 20.).z * .17; }
  let waist = 1. + (h * 1.1 - .25) * (.5 - u * u / (out * out)); let r = out * waist + (lumps - .5) * .16;   // more gas leaves around the middle, so many of them look like an hourglass or an egg
  let knots = .25 + 1.6 * smoothstep(.32, .7, lumps); let old = .10 * hump(r - .93, .035) + .07 * hump(r - .82, .03);   // breathed out before, in pulses
  return HELIUM * .55 * hump(r - .24, .13) + OXYGEN * hump(r - .42, .12) * knots + HYDROGEN * 1.15 * hump(r - .60, .085) * knots + HYDROGEN * old;
}
/** The cloud of a supernova: threads of what was fused in the star, and inside of them the blue light of the fast electrons that the pulsar drives out. */
fn threads(p: vec3f, h: f32, t: f32, fine: bool) -> vec3f {
  let slow = noise4(p * 2. + h * 50.); let a = noise4(p * 4.2 + h * 60.).x; let r = length(p) * (1.22 - .42 * slow.y + .12 * (a - .5));   // it runs into thicker gas on one side than on the other
  var line = 1. - abs(2. * noise4(p * 5.5 + h * 30. + a * 1.6).z - 1.); if (fine) { line = line * .7 + .3 * (1. - abs(2. * noise4(p * 13. + h * 90.).w - 1.)); } line = pow(line, 9.);
  let rim = hump(r - .80, .13) + .3 * smoothstep(1., .5, r); let what = slow.x; let color = mix(mix(HYDROGEN, OXYGEN, smoothstep(.42, .60, what)), SULPHUR, smoothstep(.62, .8, a));
  return color * (line * 3.2 + .10) * rim + vec3f(.24, .42, 1.) * .9 * exp(-r * r * 6.) * smoothstep(1., .3, t);
}
@fragment fn gas(v: V) -> @location(0) vec4f {
  let d = normalize(vec3f((v.clip.xy / lens.cam.size * 2. - 1.) * vec2f(lens.cam.size.x / lens.cam.size.y, -1.) / ${FOCAL}, 1.)); let c = v.middle.xyz; let along = dot(c, d); let miss2 = max(dot(c, c) - along * along, 0.); let r = v.middle.w; let px = ${FOCAL} * .5 * lens.cam.size.y * r / max(c.z, r); var color = vec3f(0.);
  if (miss2 < r * r && r > 0.) {
    let half = sqrt(r * r - miss2); let near = max(along - half, 0.); let back = along + half;
    if (back > 0.) {
      let steps = clamp(px / 7., 6., 22.); let step = (back - near) / steps; let fine = px > 60.; var sum = vec3f(0.); let shift = fract(hash(vec3f(v.clip.xy, 3.)) * .5 + 52.9829189 * fract(dot(v.clip.xy, vec2f(.06711056, .00583715))));
      for (var s = 0.; s < steps; s += 1.) { let p = turnBack(lens.cam, d * (near + (s + shift) * step) - c) / r; let edge = smoothstep(1., .9, length(p)); if (v.k.z > 0.) { sum += threads(p, v.axis.w, v.k.x, fine) * edge; } else { sum += shell(p, v.axis.xyz, v.axis.w, v.k.x, fine) * edge; } }
      color = sum * step / r * v.k.y * select(.34 * smoothstep(.03, .16, v.k.x), .42 * smoothstep(.01, .05, v.k.x), v.k.z > 0.);   // the core of a dying sun has to lose its cover first before it is hot enough
    }
  }
  if (v.k.z > 0.) {
    let miss = sqrt(miss2); let boom = v.k.w; if (boom > .001) { let halo = max(1. - miss / ${WIDE.cloud * .55}, 0.); color += mix(vec3f(1., .55, .28), vec3f(.75, .86, 1.), smoothstep(.15, .8, boom)) * boom * (halo * halo * halo * .5 + exp(-miss2 / ${(1.6 * BALL) ** 2}) * 2.) * v.k.y; }
    let m = v.beam.xyz; let b = dot(d, m); let e = dot(m, c); let flat = max(1. - b * b, 1e-3); let s = clamp((b * along - e) / flat, -LONG, LONG); let t = along + b * s; let far = abs(s) / LONG;   // where the line of sight comes closest to the beam
    if (t > 0. && v.beam.w > 0.) { let off = d * t - c - m * s; let wide = LONG * (.012 + .075 * far); color += vec3f(.50, .72, 1.) * exp(-dot(off, off) / (wide * wide)) * exp(-far * 3.2) * smoothstep(1., .75, far) * min(1. / sqrt(flat), 4.) * .55 * v.beam.w * v.k.y; }
    let to_us = abs(e) / max(length(c), 1e-6); let hit = pow(to_us, 260.); if (hit > .003) { let halo = max(1. - miss / LONG, 0.); color += vec3f(.75, .88, 1.) * hit * pow(halo, 6.) * 2.5 * v.beam.w * v.k.y; }   // it sweeps right over us: a flash
  }
  return vec4f(color, 0.);
}`
return { watching, drawing, WIDE }
}

/** For clicks: which stars have gas around them (four numbers for each place: number of the star + 1 as a whole number, when it was born, and two more), and how far the gas of place k reaches now. */
export let clouds: { items: GPUBuffer; reach(k: number, born: number): number } | undefined
/** camera: the buffer with struct Lens. watch goes into a compute pass before the picture is drawn, draw into the pass with the light of the stars. */
export function createRemnants(gpu: GPUDevice, particles: GPUBuffer, bodies: GPUBuffer, camera: GPUBuffer) {
  const items = gpu.createBuffer({ size: ALL * 16, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC }), clock = gpu.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
  const { watching, drawing } = shaders(), seer = shader(gpu, 'watching', watching), painter = shader(gpu, 'remnants', drawing), C = GPUShaderStage.COMPUTE, V = GPUShaderStage.VERTEX, F = GPUShaderStage.FRAGMENT
  const block = gpu.createTexture({ size: [GRAIN, GRAIN, GRAIN], dimension: '3d', format: 'rgba8unorm', usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST }), dice = Uint8Array.from({ length: GRAIN ** 3 * 4 }, () => Math.random() * 256); gpu.queue.writeTexture({ texture: block }, dice, { bytesPerRow: GRAIN * 4, rowsPerImage: GRAIN }, [GRAIN, GRAIN, GRAIN])
  const again = 'repeat', random = [{ binding: 5, resource: block.createView() }, { binding: 6, resource: gpu.createSampler({ magFilter: 'linear', minFilter: 'linear', addressModeU: again, addressModeV: again, addressModeW: again }) }]
  const layout = (where: number, last: GPUBufferBindingType) => gpu.createBindGroupLayout({ entries: [...(['uniform', 'uniform', 'read-only-storage', 'read-only-storage', last] as const).map((type, binding) => ({ binding, visibility: binding ? where : where | (where === V ? F : 0), buffer: { type } })), ...(where === V ? [{ binding: 5, visibility: F, texture: { viewDimension: '3d' as const } }, { binding: 6, visibility: F, sampler: {} }] : [])] })
  const layouts = [layout(C, 'storage'), layout(V, 'read-only-storage')], groups = layouts.map((layout, k) => gpu.createBindGroup({ layout, entries: [...[camera, clock, particles, bodies, items].map((buffer, binding) => ({ binding, resource: { buffer } })), ...(k ? random : [])] })), wide = layouts.map(l => gpu.createPipelineLayout({ bindGroupLayouts: [l] }))
  const one: GPUBlendComponent = { srcFactor: 'one', dstFactor: 'one' }; let tend: GPUComputePipeline | undefined, find: GPUComputePipeline | undefined, paint: GPURenderPipeline | undefined, time = 0, turned = 0, part = 0
  // made ready off to the side: until then there is nothing to see anyway
  gpu.createComputePipelineAsync({ layout: wide[0], compute: { module: seer, entryPoint: 'tend' } }).then(p => tend = p, console.error); gpu.createComputePipelineAsync({ layout: wide[0], compute: { module: seer, entryPoint: 'find' } }).then(p => find = p, console.error)
  gpu.createRenderPipelineAsync({ layout: wide[1], vertex: { module: painter, entryPoint: 'corner' }, fragment: { module: painter, entryPoint: 'gas', targets: [{ format: HDR, blend: { color: one, alpha: one } }] }, primitive: { topology: 'triangle-strip' }, depthStencil: { format: 'depth32float', depthCompare: 'greater-equal', depthWriteEnabled: false } }).then(p => paint = p, console.error)
  clouds = { items, reach(k, born) { const cloud = k >= SHELLS && k < SHELLS + CLOUDS || k >= SHELLS + CLOUDS + NEAR_SHELLS, { WIDE } = shaders(), t = (time - born) / (cloud ? LIFE.cloud : LIFE.shell); return t < 0 || t > 1 ? 0 : cloud ? WIDE.cloud * Math.min(t * 10.5, t ** .4) : WIDE.shell * (.12 + .88 * t) } }
  return {
    items, now: () => time,
    /** dt: how much time passes in the galaxy during this picture. In the big bang it is so much that a cloud would only flicker. */
    watch(c: GPUComputePassEncoder, dt: number) {
      const size = Math.ceil(STARS / PARTS / 64) * 64, data = new ArrayBuffer(16); part = (part + 1) % PARTS; time += dt; turned += Math.min(dt, MOST); new Float32Array(data).set([time, performance.now() / 1000, 0, turned]); new Uint32Array(data)[2] = part * size; gpu.queue.writeBuffer(clock, 0, data)
      if (!tend || !find) return; c.setBindGroup(0, groups[0]); c.setPipeline(tend); c.dispatchWorkgroups(1); if (dt > 0 && dt < .02) { c.setPipeline(find); c.dispatchWorkgroups(size / 64) }
    },
    draw(r: GPURenderPassEncoder) { if (!paint) return; r.setPipeline(paint); r.setBindGroup(0, groups[1]); r.draw(4, ALL) },
  }
}
