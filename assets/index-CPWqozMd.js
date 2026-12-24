(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e=!1;function t(t,n){return e=!0,document.body.className=`off`,n&&(document.querySelector(`#sorry`).textContent=n),Error(t)}function n(e,t,n){let r=e.createShaderModule({code:n,label:t}),i=n.split(`
`);return r.getCompilationInfo().then(e=>{for(let n of e.messages)if(n.type===`error`){let e=Math.max(0,n.lineNum-3);console.error(`WGSL ${t}:${n.lineNum}:${n.linePos} ${n.message}
`+i.slice(e,n.lineNum+2).map((t,n)=>`${e+n+1}| ${t}`).join(`
`))}}),r}var r=class{max;ms={};names=[];free=[];set;buf;constructor(e,t=32){if(this.max=t,e.features.has(`timestamp-query`)){this.set=e.createQuerySet({type:`timestamp`,count:t*2}),this.buf=e.createBuffer({size:t*16,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC});for(let n=0;n<4;n++)this.free.push(e.createBuffer({size:t*16,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}))}}begin(){this.names=[]}pass(e){if(!this.set||this.names.length>=this.max)return;let t=this.names.push(e)-1;return{querySet:this.set,beginningOfPassWriteIndex:t*2,endOfPassWriteIndex:t*2+1}}end(e){let t=this.names,n=t.length?this.free.pop():void 0,r=t.length*16;return n?(e.resolveQuerySet(this.set,0,t.length*2,this.buf,0),e.copyBufferToBuffer(this.buf,0,n,0,r),()=>{n.mapAsync(GPUMapMode.READ,0,r).then(()=>{let e=new BigInt64Array(n.getMappedRange(0,r)),i={};t.forEach((t,n)=>{i[t]=(i[t]??0)+Number(e[n*2+1]-e[n*2])/1e6});for(let e in i)i[e]>=0&&i[e]<1e3&&(this.ms[e]=this.ms[e]===void 0?i[e]:this.ms[e]*.92+i[e]*.08);n.unmap(),this.free.push(n)}).catch(()=>{})}):()=>{}}},i=6,a=3e6,o=`rgba16float`,s=[2e5,1e5,45e3],c=Math.min(Math.floor(Number(new URLSearchParams(location.search).get(`stars`)))||0,5e5),l=c>=1e3?c:Number(sessionStorage.getItem(`stars`))||s[matchMedia(`(pointer: coarse)`).matches?2:0],u=l/4500,d=1/Math.cbrt(u),f=l*2.33,p=4.6,m=.0028*d,h=.009,g=e=>m+h*d*(Math.cbrt(e)-1),_=1.7,v=`struct Cam { yaw: f32, pitch: f32, size: vec2f }
fn turn(cam: Cam, p: vec3f) -> vec3f {   // world to view, z points away from the camera
  let s = sin(vec2f(cam.yaw, cam.pitch)); let c = cos(vec2f(cam.yaw, cam.pitch));
  let q = vec3f(c.x*p.x + s.x*p.z, p.y, c.x*p.z - s.x*p.x); return vec3f(q.x, c.y*q.y - s.y*q.z, s.y*q.y + c.y*q.z);
}
fn turnBack(cam: Cam, p: vec3f) -> vec3f {
  let s = sin(vec2f(cam.yaw, cam.pitch)); let c = cos(vec2f(cam.yaw, cam.pitch));
  let q = vec3f(p.x, c.y*p.y + s.y*p.z, c.y*p.z - s.y*p.y); return vec3f(c.x*q.x - s.x*q.z, q.y, s.x*q.x + c.x*q.z);
}
`,y=`/** Stars that merged. mass: how many stars it is made of, 0 = swallowed; host: by whom, -1 = it is a black hole, -9 to -2 = just torn apart, waiting for the stars in it to come out; goal: number + 1 of the star it is about to fall into, 0 = none, -1 = being torn apart; orbit: the one it was born on (see calm).
spin: how it turns around itself, as angular momentum per mass, along its axis; angle: how far it has turned.
light, heavy: which part of it is hydrogen, helium, carbon, oxygen; neon, magnesium, silicon, iron. suns: how much of that there is, in masses of the sun, added up over the stars in it.
stage: 0 = nothing fuses, 1 to 6 = fuses hydrogen, helium, carbon, neon, oxygen, silicon, 7 = white dwarf, 8 = neutron star, 9 = cloud of gas, 10 = gas around the black hole, done is how bright it is then; done: how much of that stage is over, 0 to 1; temp: of the surface, in kelvin, 0 = does not shine. */
struct Body { mass: f32, host: f32, goal: f32, orbit: f32, spin: vec3f, angle: f32, light: vec4f, heavy: vec4f, suns: f32, stage: f32, done: f32, temp: f32 }
fn hash(p: vec3f) -> f32 { let v = vec3u(vec3i(floor(p)) + 32768) * vec3u(1597334677u, 3812015801u, 2798796415u); let h = (v.x ^ v.y ^ v.z) * 1597334677u; return f32((h ^ (h >> 16u)) & 0xffffffu) / 16777215.; }
fn own(i: u32) -> f32 { return hash(vec3f(f32(i), 7., 3.)); }     // a number of its own for every star
fn size(mass: f32) -> f32 { return ${m} + ${h*d} * (pow(mass, 1. / 3.) - 1.); }
/** The kind of thing star i is born as: 0 = star, 1 = gas giant, 2 = ice, 3 = rock, 4 = iron, 5 = carbon. */
fn kind(i: u32) -> i32 { let k = own(i + 60013u); return i32(k > .7) + i32(k > .8) + i32(k > .88) + i32(k > .95) + i32(k > .98); }
/** Its mass in suns. The big blue ones live in the disc, the old middle has only small ones left. */
fn birth(i: u32) -> f32 {
  let k = kind(i); let h = own(i); 
  switch k { case 1: { return .0003 * pow(40., h); } case 2: { return 1e-6 * pow(50., h); } case 3: { return 3e-7 * pow(50., h); } case 4: { return 5e-8 * pow(20., h); } case 5: { return 3e-6 * pow(5., h); } default: {} }   // from a third of Jupiter to 12 of them, up to Neptune, Mars to 5 earths, Mercury and smaller
  let blue = hash(vec3f(f32(i), 5., 9.)) < smoothstep(.12, .45, f32(i) / ${l}.); return select(.4 + .6 * h, 2.3 + 4. * h + select(0., 8., h > .985), blue);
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
  return (size(max(b.mass, 1.)) + ${m} * (.9 * h * h - .4)) * k; }
`,b=e=>`
struct P { pos: vec3f, rho: f32, vel: vec3f, heat: f32, acc: vec3f, du: f32 }
const R = ${.058*Math.cbrt(4096/e)};      // radius of a drawn ball, a bit more than the distance between particles
const FOCAL = ${_};
const DIST = f32(3);     // camera to centre
const SUN = vec3f(.48, .62, -.62);
${v}fn viewAt(cam: Cam, px: vec2f, z: f32) -> vec3f { let n = (px / cam.size * 2. - 1.) * vec2f(cam.size.x / cam.size.y, -1.) / FOCAL; return vec3f(n, 1.) * z; }
struct Full { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
@vertex fn full(@builtin(vertex_index) i: u32) -> Full { let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u)); return Full(vec4f(p.x * 2. - 1., 1. - p.y * 2., 0., 1.), p); }
`,x=e=>b(e)+`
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
}`,S=e=>b(e)+`
/** dist: camera to what it looks at. That is the middle of the galaxy, or, the more pull there is, a star: on the way (part) from one to the next. */
struct Lens { cam: Cam, dist: f32, time: f32, start: f32, goal: f32, part: f32, pull: f32, hole: f32, ring: f32, pan: vec3f }
@group(0) @binding(0) var<uniform> lens: Lens;
@group(0) @binding(1) var<storage, read> q: array<P>;
@group(0) @binding(2) var<storage, read> made: array<vec4f>;   // w: radius of the star, 0 once another one has swallowed it, below 0 for a black hole: then it is the size of its shadow. After those, four for every star: how it is lit, see shine in main.ts
@group(0) @binding(3) var<storage, read> body_of: array<Body>;
const DOT = ${.0095*u**-.2};     // radius of the point of light that a star is from far away
struct V { @invariant @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) @interpolate(flat) color: vec3f, @location(2) @interpolate(flat) k: vec4f, @location(3) @interpolate(flat) who: u32 }
const NONE = V(vec4f(0, 0, -1, 1), vec2f(0), vec3f(0), vec4f(0), 0u);
${y}fn lookAt() -> vec3f { return mix(q[u32(lens.start)].pos, q[u32(lens.goal)].pos, lens.part) * lens.pull + lens.pan; }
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
/** How the light of a star changes on its way out: 1 = not at all, less = redder and dimmer. Clocks run slower close to a mass (sqrt(1 - rs / r)) and at high speed, and what comes towards us looks bluer and brighter. A star and the hole can each be just below the speed of light and pass each other faster than that: held back here, or the light would turn negative and the glow would spread it as a black patch. */
fn shifted(i: u32, o: vec3f) -> f32 {
  if (lens.hole == 0.) { return 1.; } let k = u32(lens.hole) - 1u; if (k == i || made[k].w >= 0.) { return 1.; }
  let deep = sqrt(max(1. + made[k].w * RS / max(distance(q[i].pos, q[k].pos), 1e-4), .0004)); var v = turn(lens.cam, q[i].vel - q[k].vel) / 5.; v *= min(1., .98 / (length(v) + 1e-20)); let b2 = dot(v, v);
  return deep * sqrt(1. - b2) / (1. + dot(v, normalize(o)));
}
/** One star. grow: how far it has turned from a point (0) into a ball (1). body: the ball, otherwise the light around it. */
fn star(v: u32, n: u32, body: bool) -> V {
  let second = n >= ${e}u; let i = n % ${e}u;
  if (body && body_of[i].stage == 10.) { return NONE; }   // gas has no surface
  let uv = vec2f(vec2u(v & 1u, v >> 1u)) * 2. - 1.; let hole = made[i].w < 0.; var real = seen(i); if (hole) { real = shade(i); } let way = bent(real, i, second); let o = way.xyz; if (o.z < .002 || way.w < .02) { return NONE; }
  let wide = abs(made[i].w); if (wide < 2e-4 || (hole && !body && lens.ring == 0.) || (body && wide * ${p} < .5 * DOT * 1.3 * o.z)) { return NONE; } let b = &body_of[i]; let shining = (*b).temp > 0.; let whole = min(1., wide / ${m*.12});
  let px = FOCAL * .5 * lens.cam.size.y; let far = smoothstep(.12, .45, f32(i) / ${e}.); let h = own(i); let arm = clamp(q[i].heat, 0., 1.); let clear = clamp(1. + q[i].heat, 0., 1.); let hot = max(q[i].heat - 1., 0.); let shift = shifted(i, real);
  let point = DOT * px / o.z; let most = DOT * px / ${p} * 1.3; let ball = wide * px / o.z; let disc = (*b).stage == 10.; let gas = (*b).stage == 9. || disc; let first = gas && !disc && (*b).light.z == 0.; let grow = select(smoothstep(.5 * most, 1.5 * most, ball), 0., gas);   // gas has no surface
  let there = select(smoothstep(.5, .53, o.z / lens.dist), smoothstep(.12, .3, o.z / lens.dist), disc);                                                                                              // stars right in front of the camera are in the way
  let cold = glowing((*b).temp) * select(0., clamp(.8 * pow(weight(*b), .3), .5, 1.7), shining);   // a world that does not shine only glows when a crash heated it
  let glow = clamp(hot * shift, 0., 6.); let warm = mix(mix(cold, vec3f(1., .42, .10), min(glow * select(.3, 2., shining || gas), 1.)), vec3f(1., .88, .74), smoothstep(.8, 4., glow));     // rubbing heats: orange first, then white
  let tint = f32(!hole) * (1. + .5 * glow) * pow(min(shift, 1.6), 3.) * mix(warm * vec3f(1., .5, .2), warm, clamp(shift, 0., 1.));
  let grown = sqrt(clamp(way.w, .05, 4.)) * select(1., 1. + 8. * min(glow, 1.), gas); let size = grown * select(max(clamp(point, 1.5, max(most, 1.5)), ball * 3.4 * grow), ball + 1.5 / grown, body); if (there <= 0. || (body && grow <= 0.)) { return NONE; }
  let dot = ${u**-.45} * way.w * mix(select(mix(vec3f(1., .55, .20), vec3f(.20, .42, 1.), far) * (.22 + mix(.5, 1.7, far) * arm) * select(vec3f(1.), vec3f(.30, .16, .22), gas), vec3f(.022, .024, .042), first), tint * select(1.5, .16, gas), min(max(glow, abs(1. - shift) * 3.), 1.)) * min(1., point * point / 2.25) * whole * clear;                  // old gold middle, young blue arms. first: gas from the big bang that was in no star yet, clear: below 1 while it is one bright fog with everything around it
  let center = o.xy / o.z * px * 2. / lens.cam.size;
  if (hole && !body) { let wider = 1.12; return V(vec4f(center + uv * ball * wider * 2. / lens.cam.size, .002 / o.z, 1), uv * wider, vec3f(1., .72, .42) * .4, vec4f(1., 2., h, ball), i); }
  if (disc) {   // hot gas: bluer and brighter where it comes towards us, redder and dimmer where it goes away or is deep down
    let wide = max(point, 1.5); let light = glowing((*b).temp * shift) * (*b).done * pow(min(shift, 1.9), 3.) * ${u**-.45} * .7 * way.w * min(1., point * point / 2.25) * smoothstep(0., .5, q[i].rho); if (body) { return NONE; }
    return V(vec4f(center + uv * wide * 2. / lens.cam.size, .002 / o.z, 1), uv, light * there, vec4f(1., 0., h, 1.), i);
  }
  return V(vec4f(center + uv * size * 2. / lens.cam.size, .002 / o.z, 1), uv * size / select(size, ball * grown, body), select(mix(dot, tint * .55, grow), tint, body) * select(there, 1., body), vec4f(size / (ball * grown), select(grow, grow * there, body), h, ball * grown), i);
}
@vertex fn light_vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> V { return star(v, i, false); }
@vertex fn body_vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> V { return star(v, i, true); }
/** A soft point from afar; from close by a corona that starts at the edge of the ball. The max is for a pixel right in the middle of a star: 0 / 0 there would spread through the glow as a big black square. */
@fragment fn light(v: V) -> @location(0) vec4f {
  if (v.k.y > 1.5) { let d = (length(v.uv) - 1.012) * v.k.w; return vec4f(v.color * exp(-d * d / (.5 + .00006 * v.k.w * v.k.w)) * (.65 + .35 * v.uv.x / 1.12), 0.); }   // light that went around the hole before it got away: a thin bright ring at the edge of its shadow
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
}`,ee=e=>b(e)+`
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
}`,C=e=>b(e)+`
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
}`,te=`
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
}`,w=e=>b(e)+`
@group(0) @binding(0) var scene: texture_2d<f32>;
@group(0) @binding(1) var glow: texture_2d<f32>;
@group(0) @binding(2) var lin: sampler;
fn film(x: vec3f) -> vec3f { return clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), vec3f(0), vec3f(1)); }   // ACES curve, Narkowicz fit
@fragment fn print(f: Full) -> @location(0) vec4f {
  let c = mix(textureSampleLevel(scene, lin, f.uv, 0).rgb, textureSampleLevel(glow, lin, f.uv, 0).rgb, .14); let q = f.uv - .5;
  let grain = fract(sin(dot(f.pos.xy, vec2f(12.9898, 78.233))) * 43758.5453) - .5;                                           // hides banding in the dark
  return vec4f(pow(film(c * 1.15 * (1. - .7 * dot(q, q))), vec3f(1. / 2.2)) + grain / 255., 1);
}`,ne=.529177210903,re=1e-5,T=.0218,E=4*Math.PI,ie=e=>re*Math.exp(e*T),D=e=>Math.log(e/re)/T,O=Float64Array.from({length:700},(e,t)=>ie(t)),k=O.map(e=>e*e);function ae(e){let t=[];for(let[n,r]of[[1,0],[2,0],[2,1],[3,0],[3,1],[4,0],[3,2]]){let i=Math.min(e,2*(2*r+1));if(!i)break;t.push([n,r,i]),e-=i}return t}var A=(e,t,n,r)=>1-T*T/12*(t+2*k[r]*(e[r]-n));function oe(e,t,n,r,i){let a=t+.5,o=a*a;r[0]=O[0]**a,r[1]=O[1]**a;let s=0,c=A(e,o,n,0),l=A(e,o,n,1);for(let t=2;t<=i;t++){let i=A(e,o,n,t);if(i<.5||(r[t]=((12-10*l)*r[t-1]-c*r[t-2])/i,r[t]<0!=r[t-1]<0&&s++,Math.abs(r[t])>1e200))return s;c=l,l=i}return s}function j(e,t,n,r,i){let a=new Float64Array(700),o=n+.5,s=o*o,c=-i*i,l=.5;for(;l-c>1e-9*(1-c);){let r=(c+l)/2;oe(e,n,r,a,699)>t-n-1?l=r:c=r}let u=(c+l)/2,d=679;for(;d>20&&e[d]+.5*s/k[d]>u;)d--;oe(e,n,u,a,d);let f=a[d],p=699;for(;p>d+2&&k[p]*(e[p]-u)*T*T>1;)p--;a.fill(0,p),a[p]=1e-30,a[p-1]=1e-30*Math.exp(T*O[p]*Math.sqrt(2*Math.max(e[p]-u,0)));for(let t=p-1;t>d;t--)a[t-1]=((12-10*A(e,s,u,t))*a[t]-A(e,s,u,t+1)*a[t+1])/A(e,s,u,t-1);let m=f/a[d];for(let e=d;e<700;e++)a[e]*=m;let h=0;for(let e=0;e<700;e++)h+=a[e]*a[e]*k[e]*T;return{n:t,l:n,many:r,energy:u,u:a.map((e,t)=>e*Math.sqrt(O[t]/h))}}function se(e){if(e<1e-20)return[0,0];let t=-Math.cbrt(3*e/Math.PI),n=Math.cbrt(3/(E*e)),r=Math.sqrt(n),i=Math.log(n),a=1+1.0529*r+.3334*n;return n>=1?[.75*t-.1423/a,t-.1423/a*(1+7/6*1.0529*r+4/3*.3334*n)/a]:[.75*t+.0311*i-.048+.002*n*i-.0116*n,t+.0311*i-.048-.0311/3+2/3*.002*n*i+-.0084*n]}function M(e){let t=new Float64Array(700),n=0,r=0;for(let r=0;r<700;r++){let i=E*e[r]*k[r]*O[r]*T;t[r]=(n+i/2)/O[r],n+=i}for(let n=699;n>=0;n--){let i=E*e[n]*k[n]*T;t[n]+=r+i/2,r+=i}return t}function ce(e){let t=ae(e),n=O.map(t=>-e/t*(e===1?1:.3+.7*Math.exp(-t*Math.cbrt(e)))),r=new Float64Array(700),i=0;for(let a=0;;a++){let o=t.map(([t,r,i])=>j(n,t,r,i,e)),s=new Float64Array(700);for(let e of o)for(let t=0;t<700;t++)s[t]+=e.many*e.u[t]*e.u[t]/(E*k[t]);if(e===1)return{orbitals:o,density:s,energy:o[0].energy};if(a)for(let e=0;e<700;e++)s[e]=.6*r[e]+.4*s[e];r=s;let c=M(s),l=o.reduce((e,t)=>e+t.many*t.energy,0);for(let t=0;t<700;t++){let[r,i]=se(s[t]);l+=E*s[t]*k[t]*O[t]*T*(r-i-c[t]/2),n[t]=-e/O[t]+c[t]+i}let u=Math.abs(l-i);if(i=l,a>8&&u<1e-6*e*e||a===79)return{orbitals:o,density:s,energy:i}}}var le=2048,ue=.009648533,de=8617333e-11,et=14.399645,tt=27.211386,nt=[.4,.5,.6,.7,.8,.9,1,1.1,1.2,1.3,1.4,1.45,1.5,1.6,1.7,1.8,1.9,2,2.2,2.4,2.6,2.8,3,3.25,3.5,3.75,4,4.5,5,5.5,6,6.5,7,7.5,8,9],rt=[.8833797,.4767342,.2335374,.0808824,-.0174061,-.081221,-.1222757,-.1478998,-.1628393,-.1702791,-.172416,-.1719981,-.170796,-.1665271,-.1604057,-.1530238,-.1448185,-.1361176,-.1181599,-.1005076,-.083957,-.0689627,-.0557524,-.0418444,-.0307292,-.0221328,-.0156794,-.0075787,-.0035514,-.0016454,-7654e-7,-3619e-7,-176e-6,-891e-7,-473e-7,-153e-7],it=[1.5341618,1.102866,.8359401,.6608692,.5410158,.4481513,.3783999,.3243455,.2812052,.2458316,.2161293,.202948,.1907004,.168605,.1492073,.1320592,.1168363,.1032927,.0804938,.0624393,.0481947,.0370118,.028277,.0200484,.0140949,.0098233,.0067847,.0031443,.0013942,5826e-7,2217e-7,697e-7,107e-7,-9e-6,-133e-7,-93e-7];function at(e,t){let n=e.length,r=e.map(()=>0),i=e.map(()=>0);for(let a=1;a<n-1;a++){let n=(e[a]-e[a-1])/(e[a+1]-e[a-1]),o=n*r[a-1]+2;r[a]=(n-1)/o,i[a]=(6*((t[a+1]-t[a])/(e[a+1]-e[a])-(t[a]-t[a-1])/(e[a]-e[a-1]))/(e[a+1]-e[a-1])-n*i[a-1])/o}for(let e=n-2;e>=0;e--)r[e]=r[e]*r[e+1]+i[e];return i=>{let a=0;for(;a+2<n&&e[a+1]<i;)a++;let o=e[a+1]-e[a],s=(e[a+1]-i)/o,c=(i-e[a])/o;return s*t[a]+c*t[a+1]+((s*s*s-s)*r[a]+(c*c*c-c)*r[a+1])*o*o/6}}var ot=at(nt,nt.map((e,t)=>(rt[t]+it[t])/2)),st=at(nt,nt.map((e,t)=>Math.log((it[t]-rt[t])/2)));function ct(e){let t=e/ne,n=(t>9?0:ot(Math.max(t,.4)))+(t<.4?.8*(1/t-2.5):0),r=t<9?Math.exp(-((9/t-1)**2)):1;return tt*(n-6.499/t**6*r)}function lt(e){return e>=6.5?0:-27.211386*Math.exp(st(Math.max(e/ne,.4)))*(e>4?Math.cos(Math.PI/2*(e-4)/2.5)**2:1)}function ut(e,t,n){let r=e<1.28*t?Math.exp(-((1.28*t/e-1)**2)):1;return n*de/7.5*(6*Math.exp(13.5*(1-e/t))-13.5*(t/e)**6*r)}function dt(e){let t=1/(1+.5*e);return t*Math.exp(-e*e-1.26551223+t*(1.00002368+t*(.37409196+t*(.09678418+t*(-.18628806+t*(.27886807+t*(-1.13520398+t*(1.48851587+t*(-.82215223+t*.17087277)))))))))}function en(e,t,n,r){if(e>=n)return 0;let i=dt(r*n)/n,a=i/n+2*r/Math.sqrt(Math.PI)*Math.exp(-r*r*n*n)/n;return et*t*(dt(r*e)/e-i+a*(e-n))}var tn=[[-.945,1.8215,.138,90.61],[.945,.894,.04,29.05],[1.89,.7204,.023,49.3]];function nn(e,t,n){let r=tn[e][2]+tn[t][2];return .0433641*r*Math.exp((tn[e][1]+tn[t][1]-n)/r)-tn[e][3]*tn[t][3]*.0103643/n**6}var rn=[[4.15,6.46],[2.967,10.95],[3.9,50],[3.5,50],[3.087,42.25],[3.89,610],[4.2,200],[3.6,200]],an=[3,5,6];function on({law:e,sorts:t,end:n,blur:r,charge:i},a,o){let s=t[a],c=t[o],l=Math.min(s,c);return e===2?e=>e<3.4?(e-3.4)**2*(1.2371147-.3592185*e-.0385607*e*e):0:e===3?e=>{let t=(3.41/e)**6,n=Math.min(1,Math.max(0,(e-2.6)/.5));return .00956*(t*t-t)*n*n*(3-2*n)}:e===4?a&&o?e=>en(e,.5564**2*(a===2?-2:1)*(o===2?-2:1),n,.15):e=>{let t=(3.1589/e)**6;return a||o?0:.032124*(t*t-t)}:t===an?e=>en(e,tn[a][0]*tn[o][0],n,.2)+nn(a,o,e)+(e<1.2?120*(1.2-e)**2:0):l>=8?e=>et*i*i/e*Math.exp(-e/r):s>=8||c>=8?e=>ut(e,rn[l][0]*.7,rn[l][1])-et*.33/(e*e+1.5)**2:e=>ut(e,(rn[s][0]+rn[c][0])/2,Math.sqrt(rn[s][1]*rn[c][1]))}var sn=e=>e<3.569745?(e-3.569745)**2+1.8*(e-3.569745)**3/3.569745:0;function cn(e){let{law:t,end:n}=e,r=e.sorts.length,i=new Float32Array((r*r+2)*2049*2),a=n*1e-6,o=t===4?.5:t===1?.1:n<1?.002:.4,s=(e,t,r=0,s=0)=>{for(let c=0;c<le;c++){let l=Math.max(n*(c/le)**2,o),u=t(l)-r-s*(l-n),d=(t(l+a)-t(l-a))/2/a-s;for(let t of e){let e=(t*2049+c)*2;i[e]=u,i[e+1]=d}}};for(let i=0;i<r;i++)for(let o=i;o<r;o++)if(t!==1||i||o){let t=on(e,i,o);s([...new Set([i*r+o,o*r+i])],t,t(n),(t(n)-t(n-a))/a)}return t===2&&s([r*r],sn),t===1&&(s([r*r],ct,ct(n)),s([r*r+1],lt)),i}var ln=9e3,un=8,dn=9,er=11,tr=12,nr=13,rr=4.5,ir=.1,ar=[1,2,6,8,10,12,14,26],or=[1,4,12,16,20,24,28,56],sr=[`Hydrogen`,`Helium`,`Carbon`,`Oxygen`,`Neon`,`Magnesium`,`Silicon`,`Iron`],cr=[[.34,.6,1],[1,.72,.26],[.42,.62,.7],[1,.26,.18],[.8,.4,1],[.36,1,.36],[1,.7,.34],[1,.46,.16],[.34,.6,1],[.34,.6,1],[.14,.26,1]],lr=[13.598,24.587,11.26,13.618,21.565,7.646,8.152,7.902],ur=1e-5,N=()=>Math.random(),dr=e=>Math.hypot(...e),ei=(e,t,n)=>Math.min(n,Math.max(t,e)),ti=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],P=e=>[e(0),e(1),e(2)];function ni(e,t,n,r=[0,0,0],i=N()){e.push(...t,n,...r,i)}function ri(e){let t=2*N()-1,n=2*Math.PI*N(),r=Math.sqrt(1-t*t);return[e*r*Math.cos(n),e*t,e*r*Math.sin(n)]}function ii(e,t,n){let r=24146e17*t**1.5*Math.exp(-e/(de*t))/n;return r>1e9?1:(-r+Math.sqrt(r*r+4*r))/2}function ai(e,t,n){let r=t+n,i=Array.from({length:r},()=>ri(2*N()));for(let e=0;e<300;e++)for(let e=0;e<r;e++){let t=P(t=>i[e][t]*.985);for(let n of i)if(n!==i[e]){let e=t[0]-n[0],r=t[1]-n[1],i=t[2]-n[2],a=Math.sqrt(e*e+r*r+i*i)+1e-9,o=(1.7-a)/a*.5;o>0&&(t[0]+=e*o,t[1]+=r*o,t[2]+=i*o)}i[e]=t}for(let n=0;n<r;n++)ni(e,P(e=>i[n][e]*ur),r===1||Math.floor((n+1)*t/r)>Math.floor(n*t/r)?tr:nr);for(;e.length<480;)e.push(0)}var oi=e=>Math.max(1.2*Math.cbrt(or[e]),1)*ur*3.4;function si(e,t,n){let r=1400,i=Math.cbrt(r/n)*1e10,a=e.reduce((e,t)=>e+t),o=e.indexOf(Math.max(...e)),s=ii(lr[o],t,n),c=e[0]>0?function(e,t){let n=2658721568e17*e**1.5*Math.exp(-4.478/(de*e))*175.2/e/t;return n>1e9?0:1-(-n+Math.sqrt(n*n+8*n))/4}(t,n):0,l=[],u=[];ai(l,ar[o],or[o]-ar[o]);let d=()=>P(()=>(N()-.5)*i),f=o===0&&s>.5?11:o===0&&c>.5?un:o,p=!1;for(let i=0;i<r;i++){let r=o,s=[0,0,0];if(i){let t=N()*a;for(r=0;r<7&&t>=e[r];)t-=e[r++]}if(i)for(let e=0;e<20&&(s=d(),u.some(e=>Math.abs(s[0]-e[0])<4&&Math.abs(s[1]-e[1])<4&&Math.abs(s[2]-e[2])<4));e++);u.push(s);let m=r===0&&(i?N()<c:f===un),h=l.length;if(ni(l,s,0),m){let e=ri(.742);ni(l,P(t=>s[t]+e[t]),0);continue}let g=i?N()<ii(lr[r],t,n):f===11;g&&r===0&&(p=!0),l[h+3]=g&&r===0?er:r,g&&ni(l,d(),10,ri(4*Math.sqrt(de*t*ue)))}return{name:s>.5?`${sr[o]} plasma`:f===un?`Hydrogen molecules`:`${sr[o]} gas`,sites:new Float32Array(l),wide:i,reach:i/2,shake:0,focus:f,from:i*.42,atom:3.4,core:oi(o),body:7e8,tint:[1,.8,.5],haze:0,lone:o===0,packed:!1,law:+(e[0]>0),box:[i,i,i],heat:t,tick:.25,fastest:1500,middle:0,wild:0,charge:1,blur:p?Math.sqrt(de*t/(8*Math.PI*14.4*n*1e-30)):0}}function ci(e,t,n,r,i,a,o){let s=Math.min(...r)/2;return{name:e,sites:new Float32Array(t),wide:0,reach:s,shake:0,focus:n,from:s*.75,atom:3.4,core:oi(n),body:6e6,tint:[.5,.5,.5],haze:0,lone:!1,packed:!0,law:a,box:r,heat:i,tick:1,fastest:250,middle:o,wild:0,blur:0,charge:1}}function li(e,t,n,r,i,a){let o=n[0][1],s=[],c=r.map(e=>Math.floor(e/2)),l=0;ai(s,ar[o],or[o]-ar[o]);for(let e=0;e<r[0];e++)for(let i=0;i<r[1];i++)for(let a=0;a<r[2];a++){let r=[e-c[0],i-c[1],a-c[2]];r[0]||r[1]||r[2]||(l=s.length/8-60);for(let[e,i]of n)ni(s,P(i=>(r[i]+e[i]-n[0][0][i])*t[i]),i)}return ci(e,s,o,P(e=>t[e]*r[e]),i,a,l)}var ui=(e,t,n)=>P(r=>{let i=e[r]-t[r];return i-n[r]*Math.round(i/n[r])});function di(e){let t=[4.52,7.829,7.36],n=[7,4,4],r=P(e=>t[e]*n[e]),i=[],a=[],o=[[0,.3333,.0625],[.5,.8333,.0625],[0,.6667,.9375],[.5,.1667,.9375],[0,.3333,.4375],[.5,.8333,.4375],[0,.6667,.5625],[.5,.1667,.5625]];for(let e=0;e<n[0];e++)for(let r=0;r<n[1];r++)for(let a=0;a<n[2];a++)for(let n of o)i.push([(e+n[0])*t[0],(r+n[1]-.3333)*t[1],(a+n[2]-.0625)*t[2]]);let s=i.map((e,t)=>i.flatMap((n,i)=>t!==i&&dr(ui(e,n,r))<3?[i]:[])),c=i.map(()=>[]);for(let e=0;e<i.length;e++)for(let t=e;s[t].length;){let[e]=s[t].splice(Math.floor(N()*s[t].length)%s[t].length,1);s[e].splice(s[e].indexOf(t),1);let n=ui(i[e],i[t],r);c[t].push(P(e=>n[e]*.96/2.76)),t=e}return ai(a,8,8),i.forEach((e,t)=>{ni(a,e,3);for(let n of c[t])ni(a,P(t=>e[t]+n[t]),0)}),{...ci(`Ice`,a,3,r,e,4,0),tick:.5,fastest:150}}function ea(e,t,n){let r=[],i=1331,a=Math.cbrt(i/n)*1e10,o=a/11;ai(r,8,8);for(let e=0;e<i;e++){let t=[e%11,Math.floor(e/11)%11,Math.floor(e/11/11)],n=P(e=>(t[e]-5)*o+(N()-.5)*o*.1);e===665&&(n=[0,0,0]);let i=N(),a=ri(1),s=ti(a,ri(1)),c=dr(s);ni(r,n,3,[0,0,0],i),ni(r,P(e=>n[e]+a[e]*.942),0),ni(r,P(e=>n[e]+.942*(a[e]*-.29904+s[e]/c*.95424)),0)}let s=n>1e28;return{...ci(e,r,3,[a,a,a],t,4,1995),wide:a,reach:a/2,from:a*.42,tint:[.2,.4,.8],packed:s,tick:.5,fastest:s?200:1500}}function ta(e,t){let n=Array.from({length:8},(t,n)=>e[8+n]),r=e[17],i=e[19],a=Math.max(e[16]/Math.max(e[0],1)**(2/3),1e-9),o=n.map((e,t)=>e/or[t]);if(r===8){let e=Array(480).fill(0);for(let t=-5;t<6;t++)for(let n=-5;n<6;n++)for(let r=-5;r<6;r++){let i=[t,n,r],a=P(e=>(i[e]*1.9+(t||n||r?(N()-.5)*.7:0))*ur);dr(a)<10*ur&&ni(e,a,N()<.05?tr:nr)}return{name:`Neutrons side by side`,sites:new Float32Array(e),wide:0,reach:1,shake:.2*ur,focus:11,from:13*ur,atom:11*ur,core:7*ur,body:12e3,tint:[.6,.75,1],haze:0,lone:!1,packed:!1,law:9,box:[1,1,1],heat:0,tick:0,fastest:0,middle:0,wild:0,blur:0,charge:0}}if(r===7){let e=n[3]>n[2]?3:2,t=li(`${sr[e]} nuclei in a sea of electrons`,[.0342,.0342,.0342],[[[0,0,0],e],[[.5,.5,.5],e]],[14,14,14],1e6,0);for(let e=483;e<t.sites.length;e+=8)t.sites[e]=er;return{...t,focus:11,from:.2,atom:.05,body:7e6,tint:[.7,.82,1],haze:.35,packed:!1,tick:3e-4,fastest:.05,blur:.043,charge:ar[e]}}if(i>0||r===9)return{...si(o,i>0?i:100,i>0?1e23:1e21),body:i>0?7e8*a**.8:1e17,tint:i>0?[-i,0,0]:[.2,.1,.14]};let s=Math.max(t,20),c=Math.max(n[3]-.916*(n[5]+n[6]),0),l=Math.min(n[0]*9,c*1.125),u=64e5*(a/3e-6)**.27,d=1e5/(1380649e-29*s);if(n[0]+n[1]-l/9>.5)return{...si([o[0],o[1],0,0,0,0,0,0],s,d),body:7e7,tint:[.8,.6,.4]};if(l>.15)return{...s<273?di(s):s<373?ea(`Water`,s,334e26):ea(`Steam`,s,d),body:u,tint:s<273?[.75,.85,.95]:[.1,.3,.7]};let f=(n[5]+n[6])*1.916;if(n[2]>f&&n[2]>n[7])return{...li(`Graphite`,[2.529,4.38,6.76],[[0,0,0],[.5,.5,0],[0,.3333,0],[.5,.8333,0],[0,.3333,.5],[.5,.8333,.5],[0,.6667,.5],[.5,.1667,.5]].map(e=>[e,2]),[16,9,6],s,3),body:u,tint:[.12,.12,.13],tick:.7,fastest:120};if(n[7]>f){let e=s>1811,t=2.8665*(1+13e-6*s)*(e?1.012:1);return{...li(e?`Molten iron`:`Iron`,[t,t,t],[[[0,0,0],7],[[.5,.5,.5],7]],[14,14,14],s,2),wild:e?7e3:0,tick:2,body:u,tint:[.42,.24,.16]}}let p=s>1830,m=3.455*(1+1e-5*s)*(p?1.04:1);return{...li(p?`Molten rock, MgSiO3`:`Rock, MgSiO3`,[m,m,m],[[[.5,.5,.5],6],[[0,0,0],5],[[.5,.5,0],3],[[.5,0,.5],3],[[0,.5,.5],3]],[10,10,10],s,0),wild:p?6e3:0,body:u,tint:[.5,.42,.34]}}var na=e=>(e/255)**2*rr;function ra(e,t){let n=e.map(()=>[0,0]),r=0;for(let i=0;i<220;i++){let a=1e-4*Math.exp(i*.055),o=a-r,s=(a+r)/2,c=t*t+s*s,l=Math.max(D(Math.sqrt(c)),1),u=Math.floor(l);if(r=a,u+1>=700)break;for(let r=0;r<n.length;r++){let i=e[r].u,a=i[u]*(1-l+u)+i[u+1]*(l-u),s=2*o*a*a/(4*Math.PI*c);n[r][0]+=s,n[r][1]+=s*t*t/c}}return n}function ia(e){let t=new Float32Array(2048),n=cr[e],r=ne*ne,i,a=1,o=0;if(e>=un){let t=e===dn?1.568:.35,n=Float64Array.from({length:700},(n,r)=>ie(r)*(e===un?2*1.104**1.5*Math.exp(-1.104*ie(r)):Math.sqrt(4*Math.PI*(t/Math.PI)**1.5*Math.exp(-t*ie(r)**2))));a=e===un?.8365:e===dn?.327:1,i=[{n:1,l:0,many:1,energy:0,u:n}]}else i=ce(ar[e]).orbitals;let s=Math.max(...i.map(e=>e.n));for(let e=0;e<700;e++)i.reduce((t,n)=>t+n.many*a*n.u[e]**2,0)/(4*Math.PI*ie(e)**2)>ir&&(o=ie(e)*ne);for(let e=0;e<256;e++){let c=[0,0,0],l=0,u=0,d=0;for(let[t,[o,f]]of ra(i,na(e)/ne).entries()){let e=i[t],p=o*e.many*a/r,m=1-.75**((s-e.n)*1.6);l+=p;for(let e=0;e<3;e++)c[e]+=p*(n[e]+(1-n[e])*m);e.l===1&&e.n===s&&(u=3*f/r,d=3*(o-f)/r)}t.set([...c.map(e=>e/Math.max(l,1e-30)),l,u,d,o],e*8)}return t}var aa=.3,oa=.66;function sa(e,t){let n=[e.body*1e10,e.from,e.atom,e.core],r=[0,aa,oa,1],i=t<.3?0:t<.66?1:2;return n[i]*(n[i+1]/n[i])**ei((t-r[i])/(r[i+1]-r[i]),0,1)}function ca(e){let[t,n]=[[94607e11,`light years`],[1e3,`km`],[1,`m`],[.001,`mm`],[1e-6,`micrometres`],[1e-9,`nanometres`],[1e-12,`picometres`]].find(([t])=>e>=.95*t)??[1e-15,`femtometres`],r=e/t,i=10**Math.floor(Math.log10(r)),a=r<1?Math.round(r*10)/10:Math.round(r<10?r:Math.round(r/i)*i);return a===1?`1 ${n.replace(`metres`,`metre`).replace(`years`,`year`)}`:`${a<1?a.toFixed(1):a<1e6?a.toLocaleString(`en`):a<1e9?`${Math.floor(a/1e6)} million`:`${Math.floor(a/1e9)} billion`} ${n}`}function la(e,t,n,r){let i=e.body<1e5||t<.61||e.focus>=11&&t<.85?e.name:t<.85?`${sr[e.focus>=8?0:e.focus]} atom, its electron cloud`:e.lone?`One proton`:`Protons and neutrons`;if(r<=0||t<.3||t>.85)return`${i} · ${ca(n)} across`;let a=1e15/r,[o,s]=a<95e10?[a/1e9,`billion`]:a<95e13?[a/1e12,`trillion`]:[a/1e15,`quadrillion`],c=10**Math.floor(Math.log10(o));return`${i} · ${ca(n)} across · ${Math.round(Math.round(o/c)*c)} ${s} times slower`}var ua=ln-60,da=150,eo=32e5,to=[1.008,4.0026,12.011,15.999,20.18,24.305,28.0855,55.845,1,1,1,1.00728],no=`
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
${v}
fn near(d: vec3f) -> vec3f { return d - w.box * round(d / w.box); }
/** A row of table k at distance r: energy, slope. */
fn look(k: i32, r: f32) -> vec2f { let x = sqrt(r / w.end) * ${le}.; let i = min(i32(x), ${le-1}); let c = k * ${le+1} + i; return mix(t[c], t[c + 1], x - f32(i)); }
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
  let i = id.x; let n = u32(w.many); if (i >= n) { return; } let most = u32(w.most); let row = i * most; list[row] = 0u; let me = pos[i]; let by = select(1u, 3u, w.law == 4.); if (me.w < 0. || i % by != 0u) { return; }
  var k = 0u; var m = 0u; var close = 0; let box = w.box; let part = 1. / box; let reach2 = w.reach2; let carbon = w.law == 3.;
  for (var j = 0u; j < n; j += by) {
    let o = pos[j]; var d = me.xyz - o.xyz; d -= box * round(d * part); let r2 = dot(d, d); if (r2 >= reach2 || j == i || o.w < 0.) { continue; }
    close += i32(r2 < 12.); if (k < most - 2u) { k++; list[row + k] = j; if (carbon && r2 < 7.) { m++; list[row + k] = list[row + m]; list[row + m] = j; } }
  }
  list[row] = k; list[row + most - 1u] = m;
  if (w.law == 1. && me.w == 0. && close < 2) { vel[i].w = f32((i32(vel[i].w) & 1) + select(0, 2, own[i].y > 1.)); }   // nobody else around: now it is clear whether it is in a molecule
}

/** Hydrogen shares. Two atoms alone: energy = both + sharing with opposite spins, both - sharing with equal ones (sharing is below 0). An atom that already has a partner pushes others off with half of that (Heitler and London 1927, for more than two atoms).
Here every pair has a part of a bond, between 0 and 1, and nobody gets much more than one bond altogether: P = W / sqrt((1 + S)(1 + S')), W = (sharing / ease)^2, S = (sum of W^share)^(1 / share).
share = .817 is the one number that is set by hand: so that an atom has to climb .42 eV to take another one's partner away, as it does in truth. */
@compute @workgroup_size(64) fn crowd(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x; if (i >= u32(w.many)) { return; } let me = pos[i]; let row = i * u32(w.most); let n = list[row]; var sum = 0.; let k0 = i32(w.sorts * w.sorts); let gas = w.law == 1.; if (gas && me.w != 0.) { own[i] = vec4f(0.); return; }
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
    if (w.law == 1. && s == 0 && o.w == 0.) {
      let both = look(k0, r); let sh = look(k0 + 1, r); let other = own[j]; let ok = may(i, j); let W = sh.x * sh.x * w.ease; let dW = 2. * sh.x * sh.y * w.ease; let less = 1. / sqrt((1. + mine.y) * (1. + other.y));
      let part = select(-.5 - .5 / ((1. + mine.y) * (1. + other.y)), -.5 + 1.5 * W * less, ok); e += .5 * (both.x + sh.x * part); slope = both.y + sh.y * part; if (ok && W > 0.) { slope += sh.x * 1.5 * dW * less + (mine.z + other.z) * w.share * pow(W, w.share - 1.) * dW; }
    } else { let q = look(s * i32(w.sorts) + i32(o.w), r); e += .5 * q.x; slope = q.y; if (w.law == 2.) { slope += (mine.z + own[j].z) * look(k0, r).y; } }
    f -= d * (slope / r);
  }
  if (w.law == 2.) { e -= w.metal * sqrt(mine.x); }
  if (w.law == 3.) { let b = bonds(i, i); f += b.xyz; e += b.w; let m = list[row + most - 1u]; for (var k = 1u; k <= m; k++) { let j = list[row + k]; let d = near(me.xyz - pos[j].xyz); if (dot(d, d) < 4.41) { f += bonds(j, i).xyz; } } }
  acc[i] = vec4f(f * ${ue} * per(s), e);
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
  acc[i] = vec4f((F[0] + M * MID) * ${ue} * per(0), e); for (var k = 1; k < 3; k++) { acc[i + u32(k)] = vec4f((F[k] + M * ((1. - MID) / 2.)) * ${ue} * per(1), 0.); }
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
  let far = length(o.xy / z * ${_} - vec2f(h.x, h.y)); let k = (1. - smoothstep(.1 * h.wide, .25 * h.wide, far)) * (1. - smoothstep(.3, .8, abs(o.z) / h.dist)); if (k <= 0.) { return; }
  var v = vec3f(h.vx, h.vy, 0.) * z / ${_}; let top = sqrt(h.top * per(i32(pos[i].w))); let fast = length(v); if (fast > top) { v *= top / fast; } v = turnBack(h.cam, v); vel[i] += vec4f((v - vel[i].xyz) * k * .5, 0.);
}
@compute @workgroup_size(1) fn aim() { let to = pos[u32(w.middle)].xyz; let c = centre[0].xyz; centre[0] = vec4f(select(near(c + near(to - c) * w.follow), to, w.follow >= 1.), 0.); }
/** Where everything is, seen from the camera's atom, and which part of a bond it has. After the atoms the bonds: in the middle of two, once per pair. */
@compute @workgroup_size(64) fn show(@builtin(global_invocation_id) id: vec3u) {
  let n = u32(w.many); let i = id.x; if (i >= n) { return; } let p = near(pos[i].xyz - centre[0].xyz); let mate = select(0., max(own[i].w, 0.), w.law == 1. && pos[i].w == 0.); shown[i] = vec4f(p, fract(mate));
  let j = u32(mate); shown[n + i] = select(vec4f(0.), vec4f(p + near(pos[j].xyz - pos[i].xyz) * .5, fract(mate)), mate > 0. && i < j);
}`,ro=()=>Math.sqrt(-2*Math.log(Math.max(Math.random(),1e-12)))*Math.cos(2*Math.PI*Math.random()),io=(e,t)=>to[t]*(e.charge>1?2*e.charge:1);async function ao(e){let t=n(e,`atoms`,no),r=Math.max(256,e.limits.minUniformBufferOffsetAlignment),i=t=>e.createBuffer({size:t*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC}),a=t=>e.createBuffer({size:t,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),o=a(151*r),s=a(48),[c,l,u,d]=[4,4,4,4].map(e=>i(ua*e)),f=i(eo),p=i(83*(le+1)*2),m=i(4),h=i(ua*8),g=[o,c,l,u,d,f,p,m,h,s],_=e=>e===o||e===s,v=e.createBindGroupLayout({entries:g.map((e,t)=>({binding:t,visibility:GPUShaderStage.COMPUTE,buffer:{type:_(e)?`uniform`:`storage`,hasDynamicOffset:e===o}}))}),y=e.createPipelineLayout({bindGroupLayouts:[v]}),b=e.createBindGroup({layout:v,entries:g.map((e,t)=>({binding:t,resource:{buffer:e,size:e===o?128:void 0}}))}),[x,S,ee,C,te,w,ne,re,T]=await Promise.all([`neighbours`,`crowd`,`share`,`force`,`molecule`,`go`,`stir`,`aim`,`show`].map(n=>e.createComputePipelineAsync({layout:y,compute:{module:t,entryPoint:n}}))),E=new Float32Array(32),ie=new Float32Array(o.size/4),D=0,O=9,k=0,ae=1,A=1,oe=0,j=1,se=1,M=1,ce=0,et=0,tt=1;return{load:function(t){if(O=t.law,D=O===9?0:t.sites.length/8-60,k=et=0,!D)return;let n=t.packed&&O===0,r=n?an:O===4?[3,0,0]:O===1?[0]:[],i=new Float32Array(D*4),a=new Float32Array(D*4),o=new Float32Array(D*4);j=1e3;for(let e=0;e<D;e++){let n=t.sites.subarray((e+60)*8),o=n[3],s=o===10,c=Math.sqrt(de*t.heat*ue/io(t,o));!s&&!r.includes(o)&&r.push(o),i.set([n[0],n[1],n[2],s?-1:r.indexOf(o)],e*4),j=Math.min(j,io(t,o)),a.set(s?[n[4],n[5],n[6],e%2]:[ro()*c,ro()*c,ro()*c,e%2],e*4)}if(O===1)for(let e=1;e<D;e++){let t=e*4-4,n=e*4;!i[t+3]&&!i[n+3]&&Math.hypot(i[n]-i[t],i[n+1]-i[t+1],i[n+2]-i[t+2])<1&&(a[t+3]=2,a[n+3]=3,o[t+1]=o[n+1]=100)}let s=Math.min(...t.box);A=O===1?t.blur>0?Math.min(25,t.box[0]/3):6.5:O===2?3.57:O===4?8.5:O===3||n?8:t.charge>1?.11:9,ae=t.tick,se=Math.max(t.heat,1),oe=Math.sqrt(de*t.heat*ue/j),M=Math.cbrt(t.box[0]*t.box[1]*t.box[2]/D),ce=s/2-A,E.set([...t.box,D,A,0,Math.min(Math.floor(eo/D),2e3),r.length,O,ae,1,0,0,t.middle,1,111111,.817,1.828905,0,0]),r.forEach((e,n)=>{E[20+n]=1/io(t,e)});let f=(t,n)=>e.queue.writeBuffer(t,0,n);f(c,i),f(l,a),f(d,o),f(u,new Float32Array(D*4)),f(m,i.slice(t.middle*4,t.middle*4+4)),f(p,cn({law:O,sorts:r,end:A,blur:Math.max(t.blur,.001),charge:t.charge}))},run:function(t,n,i,a,c,l){if(!D)return;let u=Math.min(Math.floor(n/ae*.9999)+1,da),d=Math.min(n/u,ae),f=O===4?2:0;l?et=Math.sqrt(l[9]/j):et*=Math.exp(-n/Math.max(a,1));let p=2*Math.max(4.5*oe*Math.sqrt(Math.max(i,se)/se),et)*Math.max(d,ae*.01),m=Math.cbrt(.85*E[6]*(O===4?3:1)*3/4/Math.PI)*M-A-f,h=Math.min(ce,m,M<A/2?.12*A+2*p:1e9),g=Math.max(Math.floor(h/p),1),_=A+Math.min(p*Math.min(g,u)*1.1,h)+f;E[5]=_*_,E[9]=d,E[10]=a>0?Math.exp(-d/a):1,E[11]=de*i*ue,E[14]=c,E[18]=k<200*ae&&O!==1?.012*M:0;for(let e=0;e<u;e++)tt=(tt+1)%1e6,E[12]=tt,ie.set(E,e*r/4);e.queue.writeBuffer(o,0,ie,0,u*r/4),l&&e.queue.writeBuffer(s,0,new Float32Array(l));let v=t.beginComputePass(),y=(e,t=D)=>{v.setPipeline(e),v.dispatchWorkgroups(Math.ceil(t/64))};v.setBindGroup(0,b,[0]),l&&y(ne);for(let e=0;e<u;e++)v.setBindGroup(0,b,[e*r]),e%g===0&&y(x),(O===1||O===2)&&y(S),O===1&&y(ee),O===4?y(te,D/3):y(C),y(w);y(re,1),y(T),v.end(),k+=u*d},shown:h}}var oo=11,so=`
/** dist: of the camera, in angstrom; cover: how much of the stars is hidden; wide, reach, shake: see Matter; rush: how far the surface has come; veil: how much of it is there; show: the same for the atoms;
haze: evenly spread electrons; focus: the cloud in the middle; close: 1 when the nucleus has a size on the screen; size: radius of a proton; tight: 1 where atoms touch; balls: how much of an atom is still a ball there and not a cloud; alone: 1 in a gas of atoms; live: 1 when the atoms move by their forces, then \`now\` says where they are (see show in atoms.ts); many: atoms; middle: the one the camera is at; mates: 1 = hydrogen that can share its electrons. */
struct Deep { cam: Cam, dist: f32, time: f32, cover: f32, wide: f32, reach: f32, shake: f32, rush: f32, veil: f32, tint: vec3f, show: f32, haze: f32, focus: f32, close: f32, size: f32, tight: f32, balls: f32, alone: f32, live: f32, many: f32, middle: f32, mates: f32, spare: f32 }
struct Site { pos: vec3f, what: f32, vel: vec3f, luck: f32 }
@group(0) @binding(0) var<uniform> d: Deep;
@group(0) @binding(1) var<storage, read> sites: array<Site>;
@group(0) @binding(2) var<storage, read> clouds: array<vec4f>;
@group(0) @binding(3) var<storage, read> now: array<vec4f>;
${v}${y}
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
  if (d.live > 0.) { return now[n]; } let s = sites[n + 60u]; let t = d.time; let a = s.luck * 40.; return vec4f(s.pos + d.shake * vec3f(sin(t * (3.1 + s.luck) + a), sin(t * (2.7 + s.luck) + a * 1.7), sin(t * (3.7 - s.luck) + a * 2.3)), 0.);
}
/** A row of eight numbers, see cloudOf: between two points of the cloud. */
struct Row { color: vec3f, sum: f32, wide: f32, along: f32, ball: f32 }
fn row(kind: i32, far: f32) -> Row {
  let x = clamp(sqrt(far / ${rr}), 0., 1.) * 255.; let i = min(i32(x), 254); let f = x - f32(i); let c = (kind * 256 + i) * 2;
  let a = mix(clouds[c], clouds[c + 2], f); let b = mix(clouds[c + 1], clouds[c + 3], f); return Row(a.rgb, a.w, b.x, b.y, b.z);
}
fn corner(v: u32) -> vec2f { return vec2f(vec2u(v & 1u, v >> 1u)) * 2. - 1.; }
struct Seen { @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) @interpolate(flat) light: vec4f, @location(2) @interpolate(flat) lobe: vec4f, @location(3) @interpolate(flat) what: i32, @location(4) @interpolate(flat) point: f32, @location(5) @interpolate(flat) mate: f32 }
const NOWHERE = Seen(vec4f(0., 0., -1., 1.), vec2f(0.), vec4f(0.), vec4f(0.), 0, 0., 0.);
/** Clouds add light. One copy for every atom, then one for the bond of every hydrogen. */
@vertex fn cloud_vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) n: u32) -> Seen {
  let many = u32(d.many); let bond = n >= many; let s = sites[select(n, n - many, bond) + 60u]; let what = select(i32(s.what), 9, bond); let here = place(n); if (bond && here.w <= 0.) { return NOWHERE; }
  let p = here.xyz; let mate = select(0., here.w, d.mates > 0. && what == 0); let o = turn(d.cam, p) + vec3f(0., 0., d.dist); if (o.z < d.dist * .06) { return NOWHERE; } var cut = 1.;
  if (d.tight > 0.) { cut = smoothstep(-2.6, -1.2, o.z - d.dist) * (1. - smoothstep(3.2, 4.4, length(p))) * (1. - d.balls); if (cut <= 0.) { return NOWHERE; } }   // only the neighbours, and not those between it and us
  let px = ${_} * .5 * d.cam.size.y; let ball = select(select(${rr}, 2.6, d.tight > 0.), 0., what == 11) * px / o.z; let least = select(select(1.9, 2.2, what == 11), 1.3, what == 10); let size = max(ball, least * 1.6);
  let w = cut * d.show * select(1., here.w, bond) * (1. - smoothstep(.75, 1., length(p) / d.reach)) * smoothstep(.06, .5, o.z / d.dist) * select(exp(-max(o.z / d.dist - 1., 0.) * 1.6), min(1., d.dist / o.z * 1.2), d.tight == 0. && d.wide > 0.); if (w < .003) { return NOWHERE; }
  let bright = row(i32(min(d.focus, 9.)), d.dist * ${.3/_}).sum + .02;   // the eye gets used to how dense it is where one looks: otherwise the outside would be black or the inside white
  let uv = corner(v); let axis = turn(d.cam, normalize(vec3f(sin(s.luck * 40.), .6, cos(s.luck * 40.))));
  var odd = 0.; if (d.alone > 0.) { if (what == 2 || what == 6) { odd = -1.; } else if (what == 3) { odd = 1.; } }   // alone, carbon and silicon miss an electron along one axis and oxygen has one more there (Hund)
  return Seen(vec4f((o.xy / o.z * px + uv * size) * 2. / d.cam.size, .5, 1.), uv, vec4f(w, bright, size / max(ball, 1e-6), select(1., .25, what == 10)), vec4f(axis, odd), what, 1. - smoothstep(2., 9., ball), mate);
}
@fragment fn cloud(f: Seen) -> @location(0) vec4f {
  let r = length(f.uv); if (r > 1.) { discard; } let kind = min(f.what, 10); let l = f.light; let spot = (1. - r * r) * (1. - r * r); if (f.what == 11) { return vec4f(vec3f(1., .62, .42) * spot * l.x * 1.4, 0.); }
  let c = row(kind, r * l.z * select(${rr}, 2.6, d.tight > 0.)); var sum = c.sum; if (f.mate > 0.) { sum = mix(sum, row(8, r * l.z * ${rr}).sum, f.mate); }
  if (f.lobe.w != 0.) { let along = dot(f.lobe.xy, f.uv / max(r, 1e-4)); sum = max(sum + f.lobe.w * (along * along * c.wide + f.lobe.z * f.lobe.z * c.along - (c.wide + c.along) / 3.), 0.); }
  let edge = 1. - smoothstep(.4, 1., r * l.z); let light = min(pow(sum / l.y, .8), 5.) * edge * select(.34, .2, d.tight > 0.); let far = row(kind, .4).color * spot * .9;
  return vec4f(mix(c.color * light * mix(1., .015, d.close), far, f.point) * l.x * l.w, 0.);
}
/** Atoms that touch, and the nucleus: from far a dot, then its protons (warm) and neutrons (cool). None of these are solid balls either, but they have about this size. */
struct Grain { @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) @interpolate(flat) color: vec3f, @location(2) @interpolate(flat) light: f32 }
@vertex fn grain_vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) n: u32) -> Grain {
  let s = sites[n]; let what = i32(s.what); let none = Grain(vec4f(0., 0., -1., 1.), vec2f(0.), vec3f(0.), 0.); let px = ${_} * .5 * d.cam.size.y; let uv = corner(v);
  if (what < 12) {
    if (d.tight == 0. || d.balls <= 0. || n < 60u) { return none; } let p = place(n - 60u).xyz; let o = turn(d.cam, p) + vec3f(0., 0., d.dist); let c = row(what, 1.2);
    let big = c.ball * smoothstep(.15, 1., d.balls) * smoothstep(-2.6, -1.2, o.z - d.dist) * (1. - smoothstep(.85, 1., length(p) / d.reach)); if (big <= .12 * c.ball || o.z < d.dist * .1) { return none; }
    return Grain(vec4f((o.xy / o.z * px + uv * big * px / o.z) * 2. / d.cam.size, clamp(.5 * d.dist / o.z, 0., 1.), 1.), uv, c.color, exp(-max(o.z / d.dist - 1., 0.) * 1.9));
  }
  let a = s.luck * 40.; var p = s.pos + d.size * .22 * vec3f(sin(d.time * 5.1 + a), sin(d.time * 4.3 + a * 1.7), sin(d.time * 4.7 + a * 2.3)); if (d.live > 0.) { p += now[u32(d.middle)].xyz; }
  let o = turn(d.cam, p) + vec3f(0., 0., d.dist); let size = max(d.size * px / o.z, 2.5);
  return Grain(vec4f((o.xy / o.z * px + uv * size) * 2. / d.cam.size, clamp(.5 * d.dist / o.z, 0., 1.), 1.), uv, select(vec3f(.36, .52, .80), vec3f(1., .34, .16), what == 12), select(3., 1., size > 2.5));
}
@fragment fn grain(f: Grain) -> @location(0) vec4f {
  let r2 = dot(f.uv, f.uv); if (r2 > 1.) { discard; } let up = sqrt(1. - r2); let lit = .18 + .9 * max(dot(vec3f(f.uv, up), normalize(vec3f(-.5, .7, .6))), 0.); return vec4f(f.color * f.light * lit * (.55 + .45 * up), 1.);
}`,co=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},lo=(e,t)=>uo(e,t).catch(e=>{console.error(e)});async function uo(e,t){let r=ao(e),i=n(e,`deep`,so),a=t=>e.createBuffer({size:t*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),o=e.createBuffer({size:112,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),s=a(ln*8),c=a(22528),l=GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,u=e.createBindGroupLayout({entries:[0,1,2,3].map(e=>({binding:e,visibility:e%2?GPUShaderStage.VERTEX:l,buffer:{type:e?`read-only-storage`:`uniform`}}))}),d=e.createPipelineLayout({bindGroupLayouts:[u]}),f=(n,r,a=!1)=>e.createRenderPipelineAsync({layout:d,vertex:{module:i,entryPoint:n+`_vertex`},fragment:{module:i,entryPoint:n,targets:[{format:t,blend:{color:{srcFactor:`one`,dstFactor:r},alpha:{srcFactor:`one`,dstFactor:r}}}]},primitive:{topology:n===`veil`?`triangle-list`:`triangle-strip`},depthStencil:{format:`depth32float`,depthCompare:a?`greater`:`always`,depthWriteEnabled:a}}),[p,m,h]=await Promise.all([f(`veil`,`one-minus-src-alpha`),f(`grain`,`zero`,!0),f(`cloud`,`one`)]),g=await r;return{atoms:g,look:o,sites:s,clouds:c,veil:p,grain:m,cloud:h,group:e.createBindGroup({layout:u,entries:[o,s,c,g.shown].map((e,t)=>({binding:t,resource:{buffer:e}}))})}}var es=.674,ts=.315,ns=.811,rs=2.7255,is=9209e-8,as=.6849079100000001,os=31557600,ss=30857e18,cs=es*1e5/ss*os,ls=2.081,us=1.2,ds=1/3,ec=1.686,tc=[[1e-6,63e11],[12e-7,58e11],[194e-7,18e11],[58e-6,116e10],[.001,31e10],[.01,998e8],[.1,315e8],[1,1003e7],[10,3335e6],[30,2061e6],[100,1249e6],[180,969e6],[300,766e6],[1e3,422e6]],nc=1400,rc=-20,ic=e=>Math.sqrt(is/e**4+ts/e**3+as),ac=(e,t,n)=>{let r=Math.exp(e),i=ic(r)**2;return 1.5*ts/r**3/i*t-(2-(4*is/r**4+3*ts/r**3)/(2*i))*n},oc=(e,t,n)=>({a:e.a*(t.a/e.a)**n,time:e.time+(t.time-e.time)*n,tau:e.tau+(t.tau-e.tau)*n,grown:e.grown+(t.grown-e.grown)*n,ball:e.ball+(t.ball-e.ball)*n});function sc({rows:e},t){let n=Math.log(t),r=0,i=1399;if(n<=e[0].time)return{...e[0],a:e[0].a*Math.exp((n-e[0].time)/2),time:n};for(;i-r>1;){let t=r+i>>1;e[t].time<=n?r=t:i=t}return oc(e[r],e[i],Math.min((n-e[r].time)/(e[i].time-e[r].time),1))}function cc(e,t){let n=t*os;if(n>=1e3)return rs/sc(e,t).a;let r=0;for(;r+2<tc.length&&n>tc[r+1][0];)r++;let[i,a]=[tc[r],tc[r+1]];return i[1]*(a[1]/i[1])**(Math.log(n/i[0])/Math.log(a[0]/i[0]))}function lc(e){let t=e/(ts*es*Math.exp(-.0493*(1+Math.sqrt(2*es)/ts)));return Math.log(1+2.34*t)/(2.34*t)*(1+3.89*t+(16.1*t)**2+(5.46*t)**3+(6.71*t)**4)**-.25}var uc=e=>e**3.965*lc(e)**2;function dc(e){let t=1200,n=0;for(let r=0;r<t;r++){let i=10**(-4+7*(r+.5)/t),a=i*e,o=a<.01?1:3*(Math.sin(a)-a*Math.cos(a))/a**3;n+=uc(i)*o*o*7*Math.LN10/t}return Math.sqrt(n)}var el=()=>ns/dc(8);function tl(e){let t=Math.PI/us,n=Math.PI/Math.cbrt(4.18879*us**3/l),r=Math.log(n/t)/e,i=el();return Array.from({length:e},(e,n)=>{let a=t*Math.exp((n+Math.random())*r);return{k:a,push:i*Math.sqrt(2*uc(a*us/ls/es)*r)/a,at:Math.random()*2*Math.PI}})}var nl=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],rl=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]},F=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2832*Math.random()),il=.97,al=1.4,ol=.6,sl=.15,cl=.05,I={main:.14,minor:0,barPull:.3,bar:.25,pitch:13*Math.PI/180,turn:.7},ll=.1,ul=rl([.25,1,.35]),dl=rl(nl(ul,[0,0,1])),L={axis:ul,e1:dl,e2:nl(ul,dl)};function eu(e,t,n){let r=e.length/12,i=new Float32Array(r*12),a=tl(220).map(e=>({...e,way:rl([F(),F(),F()])})),o=Math.cbrt(4.18879*us**3/r*2),s=Math.ceil(us/o)+1,c=rl([.62,.35,.7]),l=rl(nl(c,[.2,.9,-.4])),u=nl(c,l),d=()=>(Math.random()-.5)*.8,f=[];for(let e=-s;e<=s;e++)for(let t=-s;t<=s;t++)for(let n=-s;n<=s;n++)for(let r of[0,.5]){let i=(e+r+d())*o,a=(t+r+d())*o,s=(n+r+d())*o,p=[0,1,2].map(e=>i*c[e]+a*l[e]+s*u[e]),m=Math.hypot(...p);m<1.272&&f.push({q:p,far:m})}f.sort((e,t)=>e.far-t.far);let p=0;for(let t=0;t<r;t++)e[t*12+11]||p++;let m=f.slice(0,p).values(),h=f.slice(p,r).map(({q:e})=>({q:e,far:Math.hypot(...nl(e,L.axis))})).sort((e,t)=>e.far-t.far).values();for(let o=0;o<r;o++){let r=e[o*12+11],{q:s}=(r?h:m).next().value,c=[0,0,0];for(let{way:e,k:t,push:n,at:r}of a){let i=n*Math.sin(t*(s[0]*e[0]+s[1]*e[1]+s[2]*e[2])+r);c[0]+=e[0]*i,c[1]+=e[1]*i,c[2]+=e[2]*i}i.set([s[0]*n.ball+c[0]*n.grown,s[1]*n.ball+c[1]*n.grown,s[2]*n.ball+c[2]*n.grown,-t,...c,-1,0,0,0,r],o*12)}return i}var R={first:1e-4,stars:1.4,disc:4,today:17},tu=1/os,nu=[[0,1e-6*tu,`Quarks and light`],[.1,2e-5*tu,`Protons and neutrons form`],[.25,tu,`Neutrinos break free`],[.35,180*tu,`Helium forms`],[.5,1200*tu,`Hot fog`],[.9,37e4,`Light breaks free`],[1.15,3e6,`Dark ages`],[R.stars,1e8,`First stars`],[2.6,8e8,`Matter falls together`],[R.disc,327e7,`A disc forms`],[9,7e9,`Spiral arms`],[R.today,1379e7,`Today`]],ru=2,iu=3.4,au=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function ou(e){let t=nu.filter(t=>e>=t[0]).length-1,[n,r,i]=nu[t],a=nu[t+1];return[a?r*(a[1]/r)**((e-n)/(a[0]-n)):r,i]}var su=e=>sc(cu,ou(e)[0]),cu=function(e){let t=20/1399,n=t/8,r=e/ds**2,i=.5*ts*(cs*r)**2*us**3,a=[],o=.5/(cs*Math.sqrt(is))*Math.exp(rc)**2,s=0,c=1,l=0;for(let e=0;e<nc;e++){let i=rc+e*t;a.push({a:Math.exp(i),time:Math.log(o),tau:s,grown:c,ball:1});for(let e=0;e<8;e++){let t=i+e*n,a=Math.exp(t+n/2),u=1/(cs*ic(a));o+=u*n,s+=u/a**2*n/r;let d=ac(t,c,l),f=l+n/2*d,p=ac(t+n/2,c+n/2*l,f);c+=n*f,l+=n*p}}let u=a[1399].grown;for(let e of a)e.grown/=u;let d=ec/function(e,t){let n=Math.min(Math.max((Math.log(t)-rc)/20*1399,0),1399-1e-6),r=Math.floor(n);return oc(e[r],e[r+1],n-r)}(a,ds).grown,f=a.findIndex(e=>e.a>=.001);for(let e=0;e<=f;e++)a[e].ball=1-d*a[e].grown/3;let p=a[f].ball,m=(p-a[f-1].ball)/(a[f].tau-a[f-1].tau);for(let e=f;e<1399;e++){let t=a[e],n=a[e+1],r=(n.tau-t.tau)/40;for(let e=0;e<40;e++){if(p<=.1){p=.1,m=0;break}let a=p+m*r/2;m+=i/us**3*(t.a+(n.a-t.a)*(e+.5)/40)*(a-1/a**2)*r,p=a+m*r/2}n.ball=p}return{rows:a,pull:i}}(Math.log(4.0875)/(R.disc-2.6)*327e7),lu=()=>su(R.first),uu=()=>su(R.disc-1e-9).tau-su(ru).tau+.5,du=[0,0,0,0,1,1,0,0,0,0,0,0];function ed(e,t,n,r,i){let[a,o]=ou(e);if(e>=R.today)return{age:0,text:`${o} · ${ad(a)}`,space:du,sky:[0,0,0]};let s=e+.004*Math.min(1,1.3*Math.sqrt(n))*(1+.5*au(5,7,e)),c=cc(cu,a),l=sc(cu,a),u=su(s),d=e<R.disc?u.tau-l.tau:s-e,f=Math.max(d,1e-12),m=au(iu,4.8,e),h=cu.pull*Math.min((l.a+u.a)/2,ds);t[0]=d,t[1]=h+(r-h)*m,e<R.disc+.8&&(t[2]=i,t[3]=t[4]=0);let g=td(c),_=1-.5*au(2.2,3.6,e)*(1-au(4.1,6,e));return{age:s,text:`${o} · ${ad(a)} · ${od(c)}`+(e<2.6?` · ${sd(2*ls*ss*l.a*l.ball)} across`:``),space:[g,1-m,h/us**3*(1-au(iu,R.disc,e)),e>=ru?0:s>=ru?2:1,l.ball,u.ball,(u.ball-l.ball)/f,0,l.grown,u.grown,(u.grown-l.grown)/f,0],sky:nd(c).map(e=>e*g),dist:e<6?p*(1+9*(1-au(0,1.6,e))**2)*_:void 0}}var td=e=>e>=3e3?1:Math.exp(-25690*(1/e-1/3e3)*.35);function nd(e){let t=[610,550,465].map(t=>(Math.exp(14388e3/t/5772)-1)/(Math.exp(14388e3/t/Math.max(e,700))-1)),n=Math.max(...t);return t.map(e=>e/n)}var rd=e=>Number(e.toPrecision(2)).toLocaleString(`en`),id=e=>e>=1e9?`${(e/1e9).toFixed(1)} billion years`:e>=1e6?`${rd(e/1e6)} million years`:rd(e)===`1`?`1 year`:`${rd(e)} years`;function ad(e){let t=e/tu;if(t>=30295296)return id(Math.max(e,1));let[n,r]=[[86400,`day`],[3600,`hour`],[60,`minute`],[1,`second`],[.001,`millisecond`],[1e-6,`microsecond`]].find(([e])=>t>=.96*e)??[1e-6,`microsecond`],i=rd(Math.max(t/n,1));return`${i} ${r}${i===`1`?``:`s`}`}function od(e){for(let[t,n]of[[1e12,`trillion`],[1e9,`billion`],[1e6,`million`]])if(e>=.96*t)return`${rd(Math.max(e/t,1))} ${n} K`;return`${rd(e)} K`}function sd(e){let[t,n]=e>=8987665e9?[94607e11,`light years`]:[1e3,`km`],r=Number((e/t).toPrecision(1)),[i,a]=r>=1e9?[1e9,` billion`]:r>=1e6?[1e6,` million`]:[1,``];return r===1?`1 ${n.replace(`years`,`year`)}`:`${(r/i).toLocaleString(`en`)}${a} ${n}`}Object.assign(window,{arrived:!0});var z=location.hash!==`#liquid`,B=z?l:1e4,cd=z?1:20,ld=1,ud=.03,dd=Math.ceil(B/2),ef=Math.cbrt(4096/B),tf=z?1:5,nf=Math.min(260,Math.floor(2**25/B)),rf=z?Math.ceil(320*Math.min(1,45e3/B)**.65):B,af=z?Math.ceil(2400*Math.min(1,45e3/B)):27*B,of=2**Math.ceil(Math.log2(B*2)),sf=.15,cf=z?{gravity:[0,5,Math.cbrt(.01),3],density:[3,160,1,2],thickness:[0,40,0,2],stickiness:[0,1,0,2],mouse:[0,1,.5,1]}:{gravity:[0,2,.4,1],density:[.8,3,.5,1],thickness:[.015,.25,.25,2],stickiness:[0,40,.6,2],mouse:[0,1,.5,1]},V=32,lf=1.28,uf=4096,df=of,ep=df+V**3*4,tp=ep+1,np=tp+1,rp=np+uf,ip=Math.ceil(100*Math.max(1,B/45e3)),ap=4096,op=B+ap,sp=[32,16,8,4],cp=sp.map((e,t)=>op+sp.slice(0,t).reduce((e,t)=>e+t**3,0)),lp=cp[3]+64,up=.25,dp=2.44*g(B),em=.006,H={pull:.75,collapse:1.1,wide:1.05,sink:60,rub:1.5,thick:.018},tm={share:.025,turns:16,wide:.05,pull:8e-4,every:10},nm=.002,rm=`
struct P { pos: vec3f, rho: f32, vel: vec3f, heat: f32, acc: vec3f, du: f32 }
@group(0) @binding(0) var<storage, read_write> p: array<P>;
@group(0) @binding(1) var<storage, read_write> head: array<atomic<i32>>; // neighbour grid: first particle in each bucket, -1 = empty
@group(0) @binding(2) var<storage, read_write> next: array<i32>;         // the one after it in the same bucket
@group(0) @binding(3) var<storage, read_write> spot: array<vec4f>;       // positions alone, quicker to read
@group(0) @binding(4) var<storage, read_write> near: array<u32>;         // who touches whom: MOST places per particle
@group(0) @binding(5) var<storage, read_write> count: array<u32>;        // how many of them are filled
const M = 1. / ${B}; const SUN = ${1/f}; const H = ${z?.03*Math.cbrt(45e3/B):.12*ef}; const PI = 3.14159; // particle mass, fluid radius
struct Dials { dt: f32, gravity: f32, rest: f32, visc: f32, stick: f32, hand: f32, wet: f32, age: f32, hot: f32, gone: f32, thin: f32, swell: f32, ball: vec3f, grown: vec3f, pit: vec4f, prey: vec4f, chase: vec4f }
@group(0) @binding(6) var<uniform> dials: Dials; // timestep, set by the speed slider, and the other sliders (hand: mouse force). wet: 1 while the stars act like water. age: time since the big bang while that plays, otherwise 0
// The rest is only for the big bang. hot: how bright the fog glows; gone: share of the galaxy's halo that is not there yet; thin: pull of evenly spread matter, which the growth of space makes up for;
// swell: 1 = ripples still grow by themselves, 2 = for the last time; ball: its size before and after this step, and its speed; grown: the same for the ripples
// pit: the black hole scene: time since it began (0 = off), 1 = a star sets out now, which one, its own pull; prey, chase: where that star is and how fast
@group(0) @binding(8) var<storage, read_write> flow: array<vec4f>;       // what the water does to a star. w: the radius it is drawn with
@group(0) @binding(9) var<storage, read_write> body: array<Body>;
${y}/** old, at: where the mouse was one picture ago and is now, 0 = middle of the window, 1 = top edge. The rest: where the camera is, as in render.ts. */
struct Mouse { cam: Cam, old: vec2f, at: vec2f, dist: f32, start: f32, goal: f32, part: f32, pull: f32, dt: f32, pan: vec3f }
@group(0) @binding(7) var<uniform> mouse: Mouse;
${v}
const STIFF = ${z?`1.5`:`8.`}; const SOFT = ${nm}; // pressure, softening
const GLOW = 3.; const COOL = .8; // how bright friction makes the fluid, how fast it cools
/** Pulls neighbours together, hardest at half the fluid radius, and keeps them apart when they get very close (Akinci 2013). It is what rounds off drops. */
fn cohesion(r: f32) -> f32 { let k = (H - r) * r; let c = k * k * k; return 32. / (PI * pow(H, 9.)) * select(c, 2. * c - pow(H, 6.) / 64., 2. * r < H); }
fn pressure(rho: f32) -> f32 { return STIFF * max(rho - dials.rest, 0.); }

// Space is cut into cells as wide as the fluid radius, so everything a particle touches lies in the 27 cells around it.
fn cellOf(x: vec3f) -> vec3i { return vec3i(floor(x / H)); }
fn bucketOf(c: vec3i) -> u32 { let u = vec3u(c); return ((u.x * 73856093u) ^ (u.y * 19349663u) ^ (u.z * 83492791u)) & ${of-1}u; }
@compute @workgroup_size(64) fn clear(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${of}) { atomicStore(&head[id.x], -1); } }
@compute @workgroup_size(64) fn insert(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${B}) { return; } let x = p[id.x].pos; spot[id.x] = vec4f(x, 0); ${z?`if (body[id.x].mass == 0.) { return; }`:``} next[id.x] = atomicExchange(&head[bucketOf(cellOf(x))], i32(id.x));
}
@compute @workgroup_size(64) fn density(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${B}) { return; } let x = spot[id.x].xyz; let home = cellOf(x); var rho = 0.; var n = 0u; var seen = 0;
  let way = 1 + 3 * i32(id.x % 9u); let side = select(way, 27 - way, id.x % 2u == 0u);   // its own cell first, then the others, each star in another order: where there are more than fit, the same side would always win and the crowd would push itself away
  for (var at = 0; at < 27; at++) {
    let k = (13 + at * side) % 27; let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1;
    var left = min(${rf}, ${af} - seen); for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0 && left > 0; j = next[j]) {
      left--; seen++; let y = spot[j].xyz; let d = y - x; let h = H*H - dot(d, d); if (h <= 0. || any(cellOf(y) != c)) { continue; } // too far, or another cell that shares the bucket
      rho += h * h * h; if (n < ${nf} && j != i32(id.x)) { near[id.x * ${nf} + n] = u32(j); n++; }
    }
  }
  let one = H*H; rho = max(rho, one * one * one); // at least itself
  count[id.x] = n; ${z?`spot[id.x].w`:`p[id.x].rho`} = rho * M * 315. / (64. * PI * pow(H, 9.));
}
@compute @workgroup_size(64) fn force(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${B}) { return; } let a = p[id.x]; let pa = pressure(a.rho) / (a.rho*a.rho); var acc = vec3f(0); var du = 0.;
  for (var k = 0u; k < count[id.x]; k++) {
    let b = p[near[id.x * ${nf} + k]]; let d = b.pos - a.pos; let r = length(d) + 1e-6; let dv = b.vel - a.vel;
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
  if (id.x >= ${B}) { return; } if (body[id.x].mass == 0.) { flow[id.x] = vec4f(vec3f(0.), flow[id.x].w); return; }
  let x = spot[id.x]; let v = p[id.x].vel; let pa = pressure(x.w) / (x.w * x.w); var acc = vec3f(0.); var drag = vec3f(0.); var sum = 1.;
  for (var k = 0u; k < count[id.x]; k++) {
    let j = near[id.x * ${nf} + k]; let y = spot[j]; let d = y.xyz - x.xyz; let r = length(d) + 1e-6; let s = max(H - r, 0.); let c = s / H; drag += c * (p[j].vel - v); sum += c;
    acc -= d / r * M * s * s * 45. / (PI * pow(H, 6.)) * (pa + pressure(y.w) / (y.w * y.w));
  }
  acc *= min(1., 15. / (length(acc) + 1e-6)); flow[id.x] = vec4f(acc + drag / sum * dials.visc, flow[id.x].w);
}
/** Pull of bar and arms on a dot at x, t = time since the start (they fade in, so that the disc is not shaken). w = how much it is inside an arm right now. */
fn arms(x: vec3f, t: f32) -> vec4f {
  const BAR = ${I.bar}; const TAN = ${Math.tan(I.pitch)}; const INNER = ${I.barPull*ol*I.bar**2/(I.bar**2+sl**2)/2}; const MAIN = ${I.main*ol*Math.tan(I.pitch)/2}; const MINOR = ${I.minor*ol*Math.tan(I.pitch)/4};
  let a = dot(x, vec3f(${L.e1})); let b = dot(x, vec3f(${L.e2})); let h = dot(x, vec3f(${L.axis})); let r = length(vec2f(a, b)) + 1e-4;
  let phase = atan2(b, a) - ${I.turn} * t + log(max(r, BAR) / BAR) / TAN; let s = sin(2. * phase); let c = cos(2. * phase); var outward = 0.; var along = 0.; var inside = 0.;
  if (r < BAR) { let k = 2. * INNER * r / (BAR * BAR); outward = k * c; along = -k * s; inside = .6 * max(c, 0.) * max(c, 0.) * smoothstep(.05, .2, r); }
  else {
    let main = (MAIN + (INNER - MAIN) * exp((BAR - r) / .05)) * 2. / r * s; let minor = MINOR * 4. / r * sin(4. * phase) * smoothstep(BAR, BAR * 1.6, r); let edge = 1. - smoothstep(.85, 1.02, r);
    along = -(main + minor) * edge; outward = along / TAN; inside = max(exp(3. * (c - 1.)), ${I.minor?.7:0} * exp(-4. * (1. + c)) * smoothstep(.3, .45, r)) * edge;
  }
  let out = (a * vec3f(${L.e1}) + b * vec3f(${L.e2})) / r; let flat = clamp(t / select(8., 3., dials.age > 0.), 0., 1.) / (1. + h * h * 100.);
  return vec4f((out * outward + cross(vec3f(${L.axis}), out) * along) * flat, inside / (1. + h * h * 900.));
}
/** Eases a disc dot back to a round orbit with the spin it started with. Dots of the round cloud (spin 0) are left alone. */
fn calm(x: vec3f, v: vec3f, spin: f32) -> vec3f {
  if (spin == 0.) { return vec3f(0); } let n = vec3f(${L.axis}); let flat = x - n * dot(x, n); let r2 = dot(flat, flat);
  // young galaxy: gas falls together, cools, and keeps only its turning. That is what makes a round cloud flat. It begins as the halo does (gone)
  let cooling = select(1., 1. + 17. * (1. - smoothstep(${R.disc+3.5}, ${R.disc+7}, dials.age)), dials.age > 0.);
  return (cross(n, flat) * spin / (r2 + 1e-4) - v) * 0.1 * cooling * select(1., .25, r2 < ${(I.bar*1.2)**2});   // gently in the bar, its orbits are long and thin
}
/** Everything but the pull of the other dots. Also lights a dot up while it is in an arm: that is where new stars shine. */
fn galaxy(i: u32, x: vec3f, dt: f32) -> vec3f {
  let wave = arms(x, p[i].rho); p[i].heat += (wave.w - p[i].heat) * min(3. * dt, 1.);
  return wave.xyz + calm(x, p[i].vel, p[i].du) * (1. - dials.gone) + x * dials.thin - x * ${ol} * (1. - dials.gone) / (dot(x, x) + ${sl**2});
}
/** Lets bar and arms form before the first picture, in bigger steps and without the weak pull between the dots. */
@compute @workgroup_size(64) fn settle(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${B}) { return; } for (var k = 0; k < 25; k++) { p[id.x].vel += galaxy(id.x, p[id.x].pos, .02) * .02; p[id.x].pos += p[id.x].vel * .02; p[id.x].rho += .02; }
}
/** The big bang, as long as ripples are small: each dot moves along its own line (Zeldovich 1970), the ball as a whole as an even ball does. Until the last time vel holds how far the ripples move it by today. */
@compute @workgroup_size(64) fn swell(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${B}) { return; } let way = p[id.x].vel; let even = (p[id.x].pos - way * dials.grown.x) / dials.ball.x; spot[id.x].w = 1.;
  p[id.x].pos = even * dials.ball.y + way * dials.grown.y; if (dials.swell == 2.) { p[id.x].vel = even * dials.ball.z + way * dials.grown.z; }
}
/** How the latest move of the mouse went past a place. xy: away from the line it drew, z: how close, 0 = out of reach, 1 = right on it, w: distance from the camera. */
fn passing(x: vec3f) -> vec4f {
  let look = mix(p[u32(mouse.start)].pos, p[u32(mouse.goal)].pos, mouse.part) * mouse.pull + mouse.pan; let o = turn(mouse.cam, x - look) + vec3f(0., 0., mouse.dist);
  let way = mouse.at - mouse.old; let far2 = dot(way, way); if (far2 == 0. || o.z < .002) { return vec4f(0.); }
  let here = o.xy / o.z * ${_}; let d = here - mouse.old - way * clamp(dot(here - mouse.old, way) / far2, 0., 1.); let r = length(d) + 1e-5;
  return vec4f(d / r, max(1. - r / ${sf}, 0.), o.z);
}
/** Radius of the edge of a black hole, from where not even light gets out: 2GM / c^2. */
fn edge(suns: f32) -> f32 { return 2. * dials.gravity * SUN * suns / 25.; }
/** The mouse stirs the stars: it shoves them aside and along with it, then they drift back. Only shifts where a star is drawn (acc, otherwise unused by loose dots). Its orbit goes on undisturbed, so it always finds its way back. */
@compute @workgroup_size(64) fn stir(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${B}) { return; } let b = body[id.x]; let soon = 1. - exp(-7. * mouse.dt); flow[id.x].w += (select(select(0., radius(id.x, b), b.mass > 0.), -2.598 * edge(b.suns), b.mass > 0. && b.host == -1.) - flow[id.x].w) * soon;
  if (dials.pit.x > 0. && id.x == 0u) { p[id.x].acc = vec3f(0.); return; }
  if (b.mass == 0.) { let host = u32(b.host); p[id.x].acc += (p[host].pos + p[host].acc - p[id.x].pos - p[id.x].acc) * soon; return; }   // sinks into the star that swallowed it
  var shift = p[id.x].acc * exp(-1.3 * mouse.dt); let it = passing(p[id.x].pos + shift); let way = mouse.at - mouse.old;
  if (it.z > 0.) {
    let shove = (it.xy * length(way) + way) * dials.hand * it.z * (2. - it.z);
    shift += turnBack(mouse.cam, vec3f(shove * it.w / ${_}, 0.)); shift *= min(1., ${sf*1.3/_} * it.w / (length(shift) + 1e-9));                 // never too far away
  }
  p[id.x].acc = shift;
}
${z?`/** How the worlds that do not shine are lit: by the star that is brightest there, and in whose shadow they are. Four places per star in flow, after the first N: where the light is seen from here and how big it is; its colour, how bright; where the thing is that casts a shadow and how big; the way most of the other light comes, how warm it gets here in kelvin. */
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
  if (id.x >= ${B}) { return; } let i = id.x; if (body[i].mass == 0. || body[i].temp > 0. || body[i].host == -1.) { return; } let x = spot[i].xyz;
  let look = mix(p[u32(mouse.start)].pos, p[u32(mouse.goal)].pos, mouse.part) * mouse.pull + mouse.pan; let o = turn(mouse.cam, x - look) + vec3f(0., 0., mouse.dist); if (o.z < .002 || flow[i].w / o.z < .0012) { return; }   // too small to see
  let home = cellOf(x); let bigs = min(atomicLoad(&head[${tp}]), ${uf}); best = 0.; lamp = i; others = vec3f(0.); dark = 0.; between = vec4f(0.);
  for (var k = 0; k < bigs; k++) { shines(i, u32(atomicLoad(&head[${np} + k]))); }
  for (var k = 0; k < 27; k++) { let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1; var left = ${rf}; for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0 && left > 0; j = next[j]) { left--; if (body[j].mass < 10. && all(cellOf(spot[j].xyz) == c)) { shines(i, u32(j)); } } }
  let at = ${B}u + i * 4u; if (lamp == i) { flow[at + 1u] = vec4f(0.); flow[at + 3u] = vec4f(0., 0., 0., 30.); return; }
  let d = spot[lamp].xyz - x; let far = length(d); let way = d / far;
  for (var k = 0; k < bigs; k++) { covers(i, u32(atomicLoad(&head[${np} + k])), way, far); }
  for (var k = 0; k < 27; k++) { let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1; var left = ${rf}; for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0 && left > 0; j = next[j]) { left--; if (body[j].mass < 10. && all(cellOf(spot[j].xyz) == c)) { covers(i, u32(j), way, far); } } }
  let sun = best * ${em**2}; let rest = others - way * best;   // 1 = as much light as the earth gets
  flow[at] = vec4f(d, abs(flow[lamp].w)); flow[at + 1u] = vec4f(glowing(body[lamp].temp), clamp(1. + .22 * log2(sun + .001) / 2., .35, 1.8)); flow[at + 2u] = between;   // the eye gets used to dim light
  flow[at + 3u] = vec4f(rest / best, 278. * pow(sun + length(rest) * ${em**2}, .25));
}`:``}
/** The mouse in the liquid: a real push. What it touches takes over its speed, so a quick swipe throws liquid off. */
@compute @workgroup_size(64) fn push(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${B}) { return; } let it = passing(p[id.x].pos); if (it.z <= 0.) { return; } let way = mouse.at - mouse.old;
  var goal = (way + it.xy * length(way) * .4) * it.w / ${_} * ${2.4/(cd*.004)} * dials.hand; goal *= min(1., 4. / (length(goal) + 1e-6));
  p[id.x].vel += turnBack(mouse.cam, vec3f(goal - turn(mouse.cam, p[id.x].vel).xy, 0.)) * .7 * min(1.5 * it.z, 1.) * min(2. * dials.hand, 1.);
}
${z?`@compute @workgroup_size(64) fn wipe(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${V**3*4+2}) { atomicStore(&head[${df}u + id.x], 0); } }
/** Adds every star to its cell. Heavy ones pull on their own, a black hole with its mass below 0 to tell it apart, and its number instead of its place. */
@compute @workgroup_size(64) fn gather(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${B}) { return; } let mass = body[id.x].mass; if (mass == 0.) { return; } let x = spot[id.x].xyz; let suns = body[id.x].suns; let hole = body[id.x].host == -1.;
  if (mass >= 10. || hole) { let k = atomicAdd(&head[${tp}], 1); if (k < ${uf}) { atomicStore(&head[${np} + k], i32(id.x)); } }
  if (mass >= ${ip}. || hole) { let k = atomicAdd(&head[${ep}], 1); if (k < ${ap}) { spot[${B} + k] = select(vec4f(x, suns), vec4f(f32(id.x), 0., 0., -suns), hole); } return; }
  let c = vec3u(clamp((x / ${lf} * .5 + .5) * ${V}., vec3f(0.), vec3f(31.))); let at = ${df}u + 4u * (c.x + ${V}u * (c.y + ${V}u * c.z)); let m = vec3i(round(x * suns * 1000.));
  atomicAdd(&head[at], i32(round(suns * 1000.))); atomicAdd(&head[at + 1u], m.x); atomicAdd(&head[at + 2u], m.y); atomicAdd(&head[at + 3u], m.z);
}
/** Where the middle of mass of every cell is, and how heavy it is. */
@compute @workgroup_size(64) fn list(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${V**3}) { return; } let at = ${df}u + 4u * id.x; let mass = f32(atomicLoad(&head[at])) / 1000.;
  let m = vec3f(f32(atomicLoad(&head[at + 1u])), f32(atomicLoad(&head[at + 2u])), f32(atomicLoad(&head[at + 3u]))); spot[${op}u + id.x] = vec4f(m / max(mass * 1000., 1.), mass);
}
${[1,2,3].map(e=>`/** Eight cells make one of twice the width. */
@compute @workgroup_size(64) fn join${e}(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${sp[e]**3}) { return; } let c = vec3u(id.x, id.x / ${sp[e]}, id.x / ${sp[e]**2}) % ${sp[e]} * 2; var sum = vec4f(0.);
  for (var k = 0u; k < 8; k++) { let f = c + (vec3u(k, k >> 1, k >> 2) & vec3u(1)); let o = spot[${cp[e-1]} + f.x + ${sp[e-1]} * (f.y + ${sp[e-1]} * f.z)]; sum += vec4f(o.xyz * o.w, o.w); }
  spot[${cp[e]} + id.x] = vec4f(sum.xyz / max(sum.w, 1e-9), sum.w);
}`).join(`
`)}
fn pull(x: vec3f, o: vec4f) -> vec3f { let d = o.xyz - x; let f = inverseSqrt(dot(d, d) + SOFT); return d * (f * f * f * o.w); }
/** The pull at a corner: near cells one by one, the further away the wider the cells that are taken together (Barnes and Hut 1986). */
@compute @workgroup_size(64) fn field(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${33**3}) { return; } let n = vec3i(vec3u(id.x, id.x / 33, id.x / 1089) % 33); let x = (vec3f(n) / ${V/2}. - 1.) * ${lf}; var g = vec3f(0.);
${sp.map((e,t)=>`  { let c = min(n / ${V/e}, vec3i(${e-1})); let low = ${e>4?`max(c / 2 * 2 - 2, vec3i(0))`:`vec3i(0)`}; let high = ${e>4?`min(c / 2 * 2 + 3, vec3i(${e-1}))`:`vec3i(${e-1})`};
    for (var a = low.z; a <= high.z; a++) { for (var b = low.y; b <= high.y; b++) { for (var d = low.x; d <= high.x; d++) { ${t?`if (all(abs(vec3i(d, b, a) - c) <= vec3i(1))) { continue; } `:``}g += pull(x, spot[${cp[t]} + d + ${e} * (b + ${e} * a)]); } } } }`).join(`
`)}
  spot[${lp}u + id.x] = vec4f(g, 0.);
}
/** The pull of all cells on something at x, read off between the eight corners around it. Outside of the cells: of the wide ones, one by one. */
fn cells(x: vec3f) -> vec3f {
  var g = vec3f(0.); if (any(abs(x) >= vec3f(${lf}))) { for (var k = 0; k < ${sp[2]**3}; k++) { g += pull(x, spot[${cp[2]} + k]); } return g; }
  let q = (x / ${lf} + 1.) * ${V/2}.; let c = min(vec3u(q), vec3u(31)); let f = q - vec3f(c); let at = ${lp}u + c.x + 33u * (c.y + 33u * c.z);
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
  if (id.x >= ${B}) { return; } let i = id.x; let x = spot[i].xyz; me = body[i].mass; body[i].goal = 0.; var dt = dials.dt; spot[i].w = 1.;
  if (me == 0.) { p[i].du = body[i].orbit; p[i].vel += galaxy(i, x, dt) * dt; return; }   // a swallowed star secretly stays on its own orbit, so that it can come back
  black = body[i].host == -1.; var g = cells(x); var twist = vec3f(0.); let v = p[i].vel; var clock = 1.; torn = false; let sources = min(u32(atomicLoad(&head[${ep}])), ${ap}u);
  for (var k = 0u; k < sources; k++) {
    let o = spot[${B}u + k]; if (o.w > 0.) { g += pull(x, o); continue; }
    let h = u32(o.x); if (h == i) { continue; } let d = spot[h].xyz - x; let r = length(d) + 1e-6; let rs = brink(body[h]); let near = max(r - rs, .1 * rs); g += d / r * -o.w / (near * near);   // close to a hole gravity is stronger than Newton's (Paczynski-Wiita): inside 3 rs no orbit is stable
    let out = max(r, 1.2 * rs); let e = -d / r; let j = body[h].spin * -o.w; twist += (3. * cross(e, v) * dot(e, j) + cross(v, j)) * 0.08 / (out * out * out);   // a hole that spins drags space around with it (Lense and Thirring 1918)
    clock *= sqrt(max(1. - rs / r, .01)); torn = torn || (!black && r < ${dp} * pow(-o.w * SUN, 1. / 3.));                                // time runs slower there
  }
  sum = 1.; mine = body[i].suns; heaviest = select(mine, mine + 1e6, black); goal = i;
  if (dials.stick >= .001) {
    let bigs = min(atomicLoad(&head[${tp}]), ${uf}); for (var k = 0; k < bigs; k++) { meet(i, u32(atomicLoad(&head[${np} + k])), 0.09 * dials.stick); }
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
  let tilt = vec3f(own(i + 31u), own(i + 977u), own(i + 5003u)) - .5; return normalize(vec3f(${L.axis}) + tilt) * (.1 + .5 * own(i + 211u)) * ${.4*Math.sqrt(.05/B*g(1))};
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
@compute @workgroup_size(64) fn wind(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${B}) { newborn(id.x, own(id.x + 90001u)); } }
/** Right after the big bang: nothing but hydrogen and helium, as much as is measured in the oldest gas. Every dot weighs the same, most of that is dark matter. */
@compute @workgroup_size(64) fn fog(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${B}) { newborn(id.x, 0.); body[id.x].light = vec4f(.755, .245, 0., 0.); body[id.x].suns = M / SUN; body[id.x].heavy = vec4f(0.); body[id.x].stage = 9.; } }
/** Every star that is heavy enough presses light elements together into heavier ones, and shines from it. The masses it takes, how long it lasts and how hot that makes it are those of real stars. */
@compute @workgroup_size(64) fn burn(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${B}) { return; } let i = id.x; var b = body[i]; if (b.mass == 0. || b.host == -1.) { return; }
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
      if (dials.swell > 0.) { p[i].heat = -min(3. * dials.hot, 1.); }                            // in the fog nothing can be told apart: the whole sky glows. It cools as space grows, and matter is seen when it is too cold to shine
      let c = vec3u(clamp((spot[i].xyz / ${lf} * .5 + .5) * ${V}., vec3f(0.), vec3f(31.))); let crowd = f32(atomicLoad(&head[${df}u + 4u * (c.x + ${V}u * (c.y + ${V}u * c.z))])) / 1000.; let luck = own(i + 70001u);
      if (kind(i) == 0) { if (dials.age > ${R.stars} + luck * .8 && (crowd > 25. || dials.age > ${R.disc} + 2. * luck)) { b.suns = birth(i); b.stage = 0.; b.done = 0.; } }   // where enough of it has fallen together a star lights up, from hydrogen and helium alone
      else if (dials.age > ${R.disc} + 3. * luck) { let a = recipe(i); b.light = a[0]; b.heavy = a[1]; b.suns = birth(i); b.stage = 0.; b.done = 0.; }                             // worlds need the carbon, oxygen and iron that the first stars made
    }
  }
  if (b.stage != was) { b.done = select(0., b.done, was == 0.); if (b.stage == 7.) { b.suns = min(.1 * w + .45, 1.35) * pow(b.mass, 2. / 3.); } }   // its outer layers drift off, the core is left
  if (boom) {   // supernova: what it made flies out into space, for the next stars and planets
    if (squeeze(b) > ${up*.4}) { b.host = -1.; } else { b.stage = select(8., 9., was == 7.); b.done = 0.; b.suns = select(1.4, birth(i), was == 7.); p[i].heat = 40.; if (b.mass > 1.) { b.mass = 1.; b.host = -9.; } }
  } else if (b.stage >= 7. && (dials.age == 0. || b.stage < 9.) && b.mass == 1. && b.done >= 1. && p[i].heat > .6 && p[i].heat < 1.1) {   // an arm of the galaxy presses fresh gas together with what was left of old stars: a new one is born
    let a = recipe(i); let old = .02; b.light = mix(a[0], b.light, old); b.heavy = mix(a[1], b.heavy, old); b.suns = birth(i); b.stage = 0.; b.done = 0.;
  }
  let stage = i32(b.stage); b.temp = 0.; if (stage == 1) { b.temp = clamp(5772. * pow(w, .505), 2600., 45000.); } else if (stage >= 2 && stage <= 6) { b.temp = 3600.; } else if (stage == 7) { b.temp = mix(30000., 4500., min(b.done, 1.)); } else if (stage == 8) { b.temp = 60000.; }
  body[i].host = b.host; body[i].mass = b.mass; body[i].light = b.light; body[i].heavy = b.heavy; body[i].suns = b.suns; body[i].stage = b.stage; body[i].done = b.done; body[i].temp = b.temp;
}
/** The black hole scene. Star 0 sits in the middle, the others are gas around it. */
/** Three random numbers for star i, others for every k (pcg3d, Jarzynski and Olano 2020). In whole numbers, so that they stay random however long it runs. */
fn chance(i: u32, k: u32) -> vec3f { var v = vec3u(i, k, 77003u) * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> vec3u(16u); v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return vec3f(v >> vec3u(8u)) / 16777216.; }
fn bell(u: vec3f) -> vec3f { let a = sqrt(-2. * log(max(u.x, 1e-6))); return vec3f(a * cos(6.2832 * u.y), a * sin(6.2832 * u.y), sqrt(3.) * (2. * u.z - 1.)); }
fn sunk() -> f32 { return dials.gravity * SUN * body[0].suns; }   // GM
/** Speed on a round orbit: with the stronger pull close to a hole (Paczynski-Wiita), and a little slower because space turns along with it. */
fn roundly(r: f32, gm: f32, rs: f32) -> f32 { let near = max(r - rs, .1 * rs); let out = max(r, 1.2 * rs); let k = 0.0112 * gm * gm / (out * out * out) * r; return .5 * (sqrt(k * k + 4. * r * gm / (near * near)) - k); }
fn rim(i: u32) -> f32 { return ${H.wide} * exp(.26 * bell(chance(i, 3u)).x); }
/** Puts gas on an orbit at distance r. tall: how far that may be tilted. */
fn orbit(i: u32, r: f32, tall: f32, u: vec3f, gm: f32) {
  let n = normalize(vec3f(${L.axis}) + bell(chance(i, 11u)) * tall); let e = normalize(cross(n, vec3f(.31, .2, .93))); let a = 6.2832 * u.x; let out = e * cos(a) + cross(n, e) * sin(a);
  p[i].pos = out * r; p[i].vel = cross(n, out) * roundly(r, gm, 2. * gm / 25.); p[i].rho = 0.; p[i].heat = 0.;
}
@compute @workgroup_size(64) fn dig(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${B}) { return; } let i = id.x; newborn(i, 0.); p[i].acc = vec3f(0.); p[i].heat = 0.; body[i].goal = 0.;
  if (i == 0u) { p[0].pos = vec3f(0.); p[0].vel = vec3f(0.); body[0].mass = ${Math.round(((.075-g(1))/(g(8)-g(1))+1)**3)}.; body[0].suns = ${H.pull/.05*f}; body[0].stage = 1.; body[0].temp = 30000.; body[0].spin = vec3f(${L.axis}) * ${.7*H.pull/5}; return; }
  let far = rim(i); let rs = ${2*H.pull/25}; orbit(i, 3.2 * rs * pow(far / (3.2 * rs), own(i + 501u)), .45, chance(i, 1u), ${H.pull}); body[i].stage = 10.; body[i].temp = 1500.; body[i].done = 0.;
}
/** Cloudy patches that turn with the gas and are drawn out by it: what is further in overtakes what is further out. Two sets take turns, each fades before it is wound up too tightly. */
fn patchy(x: vec3f, r: f32, turn: f32, t: f32) -> f32 {
  let a = atan2(dot(x, vec3f(${L.e2})), dot(x, vec3f(${L.e1}))); var sum = 0.;
  for (var k = 0; k < 2; k++) {
    let s = t / 3. + f32(k) * .5; let b = a - turn * fract(s) * 3.; let q = vec3f(cos(b) * 2.6, sin(b) * 2.6, log(r) * 7. + floor(s) * 17. + f32(k) * 5.) + 40.; let c = floor(q); let f = q - c; let u = f * f * (3. - 2. * f); var v = 0.;
    for (var e = 0; e < 8; e++) { let o = vec3f(vec3i(e & 1, (e >> 1) & 1, e >> 2)); let w = mix(1. - u, u, o); v += hash(c + o) * w.x * w.y * w.z; } sum += v * (1. - abs(2. * fract(s) - 1.));
  }
  return sum;
}
/** One picture of it. The gas is far lighter than the hole, so only the hole pulls. Gas rubs against the gas around it, which goes round in a flat disc (Shakura and Sunyaev 1973): that flattens it, heats it and makes it sink slowly. */
@compute @workgroup_size(64) fn swirl(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${B}) { return; } let i = id.x; let t = dials.pit.x; let gm = sunk(); let rs = 2. * gm / 25.; let n = vec3f(${L.axis});
  if (i == 0u) { if (t > ${H.collapse} && body[0].host != -1.) { body[0].host = -1.; body[0].temp = 0.; body[0].stage = 0.; } body[0].spin = n * .7 * gm / 5.; spot[0] = vec4f(0., 0., 0., 1.); body[0].angle += dials.dt * 2.; return; }
  const CREW = ${Math.floor(B*tm.share)}u; let mine = i > u32(dials.pit.z) * CREW && i <= (u32(dials.pit.z) + 1u) * CREW; let shot = 100u + u32(t * 4096.);
  if (mine && dials.pit.y > .5) {   // a new star sets out, from gas that has long mixed with the rest
    let u = bell(chance(i, 21u)); let out = normalize(u + 1e-5) * ${tm.wide} * pow(own(i + 881u), .45); p[i].pos = dials.prey.xyz + out; p[i].vel = dials.chase.xyz + bell(chance(i, 23u)) * ${Math.sqrt(tm.pull/tm.wide)*.45}; p[i].rho = 0.; p[i].heat = 0.; p[i].acc = vec3f(0.); body[i].temp = 8500.; body[i].done = .8;
  }
  let dense = select(1., .04 + .96 * smoothstep(3.5, 8., p[i].rho), mine && dials.pit.x > dials.chase.w);   // what is left of a star is far denser than the disc: it ploughs through it for a while
  var x = p[i].pos; var v = p[i].vel; var warm = 0.; const TIMES = 3; let h = dials.dt / f32(TIMES);
  for (var k = 0; k < TIMES; k++) {
    let r = length(x) + 1e-6; let clock = sqrt(max(1. - rs / r, .02)); let dt = h * clock; let near = max(r - rs, .1 * rs); var g = -x / r * gm / (near * near);
    let e = x / r; let j = body[0].spin * gm; g += (3. * cross(e, v) * dot(e, j) + cross(v, j)) * 0.08 / pow(max(r, 1.2 * rs), 3.);   // it drags space around with it (Lense and Thirring 1918)
    if (mine && dials.pit.w > 0.) { let d = dials.prey.xyz + dials.chase.xyz * h * f32(k) - x; g += d * dials.pit.w / pow(dot(d, d) + ${(tm.wide*.5)**2}, 1.5); }
    v += g * dt;
    let up = dot(x, n); let flat = x - n * up; let s = length(flat) + 1e-6; let among = exp(-pow(up / (.13 * s + .01), 2.)) * smoothstep(2.6 * rs, 3.1 * rs, s);
    let rub = ${H.rub} * dense * max(among, select(0., .8 * smoothstep(2.6 * rs, 3.1 * rs, s), t < 4. && !(mine && dials.pit.w > 0.))); let way = cross(n, flat) / s; let sound = roundly(s, gm, rs); let slow = ${1/(2*H.rub*H.sink)} * (1. + dials.visc) * (1. + pow(s / 1.3, 4.));   // the thin outer edge is led back in, or the disc would slowly spread out into space
   
    let kick = bell(chance(i, shot + u32(k) * 3u)); let jolt = kick * .35 + n * dot(kick, n) * .65; let dv = way * sound * (1. - slow) - v; warm += rub * min(dot(dv, dv), 4.) * dt; v += dv * (1. - exp(-rub * dt)) + jolt * sound * ${H.thick} * sqrt(2. * rub * dt);   // gas is warm: it jostles, so the disc keeps some thickness
    v *= min(1., 4.9 / (length(v) + 1e-6)); x += v * dt;
  }
  let r = length(x); p[i].rho += dials.dt;
  let blast = 3. * (t - ${H.collapse}); if (blast > 0. && blast < 3. && abs(r - blast) < .07) { v += x / r * .22 * exp(-blast * 1.5) * min(dials.dt * 60., 1.); p[i].heat = 3. * exp(-blast); }   // the outer layers of the star are thrown off
  p[i].heat = (p[i].heat + warm * 6.) * exp(-4. * dials.dt); p[i].pos = x; p[i].vel = v;
  if (r < 1.02 * rs || r > 4.5) { let far = rim(i) * max(1., 6. * rs / ${H.wide}); orbit(i, far, .03, chance(i, shot), gm); body[i].temp = 1500.; body[i].done = 0.; }   // gone for good. New gas arrives at the edge of the disc
  // hotter further in: T ~ r^(-3/4). As seen, the colours of a disc that is 1000 times hotter: that one shines in X-rays
  let hot = 9500. * pow(3. * rs / max(r, 2.4 * rs), .75) * smoothstep(0., 1.5, t) + 9000. * min(p[i].heat, 1.5); let mottled = patchy(x, r, roundly(r, gm, rs) / r, t); let shine = (.04 + 2.4 * pow(mottled, 3.6)) * (.35 + .65 * smoothstep(${H.collapse}, ${H.collapse+1}, t)) + p[i].heat * .8;
  let soon = 1. - exp(-dials.dt * mix(.12, 3., dense)); body[i].temp += (hot - body[i].temp) * soon; body[i].done += (shine - body[i].done) * soon; spot[i] = vec4f(x, 1.);
}
/** Runs once when nothing sticks any more: stars that a black hole flung about are led back to the orbit they were born on. */
@compute @workgroup_size(64) fn home(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${B}) { return; } let i = id.x; let orbit = body[i].orbit; let l2 = orbit * orbit; let r = select(sqrt((l2 + sqrt(l2 * l2 + ${4*ol*sl**2} * l2)) / ${2*ol}), .1 + .3 * own(i), orbit == 0.);
  let x = p[i].pos; if (abs(length(x) - r) < .25 && length(p[i].vel) < 1.) { return; }
  let a = own(i + 17u) * 6.2832; let n = select(vec3f(${L.axis}), normalize(vec3f(own(i + 31u), own(i + 977u), own(i + 5003u)) - .5), orbit == 0.); let e = normalize(cross(n, vec3f(.31, .2, .93))); let out = e * cos(a) + cross(n, e) * sin(a);
  let place = out * r + n * (own(i + 401u) - .5) * .03; p[i].acc += x - place; p[i].pos = place; p[i].vel = cross(n, out) * r * sqrt(${ol} / (r * r + ${sl**2}));   // acc: it is seen to glide there
}
/** Stars that touch become one. A star falls in only if the other one is not about to fall somewhere itself: it leaves its mass, speed, place, orbit and spin, seen from the other one, for grow. Hitting off-centre makes the other one turn, so no turning is ever lost. With no stickiness everything comes apart again. */
@compute @workgroup_size(64) fn fall(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${B}) { return; } let i = id.x; let b = body[i];
  if (dials.stick < .001) { if (b.mass != 1. || b.host < 0.) { p[i].du = b.orbit; newborn(i, own(i + 90001u)); } return; }
  if (b.mass == 0.) {
    let host = u32(b.host); let h = body[host]; if (h.mass == 0.) { body[i].host = h.host; return; } if (h.mass > 1.) { return; }   // still in there
    let side = vec3f(own(i), own(i + 7919u), own(i + 104729u)) - .5; p[i].pos = p[host].pos + side * .03; p[i].vel = p[host].vel + side * .1; p[i].acc = vec3f(0.); p[i].du = 0.;
    if (p[host].heat > 8.) { let out = normalize(side + 1e-5); p[i].pos = p[host].pos + out * .03; p[i].vel = p[host].vel + out * (.3 + .5 * own(i + 401u)); p[i].heat = 12.; }   // it exploded
    body[i].spin = start(i); body[i].light = h.light; body[i].heavy = h.heavy; body[i].suns = birth(i); body[i].stage = 0.; body[i].done = 0.; body[i].goal = -1.; body[i].mass = 1.; return;   // its ball was torn apart: it is a star of its own again
  }
  if (b.goal < 0.) { if (b.mass > 1.) { body[i].mass = 1.; body[i].host = -9.; body[i].spin = start(i); body[i].suns = birth(i); p[i].du = 0.; } else if (b.host < -1.) { body[i].host = select(b.host + 1., 0., b.host == -2.); } return; }
  if (b.goal == 0.) { if (b.host >= 0. && squeeze(b) > ${up}) { body[i].host = -1.; } return; }   // too heavy for its own pressure: it collapses
  let host = u32(b.goal) - 1u; if (body[host].goal != 0.) { return; } let at = ${rp}u + 20u * host; let part = b.suns / body[host].suns; let k = part * 65536.;   // weighed against the other one, so that both rocks and giants add up exactly
  let v = vec3i(round((p[i].vel - p[host].vel) * k)); let x = vec3i(round((p[i].pos - p[host].pos) * k)); atomicAdd(&head[at], i32(b.mass)); atomicAdd(&head[at + 7u], i32(round((p[i].du - p[host].du) * k)));
  atomicAdd(&head[at + 1u], v.x); atomicAdd(&head[at + 2u], v.y); atomicAdd(&head[at + 3u], v.z); atomicAdd(&head[at + 4u], x.x); atomicAdd(&head[at + 5u], x.y); atomicAdd(&head[at + 6u], x.z);
  let s = vec3i(round((b.spin - body[host].spin + cross(p[i].pos - p[host].pos, p[i].vel - p[host].vel)) * k * 16.)); atomicAdd(&head[at + 8u], s.x); atomicAdd(&head[at + 9u], s.y); atomicAdd(&head[at + 10u], s.z);
  let a = vec4i(round(b.light * part * 1048576.)); let c = vec4i(round(b.heavy * part * 1048576.)); atomicAdd(&head[at + 11u], i32(round(part * 1048576.))); for (var e = 0u; e < 4u; e++) { atomicAdd(&head[at + 12u + e], a[e]); atomicAdd(&head[at + 16u + e], c[e]); }
  body[i].mass = 0.; body[i].host = f32(host);
}
fn take(at: u32) -> f32 { return f32(atomicExchange(&head[at], 0)); }
@compute @workgroup_size(64) fn grow(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${B}) { return; } let at = ${rp}u + 20u * id.x; if (atomicLoad(&head[at]) == 0) { return; } body[id.x].mass += take(at); let more = 1. + take(at + 11u) / 1048576.; let k = 1. / (65536. * more);
  let v = vec3f(take(at + 1u), take(at + 2u), take(at + 3u)) * k; p[id.x].vel += v; let x = vec3f(take(at + 4u), take(at + 5u), take(at + 6u)) * k; p[id.x].pos += x; p[id.x].acc -= x; p[id.x].du += take(at + 7u) * k;   // acc: it glides to its new middle
  body[id.x].spin += vec3f(take(at + 8u), take(at + 9u), take(at + 10u)) * k / 16. - cross(x, v);
  let a = vec4f(take(at + 12u), take(at + 13u), take(at + 14u), take(at + 15u)) / 1048576.; let c = vec4f(take(at + 16u), take(at + 17u), take(at + 18u), take(at + 19u)) / 1048576.;
  body[id.x].light = (body[id.x].light + a) / more; body[id.x].heavy = (body[id.x].heavy + c) / more; body[id.x].suns *= more; body[id.x].done /= more;   // fresh fuel makes it young again
  p[id.x].heat += min(dot(v, v) * 900., 3.);   // the crash turns motion into heat
}`:`@compute @workgroup_size(64) fn gravity(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${B}) { return; } let x = spot[id.x].xyz; var g = vec3f(0);
  for (var j = 0u; j < ${B}; j++) { let d = spot[j].xyz - x; let k = inverseSqrt(dot(d, d) + SOFT); g += d * (k * k * k); } // every particle pulls, however far
  p[id.x].vel += g * M * dials.gravity * dials.dt * ${tf};
}`}
@compute @workgroup_size(64) fn integrate(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${B}) { return; }
  let dt = dials.dt${z?` * spot[id.x].w`:``}; p[id.x].vel += ${z?`flow[id.x].xyz * dials.wet`:`p[id.x].acc`} * dt; p[id.x].pos += p[id.x].vel * dt;   // stars: each has a clock of its own
${z?`  p[id.x].rho += dt; // loose dots have no density, the place holds the time
  let b = body[id.x]; let wide = size(max(b.mass, 1.)); body[id.x].angle = (b.angle + length(b.spin) / (.4 * wide * wide) * dt) % 6.2831853;   // the same spin turns a small ball faster than a big one, like a skater pulling in the arms`:`  p[id.x].heat = (p[id.x].heat + GLOW * p[id.x].du * dials.dt) * exp(-COOL * dials.dt);`}
}`,im=await navigator.gpu?.requestAdapter({powerPreference:`high-performance`}).catch(()=>null);if(!im)throw t(`No WebGPU`);var U=await im.requestDevice({requiredFeatures:[]}).catch(e=>{throw t(String(e))});U.lost.then(e=>t(e.message,`The graphics card stopped drawing. Reload the page to start again.`)),U.onuncapturederror=e=>{console.error(e.error.message),l1<100&&t(`Does not run here`)};var am=n(U,`sim`,rm),om=.4*Math.cbrt(4.18879/dd),sm=Math.ceil(.45/om),cm=Array.from({length:sm*2+1},(e,t)=>(t-sm)*om),lm=()=>(Math.random()-.5)*om*.1,um=cm.flatMap(e=>cm.flatMap(t=>cm.map(n=>[e,t,n]))).sort((e,t)=>Math.hypot(...e)-Math.hypot(...t)).slice(0,dd),dm=e=>{let t=0;for(let n=0;n<8;n++)t|=(e>>n&1)<<3*n;return t},eh=e=>e.reduce((e,t,n)=>e|dm(Math.floor((t+1)*20))<<n,0);um.sort((e,t)=>eh(e)-eh(t));var th=z?function(e,t){let n=new Float32Array(e*12),{axis:r,e1:i,e2:a}=L,o=[];for(;o.length<e;)if(o.length<e*il){let e=-.26*Math.log((1-Math.random())*(1-Math.random())),t=Math.random()*6.2832,n=F()*.011;if(e>.98)continue;o.push({x:[0,1,2].map(o=>e*(Math.cos(t)*i[o]+Math.sin(t)*a[o])+n*r[o]),r:e,spin:r})}else{let e=.12*al/Math.sqrt((1-Math.random())**(-2/3)-1),t=rl([F(),F(),F()]);if(!(e<.6*al))continue;o.push({x:[t[0]*e,t[1]*e,t[2]*e],r:e,spin:rl([F(),F(),F()])})}return o.sort((e,t)=>e.r-t.r).forEach(({x:i,r:a,spin:o},s)=>{let c=a*Math.sqrt(ol/(a*a+sl**2)+cl*s/e/(a*a+t)**1.5),l=rl(nl(o,i));n.set([...i,0,...l.map(e=>(e+F()*ll)*c),0,0,0,0,o===r?a*c:0],s*12)}),n}(B,nm):new Float32Array(B*12);if(!z)for(let e=0;e<B;e++){let t=e<dd?-1:1,[n,r,i]=um[e%dd];th.set([t*.8+n+lm(),r+lm(),i+lm(),0,0,t*.25,0,0],e*12)}var nh=U.createBuffer({size:th.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC});U.queue.writeBuffer(nh,0,th);var rh=e=>U.createBuffer({size:e,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC}),ih=[nh,rh((z?rp+B*20:of)*4),rh(B*4),rh((z?lp+33**3:B)*16),rh(B*nf*4),rh(B*4)],ah=U.createBuffer({size:128,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),oh=U.createBuffer({size:80,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),sh=rh(B*(z?80:16)),W=20,ch=U.createBuffer({size:B*W*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC}),lh=new Float32Array(B*W);for(let e=0;e<B;e++)lh[e*W]=1,lh[e*W+3]=th[e*12+11];U.queue.writeBuffer(ch,0,lh);var uh=[...ih,ah,oh,sh,ch],dh=U.createBindGroupLayout({entries:uh.map((e,t)=>({binding:t,visibility:GPUShaderStage.COMPUTE,buffer:{type:e===ah||e===oh?`uniform`:`storage`}}))}),eg=U.createBindGroup({layout:dh,entries:uh.map((e,t)=>({binding:t,resource:{buffer:e}}))}),G=(e,t=B)=>({groups:Math.ceil(t/64),pipe:U.createComputePipeline({layout:U.createPipelineLayout({bindGroupLayouts:[dh]}),compute:{module:am,entryPoint:e}})}),tg=G(`gravity`),ng=G(z?`stir`:`push`),rg=G(`insert`),ig=G(`integrate`),ag=G(`clear`,of),og=[G(`density`),G(z?`water`:`force`)],sg=z?G(`home`):void 0,cg=!1,lg=z?[G(`wipe`,V**3*4+2),G(`gather`),G(`list`,V**3),G(`join1`,4096),G(`join2`,512),G(`join3`,64),G(`field`,33**3)]:[],ug=z?[G(`burn`)]:[],dg=z?[G(`fall`),G(`grow`),...ug]:[],e_=z?[G(`swell`)]:[],t_=z?G(`shine`):void 0,n_=z?G(`swirl`):void 0,r_=e=>Q.on?[n_]:u_[3]?[ag,rg,...lg,...ug,...e_]:[ag,rg,...l_()?og:[],...e%tf?[]:[...lg,tg,...dg],ig],i_={getItem(e){try{return localStorage.getItem(e)}catch{return null}},setItem(e,t){try{localStorage.setItem(e,t)}catch{}}};function a_(e,t){let n=document.querySelector(`input[name=${e}]`),r=e===`pace`||e===`mouse`,i=r?parseFloat(i_.getItem(e)??``):NaN,a=()=>n.style.setProperty(`--at`,n.value);return n.value=String(i>=0&&i<=1?i:t),a(),n.oninput=()=>{r&&i_.setItem(e,n.value),a()},n.ondblclick=()=>{n.value=String(t),n.dispatchEvent(new Event(`input`))},n}var o_=a_(`pace`,Math.sqrt(ud/ld)),s_=Object.entries(cf).map(([e,[t,n,r,i]])=>({to:n,input:a_(e,r),get value(){return t+(n-t)*this.input.valueAsNumber**i}})),c_=()=>[.004*(z?ld*o_.valueAsNumber**2:1),...s_.map(e=>e.value)],l_=()=>!z||K[2]<s_[1].to*.99||K[3]>.01,K=c_(),u_=du,d_=document.querySelector(`#speed`),e1=document.querySelector(`#dials`),t1=document.querySelector(`#fold`),n1=e=>{e1.hidden=!e,t1.ariaExpanded=String(e)};d_.hidden=!z,n1(!z||(i_.getItem(`panel`)??(innerWidth<600||innerHeight<800?`closed`:`open`))!==`closed`),t1.onclick=()=>{n1(!!e1.hidden),i_.setItem(`panel`,e1.hidden?`closed`:`open`)};var r1=new r(U),i1=document.querySelector(`canvas`),a1=function(e,t,r,s,c,l,u,d){let f=t.getContext(`webgpu`),p=navigator.gpu.getPreferredCanvasFormat();f.configure({device:e,format:p});let m=e.createBuffer({size:64,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),h=e.createSampler({magFilter:`linear`,minFilter:`linear`}),g={dots:n(e,`dots`,S(s)),balls:n(e,`balls`,x(s)),smooth:n(e,`smooth`,ee(s)),shade:n(e,`shade`,C(s)),bloom:n(e,`bloom`,te),print:n(e,`print`,w(s))},_={color:{srcFactor:`one`,dstFactor:`one`},alpha:{srcFactor:`one`,dstFactor:`one`}},v=(t,n)=>e.createRenderPipeline({layout:`auto`,vertex:{module:t,entryPoint:`full`},fragment:{module:t,targets:[{format:n}]}}),y=(t,n,r)=>e.createComputePipeline({layout:`auto`,compute:{module:t,entryPoint:n,constants:r}}),b=e.createRenderPipeline({layout:`auto`,vertex:{module:g.balls,entryPoint:`ball`},fragment:{module:g.balls,entryPoint:`nearest`,targets:[{format:`r32float`}]},primitive:{topology:`triangle-strip`},depthStencil:{format:`depth32float`,depthCompare:`less`,depthWriteEnabled:!0}}),ne=e.createRenderPipeline({layout:`auto`,vertex:{module:g.balls,entryPoint:`ball`},fragment:{module:g.balls,entryPoint:`splat`,targets:[{format:o,blend:_},{format:o,blend:_}]},primitive:{topology:`triangle-strip`}}),re=(t,n,r,i)=>e.createRenderPipeline({layout:E,vertex:{module:g.dots,entryPoint:t},fragment:{module:g.dots,entryPoint:n,targets:[{format:o,blend:r,writeMask:n===`shape`?0:GPUColorWrite.ALL}]},primitive:{topology:`triangle-strip`},depthStencil:{format:`depth32float`,depthCompare:i,depthWriteEnabled:n===`shape`}}),T=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.VERTEX,buffer:{type:`read-only-storage`}},{binding:2,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:`read-only-storage`}},{binding:3,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:`read-only-storage`}}]}),E=e.createPipelineLayout({bindGroupLayouts:[T]}),ie={srcFactor:`one`,dstFactor:`one-minus-src-alpha`},D=[re(`body_vertex`,`shape`,void 0,`greater`),re(`body_vertex`,`body`,{color:ie,alpha:ie},`equal`),re(`light_vertex`,`light`,_,`greater-equal`)],O=[[1,0,.045],[0,1,.045],[1,0,.02],[0,1,.02]].map(([e,t,n])=>y(g.smooth,`melt`,{DX:e,DY:t,WIDTH:n})),k=v(g.shade,o),ae=y(g.bloom,`down`),A=y(g.bloom,`up`),oe=v(g.print,p),j=(t,n)=>e.createBindGroup({layout:t.getBindGroupLayout(0),entries:Object.entries(n).map(([e,t])=>({binding:+e,resource:t instanceof GPUBuffer?{buffer:t}:t}))});function se(t,n){let a=[],s=GPUTextureUsage.RENDER_ATTACHMENT,c=GPUTextureUsage.TEXTURE_BINDING,l=GPUTextureUsage.STORAGE_BINDING,f=(r,i,o=0)=>{let s=e.createTexture({size:[Math.max(1,t>>o),Math.max(1,n>>o)],format:r,usage:i});return a.push(s),s.createView()},p=f(`depth32float`,s),g=f(`r32float`,s|c|l),_=f(`r32float`,c|l),v=f(o,s|c),y=f(o,s|c),x=f(o,s|c),S=Array.from({length:i},(e,t)=>f(o,c|l,t+1)),ee=S.slice(1).map((e,t)=>f(o,c|l,t+1)),C=e=>[Math.ceil(Math.max(1,t>>e)/8),Math.ceil(Math.max(1,n>>e)/8)];return{w:t,h:n,depth:p,near:g,colors:v,body:y,scene:x,free:()=>a.forEach(e=>e.destroy()),stars:e.createBindGroup({layout:T,entries:[m,r,u,d].map((e,t)=>({binding:t,resource:{buffer:e}}))}),surface:j(b,{0:m,1:r}),splat:j(ne,{0:m,1:r,2:g}),smooth:O.map((e,t)=>({pipe:e,group:j(e,{0:m,1:t%2?_:g,2:t%2?g:_}),size:C(0)})),shade:j(k,{0:m,1:g,2:v,3:y}),bloom:[...S.map((e,t)=>({pipe:ae,group:j(ae,{0:t?S[t-1]:x,2:h,3:e}),size:C(t+1)})),...ee.map((e,t)=>({pipe:A,group:j(A,{0:S[t],1:ee[t+1]??S[t+1],2:h,3:e}),size:C(t+1)})).reverse()],print:j(oe,{0:x,1:ee[0],2:h})}}let M;return function(n,{yaw:r,pitch:i,dist:o,from:u,to:d,move:p,pull:h,pan:g,hole:_,ring:v,sky:y},x,S=1){let ee=S*Math.min(devicePixelRatio,2,Math.sqrt(a/(innerWidth*innerHeight))),C=Math.max(1,Math.round(innerWidth*ee)),te=Math.max(1,Math.round(innerHeight*ee));M&&M.w===C&&M.h===te||(M?.free(),t.width=C,t.height=te,M=se(C,te)),e.queue.writeBuffer(m,0,new Float32Array([r,i,C,te,o,performance.now()/1e3,u,d,p,h,_+1,+v,...g,0]));let w=M,re=(e,t,r,i,a=0,o)=>{let s=n.beginRenderPass({timestampWrites:c.pass(e),colorAttachments:t.map(e=>({view:e,loadOp:`clear`,storeOp:`store`})),depthStencilAttachment:o&&{view:o,depthClearValue:1,depthLoadOp:`clear`,depthStoreOp:`discard`}});s.setPipeline(r),s.setBindGroup(0,i),a?s.draw(4,a):s.draw(3),s.end()},T=(e,t)=>{let r=n.beginComputePass({timestampWrites:c.pass(e)});for(let e of t)r.setPipeline(e.pipe),r.setBindGroup(0,e.group),r.dispatchWorkgroups(...e.size);r.end()};if(l){let e=n.beginRenderPass({timestampWrites:c.pass(`stars`),colorAttachments:[{view:w.scene,loadOp:`clear`,storeOp:`store`,clearValue:[...y,1]}],depthStencilAttachment:{view:w.depth,depthClearValue:0,depthLoadOp:`clear`,depthStoreOp:`discard`}});if(e.setBindGroup(0,w.stars),x.cover<1)for(let t of D)e.setPipeline(t),e.draw(4,_>=0?s*2:s);x.draw(e,C,te),e.end()}else re(`surface`,[w.near],b,w.surface,s,w.depth),re(`splat`,[w.colors,w.body],ne,w.splat,s),T(`smooth`,w.smooth),re(`shade`,[w.scene],k,w.shade);T(`bloom`,w.bloom),re(`print`,[f.getCurrentTexture().createView()],oe,w.print)}}(U,i1,nh,B,r1,z,sh,ch),o1=document.querySelector(`pre`),s1=z?g(1)*4.3:.012,c1=p*10,q={yaw:0,pitch:z?.75:.3,dist:p,from:0,to:0,move:1,pull:0,pan:[0,0,0],hole:-1,ring:!1,sky:[0,0,0]},l1=0,J=p,u1=!1,d1={x:0,y:0};async function e0(e,t,n){let r=U.createBuffer({size:n,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),i=U.createCommandEncoder();i.copyBufferToBuffer(e,t,r,0,n),U.queue.submit([i.finish()]),await r.mapAsync(GPUMapMode.READ).catch(()=>new Promise(()=>{}));let a=new Float32Array(r.getMappedRange()).slice();return r.destroy(),a}var Y=function(e,t,n,r){let i,a,o,s=!1,c=0,l=0,u=[],d=0,f=new Set,p=new Float32Array(28),m={dive:0,goal:0,cover:0,text:``,scroll(e,t){return!m.goal&&!(e<0&&t)?!1:(m.goal=Math.min(1,Math.max(0,m.goal-e/oo)),!0)},glide(e){m.dive+=(m.goal-m.dive)*(1-Math.exp(-e*5)),!m.goal&&m.dive<.002&&(m.dive=0),m.dive&&!o&&(m.dive=Math.min(m.dive,.04))},step(r,g,v,y,b,x){let{dive:S}=m;if(m.text=``,m.cover=0,r.pull>.5&&(i??=lo(e,t)),m.goal&&l!==r.to&&(o=void 0),!S)return o=void 0,r;if(c=r.to,!o&&!s&&(s=!0,h(r.to).finally(()=>{s=!1})),o&&a){let t=o,{atoms:i}=a,s=sa(t,S),c=u.shift(),l=t.law!==9,h=t.law===1,ee=t.sites[(t.middle+60)*8+3],C=t.sites.length/8-60,te=r.yaw+g*.04;c!==void 0&&(e.queue.writeBuffer(a.clouds,c*256*32,ia(c)),f.add(c));let w=l?Math.min(t.fastest,s/(2.5*Math.sqrt(de*t.heat*ue/io(t,ee)))):0;if(l){let a=e.createCommandEncoder(),o=w*Math.min(v,.034)*Math.min(x[0]/n,2),c=(y.x-y.oldX)/Math.max(o,1e-9),l=(y.y-y.oldY)/Math.max(o,1e-9);d++<40?i.run(a,20*t.tick,d<=22&&t.wild?t.wild:t.heat,60*t.tick,1):i.run(a,o,t.heat,t.tick*(t.packed?1500:1e5),s<2.5?1:1-Math.exp(-v/(.001+.2*co(2.5,12,s))),y.here&&!b&&o>0&&(c||l)?[te,r.pitch,0,0,s,y.x,y.y,c,l,2*(t.packed?6:20)*ue*x[5],t.packed?1:3]:void 0),e.queue.submit([a.finish()])}m.cover=co(.05,.15,S),S>.02&&(m.text=la(t,S,2*s/_*1e-10,w)),p.set([te,r.pitch,0,0,s,g%3600,m.cover,t.wide,t.reach,t.shake,S*26,1-co(.27,aa+.04,S),...t.tint,co(aa,aa+.04,S),t.haze,t.focus,1-co(.02,.7,s),85e-7,+t.packed,1-co(5,13,18-s),+(t.wide>0&&t.law!==4),+l,C,t.middle,+h])}return y.oldX=y.x,y.oldY=y.y,{...r,dist:r.dist*Math.max(.0022/r.dist,.4)**co(0,.14,S)}},draw(t,n,r){if(!m.cover||!a||!o)return;p[2]=n,p[3]=r,e.queue.writeBuffer(a.look,0,p),t.setBindGroup(0,a.group),t.setPipeline(a.veil),t.draw(3);let i=p[15],s=p[24];i&&(t.setPipeline(a.grain),t.draw(4,s+60),t.setPipeline(a.cloud),t.draw(4,p[26]?s*2:s),i<1&&(t.setPipeline(a.veil),t.draw(3,1,0,1)))}};async function h(n){let[[s,[p]]]=await Promise.all([r(n),i??=lo(e,t)]);if((a=await i)||(m.goal=0),!a||!m.dive||n!==c)return;if(s[1]===-1){m.goal=m.dive=0;return}let h=ta(s,p);a.atoms.load(h),e.queue.writeBuffer(a.sites,0,h.sites),d=0,l=n,o=h,u=[...new Set([...h.law===1?[8,9]:[],...h.sites.filter((e,t)=>t>=480&&t%8==3)])].filter(e=>e<11&&!f.has(e))}return m}(U,o,.004*ld*ud,e=>Promise.all([e0(ch,e*W*4,80),e0(sh,(B+4*e+3)*16+12,4)]));async function t0(e,t,n){let[r,i]=await Promise.all([e0(nh,0,th.byteLength),e0(ch,0,B*W*4)]),{yaw:a,pitch:o,dist:s,from:c,to:l,move:u,pull:d,pan:f}=q,p=Math.sin(a),m=Math.cos(a),h=Math.sin(o),_=Math.cos(o),v=[0,1,2].map(e=>(r[c*12+e]*(1-u)+r[l*12+e]*u)*d+f[e]),y=-1,b=n;for(let n=0;n<B;n++){let a=i[n*W];if(!a)continue;let[o,c,l]=[0,1,2].map(e=>r[n*12+e]+r[n*12+8+e]-v[e]),u=m*o+p*l,d=m*l-p*o,f=h*c+_*d+s;if(f<.4*s)continue;let x=1.7*innerHeight/2/f,S=Math.max(0,Math.hypot(innerWidth/2+u*x-e,innerHeight/2-(_*c-h*d)*x-t)-(a>1?g(a)*x:0));S<b&&(b=S,y=n)}return y}var n0=s1;setInterval(async()=>{if(!z||e||document.hidden)return;if(q.ring=!1,Q.on){q.hole=Q.time>H.collapse?0:-1,q.ring=q.hole===0,n0=.42;return}if(K[4]<.001){q.hole=-1,n0=s1;return}let t=q.to,n=await e0(ch,0,B*W*4),r=-1;for(let e=0;e<B;e++)n[e*W]&&n[e*W+1]===-1&&(r<0||n[e*W]>n[r*W])&&(r=e);if(q.hole=r,q.pull<.05){n0=s1;return}if(t!==q.to)return;let[i,a]=[n[t*W],n[t*W+1]];i?n0=Math.max(s1,a===-1?2*K[1]*n[t*W+16]/f/25*14:g(i)*(i>1?4:1)):(Y.goal=0,Object.assign(q,{from:t,to:a,move:0}))},300);async function r0(e,t,n){if(u1||q.move<.95)return!1;u1=!0;let r=await t0(e,t,n);return u1=!1,r<0||Y.goal||Y.dive?!1:(r!==q.to&&Object.assign(q,{from:q.to,to:r,move:0}),!0)}var i0=document.querySelector(`#pan`),X=!1,a0=!1;function o0(e,t){let n=Math.sin(q.yaw),r=Math.cos(q.yaw),i=Math.sin(q.pitch),a=Math.cos(q.pitch),o=-i*t;q.pan=[q.pan[0]+r*e-n*o,q.pan[1]+a*t,q.pan[2]+n*e+r*o];let s=Math.hypot(...q.pan);s>1.5&&(q.pan=q.pan.map(e=>e*1.5/s))}i0.onclick=()=>{X=!X,a0=!1,Y.goal=0,i0.ariaPressed=String(X),i1.style.cursor=X?`grab`:``,!X&&!Q.on&&q.dist<2.76&&r0(innerWidth/2,innerHeight/2,1/0)};var s0=document.querySelector(`#bang`),Z=document.querySelector(`#age`),c0=z?G(`fog`):void 0,l0=0,u0=!1,d0=0;s0.onclick=()=>{Q.on=!1,nv.ariaPressed=`false`,U.queue.writeBuffer(nh,0,eu(th,uu(),lu())),l0=R.first,u0=!0,cg=a0=!1,Y.goal=Y.dive=0,K[4]=0,Object.assign(q,{pull:0,pan:[0,0,0],hole:-1,from:0,to:0,move:1}),clearTimeout(d0);let e=U.createCommandEncoder(),t=e.beginComputePass();U.queue.writeBuffer(ah,0,new Float32Array(32)),t.setBindGroup(0,eg),t.setPipeline(c0.pipe),t.dispatchWorkgroups(c0.groups),t.end(),U.queue.submit([e.finish()])};function ev(...e){let t=U.createCommandEncoder(),n=t.beginComputePass();n.setBindGroup(0,eg);for(let{pipe:t,groups:r,times:i=1}of e){n.setPipeline(t);for(let e=0;e<i;e++)n.dispatchWorkgroups(r)}n.end(),U.queue.submit([t.finish()])}function tv(){U.queue.writeBuffer(nh,0,th),U.queue.writeBuffer(ah,0,new Float32Array([...K,0,0,...u_,...Array(12).fill(0)])),ev({...G(`settle`),times:80},G(`wind`))}var nv=document.querySelector(`#hole`),rv=z?G(`dig`):void 0,iv=2.1,Q={on:!1,time:0,next:0,turn:-1,since:0,start:!1,x:[0,0,0],v:[0,0,0]};nv.onclick=()=>{l0=Y.goal=Y.dive=0,u_=du,u0=a0=cg=!1,clearTimeout(d0),Z.style.opacity=`0`,Q.on=!Q.on,nv.ariaPressed=String(Q.on),Object.assign(q,{pull:0,pan:[0,0,0],hole:-1,from:0,to:0,move:1,sky:[0,0,0]}),Q.on?(Object.assign(Q,{time:1e-4,next:H.collapse+2.5,turn:-1,since:0,start:!1}),q.pitch=-.4,q.dist=3.2,J=iv,U.queue.writeBuffer(ah,0,new Float32Array([0,.05,...Array(30).fill(0)])),ev(rv)):(K=c_(),J=p,q.pitch=.75,tv())};var av=e=>{clearTimeout(d0),Z.hidden=!1,Z.style.opacity=`1`,Z.textContent=e,d0=window.setTimeout(()=>{Z.style.opacity=`0`},6e3)};function ov(){K[0]=.004*Math.min(1,1.3*Math.sqrt(o_.valueAsNumber)),K[1]=.05*Math.min(3,Math.max(.4,Math.cbrt(s_[0].value/.05)));let e=Q.time,t=K[0],n=H.pull*K[1]/.05,r=2*n/25;if(Q.time+=t,Q.start=!1,e===1e-4&&av(`A giant star runs out of fuel`),e<H.collapse&&Q.time>=H.collapse&&av(`Its core collapses into a black hole`),Q.time>Q.next){Q.next=Q.time+tm.every*(.8+.4*Math.random()),Q.turn=(Q.turn+1)%tm.turns,Q.since=0,Q.start=!0,av(`A star comes too close`);let{axis:e,e1:t,e2:i}=L,a=Math.random()*6.2832,o=(.45+.45*Math.random())*(Math.random()<.5?-1:1),s=2.3,c=Math.max(.27,4.5*r)*(.9+.3*Math.random()),l=t.map((e,t)=>e*Math.cos(a)+i[t]*Math.sin(a)),u=t.map((t,n)=>(-t*Math.sin(a)+i[n]*Math.cos(a))*Math.cos(o)+e[n]*Math.sin(o)),d=Math.sqrt(2*n/(s-r))*.97,f=c*Math.sqrt(2*n/(c-r))/s,p=Math.sqrt(Math.max(d**2-f**2,0));Q.x=l.map(e=>e*s),Q.v=u.map((e,t)=>e*f-l[t]*p)}if(Q.turn>=0&&!Q.start)for(let e=0;e<6;e++){let e=Math.hypot(...Q.x),i=t/6*Math.sqrt(Math.max(1-r/e,.02)),a=n/Math.max(e-r,.1*r)**2;Q.v=Q.v.map((t,n)=>t-Q.x[n]/e*a*i),Q.x=Q.x.map((e,t)=>e+Q.v[t]*i)}Q.since+=t}function sv(){let e=ed(l0,K,o_.valueAsNumber,s_[0].value,s_[1].to);l0=e.age,u_=e.space,q.sky=e.sky,u0&&e.dist&&(q.dist=J=e.dist,q.pull=0),Z.hidden=!1,Z.style.opacity=`1`,Z.textContent=e.text,l0||(d0=window.setTimeout(()=>{Z.style.opacity=`0`},6e3))}var cv=new Map,lv=e=>{cv.delete(e.pointerId)};onpointerdown=e=>{e.target instanceof HTMLInputElement||(e.isPrimary&&cv.clear(),cv.set(e.pointerId,{x:e.clientX,y:e.clientY}),d1=cv.size>1?{x:NaN,y:NaN}:{x:e.clientX,y:e.clientY})},onpointerup=onpointercancel=lv;function uv(e,t,n){a0=u0=!1,(Q.on||!Y.scroll(Math.log(e),!X&&q.pull>.9&&q.move>.95&&J<=n0*1.01&&q.dist<n0*1.15))&&(!X&&!Q.on&&e<1&&q.pull<.03&&r0(t,n,1/0),J=Math.min(c1,Math.max(s1,J*e)))}var $={x:0,y:0,oldX:0,oldY:0,here:!1};onpointermove=e=>{let t=e.clientX,n=e.clientY;e.pointerType===`mouse`&&!e.buttons&&lv(e);let r=cv.get(e.pointerId);if(r){let i=[...cv].find(([t])=>t!==e.pointerId)?.[1],a=i?.5:1,o=(t-r.x)*a,s=(n-r.y)*a,c=i&&Math.hypot(r.x-i.x,r.y-i.y);if(r.x=t,r.y=n,X&&z){let e=2*q.dist/_/innerHeight;o0(-o*e,s*e),a0=!1}else q.yaw-=o*.005,q.pitch-=s*.005;i&&(t=(t+i.x)/2,n=(n+i.y)/2,z&&uv((c/Math.max(1,Math.hypot(r.x-i.x,r.y-i.y)))**1.5,t,n))}$.x=(t*2-innerWidth)/innerHeight,$.y=1-n*2/innerHeight,(e.buttons||e.target!==i1||!$.here)&&($.oldX=$.x,$.oldY=$.y),$.here=e.target===i1},document.documentElement.onpointerleave=()=>{$.here=!1},z&&(i1.onclick=async e=>{!X&&!Q.on&&!Y.dive&&Math.hypot(e.clientX-d1.x,e.clientY-d1.y)<(matchMedia(`(pointer: coarse)`).matches?12:5)&&await r0(e.clientX,e.clientY,30)&&(J=Math.min(J,n0*1.6))},i1.addEventListener(`wheel`,e=>{e.preventDefault(),uv(Math.exp(Math.max(-80,Math.min(80,e.deltaY))*(e.ctrlKey?.012:.0045)),e.clientX,e.clientY)},{passive:!1})),onkeydown=e=>{e.metaKey||e.ctrlKey||e.altKey||(e.key===`Escape`&&(J=Q.on?iv:p,a0=!0,Y.goal=0),e.key.toLowerCase()===`m`&&(location.hash=z?`liquid`:`loose`))},onhashchange=()=>{z===(location.hash===`#liquid`)&&location.reload()},z&&tv();var dv=performance.now(),ey=!1,ty=1,ny=17,ry=0,iy=dv,ay=4e3,oy=!1;function sy(e){ny+=(Math.min(e,ry,ry>.7*e?60:17)-ny)*.02;let t=dv-iy;if(ny>21&&ty>.5&&t>1e3)oy&&t<6e3&&(ay*=2),ty=Math.max(.5,ty*Math.min(.9,Math.max(.6,Math.sqrt(17/ny)))),oy=!1;else if(ny<18&&ty<1&&t>ay)ty=Math.min(1,ty*1.2),oy=!0;else return;iy=dv,ny=17}var cy=0,ly=0,uy=0;async function dy(){if(!z||c||cy>100)return;let e=performance.now();await U.queue.onSubmittedWorkDone();let t=performance.now(),n=(t-Math.max(e,uy))/1e3;if(uy=t,(++cy>20||cy>3&&n>.25)&&(ly+=n),ly<=4||cy>100)return;cy=101;let r=s.find(e=>e<B);r&&(sessionStorage.setItem(`stars`,String(r)),location.reload())}requestAnimationFrame(function t(n){if(e||(requestAnimationFrame(t),n-dv<10))return;let r=Math.min(.25,(n-dv)/1e3);sy(n-dv),dv=n,J=Math.max(J,n0);let i=q.dist,a=X&&!a0;if(Y.glide(r),Y.dive<.05&&(q.dist*=(J/q.dist)**(1-Math.exp(-r*5))),q.move+=(1-q.move)*(1-Math.exp(-r*10)),a)o0($.x*(i-q.dist)/_,$.y*(i-q.dist)/_);else{let e=1-Math.exp(-r*8);q.pull+=((z?1-au(1.2,p*.95,q.dist):0)-q.pull)*e,q.pan=q.pan.map(t=>t*(1-e))}K=c_().map((e,t)=>K[t]+(e-K[t])*(1-Math.exp(-r*8))),l0&&sv(),Q.on&&ov(),U.queue.writeBuffer(ah,0,new Float32Array([...K,+l_(),l0,...u_,Q.on?Q.time:0,+Q.start,Math.max(Q.turn,0),Q.turn>=0&&Q.since<3.2?tm.pull:0,...Q.x,0,...Q.v,Q.turn<0?1e9:0]));let o=Y.step(q,n/1e3,r,$,X,K);Y.text?(Z.hidden=!1,Z.style.opacity=`1`,Z.textContent=Y.text):ey&&!l0&&(Z.style.opacity=`0`),ey=!!Y.text,r1.begin();let s=U.createCommandEncoder(),c=s.beginComputePass({timestampWrites:r1.pass(`physics`)});c.setBindGroup(0,eg),sg&&cg&&K[4]<.001&&(c.setPipeline(sg.pipe),c.dispatchWorkgroups(sg.groups)),cg=K[4]>=.001;for(let e=0;e<cd;e++,l1++)for(let e of r_(l1))c.setPipeline(e.pipe),c.dispatchWorkgroups(e.groups);U.queue.writeBuffer(oh,0,new Float32Array([q.yaw,q.pitch,0,0,$.oldX,$.oldY,$.x,$.y,z?q.dist:3,q.from,q.to,q.move,q.pull,r,0,0,...q.pan,0])),$.oldX=$.x,$.oldY=$.y,c.setPipeline(ng.pipe),c.dispatchWorkgroups(ng.groups),t_&&!Q.on&&!(l0&&l0<R.disc)&&(c.setPipeline(t_.pipe),c.dispatchWorkgroups(t_.groups)),c.end(),a1(s,o,Y,ty);let l=r1.end(s);U.queue.submit([s.finish()]),l();let u=performance.now();U.queue.onSubmittedWorkDone().then(()=>{ry=performance.now()-u}),dy(),o1.hidden||(o1.textContent=Object.entries(r1.ms).map(([e,t])=>`${e.padEnd(8)} ${t.toFixed(2)} ms`).join(`
`))});