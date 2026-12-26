// What dying stars leave behind, as far as it shines: the flash of a supernova, and the pulsar it leaves. The stars themselves live and die in `burn` (main.ts); this only watches them and draws the light, it moves nothing.
import { BALL, FOCAL, HDR, STAR, STARS, TURN } from './render'
import { shader } from './gpu'

const PLACES = 14, NEAR = 2, ALL = PLACES + NEAR // for how many of them there is room: in the whole galaxy, and more close to what the camera looks at. With all of them the galaxy would drown in light
const LIFE = 1.1 // how long a pulsar is seen, in the time of the galaxy (at the usual speed .0072 in a second: two and a half minutes)
const DAY = .03 / 77 // of the light of a supernova: half of the cobalt is gone after 77 days, here after 4 seconds
const TURNS = 125, SLOWING = 3.6, MOST = .00025 // of a pulsar: how often it turns in that time when it is new, how fast that gets less, and how much time can pass for it in one picture, or you would only see it flicker
const PARTS = 8 // an eighth of the stars is looked through for new ones in each picture

/** The shaders. A function, because render.ts and this file need each other: what is taken from there is not ready before it is called. */
function shaders() {
const GLOW = .55 * (16 * BALL + .016) // how far the glow of the flash reaches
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
fn reach() -> f32 { return clamp(lens.dist, .02, .25); }   // so close to what the camera looks at a star has to be for the extra places
`
const watching = common + /* wgsl */ `
struct Item { who: atomic<u32>, born: f32, seen: f32, spun: f32 }   // who: number of the star + 1, 0 = free; seen: since when it is drawn; spun: when it was born by the clock for pulsars
@group(0) @binding(4) var<storage, read_write> items: array<Item>;
/** Gives back the places of those that are over, or if something else happened to the star. */
@compute @workgroup_size(${ALL}) fn tend(@builtin(global_invocation_id) id: vec3u) {
  let who = atomicLoad(&items[id.x].who); if (who == 0u) { return; } let b = &body_of[who - 1u]; let far = id.x >= ${PLACES}u && (lens.dist > 1. || distance(q[who - 1u].pos, lookAt()) > 2. * reach());
  if ((*b).stage != 8. || (*b).mass < 1. || far || now.time - items[id.x].born > ${LIFE}) { atomicStore(&items[id.x].who, 0u); }
}
fn claim(at: u32, i: u32, age: f32) { if (atomicLoad(&items[at].who) == 0u && atomicCompareExchangeWeak(&items[at].who, 0u, i + 1u).exchanged) { items[at].born = now.time - age; items[at].seen = select(now.seconds, now.seconds - 9., age < .01); items[at].spun = now.turned - age; } }
@compute @workgroup_size(64) fn find(@builtin(global_invocation_id) id: vec3u) {
  let i = now.first + id.x; if (i >= ${STARS}u) { return; } let b = &body_of[i]; if ((*b).stage != 8. || (*b).mass < 1. || (*b).host == -1.) { return; }
  let age = (*b).done * 20.; if (age > ${.8 * LIFE}) { return; } let lot = u32(own(i + 5501u) * 16777215.);   // done: see burn, this stage takes 20
  let place = lot % ${PLACES}u; if (atomicLoad(&items[place].who) == i + 1u) { return; }
  if (age < .04 && own(i + 8807u) < ${Math.min(1, .0043e6 / STARS).toFixed(7)}) { claim(place, i, age); return; }   // so few of them that new ones come one by one
  if (lens.dist < 1. && distance(q[i].pos, lookAt()) < reach()) { claim(${PLACES}u + lot % ${NEAR}u, i, age); }
}`
const drawing = common + /* wgsl */ `
struct Item { who: u32, born: f32, seen: f32, spun: f32 }
@group(0) @binding(4) var<storage, read> items: array<Item>;
struct V { @builtin(position) clip: vec4f, @location(0) @interpolate(flat) middle: vec3f, @location(1) @interpolate(flat) beam: vec4f, @location(2) @interpolate(flat) k: vec2f }   // middle: from the camera; beam: magnetic pole, from the camera, w: how strong; k: how bright, light of the supernova
const LONG = ${9 * BALL};   // a beam
/** Light of a supernova after so many days, 1 = at the peak: nickel turns into cobalt (half of it in 6.1 days) and that into iron (77 days), and what this sets free keeps the gas hot (Nadyozhin 1994). It takes about two weeks to get out. */
fn explosion(days: f32) -> f32 { return (6.45 * exp(-days / 8.8) + 1.45 * exp(-days / 111.3)) / 1.9 * (1. - exp(-days * days / 150.)); }
@vertex fn corner(@builtin(vertex_index) v: u32, @builtin(instance_index) n: u32) -> V {
  let none = V(vec4f(2., 2., 2., 1.), vec3f(0.), vec4f(0.), vec2f(0.)); let it = items[n]; if (it.who == 0u) { return none; } let i = it.who - 1u; let age = max(now.time - it.born, 0.); let t = age / ${LIFE};
  let c = turn(lens.cam, q[i].pos + q[i].acc - lookAt()) + vec3f(0., 0., lens.dist); var bright = smoothstep(0., 1.5, now.seconds - it.seen) * smoothstep(1., .7, t);
  if (lens.hole > 0.) { bright *= smoothstep(.35, .6, distance(q[i].pos, q[u32(lens.hole) - 1u].pos)); }   // there the way of light is bent
  // the magnetic poles are not where the axis is, and a turning magnet loses energy: the turns get slower as 1 / sqrt(1 + age). Really it starts with about 50 turns in a second: here with one
  let boom = explosion(age / ${DAY}); let spin = normalize(body_of[i].spin + vec3f(1e-9, 2e-9, 1e-9)); let side = normalize(cross(spin, vec3f(.31, .2, .93))); let turns = ${TURNS / SLOWING} * (sqrt(1. + ${2 * SLOWING} * max(now.turned - it.spun, 0.)) - 1.); let at = fract(turns) * 6.2831853; let tilt = .35 + .8 * own(i + 99u);
  let beam = vec4f(turn(lens.cam, spin * cos(tilt) + (side * cos(at) + cross(spin, side) * sin(at)) * sin(tilt)), smoothstep(.02, .06, t));
  let r = max(LONG, ${GLOW} * smoothstep(.01, .2, boom)); if (bright <= 0. || c.z < -r) { return none; }
  let px = ${FOCAL} * .5 * lens.cam.size.y; let uv = vec2f(vec2u(v & 1u, v >> 1u)) * 2. - 1.; var clip = vec4f(uv, .002 / max(c.z, .002), 1.);
  if (c.z > 1.3 * r) { clip = vec4f((c.xy / c.z * px + uv * (r * px / sqrt(c.z * c.z - r * r) * 1.15 + 1.)) * 2. / lens.cam.size, clip.z, 1.); }   // else it is all around the camera
  return V(clip, c, beam, vec2f(bright, boom));
}
@fragment fn glow(v: V) -> @location(0) vec4f {
  let d = normalize(vec3f((v.clip.xy / lens.cam.size * 2. - 1.) * vec2f(lens.cam.size.x / lens.cam.size.y, -1.) / ${FOCAL}, 1.)); let c = v.middle; let along = dot(c, d); let miss2 = max(dot(c, c) - along * along, 0.); var color = vec3f(0.);
  let miss = sqrt(miss2); let boom = v.k.y; if (boom > .001) { let halo = max(1. - miss / ${GLOW}, 0.); color += mix(vec3f(1., .55, .28), vec3f(.75, .86, 1.), smoothstep(.15, .8, boom)) * boom * (halo * halo * halo * .5 + exp(-miss2 / ${(1.6 * BALL) ** 2}) * 2.) * v.k.x; }
  let m = v.beam.xyz; let b = dot(d, m); let e = dot(m, c); let flat = max(1. - b * b, 1e-3); let s = clamp((b * along - e) / flat, -LONG, LONG); let t = along + b * s; let far = abs(s) / LONG;   // where the line of sight comes closest to the beam
  if (t > 0. && v.beam.w > 0.) { let off = d * t - c - m * s; let wide = LONG * (.012 + .075 * far); color += vec3f(.50, .72, 1.) * exp(-dot(off, off) / (wide * wide)) * exp(-far * 3.2) * smoothstep(1., .75, far) * min(1. / sqrt(flat), 4.) * .55 * v.beam.w * v.k.x; }
  let to_us = abs(e) / max(length(c), 1e-6); let hit = pow(to_us, 260.); if (hit > .003) { let halo = max(1. - miss / LONG, 0.); color += vec3f(.75, .88, 1.) * hit * pow(halo, 6.) * 2.5 * v.beam.w * v.k.x; }   // it sweeps right over us: a flash
  return vec4f(color, 0.);
}`
return { watching, drawing }
}

/** camera: the buffer with struct Lens. watch goes into a compute pass before the picture is drawn, draw into the pass with the light of the stars. */
export function createRemnants(gpu: GPUDevice, particles: GPUBuffer, bodies: GPUBuffer, camera: GPUBuffer) {
  const items = gpu.createBuffer({ size: ALL * 16, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC }), clock = gpu.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
  const { watching, drawing } = shaders(), seer = shader(gpu, 'watching', watching), painter = shader(gpu, 'remnants', drawing), C = GPUShaderStage.COMPUTE, V = GPUShaderStage.VERTEX, F = GPUShaderStage.FRAGMENT
  const layout = (where: number, last: GPUBufferBindingType) => gpu.createBindGroupLayout({ entries: [...(['uniform', 'uniform', 'read-only-storage', 'read-only-storage', last] as const).map((type, binding) => ({ binding, visibility: binding ? where : where | (where === V ? F : 0), buffer: { type } }))] })
  const layouts = [layout(C, 'storage'), layout(V, 'read-only-storage')], groups = layouts.map(layout => gpu.createBindGroup({ layout, entries: [camera, clock, particles, bodies, items].map((buffer, binding) => ({ binding, resource: { buffer } })) })), wide = layouts.map(l => gpu.createPipelineLayout({ bindGroupLayouts: [l] }))
  const one: GPUBlendComponent = { srcFactor: 'one', dstFactor: 'one' }; let tend: GPUComputePipeline | undefined, find: GPUComputePipeline | undefined, paint: GPURenderPipeline | undefined, time = 0, turned = 0, part = 0
  // made ready off to the side: until then there is nothing to see anyway
  gpu.createComputePipelineAsync({ layout: wide[0], compute: { module: seer, entryPoint: 'tend' } }).then(p => tend = p, console.error); gpu.createComputePipelineAsync({ layout: wide[0], compute: { module: seer, entryPoint: 'find' } }).then(p => find = p, console.error)
  gpu.createRenderPipelineAsync({ layout: wide[1], vertex: { module: painter, entryPoint: 'corner' }, fragment: { module: painter, entryPoint: 'glow', targets: [{ format: HDR, blend: { color: one, alpha: one } }] }, primitive: { topology: 'triangle-strip' }, depthStencil: { format: 'depth32float', depthCompare: 'greater-equal', depthWriteEnabled: false } }).then(p => paint = p, console.error)
  return {
    items, now: () => time,
    /** dt: how much time passes in the galaxy during this picture. In the big bang it is so much that they would only flicker. */
    watch(c: GPUComputePassEncoder, dt: number) {
      const size = Math.ceil(STARS / PARTS / 64) * 64, data = new ArrayBuffer(16); part = (part + 1) % PARTS; time += dt; turned += Math.min(dt, MOST); new Float32Array(data).set([time, performance.now() / 1000, 0, turned]); new Uint32Array(data)[2] = part * size; gpu.queue.writeBuffer(clock, 0, data)
      if (!tend || !find) return; c.setBindGroup(0, groups[0]); c.setPipeline(tend); c.dispatchWorkgroups(1); if (dt > 0 && dt < .02) { c.setPipeline(find); c.dispatchWorkgroups(size / 64) }
    },
    draw(r: GPURenderPassEncoder) { if (!paint) return; r.setPipeline(paint); r.setBindGroup(0, groups[1]); r.draw(4, ALL) },
  }
}
