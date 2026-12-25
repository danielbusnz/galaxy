import { shader, sorry, ended, Timer } from './gpu'
import { tour } from './tips'
import { createRenderer, HDR, AWAY, LIQUID_AWAY, FOCAL, TURN, STAR, STARS, STEPS_DOWN, ASKED, SUNS, LIGHT, size, type Lens } from './render'
import { createDeep } from './deep'
import { radii, fog, GRID, WOBBLE, OWN, HALO, HALO_CORE, ARMS, CALM, PLANE } from './galaxies'
import { clouds } from './remnants'
import { tell, smooth, beginning, armsWait, AGES, CALM_SPACE } from './story'

Object.assign(window, { arrived: true })   // see index.html
const LOOSE = location.hash !== '#liquid' // loose: separate dots, only gravity. Press M to switch to the liquid and back

const N = LOOSE ? STARS : 10000, STEPS = LOOSE ? 1 : 20 // particles, physics steps per frame
const FASTEST = 1, USUAL = .03 // speed of the loose galaxy at the right end of the slider, and the first time you open it: the arms turn once in about 40 seconds / speed. The left end is a standstill
const HALF = Math.ceil(N / 2), FINER = Math.cbrt(4096 / N) // more particles are smaller ones, the amount of fluid stays the same
const GRAVITY_EVERY = LOOSE ? 1 : 5 // gravity changes slowly: in the liquid one bigger pull every few steps does. Stars can pull so hard that they need it every step
const MOST = Math.min(260, Math.floor(2 ** 25 / N)) // neighbours a particle can have; about 60 are normal, more where it gets crowded. Too few and the liquid shakes. Together at most 128 MB: more in one piece is too much for some graphics cards
const CROWD = LOOSE ? Math.ceil(320 * Math.min(1, 45000 / N) ** .65) : N, SEEN = LOOSE ? Math.ceil(2400 * Math.min(1, 45000 / N)) : 27 * N // at most so many stars of one cell are looked at, for neighbours, light and shadow, and so many in all for neighbours. An ordinary galaxy stays below that; where thousands fall into one cell the page would stand still otherwise
const BUCKETS = 2 ** Math.ceil(Math.log2(N * 2))
const WALL = 1.35 // liquid further out than this is led back
/** The sliders: value at the left end, at the right end, where it starts (0 to 1), and how much room small values get (1 = even). */
const DIALS: Record<string, [from: number, to: number, start: number, room: number]> = LOOSE
  ? { gravity: [0, 5, Math.cbrt(.05 / 5), 3], density: [3, 160, 1, 2], thickness: [0, 40, 0, 2], stickiness: [0, 1, 0, 2] }   // where they start, the stars pass through each other and the galaxy is its plain self. gravity: of the stars, not of the halo
  : { gravity: [0, 2, .4, 1], density: [.8, 3, .5, 1], thickness: [.015, .25, .25, 2], stickiness: [0, 40, .6, 2] }
const CELLS = 32, SPAN = 1.28, BIG = 10, MOST_BIG = 4096 // stars pull on each other by the cell, not one by one: cells per side, half the width of them all. Balls of at least BIG stars are looked up in a list, there is room for MOST_BIG
const GAS = 2 ** Math.ceil(Math.log2(.66 / (.03 * Math.cbrt(45000 / N)))), PICKS = 2, GAS_CELL = 4 // the gas around the black hole: its cells per side (space beyond that wraps around), and how many stars are picked from each in a step, by lot. In `head`: how many are in each cell and who is picked, at the end how many get their turn (who: in `count`). In `near`: copies of the picked ones
const CELL0 = BUCKETS, SOURCES = CELL0 + CELLS ** 3 * 4, BIGS = SOURCES + 1, BIG0 = BIGS + 1, FALL0 = BIG0 + MOST_BIG, FULL0 = FALL0 + N * 20, GAS0 = FULL0 + BUCKETS, NEAR0 = GAS0 + GAS ** 3 * GAS_CELL + 1, NEARBY = 4096, WIDTH = .16 // what else is kept in `head`: mass and place of every cell, how many things pull, how many big balls there are and which, what falls into each star, how many stars each bucket holds, the gas cells, and the big balls by place: cells of this WIDTH, wider than they reach, NEARBY buckets for them and then the next one in the same bucket
const BOXES = 48, BOXES0 = NEAR0 + NEARBY + MOST_BIG, PLACES = BOXES0 + BOXES ** 3, POOL0 = PLACES + 2, POOL = 2 ** 18, LOOKS = 150 // only while stars stick, also in `head`: the big balls once more, in every one of BOXES^3 cells from where a small star can feel them, so that a star has to look into one cell only: the first place in the list of each cell; how many places are taken, and how many stars are sorted; the places, each with the next one and which ball
const HEAVY = Math.ceil(BIG * 10 * Math.max(1, N / 45000)), ROOM = 4096, TREE = N + ROOM, LEVELS = [32, 16, 8, 4], AT = LEVELS.map((_, k) => TREE + LEVELS.slice(0, k).reduce((sum, w) => sum + w ** 3, 0)), FIELD = AT[3] + 64, NODES = CELLS + 1, ROWS = FIELD + NODES ** 3, BALLS = ROWS + N   // and in `spot`, after the stars: balls so heavy that they pull on their own, and black holes; then the cells, and the same mass in cells 2, 4 and 8 times as wide; then the pull at every corner of the cells; while stars stick, all of them sorted by bucket, and two places for every big ball (see `shelve` and `spread`)
const SLICES = 8, KICKS = 4 // what changes slowly is done for one eighth of the stars in each step, for eight steps at once. dials.slice says which eighth (1 to 8). KICKS: the same for the cells and their pull in the calm galaxy, see drift and gather
const TURNS = LOOSE ? Math.ceil(N / 2e5) : 1 // with very many stars the search for neighbours takes turns: every TURNS-th star in a step, and what it finds counts until its next turn. dials.turn.x: whose it is
const WHO = 2 * N, FIRST = 3 * N, BLOCK = 1024, BLOCKS = BUCKETS / BLOCK, SUM0 = FIRST + BUCKETS + 1, LOOK = Math.max(1, Math.floor(TURNS * .8)) // water: the stars sorted by bucket. What is in `count` after the numbers of neighbours and the densities: who is where in that order, where each bucket begins in it, and how many stars are in each block of buckets. LOOK: places in that order that one thread checks for whose turn it is
const HOLDS = .25 // pressure that a ball can hold before it collapses under its own weight. See squeeze: strong gravity makes black holes out of smaller balls
const ROCHE = 2.44 * size(N) // a hole of mass 1 tears balls apart that come closer than this: there it pulls harder on their near side than they hold together (Roche limit). Grows as mass^(1/3)
const LIFE = 8 // stars age this many times slower than they should next to the turning of the galaxy (once around the sun's place takes 230 million years), or the big ones would be gone before you could look at them
const AU = .006 // distance from the sun to the earth, for how warm a world gets
const RUB = 5, WARM = 60 // stars torn loose around a hole: how much they slow each other down, how hot that makes them
const REACH_OUT = .09, HOLD = 2.5, SETTLE = 6 // stickiness, at the right end of the slider: how far beyond its surface a star reaches for others, how hard it pulls them in, how quickly it takes over their speed
/** The black hole button: pull of the hole (G times its mass, with the gravity slider where it starts; the galaxy keeps its own stars and halo), how fast it spins (1 = as fast as it can), within how many times its radius stars are torn loose and rub like gas, and how thick that gas is; how warm that gas is (speed of sound / orbital speed), how hot rubbing makes it; how much of their own odd motion the stars keep at the start. */
const PIT = { pull: .4, spin: .7, tear: 10, thick: 3.5, warm: .07, glow: 410 * Math.min(1, (2e5 / N) ** .5), odd: .25 }
/** Star clusters that come too close to it: one of how many stars is in it, how many take turns, radius, its own pull, how long the gas leaves it alone, time between two. Its own pull holds it together until the hole pulls harder on the near side than on the far side. */
const PREY = { one: 40, turns: 16, wide: .026, pull: .00036, free: 3, every: 9 }
const SOFT = .002 // rounds gravity off at short distance, so that near misses do not fling particles away
const code = /* wgsl */ `
struct P { pos: vec3f, rho: f32, vel: vec3f, heat: f32, acc: vec3f, du: f32 }
@group(0) @binding(0) var<storage, read_write> p: array<P>;
@group(0) @binding(1) var<storage, read_write> head: array<atomic<i32>>; // neighbour grid: first particle in each bucket, -1 = empty
@group(0) @binding(2) var<storage, read_write> next: array<i32>;         // the one after it in the same bucket
@group(0) @binding(3) var<storage, read_write> spot: array<vec4f>;       // positions alone, quicker to read
@group(0) @binding(4) var<storage, read_write> near: array<${LOOSE ? 'vec4u' : 'u32'}>;         // who touches whom: MOST places per particle. Stars: see pack
@group(0) @binding(5) var<storage, read_write> count: array<u32>;        // how many of them are filled
const M = 1. / ${N}; const SUN = ${1 / SUNS}; const H = ${LOOSE ? .03 * Math.cbrt(45000 / N) : .12 * FINER}; const PI = 3.14159; // particle mass, fluid radius
struct Dials { dt: f32, gravity: f32, rest: f32, visc: f32, stick: f32, spare: f32, wet: f32, age: f32, hot: f32, gone: f32, thin: f32, swell: f32, ball: vec3f, slice: f32, grown: vec3f, close: f32, pit: vec4f, prey: vec4f, chase: vec4f, turn: vec4f }
@group(0) @binding(6) var<uniform> dials: Dials; // timestep, set by the speed slider, and the other sliders. wet: 1 while the stars act like water. age: time since the big bang while that plays, otherwise 0
// The rest is only for the big bang. hot: how bright the fog glows; gone: share of the galaxy's halo that is not there yet; thin: pull of evenly spread matter, which the growth of space makes up for;
// swell: 1 = ripples still grow by themselves, 2 = for the last time; ball: its size before and after this step, and its speed; grown: the same for the ripples
// pit: the black hole button: time since then (0 = off), 1 = a star cluster sets out now, which one, its own pull; prey, chase: where that cluster is and how fast, and how long it has been on its way; chase.w: the number of the step
@group(0) @binding(8) var<storage, read_write> flow: array<vec4f>;       // what the water does to a star. w: the radius it is drawn with
@group(0) @binding(9) var<storage, read_write> body: array<Body>;
${STAR}/** Where the camera is, as in render.ts. */
struct Eye { cam: Cam, dist: f32, start: f32, goal: f32, part: f32, pull: f32, dt: f32, lit: f32, slice: f32, pan: vec3f }   // slice: 1 = calm, ease is left out; lit: 0 = every world gets new light in this step, else only one in eight, those in groups of 64 with number lit - 1
@group(0) @binding(7) var<uniform> eye: Eye;
${TURN}
const STIFF = ${LOOSE ? '1.5' : '8.'}; const SOFT = ${SOFT}; // pressure, softening
const GLOW = 3.; const COOL = .8; // how bright friction makes the fluid, how fast it cools
/** Pulls neighbours together, hardest at half the fluid radius, and keeps them apart when they get very close (Akinci 2013). It is what rounds off drops. */
fn cohesion(r: f32) -> f32 { let k = (H - r) * r; let c = k * k * k; return 32. / (PI * pow(H, 9.)) * select(c, 2. * c - pow(H, 6.) / 64., 2. * r < H); }
fn pressure(rho: f32) -> f32 { return STIFF * max(rho - dials.rest, 0.); }

// Space is cut into cells as wide as the fluid radius, so everything a particle touches lies in the 27 cells around it.
fn cellOf(x: vec3f) -> vec3i { return vec3i(floor(x / H)); }
fn bucketOf(c: vec3i) -> u32 { ${TURNS > 1 ? `let t = vec3u(c >> vec3u(2u)); let o = vec3u(c) & vec3u(3u); return ((((t.x * 73856093u) ^ (t.y * 19349663u) ^ (t.z * 83492791u)) & ${BUCKETS / 64 - 1}u) << 6u) | o.x | (o.y << 2u) | (o.z << 4u); }   // with very many stars blocks of 4 x 4 x 4 cells stay together: what is close in space is close in memory` : `let u = vec3u(c); return ((u.x * 73856093u) ^ (u.y * 19349663u) ^ (u.z * 83492791u)) & ${BUCKETS - 1}u; }`}
@compute @workgroup_size(64) fn clear(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${BUCKETS}) { atomicStore(&head[id.x], -1); ${LOOSE ? `if (dials.wet > 0. || dials.stick >= .001) { atomicStore(&head[${FULL0}u + id.x], 0); }` : ''} }${LOOSE ? ` if (id.x == 0u) { atomicStore(&head[${NEAR0 - 1}], 0); }` : ''} }
@compute @workgroup_size(64) fn insert(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let i = id.x; let x = p[i].pos; ${LOOSE ? 'let there = body[i].mass > 0.; spot[i] = vec4f(x, f32(there)); if (!there) { return; }' : 'spot[i] = vec4f(x, 0);'} let b = bucketOf(cellOf(x)); next[i] = atomicExchange(&head[b], i32(i)); ${LOOSE ? `if (dials.wet > 0. || dials.stick >= .001) { let place = atomicAdd(&head[${FULL0}u + b], 1); if (dials.wet > 0. && dials.swell == 0.) { spot[i].w = f32(place + 1); } }   // for pack, until gravity sets its clock` : ''}
}
${LOOSE ? '' : `@compute @workgroup_size(64) fn density(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x; if (i >= ${N}) { return; } let x = spot[i].xyz; let home = cellOf(x); var rho = 0.; var n = 0u;
  let way = 1 + 3 * i32(i % 9u); let side = select(way, 27 - way, i % 2u == 0u);   // its own cell first, then the others, each star in another order: where there are more than fit, the same side would always win and the crowd would push itself away
  for (var at = 0; at < 27; at++) {
    let k = (13 + at * side) % 27; let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1;
    for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0; j = next[j]) {
      let y = spot[j].xyz; let d = y - x; let h = H*H - dot(d, d); if (h <= 0. || any(cellOf(y) != c)) { continue; } // too far, or another cell that shares the bucket
      rho += h * h * h; if (n < ${MOST} && j != i32(i)) { near[id.x * ${MOST} + n] = u32(j); n++; }
    }
  }
  let one = H*H; rho = max(rho, one * one * one); // at least itself
  rho *= M * 315. / (64. * PI * pow(H, 9.)); count[i] = n; p[i].rho = rho;
}
@compute @workgroup_size(64) fn force(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let a = p[id.x]; let pa = pressure(a.rho) / (a.rho*a.rho); var acc = vec3f(0); var du = 0.;
  for (var k = 0u; k < count[id.x]; k++) {
    let b = p[near[id.x * ${MOST} + k]]; let d = b.pos - a.pos; let r = length(d) + 1e-6; let dv = b.vel - a.vel;
    let w = max(H - r, 0.) * M * 45. / (PI * pow(H, 6.)); let v = dials.visc * w * dials.rest / (1.9 * max(a.rho, dials.rest) * max(b.rho, dials.rest));   // max: a few drops of spray would shake otherwise
    acc -= d / r * w * max(H - r, 0.) * (pa + pressure(b.rho) / (b.rho*b.rho)); // pressure: push apart
    acc += v * dv;                                                              // viscosity: match neighbours
    if (r < H) { acc += d / r * dials.stick * M * cohesion(r) * 2. * dials.rest / (a.rho + b.rho); } // stickiness: hold on to neighbours, more so at the surface
    du += .5 * v * dot(dv, dv);                                                 // the motion that viscosity eats turns into heat
  }
  let out = length(a.pos); acc -= a.pos * (.5 + 12. * max(out - ${WALL}, 0.) / (out + 1e-6)) + a.vel * .1;   // a hint of a pull home, so that nothing gets lost
  p[id.x].acc = acc; p[id.x].du = du;
}`}
/** The same for stars, in one go. They are sorted by bucket first (tally, stack, begin, pack), so that a star reads its neighbours one after the other instead of jumping through memory for each. Here: how many stars are in each block of buckets. */
${LOOSE ? `var<workgroup> parts: array<u32, 64>; var<workgroup> whole: atomic<u32>;
@compute @workgroup_size(64) fn tally(@builtin(workgroup_id) w: vec3u, @builtin(local_invocation_index) t: u32) {
  if (w.x >= ${BLOCKS}) { return; } var sum = 0u; for (var k = 0u; k < ${BLOCK / 64}; k++) { sum += u32(atomicLoad(&head[${FULL0}u + w.x * ${BLOCK}u + t * ${BLOCK / 64}u + k])); }
  atomicAdd(&whole, sum); workgroupBarrier(); if (t == 0u) { count[${SUM0}u + w.x] = atomicLoad(&whole); }
}
/** Adds the blocks up: how many stars come before each one. */
@compute @workgroup_size(1) fn stack() { var sum = 0u; for (var k = ${SUM0}u; k < ${SUM0 + BLOCKS}u; k++) { let n = count[k]; count[k] = sum; sum += n; } count[${FIRST + BUCKETS}u] = sum; }
/** Where each bucket begins. */
@compute @workgroup_size(64) fn begin(@builtin(workgroup_id) w: vec3u, @builtin(local_invocation_index) t: u32) {
  if (w.x >= ${BLOCKS}) { return; } let low = w.x * ${BLOCK}u + t * ${BLOCK / 64}u; var full: array<u32, ${BLOCK / 64}>; var sum = 0u; for (var k = 0u; k < ${BLOCK / 64}; k++) { full[k] = u32(atomicLoad(&head[${FULL0}u + low + k])); sum += full[k]; }
  parts[t] = sum; workgroupBarrier(); sum = count[${SUM0}u + w.x]; for (var k = 0u; k < t; k++) { sum += parts[k]; }
  for (var k = 0u; k < ${BLOCK / 64}; k++) { count[${FIRST}u + low + k] = sum; sum += full[k]; }
}
fn pushes(j: u32) -> f32 { let rho = max(bitcast<f32>(count[${N}u + j]), 1e-6); return pressure(rho) / (rho * rho); }
/** Puts everything a neighbour has to know about star i into 16 bytes, in the order of the buckets: place (3 x 21 bits, in steps of H / 2048), speed and how hard it pushes (4 x 16 bits). */
@compute @workgroup_size(64) fn pack(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x; if (i >= ${N}) { return; } let s = spot[i]; if (s.w == 0.) { flow[i] = vec4f(vec3f(0.), flow[i].w); return; }   // swallowed
  let k = count[${FIRST + 1}u + bucketOf(cellOf(s.xyz))] - u32(s.w); let v = p[i].vel; let q = vec3u(vec3i(floor(s.xyz / H * 2048.))); near[k] = vec4u((q.x << 11u) | (q.z & 2047u), (q.y << 11u) | ((q.z >> 11u) & 1023u), pack2x16float(v.xy), pack2x16float(vec2f(v.z, pushes(i)))); count[${WHO}u + k] = i;
}
/** Where a packed star is, in whole numbers. Taking two away from each other gives the way between them, also where they wrap around. */
fn place(o: vec4u) -> vec3u { return vec3u(o.xy, (o.y << 22u) | ((o.x & 2047u) << 11u)) & vec3u(0xfffff800u); }
/** Pushes star number k in that order away from where it is crowded, and lets it take over the speed of the stars around it: thickness is how quickly. How crowded its neighbours are is known from their last turn. */
fn wade(k: u32) {
  let i = count[${WHO}u + k]; let me = near[k]; let x = place(me); let v = vec3f(unpack2x16float(me.z), unpack2x16float(me.w).x); let home = cellOf(spot[i].xyz); var rho = 0.; var n = 0u; var seen = 0u; var even = vec3f(0.); var push = vec3f(0.); var drag = vec3f(0.); var sum = 1.;
  let way = 1 + 3 * i32(i % 9u); let side = select(way, 27 - way, i % 2u == 0u);   // its own cell first, then the others, each star in another order: where there are more than fit, the same side would always win and the crowd would push itself away
  var at = 0; var j = 0u; var to = 0u;
  loop {
    if (j == to) { if (at == 27 || seen >= ${SEEN}) { break; } let q = (13 + at * side) % 27; at++; let b = ${FIRST}u + bucketOf(home + vec3i(q % 3, q / 3 % 3, q / 9) - 1); j = count[b]; to = min(count[b + 1u], j + min(${CROWD}u, ${SEEN}u - seen)); seen += to - j; if (j == to) { continue; } }
    let y = near[j]; let d = vec3f(vec3i(place(y) - x)) * (H / 4194304.); let r2 = dot(d, d); let h = max(H*H - r2, 0.); rho += h * h * h;
    let ok = h > 0. && n < ${MOST} && j != k; n += u32(ok); let r = sqrt(r2) + 1e-6; let s = select(0., max(H - r, 0.), ok); let e = d * (s * s / r); even += e; let w = unpack2x16float(y.w); push += e * w.y; let c = s / H; drag += c * (vec3f(unpack2x16float(y.z), w.x) - v); sum += c; j++;
  }
  let one = H*H; rho = max(rho, one * one * one) * M * 315. / (64. * PI * pow(H, 9.)); count[i] = n; count[${N}u + i] = bitcast<u32>(rho);   // at least itself
  var acc = -(even * pushes(i) + push) * M * 45. / (PI * pow(H, 6.)); acc *= min(1., 15. / (length(acc) + 1e-6)); flow[i] = vec4f(acc + drag / sum * dials.visc, flow[i].w);
}
var<workgroup> turns: array<u32, ${LOOK * 64}>;
/** Finds those whose turn it is among the next stars in that order, and shares them out evenly. */
@compute @workgroup_size(64) fn water(@builtin(global_invocation_id) id: vec3u, @builtin(local_invocation_index) t: u32) {
  let all = count[${FIRST + BUCKETS}u]; for (var e = 0u; e < ${LOOK}; e++) { let k = id.x * ${LOOK}u + e; if (k < all && count[${WHO}u + k] % ${TURNS}u == u32(dials.turn.x)) { turns[atomicAdd(&whole, 1u)] = k; } }
  workgroupBarrier(); let n = atomicLoad(&whole); for (var k = t; k < n; k += 64u) { wade(turns[k]); }
}` : ''}
/** Pull of bar and arms on a dot at x, t = time since the start (they fade in, so that the disc is not shaken). w = how much it is inside an arm right now. */
fn arms(x: vec3f, t: f32) -> vec4f {
  const BAR = ${ARMS.bar}; const TAN = ${Math.tan(ARMS.pitch)}; const INNER = ${ARMS.barPull * HALO * ARMS.bar ** 2 / (ARMS.bar ** 2 + HALO_CORE ** 2) / 2}; const MAIN = ${ARMS.main * HALO * Math.tan(ARMS.pitch) / 2}; const MINOR = ${ARMS.minor * HALO * Math.tan(ARMS.pitch) / 4};
  let a = dot(x, vec3f(${PLANE.e1})); let b = dot(x, vec3f(${PLANE.e2})); let h = dot(x, vec3f(${PLANE.axis})); let r = length(vec2f(a, b)) + 1e-4;
  let phase = atan2(b, a) - ${ARMS.turn} * t + log(max(r, BAR) / BAR) / TAN; let s = sin(2. * phase); let c = cos(2. * phase); var outward = 0.; var along = 0.; var inside = 0.;
  if (r < BAR) { let k = 2. * INNER * r / (BAR * BAR); outward = k * c; along = -k * s; inside = .6 * max(c, 0.) * max(c, 0.) * smoothstep(.05, .2, r); }
  else {
    let main = (MAIN + (INNER - MAIN) * exp((BAR - r) / .05)) * 2. / r * s; let minor = MINOR * 4. / r * sin(4. * phase) * smoothstep(BAR, BAR * 1.6, r); let edge = 1. - smoothstep(.85, 1.02, r);
    along = -(main + minor) * edge; outward = along / TAN; inside = max(exp(3. * (c - 1.)), ${ARMS.minor ? .7 : 0} * exp(-4. * (1. + c)) * smoothstep(.3, .45, r)) * edge;
  }
  let out = (a * vec3f(${PLANE.e1}) + b * vec3f(${PLANE.e2})) / r; let flat = clamp(t / select(8., 3., dials.age > 0.), 0., 1.) / (1. + h * h * 100.);
  return vec4f((out * outward + cross(vec3f(${PLANE.axis}), out) * along) * flat, inside / (1. + h * h * 900.));
}
/** Eases a disc dot back to a round orbit with the spin it started with. Dots of the round cloud (spin 0) are left alone. */
fn calm(x: vec3f, v: vec3f, spin: f32) -> vec3f {
  if (spin == 0.) { return vec3f(0); } let n = vec3f(${PLANE.axis}); let flat = x - n * dot(x, n); let r2 = dot(flat, flat);
  // young galaxy: gas falls together, cools, and keeps only its turning. That is what makes a round cloud flat. It begins as the halo does (gone)
  let cooling = select(1., 1. + 17. * (1. - smoothstep(${AGES.disc + 3.5}, ${AGES.disc + 7}, dials.age)), dials.age > 0.);
  return (cross(n, flat) * spin / (r2 + 1e-4) - v) * ${CALM} * cooling * select(1., .25, r2 < ${(ARMS.bar * 1.2) ** 2});   // gently in the bar, its orbits are long and thin
}
/** Everything but the pull of the other dots. Also lights a dot up while it is in an arm: that is where new stars shine. */
var<private> untied = 0.;   // 1 = so close to the black hole that only gravity and the gas around it count
fn galaxy(i: u32, x: vec3f, dt: f32) -> vec3f {
  let wave = arms(x, p[i].rho); p[i].heat += (wave.w - p[i].heat) * min(3. * dt, 1.);
  return wave.xyz * (1. - untied) + calm(x, p[i].vel, p[i].du) * (1. - dials.gone) * (1. - untied) + x * dials.thin - x * ${HALO} * (1. - dials.gone) / (dot(x, x) + ${HALO_CORE ** 2});
}
/** Lets bar and arms form before the first picture: 40 units of time in big steps, without the weak pull between the dots. The speed changes in the middle of each step (leapfrog), which is as exact as steps half as long. */
@compute @workgroup_size(64) fn settle(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } var a = p[id.x]; for (var k = 0; k < 25; k++) {
    a.pos += a.vel * .02; let wave = arms(a.pos, a.rho + .02); a.heat += (wave.w - a.heat) * .12;
    a.vel += (wave.xyz + calm(a.pos, a.vel, a.du) - a.pos * ${HALO} / (dot(a.pos, a.pos) + ${HALO_CORE ** 2})) * .04; a.pos += a.vel * .02; a.rho += .04;
  } p[id.x] = a;
}
/** The big bang, as long as ripples are small: each dot moves along its own line (Zeldovich 1970), the ball as a whole as an even ball does. Until the last time vel holds how far the ripples move it by today. */
@compute @workgroup_size(64) fn swell(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let way = p[id.x].vel; let even = (p[id.x].pos - way * dials.grown.x) / dials.ball.x; p[id.x].heat = -min(3. * dials.hot, 1.);   // in the fog nothing can be told apart: the whole sky glows. It cools as space grows, and matter is seen when it is too cold to shine
  p[id.x].pos = even * dials.ball.y + way * dials.grown.y; if (dials.swell == 2.) { p[id.x].vel = even * dials.ball.z + way * dials.grown.z; }
}
/** Radius of the edge of a black hole, from where not even light gets out: 2GM / c^2. */
fn edge(suns: f32) -> f32 { return 2. * dials.gravity * SUN * suns / ${LIGHT ** 2}.; }
/** The way back to where a star really is. Once it is there the shift is 0 and costs nothing any more. */
fn glide(shift: vec3f, dt: f32) -> vec3f { return select(vec3f(0.), shift * exp(-1.3 * dt), dot(shift, shift) > 1e-12); }
/** Star number id of those whose turn it is, when so many turns go round. In groups of 64, which lie together in memory. */
fn whose(id: u32, turns: u32, turn: f32) -> u32 { return (id / 64u * turns + u32(turn) - 1u) * 64u + id % 64u; }
/** Balls grow and shrink smoothly, and a star that was put somewhere else is seen to glide there: acc, otherwise unused by loose dots, only shifts where it is drawn. */
@compute @workgroup_size(64) fn ease(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let i = id.x; let away = any(p[i].acc != vec3f(0.)) || i == 0u; if (!away && i / 64u % ${SLICES}u != u32(dials.slice) - 1u) { return; }   // most stars just sit there: a look at one eighth of them is enough
  let dt = eye.dt * select(${SLICES}., 1., away); let b = body[i]; let soon = 1. - exp(-7. * dt); flow[i].w += (select(select(0., radius(i, b), b.mass > 0.), -2.598 * edge(b.suns), b.mass > 0. && b.host == -1.) - flow[i].w) * soon;
  if (dials.pit.x > 0. && i == 0u) { p[i].acc = vec3f(0.); return; }
  if (b.mass == 0.) { let host = u32(b.host); p[i].acc += (p[host].pos + p[host].acc - p[i].pos - p[i].acc) * soon; return; }   // sinks into the star that swallowed it
  if (away) { p[i].acc = glide(p[i].acc, dt); }
}
${LOOSE ? `/** How the worlds that do not shine are lit: by the star that is brightest there, and in whose shadow they are. Four places per star in flow, after the first N: where the light is seen from here and how big it is; its colour, how bright; where the thing is that casts a shadow and how big; the way most of the other light comes, how warm it gets here in kelvin. */
var<private> best: f32; var<private> lamp: u32; var<private> others: vec3f; var<private> dark: f32; var<private> between: vec4f;
fn shines(i: u32, j: u32) {
  let temp = body[j].temp; if (temp == 0. || j == i || body[j].mass == 0. || body[j].host == -1.) { return; } let d = spot[j].xyz - spot[i].xyz; let w = weight(body[j]);
  let flux = select(min(pow(w, 3.5), 1e6), .01, body[j].stage >= 7.) / dot(d, d); others += normalize(d) * flux; if (flux > best) { best = flux; lamp = j; }
}
fn covers(i: u32, j: u32, way: vec3f, far: f32) {
  let wide = abs(flow[j].w); if (j == i || j == lamp || body[j].mass == 0.) { return; } let d = spot[j].xyz - spot[i].xyz; let t = dot(d, way); if (t <= 0. || t >= far) { return; }
  let miss = length(d - way * t) - wide - flow[i].w; if (miss < 0. && wide / t > dark) { dark = wide / t; between = vec4f(d, wide); }
}
@compute @workgroup_size(64) fn shine(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let i = id.x; if (eye.lit > 0. && i / 64u % 8u != u32(eye.lit) - 1u) { return; } if (body[i].mass == 0. || body[i].temp > 0. || body[i].host == -1.) { return; } let x = spot[i].xyz;
  let o = turn(eye.cam, p[i].pos - middle()) + vec3f(0., 0., eye.dist); if (o.z < .002 || flow[i].w / o.z < .0012 || abs(o.x) > 1.6 * o.z + .02 || abs(o.y) > .7 * o.z + .02) { return; }   // too small to see, or beside the picture
  let home = cellOf(x); let bigs = min(atomicLoad(&head[${BIGS}]), ${MOST_BIG}); best = 0.; lamp = i; others = vec3f(0.); dark = 0.; between = vec4f(0.);
  for (var k = 0; k < bigs; k++) { shines(i, u32(atomicLoad(&head[${BIG0} + k]))); }
  for (var k = 0; k < 27; k++) { let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1; var left = ${CROWD}; for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0 && left > 0; j = next[j]) { left--; if (body[j].mass < ${BIG}. && all(cellOf(spot[j].xyz) == c)) { shines(i, u32(j)); } } }
  let at = ${N}u + i * 4u; if (lamp == i) { flow[at + 1u] = vec4f(0.); flow[at + 3u] = vec4f(0., 0., 0., 30.); return; }
  let d = spot[lamp].xyz - x; let far = length(d); let way = d / far;
  for (var k = 0; k < bigs; k++) { covers(i, u32(atomicLoad(&head[${BIG0} + k])), way, far); }
  for (var k = 0; k < 27; k++) { let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1; var left = ${CROWD}; for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0 && left > 0; j = next[j]) { left--; if (body[j].mass < ${BIG}. && all(cellOf(spot[j].xyz) == c)) { covers(i, u32(j), way, far); } } }
  let sun = best * ${AU ** 2}; let rest = others - way * best;   // 1 = as much light as the earth gets
  flow[at] = vec4f(d, abs(flow[lamp].w)); flow[at + 1u] = vec4f(glowing(body[lamp].temp), clamp(1. + .22 * log2(sun + .001) / 2., .35, 1.8)); flow[at + 2u] = between;   // the eye gets used to dim light
  flow[at + 3u] = vec4f(rest / best, 278. * pow(sun + length(rest) * ${AU ** 2}, .25));
}` : ''}
${LOOSE ? `@compute @workgroup_size(64) fn wipe(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${CELLS ** 3 * 4 + 2}) { atomicStore(&head[${CELL0}u + id.x], 0); } if (id.x < ${NEARBY}) { atomicStore(&head[${NEAR0}u + id.x], 0); } if (dials.stick >= .001 && id.x < ${BOXES ** 3 + 2}) { atomicStore(&head[${BOXES0}u + id.x], 0); } }
fn wideCell(x: vec3f) -> vec3i { return vec3i(floor(x / ${WIDTH})); }
fn wideBucket(c: vec3i) -> u32 { let u = vec3u(c); return ${NEAR0}u + (((u.x * 73856093u) ^ (u.y * 19349663u) ^ (u.z * 83492791u)) & ${NEARBY - 1}u); }
/** Adds every star to its cell, or a quarter of them in each step (dials.turn.y), at the place where it will be in the middle of the time that the field is used. Heavy ones pull on their own, a black hole with its mass below 0 to tell it apart, and its number instead of its place. */
@compute @workgroup_size(64) fn gather(@builtin(global_invocation_id) id: vec3u) {
  let i = select(id.x, whose(id.x, ${KICKS}u, dials.turn.y), dials.turn.y > 0.); if (i >= ${N}) { return; } let mass = body[i].mass; if (mass == 0.) { return; } let x = p[i].pos + select(vec3f(0.), p[i].vel * dials.dt * (${KICKS + .5} - dials.turn.y + 1.), dials.turn.y > 0. && dials.swell == 0.); let suns = body[i].suns; let hole = body[i].host == -1.;
  if (mass >= ${BIG}. || hole) { let k = atomicAdd(&head[${BIGS}], 1); if (k < ${MOST_BIG}) { atomicStore(&head[${BIG0} + k], i32(i)); atomicStore(&head[${NEAR0 + NEARBY}u + u32(k)], atomicExchange(&head[wideBucket(wideCell(x))], k + 1)); } }   // k + 1: 0 is the end
  if (mass >= ${HEAVY}. || hole) { let k = atomicAdd(&head[${SOURCES}], 1); if (k < ${ROOM}) { spot[${N} + k] = select(vec4f(x, suns), vec4f(f32(i), 0., 0., -suns), hole); } return; }
  let c = vec3u(clamp((x / ${SPAN} * .5 + .5) * ${CELLS}., vec3f(0.), vec3f(${CELLS - 1}.))); let at = ${CELL0}u + 4u * (c.x + ${CELLS}u * (c.y + ${CELLS}u * c.z)); let m = vec3i(round(x * suns * 1000.));
  atomicAdd(&head[at], i32(round(suns * 1000.))); atomicAdd(&head[at + 1u], m.x); atomicAdd(&head[at + 2u], m.y); atomicAdd(&head[at + 3u], m.z);
}
/** Where the middle of mass of every cell is, and how heavy it is. */
@compute @workgroup_size(64) fn list(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${CELLS ** 3}) { return; } let at = ${CELL0}u + 4u * id.x; let mass = f32(atomicLoad(&head[at])) / 1000.;
  let m = vec3f(f32(atomicLoad(&head[at + 1u])), f32(atomicLoad(&head[at + 2u])), f32(atomicLoad(&head[at + 3u]))); spot[${TREE}u + id.x] = vec4f(m / max(mass * 1000., 1.), mass);
}
${[1, 2, 3].map(k => `/** Eight cells make one of twice the width. */
@compute @workgroup_size(64) fn join${k}(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${LEVELS[k] ** 3}) { return; } let c = vec3u(id.x, id.x / ${LEVELS[k]}, id.x / ${LEVELS[k] ** 2}) % ${LEVELS[k]} * 2; var sum = vec4f(0.);
  for (var k = 0u; k < 8; k++) { let f = c + (vec3u(k, k >> 1, k >> 2) & vec3u(1)); let o = spot[${AT[k - 1]} + f.x + ${LEVELS[k - 1]} * (f.y + ${LEVELS[k - 1]} * f.z)]; sum += vec4f(o.xyz * o.w, o.w); }
  spot[${AT[k]} + id.x] = vec4f(sum.xyz / max(sum.w, 1e-9), sum.w);
}`).join('\n')}
fn pull(x: vec3f, o: vec4f) -> vec3f { let d = o.xyz - x; let f = inverseSqrt(dot(d, d) + SOFT); return d * (f * f * f * o.w); }
/** The pull at a corner: near cells one by one, the further away the wider the cells that are taken together (Barnes and Hut 1986). */
@compute @workgroup_size(64) fn field(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${NODES ** 3}) { return; } let n = vec3i(vec3u(id.x, id.x / ${NODES}, id.x / ${NODES ** 2}) % ${NODES}); let x = (vec3f(n) / ${CELLS / 2}. - 1.) * ${SPAN}; var g = vec3f(0.);
${LEVELS.map((w, k) => `  { let c = min(n / ${CELLS / w}, vec3i(${w - 1})); let low = ${w > 4 ? `max(c / 2 * 2 - 2, vec3i(0))` : 'vec3i(0)'}; let high = ${w > 4 ? `min(c / 2 * 2 + 3, vec3i(${w - 1}))` : `vec3i(${w - 1})`};
    for (var a = low.z; a <= high.z; a++) { for (var b = low.y; b <= high.y; b++) { for (var d = low.x; d <= high.x; d++) { ${k ? 'if (all(abs(vec3i(d, b, a) - c) <= vec3i(1))) { continue; } ' : ''}g += pull(x, spot[${AT[k]} + d + ${w} * (b + ${w} * a)]); } } } }`).join('\n')}
  spot[${FIELD}u + id.x] = vec4f(g, 0.);
}
/** The pull of all cells on something at x, read off between the eight corners around it. Outside of the cells: of the wide ones, one by one. */
fn cells(x: vec3f) -> vec3f {
  var g = vec3f(0.); if (any(abs(x) >= vec3f(${SPAN}))) { for (var k = 0; k < ${LEVELS[2] ** 3}; k++) { g += pull(x, spot[${AT[2]} + k]); } return g; }
  let q = (x / ${SPAN} + 1.) * ${CELLS / 2}.; let c = min(vec3u(q), vec3u(${CELLS - 1})); let f = q - vec3f(c); let at = ${FIELD}u + c.x + ${NODES}u * (c.y + ${NODES}u * c.z);
  for (var k = 0u; k < 8; k++) { let o = vec3u(k, k >> 1, k >> 2) & vec3u(1); let w = mix(1. - f, f, vec3f(o)); g += spot[at + o.x + ${NODES}u * (o.y + ${NODES}u * o.z)].xyz * (w.x * w.y * w.z); }
  return g;
}
/** The same for a hole that spins: up to half as big (Kerr). */
fn brink(b: Body) -> f32 { let full = edge(b.suns); let a = length(b.spin) * ${LIGHT * 2}. / (full * ${LIGHT ** 2}. + 1e-12); return full * .5 * (1. + sqrt(max(1. - a * a, 0.))); }
/** The pressure in the middle of a ball: its own weight, GM / radius. */
fn squeeze(b: Body) -> f32 { return dials.gravity * SUN * b.suns / pow(b.mass * M, 1. / 3.); }
/** The most spin something can have. A ball: any faster and its equator would fly off. A black hole: almost GM / c (Thorne 1974). */
fn fastest(b: Body) -> f32 { let pull = dials.gravity * SUN * b.suns; return select(.4 * sqrt(pull * size(b.mass)), .998 * pull / ${LIGHT}., b.host == -1.); }
var<private> me: f32; var<private> mine: f32; var<private> black: bool; var<private> torn: bool; var<private> grab: vec3f; var<private> drag: vec3f; var<private> sum: f32; var<private> heaviest: f32; var<private> goal: u32; var<private> rub: f32;
/** What a sticky star does with another one that is near, at d from it, with a gap between their surfaces: pull it in, slow down with it, and remember the heaviest it touches. A black hole does not stick, one has to cross its edge. Stars that a hole tears loose only rub against each other. */
fn meet(i: u32, j: u32, d: vec3f, gap: f32, reach: f32, suns: f32, hole: bool) {
  if (!hole) { let s = (1. - max(gap, 0.) / reach) * suns / (suns + mine); let dv = p[j].vel - p[i].vel; drag += dv * s; sum += s; if (torn) { rub += s * dot(dv, dv); return; } grab += d / (length(d) + 1e-6) * s; }
  let weight = select(suns, suns + 1e6, hole); if (gap < 0. && (weight > heaviest || (weight == heaviest && j < goal))) { heaviest = weight; goal = j; }   // into a hole rather than into any ball
}
/** The same with big ball number k: where it is and how big, then how heavy and which one, a hole with its mass below 0. */
fn meetBig(i: u32, k: u32, x: vec3f, wide: f32, reach: f32) {
  let o = spot[${BALLS}u + k * 2u]; let d = o.xyz - x; let far = o.w + reach + wide; if (dot(d, d) > far * far) { return; }
  let b = spot[${BALLS + 1}u + k * 2u]; let hole = b.x < 0.; let gap = length(d) + 1e-6 - o.w - select(wide, 0., hole); let j = u32(b.y); if (j == i || gap > reach || (hole && gap > 0.) || (black && !hole)) { return; } meet(i, j, d, gap, reach, abs(b.x), hole);
}
fn turnOf(i: u32) -> bool { return i / 64u % ${TURNS}u == u32(dials.turn.x); }
fn gridWide() -> f32 { return max(.04, ${REACH_OUT} * dials.stick); }
fn gridCell(x: vec3f) -> vec3i { return clamp(vec3i(floor(x / gridWide())) + ${BOXES / 2}, vec3i(0), vec3i(${BOXES - 1})); }   // whatever is further out counts for the cells at the edge
/** Enters every big ball in all cells from where a star smaller than BIG can feel it. */
@compute @workgroup_size(64) fn spread(@builtin(global_invocation_id) id: vec3u) {
  let k = id.x; if (k >= min(u32(atomicLoad(&head[${BIGS}])), ${MOST_BIG}u)) { return; } let j = u32(atomicLoad(&head[${BIG0}u + k])); let b = body[j]; let hole = b.host == -1.; let x = spot[j].xyz;
  let wide = select(size(b.mass), brink(b) * 1.08, hole); spot[${BALLS}u + k * 2u] = vec4f(x, wide); spot[${BALLS + 1}u + k * 2u] = vec4f(select(b.suns, -b.suns, hole), f32(j), 0., 0.);
  let far = wide + select(${REACH_OUT} * dials.stick + size(${BIG}.), 0., hole); let w = gridWide(); let low = gridCell(x - far); let high = gridCell(x + far);
  for (var c = low.z; c <= high.z; c++) { for (var b = low.y; b <= high.y; b++) { for (var a = low.x; a <= high.x; a++) {
    let cell = vec3i(a, b, c); let near = vec3f(cell - ${BOXES / 2}) * w; let d = max(max(near - x, x - near - w), vec3f(0.)); if (all(cell > vec3i(0)) && all(cell < vec3i(${BOXES - 1})) && dot(d, d) > far * far) { continue; }   // it only touches a corner of the box around it
    let at = atomicAdd(&head[${PLACES}], 1); if (at >= ${POOL - 1}) { return; } atomicStore(&head[${POOL0 + 1} + at], atomicExchange(&head[${BOXES0} + a + ${BOXES} * (b + ${BOXES} * c)], at + 1) * ${MOST_BIG} + i32(k));   // at + 1: 0 is the end
  } } }
}
/** Sorts the stars by bucket, so that neighbours lie side by side in memory: first how many there are gives each bucket its place, in \`next\` after the stars: where it begins and how many, */
@compute @workgroup_size(64) fn rank(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${BUCKETS}) { return; } let full = atomicLoad(&head[${FULL0}u + id.x]); var at = 0; if (full > 0) { at = atomicAdd(&head[${PLACES + 1}], full) * 4096 + min(full, 4095); } next[${N}u + id.x] = at;
}
/** then every star goes there: its position, and in one number which one it is and how many stars are in it, BIG for all that \`spread\` takes care of. */
@compute @workgroup_size(64) fn shelve(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let mass = body[id.x].mass; if (mass == 0.) { return; } let x = spot[id.x].xyz; let b = bucketOf(cellOf(x)); let left = atomicSub(&head[${FULL0}u + b], 1); if (left < 1) { return; }
  spot[${ROWS}u + (u32(next[${N}u + b]) >> 12u) + u32(left) - 1u] = vec4f(x, f32(id.x + ${2 ** 20}u * u32(select(min(mass, ${BIG}.), ${BIG}., body[id.x].host == -1.))));
}
/** Sticky stars grab what comes near, and pick the heaviest one they touch to fall into. */
fn cling(at: vec4f) {
  let x = at.xyz; let i = u32(at.w) % ${2 ** 20}u; let b = body[i]; if (dials.pit.x > 0. && (i == 0u || b.goal == 1.)) { return; }
  me = b.mass; mine = b.suns; black = b.host == -1.; torn = b.goal == -1.; grab = vec3f(0.); drag = vec3f(0.); rub = 0.; sum = 1.; heaviest = select(mine, mine + 1e6, black); goal = i; let wide = size(max(me, 1.)); let out = ${REACH_OUT} * dials.stick;
  if (me < ${BIG}. && !black) { let c = gridCell(x); for (var e = atomicLoad(&head[${BOXES0} + c.x + ${BOXES} * (c.y + ${BOXES} * c.z)]); e > 0;) { let o = atomicLoad(&head[${POOL0} + e]); meetBig(i, u32(o) % ${MOST_BIG}u, x, wide, out); e = o / ${MOST_BIG}; } }
  else { let around = wideCell(x); for (var k = 0; k < 27; k++) {
    let c = around + vec3i(k % 3, k / 3 % 3, k / 9) - 1; var left = ${MOST_BIG}; for (var b = atomicLoad(&head[wideBucket(c)]); b > 0 && left > 0; b = atomicLoad(&head[${NEAR0 + NEARBY}u + u32(b) - 1u])) { left--; if (all(wideCell(spot[${BALLS} + b * 2 - 2].xyz) == c)) { meetBig(i, u32(b) - 1u, x, wide, out); } }
  } }
  if (!black) {
    let home = cellOf(x); let reach = select(H * .6 * dials.stick, H, torn); let far = reach + wide + size(${BIG}.); var rows: array<u32, 27>; var cell: array<vec3i, 27>; var some = 0; var all = 0u;
    for (var k = 0; k < 27; k++) {
      let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1; let near = vec3f(c) * H; let off = max(max(near - x, x - near - H), vec3f(0.)); if (dot(off, off) > far * far) { continue; }
      let row = u32(next[${N}u + bucketOf(c)]); if (row != 0u) { rows[some] = row; cell[some] = c; some++; all += row & 4095u; }
    }
    let every = (all + ${LOOKS - 1}u) / ${LOOKS}u; var at = (bitcast<u32>(x.x) >> 2u) % max(every, 1u);   // in a crowd some of them will do, from all sides alike, others each time
    for (var k = 0; k < some;) {
      let full = rows[k] & 4095u; if (at >= full) { at -= full; k++; continue; } let o = spot[${ROWS}u + (rows[k] >> 12u) + at]; at += every;
      let d = o.xyz - x; let r2 = dot(d, d); if (r2 > far * far) { continue; } let which = u32(o.w); let mass = which >> 20u; let j = which % ${2 ** 20}u;
      let gap = sqrt(r2) + 1e-6 - wide - size(f32(mass)); if (gap > reach || mass >= ${BIG}u || j == i || any(cellOf(o.xyz) != cell[k])) { continue; } meet(i, j, d, gap, reach, body[j].suns, false);
    }
  }
  body[i].goal = select(select(0., -1., torn), f32(goal + 1u), goal != i); if (b.host < -1.) { body[i].goal = -1.; }
  let dt = dials.dt * spot[i].w * ${TURNS}.; if (torn) { p[i].heat += ${WARM} * rub / sum * dt; }
  let v = p[i].vel + grab / sqrt(sum) * ${HOLD} * dials.stick * dt + drag / sum * (1. - exp(-select(${SETTLE} * dials.stick, ${RUB}., torn) * dt)); p[i].vel = v * min(1., ${LIGHT * .98} / (length(v) + 1e-6));
}
var<workgroup> theirs: array<u32, ${TURNS * 256}>; var<workgroup> found: atomic<u32>; var<workgroup> taken: atomic<u32>;
/** Goes through the sorted stars, so that those worked on together have the same neighbours. First each group finds those in its part whose turn it is, then all help until they are done. */
@compute @workgroup_size(64) fn stick(@builtin(workgroup_id) id: vec3u, @builtin(local_invocation_index) me: u32) {
  let all = u32(atomicLoad(&head[${PLACES + 1}])); for (var k = me; k < ${TURNS * 256}u; k += 64u) { let at = id.x * ${TURNS * 256}u + k; if (at >= all) { break; } if (turnOf(u32(spot[${ROWS}u + at].w) % ${2 ** 20}u)) { theirs[atomicAdd(&found, 1u)] = at; } }
  workgroupBarrier(); let some = atomicLoad(&found); for (var k = 0u; k < ${TURNS * 256}u; k++) { let at = atomicAdd(&taken, 1u); if (at >= some) { break; } cling(spot[${ROWS}u + theirs[at]]); }
}
/** Is this the hole of the black hole button? */
fn pitted(i: u32) -> bool { return dials.pit.x > 0. && i == 0u; }
/** Pull of that hole on something at d from it with speed v, seen from it: exactly the orbits of Einstein's equations around a mass, in the time of someone far away, so that slower clocks are in it (Tejeda and Rosswog 2013). Then what its spin adds (Lense and Thirring 1918). */
fn fallen(d: vec3f, v: vec3f) -> vec3f {
  let gm = dials.gravity * SUN * body[0].suns; let rs = edge(body[0].suns); let r = max(length(d), 1.02 * rs); let e = d / r; let out = dot(v, e); let turning = max(dot(v, v) - out * out, 0.) / (r * r); let left = 1. - rs / r; let j = body[0].spin;
  return e * (-gm / (r * r) * left * left - 1.5 * rs * turning) + v * (rs * out / (r * r * left)) + (3. * cross(e, v) * dot(e, j) + cross(v, j)) * gm * ${2 / LIGHT ** 2} / (r * r * r);
}
/** Is star i in a cluster that is just passing the hole? Stars are so small that thin gas does not hold them up: only gravity counts, until they are strewn about. */
fn flying(i: u32) -> bool { return dials.prey.w > 0. && dials.prey.w < ${PREY.free} && i % ${PREY.one}u == u32(dials.pit.z) + 1u; }
/** Everything pulls, however far, as hard as it is heavy. */
@compute @workgroup_size(64) fn gravity(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let i = id.x; let x = spot[i].xyz; me = body[i].mass; body[i].goal = 0.; var dt = dials.dt; spot[i].w = 1.;
  if (me == 0.) { p[i].du = body[i].orbit; p[i].vel += galaxy(i, x, dt) * dt; return; }   // a swallowed star secretly stays on its own orbit, so that it can come back
  let pit = dials.pit.x > 0. && i != 0u; var law = vec3f(0.); var most = ${LIGHT * .98};
  black = body[i].host == -1.; var g = cells(x); var twist = vec3f(0.); let v = p[i].vel; var clock = 1.; torn = false; let sources = min(u32(atomicLoad(&head[${SOURCES}])), ${ROOM}u);
  for (var k = 0u; k < sources; k++) {
    let o = spot[${N}u + k]; if (o.w > 0.) { g += pull(x, o); continue; }
    let h = u32(o.x); if (h == i) { continue; }
    if (pit && h == 0u) {
      let y = x - spot[0].xyz; let r = length(y) + 1e-6; let rs = edge(body[0].suns); let w = v - p[0].vel; law = fallen(y, w); law = fallen(y, w + law * dt * .5); law = fallen(y, w + law * dt * .5);   // with the speed in the middle of the step, or orbits would slowly gain energy
      most *= sqrt(max(1. - rs / r, .02)); let tear = ${PIT.tear}. * rs; torn = torn || r < tear; untied = 1. - smoothstep(.8 * tear, 1.2 * tear, r); continue;
    }
    let d = spot[h].xyz - x; let r = length(d) + 1e-6; let rs = brink(body[h]); let near = max(r - rs, .1 * rs); g += d / r * -o.w / (near * near);   // close to a hole gravity is stronger than Newton's (Paczynski-Wiita): inside 3 rs no orbit is stable
    let out = max(r, 1.2 * rs); let e = -d / r; let j = body[h].spin * -o.w; twist += (3. * cross(e, v) * dot(e, j) + cross(v, j)) * ${2 / LIGHT ** 2} / (out * out * out);   // a hole that spins drags space around with it (Lense and Thirring 1918)
    clock *= sqrt(max(1. - rs / r, .01)); torn = torn || (!black && r < ${ROCHE} * pow(-o.w * SUN, 1. / 3.));                                // time runs slower there
  }
  if (torn && dials.stick >= .001 && turnOf(i)) { body[i].goal = -1.; }   // \`stick\` does the rest
  if (pit) {
    let caught = i % ${PREY.one}u == u32(dials.pit.z) + 1u && dials.prey.w > 0.;
    let y = x - spot[0].xyz; let r = length(y) + 1e-6; if (r < 1.06 * edge(body[0].suns)) { body[i].goal = 1.; }                    // over the edge
    if (caught) { p[i].heat = max(p[i].heat, 3.2 * exp(-.25 * dials.prey.w)); }   // the latest cluster glows for a while, or its stream would be lost among the others
    if (dials.pit.w > 0. && caught && body[i].goal == 0.) { let d = dials.prey.xyz - x; law += d * dials.pit.w / pow(dot(d, d) + ${(PREY.wide * .5) ** 2}, 1.5); }   // its own cluster holds it
  }
  spot[i].w = clock; dt *= clock;
  twist *= SUN * dials.gravity; twist *= min(1., length(g) * SUN * dials.gravity / (length(twist) + 1e-9));
  p[i].vel += (g * SUN * dials.gravity + twist + law + galaxy(i, x, dt)) * dt;
  p[i].vel *= min(1., most / (length(p[i].vel) + 1e-6));   // nothing is faster than light
  if (me > 1.) { let b = body[i]; let top = fastest(b); let s = length(b.spin); if (s > top) { body[i].spin = b.spin * top / s; } }   // what is too much gets flung off
}
/** The spin a star is born with: mostly the way the disc turns, each a bit tilted, and none as fast as it could. */
fn start(i: u32) -> vec3f {
  let tilt = vec3f(own(i + 31u), own(i + 977u), own(i + 5003u)) - .5; return normalize(vec3f(${PLANE.axis}) + tilt) * (.1 + .5 * own(i + 211u)) * ${.4 * Math.sqrt(.05 / N * size(1))};
}
/** What star i is made of when it is born: the sun, Jupiter, an icy moon, the earth, the core of a planet, a carbon world. */
fn recipe(i: u32) -> array<vec4f, 2> {
  switch kind(i) {
    case 1: { return array(vec4f(.740, .240, .005, .010), vec4f(.002, .001, .001, .001)); }
    case 2: { return array(vec4f(.070, .000, .030, .680), vec4f(.000, .080, .080, .060)); }
    case 3: { return array(vec4f(.001, .000, .009, .330), vec4f(.000, .150, .160, .350)); }
    case 4: { return array(vec4f(.000, .000, .000, .100), vec4f(.000, .060, .070, .770)); }
    case 5: { return array(vec4f(.000, .000, .600, .100), vec4f(.000, .000, .150, .150)); }
    default: { return array(vec4f(.714, .271, .003, .006), vec4f(.002, .001, .001, .002)); }
  }
}
fn newborn(i: u32, done: f32) { let a = recipe(i); let b = body[i]; body[i] = Body(1., 0., 0., b.orbit, start(i), b.angle, a[0], a[1], birth(i), 0., done, 0.); }
@compute @workgroup_size(64) fn wind(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${N}) { newborn(id.x, own(id.x + 90001u)); let w = birth(id.x); if (w >= .5 && own(id.x + 41003u) < .09) { let f = clamp(.1 + .02 * w, .1, .5); body[id.x].stage = 2.; body[id.x].light += vec4f(-f, f, 0., 0.); } } }   // for the last eleventh of its life a star fuses helium: so many of them are that old when you arrive
fn ball(u: vec2f) -> vec3f { let z = 2. * u.x - 1.; return vec3f(sqrt(1. - z * z) * vec2f(cos(6.2831853 * u.y), sin(6.2831853 * u.y)), z); }   // a point on it, all are as likely
/** The galaxy before its first step. next says how far out each star is and, in the last bit, whether it belongs to the disc (0) or to the round cloud, whose orbits lie in all directions (see galaxies.ts). It starts on a circular orbit, as fast as the mass inside of it demands, and a little off. dials.turn.w: other numbers for every visit. */
@compute @workgroup_size(64) fn born(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let i = id.x; let seed = u32(dials.turn.w); let r = bitcast<f32>(next[i]); let disc = (next[i] & 1) == 0; let n = vec3f(${PLANE.axis}); let u = chance(i, seed); let off = vec3f(bell(chance(i, seed + 1u)).xy, bell(chance(i, seed + 2u)).x);
  var x = ball(u.xy) * r; var spin = ball(chance(i, seed + 3u).xy); if (disc) { let a = 6.2831853 * u.x; x = r * (cos(a) * vec3f(${PLANE.e1}) + sin(a) * vec3f(${PLANE.e2})) + n * bell(u.zyx).x * .011; spin = n; }
  let speed = r * sqrt(${HALO} / (r * r + ${HALO_CORE ** 2}) + ${OWN} * f32(i) / ${N}. / pow(r * r + SOFT, 1.5)); let orbit = select(0., r * speed, disc);   // orbit: spin that a disc dot returns to
  p[i] = P(x, 0., (normalize(cross(spin, x)) + off * ${WOBBLE}) * speed, 0., vec3f(0.), orbit); body[i].orbit = orbit; body[i].angle = 0.;
}
/** Right after the big bang: nothing but hydrogen and helium, as much as is measured in the oldest gas. Every dot weighs the same, most of that is dark matter. spot holds its place on an even grid, then the ripples, see galaxies.ts. dials.ball: how the ball and its ripples are at the beginning, and how long the arms have to wait. */
@compute @workgroup_size(64) fn fog(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${N}) {
  let shake = (chance(id.x, u32(dials.turn.w)) - .5) * ${.8 * GRID.step(N)}; let q = spot[id.x].xyz + shake.x * vec3f(${GRID.x1}) + shake.y * vec3f(${GRID.x2}) + shake.z * cross(vec3f(${GRID.x1}), vec3f(${GRID.x2})); var push = vec3f(0.);
  for (var k = ${N}u; k < ${N + 2 * GRID.waves}u; k += 2u) { let way = spot[k]; let much = spot[k + 1u]; push += way.xyz * (much.x * sin(way.w * dot(q, way.xyz) + much.y)); }
  p[id.x] = P(q * dials.ball.x + push * dials.ball.y, -dials.ball.z, push, -1., vec3f(0.), body[id.x].orbit);   // vel: how far the ripples move it by today, see swell
  newborn(id.x, 0.); body[id.x].light = vec4f(.755, .245, 0., 0.); body[id.x].suns = M / SUN; body[id.x].heavy = vec4f(0.); body[id.x].stage = 9.;
} }
/** gravity and integrate in one go, for a galaxy in which nothing sticks, falls or tears: then only the cells, the halo and the arms pull, and what water does. dials.turn.z: whose turn it is to be pulled, four times as hard, 0 = everybody's. */
@compute @workgroup_size(64) fn drift(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let i = id.x; let dt = dials.dt; let x = p[i].pos; var v = p[i].vel; let turn = dials.turn.z;
  if (turn == 0. || i / 64u % ${KICKS}u == u32(turn) - 1u) {
    let t = dt * select(1., ${KICKS}., turn > 0.); var g = cells(x) * SUN * dials.gravity + galaxy(i, x, t); if (dials.wet > 0.) { g += flow[i].xyz * dials.wet; }
    v += g * t; v *= min(1., ${LIGHT * .98} / (length(v) + 1e-6)); p[i].vel = v;
  }
  p[i].pos = x + v * dt; p[i].rho += dt; if (eye.slice > 0. && any(p[i].acc != vec3f(0.))) { p[i].acc = glide(p[i].acc, eye.dt); } spinning(i, dt);
}
/** What the camera looks at. */
fn middle() -> vec3f { return mix(p[u32(eye.start)].pos, p[u32(eye.goal)].pos, eye.part) * eye.pull + eye.pan; }
/** Turns a star around itself, if it can be seen that big: more than about 4 pixels across. Reading all of them just for that would take longer than moving them. */
fn spinning(i: u32, dt: f32) {
  if (dials.stick < .001 && eye.dist > ${size(1) * 2.6 / .0015}) { return; } let far = max(distance(p[i].pos, middle()) - eye.dist, .5 * eye.dist); if (abs(flow[i].w) < .003 * far) { return; }   // far: at least so far from the camera. Closer than half way to the middle nothing is drawn
  let b = body[i]; let wide = size(max(b.mass, 1.)); body[i].angle = (b.angle + length(b.spin) / (.4 * wide * wide) * dt) % 6.2831853;   // the same spin turns a small ball faster than a big one, like a skater pulling in the arms
}
/** gravity and integrate in one go, for the galaxy with the black hole of the button while nothing sticks. The gas near the hole then gets its turn in gas. spot.w: 0 = swallowed, so that nobody has to look it up in the far bigger body. */
@compute @workgroup_size(64) fn whirl(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let i = id.x; let dt = dials.dt; var x = p[i].pos; var v = p[i].vel; var there = spot[i].w > 0.; let rs = edge(body[0].suns); let tear = ${PIT.tear}. * rs; let fly = flying(i);
  if (!there) { v += galaxy(i, x, dt) * dt; p[i].acc -= v * dt; }   // a swallowed star secretly stays on its own orbit, but is not seen there
  else {
    var law = cells(x) * SUN * dials.gravity; var most = ${LIGHT * .98};
    if (i > 0u) {
      let y = x - p[0].pos; let r = length(y) + 1e-6; let w = v - p[0].vel; var f = fallen(y, w); f = fallen(y, w + f * dt * .5); law += fallen(y, w + f * dt * .5);   // with the speed in the middle of the step, or orbits would slowly gain energy
      most *= sqrt(max(1. - rs / r, .02)); untied = 1. - smoothstep(.8 * tear, 1.2 * tear, r); if (r < 1.06 * rs) { body[i].goal = 1.; there = false; }   // over the edge: fall adds it to the hole within eight steps
      if (i % ${PREY.one}u == u32(dials.pit.z) + 1u && dials.prey.w > 0.) {
        p[i].heat = max(p[i].heat, 3.2 * exp(-.25 * dials.prey.w));   // the latest cluster glows for a while, or its stream would be lost among the others
        if (dials.pit.w > 0. && there) { let d = dials.prey.xyz - x; law += d * dials.pit.w / pow(dot(d, d) + ${(PREY.wide * .5) ** 2}, 1.5); }   // its own cluster holds it
      }
    }
    v += (law + galaxy(i, x, dt)) * dt; v *= min(1., most / (length(v) + 1e-6)); if (dials.wet > 0.) { v += flow[i].xyz * dials.wet * dt; }   // nothing is faster than light
  }
  x += v * dt; p[i].vel = v; p[i].pos = x; p[i].rho += dt; spot[i] = vec4f(x, f32(there)); if (!there || i == 0u) { return; }
  let r = distance(x, p[0].pos);
  if (r < tear + 1.8 * H && !fly) {   // gas: the lot decides who stands for its cell in this step
    let at = gasCell(cellOf(x)); atomicAdd(&head[at], 1); let ticket = i32(((lot(i, u32(dials.chase.w)) >> 21u) << 20u) | i); atomicMax(&head[at + 2u], min(ticket, atomicMax(&head[at + 1u], ticket)));   // the highest ticket, then the second highest: whoever loses the first place tries for the second
    if (r < tear && (i & 1u) == (u32(dials.chase.w) & 1u)) { count[${WHO}u + u32(atomicAdd(&head[${NEAR0 - 1}], 1))] = i; }
  }
  if (dials.close > 0.) {   // only what is close to the camera is seen turning, and only worlds there get light: from what is near them
    let look = mix(p[u32(eye.start)].pos, p[u32(eye.goal)].pos, eye.part) * eye.pull + eye.pan; let o = turn(eye.cam, x - look) + vec3f(0., 0., eye.dist); const ROUND = 4. * H + .02;
    if (o.z > -ROUND && o.z < ${1.5 * size(1) / .0012} + ROUND && abs(o.x) < 1.6 * o.z + 3. * ROUND && abs(o.y) < .7 * o.z + 2. * ROUND) {
      body[i].angle = (body[i].angle + length(body[i].spin) / (.4 * size(1.) * size(1.)) * dt) % 6.2831853; if (dials.wet == 0.) { next[i] = atomicExchange(&head[bucketOf(cellOf(x))], i32(i)); }
    }
  }
}
fn gasCell(c: vec3i) -> u32 { let u = vec3u(c) & vec3u(${GAS - 1}u); return ${GAS0}u + ${GAS_CELL}u * (u.x + ${GAS}u * (u.y + ${GAS}u * u.z)); }
/** A random whole number for star i, another one in each step. */
fn lot(i: u32, k: u32) -> u32 { var h = i * 0x9e3779b9u + k * 0x85ebca6bu; h = (h ^ (h >> 15u)) * 0x2c1b3c6du; h = (h ^ (h >> 12u)) * 0x297a2d39u; return h ^ (h >> 15u); }
/** Copies those picked from each cell of gas next to each other, where they are quick to read: place, how many each stands for (0 = nobody), speed, how crowded it is there. Then empties the cell. */
@compute @workgroup_size(64) fn pick(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${GAS ** 3}) { return; } let at = ${GAS0}u + ${GAS_CELL}u * id.x; var to = ${PICKS * 2}u * id.x; near[to] = vec4u(0u); let full = atomicLoad(&head[at]); if (full == 0) { return; } atomicStore(&head[at], 0);
  for (var k = 0u; k < ${PICKS}u; k++) {
    let ticket = atomicExchange(&head[at + 1u + k], 0); if (ticket == 0) { near[to] = vec4u(0u); return; } let j = u32(ticket) & 0xfffffu; near[to] = vec4u(bitcast<vec3u>(spot[j].xyz), bitcast<u32>(f32(full))); near[to + 1u] = vec4u(bitcast<vec3u>(p[j].vel), bitcast<u32>(max(f32(count[j]) / 256., 1.)));
    to += 2u;
  }
}
/** Gas next to gas, the two forces of Navier and Stokes: it takes over the speed of what is around it (viscosity, which also heats it) and is pushed away from where it is crowded (pressure). A few of every cell around it count for all, so that no side counts for more. Half of the stars in each step, twice as hard. */
@compute @workgroup_size(64) fn gas(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= u32(atomicLoad(&head[${NEAR0 - 1}]))) { return; } let i = count[${WHO}u + id.x]; let x = spot[i].xyz; let v = p[i].vel; let home = cellOf(x); let part = x / H - vec3f(home); let packed = max(f32(count[i]) / 256., 1.);
  var sum = 1.; var drag = vec3f(0.); var press = vec3f(0.); var rub = 0.; let far = distance(x, p[0].pos); let dt = dials.dt * 2.;
  for (var k = 0; k < 27; k++) {
    let c = vec3i(k % 3, k / 3 % 3, k / 9) - 1; let off = select(select(vec3f(0.), 1. - part, c > vec3i(0)), part, c < vec3i(0)); if (dot(off, off) >= 1.) { continue; }   // out of reach
    let at = (gasCell(home + c) - ${GAS0}u) / ${GAS_CELL}u * ${PICKS * 2}u;
    let full = bitcast<f32>(near[at].w); if (full == 0.) { continue; } let some = select(1u, 2u, full > 1. && (k % 2 == 1 || full < 8.)); let all = full / f32(some);   // two from its own cell, from those across an edge and where there are few, one from the others
    for (var n = 0u; n < some; n++) {
      let to = at + 2u * n; let d = bitcast<vec3f>(near[to].xyz) - x; let r = length(d) + 1e-9; if (r >= H || r < 2e-9) { continue; }
      // all: how many stars this one stands for. Divided by how crowded it is on both sides, and along the line between them, so that whatever speed or turning one gets the other one loses (Monaghan 1992)
      let o = near[to + 1u]; let dv = bitcast<vec3f>(o.xyz) - v; let s = (1. - r / H) * all; sum += s;
      let fair = 2. / (packed + bitcast<f32>(o.w)); let along = dot(dv, d) / r; drag += d / r * along * s * fair * ${PIT.thick}; rub += s * fair * along * along * ${PIT.thick}; press -= d / r * all * fair;
    }
  }
  count[i] = u32(sum * 256.);
  let to = v + press * ${PIT.warm ** 2} / H * dials.gravity * SUN * body[0].suns / far * (1. + .5 * min(p[i].heat, 4.)) * dt + drag * (1. - exp(-${RUB}. * dt)); p[i].heat += ${PIT.glow} * rub * dt;
  p[i].vel = to * min(1., ${LIGHT * .98} * sqrt(max(1. - edge(body[0].suns) / far, .02)) / (length(to) + 1e-6));
}
/** Every star that is heavy enough presses light elements together into heavier ones, and shines from it. The masses it takes, how long it lasts and how hot that makes it are those of real stars. */
@compute @workgroup_size(64) fn burn(@builtin(global_invocation_id) id: vec3u) {
  let i = whose(id.x, ${SLICES}u, dials.slice); if (i >= ${N}) { return; } var b = body[i]; let still = dials.stick < .001 && dials.pit.x == 0.;
  if (still && (b.mass != 1. || b.host < 0.)) { p[i].du = b.orbit; newborn(i, own(i + 90001u)); return; } if (b.mass == 0. || b.host == -1.) { return; }   // the first: as in fall, which is left out while nothing sticks
  let w = weight(b); let dt = dials.dt * ${SLICES}. * select(spot[i].w, 1., still) * select(1., sqrt(max(1. - edge(body[0].suns) / max(distance(spot[i].xyz, spot[0].xyz), 1e-6), .01)), dials.pit.x > 0.);   // close to the hole they age more slowly
  let life = max(${LIFE} * 182. * pow(max(w, .01), -2.5), ${LIFE} * .055); let was = b.stage; var boom = false; let most = select(.08, ${.08 * SLICES}, dials.stick >= .001 || dials.wet > 0. || dials.age > 0.);   // the sun: 10 billion years, the heaviest: 3 million. most: so much of a stage passes in one turn at the most, or the last ones before an explosion would be over at once
  switch i32(b.stage) {
    case 0: { if (w >= .08 && b.light.x > .2) { b.stage = 1.; b.done = select(0., b.done, b.mass == 1.); } else if (w >= .5 && b.light.y > .2) { b.stage = 2.; } else if (w >= 8. && b.light.z > .02) { b.stage = 3.; } }              // below that it never gets hot enough: a planet or a brown dwarf
    case 1: { let k = min(dt / life, most); b.done += k; let f = min(b.light.x, k * clamp(.1 + .02 * w, .1, .5)); b.light += vec4f(-f, f, 0., 0.); if (b.done >= 1. || b.light.x < .02) { b.stage = select(7., 2., w >= .45); } }                     // 4 H -> He
    case 2: { let k = min(dt / (life * .1), most); b.done += k; let f = min(b.light.y, k * .3); b.light += vec4f(0., -f, .45 * f, .55 * f); if (b.done >= 1.) { b.stage = select(7., 3., w >= 8.); } }   // 3 He -> C, C + He -> O
    case 3: { let k = min(dt / (life * .002), most); b.done += k; let f = b.light.z * k; b.light.z -= f; b.heavy += vec4f(.6, .4, 0., 0.) * f; if (b.done >= 1.) { b.stage = 4.; } }                      // C + C -> Ne, Mg
    case 4: { let k = min(dt / (life * .001), most); b.done += k; let f = b.heavy.x * k; b.heavy += vec4f(-1., .5, 0., 0.) * f; b.light.w += .5 * f; if (b.done >= 1.) { b.stage = 5.; } }                    // Ne -> O, Mg
    case 5: { let k = min(dt / (life * .001), most); b.done += k; let f = b.light.w * k * .6; b.light.w -= f; b.heavy.z += f; if (b.done >= 1.) { b.stage = 6.; } }                                          // O + O -> Si
    case 6: { let k = min(dt / (life * .001), most); b.done += k; let f = b.heavy.z * k; b.heavy += vec4f(0., 0., -1., 1.) * f; if (b.done >= 1.) { boom = true; } }                                       // Si -> Fe. Iron gives no more heat: nothing holds the star up
    case 7: { b.done += dt / 20.; if (b.light.x > .3 && b.mass > 1.) { b.stage = 1.; } else if (w > 1.44) { b.light *= .1; b.heavy = vec4f(.02, .03, .2, .65); boom = true; } }                               // above 1.44 suns a white dwarf explodes and leaves mostly iron (Chandrasekhar)
    case 8: { b.done += dt / 20.; }
    default: {
      b.done += dt / 2.; if (dials.age == 0.) { break; }
      let c = vec3u(clamp((p[i].pos / ${SPAN} * .5 + .5) * ${CELLS}., vec3f(0.), vec3f(${CELLS - 1}.))); let crowd = spot[${TREE}u + c.x + ${CELLS}u * (c.y + ${CELLS}u * c.z)].w; let luck = own(i + 70001u);
      if (kind(i) == 0) { if (dials.age > ${AGES.stars} + luck * .8 && (crowd > 25. || dials.age > ${AGES.disc} + 2. * luck)) { b.suns = birth(i); b.stage = 0.; b.done = 0.; } }   // where enough of it has fallen together a star lights up, from hydrogen and helium alone
      else if (dials.age > ${AGES.disc} + 3. * luck) { let a = recipe(i); b.light = a[0]; b.heavy = a[1]; b.suns = birth(i); b.stage = 0.; b.done = 0.; }                             // worlds need the carbon, oxygen and iron that the first stars made
    }
  }
  if (b.stage != was) { b.done = select(0., b.done, was == 0.); if (b.stage == 7.) { b.suns = min(.1 * w + .45, 1.35) * pow(b.mass, 2. / 3.); } }   // its outer layers drift off, the core is left
  if (boom) {   // supernova: what it made flies out into space, for the next stars and planets
    if (squeeze(b) > ${HOLDS * .4}) { b.host = -1.; } else { b.stage = select(8., 9., was == 7.); b.done = 0.; b.suns = select(1.4, birth(i), was == 7.); p[i].heat = 40.; if (b.mass > 1.) { b.mass = 1.; b.host = -9.; } }
  } else if (b.stage >= 7. && (dials.age == 0. || b.stage < 9.) && b.mass == 1. && b.done >= 1. && p[i].heat > .6 && p[i].heat < 1.1) {   // an arm of the galaxy presses fresh gas together with what was left of old stars: a new one is born
    let a = recipe(i); let old = .02; b.light = mix(a[0], b.light, old); b.heavy = mix(a[1], b.heavy, old); b.suns = birth(i); b.stage = 0.; b.done = 0.;
  }
  let stage = i32(b.stage); b.temp = 0.; if (stage == 1) { b.temp = clamp(5772. * pow(w, .505), 2600., 45000.); } else if (stage >= 2 && stage <= 6) { b.temp = 3600.; } else if (stage == 7) { b.temp = mix(30000., 4500., min(b.done, 1.)); } else if (stage == 8) { b.temp = 60000.; }
  body[i].host = b.host; body[i].mass = b.mass; body[i].light = b.light; body[i].heavy = b.heavy; body[i].suns = b.suns; body[i].stage = b.stage; body[i].done = b.done; body[i].temp = b.temp;
  if (eye.slice > 0.) { flow[i].w += (radius(i, b) - flow[i].w) * (1. - exp(-${7 * SLICES}. * eye.dt)); }   // does what ease does, which is left out in a calm galaxy
}
/** Three random numbers for star i, others for every k (pcg3d, Jarzynski and Olano 2020). In whole numbers, so that they stay random however long it runs. */
fn chance(i: u32, k: u32) -> vec3f { var v = vec3u(i, k, 77003u) * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> vec3u(16u); v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return vec3f(v >> vec3u(8u)) / 16777216.; }
fn bell(u: vec3f) -> vec3f { let a = sqrt(-2. * log(max(u.x, 1e-6))); return vec3f(a * cos(6.2832 * u.y), a * sin(6.2832 * u.y), sqrt(3.) * (2. * u.z - 1.)); }
/** The black hole button: star 0 in the middle becomes the hole. All the others stay where they are and go on as they were, as much faster as it takes to go round it. */
@compute @workgroup_size(64) fn dig(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let i = id.x; const HOLE = ${PIT.pull / .05 * SUNS}; let gm = dials.gravity * SUN * HOLE; let rs = edge(HOLE); spot[i].w = 1.;
  if (i == 0u) { newborn(0u, 0.); p[0].pos = vec3f(0.); p[0].vel = vec3f(0.); p[0].acc = vec3f(0.); p[0].du = 0.; p[0].heat = 0.; body[0].host = -1.; body[0].suns = HOLE; body[0].stage = 0.; body[0].temp = 0.; body[0].spin = vec3f(${PLANE.axis}) * ${PIT.spin} * gm / ${LIGHT}.; return; }
  if (body[i].mass == 0. && body[i].host == 0.) { newborn(i, own(i + 90001u)); }
  let x = p[i].pos; let r = max(length(x), 1.6 * rs); let halo = ${HALO} * r / (r * r + ${HALO_CORE ** 2}); let left = 1. - rs / r; let was = sqrt(halo * r); let now = r * sqrt((gm / (r * r) * left * left + halo) / (r - 1.5 * rs));
  let n = vec3f(${PLANE.axis}); var way = p[i].vel - x * dot(x, p[i].vel) / max(dot(x, x), 1e-9); if (p[i].du != 0.) { way = cross(n, x); } let round = way / (length(way) + 1e-9) * now;
  p[i].vel = round + (p[i].vel * now / was - round) * ${PIT.odd}; p[i].vel *= min(1., .9 * ${LIGHT}. * sqrt(left) / (length(p[i].vel) + 1e-9)); if (p[i].du != 0.) { p[i].du = dot(cross(x, p[i].vel), vec3f(${PLANE.axis})); }
}
/** A star cluster sets out towards the hole, out of stars from all over the galaxy and some that were swallowed before. */
@compute @workgroup_size(64) fn lure(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let i = id.x; if (i == 0u || i % ${PREY.one}u != u32(dials.pit.z) + 1u || body[i].mass > 1.) { return; }
  let shot = 100u + u32(dials.pit.x * 4096.); let out = normalize(bell(chance(i, shot)) + 1e-5) * ${PREY.wide} * pow(chance(i, shot + 1u).x, .45);
  newborn(i, own(i + 90001u)); p[i].pos = dials.prey.xyz + out; p[i].vel = dials.chase.xyz + bell(chance(i, shot + 2u)) * ${Math.sqrt(PREY.pull / PREY.wide) * .45}; p[i].acc = vec3f(1e-5); p[i].du = 0.; p[i].heat = 0.; spot[i].w = 1.;
}
@compute @workgroup_size(64) fn home(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let i = id.x; let orbit = body[i].orbit; let l2 = orbit * orbit; let r = select(sqrt((l2 + sqrt(l2 * l2 + ${4 * HALO * HALO_CORE ** 2} * l2)) / ${2 * HALO}), .1 + .3 * own(i), orbit == 0.);
  let x = p[i].pos; if (abs(length(x) - r) < .25 && length(p[i].vel) < 1.) { return; }
  let a = own(i + 17u) * 6.2832; let n = select(vec3f(${PLANE.axis}), normalize(vec3f(own(i + 31u), own(i + 977u), own(i + 5003u)) - .5), orbit == 0.); let e = normalize(cross(n, vec3f(.31, .2, .93))); let out = e * cos(a) + cross(n, e) * sin(a);
  let place = out * r + n * (own(i + 401u) - .5) * .03; p[i].acc += x - place; p[i].pos = place; p[i].vel = cross(n, out) * r * sqrt(${HALO} / (r * r + ${HALO_CORE ** 2}));   // acc: it is seen to glide there
}
/** Stars that touch become one. A star falls in only if the other one is not about to fall somewhere itself: it leaves its mass, speed, place, orbit and spin, seen from the other one, for grow. Hitting off-centre makes the other one turn, so no turning is ever lost. With no stickiness everything comes apart again. */
@compute @workgroup_size(64) fn fall(@builtin(global_invocation_id) id: vec3u) {
  let eighth = dials.stick < .001 && dials.pit.x > 0.; let i = select(id.x, whose(id.x, ${SLICES}u, dials.slice), eighth); if (i >= ${N}) { return; } let b = body[i];   // with the button's hole it can wait: see whirl
  if (dials.stick < .001 && dials.pit.x > 0. && (i == 0u || (b.mass == 0. && b.host == 0.))) { return; }   // the hole stays, and nothing comes out of it
  if (dials.stick < .001 && (dials.pit.x == 0. || b.goal != 1.)) { if (b.mass != 1. || b.host < 0.) { p[i].du = b.orbit; newborn(i, own(i + 90001u)); } return; }
  if (b.mass == 0.) {
    let host = u32(b.host); let h = body[host]; if (h.mass == 0.) { body[i].host = h.host; return; } if (h.mass > 1. || pitted(host)) { return; }   // still in there
    let side = vec3f(own(i), own(i + 7919u), own(i + 104729u)) - .5; p[i].pos = p[host].pos + side * .03; p[i].vel = p[host].vel + side * .1; p[i].acc = vec3f(1e-5); p[i].du = 0.;
    if (p[host].heat > 8.) { let out = normalize(side + 1e-5); p[i].pos = p[host].pos + out * .03; p[i].vel = p[host].vel + out * (.3 + .5 * own(i + 401u)); p[i].heat = 12.; }   // it exploded
    body[i].spin = start(i); body[i].light = h.light; body[i].heavy = h.heavy; body[i].suns = birth(i); body[i].stage = 0.; body[i].done = 0.; body[i].goal = -1.; body[i].mass = 1.; return;   // its ball was torn apart: it is a star of its own again
  }
  if (b.goal < 0.) { if (b.mass > 1.) { body[i].mass = 1.; body[i].host = -9.; body[i].spin = start(i); body[i].suns = birth(i); p[i].du = 0.; } else if (b.host < -1.) { body[i].host = select(b.host + 1., 0., b.host == -2.); } return; }
  if (b.goal == 0.) { if (b.host >= 0. && squeeze(b) > ${HOLDS}) { body[i].host = -1.; p[i].acc += 1e-5; } return; }   // too heavy for its own pressure: it collapses
  let host = u32(b.goal) - 1u; if (body[host].goal != 0.) { return; } let at = ${FALL0}u + 20u * host; let part = b.suns / body[host].suns; let k = part * 65536. * grain(host);   // weighed against the other one, so that both rocks and giants add up exactly
  let v = vec3i(round((p[i].vel - p[host].vel) * k)); let x = vec3i(round((p[i].pos - p[host].pos) * k)); atomicAdd(&head[at], i32(b.mass)); atomicAdd(&head[at + 7u], i32(round((p[i].du - p[host].du) * k)));
  atomicAdd(&head[at + 1u], v.x); atomicAdd(&head[at + 2u], v.y); atomicAdd(&head[at + 3u], v.z); atomicAdd(&head[at + 4u], x.x); atomicAdd(&head[at + 5u], x.y); atomicAdd(&head[at + 6u], x.z);
  let s = vec3i(round((b.spin - body[host].spin + cross(p[i].pos - p[host].pos, p[i].vel - p[host].vel)) * k * 16.)); atomicAdd(&head[at + 8u], s.x); atomicAdd(&head[at + 9u], s.y); atomicAdd(&head[at + 10u], s.z);
  let fine = part * 1048576. * grain(host); let a = vec4i(round(b.light * fine)); let c = vec4i(round(b.heavy * fine)); atomicAdd(&head[at + 11u], i32(round(fine))); for (var e = 0u; e < 4u; e++) { atomicAdd(&head[at + 12u + e], a[e]); atomicAdd(&head[at + 16u + e], c[e]); }
  body[i].mass = 0.; body[i].host = f32(host); p[i].acc += 1e-5; if (eighth) { spot[i].w = 0.; p[i].du = b.orbit; }   // acc: not 0, so that ease looks after it in every step
}
/** The hole of the button is so heavy that a single star would be rounded away: there it is counted in finer steps. */
fn grain(host: u32) -> f32 { return select(1., 512., body[host].suns > ${2 * SUNS}); }
fn take(at: u32) -> f32 { return f32(atomicExchange(&head[at], 0)); }
@compute @workgroup_size(64) fn grow(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let at = ${FALL0}u + 20u * id.x; if (atomicLoad(&head[at]) == 0) { return; } body[id.x].mass += take(at); let steps = grain(id.x); let more = 1. + take(at + 11u) / (1048576. * steps); let k = 1. / (65536. * more * steps);
  let v = vec3f(take(at + 1u), take(at + 2u), take(at + 3u)) * k; p[id.x].vel += v; let x = vec3f(take(at + 4u), take(at + 5u), take(at + 6u)) * k; p[id.x].pos += x; p[id.x].acc -= x; p[id.x].du += take(at + 7u) * k;   // acc: it glides to its new middle
  body[id.x].spin += vec3f(take(at + 8u), take(at + 9u), take(at + 10u)) * k / 16. - cross(x, v);
  let a = vec4f(take(at + 12u), take(at + 13u), take(at + 14u), take(at + 15u)) / (1048576. * steps); let c = vec4f(take(at + 16u), take(at + 17u), take(at + 18u), take(at + 19u)) / (1048576. * steps);
  body[id.x].light = (body[id.x].light + a) / more; body[id.x].heavy = (body[id.x].heavy + c) / more; body[id.x].suns *= more; body[id.x].done /= more;   // fresh fuel makes it young again
  p[id.x].heat += min(dot(v, v) * 900., 3.);   // the crash turns motion into heat
}` : `@compute @workgroup_size(64) fn gravity(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let x = spot[id.x].xyz; var g = vec3f(0);
  for (var j = 0u; j < ${N}; j++) { let d = spot[j].xyz - x; let k = inverseSqrt(dot(d, d) + SOFT); g += d * (k * k * k); } // every particle pulls, however far
  p[id.x].vel += g * M * dials.gravity * dials.dt * ${GRAVITY_EVERY};
}`}
@compute @workgroup_size(64) fn integrate(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; }
  let dt = dials.dt${LOOSE ? ' * spot[id.x].w' : ''}; ${LOOSE ? 'if (dials.wet > 0.) { p[id.x].vel += flow[id.x].xyz * dials.wet * dt; }' : 'p[id.x].vel += p[id.x].acc * dt;'} p[id.x].pos += p[id.x].vel * dt;   // stars: each has a clock of its own
${LOOSE ? `  p[id.x].rho += dt; spinning(id.x, dt); // loose dots have no density, the place holds the time` : '  p[id.x].heat = (p[id.x].heat + GLOW * p[id.x].du * dials.dt) * exp(-COOL * dials.dt);'}
}`
const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' }).catch(() => null)
if (!adapter) throw sorry('No WebGPU')
// Asks for nothing beyond what every WebGPU device has: 8 buffers per pass, the biggest one 128 MB. Timings are for whoever works on this, see README.md
/** Starts again with fewer stars, if there is a smaller number and nobody asked for this one. slow: milliseconds that a picture takes now, then it goes straight to a number that fits (40 and not 30, see timed: the first pictures take longer than later ones). It only ever goes down and is remembered in this tab, so this ends. */
let leaving = false, tick = 0   // tick: steps so far
function fewerStars(slow = 0) {
  const less = STEPS_DOWN.filter(n => n < N), fewer = less.find(n => n * slow <= N * 40) ?? less.at(-1); if (leaving || !LOOSE || ASKED || !fewer) return leaving
  try { sessionStorage.setItem('stars', String(fewer)) } catch { return false }   // cannot be remembered: it would start with too many again and again
  leaving = true; location.reload(); return true
}
const DEV = import.meta.env.DEV, gpu = await adapter.requestDevice({ requiredFeatures: DEV && adapter.features.has('timestamp-query') ? ['timestamp-query'] : [] }).catch(e => { throw sorry(String(e)) })
gpu.lost.then(e => { if (tick > 300 || !fewerStars()) sorry(e.message, 'The graphics card stopped drawing. Reload the page to start again.') })   // right at the start it was too much for it
gpu.onuncapturederror = e => { if (leaving) return; console.error(e.error.message); if (e.error instanceof GPUOutOfMemoryError && fewerStars()) return; if (tick < 100) sorry('Does not run here') }   // a shader that this browser does not take shows in the first pictures
const module = shader(gpu, 'sim', code), layout = gpu.createBindGroupLayout({ entries: Array.from({ length: 10 }, (_, binding) => ({ binding, visibility: GPUShaderStage.COMPUTE, buffer: { type: binding === 6 || binding === 7 ? 'uniform' : 'storage' } })) })
/** Every step of the simulation, made ready at the same time, while the rest of the page sets itself up: one after the other takes several times as long. */
const passes = Promise.all(Array.from(code.matchAll(/@compute @workgroup_size\([^)]*\) fn (\w+)/g), async ([, entryPoint]) => [entryPoint, await gpu.createComputePipelineAsync({ layout: gpu.createPipelineLayout({ bindGroupLayouts: [layout] }), compute: { module, entryPoint } })] as const)).then(all => new Map(all))

/** The liquid: two balls of fluid on an off-centre collision course; an even grid, so that they start calm: the points nearest to the middle. */
function drops() {
  const step = .4 * Math.cbrt(4.18879 / HALF), side = Math.ceil(.45 / step), line = Array.from({ length: side * 2 + 1 }, (_, i) => (i - side) * step), jitter = () => (Math.random() - .5) * step * .1, data = new Float32Array(N * 12)
  const ball = line.flatMap(x => line.flatMap(y => line.map(z => [x, y, z]))).sort((a, b) => Math.hypot(...a) - Math.hypot(...b)).slice(0, HALF)
  // neighbours in space should be neighbours in memory too (Morton order), the GPU reads them faster
  const spread = (v: number) => { let o = 0; for (let b = 0; b < 8; b++) o |= (v >> b & 1) << 3 * b; return o }, morton = (r: number[]) => r.reduce((o, v, k) => o | spread(Math.floor((v + 1) * 20)) << k, 0)
  ball.sort((a, b) => morton(a) - morton(b))
  for (let i = 0; i < N; i++) {
    const side = i < HALF ? -1 : 1, [x, y, z] = ball[i % HALF]
    data.set([side * .8 + x + jitter(), y + jitter(), z + jitter(), 0, 0, side * .25, 0, 0], i * 12)
  }
  return data
}
const particles = gpu.createBuffer({ size: N * 48, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC }), stars = LOOSE ? radii(N) : new Uint32Array(0); if (!LOOSE) gpu.queue.writeBuffer(particles, 0, drops())
const fresh = (size: number) => gpu.createBuffer({ size, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST })
const buffers = [particles, fresh((LOOSE ? POOL0 + POOL : BUCKETS) * 4), fresh((LOOSE ? N + BUCKETS : N) * 4), fresh((LOOSE ? BALLS + MOST_BIG * 2 : N) * 16), fresh(LOOSE ? Math.max(N, GAS ** 3 * PICKS * 2) * 16 : N * MOST * 4), fresh((LOOSE ? SUM0 + BLOCKS : N) * 4)]
const clock = gpu.createBuffer({ size: 144, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
const eye = gpu.createBuffer({ size: 64, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST }), flow = fresh(N * (LOOSE ? 80 : 16))
// how merged stars are: see struct Body
const WIDE = 20, bodies = fresh(N * WIDE * 4)   // WIDE: numbers per star
const bound = [...buffers, clock, eye, flow, bodies]
const group = gpu.createBindGroup({ layout, entries: bound.map((buffer, binding) => ({ binding, resource: { buffer } })) })
const timer = new Timer(gpu), canvas = document.querySelector('canvas')!, drawing = createRenderer(gpu, canvas, particles, N, timer, LOOSE, flow, bodies), stats = document.querySelector('pre')!
const [made, draw] = await Promise.all([passes, drawing]).catch(e => { throw sorry('Does not run here: ' + e) })   // a shader that this browser does not take
const pass = (entryPoint: string, count = N) => ({ groups: Math.ceil(count / 64), pipe: made.get(entryPoint)! })
const gravity = pass('gravity'), ease = LOOSE ? pass('ease') : undefined, insert = pass('insert'), move = pass('integrate'), clear = pass('clear', BUCKETS), rub = LOOSE ? [pass('tally', BLOCKS * 64), pass('stack', 1), pass('begin', BLOCKS * 64), pass('pack'), pass('water', N / LOOK)] : [pass('density'), pass('force')]
const goHome = LOOSE ? pass('home') : undefined; let sticky = false
const before = LOOSE ? [pass('wipe', CELLS ** 3 * 4 + 2), pass('gather'), pass('list', CELLS ** 3), pass('join1', 4096), pass('join2', 512), pass('join3', 64), pass('field', NODES ** 3)] : [], burn = LOOSE ? [pass('burn', N / SLICES)] : [], after = LOOSE ? [pass('fall'), pass('grow')] : [], swell = LOOSE ? [pass('swell')] : [], shine = LOOSE ? pass('shine') : undefined
const cling = LOOSE ? [pass('spread', MOST_BIG), pass('rank', BUCKETS), pass('shelve'), pass('stick', Math.ceil(N / TURNS / 4))] : []   // only while stars stick
const drift = LOOSE ? pass('drift') : undefined, gatherSome = { ...before[1], groups: Math.ceil(N / 64 / KICKS) }, growOne = { ...after[1], groups: 1 }, fallSome = { ...after[0], groups: Math.ceil(N / 64 / SLICES) }
const whirl = LOOSE ? [pass('whirl'), pass('pick', GAS ** 3), pass('gas')] : []; let stuck = -99   // stuck: the last step in which something was sticky
/** Nothing sticks, falls or tears: then most of the work can be left out. quiet: for how many steps. The first one puts everything apart that stuck together, the second one adds up where it is now. round: how many steps the cells have been filled a quarter at a time, 0 = they are not. */
let quiet = 0, round = 0; const calmNow = () => quiet > 2
/** Is the camera so close that the worlds it sees need light? Inside of a star it sees none. */
const near = () => deep.cover < 1 && (lens.pull > .05 || lens.dist < 1.8 + size(1) * 2.6 / .0012), lit = () => near() && !(age && age < AGES.disc)
/** What has to be done this step. In the big bang, before matter falls together, `swell` is the exact answer. */
const todo = (tick: number) => {
  const turn = (round - 1) % KICKS, sums = round ? [...(turn ? [] : before.slice(0, 1)), gatherSome, ...(turn < KICKS - 1 ? [] : before.slice(2))] : before   // a new field every fourth step
  return space[3] ? [...sums, ...burn, ...swell]
    : calmNow() ? [...(isWet() ? [clear, insert, ...rub] : lit() && tick % 4 === 0 ? [clear, insert] : []), ...sums, drift!, ...burn]
    : pit.on && now[4] < .001 ? [...(isWet() ? [clear, insert, ...rub] : tick - stuck < 10 ? [insert, clear] : [clear]), ...(tick % 4 ? [] : before), ...whirl, fallSome, growOne, ...burn]   // insert after stickiness: for eight steps the swallowed ones come out again
    : [clear, insert, ...(isWet() ? rub : []), ...(tick % GRAVITY_EVERY ? [] : [...before, gravity, ...(LOOSE && now[4] >= .001 ? cling : []), ...after, ...burn]), move]
}
/** What is remembered between visits. Some browsers forbid it, or have no room, then nothing is. */
const memory = { getItem(name: string) { try { return localStorage.getItem(name) } catch { return null } }, setItem(name: string, value: string) { try { localStorage.setItem(name, value) } catch {} } }
/** A slider of index.html, from 0 to 1. The speed is remembered, the others start afresh, so that a reload always brings back the plain galaxy. */
function slider(name: string, start: number) {
  const input = document.querySelector<HTMLInputElement>(`input[name=${name}]`)!, keep = name === 'pace', saved = keep ? parseFloat(memory.getItem(name) ?? '') : NaN
  const fill = () => input.style.setProperty('--at', input.value)   // the bright part of the track, up to the knob
  input.value = String(saved >= 0 && saved <= 1 ? saved : start); fill(); input.oninput = () => { if (keep) memory.setItem(name, input.value); fill() }
  input.ondblclick = () => { input.value = String(start); input.dispatchEvent(new Event('input')) }   // a double click puts it back
  return input
}
const pace = slider('pace', Math.sqrt(USUAL / FASTEST)), dials = Object.entries(DIALS).map(([name, [from, to, start, room]]) => ({ to, input: slider(name, start), get value() { return from + (to - from) * this.input.valueAsNumber ** room }, reset() { this.input.value = String(start); this.input.style.setProperty('--at', this.input.value) } }))
/** Has a slider been moved since the galaxy was last new? Then it may look like anything. */
let touched = false; for (const { input } of dials) input.addEventListener('input', () => { touched = true })
/** The values of nature, where the sliders start: gravity as the masses and orbits of the stars need it, and stars that neither push, drag nor stick, as they are far too small to meet. */
const natural = () => { for (const dial of dials) dial.reset(); now = wanted() }
/** What the simulation should run with. The pace is squared, so that slow speeds, where small differences show, get more room. */
const wanted = () => [.004 * (LOOSE ? FASTEST * pace.valueAsNumber ** 2 : 1), ...dials.map(dial => dial.value)]
/** Do stars push and drag each other? Not while density is at the right end and thickness at the left. */
const isWet = () => !LOOSE || now[2] < dials[1].to * .99 || now[3] > .01
let now = wanted(), space = CALM_SPACE   // space: what the big bang changes, see struct Dials
// The sliders sit above the speed bar and fold away with the button in it, and on small screens until you ask for them. The liquid has no speed bar, there they always show
const bar = document.querySelector<HTMLElement>('#speed')!, panel = document.querySelector<HTMLElement>('#dials')!, fold = document.querySelector<HTMLButtonElement>('#fold')!
const show = (on: boolean) => { panel.hidden = !on; fold.ariaExpanded = String(on) }
const unfold = () => show(!LOOSE || (memory.getItem('panel') ?? (innerWidth < 600 || innerHeight < 800 ? 'closed' : 'open')) !== 'closed')
bar.hidden = !LOOSE; unfold(); if (LOOSE && (!memory.getItem('tips') || new URLSearchParams(location.search).has('tips'))) tour(show, () => { memory.setItem('tips', 'seen'); unfold() })   // ?tips behind the address shows them again
fold.onclick = () => { show(!!panel.hidden); memory.setItem('panel', panel.hidden ? 'closed' : 'open') }

// Camera. Drag turns, scrolling zooms in on the star under the mouse and stays with it, a click flies to another star, Escape goes back.
const CLOSEST = LOOSE ? size(1) * 4.3 : .012, FARTHEST = AWAY * 10
const lens: Lens = { yaw: 0, pitch: LOOSE ? .75 : .3, dist: AWAY, from: 0, to: 0, move: 1, pull: 0, pan: [0, 0, 0], hole: -1, exact: false, sky: [0, 0, 0] }
let want = AWAY, picking = false, press = { x: 0, y: 0 }
/** Copies something back from the graphics card. */
async function fetchBack(from: GPUBuffer, start: number, size: number) {
  const copy = gpu.createBuffer({ size, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }), enc = gpu.createCommandEncoder(); enc.copyBufferToBuffer(from, start, copy, 0, size); gpu.queue.submit([enc.finish()])
  await copy.mapAsync(GPUMapMode.READ).catch(() => new Promise<never>(() => {})); const out = new Float32Array(copy.getMappedRange()).slice(); copy.destroy(); return out   // it only fails when the graphics card is gone: then nobody waits for it any more
}
/** The way into a star, down to its atoms. */
const deep = createDeep(gpu, HDR, .004 * FASTEST * USUAL, i => Promise.all([fetchBack(bodies, i * WIDE * 4, WIDE * 4), fetchBack(flow, (N + 4 * i + 3) * 16 + 12, 4)]))
/** The star closest to a place on the screen, -1 = none within `reach` pixels. */
async function starAt(mx: number, my: number, reach: number) {
  const [q, b, gas] = await Promise.all([fetchBack(particles, 0, N * 48), fetchBack(bodies, 0, N * WIDE * 4), clouds ? fetchBack(clouds.items, 0, clouds.items.size) : new Float32Array(0)]), { yaw, pitch, dist, from, to, move, pull, pan } = lens, sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch)
  const look = [0, 1, 2].map(k => (q[from * 12 + k] * (1 - move) + q[to * 12 + k] * move) * pull + pan[k]); let best = -1, near = reach
  for (let i = 0; i < N; i++) {
    const mass = b[i * WIDE]; if (!mass) continue
    const [x, y, z] = [0, 1, 2].map(k => q[i * 12 + k] + q[i * 12 + 8 + k] - look[k]), x1 = cy * x + sy * z, z1 = cy * z - sy * x, depth = sp * y + cp * z1 + dist; if (depth < .4 * dist) continue
    const s = 1.7 * innerHeight / 2 / depth, d = Math.max(0, Math.hypot(innerWidth / 2 + x1 * s - mx, innerHeight / 2 - (cp * y - sp * z1) * s - my) - (mass > 1 ? size(mass) * s : 0)); if (d < near) { near = d; best = i }
  }
  // on a small cloud of gas: the dead star it came from, not one that happens to be in front of it. When it fills the view, the stars in it can be picked one by one
  const who = new Uint32Array(gas.buffer); near = Infinity
  for (let k = 0; k < who.length / 4; k++) {
    const i = who[k * 4] - 1; if (i < 0 || !b[i * WIDE]) continue
    const [x, y, z] = [0, 1, 2].map(k => q[i * 12 + k] + q[i * 12 + 8 + k] - look[k]), x1 = cy * x + sy * z, z1 = cy * z - sy * x, depth = sp * y + cp * z1 + dist; if (depth < .4 * dist) continue
    const s = 1.7 * innerHeight / 2 / depth, wide = clouds!.reach(k, gas[k * 4 + 1]) * s, d = Math.hypot(innerWidth / 2 + x1 * s - mx, innerHeight / 2 - (cp * y - sp * z1) * s - my); if (wide > .7 && wide < 120 && d < Math.max(wide, 7) && d < near) { near = d; best = i }
  }
  return best
}
/** Looks for a black hole, and keeps an eye on the star the camera follows: stays outside when it grows, and moves on to the star that swallowed it. */
let closest = CLOSEST, looks = 0
setInterval(async () => {
  if (!LOOSE || ended || document.hidden) return; lens.exact = pit.on; if (now[4] < .001 && !pit.on) { lens.hole = -1; closest = CLOSEST; return }
  // the button's hole is star 0: then the followed star is all there is to read. Otherwise every star, and with very many of them less often
  if (!pit.on && N > 2e5 && looks++ % 3) return; const to = lens.to, one = pit.on, b = await fetchBack(bodies, one ? to * WIDE * 4 : 0, (one ? 1 : N) * WIDE * 4); if (one !== pit.on) return; let hole = -1; if (!one) for (let i = 0; i < N; i++) if (b[i * WIDE] && b[i * WIDE + 1] === -1 && (hole < 0 || b[i * WIDE] > b[hole * WIDE])) hole = i
  if (pit.on) hole = 0; lens.hole = hole; if (lens.pull < .05) { closest = CLOSEST; return } if (to !== lens.to) return; const me = one ? 0 : to * WIDE, [mass, host] = [b[me], b[me + 1]]
  if (!mass) { deep.goal = 0; Object.assign(lens, { from: to, to: host, move: 0 }) } else closest = Math.max(CLOSEST, host === -1 ? (pit.on ? .6 : 1) * 2 * now[1] * b[me + 16] / SUNS / LIGHT ** 2 * 14 : size(mass) * (mass > 1 ? 4 : 1))
}, 300)
async function goTo(x: number, y: number, reach: number) { if (picking || lens.move < .95) return false; picking = true; const i = await starAt(x, y, reach); picking = false; if (i < 0 || deep.goal || deep.dive) return false; if (i !== lens.to) Object.assign(lens, { from: lens.to, to: i, move: 0 }); return true }
// Pan mode: dragging slides the view along instead of turning it, scrolling zooms in on the place under the mouse, and clicks do not fly to stars
const panButton = document.querySelector<HTMLButtonElement>('#pan')!; let panning = false, homing = false   // homing: on the way back after Escape
function slide(x: number, y: number) {   // to the right and up, as seen on the screen
  const sy = Math.sin(lens.yaw), cy = Math.cos(lens.yaw), sp = Math.sin(lens.pitch), cp = Math.cos(lens.pitch), z = -sp * y
  lens.pan = [lens.pan[0] + cy * x - sy * z, lens.pan[1] + cp * y, lens.pan[2] + sy * x + cy * z]; const far = Math.hypot(...lens.pan); if (far > 1.5) lens.pan = lens.pan.map(v => v * 1.5 / far)
}
panButton.onclick = () => {
  panning = !panning; homing = false; deep.goal = 0; panButton.ariaPressed = String(panning); canvas.style.cursor = panning ? 'grab' : ''
  if (!panning && lens.dist < AWAY * .6) goTo(innerWidth / 2, innerHeight / 2, Infinity)   // stay here, with the star in the middle
}
// The big bang: all the matter that becomes this galaxy, spread almost evenly. Space grows, and where it is a little denser it falls together. See story.ts
const bangButton = document.querySelector<HTMLButtonElement>('#bang')!, clockFace = document.querySelector<HTMLElement>('#age')!, fogPass = LOOSE ? pass('fog') : undefined
let age = 0, riding = false, faded = 0   // riding: the camera comes closer as space grows, until you scroll
bangButton.onclick = () => {
  natural(); touched = false
  pit.on = false; holeButton.ariaPressed = 'false'
  const first = beginning(); gpu.queue.writeBuffer(buffers[3], 0, fog(stars)); age = AGES.first; riding = true; homing = false; sticky = false; deep.goal = deep.dive = 0; now[4] = 0
  Object.assign(lens, { pull: 0, pan: [0, 0, 0], hole: -1, from: 0, to: 0, move: 1 }); clearTimeout(faded)
  const d = new Float32Array(36); d.set([first.ball, first.grown, armsWait()], 12); d[35] = Math.random() * 1e6; gpu.queue.writeBuffer(clock, 0, d); once(fogPass!)
}
/** Runs something once on every star. */
function once(...steps: { pipe: GPUComputePipeline; groups: number; times?: number }[]) {
  const enc = gpu.createCommandEncoder(), c = enc.beginComputePass(); c.setBindGroup(0, group); for (const { pipe, groups, times = 1 } of steps) { c.setPipeline(pipe); for (let k = 0; k < times; k++) c.dispatchWorkgroups(groups) } c.end(); gpu.queue.submit([enc.finish()])
}
/** The plain galaxy, with its arms. In eight parts, because some computers stop a graphics card that is busy with one thing for two seconds. Gives back when each of them was done. */
function begin() {
  touched = false; gpu.queue.writeBuffer(buffers[2], 0, stars); const d = new Float32Array(36); d.set([...now, 0, 0, 0, ...space]); d[35] = seed; gpu.queue.writeBuffer(clock, 0, d); once(bornPass!)
  const done = Array.from({ length: 8 }, () => { once({ ...settle!, times: 5 }); return gpu.queue.onSubmittedWorkDone().then(() => performance.now()) }); once(wind!); return done
}
const seed = Math.floor(Math.random() * 1e6), [bornPass, settle, wind] = LOOSE ? ['born', 'settle', 'wind'].map(name => pass(name)) : []
// The black hole: the star in the middle becomes one, in the galaxy as it is, with all its stars and worlds. Now and then a star cluster comes too close. Pressing the button again brings the plain galaxy back.
const holeButton = document.querySelector<HTMLButtonElement>('#hole')!, digPass = LOOSE ? pass('dig') : undefined, lurePass = LOOSE ? pass('lure') : undefined, NEAR = 1.15
const pit = { on: false, time: 0, next: 0, turn: -1, since: 0, start: false, x: [0, 0, 0], v: [0, 0, 0] }
/** Everything the shaders have to know, see struct Dials. */
const settings = () => { const rare = calmNow() && !age && !isWet() && now[1] < .1; return new Float32Array([...now, 0, +isWet(), age, ...space.slice(0, 7), 1 + tick % SLICES, ...space.slice(8, 11), near() ? (lens.pull > .05 || lens.dist < .7 ? 2 : 1) : 0, pit.on ? pit.time : 0, +pit.start, Math.max(pit.turn, 0), pit.on && pit.turn >= 0 && pit.since < 2.5 ? PREY.pull : 0, ...pit.x, pit.on && pit.turn >= 0 ? pit.since : 0, ...pit.v, tick % 65536, tick % TURNS, round && 1 + (round - 1) % KICKS, rare ? 1 + tick % KICKS : 0, 0]) }   // rare: with a weak pull between the stars a kick for every fourth step is enough
holeButton.onclick = () => {
  natural()
  const story = age > 0; age = deep.goal = deep.dive = 0; space = CALM_SPACE; riding = homing = false; clearTimeout(faded); clockFace.style.opacity = '0'; pit.on = !pit.on; holeButton.ariaPressed = String(pit.on); lens.sky = [0, 0, 0]
  if (!pit.on) { Object.assign(lens, { pull: 0, pan: [0, 0, 0], hole: -1, from: 0, to: 0, move: 1 }); sticky = false; want = AWAY; begin(); return }
  Object.assign(pit, { time: 1e-4, next: 2.5, turn: -1, since: 0, start: false }); if (story || touched) { sticky = false; begin() }
  Object.assign(lens, { from: lens.to, to: 0, move: 0, hole: 0, exact: true }); want = NEAR; now[1] = pitGravity(); gpu.queue.writeBuffer(clock, 0, settings()); once(digPass!); say('A black hole in the middle of the galaxy')
}
const say = (text: string) => { clearTimeout(faded); clockFace.hidden = false; clockFace.style.opacity = '1'; clockFace.textContent = text; faded = window.setTimeout(() => { clockFace.style.opacity = '0' }, 6000) }
/** Without any pull there is no hole, with much more everything falls in. */
const pitGravity = () => .05 * Math.min(3, Math.max(.4, Math.cbrt(dials[0].value / .05)))
/** The same law as `fallen` in the shader, without the spin, and the pull of the galaxy's halo. */
function tug(x: number[], v: number[], gm: number, rs: number) {
  const r = Math.hypot(...x), e = x.map(c => c / r), out = e.reduce((sum, c, k) => sum + c * v[k], 0), turning = Math.max(v.reduce((sum, c) => sum + c * c, 0) - out * out, 0) / r ** 2, left = 1 - rs / r
  return e.map((c, k) => c * (-gm / r ** 2 * left ** 2 - 1.5 * rs * turning - HALO * r / (r * r + HALO_CORE ** 2)) + v[k] * rs * out / (r * r * left))
}
/** One picture further around the black hole: how fast it runs, and the way of the cluster that is falling towards it. */
function circle() {
  now[0] = .004 * Math.min(1, 1.3 * Math.sqrt(pace.valueAsNumber)); now[1] = pitGravity()
  const dt = now[0], gm = PIT.pull * now[1] / .05, rs = 2 * gm / LIGHT ** 2; pit.time += dt; pit.start = false
  if (pit.time > pit.next) {   // from the edge of the galaxy, aimed to pass at about five times the radius of the hole
    pit.next = pit.time + PREY.every * (.8 + .4 * Math.random()); pit.turn = (pit.turn + 1) % PREY.turns; pit.since = 0; pit.start = true; say('A star cluster comes too close')
    const { axis, e1, e2 } = PLANE, a = Math.random() * 6.2832, tilt = (.3 + .5 * Math.random()) * (Math.random() < .5 ? -1 : 1), far = 1.25, low = 4.2 * rs * (.9 + .4 * Math.random()), out = e1.map((c, k) => c * Math.cos(a) + e2[k] * Math.sin(a)), side = e1.map((c, k) => (-c * Math.sin(a) + e2[k] * Math.cos(a)) * Math.cos(tilt) + axis[k] * Math.sin(tilt))
    const deepness = (r: number) => -gm / r + HALO / 2 * Math.log(r * r + HALO_CORE ** 2), energy = .5 * (gm / far + HALO) * .5 + deepness(far), turning = Math.sqrt(2 * (energy - deepness(low)) * low ** 3 / (low - rs)), across = turning * (far - rs) / far ** 2, down = (1 - rs / far) * Math.sqrt(Math.max(2 * (energy - deepness(far)) - turning ** 2 * (far - rs) / far ** 3, 0))
    pit.x = out.map(c => c * far); pit.v = side.map((c, k) => c * across - out[k] * down)
  }
  if (pit.turn >= 0 && !pit.start) for (let k = 0; k < 6; k++) { const h = dt / 6, g = tug(pit.x, pit.v, gm, rs); pit.v = pit.v.map((c, i) => c + g[i] * h); pit.x = pit.x.map((c, i) => c + pit.v[i] * h) }
  pit.since += dt
}
/** One picture further in the story. */
function next() {
  const told = tell(age, now, pace.valueAsNumber, dials[0].value, dials[1].to); age = told.age; space = told.space; lens.sky = told.sky
  if (riding && told.dist) { lens.dist = want = told.dist; lens.pull = 0 }
  clockFace.hidden = false; clockFace.style.opacity = '1'; clockFace.textContent = told.text; if (!age) faded = window.setTimeout(() => { clockFace.style.opacity = '0' }, 6000)
}
// Every finger, or the mouse while a button is down, and where it was last. One turns the view, two pinch
const fingers = new Map<number, { x: number; y: number }>(), lift = (e: PointerEvent) => { fingers.delete(e.pointerId) }
onpointerdown = e => {
  if (e.target instanceof HTMLInputElement) return
  if (e.isPrimary) fingers.clear(); fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); press = fingers.size > 1 ? { x: NaN, y: NaN } : { x: e.clientX, y: e.clientY }   // after a pinch nothing counts as a click
}
onpointerup = onpointercancel = lift
/** Nearer or further away: k times as far. From afar it goes to the star at x, y. */
function zoom(k: number, x: number, y: number) {
  homing = riding = false; if (!(pit.on && !lens.to) && deep.scroll(Math.log(k), !panning && lens.pull > .9 && lens.move > .95 && want <= closest * 1.01 && lens.dist < closest * 1.15)) return   // as close as it gets: on into the star
  if (!panning && k < 1 && lens.pull < .03) goTo(x, y, Infinity)
  want = Math.min(FARTHEST, Math.max(CLOSEST, want * k))
}
const hand = { x: 0, y: 0 }   // the mouse: 0 = middle of the window, 1 = top edge
onpointermove = e => {
  let x = e.clientX, y = e.clientY; if (e.pointerType === 'mouse' && !e.buttons) lift(e)
  const finger = fingers.get(e.pointerId)
  if (finger) {
    const other = [...fingers].find(([id]) => id !== e.pointerId)?.[1], share = other ? .5 : 1, dx = (x - finger.x) * share, dy = (y - finger.y) * share, apart = other && Math.hypot(finger.x - other.x, finger.y - other.y)
    finger.x = x; finger.y = y
    if (panning && LOOSE) { const s = 2 * lens.dist / FOCAL / innerHeight; slide(-dx * s, dy * s); homing = false }
    else { lens.yaw -= dx * .005; lens.pitch -= dy * .005 }
    if (other) { x = (x + other.x) / 2; y = (y + other.y) / 2; if (LOOSE) zoom((apart! / Math.max(1, Math.hypot(finger.x - other.x, finger.y - other.y))) ** 1.5, x, y) }   // more than the fingers move: it is a long way from the galaxy to a star
  }
  hand.x = (x * 2 - innerWidth) / innerHeight; hand.y = 1 - y * 2 / innerHeight
}
if (LOOSE) {
  canvas.onclick = async e => { if (!panning && !deep.dive && Math.hypot(e.clientX - press.x, e.clientY - press.y) < (matchMedia('(pointer: coarse)').matches ? 12 : 5) && await goTo(e.clientX, e.clientY, 30)) want = Math.min(want, closest * 1.6) }
  canvas.addEventListener('wheel', e => {
    e.preventDefault(); zoom(Math.exp(Math.max(-80, Math.min(80, e.deltaY)) * (e.ctrlKey ? .012 : .0045)), e.clientX, e.clientY)   // ctrlKey: pinching on a trackpad
  }, { passive: false })
}
onkeydown = e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return   // belongs to the browser
  if (e.key === 'Escape') { want = pit.on ? NEAR : AWAY; homing = true; deep.goal = 0; if (pit.on && lens.to) Object.assign(lens, { from: lens.to, to: 0, move: 0 }) }
  if (DEV && e.key === 't') stats.hidden = !stats.hidden
  if (e.key.toLowerCase() === 'm') location.hash = LOOSE ? 'liquid' : 'loose'
}
onhashchange = () => { if (LOOSE === (location.hash === '#liquid')) location.reload() }   // M, or the Back button after it
// How fast is this graphics card? Two of the eight parts take an Apple M4 about 50 ms, a picture 10 ms. Where that makes more than 30 ms for a picture, nobody has to watch it crawl first
if (LOOSE) { const done = begin(); Promise.all([done[1], done[3]]).then(([a, b]) => { if (b - a > 160) fewerStars((b - a) / 5) }) }
let last = performance.now(), inside = false   // inside: of a star
// Weaker graphics cards: when pictures take too long they are drawn coarser, down to half as many pixels across, and finer again once there is time.
// slow: milliseconds from picture to picture, averaged. Only counts while the graphics card is the reason, not a screen that shows fewer (a laptop that saves its battery): then the card waits between pictures
let sharp = 1, slow = 17, spent = 0, changed = last, wait = 4000, rose = false
function pace60(gap: number) {
  slow += (Math.min(gap, spent, spent > .7 * gap ? 60 : 17) - slow) * .02; const since = last - changed
  if (slow > 21 && sharp > .5 && since > 1000) { if (rose && since < 6000) wait *= 2; sharp = Math.max(.5, sharp * Math.min(.9, Math.max(.6, Math.sqrt(17 / slow)))); rose = false }   // finer was too much: try again later each time
  else if (slow < 18 && sharp < 1 && since > wait) { sharp = Math.min(1, sharp * 1.2); rose = true }
  else return
  changed = last; slow = 17
}
/** If the graphics card needs more than 30 ms for a picture once the galaxy runs calmly, or far more before that: starts again with fewer stars. (Not the time between two pictures: browsers draw less often in a covered window.) */
let looked = 0, cost = 0, ready = 0
async function timed() {
  if (!LOOSE || ASKED || looked > 200) return
  const sent = performance.now(); await gpu.queue.onSubmittedWorkDone(); const now = performance.now(), took = now - Math.max(sent, ready); ready = now
  if (looked >= 120 && !calmNow()) return; if (++looked < 4) return; if (looked === 121) cost = 0; cost += took; const from = looked > 120 ? 120 : 3   // the first pictures are always slow, and the first 100 take a longer way (see calmNow)
  if (looked === 200 ? cost > 80 * 30 : looked <= 120 && cost > 4000) { const slow = cost / (looked - from); looked = 201; fewerStars(slow) }
}
requestAnimationFrame(function frame(t) {
  if (ended) return
  requestAnimationFrame(frame); if (t - last < 10) return   // screens with 120 pictures per second would run the galaxy at twice the speed
  const dt = Math.min(.25, (t - last) / 1000); pace60(t - last); last = t
  want = Math.max(want, closest); const before = lens.dist, free = panning && !homing; deep.glide(dt); if (deep.dive < .05) lens.dist *= (want / lens.dist) ** (1 - Math.exp(-dt * 5)); lens.move += (1 - lens.move) * (1 - Math.exp(-dt * 10))
  if (free) slide(hand.x * (before - lens.dist) / FOCAL, hand.y * (before - lens.dist) / FOCAL)   // what is under the mouse stays there
  else { const k = 1 - Math.exp(-dt * 8); lens.pull += ((LOOSE ? 1 - smooth(1.2, AWAY * .95, lens.dist) : 0) - lens.pull) * k; lens.pan = lens.pan.map(v => v * (1 - k)) }
  now = wanted().map((v, i) => now[i] + (v - now[i]) * (1 - Math.exp(-dt * 8))); if (age) next(); if (pit.on) circle(); quiet = LOOSE && !pit.on && now[4] < .001 ? quiet + 1 : 0; round = space[3] || calmNow() ? round + 1 : 0; gpu.queue.writeBuffer(clock, 0, settings())   // glides to new values
  const seen = deep.step(lens, t / 1000, dt, now); if (deep.text) { clockFace.hidden = false; clockFace.style.opacity = '1'; clockFace.textContent = deep.text } else if (inside && !age) clockFace.style.opacity = '0'; inside = !!deep.text
  timer.begin()
  const enc = gpu.createCommandEncoder(), c = enc.beginComputePass({ timestampWrites: timer.pass('physics') })
  c.setBindGroup(0, group)
  if (pit.on && pit.start) { c.setPipeline(lurePass!.pipe); c.dispatchWorkgroups(lurePass!.groups) }
  if (goHome && sticky && now[4] < .001 && !pit.on) { c.setPipeline(goHome.pipe); c.dispatchWorkgroups(goHome.groups) } sticky = now[4] >= .001; if (sticky) stuck = tick
  for (let s = 0; s < STEPS; s++, tick++) for (const step of todo(tick)) { c.setPipeline(step.pipe); c.dispatchWorkgroups(step.groups) }
  const idle = quiet > 60   // every star has its size. If it still glides somewhere, drift sees to it
  gpu.queue.writeBuffer(eye, 0, new Float32Array([lens.yaw, lens.pitch, 0, 0, LOOSE ? lens.dist : LIQUID_AWAY, lens.from, lens.to, lens.move, lens.pull, dt, pit.on || N > 1e5 ? 1 + tick % 8 : 0, +idle, ...lens.pan, 0]))
  if (ease && !idle) { c.setPipeline(ease.pipe); c.dispatchWorkgroups(ease.groups) } if (shine && lit()) { c.setPipeline(shine.pipe); c.dispatchWorkgroups(shine.groups) }
  c.end()
  draw(enc, seen, deep, sharp, now[0])
  const read = timer.end(enc); gpu.queue.submit([enc.finish()]); read(); const sent = performance.now(); gpu.queue.onSubmittedWorkDone().then(() => { spent = performance.now() - sent }); timed()
  if (!stats.hidden) stats.textContent = Object.entries(timer.ms).map(([k, v]) => `${k.padEnd(8)} ${v.toFixed(2)} ms`).join('\n')
})
