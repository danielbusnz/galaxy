// Inside a star or a world: the way down through its surface, then its atoms as clouds of electrons, then a nucleus, with protons, neutrons and no further. What is there comes from matter.ts, how the clouds look from atom.ts, how the atoms move from atoms.ts.
// Scrolling on at the surface leads in, scrolling back or Escape leads out again. Nothing of this runs, or is even built, while the camera is outside.
//
// A cloud is drawn as what it is: every electron that is behind a point adds light there. So nothing hides anything, and where two atoms share electrons it is brighter.
// Where thousands of atoms touch that would only be white. There an atom is a ball as big as the part of its cloud that is denser than DENSE (matter.ts), seen on a cut through the crystal, until the camera is close.
// The way from the surface to the first atoms is shortened: the noise that rushes by is decoration, the length in the line at the top is right.
import { shader } from './gpu'
import { FOCAL, STAR, TURN, type Lens } from './render'
import { matterOf, matterText, cloudOf, depthAt, KINDS, MOST_SITES, NUCLEI, RIM, RINGS, SITE, SURFACE, type Matter } from './matter'
import { createAtoms, weightOf } from './atoms'
import { HASTE, KB, HYDROGEN, WATER, STILL } from './forces'

const WAY_IN = 11   // how much scrolling it is from the surface to a nucleus. From far away to the surface it is about 7
const code = /* wgsl */ `
/** dist: of the camera, in angstrom; cover: how much of the stars is hidden; wide, reach, shake: see Matter; rush: how far the surface has come; veil: how much of it is there; show: the same for the atoms;
haze: evenly spread electrons; focus: the cloud in the middle; close: 1 when the nucleus has a size on the screen; size: radius of a proton; tight: 1 where atoms touch; balls: how much of an atom is still a ball there and not a cloud; alone: 1 in a gas of atoms; live: 1 when the atoms move by their forces, then \`now\` says where they are (see show in atoms.ts); many: atoms; middle: the one the camera is at; mates: 1 = hydrogen that can share its electrons. */
struct Deep { cam: Cam, dist: f32, time: f32, cover: f32, wide: f32, reach: f32, shake: f32, rush: f32, veil: f32, tint: vec3f, show: f32, haze: f32, focus: f32, close: f32, size: f32, tight: f32, balls: f32, alone: f32, live: f32, many: f32, middle: f32, mates: f32, spare: f32 }
struct Site { pos: vec3f, what: f32, vel: vec3f, luck: f32 }
@group(0) @binding(0) var<uniform> d: Deep;
@group(0) @binding(1) var<storage, read> sites: array<Site>;
@group(0) @binding(2) var<storage, read> clouds: array<vec4f>;
@group(0) @binding(3) var<storage, read> now: array<vec4f>;
${TURN}${STAR}
fn noise(p: vec3f) -> f32 {
  let i = floor(p); let f = p - i; let u = f * f * (3. - 2. * f); let e = vec2f(0., 1.);
  return mix(mix(mix(hash(i), hash(i + e.yxx), u.x), mix(hash(i + e.xyx), hash(i + e.yyx), u.x), u.y), mix(mix(hash(i + e.xxy), hash(i + e.yxy), u.x), mix(hash(i + e.xyy), hash(i + e.yyy), u.x), u.y), u.z);
}
struct Veil { @builtin(position) clip: vec4f, @location(0) at: vec2f, @location(1) @interpolate(flat) last: u32 }   // last: 1 for the surface that dissolves on top of the atoms
@vertex fn veil_vertex(@builtin(vertex_index) i: u32, @builtin(instance_index) last: u32) -> Veil { let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u)) * 2. - 1.; return Veil(vec4f(p, 0., 1.), p * vec2f(d.cam.size.x / d.cam.size.y, 1.), last); }
/** Covers the stars. The surface comes closer and closer: grain of every size, each growing until it is too big to see and a finer one has taken its place. True for what is there first and last; in between are more powers of ten than one wants to scroll through. */
@fragment fn veil(f: Veil) -> @location(0) vec4f {
  var sum = 0.; var all = 0.; let part = fract(d.rush); let whole = floor(d.rush);
  for (var k = 0; k < 6; k++) { let s = f32(k) + 1. - part; let c = sin(3.1415927 * s / 7.); sum += c * c * noise(vec3f(f.at * exp2(s) * 1.4 + 40., (whole + f32(k)) * 7.3 + d.time * .15)); all += c * c; }
  let tint = select(d.tint, glowing(-d.tint.x), d.tint.x < 0.); let color = tint * (.12 + 1.1 * smoothstep(.3, .75, sum / all)) * d.veil + vec3f(.03, .06, .16) * d.haze * d.show;
  let cover = select(smoothstep(0., 1., d.cover * 3. - length(f.at) * 1.1), 1. - d.show, f.last == 1u); return vec4f(color * cover, cover);   // from the middle of the star outwards
}

/** Where atom n is, seen from the one in the middle. The neutrons in a neutron star are moved by no forces: they tremble. */
fn place(n: u32) -> vec4f {
  if (d.live > 0.) { return now[n]; } let s = sites[n + ${NUCLEI}u]; let t = d.time; let a = s.luck * 40.; return vec4f(s.pos + d.shake * vec3f(sin(t * (3.1 + s.luck) + a), sin(t * (2.7 + s.luck) + a * 1.7), sin(t * (3.7 - s.luck) + a * 2.3)), 0.);
}
/** A row of eight numbers, see cloudOf: between two points of the cloud. */
struct Row { color: vec3f, sum: f32, wide: f32, along: f32, ball: f32 }
fn row(kind: i32, far: f32) -> Row {
  let x = clamp(sqrt(far / ${RIM}), 0., 1.) * ${RINGS - 1}.; let i = min(i32(x), ${RINGS - 2}); let f = x - f32(i); let c = (kind * ${RINGS} + i) * 2;
  let a = mix(clouds[c], clouds[c + 2], f); let b = mix(clouds[c + 1], clouds[c + 3], f); return Row(a.rgb, a.w, b.x, b.y, b.z);
}
fn corner(v: u32) -> vec2f { return vec2f(vec2u(v & 1u, v >> 1u)) * 2. - 1.; }
struct Seen { @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) @interpolate(flat) light: vec4f, @location(2) @interpolate(flat) lobe: vec4f, @location(3) @interpolate(flat) what: i32, @location(4) @interpolate(flat) point: f32, @location(5) @interpolate(flat) mate: f32 }
const NOWHERE = Seen(vec4f(0., 0., -1., 1.), vec2f(0.), vec4f(0.), vec4f(0.), 0, 0., 0.);
/** Clouds add light. One copy for every atom, then one for the bond of every hydrogen. */
@vertex fn cloud_vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) n: u32) -> Seen {
  let many = u32(d.many); let bond = n >= many; let s = sites[select(n, n - many, bond) + ${NUCLEI}u]; let what = select(i32(s.what), 9, bond); let here = place(n); if (bond && here.w <= 0.) { return NOWHERE; }
  let p = here.xyz; let mate = select(0., here.w, d.mates > 0. && what == 0); let o = turn(d.cam, p) + vec3f(0., 0., d.dist); if (o.z < d.dist * .06) { return NOWHERE; } var cut = 1.;
  if (d.tight > 0.) { cut = smoothstep(-2.6, -1.2, o.z - d.dist) * (1. - smoothstep(3.2, 4.4, length(p))) * (1. - d.balls); if (cut <= 0.) { return NOWHERE; } }   // only the neighbours, and not those between it and us
  let px = ${FOCAL} * .5 * d.cam.size.y; let ball = select(select(${RIM}, 2.6, d.tight > 0.), 0., what == 11) * px / o.z; let least = select(select(1.9, 2.2, what == 11), 1.3, what == 10); let size = max(ball, least * 1.6);
  let w = cut * d.show * select(1., here.w, bond) * (1. - smoothstep(.75, 1., length(p) / d.reach)) * smoothstep(.06, .5, o.z / d.dist) * select(exp(-max(o.z / d.dist - 1., 0.) * 1.6), min(1., d.dist / o.z * 1.2), d.tight == 0. && d.wide > 0.); if (w < .003) { return NOWHERE; }
  let bright = row(i32(min(d.focus, 9.)), d.dist * ${.3 / FOCAL}).sum + .02;   // the eye gets used to how dense it is where one looks: otherwise the outside would be black or the inside white
  let uv = corner(v); let axis = turn(d.cam, normalize(vec3f(sin(s.luck * 40.), .6, cos(s.luck * 40.))));
  var odd = 0.; if (d.alone > 0.) { if (what == 2 || what == 6) { odd = -1.; } else if (what == 3) { odd = 1.; } }   // alone, carbon and silicon miss an electron along one axis and oxygen has one more there (Hund)
  return Seen(vec4f((o.xy / o.z * px + uv * size) * 2. / d.cam.size, .5, 1.), uv, vec4f(w, bright, size / max(ball, 1e-6), select(1., .25, what == 10)), vec4f(axis, odd), what, 1. - smoothstep(2., 9., ball), mate);
}
@fragment fn cloud(f: Seen) -> @location(0) vec4f {
  let r = length(f.uv); if (r > 1.) { discard; } let kind = min(f.what, 10); let l = f.light; let spot = (1. - r * r) * (1. - r * r); if (f.what == 11) { return vec4f(vec3f(1., .62, .42) * spot * l.x * 1.4, 0.); }
  let c = row(kind, r * l.z * select(${RIM}, 2.6, d.tight > 0.)); var sum = c.sum; if (f.mate > 0.) { sum = mix(sum, row(8, r * l.z * ${RIM}).sum, f.mate); }
  if (f.lobe.w != 0.) { let along = dot(f.lobe.xy, f.uv / max(r, 1e-4)); sum = max(sum + f.lobe.w * (along * along * c.wide + f.lobe.z * f.lobe.z * c.along - (c.wide + c.along) / 3.), 0.); }
  let edge = 1. - smoothstep(.4, 1., r * l.z); let light = min(pow(sum / l.y, .8), 5.) * edge * select(.34, .2, d.tight > 0.); let far = row(kind, .4).color * spot * .9;
  return vec4f(mix(c.color * light * mix(1., .015, d.close), far, f.point) * l.x * l.w, 0.);
}
/** Atoms that touch, and the nucleus: from far a dot, then its protons (warm) and neutrons (cool). None of these are solid balls either, but they have about this size. */
struct Grain { @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) @interpolate(flat) color: vec3f, @location(2) @interpolate(flat) light: f32 }
@vertex fn grain_vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) n: u32) -> Grain {
  let s = sites[n]; let what = i32(s.what); let none = Grain(vec4f(0., 0., -1., 1.), vec2f(0.), vec3f(0.), 0.); let px = ${FOCAL} * .5 * d.cam.size.y; let uv = corner(v);
  if (what < 12) {
    if (d.tight == 0. || d.balls <= 0. || n < ${NUCLEI}u) { return none; } let p = place(n - ${NUCLEI}u).xyz; let o = turn(d.cam, p) + vec3f(0., 0., d.dist); let c = row(what, 1.2);
    let big = c.ball * smoothstep(.15, 1., d.balls) * smoothstep(-2.6, -1.2, o.z - d.dist) * (1. - smoothstep(.85, 1., length(p) / d.reach)); if (big <= .12 * c.ball || o.z < d.dist * .1) { return none; }
    return Grain(vec4f((o.xy / o.z * px + uv * big * px / o.z) * 2. / d.cam.size, clamp(.5 * d.dist / o.z, 0., 1.), 1.), uv, c.color, exp(-max(o.z / d.dist - 1., 0.) * 1.9));
  }
  let a = s.luck * 40.; var p = s.pos + d.size * .22 * vec3f(sin(d.time * 5.1 + a), sin(d.time * 4.3 + a * 1.7), sin(d.time * 4.7 + a * 2.3)); if (d.live > 0.) { p += now[u32(d.middle)].xyz; }
  let o = turn(d.cam, p) + vec3f(0., 0., d.dist); let size = max(d.size * px / o.z, 2.5);
  return Grain(vec4f((o.xy / o.z * px + uv * size) * 2. / d.cam.size, clamp(.5 * d.dist / o.z, 0., 1.), 1.), uv, select(vec3f(.36, .52, .80), vec3f(1., .34, .16), what == 12), select(3., 1., size > 2.5));
}
@fragment fn grain(f: Grain) -> @location(0) vec4f {
  let r2 = dot(f.uv, f.uv); if (r2 > 1.) { discard; } let up = sqrt(1. - r2); let lit = .18 + .9 * max(dot(vec3f(f.uv, up), normalize(vec3f(-.5, .7, .6))), 0.); return vec4f(f.color * f.light * lit * (.55 + .45 * up), 1.);
}`
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

/** What the graphics card needs for all this. format: of the picture that the stars are drawn into. Nothing if the browser does not take these shaders: then the way ends at the surface. */
const build = (gpu: GPUDevice, format: GPUTextureFormat) => make(gpu, format).catch(e => { console.error(e) })
async function make(gpu: GPUDevice, format: GPUTextureFormat) {
  const atoms = createAtoms(gpu), module = shader(gpu, 'deep', code), storage = (floats: number) => gpu.createBuffer({ size: floats * 4, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST })
  const look = gpu.createBuffer({ size: 112, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST }), sites = storage(MOST_SITES * SITE), clouds = storage(KINDS * RINGS * 8), both = GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT
  const layout = gpu.createBindGroupLayout({ entries: [0, 1, 2, 3].map(binding => ({ binding, visibility: binding % 2 ? GPUShaderStage.VERTEX : both, buffer: { type: binding ? 'read-only-storage' : 'uniform' } })) }), pipes = gpu.createPipelineLayout({ bindGroupLayouts: [layout] })
  const pipe = (name: string, dstFactor: GPUBlendFactor, front = false) => gpu.createRenderPipelineAsync({ layout: pipes, vertex: { module, entryPoint: name + '_vertex' }, fragment: { module, entryPoint: name, targets: [{ format, blend: { color: { srcFactor: 'one', dstFactor }, alpha: { srcFactor: 'one', dstFactor } } }] }, primitive: { topology: name === 'veil' ? 'triangle-list' : 'triangle-strip' }, depthStencil: { format: 'depth32float', depthCompare: front ? 'greater' : 'always', depthWriteEnabled: front } })
  const [veil, grain, cloud] = await Promise.all([pipe('veil', 'one-minus-src-alpha'), pipe('grain', 'zero', true), pipe('cloud', 'one')]), move = await atoms
  return { atoms: move, look, sites, clouds, veil, grain, cloud, group: gpu.createBindGroup({ layout, entries: [look, sites, clouds, move.shown].map((buffer, binding) => ({ binding, resource: { buffer } })) }) }
}

/** The mouse, as in main.ts. */
interface Hand { x: number; y: number; oldX: number; oldY: number; here: boolean }
/** read: fetches the 20 numbers of a star (struct Body) and how warm it is there. usual: time step of the galaxy at the usual speed. */
export function createDeep(gpu: GPUDevice, format: GPUTextureFormat, usual: number, read: (star: number) => Promise<[body: Float32Array, warm: Float32Array]>) {
  let tools: ReturnType<typeof build> | undefined, kit: Awaited<ReturnType<typeof build>>, matter: Matter | undefined, busy = false, goingTo = 0, home = 0, missing: number[] = [], warm = 0; const known = new Set<number>(), look = new Float32Array(28)
  const deep = {
    /** How far inside of the star the camera is, 0 = outside, 1 = at the nucleus of an atom; goal: where it glides to; cover: how much of the stars that hides; text: what the clock line says, '' = nothing. */
    dive: 0, goal: 0, cover: 0, text: '',
    /** The wheel turned. much: below 0 = closer; surface: the camera is as close to a star as it gets. True: that was for in here. */
    scroll(much: number, surface: boolean) { if (!deep.goal && !(much < 0 && surface)) return false; deep.goal = Math.min(1, Math.max(0, deep.goal - much / WAY_IN)); return true },
    glide(dt: number) { deep.dive += (deep.goal - deep.dive) * (1 - Math.exp(-dt * 5)); if (!deep.goal && deep.dive < .002) deep.dive = 0; if (deep.dive && !matter) deep.dive = Math.min(deep.dive, .04) },   // nothing is seen of it before .05: waits there until it is known what is inside
    /** One picture further, t: seconds, now: the dials. Finds out what the star is made of, works out the clouds of its atoms, one kind per picture, moves the atoms, says how it all looks from here. Gives back the lens for the stars. */
    step(lens: Lens, t: number, dt: number, hand: Hand, panning: boolean, now: number[]): Lens {
      const { dive } = deep; deep.text = ''; deep.cover = 0; if (lens.pull > .5) tools ??= build(gpu, format)   // close to a star: it may be needed soon
      if (deep.goal && home !== lens.to) matter = undefined   // its star was swallowed, and in it goes again: other matter
      if (!dive) { matter = undefined; return lens }
      goingTo = lens.to; if (!matter && !busy) { busy = true; open(lens.to).finally(() => { busy = false }) }
      if (matter && kit) {
        const m = matter, { atoms } = kit, dist = depthAt(m, dive), kind = missing.shift(), live = m.law !== STILL, hydrogen = m.law === HYDROGEN, atom = m.sites[(m.middle + NUCLEI) * SITE + 3], many = m.sites.length / SITE - NUCLEI, yaw = lens.yaw + t * .04
        if (kind !== undefined) { gpu.queue.writeBuffer(kit.clouds, kind * RINGS * 32, cloudOf(kind)); known.add(kind) }
        const pace = live ? Math.min(m.fastest, dist / (2.5 * Math.sqrt(KB * m.heat * HASTE / weightOf(m, atom)))) : 0   // femtoseconds per second. The closer the camera, the fewer: an atom always takes about as long to cross the picture
        if (live) {
          const enc = gpu.createCommandEncoder(), fs = pace * Math.min(dt, .034) * Math.min(now[0] / usual, 2), vx = (hand.x - hand.oldX) / Math.max(fs, 1e-9), vy = (hand.y - hand.oldY) / Math.max(fs, 1e-9)
          if (warm++ < 40) atoms.run(enc, 20 * m.tick, warm <= 22 && m.wild ? m.wild : m.heat, 60 * m.tick, 1)   // nobody sees that: the surface still rushes by
          else atoms.run(enc, fs, m.heat, m.tick * (m.packed ? 1500 : 100000), dist < 2.5 ? 1 : 1 - Math.exp(-dt / (.001 + .2 * smooth(2.5, 12, dist))),
            hand.here && !panning && fs > 0 && (vx || vy) ? [yaw, lens.pitch, 0, 0, dist, hand.x, hand.y, vx, vy, 2 * (m.packed ? 6 : 20) * HASTE * now[5], m.packed ? 1 : 3] : undefined)   // with half the mouse force: at most 3 eV for a packed atom, 10 for one in a gas
          gpu.queue.submit([enc.finish()])
        }
        deep.cover = smooth(.05, .15, dive); if (dive > .02) deep.text = matterText(m, dive, 2 * dist / FOCAL * 1e-10, pace)
        look.set([yaw, lens.pitch, 0, 0, dist, t % 3600, deep.cover, m.wide, m.reach, m.shake, dive * 26, 1 - smooth(.27, SURFACE + .04, dive), ...m.tint, smooth(SURFACE, SURFACE + .04, dive), m.haze, m.focus, 1 - smooth(.02, .7, dist), .85e-5,
          +m.packed, 1 - smooth(5, 13, 18 - dist), +(m.wide > 0 && m.law !== WATER), +live, many, m.middle, +hydrogen])
      }
      hand.oldX = hand.x; hand.oldY = hand.y   // from in there the mouse reaches no stars
      return { ...lens, dist: lens.dist * Math.max(.0022 / lens.dist, .4) ** smooth(0, .14, dive) }             // the last bit down to the surface
    },
    /** Into the picture of the stars, w x h pixels. */
    draw(r: GPURenderPassEncoder, w: number, h: number) {
      if (!deep.cover || !kit || !matter) return; look[2] = w; look[3] = h; gpu.queue.writeBuffer(kit.look, 0, look); r.setBindGroup(0, kit.group); r.setPipeline(kit.veil); r.draw(3); const shown = look[15], many = look[24]
      if (!shown) return; r.setPipeline(kit.grain); r.draw(4, many + NUCLEI); r.setPipeline(kit.cloud); r.draw(4, look[26] ? many * 2 : many)   // light on top of everything
      if (shown < 1) { r.setPipeline(kit.veil); r.draw(3, 1, 0, 1) }                                                                           // the surface dissolves
    },
  }
  async function open(star: number) {
    const [[body, [heat]]] = await Promise.all([read(star), tools ??= build(gpu, format)]); kit = await tools; if (!kit) deep.goal = 0; if (!kit || !deep.dive || star !== goingTo) return   // too late, it went out again
    if (body[1] === -1) { deep.goal = deep.dive = 0; return }                                                    // a black hole: nobody knows what is in there
    const m = matterOf(body, heat); kit.atoms.load(m); gpu.queue.writeBuffer(kit.sites, 0, m.sites); warm = 0; home = star; matter = m
    missing = [...new Set([...(m.law === HYDROGEN ? [8, 9] : []), ...m.sites.filter((_, i) => i >= NUCLEI * SITE && i % SITE === 3)])].filter(k => k < KINDS && !known.has(k))   // first the two that hydrogen needs to share
  }
  return deep
}
export type Deep = ReturnType<typeof createDeep>
