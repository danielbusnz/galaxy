(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();function e(e,t,n){let r=e.createShaderModule({code:n,label:t}),i=n.split(`
`);return r.getCompilationInfo().then(e=>{for(let n of e.messages)if(n.type===`error`){let e=Math.max(0,n.lineNum-3);console.error(`WGSL ${t}:${n.lineNum}:${n.linePos} ${n.message}
`+i.slice(e,n.lineNum+2).map((t,n)=>`${e+n+1}| ${t}`).join(`
`))}}),r}var t=class{max;ms={};names=[];free=[];set;buf;constructor(e,t=32){if(this.max=t,e.features.has(`timestamp-query`)){this.set=e.createQuerySet({type:`timestamp`,count:t*2}),this.buf=e.createBuffer({size:t*16,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC});for(let n=0;n<4;n++)this.free.push(e.createBuffer({size:t*16,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}))}}begin(){this.names=[]}pass(e){if(!this.set||this.names.length>=this.max)return;let t=this.names.push(e)-1;return{querySet:this.set,beginningOfPassWriteIndex:t*2,endOfPassWriteIndex:t*2+1}}end(e){let t=this.names,n=t.length?this.free.pop():void 0,r=t.length*16;return n?(e.resolveQuerySet(this.set,0,t.length*2,this.buf,0),e.copyBufferToBuffer(this.buf,0,n,0,r),()=>{n.mapAsync(GPUMapMode.READ,0,r).then(()=>{let e=new BigInt64Array(n.getMappedRange(0,r)),i={};t.forEach((t,n)=>{i[t]=(i[t]??0)+Number(e[n*2+1]-e[n*2])/1e6});for(let e in i)i[e]>=0&&i[e]<1e3&&(this.ms[e]=this.ms[e]===void 0?i[e]:this.ms[e]*.92+i[e]*.08);n.unmap(),this.free.push(n)}).catch(()=>{})}):()=>{}}},n=6,r=3e6,i=`rgba16float`,a=[2e5,1e5,45e3],o=Math.min(Math.floor(Number(new URLSearchParams(location.search).get(`stars`)))||0,5e5),s=o>=1e3?o:Number(sessionStorage.getItem(`stars`))||a[matchMedia(`(pointer: coarse)`).matches?2:0],c=s/4500,l=1/Math.cbrt(c),u=s*2.33,d=4.6,f=.0028*l,p=.009,m=e=>f+p*l*(Math.cbrt(e)-1),h=1.7,g=`struct Cam { yaw: f32, pitch: f32, size: vec2f }
fn turn(cam: Cam, p: vec3f) -> vec3f {   // world to view, z points away from the camera
  let s = sin(vec2f(cam.yaw, cam.pitch)); let c = cos(vec2f(cam.yaw, cam.pitch));
  let q = vec3f(c.x*p.x + s.x*p.z, p.y, c.x*p.z - s.x*p.x); return vec3f(q.x, c.y*q.y - s.y*q.z, s.y*q.y + c.y*q.z);
}
fn turnBack(cam: Cam, p: vec3f) -> vec3f {
  let s = sin(vec2f(cam.yaw, cam.pitch)); let c = cos(vec2f(cam.yaw, cam.pitch));
  let q = vec3f(p.x, c.y*p.y + s.y*p.z, c.y*p.z - s.y*p.y); return vec3f(c.x*q.x - s.x*q.z, q.y, s.x*q.x + c.x*q.z);
}
`,_=`/** Stars that merged. mass: how many stars it is made of, 0 = swallowed; host: by whom, -1 = it is a black hole, -9 to -2 = just torn apart, waiting for the stars in it to come out; goal: number + 1 of the star it is about to fall into, 0 = none, -1 = being torn apart; orbit: the one it was born on (see calm).
spin: how it turns around itself, as angular momentum per mass, along its axis; angle: how far it has turned.
light, heavy: which part of it is hydrogen, helium, carbon, oxygen; neon, magnesium, silicon, iron. suns: how much of that there is, in masses of the sun, added up over the stars in it.
stage: 0 = nothing fuses, 1 to 6 = fuses hydrogen, helium, carbon, neon, oxygen, silicon, 7 = white dwarf, 8 = neutron star, 9 = cloud of gas; done: how much of that stage is over, 0 to 1; temp: of the surface, in kelvin, 0 = does not shine. */
struct Body { mass: f32, host: f32, goal: f32, orbit: f32, spin: vec3f, angle: f32, light: vec4f, heavy: vec4f, suns: f32, stage: f32, done: f32, temp: f32 }
fn hash(p: vec3f) -> f32 { let v = vec3u(vec3i(floor(p)) + 32768) * vec3u(1597334677u, 3812015801u, 2798796415u); let h = (v.x ^ v.y ^ v.z) * 1597334677u; return f32((h ^ (h >> 16u)) & 0xffffffu) / 16777215.; }
fn own(i: u32) -> f32 { return hash(vec3f(f32(i), 7., 3.)); }     // a number of its own for every star
fn size(mass: f32) -> f32 { return ${f} + ${p*l} * (pow(mass, 1. / 3.) - 1.); }
/** The kind of thing star i is born as: 0 = star, 1 = gas giant, 2 = ice, 3 = rock, 4 = iron, 5 = carbon. */
fn kind(i: u32) -> i32 { let k = own(i + 60013u); return i32(k > .7) + i32(k > .8) + i32(k > .88) + i32(k > .95) + i32(k > .98); }
/** Its mass in suns. The big blue ones live in the disc, the old middle has only small ones left. */
fn birth(i: u32) -> f32 {
  let k = kind(i); let h = own(i); 
  switch k { case 1: { return .0003 * pow(40., h); } case 2: { return 1e-6 * pow(50., h); } case 3: { return 3e-7 * pow(50., h); } case 4: { return 5e-8 * pow(20., h); } case 5: { return 3e-6 * pow(5., h); } default: {} }   // from a third of Jupiter to 12 of them, up to Neptune, Mars to 5 earths, Mercury and smaller
  let blue = hash(vec3f(f32(i), 5., 9.)) < smoothstep(.12, .45, f32(i) / ${s}.); return select(.4 + .6 * h, 2.3 + 4. * h + select(0., 8., h > .985), blue);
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
  return (size(max(b.mass, 1.)) + ${f} * (.9 * h * h - .4)) * k; }
`,v=e=>`
struct P { pos: vec3f, rho: f32, vel: vec3f, heat: f32, acc: vec3f, du: f32 }
const R = ${.058*Math.cbrt(4096/e)};      // radius of a drawn ball, a bit more than the distance between particles
const FOCAL = ${h};
const DIST = f32(3);     // camera to centre
const SUN = vec3f(.48, .62, -.62);
${g}fn viewAt(cam: Cam, px: vec2f, z: f32) -> vec3f { let n = (px / cam.size * 2. - 1.) * vec2f(cam.size.x / cam.size.y, -1.) / FOCAL; return vec3f(n, 1.) * z; }
struct Full { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
@vertex fn full(@builtin(vertex_index) i: u32) -> Full { let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u)); return Full(vec4f(p.x * 2. - 1., 1. - p.y * 2., 0., 1.), p); }
`,y=e=>v(e)+`
@group(0) @binding(0) var<uniform> cam: Cam;
@group(0) @binding(1) var<storage, read> q: array<P>;
@group(0) @binding(2) var surface: texture_2d<f32>;
struct V { @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) @interpolate(flat) z: f32, @location(2) @interpolate(flat) color: vec3f, @location(3) @interpolate(flat) heat: f32 }
@vertex fn ball(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> V {
  let uv = vec2f(vec2u(v & 1u, v >> 1u)) * 2. - 1.; let o = turn(cam, q[i].pos) + vec3f(0, 0, DIST); let xy = (o.xy + uv * R) * FOCAL;
  if (o.z < .2) { return V(vec4f(0, 0, -1, 1), uv, 0., vec3f(0), 0.); }   // behind the camera
  let color = select(vec3f(.95, .30, .07), vec3f(.05, .36, .90), i < ${Math.ceil(e/2)}u);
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
}`,b=e=>v(e)+`
/** dist: camera to what it looks at. That is the middle of the galaxy, or, the more pull there is, a star: on the way (part) from one to the next. */
struct Lens { cam: Cam, dist: f32, time: f32, start: f32, goal: f32, part: f32, pull: f32, hole: f32, pan: vec3f }
@group(0) @binding(0) var<uniform> lens: Lens;
@group(0) @binding(1) var<storage, read> q: array<P>;
@group(0) @binding(2) var<storage, read> made: array<vec4f>;   // w: radius of the star, 0 once another one has swallowed it, below 0 for a black hole: then it is the size of its shadow. After those, four for every star: how it is lit, see shine in main.ts
@group(0) @binding(3) var<storage, read> body_of: array<Body>;
const DOT = ${.0095*c**-.2};     // radius of the point of light that a star is from far away
struct V { @invariant @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) @interpolate(flat) color: vec3f, @location(2) @interpolate(flat) k: vec4f, @location(3) @interpolate(flat) who: u32 }
const NONE = V(vec4f(0, 0, -1, 1), vec2f(0), vec3f(0), vec4f(0), 0u);
${_}fn lookAt() -> vec3f { return mix(q[u32(lens.start)].pos, q[u32(lens.goal)].pos, lens.part) * lens.pull + lens.pan; }
fn seen(i: u32) -> vec3f { return turn(lens.cam, q[i].pos + q[i].acc - lookAt()) + vec3f(0, 0, lens.dist); }   // from the camera
const RS = 1. / 2.598;   // the edge of the hole is smaller than its shadow: light that comes closer than 3 / 2 * sqrt(3) times that falls in too
/** Middle of the shadow of black hole k. Light that goes along with its spin may pass closer, so the shadow sits a bit off to the other side. */
fn shade(k: u32) -> vec3f { let c = seen(k); let rg = -made[k].w * RS * .5; let s = turn(lens.cam, body_of[k].spin); let most = length(s) + 1e-20; let a = min(most / (rg * 5.+ 1e-20), 1.); return c + vec3f(-s.y, s.x, 0.) / most * 2. * rg * a; }
/** Where a star seems to be when its light passes a black hole on the way. Mass bends light by 4GM / (c^2 * distance), so it reaches us on two ways: around the near side (pushed outward) and around the far side (second). w: how much brighter that makes it. */
fn bent(o: vec3f, i: u32, second: bool) -> vec4f {
  let none = vec4f(o, f32(!second)); if (lens.hole == 0.) { return none; } let k = u32(lens.hole) - 1u; let c = shade(k); if (k == i || made[k].w >= 0. || c.z < .002 || o.z <= c.z) { return none; }
  let d = o.xy / o.z - c.xy / c.z; let a = length(d) + 1e-6; let ring = sqrt(2. * -made[k].w * RS * (o.z - c.z) / (c.z * o.z)); let u = a / ring; let root = sqrt(u * u + 4.);
  let to = .5 * ring * select(u + root, u - root, second); let more = (u * u + 2.) / (2. * u * root) + select(.5, -.5, second); return vec4f((c.xy / c.z + d / a * to) * o.z, o.z, min(more, 4.));
}
/** How the light of a star changes on its way out: 1 = not at all, less = redder and dimmer. Clocks run slower close to a mass (sqrt(1 - rs / r)) and at high speed, and what comes towards us looks bluer and brighter. */
fn shifted(i: u32, o: vec3f) -> f32 {
  if (lens.hole == 0.) { return 1.; } let k = u32(lens.hole) - 1u; if (k == i || made[k].w >= 0.) { return 1.; }
  let deep = sqrt(max(1. + made[k].w * RS / max(distance(q[i].pos, q[k].pos), 1e-4), .0004)); let fast = turn(lens.cam, q[i].vel - q[k].vel) / 5.; let v = fast * min(1., .98 / (length(fast) + 1e-20)); let b2 = dot(v, v);
  return deep * sqrt(1. - b2) / (1. + dot(v, normalize(o)));
}
/** One star. grow: how far it has turned from a point (0) into a ball (1). body: the ball, otherwise the light around it. */
fn star(v: u32, n: u32, body: bool) -> V {
  let second = n >= ${e}u; let i = n % ${e}u;
  let uv = vec2f(vec2u(v & 1u, v >> 1u)) * 2. - 1.; let hole = made[i].w < 0.; var real = seen(i); if (hole) { real = shade(i); } let way = bent(real, i, second); let o = way.xyz; if (o.z < .002 || way.w < .02) { return NONE; }
  let wide = abs(made[i].w); if (wide < 2e-4 || (hole && !body) || (body && wide * ${d} < .5 * DOT * 1.3 * o.z)) { return NONE; } let b = &body_of[i]; let shining = (*b).temp > 0.; let whole = min(1., wide / ${f*.12});
  let px = FOCAL * .5 * lens.cam.size.y; let far = smoothstep(.12, .45, f32(i) / ${e}.); let h = own(i); let arm = min(q[i].heat, 1.); let hot = max(q[i].heat - 1., 0.); let shift = shifted(i, real);
  let point = DOT * px / o.z; let most = DOT * px / ${d} * 1.3; let ball = wide * px / o.z; let gas = (*b).stage == 9.; let grow = select(smoothstep(.5 * most, 1.5 * most, ball), 0., gas);   // gas has no surface
  let there = smoothstep(.5, .53, o.z / lens.dist);                                                                                              // stars right in front of the camera are in the way
  let cold = glowing((*b).temp) * select(0., clamp(.8 * pow(weight(*b), .3), .5, 1.7), shining);   // a world that does not shine only glows when a crash heated it
  let glow = clamp(hot * shift, 0., 6.); let warm = mix(mix(cold, vec3f(1., .42, .10), min(glow * select(.3, 2., shining || gas), 1.)), vec3f(1., .88, .74), smoothstep(.8, 4., glow));     // rubbing heats: orange first, then white
  let tint = f32(!hole) * (1. + .5 * glow) * pow(min(shift, 1.6), 3.) * mix(warm * vec3f(1., .5, .2), warm, clamp(shift, 0., 1.));
  let grown = sqrt(clamp(way.w, .05, 4.)) * select(1., 1. + 8. * min(glow, 1.), gas); let size = grown * select(max(clamp(point, 1.5, max(most, 1.5)), ball * 3.4 * grow), ball + 1.5 / grown, body); if (there <= 0. || (body && grow <= 0.)) { return NONE; }
  let dot = ${c**-.45} * way.w * mix(mix(vec3f(1., .55, .20), vec3f(.20, .42, 1.), far) * (.22 + mix(.5, 1.7, far) * arm) * select(vec3f(1.), vec3f(.30, .16, .22), gas), tint * select(1.5, .16, gas), min(max(glow, abs(1. - shift) * 3.), 1.)) * min(1., point * point / 2.25) * whole;                  // old gold middle, young blue arms
  let center = o.xy / o.z * px * 2. / lens.cam.size;
  return V(vec4f(center + uv * size * 2. / lens.cam.size, .002 / o.z, 1), uv * size / select(size, ball * grown, body), select(mix(dot, tint * .55, grow), tint, body) * select(there, 1., body), vec4f(size / (ball * grown), select(grow, grow * there, body), h, ball * grown), i);
}
@vertex fn light_vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> V { return star(v, i, false); }
@vertex fn body_vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> V { return star(v, i, true); }
/** A soft point from afar; from close by a corona that starts at the edge of the ball. */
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
  if (length(v.uv) > 1. || v.k.y < fract(52.9829189 * fract(dot(v.clip.xy, vec2f(.06711056, .00583715))))) { discard; }                             // stars that appear or make way do so grain by grain
}
/** A world that does not shine: what it looks like follows from its elements and from how warm it is there. n: which way this place faces, p: the same on the turning surface, y: 1 = north pole. */
fn world(i: u32, n: vec3f, p: vec3f, y: f32, px: f32) -> vec3f {
  let e = body_of[i].light; let f = body_of[i].heavy; let sun = made[${e}u + 4u * i]; let shine = made[${e}u + 4u * i + 1u]; let block = made[${e}u + 4u * i + 2u]; let rest = made[${e}u + 4u * i + 3u]; let warm = rest.w;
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
  let r = length(v.uv); let px = v.k.w; let solid = 1. - smoothstep(1. - 1.5 / px, 1., r);
  let mu = sqrt(max(1. - r * r, 0.)); let n = turnBack(lens.cam, vec3f(v.uv, -mu)); let me = &body_of[v.who]; let a = (*me).angle; let axis = (*me).spin / (length((*me).spin) + 1e-20); let east = normalize(cross(axis, vec3f(.31, .2, .93))); let m = vec3f(dot(n, east), dot(n, axis), dot(n, cross(axis, east))); let seed = v.k.z * 90.;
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
}`,x=e=>v(e)+`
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
}`,S=e=>v(e)+`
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
}`,C=`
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
}`,ee=e=>v(e)+`
@group(0) @binding(0) var scene: texture_2d<f32>;
@group(0) @binding(1) var glow: texture_2d<f32>;
@group(0) @binding(2) var lin: sampler;
fn film(x: vec3f) -> vec3f { return clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), vec3f(0), vec3f(1)); }   // ACES curve, Narkowicz fit
@fragment fn print(f: Full) -> @location(0) vec4f {
  let c = mix(textureSampleLevel(scene, lin, f.uv, 0).rgb, textureSampleLevel(glow, lin, f.uv, 0).rgb, .14); let q = f.uv - .5;
  let grain = fract(sin(dot(f.pos.xy, vec2f(12.9898, 78.233))) * 43758.5453) - .5;                                           // hides banding in the dark
  return vec4f(pow(film(c * 1.15 * (1. - .7 * dot(q, q))), vec3f(1. / 2.2)) + grain / 255., 1);
}`,w=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],T=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]},E=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2832*Math.random()),te=.97,ne=1.4,D=.6,O=.15,re=.05,k={main:.14,minor:0,barPull:.3,bar:.25,pitch:13*Math.PI/180,turn:.7},ie=.1,ae=T([.25,1,.35]),oe=T(w(ae,[0,0,1])),A={axis:ae,e1:oe,e2:w(ae,oe)};function j(e,t){let n=e.length/12,r=new Float32Array(n*12),{axis:i,e1:a,e2:o}=A,s=.08,c=Array.from({length:40},()=>{let e=T([E(),E(),E()]),t=3+11*Math.random()**1.5;return{way:e,k:t,size:.24/t,at:Math.random()*6.2832}});for(let l=0;l<n;l++){let u=Math.sqrt(1-(1-(l+.5)/n)**(2/3)),d=Math.random()*6.2832,f=Math.sqrt(1-u*u)*(Math.random()*2-1),p=e[l*12+11]?[0,1,2].map(e=>u*(Math.cos(d)*a[e]+Math.sin(d)*o[e])+f*i[e]):T([E(),E(),E()]).map(e=>e*Math.cbrt((l+.5)/n)),m=Math.hypot(...p)+1e-6,h=Math.sqrt(D*Math.log(((1.5*m)**2+O**2)/((s*m)**2+O**2))),g=p.map(e=>e/m*h);for(let e of c){let t=e.size*Math.sin(e.k*(p[0]*e.way[0]+p[1]*e.way[1]+p[2]*e.way[2])+e.at);for(let n=0;n<3;n++)g[n]+=e.way[n]*t}r.set([...p.map(e=>e*s),-t,...g,6,0,0,0,e[l*12+11]],l*12)}return r}var M=location.hash!==`#liquid`,N=M?s:1e4,se=M?1:20,ce=1,le=Math.ceil(N/2),ue=Math.cbrt(4096/N),de=M?1:5,P=Math.min(260,Math.floor(2**25/N)),et=2**Math.ceil(Math.log2(N*2)),tt=.15,nt=M?{gravity:[0,5,Math.cbrt(.01),3],density:[3,160,1,2],thickness:[0,40,0,2],stickiness:[0,1,0,2],mouse:[0,1,.5,1]}:{gravity:[0,2,.4,1],density:[.8,3,.5,1],thickness:[.015,.25,.25,2],stickiness:[0,40,.6,2],mouse:[0,1,.5,1]},F=32,rt=1.28,it=4096,at=et,ot=at+F**3*4,st=ot+1,I=st+1,ct=I+it,lt=Math.ceil(100*Math.max(1,N/45e3)),ut=4096,dt=N+ut,L=[32,16,8,4],R=L.map((e,t)=>dt+L.slice(0,t).reduce((e,t)=>e+t**3,0)),en=R[3]+64,tn=.25,nn=2.44*m(N),rn=.006,z={stars:1.4,disc:4,today:17},an=[[0,1,`Big Bang`],[.12,1e3,`Hot fog`],[.6,38e4,`Light breaks free`],[.8,1e6,`Dark ages`],[z.stars,1e8,`First stars`],[2.6,8e8,`Matter falls together`],[z.disc,3e9,`A disc forms`],[9,7e9,`Spiral arms`],[z.today,138e8,`Today`]],on=.002,sn=`
struct P { pos: vec3f, rho: f32, vel: vec3f, heat: f32, acc: vec3f, du: f32 }
@group(0) @binding(0) var<storage, read_write> p: array<P>;
@group(0) @binding(1) var<storage, read_write> head: array<atomic<i32>>; // neighbour grid: first particle in each bucket, -1 = empty
@group(0) @binding(2) var<storage, read_write> next: array<i32>;         // the one after it in the same bucket
@group(0) @binding(3) var<storage, read_write> spot: array<vec4f>;       // positions alone, quicker to read
@group(0) @binding(4) var<storage, read_write> near: array<u32>;         // who touches whom: MOST places per particle
@group(0) @binding(5) var<storage, read_write> count: array<u32>;        // how many of them are filled
const M = 1. / ${N}; const SUN = ${1/u}; const H = ${M?.03*Math.cbrt(45e3/N):.12*ue}; const PI = 3.14159; // particle mass, fluid radius
struct Dials { dt: f32, gravity: f32, rest: f32, visc: f32, stick: f32, hand: f32, wet: f32, age: f32 }
@group(0) @binding(6) var<uniform> dials: Dials; // timestep, set by the speed slider, and the other sliders (hand: mouse force). wet: 1 while the stars act like water. age: time since the big bang while that plays, otherwise 0
@group(0) @binding(8) var<storage, read_write> flow: array<vec4f>;       // what the water does to a star. w: the radius it is drawn with
@group(0) @binding(9) var<storage, read_write> body: array<Body>;
${_}/** old, at: where the mouse was one picture ago and is now, 0 = middle of the window, 1 = top edge. The rest: where the camera is, as in render.ts. */
struct Mouse { cam: Cam, old: vec2f, at: vec2f, dist: f32, start: f32, goal: f32, part: f32, pull: f32, dt: f32, pan: vec3f }
@group(0) @binding(7) var<uniform> mouse: Mouse;
${g}
const STIFF = ${M?`1.5`:`8.`}; const SOFT = ${on}; // pressure, softening
const GLOW = 3.; const COOL = .8; // how bright friction makes the fluid, how fast it cools
/** Pulls neighbours together, hardest at half the fluid radius, and keeps them apart when they get very close (Akinci 2013). It is what rounds off drops. */
fn cohesion(r: f32) -> f32 { let k = (H - r) * r; let c = k * k * k; return 32. / (PI * pow(H, 9.)) * select(c, 2. * c - pow(H, 6.) / 64., 2. * r < H); }
fn pressure(rho: f32) -> f32 { return STIFF * max(rho - dials.rest, 0.); }

// Space is cut into cells as wide as the fluid radius, so everything a particle touches lies in the 27 cells around it.
fn cellOf(x: vec3f) -> vec3i { return vec3i(floor(x / H)); }
fn bucketOf(c: vec3i) -> u32 { let u = vec3u(c); return ((u.x * 73856093u) ^ (u.y * 19349663u) ^ (u.z * 83492791u)) & ${et-1}u; }
@compute @workgroup_size(64) fn clear(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${et}) { atomicStore(&head[id.x], -1); } }
@compute @workgroup_size(64) fn insert(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let x = p[id.x].pos; spot[id.x] = vec4f(x, 0); ${M?`if (body[id.x].mass == 0.) { return; }`:``} next[id.x] = atomicExchange(&head[bucketOf(cellOf(x))], i32(id.x));
}
@compute @workgroup_size(64) fn density(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let x = spot[id.x].xyz; let home = cellOf(x); var rho = 0.; var n = 0u;
  for (var k = 0; k < 27; k++) {
    let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1;
    for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0; j = next[j]) {
      let y = spot[j].xyz; let d = y - x; let h = H*H - dot(d, d); if (h <= 0. || any(cellOf(y) != c)) { continue; } // too far, or another cell that shares the bucket
      rho += h * h * h; if (n < ${P} && j != i32(id.x)) { near[id.x * ${P} + n] = u32(j); n++; }
    }
  }
  count[id.x] = n; ${M?`spot[id.x].w`:`p[id.x].rho`} = rho * M * 315. / (64. * PI * pow(H, 9.));
}
@compute @workgroup_size(64) fn force(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let a = p[id.x]; let pa = pressure(a.rho) / (a.rho*a.rho); var acc = vec3f(0); var du = 0.;
  for (var k = 0u; k < count[id.x]; k++) {
    let b = p[near[id.x * ${P} + k]]; let d = b.pos - a.pos; let r = length(d) + 1e-6; let dv = b.vel - a.vel;
    let w = max(H - r, 0.) * M * 45. / (PI * pow(H, 6.)); let v = dials.visc * w * dials.rest / (1.9 * max(a.rho, dials.rest) * max(b.rho, dials.rest));   // max: a few drops of spray would shake otherwise
    acc -= d / r * w * max(H - r, 0.) * (pa + pressure(b.rho) / (b.rho*b.rho)); // pressure: push apart
    acc += v * dv;                                                              // viscosity: match neighbours
    if (r < H) { acc += d / r * dials.stick * M * cohesion(r) * 2. * dials.rest / (a.rho + b.rho); } // stickiness: hold on to neighbours, more so at the surface
    du += .5 * v * dot(dv, dv);                                                 // the motion that viscosity eats turns into heat
  }
  let out = length(a.pos); acc -= a.pos * (.5 + 12. * max(out - 1.35, 0.) / (out + 1e-6)) + a.vel * .1;   // a hint of a pull home, so that nothing gets lost
  p[id.x].acc = acc; p[id.x].du = du;
}
/** The same for stars: density is in spot, the result goes to flow. Thickness here is how quickly a star takes over the speed of the stars around it. */
@compute @workgroup_size(64) fn water(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } if (body[id.x].mass == 0.) { flow[id.x] = vec4f(vec3f(0.), flow[id.x].w); return; }
  let x = spot[id.x]; let v = p[id.x].vel; let pa = pressure(x.w) / (x.w * x.w); var acc = vec3f(0.); var drag = vec3f(0.); var sum = 1.;
  for (var k = 0u; k < count[id.x]; k++) {
    let j = near[id.x * ${P} + k]; let y = spot[j]; let d = y.xyz - x.xyz; let r = length(d) + 1e-6; let s = max(H - r, 0.); let c = s / H; drag += c * (p[j].vel - v); sum += c;
    acc -= d / r * M * s * s * 45. / (PI * pow(H, 6.)) * (pa + pressure(y.w) / (y.w * y.w));
  }
  acc *= min(1., 15. / (length(acc) + 1e-6)); flow[id.x] = vec4f(acc + drag / sum * dials.visc, flow[id.x].w);
}
/** Pull of bar and arms on a dot at x, t = time since the start (they fade in, so that the disc is not shaken). w = how much it is inside an arm right now. */
fn arms(x: vec3f, t: f32) -> vec4f {
  const BAR = ${k.bar}; const TAN = ${Math.tan(k.pitch)}; const INNER = ${k.barPull*D*k.bar**2/(k.bar**2+O**2)/2}; const MAIN = ${k.main*D*Math.tan(k.pitch)/2}; const MINOR = ${k.minor*D*Math.tan(k.pitch)/4};
  let a = dot(x, vec3f(${A.e1})); let b = dot(x, vec3f(${A.e2})); let h = dot(x, vec3f(${A.axis})); let r = length(vec2f(a, b)) + 1e-4;
  let phase = atan2(b, a) - ${k.turn} * t + log(max(r, BAR) / BAR) / TAN; let s = sin(2. * phase); let c = cos(2. * phase); var outward = 0.; var along = 0.; var inside = 0.;
  if (r < BAR) { let k = 2. * INNER * r / (BAR * BAR); outward = k * c; along = -k * s; inside = .6 * max(c, 0.) * max(c, 0.) * smoothstep(.05, .2, r); }
  else {
    let main = (MAIN + (INNER - MAIN) * exp((BAR - r) / .05)) * 2. / r * s; let minor = MINOR * 4. / r * sin(4. * phase) * smoothstep(BAR, BAR * 1.6, r); let edge = 1. - smoothstep(.85, 1.02, r);
    along = -(main + minor) * edge; outward = along / TAN; inside = max(exp(3. * (c - 1.)), ${k.minor?.7:0} * exp(-4. * (1. + c)) * smoothstep(.3, .45, r)) * edge;
  }
  let out = (a * vec3f(${A.e1}) + b * vec3f(${A.e2})) / r; let flat = clamp(t / select(8., 3., dials.age > 0.), 0., 1.) / (1. + h * h * 100.);
  return vec4f((out * outward + cross(vec3f(${A.axis}), out) * along) * flat, inside / (1. + h * h * 900.));
}
/** Eases a disc dot back to a round orbit with the spin it started with. Dots of the round cloud (spin 0) are left alone. */
fn calm(x: vec3f, v: vec3f, spin: f32) -> vec3f {
  if (spin == 0.) { return vec3f(0); } let n = vec3f(${A.axis}); let flat = x - n * dot(x, n); let r2 = dot(flat, flat);
  // young galaxy: gas falls together, cools, and keeps only its turning. That is what makes a round cloud flat. Before that the pull of its neighbours sets it turning
  let cooling = select(1., smoothstep(${z.stars}, ${z.stars+1.2}, dials.age) * (1. + 17. * (1. - smoothstep(${z.disc+3.5}, ${z.disc+7}, dials.age))), dials.age > 0.);
  return (cross(n, flat) * spin / (r2 + 1e-4) - v) * 0.1 * cooling * select(1., .25, r2 < ${(k.bar*1.2)**2});   // gently in the bar, its orbits are long and thin
}
/** Everything but the pull of the other dots. Also lights a dot up while it is in an arm: that is where new stars shine. */
fn galaxy(i: u32, x: vec3f, dt: f32) -> vec3f {
  let wave = arms(x, p[i].rho); p[i].heat += (wave.w - p[i].heat) * min(3. * dt, 1.);
  return wave.xyz + calm(x, p[i].vel, p[i].du) - x * ${D} / (dot(x, x) + ${O**2});
}
/** Lets bar and arms form before the first picture, in bigger steps and without the weak pull between the dots. */
@compute @workgroup_size(64) fn settle(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } for (var k = 0; k < 25; k++) { p[id.x].vel += galaxy(id.x, p[id.x].pos, .02) * .02; p[id.x].pos += p[id.x].vel * .02; p[id.x].rho += .02; }
}
/** How the latest move of the mouse went past a place. xy: away from the line it drew, z: how close, 0 = out of reach, 1 = right on it, w: distance from the camera. */
fn passing(x: vec3f) -> vec4f {
  let look = mix(p[u32(mouse.start)].pos, p[u32(mouse.goal)].pos, mouse.part) * mouse.pull + mouse.pan; let o = turn(mouse.cam, x - look) + vec3f(0., 0., mouse.dist);
  let way = mouse.at - mouse.old; let far2 = dot(way, way); if (far2 == 0. || o.z < .002) { return vec4f(0.); }
  let here = o.xy / o.z * ${h}; let d = here - mouse.old - way * clamp(dot(here - mouse.old, way) / far2, 0., 1.); let r = length(d) + 1e-5;
  return vec4f(d / r, max(1. - r / ${tt}, 0.), o.z);
}
/** Radius of the edge of a black hole, from where not even light gets out: 2GM / c^2. */
fn edge(suns: f32) -> f32 { return 2. * dials.gravity * SUN * suns / 25.; }
/** The mouse stirs the stars: it shoves them aside and along with it, then they drift back. Only shifts where a star is drawn (acc, otherwise unused by loose dots). Its orbit goes on undisturbed, so it always finds its way back. */
@compute @workgroup_size(64) fn stir(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let b = body[id.x]; let soon = 1. - exp(-7. * mouse.dt); flow[id.x].w += (select(select(0., radius(id.x, b), b.mass > 0.), -2.598 * edge(b.suns), b.mass > 0. && b.host == -1.) - flow[id.x].w) * soon;
  if (b.mass == 0.) { let host = u32(b.host); p[id.x].acc += (p[host].pos + p[host].acc - p[id.x].pos - p[id.x].acc) * soon; return; }   // sinks into the star that swallowed it
  var shift = p[id.x].acc * exp(-1.3 * mouse.dt); let it = passing(p[id.x].pos + shift); let way = mouse.at - mouse.old;
  if (it.z > 0.) {
    let shove = (it.xy * length(way) + way) * dials.hand * it.z * (2. - it.z);
    shift += turnBack(mouse.cam, vec3f(shove * it.w / ${h}, 0.)); shift *= min(1., ${tt*1.3/h} * it.w / (length(shift) + 1e-9));                 // never too far away
  }
  p[id.x].acc = shift;
}
${M?`/** How the worlds that do not shine are lit: by the star that is brightest there, and in whose shadow they are. Four places per star in flow, after the first N: where the light is seen from here and how big it is; its colour, how bright; where the thing is that casts a shadow and how big; the way most of the other light comes, how warm it gets here in kelvin. */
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
  if (id.x >= ${N}) { return; } let i = id.x; if (body[i].mass == 0. || body[i].temp > 0. || body[i].host == -1.) { return; } let x = spot[i].xyz;
  let look = mix(p[u32(mouse.start)].pos, p[u32(mouse.goal)].pos, mouse.part) * mouse.pull + mouse.pan; let o = turn(mouse.cam, x - look) + vec3f(0., 0., mouse.dist); if (o.z < .002 || flow[i].w / o.z < .0012) { return; }   // too small to see
  let home = cellOf(x); let bigs = min(atomicLoad(&head[${st}]), ${it}); best = 0.; lamp = i; others = vec3f(0.); dark = 0.; between = vec4f(0.);
  for (var k = 0; k < bigs; k++) { shines(i, u32(atomicLoad(&head[${I} + k]))); }
  for (var k = 0; k < 27; k++) { let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1; for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0; j = next[j]) { if (body[j].mass < 10. && all(cellOf(spot[j].xyz) == c)) { shines(i, u32(j)); } } }
  let at = ${N}u + i * 4u; if (lamp == i) { flow[at + 1u] = vec4f(0.); flow[at + 3u] = vec4f(0., 0., 0., 30.); return; }
  let d = spot[lamp].xyz - x; let far = length(d); let way = d / far;
  for (var k = 0; k < bigs; k++) { covers(i, u32(atomicLoad(&head[${I} + k])), way, far); }
  for (var k = 0; k < 27; k++) { let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1; for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0; j = next[j]) { if (body[j].mass < 10. && all(cellOf(spot[j].xyz) == c)) { covers(i, u32(j), way, far); } } }
  let sun = best * ${rn**2}; let rest = others - way * best;   // 1 = as much light as the earth gets
  flow[at] = vec4f(d, abs(flow[lamp].w)); flow[at + 1u] = vec4f(glowing(body[lamp].temp), clamp(1. + .22 * log2(sun + .001) / 2., .35, 1.8)); flow[at + 2u] = between;   // the eye gets used to dim light
  flow[at + 3u] = vec4f(rest / best, 278. * pow(sun + length(rest) * ${rn**2}, .25));
}`:``}
/** The mouse in the liquid: a real push. What it touches takes over its speed, so a quick swipe throws liquid off. */
@compute @workgroup_size(64) fn push(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let it = passing(p[id.x].pos); if (it.z <= 0.) { return; } let way = mouse.at - mouse.old;
  var goal = (way + it.xy * length(way) * .4) * it.w / ${h} * ${2.4/(se*.004)} * dials.hand; goal *= min(1., 4. / (length(goal) + 1e-6));
  p[id.x].vel += turnBack(mouse.cam, vec3f(goal - turn(mouse.cam, p[id.x].vel).xy, 0.)) * .7 * min(1.5 * it.z, 1.) * min(2. * dials.hand, 1.);
}
${M?`@compute @workgroup_size(64) fn wipe(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${F**3*4+2}) { atomicStore(&head[${at}u + id.x], 0); } }
/** Adds every star to its cell. Heavy ones pull on their own, a black hole with its mass below 0 to tell it apart, and its number instead of its place. */
@compute @workgroup_size(64) fn gather(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let mass = body[id.x].mass; if (mass == 0.) { return; } let x = spot[id.x].xyz; let suns = body[id.x].suns; let hole = body[id.x].host == -1.;
  if (mass >= 10. || hole) { let k = atomicAdd(&head[${st}], 1); if (k < ${it}) { atomicStore(&head[${I} + k], i32(id.x)); } }
  if (mass >= ${lt}. || hole) { let k = atomicAdd(&head[${ot}], 1); if (k < ${ut}) { spot[${N} + k] = select(vec4f(x, suns), vec4f(f32(id.x), 0., 0., -suns), hole); } return; }
  let c = vec3u(clamp((x / ${rt} * .5 + .5) * ${F}., vec3f(0.), vec3f(31.))); let at = ${at}u + 4u * (c.x + ${F}u * (c.y + ${F}u * c.z)); let m = vec3i(round(x * suns * 1000.));
  atomicAdd(&head[at], i32(round(suns * 1000.))); atomicAdd(&head[at + 1u], m.x); atomicAdd(&head[at + 2u], m.y); atomicAdd(&head[at + 3u], m.z);
}
/** Where the middle of mass of every cell is, and how heavy it is. */
@compute @workgroup_size(64) fn list(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${F**3}) { return; } let at = ${at}u + 4u * id.x; let mass = f32(atomicLoad(&head[at])) / 1000.;
  let m = vec3f(f32(atomicLoad(&head[at + 1u])), f32(atomicLoad(&head[at + 2u])), f32(atomicLoad(&head[at + 3u]))); spot[${dt}u + id.x] = vec4f(m / max(mass * 1000., 1.), mass);
}
${[1,2,3].map(e=>`/** Eight cells make one of twice the width. */
@compute @workgroup_size(64) fn join${e}(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${L[e]**3}) { return; } let c = vec3u(id.x, id.x / ${L[e]}, id.x / ${L[e]**2}) % ${L[e]} * 2; var sum = vec4f(0.);
  for (var k = 0u; k < 8; k++) { let f = c + (vec3u(k, k >> 1, k >> 2) & vec3u(1)); let o = spot[${R[e-1]} + f.x + ${L[e-1]} * (f.y + ${L[e-1]} * f.z)]; sum += vec4f(o.xyz * o.w, o.w); }
  spot[${R[e]} + id.x] = vec4f(sum.xyz / max(sum.w, 1e-9), sum.w);
}`).join(`
`)}
fn pull(x: vec3f, o: vec4f) -> vec3f { let d = o.xyz - x; let f = inverseSqrt(dot(d, d) + SOFT); return d * (f * f * f * o.w); }
/** The pull at a corner: near cells one by one, the further away the wider the cells that are taken together (Barnes and Hut 1986). */
@compute @workgroup_size(64) fn field(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${33**3}) { return; } let n = vec3i(vec3u(id.x, id.x / 33, id.x / 1089) % 33); let x = (vec3f(n) / ${F/2}. - 1.) * ${rt}; var g = vec3f(0.);
${L.map((e,t)=>`  { let c = min(n / ${F/e}, vec3i(${e-1})); let low = ${e>4?`max(c / 2 * 2 - 2, vec3i(0))`:`vec3i(0)`}; let high = ${e>4?`min(c / 2 * 2 + 3, vec3i(${e-1}))`:`vec3i(${e-1})`};
    for (var a = low.z; a <= high.z; a++) { for (var b = low.y; b <= high.y; b++) { for (var d = low.x; d <= high.x; d++) { ${t?`if (all(abs(vec3i(d, b, a) - c) <= vec3i(1))) { continue; } `:``}g += pull(x, spot[${R[t]} + d + ${e} * (b + ${e} * a)]); } } } }`).join(`
`)}
  spot[${en}u + id.x] = vec4f(g, 0.);
}
/** The pull of all cells on something at x, read off between the eight corners around it. Outside of the cells: of the wide ones, one by one. */
fn cells(x: vec3f) -> vec3f {
  var g = vec3f(0.); if (any(abs(x) >= vec3f(${rt}))) { for (var k = 0; k < ${L[2]**3}; k++) { g += pull(x, spot[${R[2]} + k]); } return g; }
  let q = (x / ${rt} + 1.) * ${F/2}.; let c = min(vec3u(q), vec3u(31)); let f = q - vec3f(c); let at = ${en}u + c.x + 33u * (c.y + 33u * c.z);
  for (var k = 0u; k < 8; k++) { let o = vec3u(k, k >> 1, k >> 2) & vec3u(1); let w = mix(1. - f, f, vec3f(o)); g += spot[at + o.x + 33u * (o.y + 33u * o.z)].xyz * (w.x * w.y * w.z); }
  return g;
}
/** The same for a hole that spins: up to half as big (Kerr). */
fn brink(b: Body) -> f32 { let full = edge(b.suns); let a = length(b.spin) * 10. / (full * 25. + 1e-12); return full * .5 * (1. + sqrt(max(1. - a * a, 0.))); }
/** The pressure in the middle of a ball: its own weight, GM / radius. */
fn squeeze(b: Body) -> f32 { return dials.gravity * SUN * b.suns / pow(b.mass * M, 1. / 3.); }
/** The most spin something can have. A ball: any faster and its equator would fly off. A black hole: almost GM / c (Thorne 1974). */
fn fastest(b: Body) -> f32 { let pull = dials.gravity * SUN * b.suns; return select(.4 * sqrt(pull * size(b.mass)), .998 * pull / 5., b.host == -1.); }
var<private> me: f32; var<private> mine: f32; var<private> black: bool; var<private> torn: bool; var<private> grab: vec3f; var<private> drag: vec3f; var<private> sum: f32; var<private> heaviest: f32; var<private> goal: u32; var<private> rub: f32;
/** What a sticky star does with another one that is near: pull it in, slow down with it, and remember the heaviest it touches. A black hole does not stick, one has to cross its edge. Stars that a hole tears loose only rub against each other. */
fn meet(i: u32, j: u32, reach: f32) {
  let mass = body[j].mass; if (mass == 0. || j == i) { return; } let d = spot[j].xyz - spot[i].xyz; let r = length(d) + 1e-6; let hole = body[j].host == -1.; var near = size(me) + size(mass); if (hole) { near = brink(body[j]) * 1.08; }
  let gap = r - near; let suns = body[j].suns; if (gap > reach || (hole && gap > 0.) || (black && !hole)) { return; }
  if (!hole) { let s = (1. - max(gap, 0.) / reach) * suns / (suns + mine); let dv = p[j].vel - p[i].vel; drag += dv * s; sum += s; if (torn) { rub += s * dot(dv, dv); return; } grab += d / r * s; }
  let weight = select(suns, suns + 1e6, hole); if (gap < 0. && (weight > heaviest || (weight == heaviest && j < goal))) { heaviest = weight; goal = j; }   // into a hole rather than into any ball
}
/** Everything pulls, however far, as hard as it is heavy. Sticky stars also grab what comes near, and pick the heaviest one they touch to fall into. */
@compute @workgroup_size(64) fn gravity(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let i = id.x; let x = spot[i].xyz; me = body[i].mass; body[i].goal = 0.; var dt = dials.dt; spot[i].w = 1.;
  if (me == 0.) { p[i].du = body[i].orbit; p[i].vel += galaxy(i, x, dt) * dt; return; }   // a swallowed star secretly stays on its own orbit, so that it can come back
  black = body[i].host == -1.; var g = cells(x); var twist = vec3f(0.); let v = p[i].vel; var clock = 1.; torn = false; let sources = min(u32(atomicLoad(&head[${ot}])), ${ut}u);
  for (var k = 0u; k < sources; k++) {
    let o = spot[${N}u + k]; if (o.w > 0.) { g += pull(x, o); continue; }
    let h = u32(o.x); if (h == i) { continue; } let d = spot[h].xyz - x; let r = length(d) + 1e-6; let rs = brink(body[h]); let near = max(r - rs, .1 * rs); g += d / r * -o.w / (near * near);   // close to a hole gravity is stronger than Newton's (Paczynski-Wiita): inside 3 rs no orbit is stable
    let out = max(r, 1.2 * rs); let e = -d / r; let j = body[h].spin * -o.w; twist += (3. * cross(e, v) * dot(e, j) + cross(v, j)) * 0.08 / (out * out * out);   // a hole that spins drags space around with it (Lense and Thirring 1918)
    clock *= sqrt(max(1. - rs / r, .01)); torn = torn || (!black && r < ${nn} * pow(-o.w * SUN, 1. / 3.));                                // time runs slower there
  }
  sum = 1.; mine = body[i].suns; heaviest = select(mine, mine + 1e6, black); goal = i;
  if (dials.stick >= .001) {
    let bigs = min(atomicLoad(&head[${st}]), ${it}); for (var k = 0; k < bigs; k++) { meet(i, u32(atomicLoad(&head[${I} + k])), 0.09 * dials.stick); }
    let home = cellOf(x); let reach = select(H * .6 * dials.stick, H, torn);
    if (!black) { var met = 0; for (var k = 0; k < 27 && met < 160; k++) { let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1; for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0 && met < 160; j = next[j]) { if (body[j].mass < 10. && all(cellOf(spot[j].xyz) == c)) { met++; meet(i, u32(j), reach); } } } }   // in a crowd some of them will do
    if (body[i].host < -1.) { body[i].goal = -1.; } else if (goal != i) { body[i].goal = f32(goal + 1u); } else if (torn) { body[i].goal = -1.; }
  }
  spot[i].w = clock; dt *= clock; if (torn) { p[i].heat += 60 * rub / sum * dt; }
  twist *= SUN * dials.gravity; twist *= min(1., length(g) * SUN * dials.gravity / (length(twist) + 1e-9));
  p[i].vel += (g * SUN * dials.gravity + twist + galaxy(i, x, dt) + grab / sqrt(sum) * 2.5 * dials.stick) * dt + drag / sum * (1. - exp(-select(6 * dials.stick, 5., torn) * dt));
  p[i].vel *= min(1., 4.9 / (length(p[i].vel) + 1e-6));   // nothing is faster than light
  if (me > 1.) { let b = body[i]; let most = fastest(b); let s = length(b.spin); if (s > most) { body[i].spin = b.spin * most / s; } }   // what is too much gets flung off
}
/** The spin a star is born with: mostly the way the disc turns, each a bit tilted, and none as fast as it could. */
fn start(i: u32) -> vec3f {
  let tilt = vec3f(own(i + 31u), own(i + 977u), own(i + 5003u)) - .5; return normalize(vec3f(${A.axis}) + tilt) * (.1 + .5 * own(i + 211u)) * ${.4*Math.sqrt(.05/N*m(1))};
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
/** Right after the big bang: nothing but hot hydrogen and helium. */
@compute @workgroup_size(64) fn fog(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${N}) { newborn(id.x, 0.); body[id.x].light = vec4f(.75, .25, 0., 0.); body[id.x].heavy = vec4f(0.); body[id.x].stage = 9.; } }
/** Every star that is heavy enough presses light elements together into heavier ones, and shines from it. The masses it takes, how long it lasts and how hot that makes it are those of real stars. */
@compute @workgroup_size(64) fn burn(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let i = id.x; var b = body[i]; if (b.mass == 0. || b.host == -1.) { return; }
  let w = weight(b); let dt = dials.dt * spot[i].w; let life = max(8 * 182. * pow(max(w, .01), -2.5), 8 * .055); let was = b.stage; var boom = false;   // the sun: 10 billion years, the heaviest: 3 million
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
      p[i].heat = 1. + 5. * max(.09 / (.09 + dials.age) - .12, 0.);                            // the fog glows and cools as space gets bigger, until it is too cold to shine
      let c = vec3u(clamp((spot[i].xyz / ${rt} * .5 + .5) * ${F}., vec3f(0.), vec3f(31.))); let crowd = f32(atomicLoad(&head[${at}u + 4u * (c.x + ${F}u * (c.y + ${F}u * c.z))])) / 1000.; let luck = own(i + 70001u);
      if (kind(i) == 0) { if (dials.age > ${z.stars} + luck * .8 && (crowd > 25. || dials.age > ${z.disc} + 2. * luck)) { b.stage = 0.; b.done = 0.; } }   // where enough of it has fallen together a star lights up, from hydrogen and helium alone
      else if (dials.age > ${z.disc} + 3. * luck) { let a = recipe(i); b.light = a[0]; b.heavy = a[1]; b.stage = 0.; b.done = 0.; }                             // worlds need the carbon, oxygen and iron that the first stars made
    }
  }
  if (b.stage != was) { b.done = select(0., b.done, was == 0.); if (b.stage == 7.) { b.suns = min(.1 * w + .45, 1.35) * pow(b.mass, 2. / 3.); } }   // its outer layers drift off, the core is left
  if (boom) {   // supernova: what it made flies out into space, for the next stars and planets
    if (squeeze(b) > ${tn*.4}) { b.host = -1.; } else { b.stage = select(8., 9., was == 7.); b.done = 0.; b.suns = select(1.4, birth(i), was == 7.); p[i].heat = 40.; if (b.mass > 1.) { b.mass = 1.; b.host = -9.; } }
  } else if (b.stage >= 7. && (dials.age == 0. || b.stage < 9.) && b.mass == 1. && b.done >= 1. && p[i].heat > .6 && p[i].heat < 1.1) {   // an arm of the galaxy presses fresh gas together with what was left of old stars: a new one is born
    let a = recipe(i); let old = .02; b.light = mix(a[0], b.light, old); b.heavy = mix(a[1], b.heavy, old); b.suns = birth(i); b.stage = 0.; b.done = 0.;
  }
  let stage = i32(b.stage); b.temp = 0.; if (stage == 1) { b.temp = clamp(5772. * pow(w, .505), 2600., 45000.); } else if (stage >= 2 && stage <= 6) { b.temp = 3600.; } else if (stage == 7) { b.temp = mix(30000., 4500., min(b.done, 1.)); } else if (stage == 8) { b.temp = 60000.; }
  body[i].host = b.host; body[i].mass = b.mass; body[i].light = b.light; body[i].heavy = b.heavy; body[i].suns = b.suns; body[i].stage = b.stage; body[i].done = b.done; body[i].temp = b.temp;
}
/** Runs once when nothing sticks any more: stars that a black hole flung about are led back to the orbit they were born on. */
@compute @workgroup_size(64) fn home(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let i = id.x; let orbit = body[i].orbit; let l2 = orbit * orbit; let r = select(sqrt((l2 + sqrt(l2 * l2 + ${4*D*O**2} * l2)) / ${2*D}), .1 + .3 * own(i), orbit == 0.);
  let x = p[i].pos; if (abs(length(x) - r) < .25 && length(p[i].vel) < 1.) { return; }
  let a = own(i + 17u) * 6.2832; let n = select(vec3f(${A.axis}), normalize(vec3f(own(i + 31u), own(i + 977u), own(i + 5003u)) - .5), orbit == 0.); let e = normalize(cross(n, vec3f(.31, .2, .93))); let out = e * cos(a) + cross(n, e) * sin(a);
  let place = out * r + n * (own(i + 401u) - .5) * .03; p[i].acc += x - place; p[i].pos = place; p[i].vel = cross(n, out) * r * sqrt(${D} / (r * r + ${O**2}));   // acc: it is seen to glide there
}
/** Stars that touch become one. A star falls in only if the other one is not about to fall somewhere itself: it leaves its mass, speed, place, orbit and spin, seen from the other one, for grow. Hitting off-centre makes the other one turn, so no turning is ever lost. With no stickiness everything comes apart again. */
@compute @workgroup_size(64) fn fall(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let i = id.x; let b = body[i];
  if (dials.stick < .001) { if (b.mass != 1. || b.host < 0.) { p[i].du = b.orbit; newborn(i, own(i + 90001u)); } return; }
  if (b.mass == 0.) {
    let host = u32(b.host); let h = body[host]; if (h.mass == 0.) { body[i].host = h.host; return; } if (h.mass > 1.) { return; }   // still in there
    let side = vec3f(own(i), own(i + 7919u), own(i + 104729u)) - .5; p[i].pos = p[host].pos + side * .03; p[i].vel = p[host].vel + side * .1; p[i].acc = vec3f(0.); p[i].du = 0.;
    if (p[host].heat > 8.) { let out = normalize(side + 1e-5); p[i].pos = p[host].pos + out * .03; p[i].vel = p[host].vel + out * (.3 + .5 * own(i + 401u)); p[i].heat = 12.; }   // it exploded
    body[i].spin = start(i); body[i].light = h.light; body[i].heavy = h.heavy; body[i].suns = birth(i); body[i].stage = 0.; body[i].done = 0.; body[i].goal = -1.; body[i].mass = 1.; return;   // its ball was torn apart: it is a star of its own again
  }
  if (b.goal < 0.) { if (b.mass > 1.) { body[i].mass = 1.; body[i].host = -9.; body[i].spin = start(i); body[i].suns = birth(i); p[i].du = 0.; } else if (b.host < -1.) { body[i].host = select(b.host + 1., 0., b.host == -2.); } return; }
  if (b.goal == 0.) { if (b.host >= 0. && squeeze(b) > ${tn}) { body[i].host = -1.; } return; }   // too heavy for its own pressure: it collapses
  let host = u32(b.goal) - 1u; if (body[host].goal != 0.) { return; } let at = ${ct}u + 20u * host; let part = b.suns / body[host].suns; let k = part * 65536.;   // weighed against the other one, so that both rocks and giants add up exactly
  let v = vec3i(round((p[i].vel - p[host].vel) * k)); let x = vec3i(round((p[i].pos - p[host].pos) * k)); atomicAdd(&head[at], i32(b.mass)); atomicAdd(&head[at + 7u], i32(round((p[i].du - p[host].du) * k)));
  atomicAdd(&head[at + 1u], v.x); atomicAdd(&head[at + 2u], v.y); atomicAdd(&head[at + 3u], v.z); atomicAdd(&head[at + 4u], x.x); atomicAdd(&head[at + 5u], x.y); atomicAdd(&head[at + 6u], x.z);
  let s = vec3i(round((b.spin - body[host].spin + cross(p[i].pos - p[host].pos, p[i].vel - p[host].vel)) * k * 16.)); atomicAdd(&head[at + 8u], s.x); atomicAdd(&head[at + 9u], s.y); atomicAdd(&head[at + 10u], s.z);
  let a = vec4i(round(b.light * part * 1048576.)); let c = vec4i(round(b.heavy * part * 1048576.)); atomicAdd(&head[at + 11u], i32(round(part * 1048576.))); for (var e = 0u; e < 4u; e++) { atomicAdd(&head[at + 12u + e], a[e]); atomicAdd(&head[at + 16u + e], c[e]); }
  body[i].mass = 0.; body[i].host = f32(host);
}
fn take(at: u32) -> f32 { return f32(atomicExchange(&head[at], 0)); }
@compute @workgroup_size(64) fn grow(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let at = ${ct}u + 20u * id.x; if (atomicLoad(&head[at]) == 0) { return; } body[id.x].mass += take(at); let more = 1. + take(at + 11u) / 1048576.; let k = 1. / (65536. * more);
  let v = vec3f(take(at + 1u), take(at + 2u), take(at + 3u)) * k; p[id.x].vel += v; let x = vec3f(take(at + 4u), take(at + 5u), take(at + 6u)) * k; p[id.x].pos += x; p[id.x].acc -= x; p[id.x].du += take(at + 7u) * k;   // acc: it glides to its new middle
  body[id.x].spin += vec3f(take(at + 8u), take(at + 9u), take(at + 10u)) * k / 16. - cross(x, v);
  let a = vec4f(take(at + 12u), take(at + 13u), take(at + 14u), take(at + 15u)) / 1048576.; let c = vec4f(take(at + 16u), take(at + 17u), take(at + 18u), take(at + 19u)) / 1048576.;
  body[id.x].light = (body[id.x].light + a) / more; body[id.x].heavy = (body[id.x].heavy + c) / more; body[id.x].suns *= more; body[id.x].done /= more;   // fresh fuel makes it young again
  p[id.x].heat += min(dot(v, v) * 900., 3.);   // the crash turns motion into heat
}`:`@compute @workgroup_size(64) fn gravity(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; } let x = spot[id.x].xyz; var g = vec3f(0);
  for (var j = 0u; j < ${N}; j++) { let d = spot[j].xyz - x; let k = inverseSqrt(dot(d, d) + SOFT); g += d * (k * k * k); } // every particle pulls, however far
  p[id.x].vel += g * M * dials.gravity * dials.dt * ${de};
}`}
@compute @workgroup_size(64) fn integrate(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${N}) { return; }
  let dt = dials.dt${M?` * spot[id.x].w`:``}; p[id.x].vel += ${M?`flow[id.x].xyz * dials.wet`:`p[id.x].acc`} * dt; p[id.x].pos += p[id.x].vel * dt;   // stars: each has a clock of its own
${M?`  p[id.x].rho += dt; // loose dots have no density, the place holds the time
  let b = body[id.x]; let wide = size(max(b.mass, 1.)); body[id.x].angle = (b.angle + length(b.spin) / (.4 * wide * wide) * dt) % 6.2831853;   // the same spin turns a small ball faster than a big one, like a skater pulling in the arms`:`  p[id.x].heat = (p[id.x].heat + GLOW * p[id.x].du * dials.dt) * exp(-COOL * dials.dt);`}
}`,cn=await navigator.gpu?.requestAdapter({powerPreference:`high-performance`});if(!cn)throw document.body.innerHTML=`<p style="position:fixed;inset:0;display:grid;place-content:center;margin:0;padding:24px;text-align:center;color:#ffffffb3;font:500 16px -apple-system,system-ui,sans-serif">This needs WebGPU: try a recent Chrome, Edge or Safari on a computer.</p>`,Error(`No WebGPU`);var B=await cn.requestDevice({requiredFeatures:cn.features.has(`timestamp-query`)?[`timestamp-query`]:[]}),ln=e(B,`sim`,sn),un=.4*Math.cbrt(4.18879/le),dn=Math.ceil(.45/un),er=Array.from({length:dn*2+1},(e,t)=>(t-dn)*un),tr=()=>(Math.random()-.5)*un*.1,nr=er.flatMap(e=>er.flatMap(t=>er.map(n=>[e,t,n]))).sort((e,t)=>Math.hypot(...e)-Math.hypot(...t)).slice(0,le),rr=e=>{let t=0;for(let n=0;n<8;n++)t|=(e>>n&1)<<3*n;return t},ir=e=>e.reduce((e,t,n)=>e|rr(Math.floor((t+1)*20))<<n,0);nr.sort((e,t)=>ir(e)-ir(t));var V=M?function(e,t){let n=new Float32Array(e*12),{axis:r,e1:i,e2:a}=A,o=[];for(;o.length<e;)if(o.length<e*te){let e=-.26*Math.log((1-Math.random())*(1-Math.random())),t=Math.random()*6.2832,n=E()*.011;if(e>.98)continue;o.push({x:[0,1,2].map(o=>e*(Math.cos(t)*i[o]+Math.sin(t)*a[o])+n*r[o]),r:e,spin:r})}else{let e=.12*ne/Math.sqrt((1-Math.random())**(-2/3)-1),t=T([E(),E(),E()]);if(!(e<.6*ne))continue;o.push({x:[t[0]*e,t[1]*e,t[2]*e],r:e,spin:T([E(),E(),E()])})}return o.sort((e,t)=>e.r-t.r).forEach(({x:i,r:a,spin:o},s)=>{let c=a*Math.sqrt(D/(a*a+O**2)+re*s/e/(a*a+t)**1.5),l=T(w(o,i));n.set([...i,0,...l.map(e=>(e+E()*ie)*c),0,0,0,0,o===r?a*c:0],s*12)}),n}(N,on):new Float32Array(N*12);if(!M)for(let e=0;e<N;e++){let t=e<le?-1:1,[n,r,i]=nr[e%le];V.set([t*.8+n+tr(),r+tr(),i+tr(),0,0,t*.25,0,0],e*12)}var ar=B.createBuffer({size:V.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC});B.queue.writeBuffer(ar,0,V);var H=e=>B.createBuffer({size:e,usage:GPUBufferUsage.STORAGE}),or=[ar,H((M?ct+N*20:et)*4),H(N*4),H((M?en+33**3:N)*16),H(N*P*4),H(N*4)],sr=B.createBuffer({size:32,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),cr=B.createBuffer({size:80,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),lr=H(N*(M?80:16)),U=20,W=B.createBuffer({size:N*U*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC}),ur=new Float32Array(N*U);for(let e=0;e<N;e++)ur[e*U]=1,ur[e*U+3]=V[e*12+11];B.queue.writeBuffer(W,0,ur);var dr=[...or,sr,cr,lr,W],ei=B.createBindGroupLayout({entries:dr.map((e,t)=>({binding:t,visibility:GPUShaderStage.COMPUTE,buffer:{type:e===sr||e===cr?`uniform`:`storage`}}))}),ti=B.createBindGroup({layout:ei,entries:dr.map((e,t)=>({binding:t,resource:{buffer:e}}))}),G=(e,t=N)=>({groups:Math.ceil(t/64),pipe:B.createComputePipeline({layout:B.createPipelineLayout({bindGroupLayouts:[ei]}),compute:{module:ln,entryPoint:e}})}),ni=G(`gravity`),ri=G(M?`stir`:`push`),ii=G(`insert`),ai=G(`integrate`),oi=G(`clear`,et),si=[G(`density`),G(M?`water`:`force`)],ci=M?G(`home`):void 0,li=!1,ui=M?[G(`wipe`,F**3*4+2),G(`gather`),G(`list`,F**3),G(`join1`,4096),G(`join2`,512),G(`join3`,64),G(`field`,33**3)]:[],di=M?[G(`fall`),G(`grow`),G(`burn`)]:[],ea=M?G(`shine`):void 0,ta=e=>[oi,ii,...oa()?si:[],...e%de?[]:[...ui,ni,...di],ai];function na(e,t){let n=document.querySelector(`input[name=${e}]`),r=e===`pace`||e===`mouse`,i=r?parseFloat(localStorage.getItem(e)??``):NaN,a=()=>n.style.setProperty(`--at`,n.value);return n.value=String(i>=0&&i<=1?i:t),a(),n.oninput=()=>{r&&localStorage.setItem(e,n.value),a()},n.ondblclick=()=>{n.value=String(t),n.dispatchEvent(new Event(`input`))},n}var ra=na(`pace`,Math.sqrt(.03/ce)),ia=Object.entries(nt).map(([e,[t,n,r,i]])=>({to:n,input:na(e,r),get value(){return t+(n-t)*this.input.valueAsNumber**i}})),aa=()=>[.004*(M?ce*ra.valueAsNumber**2:1),...ia.map(e=>e.value)],oa=()=>!M||K[2]<ia[1].to*.99||K[3]>.01,K=aa(),sa=document.querySelector(`#speed`),ca=document.querySelector(`#dials`),la=document.querySelector(`#fold`),ua=e=>{ca.hidden=!e,la.ariaExpanded=String(e)};sa.hidden=!M,ua(!M||localStorage.getItem(`panel`)!==`closed`),la.onclick=()=>{ua(!!ca.hidden),localStorage.setItem(`panel`,ca.hidden?`closed`:`open`)};var da=new t(B),q=document.querySelector(`canvas`),eo=function(t,a,o,s,c,l,u,d){let f=a.getContext(`webgpu`),p=navigator.gpu.getPreferredCanvasFormat();f.configure({device:t,format:p});let m=t.createBuffer({size:64,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),h=t.createSampler({magFilter:`linear`,minFilter:`linear`}),g={dots:e(t,`dots`,b(s)),balls:e(t,`balls`,y(s)),smooth:e(t,`smooth`,x(s)),shade:e(t,`shade`,S(s)),bloom:e(t,`bloom`,C),print:e(t,`print`,ee(s))},_={color:{srcFactor:`one`,dstFactor:`one`},alpha:{srcFactor:`one`,dstFactor:`one`}},v=(e,n)=>t.createRenderPipeline({layout:`auto`,vertex:{module:e,entryPoint:`full`},fragment:{module:e,targets:[{format:n}]}}),w=(e,n,r)=>t.createComputePipeline({layout:`auto`,compute:{module:e,entryPoint:n,constants:r}}),T=t.createRenderPipeline({layout:`auto`,vertex:{module:g.balls,entryPoint:`ball`},fragment:{module:g.balls,entryPoint:`nearest`,targets:[{format:`r32float`}]},primitive:{topology:`triangle-strip`},depthStencil:{format:`depth32float`,depthCompare:`less`,depthWriteEnabled:!0}}),E=t.createRenderPipeline({layout:`auto`,vertex:{module:g.balls,entryPoint:`ball`},fragment:{module:g.balls,entryPoint:`splat`,targets:[{format:i,blend:_},{format:i,blend:_}]},primitive:{topology:`triangle-strip`}}),te=(e,n,r,a)=>t.createRenderPipeline({layout:D,vertex:{module:g.dots,entryPoint:e},fragment:{module:g.dots,entryPoint:n,targets:[{format:i,blend:r,writeMask:n===`shape`?0:GPUColorWrite.ALL}]},primitive:{topology:`triangle-strip`},depthStencil:{format:`depth32float`,depthCompare:a,depthWriteEnabled:n===`shape`}}),ne=t.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.VERTEX,buffer:{type:`read-only-storage`}},{binding:2,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:`read-only-storage`}},{binding:3,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:`read-only-storage`}}]}),D=t.createPipelineLayout({bindGroupLayouts:[ne]}),O={srcFactor:`one`,dstFactor:`one-minus-src-alpha`},re=[te(`body_vertex`,`shape`,void 0,`greater`),te(`body_vertex`,`body`,{color:O,alpha:O},`equal`),te(`light_vertex`,`light`,_,`greater-equal`)],k=[[1,0,.045],[0,1,.045],[1,0,.02],[0,1,.02]].map(([e,t,n])=>w(g.smooth,`melt`,{DX:e,DY:t,WIDTH:n})),ie=v(g.shade,i),ae=w(g.bloom,`down`),oe=w(g.bloom,`up`),A=v(g.print,p),j=(e,n)=>t.createBindGroup({layout:e.getBindGroupLayout(0),entries:Object.entries(n).map(([e,t])=>({binding:+e,resource:t instanceof GPUBuffer?{buffer:t}:t}))});function M(e,r){let a=[],s=GPUTextureUsage.RENDER_ATTACHMENT,c=GPUTextureUsage.TEXTURE_BINDING,l=GPUTextureUsage.STORAGE_BINDING,f=(n,i,o=0)=>{let s=t.createTexture({size:[Math.max(1,e>>o),Math.max(1,r>>o)],format:n,usage:i});return a.push(s),s.createView()},p=f(`depth32float`,s),g=f(`r32float`,s|c|l),_=f(`r32float`,c|l),v=f(i,s|c),y=f(i,s|c),b=f(i,s|c),x=Array.from({length:n},(e,t)=>f(i,c|l,t+1)),S=x.slice(1).map((e,t)=>f(i,c|l,t+1)),C=t=>[Math.ceil(Math.max(1,e>>t)/8),Math.ceil(Math.max(1,r>>t)/8)];return{w:e,h:r,depth:p,near:g,colors:v,body:y,scene:b,free:()=>a.forEach(e=>e.destroy()),stars:t.createBindGroup({layout:ne,entries:[m,o,u,d].map((e,t)=>({binding:t,resource:{buffer:e}}))}),surface:j(T,{0:m,1:o}),splat:j(E,{0:m,1:o,2:g}),smooth:k.map((e,t)=>({pipe:e,group:j(e,{0:m,1:t%2?_:g,2:t%2?g:_}),size:C(0)})),shade:j(ie,{0:m,1:g,2:v,3:y}),bloom:[...x.map((e,t)=>({pipe:ae,group:j(ae,{0:t?x[t-1]:b,2:h,3:e}),size:C(t+1)})),...S.map((e,t)=>({pipe:oe,group:j(oe,{0:x[t],1:S[t+1]??x[t+1],2:h,3:e}),size:C(t+1)})).reverse()],print:j(A,{0:b,1:S[0],2:h})}}let N;return function(e,{yaw:n,pitch:i,dist:o,from:u,to:d,move:p,pull:h,pan:g,hole:_,sky:v}){let y=Math.min(devicePixelRatio,2,Math.sqrt(r/(innerWidth*innerHeight))),b=Math.max(1,Math.round(innerWidth*y)),x=Math.max(1,Math.round(innerHeight*y));N&&N.w===b&&N.h===x||(N?.free(),a.width=b,a.height=x,N=M(b,x)),t.queue.writeBuffer(m,0,new Float32Array([n,i,b,x,o,performance.now()/1e3,u,d,p,h,_+1,0,...g,0]));let S=N,C=(t,n,r,i,a=0,o)=>{let s=e.beginRenderPass({timestampWrites:c.pass(t),colorAttachments:n.map(e=>({view:e,loadOp:`clear`,storeOp:`store`})),depthStencilAttachment:o&&{view:o,depthClearValue:1,depthLoadOp:`clear`,depthStoreOp:`discard`}});s.setPipeline(r),s.setBindGroup(0,i),a?s.draw(4,a):s.draw(3),s.end()},ee=(t,n)=>{let r=e.beginComputePass({timestampWrites:c.pass(t)});for(let e of n)r.setPipeline(e.pipe),r.setBindGroup(0,e.group),r.dispatchWorkgroups(...e.size);r.end()};if(l){let t=e.beginRenderPass({timestampWrites:c.pass(`stars`),colorAttachments:[{view:S.scene,loadOp:`clear`,storeOp:`store`,clearValue:[...v,1]}],depthStencilAttachment:{view:S.depth,depthClearValue:0,depthLoadOp:`clear`,depthStoreOp:`discard`}});t.setBindGroup(0,S.stars);for(let e of re)t.setPipeline(e),t.draw(4,_>=0?s*2:s);t.end()}else C(`surface`,[S.near],T,S.surface,s,S.depth),C(`splat`,[S.colors,S.body],E,S.splat,s),ee(`smooth`,S.smooth),C(`shade`,[S.scene],ie,S.shade);ee(`bloom`,S.bloom),C(`print`,[f.getCurrentTexture().createView()],A,S.print)}}(B,q,ar,N,da,M,lr,W),to=document.querySelector(`pre`),no=M?m(1)*4.3:.012,ro=d*10,J={yaw:0,pitch:M?.75:.3,dist:d,from:0,to:0,move:1,pull:0,pan:[0,0,0],hole:-1,sky:[0,0,0]},io=0,Y=d,ao=!1,oo={x:0,y:0},so=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};async function co(e,t,n){let r=B.createBuffer({size:n,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),i=B.createCommandEncoder();i.copyBufferToBuffer(e,t,r,0,n),B.queue.submit([i.finish()]),await r.mapAsync(GPUMapMode.READ);let a=new Float32Array(r.getMappedRange()).slice();return r.destroy(),a}async function lo(e,t,n){let[r,i]=await Promise.all([co(ar,0,V.byteLength),co(W,0,N*U*4)]),{yaw:a,pitch:o,dist:s,from:c,to:l,move:u,pull:d,pan:f}=J,p=Math.sin(a),h=Math.cos(a),g=Math.sin(o),_=Math.cos(o),v=[0,1,2].map(e=>(r[c*12+e]*(1-u)+r[l*12+e]*u)*d+f[e]),y=-1,b=n;for(let n=0;n<N;n++){let a=i[n*U];if(!a)continue;let[o,c,l]=[0,1,2].map(e=>r[n*12+e]+r[n*12+8+e]-v[e]),u=h*o+p*l,d=h*l-p*o,f=g*c+_*d+s;if(f<.4*s)continue;let x=1.7*innerHeight/2/f,S=Math.max(0,Math.hypot(innerWidth/2+u*x-e,innerHeight/2-(_*c-g*d)*x-t)-(a>1?m(a)*x:0));S<b&&(b=S,y=n)}return y}var uo=no;setInterval(async()=>{if(!M)return;if(K[4]<.001){J.hole=-1,uo=no;return}let e=J.to,t=await co(W,0,N*U*4),n=-1;for(let e=0;e<N;e++)t[e*U]&&t[e*U+1]===-1&&(n<0||t[e*U]>t[n*U])&&(n=e);if(J.hole=n,J.pull<.05){uo=no;return}if(e!==J.to)return;let[r,i]=[t[e*U],t[e*U+1]];r?uo=Math.max(no,i===-1?2*K[1]*t[e*U+16]/u/25*14:m(r)*(r>1?4:1)):Object.assign(J,{from:e,to:i,move:0})},300);async function es(e,t,n){if(ao||J.move<.95)return!1;ao=!0;let r=await lo(e,t,n);return ao=!1,r<0?!1:(r!==J.to&&Object.assign(J,{from:J.to,to:r,move:0}),!0)}var ts=document.querySelector(`#pan`),X=!1,Z=!1;function ns(e,t){let n=Math.sin(J.yaw),r=Math.cos(J.yaw),i=Math.sin(J.pitch),a=Math.cos(J.pitch),o=-i*t;J.pan=[J.pan[0]+r*e-n*o,J.pan[1]+a*t,J.pan[2]+n*e+r*o];let s=Math.hypot(...J.pan);s>1.5&&(J.pan=J.pan.map(e=>e*1.5/s))}ts.onclick=()=>{X=!X,Z=!1,ts.ariaPressed=String(X),q.style.cursor=X?`grab`:``,!X&&J.dist<2.76&&es(innerWidth/2,innerHeight/2,1/0)};var rs=document.querySelector(`#bang`),is=document.querySelector(`#age`),as=M?G(`fog`):void 0,Q=0,os=!1,ss=0;rs.onclick=()=>{B.queue.writeBuffer(ar,0,j(V,z.disc+.5)),Q=1e-4,os=!0,li=Z=!1,K[1]=K[4]=0,Object.assign(J,{pull:0,pan:[0,0,0],hole:-1,from:0,to:0,move:1}),clearTimeout(ss);let e=B.createCommandEncoder(),t=e.beginComputePass();B.queue.writeBuffer(sr,0,new Float32Array(8)),t.setBindGroup(0,ti),t.setPipeline(as.pipe),t.dispatchWorkgroups(as.groups),t.end(),B.queue.submit([e.finish()])};var cs=e=>e<1e6?`${Number(e.toPrecision(2)).toLocaleString(`en`)} years`:e<1e9?`${Number((e/1e6).toPrecision(2))} million years`:`${(e/1e9).toFixed(1)} billion years`;function ls(){let e=an.filter(e=>Q>=e[0]).length-1,[t,n,r]=an[e],i=an[e+1],a=i?n*(i[1]/n)**((Q-t)/(i[0]-t)):n;if(is.hidden=!1,is.style.opacity=`1`,is.textContent=`${r} · ${cs(a)}`,Q>=z.today){Q=0,ss=window.setTimeout(()=>{is.style.opacity=`0`},6e3);return}K[0]=.004*Math.min(1,1.3*Math.sqrt(ra.valueAsNumber))*(1+.5*so(5,7,Q)),K[1]=so(.4,1.4,Q)*(.9+(ia[0].value-.9)*so(2.8,4.8,Q)),Q<z.disc&&(K[2]=ia[1].to,K[3]=K[4]=0),os&&Q<2.6&&(J.dist=Y=.06+(d-.06)*so(0,2.6,Q),J.pull=0);let o=Math.max(0,.09/(.09+Q)-.12)/.88;J.sky=[1.6*o**.8,1.5*o**1.4,1.5*o**2.2],Q+=K[0]}onpointerdown=e=>{oo={x:e.clientX,y:e.clientY}};var $={x:0,y:0,oldX:0,oldY:0,here:!1};if(onpointermove=e=>{if(e.buttons&&!(e.target instanceof HTMLInputElement)){if(X&&M){let t=2*J.dist/h/innerHeight;ns(-e.movementX*t,e.movementY*t),Z=!1}else J.yaw-=e.movementX*.005,J.pitch-=e.movementY*.005}$.x=(e.clientX*2-innerWidth)/innerHeight,$.y=1-e.clientY*2/innerHeight,(e.buttons||e.target!==q||!$.here)&&($.oldX=$.x,$.oldY=$.y),$.here=e.target===q},document.documentElement.onpointerleave=()=>{$.here=!1},M&&(q.onclick=async e=>{!X&&Math.hypot(e.clientX-oo.x,e.clientY-oo.y)<5&&await es(e.clientX,e.clientY,30)&&(Y=Math.min(Y,uo*1.6))},q.addEventListener(`wheel`,e=>{e.preventDefault(),Z=os=!1,!X&&e.deltaY<0&&J.pull<.03&&es(e.clientX,e.clientY,1/0),Y=Math.min(ro,Math.max(no,Y*Math.exp(Math.max(-80,Math.min(80,e.deltaY))*(e.ctrlKey?.012:.0045))))},{passive:!1})),onkeydown=e=>{e.key===`Escape`&&(Y=d,Z=!0),e.key===`t`&&(to.hidden=!to.hidden),e.key===`m`&&(location.hash=M?`liquid`:`loose`,location.reload())},B.queue.writeBuffer(sr,0,new Float32Array([...K,0,0])),M){let e=G(`settle`),t=G(`wind`),n=B.createCommandEncoder(),r=n.beginComputePass();r.setBindGroup(0,ti),r.setPipeline(e.pipe);for(let t=0;t<80;t++)r.dispatchWorkgroups(e.groups);r.setPipeline(t.pipe),r.dispatchWorkgroups(t.groups),r.end(),B.queue.submit([n.finish()])}var us=performance.now(),ds=0,ec=0,tc=0;async function nc(){if(!M||o||ds>100)return;let e=performance.now();await B.queue.onSubmittedWorkDone();let t=performance.now(),n=(t-Math.max(e,tc))/1e3;if(tc=t,(++ds>20||ds>3&&n>.25)&&(ec+=n),ec<=4||ds>100)return;ds=101;let r=a.find(e=>e<N);r&&(sessionStorage.setItem(`stars`,String(r)),location.reload())}requestAnimationFrame(function e(){let t=performance.now(),n=Math.min(.25,(t-us)/1e3);us=t,Y=Math.max(Y,uo);let r=J.dist,i=X&&!Z;if(J.dist*=(Y/J.dist)**(1-Math.exp(-n*5)),J.move+=(1-J.move)*(1-Math.exp(-n*10)),i)ns($.x*(r-J.dist)/h,$.y*(r-J.dist)/h);else{let e=1-Math.exp(-n*8);J.pull+=((M?1-so(1.2,d*.95,J.dist):0)-J.pull)*e,J.pan=J.pan.map(t=>t*(1-e))}K=aa().map((e,t)=>K[t]+(e-K[t])*(1-Math.exp(-n*8))),Q&&ls(),B.queue.writeBuffer(sr,0,new Float32Array([...K,+oa(),Q])),da.begin();let a=B.createCommandEncoder(),o=a.beginComputePass({timestampWrites:da.pass(`physics`)});o.setBindGroup(0,ti),ci&&li&&K[4]<.001&&(o.setPipeline(ci.pipe),o.dispatchWorkgroups(ci.groups)),li=K[4]>=.001;for(let e=0;e<se;e++,io++)for(let e of ta(io))o.setPipeline(e.pipe),o.dispatchWorkgroups(e.groups);B.queue.writeBuffer(cr,0,new Float32Array([J.yaw,J.pitch,0,0,$.oldX,$.oldY,$.x,$.y,M?J.dist:3,J.from,J.to,J.move,J.pull,n,0,0,...J.pan,0])),$.oldX=$.x,$.oldY=$.y,o.setPipeline(ri.pipe),o.dispatchWorkgroups(ri.groups),ea&&!(Q&&Q<z.disc)&&(o.setPipeline(ea.pipe),o.dispatchWorkgroups(ea.groups)),o.end(),eo(a,J);let s=da.end(a);B.queue.submit([a.finish()]),s(),nc(),to.hidden||(to.textContent=Object.entries(da.ms).map(([e,t])=>`${e.padEnd(8)} ${t.toFixed(2)} ms`).join(`
`)),requestAnimationFrame(e)});