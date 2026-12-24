// The atoms the camera is among: a few thousand of them that push and pull each other, in a box that repeats itself in all directions. The forces come as tables from forces.ts; what they mean together is here.
// Units: angstrom, femtosecond, electronvolt, 1/12 of the mass of carbon.
// Once per picture: neighbours, stir. Then for every small step of time: crowd and share (only hydrogen and iron), force or molecule, go. At the end: aim, show.
import { shader } from './gpu'
import { FOCAL, TURN } from './render'
import { SITE, NUCLEI, MOST_SITES, FREE, type Matter } from './matter'
import { forceTables, ROWS, ROCKY, HASTE, KB, PAIRS, HYDROGEN, METAL, CARBON, WATER, STILL } from './forces'

const MOST_ATOMS = MOST_SITES - NUCLEI, MOST_SORTS = 9, MOST_STEPS = 150, LIST = 3200000   // LIST: neighbours that fit
const MASSES = [1.008, 4.0026, 12.011, 15.999, 20.180, 24.305, 28.0855, 55.845, 1, 1, 1, 1.00728]   // by kind, see KINDS in matter.ts
const code = /* wgsl */ `
/** box: in angstrom; many: atoms; end: no force further away; reach2: square of how far neighbours are written down; most: how many of them fit; sorts: of atoms; law: see forces.ts; dt: in fs; keep: which part of its speed an atom keeps in a step, the rest it swaps with
the matter around the box; heat: times 1 / mass = square of the speed it gets back; seed: another one for every step; middle: the atom the camera is at; follow: how closely it follows that one, 1 = exactly; ease: how strongly the pull starts to be shared, squared; share: see crowd; metal: strength for iron; calm: no atom goes further in one step, 0 = as far as it likes. */
struct Rule { box: vec3f, many: f32, end: f32, reach2: f32, most: f32, sorts: f32, law: f32, dt: f32, keep: f32, heat: f32, seed: f32, middle: f32, follow: f32, ease: f32, share: f32, metal: f32, calm: f32, spare: f32, per_mass: array<vec4f, 3> }
struct Hand { cam: Cam, dist: f32, x: f32, y: f32, vx: f32, vy: f32, top: f32, wide: f32 }
@group(0) @binding(0) var<uniform> w: Rule;
@group(0) @binding(1) var<storage, read_write> pos: array<vec4f>;     // w: sort of atom, below 0 = flies straight on (an electron)
@group(0) @binding(2) var<storage, read_write> vel: array<vec4f>;     // w: 1 = its electron spins the other way, + 2 = it was in a molecule
@group(0) @binding(3) var<storage, read_write> acc: array<vec4f>;     // w: energy
@group(0) @binding(4) var<storage, read_write> own: array<vec4f>;     // x = how crowded it is there, y = S, z = how the energy changes with x, w = how much of a bond it has
@group(0) @binding(5) var<storage, read_write> list: array<u32>;      // who is near: \`most\` places per atom, the first says how many
@group(0) @binding(6) var<storage, read_write> t: array<vec2f>;       // the tables
@group(0) @binding(7) var<storage, read_write> centre: array<vec4f>;  // where the camera looks
@group(0) @binding(8) var<storage, read_write> shown: array<vec4f>;   // where to draw the atoms, and then their bonds
@group(0) @binding(9) var<uniform> h: Hand;
${TURN}
fn near(d: vec3f) -> vec3f { return d - w.box * round(d / w.box); }
/** A row of table k at distance r: energy, slope. */
fn look(k: i32, r: f32) -> vec2f { let x = sqrt(r / w.end) * ${ROWS}.; let i = min(i32(x), ${ROWS - 1}); let c = k * ${ROWS + 1} + i; return mix(t[c], t[c + 1], x - f32(i)); }
fn per(s: i32) -> f32 { return w.per_mass[s / 4][s % 4]; }
fn mixed(a: u32) -> u32 { var h = a; h ^= h >> 16u; h *= 0x7feb352du; h ^= h >> 15u; h *= 0x846ca68bu; h ^= h >> 16u; return h; }
fn chance(i: u32, seed: u32) -> vec3f {   // three numbers as heat spreads them
  let a = mixed(i * 4u + seed * 0x9e3779b9u); let b = mixed(a + 1u); let c = mixed(b + 2u); let d = mixed(c + 3u); let u = clamp((vec4f(vec4u(a, b, c, d)) + .5) / 4294967296., vec4f(1e-7), vec4f(1.));
  let p = sqrt(-2. * log(u.x)); let q = sqrt(-2. * log(u.y)); return vec3f(p * cos(6.2831853 * u.z), p * sin(6.2831853 * u.z), q * cos(6.2831853 * u.w));
}
/** May these two hydrogens share their electrons? Only with opposite spins, and even then two that meet alone are in the right state only half of the time: one meeting in four. With a third atom around, one of the two that spin differently always is. */
fn may(i: u32, j: u32) -> bool { let x = i32(vel[i].w); let y = i32(vel[j].w); return ((x ^ y) & 1) != 0 && (((x | y) & 2) != 0 || (mixed((min(i, j) * 73856093u) ^ (max(i, j) * 19349663u)) & 1u) != 0u); }

/** Who is close enough to matter until the next picture. Carbon: the closest ones come first, the last number of the row is how many those are. */
@compute @workgroup_size(64) fn neighbours(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x; let n = u32(w.many); if (i >= n) { return; } let most = u32(w.most); let row = i * most; list[row] = 0u; let me = pos[i]; let by = select(1u, 3u, w.law == ${WATER}.); if (me.w < 0. || i % by != 0u) { return; }
  var k = 0u; var m = 0u; var close = 0; let box = w.box; let part = 1. / box; let reach2 = w.reach2; let carbon = w.law == ${CARBON}.;
  for (var j = 0u; j < n; j += by) {
    let o = pos[j]; var d = me.xyz - o.xyz; d -= box * round(d * part); let r2 = dot(d, d); if (r2 >= reach2 || j == i || o.w < 0.) { continue; }
    close += i32(r2 < 12.); if (k < most - 2u) { k++; list[row + k] = j; if (carbon && r2 < 7.) { m++; list[row + k] = list[row + m]; list[row + m] = j; } }
  }
  list[row] = k; list[row + most - 1u] = m;
  if (w.law == ${HYDROGEN}. && me.w == 0. && close < 2) { vel[i].w = f32((i32(vel[i].w) & 1) + select(0, 2, own[i].y > 1.)); }   // nobody else around: now it is clear whether it is in a molecule
}

/** Hydrogen shares. Two atoms alone: energy = both + sharing with opposite spins, both - sharing with equal ones (sharing is below 0). An atom that already has a partner pushes others off with half of that (Heitler and London 1927, for more than two atoms).
Here every pair has a part of a bond, between 0 and 1, and nobody gets much more than one bond altogether: P = W / sqrt((1 + S)(1 + S')), W = (sharing / ease)^2, S = (sum of W^share)^(1 / share).
share = .817 is the one number that is set by hand: so that an atom has to climb .42 eV to take another one's partner away, as it does in truth. */
@compute @workgroup_size(64) fn crowd(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x; if (i >= u32(w.many)) { return; } let me = pos[i]; let row = i * u32(w.most); let n = list[row]; var sum = 0.; let k0 = i32(w.sorts * w.sorts); let gas = w.law == ${HYDROGEN}.; if (gas && me.w != 0.) { own[i] = vec4f(0.); return; }
  for (var k = 1u; k <= n; k++) {
    let j = list[row + k]; let o = pos[j]; if (gas && o.w != 0.) { continue; } let r = length(near(me.xyz - o.xyz)); if (r >= w.end) { continue; }
    if (!gas) { sum += look(k0, r).x; } else if (may(i, j)) { let e = look(k0 + 1, r).x; let u = e * e * w.ease; if (u > 0.) { sum += pow(u, w.share); } }
  }
  if (!gas) { own[i] = vec4f(sum, 0., -.5 * w.metal / sqrt(max(sum, 1e-6)), 0.); } else if (sum > 0.) { own[i] = vec4f(sum, pow(sum, 1. / w.share), 0., 0.); } else { own[i] = vec4f(0.); }
}
@compute @workgroup_size(64) fn share(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x; if (i >= u32(w.many)) { return; } let me = pos[i]; if (me.w != 0.) { return; } let row = i * u32(w.most); let n = list[row]; let k0 = i32(w.sorts * w.sorts); let S = own[i].y; var sum = 0.; var best = 0.; var who = -1.;
  for (var k = 1u; k <= n; k++) {
    let j = list[row + k]; let o = pos[j]; if (o.w != 0.) { continue; } let r = length(near(me.xyz - o.xyz)); if (r >= w.end) { continue; } let e = look(k0 + 1, r).x; let Z = own[j].y;
    if (may(i, j)) { let p = e * e * w.ease / sqrt((1. + S) * (1. + Z)); sum -= e * .75 * p / (1. + S); if (p > best) { best = p; who = f32(j); } } else { sum += e * .5 / ((1. + Z) * (1. + S) * (1. + S)); }
  }
  if (own[i].x > 0.) { own[i].z = sum * S / own[i].x / w.share; } else { own[i].z = 0.; } own[i].w = select(-1., who + min(best, .99), best > .02);
}

/** Carbon after Tersoff: the pull of a bond gets weaker the more other bonds there are, and the further their angles are from the best one. Only what the bonds of atom c do to atom \`who\`. */
const TB = 1.5724e-7; const TN = .72751; const TC = 38049.; const TD = 4.3484; const TH = -.57058;
fn cut(r: f32) -> vec2f { if (r < 1.8) { return vec2f(1., 0.); } if (r > 2.1) { return vec2f(0.); } let q = 1.5707963 * (r - 1.95) / .15; return vec2f(.5 - .5 * sin(q), -.5 * cos(q) * 3.1415927 / .3); }
fn bonds(c: u32, who: u32) -> vec4f {
  var to: array<vec3f, 8>; var len: array<f32, 8>; var name: array<u32, 8>; var m = 0; let row = c * u32(w.most); let n = list[row + u32(w.most) - 1u]; let at = pos[c].xyz; var out = vec4f(0.);
  for (var k = 1u; k <= n && m < 8; k++) { let q = list[row + k]; let d = near(pos[q].xyz - at); let r2 = dot(d, d); if (r2 < 4.41) { to[m] = d; len[m] = sqrt(r2); name[m] = q; m++; } }
  for (var j = 0; j < m; j++) {
    let r = len[j]; let u = to[j]; let f = cut(r); var z = 0.; var dj = vec3f(0.); var dw = vec3f(0.); var all = vec3f(0.);
    for (var k = 0; k < m; k++) {
      if (k == j) { continue; } let s = len[k]; let v = to[k]; let q = cut(s); let a = dot(u, v) / r / s; let h = TH - a; let b = TD * TD + h * h; let g = 1. + TC * TC / (TD * TD) - TC * TC / b; let dg = -2. * TC * TC * h / (b * b); z += q.x * g;
      let y = (u / (r * s) - v * (a / (s * s))) * (q.x * dg) + v * (q.y / s * g); dj += (v / (r * s) - u * (a / (r * r))) * (q.x * dg); if (name[k] == who) { dw += y; } all += y;
    }
    let bz = pow(TB * z, TN); let bb = pow(1. + bz, -.5 / TN); var db = 0.; if (z > 0.) { db = -.5 * bb / (1. + bz) * bz / z; } let A = 1393.6 * exp(-3.4879 * r); let P = 346.74 * exp(-2.2119 * r); let pre = -.5 * f.x * P * db;
    let pull = u / r * (.5 * (f.y * (A - bb * P) + f.x * (-3.4879 * A + 2.2119 * bb * P)));
    if (who == c) { out += vec4f(pull + pre * (dj + all), .5 * f.x * (A - bb * P)); } else { out -= vec4f(pre * dw, 0.); if (name[j] == who) { out -= vec4f(pull + pre * dj, 0.); } }
  }
  return out;
}

@compute @workgroup_size(64) fn force(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x; if (i >= u32(w.many)) { return; } let me = pos[i]; if (me.w < 0.) { acc[i] = vec4f(0.); return; } let most = u32(w.most); let row = i * most; let n = list[row]; let s = i32(me.w); let k0 = i32(w.sorts * w.sorts); var f = vec3f(0.); var e = 0.; let mine = own[i];
  for (var k = 1u; k <= n; k++) {
    let j = list[row + k]; let o = pos[j]; let d = near(me.xyz - o.xyz); let r = length(d); if (r >= w.end) { continue; } var slope: f32;
    if (w.law == ${HYDROGEN}. && s == 0 && o.w == 0.) {
      let both = look(k0, r); let sh = look(k0 + 1, r); let other = own[j]; let ok = may(i, j); let W = sh.x * sh.x * w.ease; let dW = 2. * sh.x * sh.y * w.ease; let less = 1. / sqrt((1. + mine.y) * (1. + other.y));
      let part = select(-.5 - .5 / ((1. + mine.y) * (1. + other.y)), -.5 + 1.5 * W * less, ok); e += .5 * (both.x + sh.x * part); slope = both.y + sh.y * part; if (ok && W > 0.) { slope += sh.x * 1.5 * dW * less + (mine.z + other.z) * w.share * pow(W, w.share - 1.) * dW; }
    } else { let q = look(s * i32(w.sorts) + i32(o.w), r); e += .5 * q.x; slope = q.y; if (w.law == ${METAL}.) { slope += (mine.z + own[j].z) * look(k0, r).y; } }
    f -= d * (slope / r);
  }
  if (w.law == ${METAL}.) { e -= w.metal * sqrt(mine.x); }
  if (w.law == ${CARBON}.) { let b = bonds(i, i); f += b.xyz; e += b.w; let m = list[row + most - 1u]; for (var k = 1u; k <= m; k++) { let j = list[row + k]; let d = near(me.xyz - pos[j].xyz); if (dot(d, d) < 4.41) { f += bonds(j, i).xyz; } } }
  acc[i] = vec4f(f * ${HASTE} * per(s), e);
}

/** Water, one molecule at a time: atoms 3 i, 3 i + 1 and 3 i + 2 are O, H, H. The oxygen's charge sits at a point M a little towards the hydrogens. */
const MID = .73612;
@compute @workgroup_size(64) fn molecule(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x * 3u; if (i >= u32(w.many)) { return; } let o = pos[i].xyz; let p = near(pos[i + 1u].xyz - o); let q = near(pos[i + 2u].xyz - o); var e = 0.; var F = array<vec3f, 3>(); let r1 = length(p); let r2 = length(q);
  for (var k = 0; k < 2; k++) { let r = select(r2, r1, k == 0); let x = 2.287 * (r - .9419); e += 5.034138 * x * x * (1. - x + 7. / 12. * x * x); let f = select(q, p, k == 0) * (-5.034138 * 2.287 * x * (2. - 3. * x + 7. / 3. * x * x) / r); F[k + 1] += f; F[0] -= f; }
  let c = clamp(dot(p, q) / r1 / r2, -.99999, .99999); let a = acos(c) - 1.8744836; e += .5 * 3.809536 * a * a; let s = -3.809536 * a / sqrt(1. - c * c); let dp = (q / (r1 * r2) - p * (c / (r1 * r1))) * s; let dq = (p / (r1 * r2) - q * (c / (r2 * r2))) * s; F[1] -= dp; F[2] -= dq; F[0] += dp + dq;
  let at = array<vec3f, 3>((p + q) * ((1. - MID) / 2.), p, q); var M = vec3f(0.); let row = i * u32(w.most); let n = list[row];
  for (var k = 1u; k <= n; k++) {
    let j = list[row + k]; let d = near(pos[j].xyz - o); let r = length(d); if (r > w.end + 2.) { continue; } let u = near(pos[j + 1u].xyz - pos[j].xyz); let v = near(pos[j + 2u].xyz - pos[j].xyz); let there = array<vec3f, 3>(d + (u + v) * ((1. - MID) / 2.), d + u, d + v);
    if (r < w.end) { let x = look(0, r); e += .5 * x.x; F[0] += d * (x.y / r); }
    for (var y = 0; y < 3; y++) { for (var z = 0; z < 3; z++) {
      let g = there[z] - at[y]; let l = length(g); if (l >= w.end) { continue; } let x = look(select(1, 2, y == 0) * 3 + select(1, 2, z == 0), l); e += .5 * x.x; let f = g * (x.y / l); if (y == 0) { M += f; } else { F[y] += f; }
    } }
  }
  acc[i] = vec4f((F[0] + M * MID) * ${HASTE} * per(0), e); for (var k = 1; k < 3; k++) { acc[i + u32(k)] = vec4f((F[k] + M * ((1. - MID) / 2.)) * ${HASTE} * per(1), 0.); }
}

@compute @workgroup_size(64) fn go(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x; if (i >= u32(w.many)) { return; } let p = pos[i]; var v = vel[i].xyz; let s = i32(p.w);
  if (s >= 0) {
    v += acc[i].xyz * w.dt; if (w.keep < 1.) { v = v * w.keep + chance(i, u32(w.seed)) * sqrt((1. - w.keep * w.keep) * w.heat * per(s)); }
    if (w.calm > 0.) { let far = length(v) * w.dt; if (far > w.calm) { v *= w.calm / far; } }   // while it settles
  }
  pos[i] = vec4f(near(p.xyz + v * w.dt), p.w); vel[i] = vec4f(v, vel[i].w);
}

/** The mouse pushes what is under it. top: square of the speed that a mass of 1 can get from it; wide: how much is under it. */
@compute @workgroup_size(64) fn stir(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x; if (i >= u32(w.many) || pos[i].w < 0.) { return; } let o = turn(h.cam, near(pos[i].xyz - centre[0].xyz)); let z = o.z + h.dist; if (z < h.dist * .1) { return; }
  let far = length(o.xy / z * ${FOCAL} - vec2f(h.x, h.y)); let k = (1. - smoothstep(.1 * h.wide, .25 * h.wide, far)) * (1. - smoothstep(.3, .8, abs(o.z) / h.dist)); if (k <= 0.) { return; }
  var v = vec3f(h.vx, h.vy, 0.) * z / ${FOCAL}; let top = sqrt(h.top * per(i32(pos[i].w))); let fast = length(v); if (fast > top) { v *= top / fast; } v = turnBack(h.cam, v); vel[i] += vec4f((v - vel[i].xyz) * k * .5, 0.);
}
@compute @workgroup_size(1) fn aim() { let to = pos[u32(w.middle)].xyz; let c = centre[0].xyz; centre[0] = vec4f(select(near(c + near(to - c) * w.follow), to, w.follow >= 1.), 0.); }
/** Where everything is, seen from the camera's atom, and which part of a bond it has. After the atoms the bonds: in the middle of two, once per pair. */
@compute @workgroup_size(64) fn show(@builtin(global_invocation_id) id: vec3u) {
  let n = u32(w.many); let i = id.x; if (i >= n) { return; } let p = near(pos[i].xyz - centre[0].xyz); let mate = select(0., max(own[i].w, 0.), w.law == ${HYDROGEN}. && pos[i].w == 0.); shown[i] = vec4f(p, fract(mate));
  let j = u32(mate); shown[n + i] = select(vec4f(0.), vec4f(p + near(pos[j].xyz - pos[i].xyz) * .5, fract(mate)), mate > 0. && i < j);
}`
/** One number as heat spreads them. */
const bell = () => Math.sqrt(-2 * Math.log(Math.max(Math.random(), 1e-12))) * Math.cos(2 * Math.PI * Math.random())
export const weightOf = (m: Matter, kind: number) => MASSES[kind] * (m.charge > 1 ? 2 * m.charge : 1)   // the bare nuclei in a white dwarf are whole ones, of carbon or oxygen

/** Everything the graphics card needs to move atoms. Its programs are built meanwhile, so nothing has to wait for them. */
export async function createAtoms(gpu: GPUDevice) {
  const module = shader(gpu, 'atoms', code), SLOT = Math.max(256, gpu.limits.minUniformBufferOffsetAlignment), storage = (floats: number) => gpu.createBuffer({ size: floats * 4, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC }), uniform = (size: number) => gpu.createBuffer({ size, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
  const rules = uniform((MOST_STEPS + 1) * SLOT), hand = uniform(48), [pos, vel, acc, own] = [4, 4, 4, 4].map(n => storage(MOST_ATOMS * n)), list = storage(LIST), tables = storage((MOST_SORTS ** 2 + 2) * (ROWS + 1) * 2), centre = storage(4), shown = storage(MOST_ATOMS * 8)
  const bound = [rules, pos, vel, acc, own, list, tables, centre, shown, hand], isRule = (b: GPUBuffer) => b === rules || b === hand
  const layout = gpu.createBindGroupLayout({ entries: bound.map((b, binding) => ({ binding, visibility: GPUShaderStage.COMPUTE, buffer: { type: isRule(b) ? 'uniform' : 'storage', hasDynamicOffset: b === rules } })) }), pipes = gpu.createPipelineLayout({ bindGroupLayouts: [layout] })
  const group = gpu.createBindGroup({ layout, entries: bound.map((buffer, binding) => ({ binding, resource: { buffer, size: buffer === rules ? 128 : undefined } })) })
  const pass = (entryPoint: string) => gpu.createComputePipelineAsync({ layout: pipes, compute: { module, entryPoint } })
  const [neighbours, crowd, share, force, molecule, go, stir, aim, show] = await Promise.all(['neighbours', 'crowd', 'share', 'force', 'molecule', 'go', 'stir', 'aim', 'show'].map(pass))
  // light: the lightest atom, quick: its speed at the heat it started with (born); space: what one atom has for itself; slack: how much further than its forces the box reaches; pushed: how fast the mouse made things; ran: femtoseconds since the start
  const rule = new Float32Array(32), all = new Float32Array(rules.size / 4); let many = 0, law = STILL, ran = 0, tick = 1, reach = 1, quick = 0, light = 1, born = 1, space = 1, slack = 0, pushed = 0, seed = 1

  /** Puts the atoms of a matter where they start, as fast as its heat makes them. */
  function load(m: Matter) {
    law = m.law; many = law === STILL ? 0 : m.sites.length / SITE - NUCLEI; ran = pushed = 0; if (!many) return
    const rock = m.packed && law === PAIRS, sorts = rock ? ROCKY : law === WATER ? [3, 0, 0] : law === HYDROGEN ? [0] : [], p = new Float32Array(many * 4), v = new Float32Array(many * 4), bonded = new Float32Array(many * 4); light = 1000
    for (let i = 0; i < many; i++) {
      const s = m.sites.subarray((i + NUCLEI) * SITE), what = s[3], free = what === FREE, fast = Math.sqrt(KB * m.heat * HASTE / weightOf(m, what)); if (!free && !sorts.includes(what)) sorts.push(what)
      p.set([s[0], s[1], s[2], free ? -1 : sorts.indexOf(what)], i * 4); light = Math.min(light, weightOf(m, what)); v.set(free ? [s[4], s[5], s[6], i % 2] : [bell() * fast, bell() * fast, bell() * fast, i % 2], i * 4)
    }
    // two hydrogens that start as a molecule have opposite spins and know that they are one
    if (law === HYDROGEN) for (let i = 1; i < many; i++) { const a = i * 4 - 4, b = i * 4; if (!p[a + 3] && !p[b + 3] && Math.hypot(p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]) < 1) { v[a + 3] = 2; v[b + 3] = 3; bonded[a + 1] = bonded[b + 1] = 100 } }
    const least = Math.min(...m.box); reach = law === HYDROGEN ? m.blur > 0 ? Math.min(25, m.box[0] / 3) : 6.5 : law === METAL ? 3.57 : law === WATER ? 8.5 : law === CARBON || rock ? 8 : m.charge > 1 ? .11 : 9
    tick = m.tick; born = Math.max(m.heat, 1); quick = Math.sqrt(KB * m.heat * HASTE / light); space = Math.cbrt(m.box[0] * m.box[1] * m.box[2] / many); slack = least / 2 - reach
    rule.set([...m.box, many, reach, 0, Math.min(Math.floor(LIST / many), 2000), sorts.length, law, tick, 1, 0, 0, m.middle, 1, 111111, .817, 1.828905, 0, 0]); sorts.forEach((kind, k) => { rule[20 + k] = 1 / weightOf(m, kind) })
    const put = (b: GPUBuffer, data: Float32Array<ArrayBuffer>) => gpu.queue.writeBuffer(b, 0, data)
    put(pos, p); put(vel, v); put(own, bonded); put(acc, new Float32Array(many * 4)); put(centre, p.slice(m.middle * 4, m.middle * 4 + 4)); put(tables, forceTables({ law, sorts, end: reach, blur: Math.max(m.blur, 1e-3), charge: m.charge }))
  }
  /** Lets time pass. fs: how many femtoseconds; heat: of what is around the box, in kelvin; calm: after so many femtoseconds an atom has taken on that heat, 0 = never; follow: 1 = the camera sticks to its atom; push: struct Hand, if the mouse moved. */
  function run(enc: GPUCommandEncoder, fs: number, heat: number, calm: number, follow: number, push?: number[]) {
    if (!many) return; const steps = Math.min(Math.floor(fs / tick * .9999) + 1, MOST_STEPS), dt = Math.min(fs / steps, tick), more = law === WATER ? 2 : 0
    // neighbours are written down with some room for how far atoms get until that is done again; more room = longer lists
    if (push) pushed = Math.sqrt(push[9] / light); else pushed *= Math.exp(-fs / Math.max(calm, 1))   // what the mouse pushed is faster than heat makes them
    const one = 2 * Math.max(4.5 * quick * Math.sqrt(Math.max(heat, born) / born), pushed) * Math.max(dt, tick * .01), fits = Math.cbrt(.85 * rule[6] * (law === WATER ? 3 : 1) * 3 / 4 / Math.PI) * space - reach - more
    const room = Math.min(slack, fits, space < reach / 2 ? .12 * reach + 2 * one : 1e9), often = Math.max(Math.floor(room / one), 1), far = reach + Math.min(one * Math.min(often, steps) * 1.1, room) + more
    rule[5] = far * far; rule[9] = dt; rule[10] = calm > 0 ? Math.exp(-dt / calm) : 1; rule[11] = KB * heat * HASTE; rule[14] = follow; rule[18] = ran < 200 * tick && law !== HYDROGEN ? .012 * space : 0
    for (let i = 0; i < steps; i++) { seed = (seed + 1) % 1000000; rule[12] = seed; all.set(rule, i * SLOT / 4) } gpu.queue.writeBuffer(rules, 0, all, 0, steps * SLOT / 4); if (push) gpu.queue.writeBuffer(hand, 0, new Float32Array(push))
    const c = enc.beginComputePass(), on = (pipe: GPUComputePipeline, n = many) => { c.setPipeline(pipe); c.dispatchWorkgroups(Math.ceil(n / 64)) }
    c.setBindGroup(0, group, [0]); if (push) on(stir)
    for (let i = 0; i < steps; i++) {
      c.setBindGroup(0, group, [i * SLOT]); if (i % often === 0) on(neighbours)
      if (law === HYDROGEN || law === METAL) on(crowd); if (law === HYDROGEN) on(share); if (law === WATER) on(molecule, many / 3); else on(force); on(go)
    }
    on(aim, 1); on(show); c.end(); ran += steps * dt
  }
  return { load, run, shown }
}
export type Atoms = Awaited<ReturnType<typeof createAtoms>>
