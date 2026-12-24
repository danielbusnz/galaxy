import { shader, sorry, ended, Timer } from './gpu'
import { createRenderer, HDR, AWAY, LIQUID_AWAY, FOCAL, TURN, STAR, STARS, STEPS_DOWN, ASKED, SUNS, LIGHT, size, type Lens } from './render'
import { createDeep } from './deep'
import { galaxy, fog, HALO, HALO_CORE, ARMS, CALM, PLANE } from './galaxies'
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
const REACH = .15, RETURN = 1.3 // mouse: how far around it stars are moved (1 = half the height of the window), how quickly they drift back
const PUSH = 1.2, WALL = 1.35 // mouse in the liquid: how much faster than the mouse it goes; liquid further out than this is led back
/** The sliders: value at the left end, at the right end, where it starts (0 to 1), and how much room small values get (1 = even). */
const DIALS: Record<string, [from: number, to: number, start: number, room: number]> = LOOSE
  ? { gravity: [0, 5, Math.cbrt(.05 / 5), 3], density: [3, 160, 1, 2], thickness: [0, 40, 0, 2], stickiness: [0, 1, 0, 2], mouse: [0, 1, .5, 1] }   // where they start, the stars pass through each other and the galaxy is its plain self. gravity: of the stars, not of the halo
  : { gravity: [0, 2, .4, 1], density: [.8, 3, .5, 1], thickness: [.015, .25, .25, 2], stickiness: [0, 40, .6, 2], mouse: [0, 1, .5, 1] }
const CELLS = 32, SPAN = 1.28, BIG = 10, MOST_BIG = 4096 // stars pull on each other by the cell, not one by one: cells per side, half the width of them all. Balls of at least BIG stars are looked up in a list, there is room for MOST_BIG
const CELL0 = BUCKETS, SOURCES = CELL0 + CELLS ** 3 * 4, BIGS = SOURCES + 1, BIG0 = BIGS + 1, FALL0 = BIG0 + MOST_BIG, FULL0 = FALL0 + N * 20, NEAR0 = FULL0 + BUCKETS, NEARBY = 4096, WIDTH = .16 // what else is kept in `head`: mass and place of every cell, how many things pull, how many big balls there are and which, what falls into each star, how many stars are in each bucket, and the big balls by place: cells of this WIDTH, wider than they reach, NEARBY buckets for them and then the next one in the same bucket
const HEAVY = Math.ceil(BIG * 10 * Math.max(1, N / 45000)), ROOM = 4096, TREE = N + ROOM, LEVELS = [32, 16, 8, 4], AT = LEVELS.map((_, k) => TREE + LEVELS.slice(0, k).reduce((sum, w) => sum + w ** 3, 0)), FIELD = AT[3] + 64, NODES = CELLS + 1   // and in `spot`, after the stars: balls so heavy that they pull on their own, and black holes; then the cells, and the same mass in cells 2, 4 and 8 times as wide; then the pull at every corner of the cells
const SLICES = 8, PART = Math.ceil(N / SLICES) // what changes slowly is done for one eighth of the stars in each step, for eight steps at once. dials.slice says which eighth (1 to 8), 0 = all of them
const TURNS = LOOSE ? Math.ceil(N / 2e5) : 1, SHARE = Math.ceil(N / TURNS) // with very many stars the search for neighbours takes turns: every TURNS-th star in a step, and what it finds counts until its next turn. dials.turn.x: whose it is
const HOLDS = .25 // pressure that a ball can hold before it collapses under its own weight. See squeeze: strong gravity makes black holes out of smaller balls
const ROCHE = 2.44 * size(N) // a hole of mass 1 tears balls apart that come closer than this: there it pulls harder on their near side than they hold together (Roche limit). Grows as mass^(1/3)
const LIFE = 8 // stars age this many times slower than they should next to the turning of the galaxy (once around the sun's place takes 230 million years), or the big ones would be gone before you could look at them
const AU = .006 // distance from the sun to the earth, for how warm a world gets
const RUB = 5, WARM = 60 // stars torn loose around a hole: how much they slow each other down, how hot that makes them
const REACH_OUT = .09, HOLD = 2.5, SETTLE = 6 // stickiness, at the right end of the slider: how far beyond its surface a star reaches for others, how hard it pulls them in, how quickly it takes over their speed
/** The black hole button: pull of the hole (G times its mass, with the gravity slider where it starts; the galaxy keeps its own stars and halo), how fast it spins (1 = as fast as it can), and within how many times its radius stars are torn loose and rub like gas; how warm that gas is (speed of sound / orbital speed), how hot rubbing makes it; how much of their own odd motion the stars keep at the start. */
const PIT = { pull: .4, spin: .7, tear: 10, warm: .07, glow: 320 * Math.min(1, (2e5 / N) ** .5), odd: .25 }
/** Star clusters that come too close to it: one of how many stars is in it, how many take turns, radius, its own pull, how long the gas leaves it alone, time between two. Its own pull holds it together until the hole pulls harder on the near side than on the far side. */
const PREY = { one: 40, turns: 16, wide: .026, pull: .00036, free: 3, every: 9 }
const SOFT = .002 // rounds gravity off at short distance, so that near misses do not fling particles away
const code = /* wgsl */ `
struct P { pos: vec3f, rho: f32, vel: vec3f, heat: f32, acc: vec3f, du: f32 }
@group(0) @binding(0) var<storage, read_write> p: array<P>;
@group(0) @binding(1) var<storage, read_write> head: array<atomic<i32>>; // neighbour grid: first particle in each bucket, -1 = empty
@group(0) @binding(2) var<storage, read_write> next: array<i32>;         // the one after it in the same bucket
@group(0) @binding(3) var<storage, read_write> spot: array<vec4f>;       // positions alone, quicker to read
@group(0) @binding(4) var<storage, read_write> near: array<u32>;         // who touches whom: MOST places per particle
@group(0) @binding(5) var<storage, read_write> count: array<u32>;        // how many of them are filled
const M = 1. / ${N}; const SUN = ${1 / SUNS}; const H = ${LOOSE ? .03 * Math.cbrt(45000 / N) : .12 * FINER}; const PI = 3.14159; // particle mass, fluid radius
struct Dials { dt: f32, gravity: f32, rest: f32, visc: f32, stick: f32, hand: f32, wet: f32, age: f32, hot: f32, gone: f32, thin: f32, swell: f32, ball: vec3f, slice: f32, grown: vec3f, close: f32, pit: vec4f, prey: vec4f, chase: vec4f, turn: vec4f }
@group(0) @binding(6) var<uniform> dials: Dials; // timestep, set by the speed slider, and the other sliders (hand: mouse force). wet: 1 while the stars act like water. age: time since the big bang while that plays, otherwise 0
// The rest is only for the big bang. hot: how bright the fog glows; gone: share of the galaxy's halo that is not there yet; thin: pull of evenly spread matter, which the growth of space makes up for;
// swell: 1 = ripples still grow by themselves, 2 = for the last time; ball: its size before and after this step, and its speed; grown: the same for the ripples
// pit: the black hole button: time since then (0 = off), 1 = a star cluster sets out now, which one, its own pull; prey, chase: where that cluster is and how fast, and how long it has been on its way; chase.w: how hard gas rubs in this step
@group(0) @binding(8) var<storage, read_write> flow: array<vec4f>;       // what the water does to a star. w: the radius it is drawn with
@group(0) @binding(9) var<storage, read_write> body: array<Body>;
${STAR}/** old, at: where the mouse was one picture ago and is now, 0 = middle of the window, 1 = top edge. The rest: where the camera is, as in render.ts. */
struct Mouse { cam: Cam, old: vec2f, at: vec2f, dist: f32, start: f32, goal: f32, part: f32, pull: f32, dt: f32, lit: f32, slice: f32, pan: vec3f }   // slice: see PART; lit: 0 = every world gets new light in this step, else only one in eight, those in groups of 64 with number lit - 1
@group(0) @binding(7) var<uniform> mouse: Mouse;
${TURN}
const STIFF = ${LOOSE ? '1.5' : '8.'}; const SOFT = ${SOFT}; // pressure, softening
const GLOW = 3.; const COOL = .8; // how bright friction makes the fluid, how fast it cools
/** Pulls neighbours together, hardest at half the fluid radius, and keeps them apart when they get very close (Akinci 2013). It is what rounds off drops. */
fn cohesion(r: f32) -> f32 { let k = (H - r) * r; let c = k * k * k; return 32. / (PI * pow(H, 9.)) * select(c, 2. * c - pow(H, 6.) / 64., 2. * r < H); }
fn pressure(rho: f32) -> f32 { return STIFF * max(rho - dials.rest, 0.); }

// Space is cut into cells as wide as the fluid radius, so everything a particle touches lies in the 27 cells around it.
fn cellOf(x: vec3f) -> vec3i { return vec3i(floor(x / H)); }
fn bucketOf(c: vec3i) -> u32 { let u = vec3u(c); return ((u.x * 73856093u) ^ (u.y * 19349663u) ^ (u.z * 83492791u)) & ${BUCKETS - 1}u; }
@compute @workgroup_size(64) fn clear(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${BUCKETS}) { atomicStore(&head[id.x], -1); ${LOOSE ? `atomicStore(&head[${FULL0}u + id.x], 0);` : ''} } }
@compute @workgroup_size(64) fn insert(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } ${LOOSE ? `var i = id.x; if (dials.pit.x > 0.) { let blocks = ${Math.floor(N / 32)}u; if (i < blocks * 32u) { i = (i / 32u * 7919u % blocks + u32(dials.pit.x * 4096.) * 613u % blocks) % blocks * 32u + i % 32u; } }   // shuffled in blocks (what lies together in memory is read faster), a new way each step: near the hole only a few of each bucket are looked at, and the last ones in come first` : 'let i = id.x;'}
  let x = p[i].pos; spot[i] = vec4f(x, 0); ${LOOSE ? 'if (body[i].mass == 0. || (dials.pit.x > 0. && dials.stick < .001 && dials.wet == 0. && dials.close < 2. && i > 0u && distance(x, p[0].pos) > ' + (PIT.tear + 1.5) + ' * edge(body[0].suns))) { return; }' : ''} let b = bucketOf(cellOf(x)); next[i] = atomicExchange(&head[b], i32(i)); ${LOOSE ? `atomicAdd(&head[${FULL0}u + b], 1);` : ''}
}
@compute @workgroup_size(64) fn density(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x * ${TURNS}u + u32(dials.turn.x); if (i >= ${N}) { return; } let x = spot[i].xyz; let home = cellOf(x); var rho = 0.; var n = 0u; var seen = 0;
  let way = 1 + 3 * i32(i % 9u); let side = select(way, 27 - way, i % 2u == 0u);   // its own cell first, then the others, each star in another order: where there are more than fit, the same side would always win and the crowd would push itself away
  for (var at = 0; at < 27; at++) {
    let k = (13 + at * side) % 27; let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1;
    var left = min(${CROWD}, ${SEEN} - seen); for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0 && left > 0; j = next[j]) {
      left--; seen++; let y = spot[j].xyz; let d = y - x; let h = H*H - dot(d, d); if (h <= 0. || any(cellOf(y) != c)) { continue; } // too far, or another cell that shares the bucket
      rho += h * h * h; if (n < ${MOST} && j != i32(i)) { near[id.x * ${MOST} + n] = u32(j); n++; }
    }
  }
  let one = H*H; rho = max(rho, one * one * one); // at least itself
  rho *= M * 315. / (64. * PI * pow(H, 9.)); count[i] = n; ${LOOSE ? `count[${N}u + i] = bitcast<u32>(rho)` : 'p[i].rho = rho'};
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
}
/** The same for stars: density is in count, after the numbers of neighbours, the result goes to flow. Thickness here is how quickly a star takes over the speed of the stars around it. */
${LOOSE ? `fn pushes(j: u32) -> f32 { let rho = max(bitcast<f32>(count[${N}u + j]), 1e-6); return pressure(rho) / (rho * rho); }` : 'fn pushes(j: u32) -> f32 { return 0.; }'}
@compute @workgroup_size(64) fn water(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x * ${TURNS}u + u32(dials.turn.x); if (i >= ${N}) { return; } if (body[i].mass == 0.) { flow[i] = vec4f(vec3f(0.), flow[i].w); return; }
  let x = spot[i].xyz; let v = p[i].vel; let pa = pushes(i); var acc = vec3f(0.); var drag = vec3f(0.); var sum = 1.;
  for (var k = 0u; k < count[i]; k++) {
    let j = near[id.x * ${MOST} + k]; let d = spot[j].xyz - x; let r = length(d) + 1e-6; let s = max(H - r, 0.); let c = s / H; drag += c * (p[j].vel - v); sum += c;
    acc -= d / r * M * s * s * 45. / (PI * pow(H, 6.)) * (pa + pushes(j));
  }
  acc *= min(1., 15. / (length(acc) + 1e-6)); flow[i] = vec4f(acc + drag / sum * dials.visc, flow[i].w);
}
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
/** Lets bar and arms form before the first picture, in bigger steps and without the weak pull between the dots. */
@compute @workgroup_size(64) fn settle(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } for (var k = 0; k < 25; k++) { p[id.x].vel += galaxy(id.x, p[id.x].pos, .02) * .02; p[id.x].pos += p[id.x].vel * .02; p[id.x].rho += .02; }
}
/** The big bang, as long as ripples are small: each dot moves along its own line (Zeldovich 1970), the ball as a whole as an even ball does. Until the last time vel holds how far the ripples move it by today. */
@compute @workgroup_size(64) fn swell(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let way = p[id.x].vel; let even = (p[id.x].pos - way * dials.grown.x) / dials.ball.x; spot[id.x].w = 1.;
  p[id.x].pos = even * dials.ball.y + way * dials.grown.y; if (dials.swell == 2.) { p[id.x].vel = even * dials.ball.z + way * dials.grown.z; }
}
/** How the latest move of the mouse went past a place. xy: away from the line it drew, z: how close, 0 = out of reach, 1 = right on it, w: distance from the camera. */
fn passing(x: vec3f) -> vec4f {
  let look = mix(p[u32(mouse.start)].pos, p[u32(mouse.goal)].pos, mouse.part) * mouse.pull + mouse.pan; let o = turn(mouse.cam, x - look) + vec3f(0., 0., mouse.dist);
  let way = mouse.at - mouse.old; let far2 = dot(way, way); if (far2 == 0. || o.z < .002) { return vec4f(0.); }
  let here = o.xy / o.z * ${FOCAL}; let d = here - mouse.old - way * clamp(dot(here - mouse.old, way) / far2, 0., 1.); let r = length(d) + 1e-5;
  return vec4f(d / r, max(1. - r / ${REACH}, 0.), o.z);
}
/** Radius of the edge of a black hole, from where not even light gets out: 2GM / c^2. */
fn edge(suns: f32) -> f32 { return 2. * dials.gravity * SUN * suns / ${LIGHT ** 2}.; }
/** The mouse stirs the stars: it shoves them aside and along with it, then they drift back. Only shifts where a star is drawn (acc, otherwise unused by loose dots). Its orbit goes on undisturbed, so it always finds its way back. */
@compute @workgroup_size(64) fn stir(@builtin(global_invocation_id) id: vec3u) {
  let part = mouse.slice > 0.; if (part && id.x >= ${PART}) { return; } let i = id.x + select(0u, (u32(mouse.slice) - 1u) * ${PART}, part); if (i >= ${N}) { return; } let dt = mouse.dt * select(1., ${SLICES}., part); let b = body[i]; let soon = 1. - exp(-7. * dt); flow[i].w += (select(select(0., radius(i, b), b.mass > 0.), -2.598 * edge(b.suns), b.mass > 0. && b.host == -1.) - flow[i].w) * soon;
  if (dials.pit.x > 0. && i == 0u) { p[i].acc = vec3f(0.); return; }   // too heavy for the mouse
  if (b.mass == 0.) { let host = u32(b.host); p[i].acc += (p[host].pos + p[host].acc - p[i].pos - p[i].acc) * soon; return; }   // sinks into the star that swallowed it
  var shift = p[i].acc * exp(-${RETURN} * dt); let it = passing(p[i].pos + shift); let way = mouse.at - mouse.old;
  if (it.z > 0.) {
    let shove = (it.xy * length(way) + way) * dials.hand * it.z * (2. - it.z);
    shift += turnBack(mouse.cam, vec3f(shove * it.w / ${FOCAL}, 0.)); shift *= min(1., ${REACH * 1.3 / FOCAL} * it.w / (length(shift) + 1e-9));                 // never too far away
  }
  p[i].acc = shift;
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
  if (id.x >= ${N}) { return; } let i = id.x; if (mouse.lit > 0. && i / 64u % 8u != u32(mouse.lit) - 1u) { return; } if (body[i].mass == 0. || body[i].temp > 0. || body[i].host == -1.) { return; } let x = spot[i].xyz;
  let look = mix(p[u32(mouse.start)].pos, p[u32(mouse.goal)].pos, mouse.part) * mouse.pull + mouse.pan; let o = turn(mouse.cam, x - look) + vec3f(0., 0., mouse.dist); if (o.z < .002 || flow[i].w / o.z < .0012 || abs(o.x) > 1.6 * o.z + .02 || abs(o.y) > .7 * o.z + .02) { return; }   // too small to see, or beside the picture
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
/** The mouse in the liquid: a real push. What it touches takes over its speed, so a quick swipe throws liquid off. */
@compute @workgroup_size(64) fn push(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let it = passing(p[id.x].pos); if (it.z <= 0.) { return; } let way = mouse.at - mouse.old;
  var goal = (way + it.xy * length(way) * .4) * it.w / ${FOCAL} * ${2 * PUSH / (STEPS * .004)} * dials.hand; goal *= min(1., 4. / (length(goal) + 1e-6));
  p[id.x].vel += turnBack(mouse.cam, vec3f(goal - turn(mouse.cam, p[id.x].vel).xy, 0.)) * .7 * min(1.5 * it.z, 1.) * min(2. * dials.hand, 1.);
}
${LOOSE ? `@compute @workgroup_size(64) fn wipe(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${CELLS ** 3 * 4 + 2}) { atomicStore(&head[${CELL0}u + id.x], 0); } if (id.x < ${NEARBY}) { atomicStore(&head[${NEAR0}u + id.x], 0); } }
fn wideCell(x: vec3f) -> vec3i { return vec3i(floor(x / ${WIDTH})); }
fn wideBucket(c: vec3i) -> u32 { let u = vec3u(c); return ${NEAR0}u + (((u.x * 73856093u) ^ (u.y * 19349663u) ^ (u.z * 83492791u)) & ${NEARBY - 1}u); }
/** Adds every star to its cell. Heavy ones pull on their own, a black hole with its mass below 0 to tell it apart, and its number instead of its place. */
@compute @workgroup_size(64) fn gather(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let mass = body[id.x].mass; if (mass == 0.) { return; } let x = p[id.x].pos; let suns = body[id.x].suns; let hole = body[id.x].host == -1.;
  if (mass >= ${BIG}. || hole) { let k = atomicAdd(&head[${BIGS}], 1); if (k < ${MOST_BIG}) { atomicStore(&head[${BIG0} + k], i32(id.x)); atomicStore(&head[${NEAR0 + NEARBY}u + u32(k)], atomicExchange(&head[wideBucket(wideCell(x))], k + 1)); } }   // k + 1: 0 is the end
  if (mass >= ${HEAVY}. || hole) { let k = atomicAdd(&head[${SOURCES}], 1); if (k < ${ROOM}) { spot[${N} + k] = select(vec4f(x, suns), vec4f(f32(id.x), 0., 0., -suns), hole); } return; }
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
/** What a sticky star does with another one that is near: pull it in, slow down with it, and remember the heaviest it touches. A black hole does not stick, one has to cross its edge. Stars that a hole tears loose only rub against each other. */
fn meet(i: u32, j: u32, reach: f32) {
  let mass = body[j].mass; if (mass == 0. || j == i) { return; } let d = spot[j].xyz - spot[i].xyz; let r = length(d) + 1e-6; let hole = body[j].host == -1.; var near = size(me) + size(mass); if (hole) { near = brink(body[j]) * 1.08; }
  let gap = r - near; let suns = body[j].suns; if (gap > reach || (hole && gap > 0.) || (black && !hole)) { return; }
  if (!hole) { let s = (1. - max(gap, 0.) / reach) * suns / (suns + mine); let dv = p[j].vel - p[i].vel; drag += dv * s; sum += s; if (torn) { rub += s * dot(dv, dv); return; } grab += d / r * s; }
  let weight = select(suns, suns + 1e6, hole); if (gap < 0. && (weight > heaviest || (weight == heaviest && j < goal))) { heaviest = weight; goal = j; }   // into a hole rather than into any ball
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
var<private> press: vec3f; var<private> packed: f32;
/** Gas next to gas, the two forces of Navier and Stokes: it takes over the speed of what is around it (viscosity, which also heats it) and is pushed away from where it is crowded (pressure). */
fn flows(i: u32, j: u32, all: f32) {   // all: how many stars this one stands for. Divided by how crowded it is on both sides, and along the line between them, so that whatever speed or turning one gets the other one loses (Monaghan 1992)
  let d = spot[j].xyz - spot[i].xyz; let r = length(d) + 1e-6; if (r >= H || j == i || j == 0u || flying(j)) { return; } let s = (1. - r / H) * all; let dv = p[j].vel - p[i].vel; sum += s;
  let fair = 2. / (packed + max(f32(count[j]) / 256., 1.)); let part = dot(dv, d) / r; drag += d / r * part * s * fair * 5.; rub += s * fair * part * part * 5.; press -= d / r * all * fair;
}
/** Everything pulls, however far, as hard as it is heavy. Sticky stars also grab what comes near, and pick the heaviest one they touch to fall into. */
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
  sum = 1.; mine = body[i].suns; heaviest = select(mine, mine + 1e6, black); goal = i;
  let sticky = dials.stick >= .001; let often = select(1., ${TURNS}., sticky);
  if (sticky) { if (i / 64u % ${TURNS}u == u32(dials.turn.x)) {
    let around = wideCell(x); for (var k = 0; k < 27; k++) {
      let c = around + vec3i(k % 3, k / 3 % 3, k / 9) - 1; var left = ${MOST_BIG}; for (var b = atomicLoad(&head[wideBucket(c)]); b > 0 && left > 0; b = atomicLoad(&head[${NEAR0 + NEARBY}u + u32(b) - 1u])) {
        left--; let j = u32(atomicLoad(&head[${BIG0} + b - 1])); if (all(wideCell(spot[j].xyz) == c)) { meet(i, j, ${REACH_OUT} * dials.stick); }
      }
    }
    let home = cellOf(x); let reach = select(H * .6 * dials.stick, H, torn);
    if (!black) { var met = 0; var looks = 0; let far = reach + size(max(me, 1.)) + size(${BIG}.); for (var k = 0; k < 27 && met < 160; k++) { let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1; for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0 && met < 160 && looks < 600; j = next[j]) { looks++; let d = spot[j].xyz - x; if (dot(d, d) > far * far || any(cellOf(spot[j].xyz) != c)) { continue; } if (body[j].mass < ${BIG}.) { met++; meet(i, u32(j), reach); } } } }   // in a crowd some of them will do
    } if (body[i].host < -1.) { body[i].goal = -1.; } else if (goal != i) { body[i].goal = f32(goal + 1u); } else if (torn) { body[i].goal = -1.; }
  }
  if (pit) {
    let caught = i % ${PREY.one}u == u32(dials.pit.z) + 1u && dials.prey.w > 0.;
    let y = x - spot[0].xyz; let r = length(y) + 1e-6; if (r < 1.06 * edge(body[0].suns)) { body[i].goal = 1.; }                    // over the edge
    else if (torn && dials.stick < .001 && dials.chase.w > 0. && !flying(i)) {   // a few of every cell around it, so that no side counts for more
      let home = cellOf(x); packed = max(f32(count[i]) / 256., 1.);
      for (var k = 0; k < 27; k++) {
        let b = bucketOf(home + vec3i(k % 3, k / 3 % 3, k / 9) - 1); let full = atomicLoad(&head[${FULL0}u + b]); let some = min(full, ${N > 3e5 ? 2 : 4}); var j = atomicLoad(&head[b]);
        for (var met = 0; met < some && j >= 0; met++) { flows(i, u32(j), f32(full) / f32(some)); j = next[j]; }
      }
      count[i] = u32(sum * 256.);
      law += press * ${PIT.warm ** 2} / H * dials.gravity * SUN * body[0].suns / r * (1. + .5 * min(p[i].heat, 4.)) * dials.chase.w; p[i].heat += ${PIT.glow} * rub * dt * dials.chase.w;
    }
    if (caught) { p[i].heat = max(p[i].heat, 3.2 * exp(-.25 * dials.prey.w)); }   // the latest cluster glows for a while, or its stream would be lost among the others
    if (dials.pit.w > 0. && caught && body[i].goal == 0.) { let d = dials.prey.xyz - x; law += d * dials.pit.w / pow(dot(d, d) + ${(PREY.wide * .5) ** 2}, 1.5); }   // its own cluster holds it
  }
  spot[i].w = clock; dt *= clock; if (torn && !(pit && dials.stick < .001)) { p[i].heat += ${WARM} * rub / sum * dt * often; }
  twist *= SUN * dials.gravity; twist *= min(1., length(g) * SUN * dials.gravity / (length(twist) + 1e-9));
  p[i].vel += (g * SUN * dials.gravity + twist + law + galaxy(i, x, dt) + grab / sqrt(sum) * ${HOLD} * dials.stick * often) * dt + select(drag / sum, drag, pit && torn && dials.stick < .001) * (1. - exp(-select(${SETTLE} * dials.stick, ${RUB}., torn) * dt * often * select(1., dials.chase.w, pit && torn && dials.stick < .001)));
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
@compute @workgroup_size(64) fn wind(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${N}) { newborn(id.x, own(id.x + 90001u)); } }
/** Right after the big bang: nothing but hydrogen and helium, as much as is measured in the oldest gas. Every dot weighs the same, most of that is dark matter. */
@compute @workgroup_size(64) fn fog(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${N}) { newborn(id.x, 0.); body[id.x].light = vec4f(.755, .245, 0., 0.); body[id.x].suns = M / SUN; body[id.x].heavy = vec4f(0.); body[id.x].stage = 9.; } }
/** gravity and integrate in one go, for a galaxy in which nothing sticks, falls or tears: then only the cells, the halo and the arms pull. */
@compute @workgroup_size(64) fn drift(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let i = id.x; let dt = dials.dt; let x = p[i].pos; var v = p[i].vel + (cells(x) * SUN * dials.gravity + galaxy(i, x, dt)) * dt; v *= min(1., ${LIGHT * .98} / (length(v) + 1e-6));
  p[i].vel = v; p[i].pos = x + v * dt; p[i].rho += dt; if (dials.close > 0.) { spot[i].w = 1.; body[i].angle = (body[i].angle + length(body[i].spin) / (.4 * size(1.) * size(1.)) * dt) % 6.2831853; }   // they only turn where someone can see it
}
/** Every star that is heavy enough presses light elements together into heavier ones, and shines from it. The masses it takes, how long it lasts and how hot that makes it are those of real stars. */
@compute @workgroup_size(64) fn burn(@builtin(global_invocation_id) id: vec3u) {
  let part = dials.slice > 0.; if (part && id.x >= ${PART}) { return; } let i = id.x + select(0u, (u32(dials.slice) - 1u) * ${PART}, part); if (i >= ${N}) { return; } var b = body[i]; if (b.mass == 0. || b.host == -1.) { return; }
  let w = weight(b); let dt = dials.dt * select(1., ${SLICES}., part) * select(spot[i].w, 1., part && dials.pit.x == 0.) * select(1., sqrt(max(1. - edge(body[0].suns) / max(distance(spot[i].xyz, spot[0].xyz), 1e-6), .01)), dials.pit.x > 0.);   // close to the hole they age more slowly
  let life = max(${LIFE} * 182. * pow(max(w, .01), -2.5), ${LIFE} * .055); let was = b.stage; var boom = false;   // the sun: 10 billion years, the heaviest: 3 million
  switch i32(b.stage) {
    case 0: { if (w >= .08 && b.light.x > .2) { b.stage = 1.; b.done = select(0., b.done, b.mass == 1.); } else if (w >= .5 && b.light.y > .2) { b.stage = 2.; } else if (w >= 8. && b.light.z > .02) { b.stage = 3.; } }              // below that it never gets hot enough: a planet or a brown dwarf
    case 1: { let k = min(dt / life, .08); b.done += k; let f = min(b.light.x, k * clamp(.1 + .02 * w, .1, .5)); b.light += vec4f(-f, f, 0., 0.); if (b.done >= 1. || b.light.x < .02) { b.stage = select(7., 2., w >= .45); } }                     // 4 H -> He
    case 2: { let k = min(dt / (life * .1), .08); b.done += k; let f = min(b.light.y, k * .3); b.light += vec4f(0., -f, .45 * f, .55 * f); if (b.done >= 1.) { b.stage = select(7., 3., w >= 8.); } }   // 3 He -> C, C + He -> O
    case 3: { let k = min(dt / (life * .002), .08); b.done += k; let f = b.light.z * k; b.light.z -= f; b.heavy += vec4f(.6, .4, 0., 0.) * f; if (b.done >= 1.) { b.stage = 4.; } }                      // C + C -> Ne, Mg
    case 4: { let k = min(dt / (life * .001), .08); b.done += k; let f = b.heavy.x * k; b.heavy += vec4f(-1., .5, 0., 0.) * f; b.light.w += .5 * f; if (b.done >= 1.) { b.stage = 5.; } }                    // Ne -> O, Mg
    case 5: { let k = min(dt / (life * .001), .08); b.done += k; let f = b.light.w * k * .6; b.light.w -= f; b.heavy.z += f; if (b.done >= 1.) { b.stage = 6.; } }                                          // O + O -> Si
    case 6: { let k = min(dt / (life * .001), .08); b.done += k; let f = b.heavy.z * k; b.heavy += vec4f(0., 0., -1., 1.) * f; if (b.done >= 1.) { boom = true; } }                                       // Si -> Fe. Iron gives no more heat: nothing holds the star up
    case 7: { b.done += dt / 20.; if (b.light.x > .3 && b.mass > 1.) { b.stage = 1.; } else if (w > 1.44) { b.light *= .1; b.heavy = vec4f(.02, .03, .2, .65); boom = true; } }                               // above 1.44 suns a white dwarf explodes and leaves mostly iron (Chandrasekhar)
    case 8: { b.done += dt / 20.; }
    default: {
      b.done += dt / 2.; if (dials.age == 0.) { break; }
      if (dials.swell > 0.) { p[i].heat = -min(3. * dials.hot, 1.); }                            // in the fog nothing can be told apart: the whole sky glows. It cools as space grows, and matter is seen when it is too cold to shine
      let c = vec3u(clamp((spot[i].xyz / ${SPAN} * .5 + .5) * ${CELLS}., vec3f(0.), vec3f(${CELLS - 1}.))); let crowd = f32(atomicLoad(&head[${CELL0}u + 4u * (c.x + ${CELLS}u * (c.y + ${CELLS}u * c.z))])) / 1000.; let luck = own(i + 70001u);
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
}
/** Three random numbers for star i, others for every k (pcg3d, Jarzynski and Olano 2020). In whole numbers, so that they stay random however long it runs. */
fn chance(i: u32, k: u32) -> vec3f { var v = vec3u(i, k, 77003u) * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> vec3u(16u); v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return vec3f(v >> vec3u(8u)) / 16777216.; }
fn bell(u: vec3f) -> vec3f { let a = sqrt(-2. * log(max(u.x, 1e-6))); return vec3f(a * cos(6.2832 * u.y), a * sin(6.2832 * u.y), sqrt(3.) * (2. * u.z - 1.)); }
/** The black hole button: star 0 in the middle becomes the hole. All the others stay where they are and go on as they were, as much faster as it takes to go round it. */
@compute @workgroup_size(64) fn dig(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let i = id.x; const HOLE = ${PIT.pull / .05 * SUNS}; let gm = dials.gravity * SUN * HOLE; let rs = edge(HOLE);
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
  newborn(i, own(i + 90001u)); p[i].pos = dials.prey.xyz + out; p[i].vel = dials.chase.xyz + bell(chance(i, shot + 2u)) * ${Math.sqrt(PREY.pull / PREY.wide) * .45}; p[i].acc = vec3f(0.); p[i].du = 0.; p[i].heat = 0.;
}
@compute @workgroup_size(64) fn home(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let i = id.x; let orbit = body[i].orbit; let l2 = orbit * orbit; let r = select(sqrt((l2 + sqrt(l2 * l2 + ${4 * HALO * HALO_CORE ** 2} * l2)) / ${2 * HALO}), .1 + .3 * own(i), orbit == 0.);
  let x = p[i].pos; if (abs(length(x) - r) < .25 && length(p[i].vel) < 1.) { return; }
  let a = own(i + 17u) * 6.2832; let n = select(vec3f(${PLANE.axis}), normalize(vec3f(own(i + 31u), own(i + 977u), own(i + 5003u)) - .5), orbit == 0.); let e = normalize(cross(n, vec3f(.31, .2, .93))); let out = e * cos(a) + cross(n, e) * sin(a);
  let place = out * r + n * (own(i + 401u) - .5) * .03; p[i].acc += x - place; p[i].pos = place; p[i].vel = cross(n, out) * r * sqrt(${HALO} / (r * r + ${HALO_CORE ** 2}));   // acc: it is seen to glide there
}
/** Stars that touch become one. A star falls in only if the other one is not about to fall somewhere itself: it leaves its mass, speed, place, orbit and spin, seen from the other one, for grow. Hitting off-centre makes the other one turn, so no turning is ever lost. With no stickiness everything comes apart again. */
@compute @workgroup_size(64) fn fall(@builtin(global_invocation_id) id: vec3u) {
  let eighth = dials.slice > 0. && dials.pit.x == 0.; if (eighth && id.x >= ${PART}) { return; } let i = id.x + select(0u, (u32(dials.slice) - 1u) * ${PART}, eighth); if (i >= ${N}) { return; } let b = body[i];
  if (dials.stick < .001 && dials.pit.x > 0. && (i == 0u || (b.mass == 0. && b.host == 0.))) { return; }   // the hole stays, and nothing comes out of it
  if (dials.stick < .001 && (dials.pit.x == 0. || b.goal != 1.)) { if (b.mass != 1. || b.host < 0.) { p[i].du = b.orbit; newborn(i, own(i + 90001u)); } return; }
  if (b.mass == 0.) {
    let host = u32(b.host); let h = body[host]; if (h.mass == 0.) { body[i].host = h.host; return; } if (h.mass > 1. || pitted(host)) { return; }   // still in there
    let side = vec3f(own(i), own(i + 7919u), own(i + 104729u)) - .5; p[i].pos = p[host].pos + side * .03; p[i].vel = p[host].vel + side * .1; p[i].acc = vec3f(0.); p[i].du = 0.;
    if (p[host].heat > 8.) { let out = normalize(side + 1e-5); p[i].pos = p[host].pos + out * .03; p[i].vel = p[host].vel + out * (.3 + .5 * own(i + 401u)); p[i].heat = 12.; }   // it exploded
    body[i].spin = start(i); body[i].light = h.light; body[i].heavy = h.heavy; body[i].suns = birth(i); body[i].stage = 0.; body[i].done = 0.; body[i].goal = -1.; body[i].mass = 1.; return;   // its ball was torn apart: it is a star of its own again
  }
  if (b.goal < 0.) { if (b.mass > 1.) { body[i].mass = 1.; body[i].host = -9.; body[i].spin = start(i); body[i].suns = birth(i); p[i].du = 0.; } else if (b.host < -1.) { body[i].host = select(b.host + 1., 0., b.host == -2.); } return; }
  if (b.goal == 0.) { if (b.host >= 0. && squeeze(b) > ${HOLDS}) { body[i].host = -1.; } return; }   // too heavy for its own pressure: it collapses
  let host = u32(b.goal) - 1u; if (body[host].goal != 0.) { return; } let at = ${FALL0}u + 20u * host; let part = b.suns / body[host].suns; let k = part * 65536. * grain(host);   // weighed against the other one, so that both rocks and giants add up exactly
  let v = vec3i(round((p[i].vel - p[host].vel) * k)); let x = vec3i(round((p[i].pos - p[host].pos) * k)); atomicAdd(&head[at], i32(b.mass)); atomicAdd(&head[at + 7u], i32(round((p[i].du - p[host].du) * k)));
  atomicAdd(&head[at + 1u], v.x); atomicAdd(&head[at + 2u], v.y); atomicAdd(&head[at + 3u], v.z); atomicAdd(&head[at + 4u], x.x); atomicAdd(&head[at + 5u], x.y); atomicAdd(&head[at + 6u], x.z);
  let s = vec3i(round((b.spin - body[host].spin + cross(p[i].pos - p[host].pos, p[i].vel - p[host].vel)) * k * 16.)); atomicAdd(&head[at + 8u], s.x); atomicAdd(&head[at + 9u], s.y); atomicAdd(&head[at + 10u], s.z);
  let fine = part * 1048576. * grain(host); let a = vec4i(round(b.light * fine)); let c = vec4i(round(b.heavy * fine)); atomicAdd(&head[at + 11u], i32(round(fine))); for (var e = 0u; e < 4u; e++) { atomicAdd(&head[at + 12u + e], a[e]); atomicAdd(&head[at + 16u + e], c[e]); }
  body[i].mass = 0.; body[i].host = f32(host);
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
  let dt = dials.dt${LOOSE ? ' * spot[id.x].w' : ''}; p[id.x].vel += ${LOOSE ? 'flow[id.x].xyz * dials.wet' : 'p[id.x].acc'} * dt; p[id.x].pos += p[id.x].vel * dt;   // stars: each has a clock of its own
${LOOSE ? `  p[id.x].rho += dt; // loose dots have no density, the place holds the time
  let b = body[id.x]; let wide = size(max(b.mass, 1.)); body[id.x].angle = (b.angle + length(b.spin) / (.4 * wide * wide) * dt) % 6.2831853;   // the same spin turns a small ball faster than a big one, like a skater pulling in the arms` : '  p[id.x].heat = (p[id.x].heat + GLOW * p[id.x].du * dials.dt) * exp(-COOL * dials.dt);'}
}`
const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' }).catch(() => null)
if (!adapter) throw sorry('No WebGPU')
// Asks for nothing beyond what every WebGPU device has: 8 buffers per pass, the biggest one 128 MB. Timings are for whoever works on this, see README.md
/** Starts again with the next smaller number of stars, if there is one and nobody asked for a number. */
function fewerStars() { const fewer = LOOSE && !ASKED && STEPS_DOWN.find(n => n < N); if (fewer) { sessionStorage.setItem('stars', String(fewer)); location.reload() } return !!fewer }
const DEV = import.meta.env.DEV, gpu = await adapter.requestDevice({ requiredFeatures: DEV && adapter.features.has('timestamp-query') ? ['timestamp-query'] : [] }).catch(e => { throw sorry(String(e)) })
gpu.lost.then(e => sorry(e.message, 'The graphics card stopped drawing. Reload the page to start again.'))
gpu.onuncapturederror = e => { console.error(e.error.message); if (e.error instanceof GPUOutOfMemoryError && fewerStars()) return; if (tick < 100) sorry('Does not run here') }   // a shader that this browser does not take shows in the first pictures
const module = shader(gpu, 'sim', code)

// two balls of fluid on an off-centre collision course; an even grid, so that they start calm: the points nearest to the middle
const step = .4 * Math.cbrt(4.18879 / HALF), side = Math.ceil(.45 / step), line = Array.from({ length: side * 2 + 1 }, (_, i) => (i - side) * step), jitter = () => (Math.random() - .5) * step * .1
const ball = line.flatMap(x => line.flatMap(y => line.map(z => [x, y, z]))).sort((a, b) => Math.hypot(...a) - Math.hypot(...b)).slice(0, HALF)
// neighbours in space should be neighbours in memory too (Morton order), the GPU reads them faster
const spread = (v: number) => { let o = 0; for (let b = 0; b < 8; b++) o |= (v >> b & 1) << 3 * b; return o }, morton = (r: number[]) => r.reduce((o, v, k) => o | spread(Math.floor((v + 1) * 20)) << k, 0)
ball.sort((a, b) => morton(a) - morton(b))


const data = LOOSE ? galaxy(N, SOFT) : new Float32Array(N * 12)
if (!LOOSE) for (let i = 0; i < N; i++) {
  const side = i < HALF ? -1 : 1, [x, y, z] = ball[i % HALF]
  data.set([side * .8 + x + jitter(), y + jitter(), z + jitter(), 0, 0, side * .25, 0, 0], i * 12)
}
const particles = gpu.createBuffer({ size: data.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC })
gpu.queue.writeBuffer(particles, 0, data)
const fresh = (size: number) => gpu.createBuffer({ size, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC })
const buffers = [particles, fresh((LOOSE ? NEAR0 + NEARBY + MOST_BIG : BUCKETS) * 4), fresh(N * 4), fresh((LOOSE ? FIELD + NODES ** 3 : N) * 16), fresh(SHARE * MOST * 4), fresh(N * (LOOSE ? 8 : 4))]
const clock = gpu.createBuffer({ size: 144, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
const mouse = gpu.createBuffer({ size: 80, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST }), flow = fresh(N * (LOOSE ? 80 : 16))
// how merged stars are: see struct Body
const WIDE = 20, bodies = gpu.createBuffer({ size: N * WIDE * 4, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC }), blank = new Float32Array(N * WIDE); for (let i = 0; i < N; i++) { blank[i * WIDE] = 1; blank[i * WIDE + 3] = data[i * 12 + 11] } gpu.queue.writeBuffer(bodies, 0, blank)   // WIDE: numbers per star
const bound = [...buffers, clock, mouse, flow, bodies]
const layout = gpu.createBindGroupLayout({ entries: bound.map((b, binding) => ({ binding, visibility: GPUShaderStage.COMPUTE, buffer: { type: b === clock || b === mouse ? 'uniform' : 'storage' } })) })
const group = gpu.createBindGroup({ layout, entries: bound.map((buffer, binding) => ({ binding, resource: { buffer } })) })
const pass = (entryPoint: string, count = N) => ({ groups: Math.ceil(count / 64), pipe: gpu.createComputePipeline({ layout: gpu.createPipelineLayout({ bindGroupLayouts: [layout] }), compute: { module, entryPoint } }) })
const gravity = pass('gravity'), stir = pass(LOOSE ? 'stir' : 'push'), insert = pass('insert'), move = pass('integrate'), clear = pass('clear', BUCKETS), rub = [pass('density', SHARE), pass(LOOSE ? 'water' : 'force', SHARE)]
const goHome = LOOSE ? pass('home') : undefined; let sticky = false
const before = LOOSE ? [pass('wipe', CELLS ** 3 * 4 + 2), pass('gather'), pass('list', CELLS ** 3), pass('join1', 4096), pass('join2', 512), pass('join3', 64), pass('field', NODES ** 3)] : [], burn = LOOSE ? [pass('burn')] : [], after = LOOSE ? [pass('fall'), pass('grow'), ...burn] : [], swell = LOOSE ? [pass('swell')] : [], shine = LOOSE ? pass('shine') : undefined
const drift = LOOSE ? pass('drift') : undefined, some = <T extends { groups: number }>(step: T) => ({ ...step, groups: Math.ceil(PART / 64) }), burnSome = burn.map(some), fallSome = after.slice(0, 1).map(some), growOne = { ...after[1], groups: 1 }, stirSome = some(stir)
/** Nothing sticks, falls or tears, and has not for a while: then most of the work can be left out. quiet: for how many steps. */
let quiet = 0; const calmNow = () => quiet > 90
/** Is the camera so close that the worlds it sees need light? Inside of a star it sees none. */
const near = () => deep.cover < 1 && (lens.pull > .05 || lens.dist < 1.8 + size(1) * 2.6 / .0012)
/** What has to be done this step. In the big bang, before matter falls together, `swell` is the exact answer. */
const todo = (tick: number) => space[3] ? [clear, insert, ...before, ...burn, ...swell]
  : calmNow() ? [...(near() ? [clear, insert] : []), ...(tick % 4 ? [] : before), drift!, ...burnSome, ...fallSome]
  : [clear, insert, ...(isWet() ? rub : []), ...(tick % GRAVITY_EVERY ? [] : [...(pit.on && now[4] < .001 && tick % 4 ? [] : before), gravity, ...(pit.on && now[4] < .001 ? [after[0], growOne, ...burnSome] : after)]), move]
/** What is remembered between visits. Some browsers forbid it, or have no room, then nothing is. */
const memory = { getItem(name: string) { try { return localStorage.getItem(name) } catch { return null } }, setItem(name: string, value: string) { try { localStorage.setItem(name, value) } catch {} } }
/** A slider of index.html, from 0 to 1. Speed and mouse force are remembered, the others start afresh, so that a reload always brings back the plain galaxy. */
function slider(name: string, start: number) {
  const input = document.querySelector<HTMLInputElement>(`input[name=${name}]`)!, keep = name === 'pace' || name === 'mouse', saved = keep ? parseFloat(memory.getItem(name) ?? '') : NaN
  const fill = () => input.style.setProperty('--at', input.value)   // the bright part of the track, up to the knob
  input.value = String(saved >= 0 && saved <= 1 ? saved : start); fill(); input.oninput = () => { if (keep) memory.setItem(name, input.value); fill() }
  input.ondblclick = () => { input.value = String(start); input.dispatchEvent(new Event('input')) }   // a double click puts it back
  return input
}
const pace = slider('pace', Math.sqrt(USUAL / FASTEST)), dials = Object.entries(DIALS).map(([name, [from, to, start, room]]) => ({ to, input: slider(name, start), get value() { return from + (to - from) * this.input.valueAsNumber ** room } }))
/** What the simulation should run with. The pace is squared, so that slow speeds, where small differences show, get more room. */
const wanted = () => [.004 * (LOOSE ? FASTEST * pace.valueAsNumber ** 2 : 1), ...dials.map(dial => dial.value)]
/** Do stars push and drag each other? Not while density is at the right end and thickness at the left. */
const isWet = () => !LOOSE || now[2] < dials[1].to * .99 || now[3] > .01
let now = wanted(), space = CALM_SPACE   // space: what the big bang changes, see struct Dials
// The sliders sit above the speed bar and fold away with the button in it, and on small screens until you ask for them. The liquid has no speed bar, there they always show
const bar = document.querySelector<HTMLElement>('#speed')!, panel = document.querySelector<HTMLElement>('#dials')!, fold = document.querySelector<HTMLButtonElement>('#fold')!
const show = (on: boolean) => { panel.hidden = !on; fold.ariaExpanded = String(on) }
bar.hidden = !LOOSE; show(!LOOSE || (memory.getItem('panel') ?? (innerWidth < 600 || innerHeight < 800 ? 'closed' : 'open')) !== 'closed'); fold.onclick = () => { show(!!panel.hidden); memory.setItem('panel', panel.hidden ? 'closed' : 'open') }
const timer = new Timer(gpu), canvas = document.querySelector('canvas')!, draw = createRenderer(gpu, canvas, particles, N, timer, LOOSE, flow, bodies), stats = document.querySelector('pre')!

// Camera. Drag turns, scrolling zooms in on the star under the mouse and stays with it, a click flies to another star, Escape goes back.
const CLOSEST = LOOSE ? size(1) * 4.3 : .012, FARTHEST = AWAY * 10
const lens: Lens = { yaw: 0, pitch: LOOSE ? .75 : .3, dist: AWAY, from: 0, to: 0, move: 1, pull: 0, pan: [0, 0, 0], hole: -1, exact: false, sky: [0, 0, 0] }
let tick = 0, want = AWAY, picking = false, press = { x: 0, y: 0 }
/** Copies something back from the graphics card. */
async function fetchBack(from: GPUBuffer, start: number, size: number) {
  const copy = gpu.createBuffer({ size, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }), enc = gpu.createCommandEncoder(); enc.copyBufferToBuffer(from, start, copy, 0, size); gpu.queue.submit([enc.finish()])
  await copy.mapAsync(GPUMapMode.READ).catch(() => new Promise<never>(() => {})); const out = new Float32Array(copy.getMappedRange()).slice(); copy.destroy(); return out   // it only fails when the graphics card is gone: then nobody waits for it any more
}
/** The way into a star, down to its atoms. */
const deep = createDeep(gpu, HDR, .004 * FASTEST * USUAL, i => Promise.all([fetchBack(bodies, i * WIDE * 4, WIDE * 4), fetchBack(flow, (N + 4 * i + 3) * 16 + 12, 4)]))
/** The star closest to a place on the screen, -1 = none within `reach` pixels. */
async function starAt(mx: number, my: number, reach: number) {
  const [q, b] = await Promise.all([fetchBack(particles, 0, data.byteLength), fetchBack(bodies, 0, N * WIDE * 4)]), { yaw, pitch, dist, from, to, move, pull, pan } = lens, sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch)
  const look = [0, 1, 2].map(k => (q[from * 12 + k] * (1 - move) + q[to * 12 + k] * move) * pull + pan[k]); let best = -1, near = reach
  for (let i = 0; i < N; i++) {
    const mass = b[i * WIDE]; if (!mass) continue
    const [x, y, z] = [0, 1, 2].map(k => q[i * 12 + k] + q[i * 12 + 8 + k] - look[k]), x1 = cy * x + sy * z, z1 = cy * z - sy * x, depth = sp * y + cp * z1 + dist; if (depth < .4 * dist) continue
    const s = 1.7 * innerHeight / 2 / depth, d = Math.max(0, Math.hypot(innerWidth / 2 + x1 * s - mx, innerHeight / 2 - (cp * y - sp * z1) * s - my) - (mass > 1 ? size(mass) * s : 0)); if (d < near) { near = d; best = i }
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
  pit.on = false; holeButton.ariaPressed = 'false'
  gpu.queue.writeBuffer(particles, 0, fog(data, armsWait(), beginning())); age = AGES.first; riding = true; homing = false; sticky = false; deep.goal = deep.dive = 0; now[4] = 0
  Object.assign(lens, { pull: 0, pan: [0, 0, 0], hole: -1, from: 0, to: 0, move: 1 }); clearTimeout(faded)
  const enc = gpu.createCommandEncoder(), c = enc.beginComputePass(); gpu.queue.writeBuffer(clock, 0, new Float32Array(32)); c.setBindGroup(0, group); c.setPipeline(fogPass!.pipe); c.dispatchWorkgroups(fogPass!.groups); c.end(); gpu.queue.submit([enc.finish()])
}
/** Runs something once on every star. */
function once(...steps: { pipe: GPUComputePipeline; groups: number; times?: number }[]) {
  const enc = gpu.createCommandEncoder(), c = enc.beginComputePass(); c.setBindGroup(0, group); for (const { pipe, groups, times = 1 } of steps) { c.setPipeline(pipe); for (let k = 0; k < times; k++) c.dispatchWorkgroups(groups) } c.end(); gpu.queue.submit([enc.finish()])
}
/** The plain galaxy, with its arms. */
function begin() { gpu.queue.writeBuffer(particles, 0, data); gpu.queue.writeBuffer(clock, 0, new Float32Array([...now, 0, 0, ...space, ...new Array(12).fill(0)])); once({ ...pass('settle'), times: 80 }, pass('wind')) }
// The black hole: the star in the middle becomes one, in the galaxy as it is, with all its stars and worlds. Now and then a star cluster comes too close. Pressing the button again brings the plain galaxy back.
const holeButton = document.querySelector<HTMLButtonElement>('#hole')!, digPass = LOOSE ? pass('dig') : undefined, lurePass = LOOSE ? pass('lure') : undefined, NEAR = 1.15
const pit = { on: false, time: 0, next: 0, turn: -1, since: 0, start: false, x: [0, 0, 0], v: [0, 0, 0] }
/** Everything the shaders have to know, see struct Dials. */
const settings = () => { const sliced = LOOSE && !age && (calmNow() || (pit.on && now[4] < .001)); return new Float32Array([...now, +isWet(), age, ...space.slice(0, 7), sliced ? 1 + tick % SLICES : 0, ...space.slice(8, 11), near() ? (lens.pull > .05 || lens.dist < .7 ? 2 : 1) : 0, pit.on ? pit.time : 0, +pit.start, Math.max(pit.turn, 0), pit.on && pit.turn >= 0 && pit.since < 2.5 ? PREY.pull : 0, ...pit.x, pit.on && pit.turn >= 0 ? pit.since : 0, ...pit.v, tick % 2 * 2, tick % TURNS, 0, 0, 0]) }   // tick % 2: gas rubs in every second step, twice as hard
holeButton.onclick = () => {
  const story = age > 0; age = deep.goal = deep.dive = 0; space = CALM_SPACE; riding = homing = false; clearTimeout(faded); clockFace.style.opacity = '0'; pit.on = !pit.on; holeButton.ariaPressed = String(pit.on); lens.sky = [0, 0, 0]
  if (!pit.on) { Object.assign(lens, { pull: 0, pan: [0, 0, 0], hole: -1, from: 0, to: 0, move: 1 }); sticky = false; now = wanted(); want = AWAY; begin(); return }
  Object.assign(pit, { time: 1e-4, next: 2.5, turn: -1, since: 0, start: false }); if (story) { now = wanted(); begin() }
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
const hand = { x: 0, y: 0, oldX: 0, oldY: 0, here: false }   // the mouse, in the units of struct Mouse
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
  if (e.buttons || e.target !== canvas || !hand.here) { hand.oldX = hand.x; hand.oldY = hand.y }   // turning the view, or just arrived: nothing to stir
  hand.here = e.target === canvas
}
document.documentElement.onpointerleave = () => { hand.here = false }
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
if (LOOSE) begin()
let last = performance.now(), moved = last, inside = false   // inside: of a star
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
/** If the graphics card needs more than 50 ms for a picture in the first seconds: starts again with fewer stars. (Not the time between two pictures: browsers draw less often in a covered window.) */
let looked = 0, cost = 0, ready = 0
async function timed() {
  if (!LOOSE || ASKED || looked > 100) return
  const sent = performance.now(); await gpu.queue.onSubmittedWorkDone(); const now = performance.now(), took = (now - Math.max(sent, ready)) / 1000; ready = now
  looked++; if (looked > 20 || (looked > 3 && took > .25)) cost += took   // the first pictures are always slow
  if (cost <= 4 || looked > 100) return
  looked = 101; fewerStars()
}
requestAnimationFrame(function frame(t) {
  if (ended) return
  requestAnimationFrame(frame); if (t - last < 10) return   // screens with 120 pictures per second would run the galaxy at twice the speed
  const dt = Math.min(.25, (t - last) / 1000); pace60(t - last); last = t
  want = Math.max(want, closest); const before = lens.dist, free = panning && !homing; deep.glide(dt); if (deep.dive < .05) lens.dist *= (want / lens.dist) ** (1 - Math.exp(-dt * 5)); lens.move += (1 - lens.move) * (1 - Math.exp(-dt * 10))
  if (free) slide(hand.x * (before - lens.dist) / FOCAL, hand.y * (before - lens.dist) / FOCAL)   // what is under the mouse stays there
  else { const k = 1 - Math.exp(-dt * 8); lens.pull += ((LOOSE ? 1 - smooth(1.2, AWAY * .95, lens.dist) : 0) - lens.pull) * k; lens.pan = lens.pan.map(v => v * (1 - k)) }
  now = wanted().map((v, i) => now[i] + (v - now[i]) * (1 - Math.exp(-dt * 8))); if (age) next(); if (pit.on) circle(); quiet = LOOSE && !age && !pit.on && !isWet() && now[4] < .001 ? quiet + 1 : 0; gpu.queue.writeBuffer(clock, 0, settings())   // glides to new values
  const seen = deep.step(lens, t / 1000, dt, hand, panning, now); if (deep.text) { clockFace.hidden = false; clockFace.style.opacity = '1'; clockFace.textContent = deep.text } else if (inside && !age) clockFace.style.opacity = '0'; inside = !!deep.text
  timer.begin()
  const enc = gpu.createCommandEncoder(), c = enc.beginComputePass({ timestampWrites: timer.pass('physics') })
  c.setBindGroup(0, group)
  if (pit.on && pit.start) { c.setPipeline(lurePass!.pipe); c.dispatchWorkgroups(lurePass!.groups) }
  if (goHome && sticky && now[4] < .001 && !pit.on) { c.setPipeline(goHome.pipe); c.dispatchWorkgroups(goHome.groups) } sticky = now[4] >= .001
  for (let s = 0; s < STEPS; s++, tick++) for (const step of todo(tick)) { c.setPipeline(step.pipe); c.dispatchWorkgroups(step.groups) }
  if (hand.x !== hand.oldX || hand.y !== hand.oldY || !calmNow()) moved = t; const idle = t - moved > 6000   // every star is back where it was
  gpu.queue.writeBuffer(mouse, 0, new Float32Array([lens.yaw, lens.pitch, 0, 0, hand.oldX, hand.oldY, hand.x, hand.y, LOOSE ? lens.dist : LIQUID_AWAY, lens.from, lens.to, lens.move, lens.pull, dt, pit.on || N > 1e5 ? 1 + tick % 8 : 0, idle ? 1 + tick % SLICES : 0, ...lens.pan, 0]))
  hand.oldX = hand.x; hand.oldY = hand.y
  c.setPipeline(stir.pipe); c.dispatchWorkgroups((idle ? stirSome : stir).groups); if (shine && near() && !(age && age < AGES.disc)) { c.setPipeline(shine.pipe); c.dispatchWorkgroups(shine.groups) }
  c.end()
  draw(enc, seen, deep, sharp)
  const read = timer.end(enc); gpu.queue.submit([enc.finish()]); read(); const sent = performance.now(); gpu.queue.onSubmittedWorkDone().then(() => { spent = performance.now() - sent }); timed()
  if (!stats.hidden) stats.textContent = Object.entries(timer.ms).map(([k, v]) => `${k.padEnd(8)} ${v.toFixed(2)} ms`).join('\n')
})
