(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e=!1;function t(t,n){return e=!0,document.body.className=`off`,n&&(document.querySelector(`#sorry`).textContent=n),Error(t)}function n(e,t,n){let r=e.createShaderModule({code:n,label:t}),i=n.split(`
`);return r.getCompilationInfo().then(e=>{for(let n of e.messages)if(n.type===`error`){let e=Math.max(0,n.lineNum-3);console.error(`WGSL ${t}:${n.lineNum}:${n.linePos} ${n.message}
`+i.slice(e,n.lineNum+2).map((t,n)=>`${e+n+1}| ${t}`).join(`
`))}}),r}var r=class{max;ms={};names=[];free=[];set;buf;constructor(e,t=32){if(this.max=t,e.features.has(`timestamp-query`)){this.set=e.createQuerySet({type:`timestamp`,count:t*2}),this.buf=e.createBuffer({size:t*16,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC});for(let n=0;n<4;n++)this.free.push(e.createBuffer({size:t*16,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}))}}begin(){this.names=[]}pass(e){if(!this.set||this.names.length>=this.max)return;let t=this.names.push(e)-1;return{querySet:this.set,beginningOfPassWriteIndex:t*2,endOfPassWriteIndex:t*2+1}}end(e){let t=this.names,n=t.length?this.free.pop():void 0,r=t.length*16;return n?(e.resolveQuerySet(this.set,0,t.length*2,this.buf,0),e.copyBufferToBuffer(this.buf,0,n,0,r),()=>{n.mapAsync(GPUMapMode.READ,0,r).then(()=>{let e=new BigInt64Array(n.getMappedRange(0,r)),i={};t.forEach((t,n)=>{i[t]=(i[t]??0)+Number(e[n*2+1]-e[n*2])/1e6});for(let e in i)i[e]>=0&&i[e]<1e3&&(this.ms[e]=this.ms[e]===void 0?i[e]:this.ms[e]*.92+i[e]*.08);n.unmap(),this.free.push(n)}).catch(()=>{})}):()=>{}}},i=56,a=288,o=.012,s=.96,c=7;function l(e,t){let n=0;for(let r=0;r<220;r++){let i=(r+.5)/220*Math.PI/2,a=t*Math.sin(i);n+=t*Math.cos(i)/Math.sqrt(Math.max(1/(e*e)-a*a+a*a*a,1e-13))}return n*Math.PI/2/220}function u(){let e=new Float32Array(i*a),t=1.5*Math.sqrt(3);for(let n=0;n<i;n++){let r=(Math.sqrt(o)+(Math.sqrt(s)-Math.sqrt(o))*n/55)**2,i=1/r/Math.sqrt(1-r),u=Math.asin(Math.min(1,t/i)),d=r<2/3?Math.PI-u:u,f=0,p=1,m=0;for(let o=1;o<=260&&m<a;o++){let s=d*(1-Math.exp(-o*.06)),u=i*Math.sin(s),h;h=s<=Math.PI/2?l(u,r):2*l(u,1/(-2/Math.sqrt(3)*u*Math.cos((Math.acos(Math.min(1,t/u))+2*Math.PI)/3))*(1-1e-9))-l(u,r);let g=Math.cos(s);for(;m<a&&m/287*c<=h;m++)e[n*a+m]=p+(g-p)*(m/287*c-f)/Math.max(h-f,1e-9);f=h,p=g}for(;m<a;m++)e[n*a+m]=p}return e}var d=`const LEAST = ${o};
fn leaves(u: f32, psi: f32) -> f32 {
  let y = clamp((sqrt(u) - ${Math.sqrt(o)}) / ${Math.sqrt(s)-Math.sqrt(o)}, 0., .9999) * 55.; let x = clamp(psi / ${c}., 0., .9999) * 287.; let at = u32(y) * ${a}u + u32(x); let f = fract(x);
  return mix(mix(paths[at], paths[at + 1u], f), mix(paths[at + ${a}u], paths[at + 289u], f), fract(y));
}`,f=6,p=3e6,m=`rgba16float`,h=[2e5,1e5,45e3],g=Math.min(Math.floor(Number(new URLSearchParams(location.search).get(`stars`)))||0,5e5),_=g>=1e3?g:Number(sessionStorage.getItem(`stars`))||h[matchMedia(`(pointer: coarse)`).matches?2:0],v=_/4500,y=1/Math.cbrt(v),b=_*2.33,x=4.6,S=.0028*y,ee=.009,te=e=>S+ee*y*(Math.cbrt(e)-1),C=1.7,w=`struct Cam { yaw: f32, pitch: f32, size: vec2f }
fn turn(cam: Cam, p: vec3f) -> vec3f {   // world to view, z points away from the camera
  let s = sin(vec2f(cam.yaw, cam.pitch)); let c = cos(vec2f(cam.yaw, cam.pitch));
  let q = vec3f(c.x*p.x + s.x*p.z, p.y, c.x*p.z - s.x*p.x); return vec3f(q.x, c.y*q.y - s.y*q.z, s.y*q.y + c.y*q.z);
}
fn turnBack(cam: Cam, p: vec3f) -> vec3f {
  let s = sin(vec2f(cam.yaw, cam.pitch)); let c = cos(vec2f(cam.yaw, cam.pitch));
  let q = vec3f(p.x, c.y*p.y + s.y*p.z, c.y*p.z - s.y*p.y); return vec3f(c.x*q.x - s.x*q.z, q.y, s.x*q.x + c.x*q.z);
}
`,T=`/** Stars that merged. mass: how many stars it is made of, 0 = swallowed; host: by whom, -1 = it is a black hole, -9 to -2 = just torn apart, waiting for the stars in it to come out; goal: number + 1 of the star it is about to fall into, 0 = none, -1 = being torn apart; orbit: the one it was born on (see calm).
spin: how it turns around itself, as angular momentum per mass, along its axis; angle: how far it has turned.
light, heavy: which part of it is hydrogen, helium, carbon, oxygen; neon, magnesium, silicon, iron. suns: how much of that there is, in masses of the sun, added up over the stars in it.
stage: 0 = nothing fuses, 1 to 6 = fuses hydrogen, helium, carbon, neon, oxygen, silicon, 7 = white dwarf, 8 = neutron star, 9 = cloud of gas; done: how much of that stage is over, 0 to 1; temp: of the surface, in kelvin, 0 = does not shine. */
struct Body { mass: f32, host: f32, goal: f32, orbit: f32, spin: vec3f, angle: f32, light: vec4f, heavy: vec4f, suns: f32, stage: f32, done: f32, temp: f32 }
fn hash(p: vec3f) -> f32 { let v = vec3u(vec3i(floor(p)) + 32768) * vec3u(1597334677u, 3812015801u, 2798796415u); let h = (v.x ^ v.y ^ v.z) * 1597334677u; return f32((h ^ (h >> 16u)) & 0xffffffu) / 16777215.; }
fn own(i: u32) -> f32 { return hash(vec3f(f32(i), 7., 3.)); }     // a number of its own for every star
fn size(mass: f32) -> f32 { return ${S} + ${ee*y} * (pow(mass, 1. / 3.) - 1.); }
/** The kind of thing star i is born as: 0 = star, 1 = gas giant, 2 = ice, 3 = rock, 4 = iron, 5 = carbon. */
fn kind(i: u32) -> i32 { let k = own(i + 60013u); return i32(k > .7) + i32(k > .8) + i32(k > .88) + i32(k > .95) + i32(k > .98); }
/** Its mass in suns. The big blue ones live in the disc, the old middle has only small ones left. */
fn birth(i: u32) -> f32 {
  let k = kind(i); let h = own(i); 
  switch k { case 1: { return .0003 * pow(40., h); } case 2: { return 1e-6 * pow(50., h); } case 3: { return 3e-7 * pow(50., h); } case 4: { return 5e-8 * pow(20., h); } case 5: { return 3e-6 * pow(5., h); } default: {} }   // from a third of Jupiter to 12 of them, up to Neptune, Mars to 5 earths, Mercury and smaller
  let blue = hash(vec3f(f32(i), 5., 9.)) < smoothstep(.12, .45, f32(i) / ${_}.); return select(.4 + .6 * h, 2.3 + 4. * h + select(0., 8., h > .985), blue);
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
  return (size(max(b.mass, 1.)) + ${S} * (.9 * h * h - .4)) * k; }
`,E=e=>`
struct P { pos: vec3f, rho: f32, vel: vec3f, heat: f32, acc: vec3f, du: f32 }
const R = ${.058*Math.cbrt(4096/e)};      // radius of a drawn ball, a bit more than the distance between particles
const FOCAL = ${C};
const DIST = f32(3);     // camera to centre
const SUN = vec3f(.48, .62, -.62);
${w}fn viewAt(cam: Cam, px: vec2f, z: f32) -> vec3f { let n = (px / cam.size * 2. - 1.) * vec2f(cam.size.x / cam.size.y, -1.) / FOCAL; return vec3f(n, 1.) * z; }
struct Full { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
@vertex fn full(@builtin(vertex_index) i: u32) -> Full { let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u)); return Full(vec4f(p.x * 2. - 1., 1. - p.y * 2., 0., 1.), p); }
`,ne=e=>E(e)+`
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
}`,D=e=>E(e)+`
/** dist: camera to what it looks at. That is the middle of the galaxy, or, the more pull there is, a star: on the way (part) from one to the next. */
struct Lens { cam: Cam, dist: f32, time: f32, start: f32, goal: f32, part: f32, pull: f32, hole: f32, exact: f32, pan: vec3f }   // hole: number of the heaviest black hole + 1, 0 = there is none; exact: 1 = speeds near it are what someone far away would measure
@group(0) @binding(0) var<uniform> lens: Lens;
@group(0) @binding(1) var<storage, read> q: array<P>;
@group(0) @binding(2) var<storage, read> made: array<vec4f>;   // w: radius of the star, 0 once another one has swallowed it, below 0 for a black hole: then it is the size of its shadow. After those, four for every star: how it is lit, see shine in main.ts
@group(0) @binding(3) var<storage, read> body_of: array<Body>;
@group(0) @binding(4) var<storage, read> paths: array<f32>;    // how light gets away from a black hole, see light.ts
const DOT = ${.0095*v**-.2};     // radius of the point of light that a star is from far away
struct V { @invariant @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) @interpolate(flat) color: vec3f, @location(2) @interpolate(flat) k: vec4f, @location(3) @interpolate(flat) who: u32 }
const NONE = V(vec4f(0, 0, -1, 1), vec2f(0), vec3f(0), vec4f(0), 0u);
${T}fn lookAt() -> vec3f { return mix(q[u32(lens.start)].pos, q[u32(lens.goal)].pos, lens.part) * lens.pull + lens.pan; }
fn seen(i: u32) -> vec3f { return turn(lens.cam, q[i].pos + q[i].acc - lookAt()) + vec3f(0, 0, lens.dist); }   // from the camera
const RS = 1. / 2.598;   // the edge of the hole is smaller than its shadow: light that comes closer than 3 / 2 * sqrt(3) times that falls in too
/** Middle of the shadow of black hole k. Light that goes along with its spin may pass closer, so the shadow sits a bit off to the other side. */
fn shade(k: u32) -> vec3f { let c = seen(k); let rg = -made[k].w * RS * .5; let s = turn(lens.cam, body_of[k].spin); let most = length(s) + 1e-20; let a = min(most / (rg * 5.+ 1e-20), 1.); return c + vec3f(-s.y, s.x, 0.) / most * 2. * rg * a; }
${d}
var<private> leaving: vec3f;   // the way the light sets out that reaches us, set by bent
/** Where a star seems to be when its light passes a black hole on the way. Light reaches us on two ways: around the near side and around the far side (second). It follows the exact paths of light.ts, but for stars very far behind a hole, where 4GM / (c^2 * distance) is as good. w: how much brighter that makes it. */
fn bent(o: vec3f, i: u32, second: bool) -> vec4f {
  leaving = -normalize(o); let none = vec4f(o, f32(!second)); if (lens.hole == 0.) { return none; } let k = u32(lens.hole) - 1u; if (k == i || made[k].w >= 0.) { return none; } let h = seen(k); if (h.z < .002) { return none; }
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
  if (lens.hole == 0.) { return 1.; } let k = u32(lens.hole) - 1u; if (k == i || made[k].w >= 0.) { return 1.; } let d = q[i].pos - q[k].pos; let r = max(length(d), 1e-4);
  let deep = sqrt(max(1. + made[k].w * RS / r, .0004)); var w = q[i].vel - q[k].vel; if (lens.exact > 0.) { w = (w + d / r * dot(w, d / r) * (1. / deep - 1.)) / deep; }   // what someone right there would measure
  var v = turn(lens.cam, w) / 5.; v *= min(1., .98 / (length(v) + 1e-20)); return deep * sqrt(1. - dot(v, v)) / (1. - dot(v, leaving));
}
/** One star. grow: how far it has turned from a point (0) into a ball (1). body: the ball, otherwise the light around it. */
fn star(v: u32, n: u32, body: bool) -> V {
  let second = n >= ${e}u; let i = n % ${e}u;
  let uv = vec2f(vec2u(v & 1u, v >> 1u)) * 2. - 1.; let hole = made[i].w < 0.; var real = seen(i); if (hole) { real = shade(i); }
  let wide = abs(made[i].w); if (wide < 2e-4 || real.z < .002 || (hole && !body) || (body && wide * ${x} < .5 * DOT * 1.3 * real.z)) { return NONE; }   // nothing to draw: before the costly part
  let way = bent(real, i, second); let o = way.xyz; if (o.z < .002 || way.w < .02) { return NONE; }
  let b = &body_of[i]; let shining = (*b).temp > 0.; let whole = min(1., wide / ${S*.12});
  let px = FOCAL * .5 * lens.cam.size.y; let far = smoothstep(.12, .45, f32(i) / ${e}.); let h = own(i); let arm = clamp(q[i].heat, 0., 1.); let clear = clamp(1. + q[i].heat, 0., 1.); let hot = max(q[i].heat - 1., 0.); let shift = shifted(i);
  let point = DOT * px / o.z; let most = DOT * px / ${x} * 1.3; let ball = wide * px / o.z; let gas = (*b).stage == 9.; let first = gas && (*b).light.z == 0.; let grow = select(smoothstep(.5 * most, 1.5 * most, ball), 0., gas);   // gas has no surface
  let there = smoothstep(.5, .53, o.z / lens.dist);                                                                                              // stars right in front of the camera are in the way
  let cold = glowing((*b).temp) * select(0., clamp(.8 * pow(weight(*b), .3), .5, 1.7), shining);   // a world that does not shine only glows when a crash heated it
  let glow = clamp(hot * shift, 0., 6.); let warm = mix(mix(cold, vec3f(1., .42, .10), min(glow * select(.3, 2., shining || gas), 1.)), vec3f(1., .88, .74), smoothstep(.8, 4., glow));     // rubbing heats: orange first, then white
  let tint = f32(!hole) * (1. + .5 * glow) * pow(min(shift, 1.6), 3.) * mix(warm * vec3f(1., .5, .2), warm, clamp(shift, 0., 1.));
  let grown = sqrt(clamp(way.w, .05, 4.)) * select(1., 1. + 8. * min(glow, 1.), gas); let size = grown * select(max(clamp(point, 1.5, max(most, 1.5)), ball * 3.4 * grow), ball + 1.5 / grown, body); if (there <= 0. || (body && grow <= 0.)) { return NONE; }
  let dot = ${v**-.45} * way.w * mix(select(mix(vec3f(1., .55, .20), vec3f(.20, .42, 1.), far) * (.22 + mix(.5, 1.7, far) * arm) * select(vec3f(1.), vec3f(.30, .16, .22), gas), vec3f(.022, .024, .042), first), tint * select(1.5, .16, gas), min(max(glow, abs(1. - shift) * 3.), 1.)) * min(1., point * point / 2.25) * whole * clear;                  // old gold middle, young blue arms. first: gas from the big bang that was in no star yet, clear: below 1 while it is one bright fog with everything around it
  let center = o.xy / o.z * px * 2. / lens.cam.size;
  return V(vec4f(center + uv * size * 2. / lens.cam.size, .002 / o.z, 1), uv * size / select(size, ball * grown, body), select(mix(dot, tint * .55, grow), tint, body) * select(there, 1., body), vec4f(size / (ball * grown), select(grow, grow * there, body), h, ball * grown), i);
}
@vertex fn light_vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> V { return star(v, i, false); }
@vertex fn body_vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> V { return star(v, i, true); }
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
}`,re=e=>E(e)+`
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
}`,O=e=>E(e)+`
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
}`,k=`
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
}`,ie=e=>E(e)+`
@group(0) @binding(0) var scene: texture_2d<f32>;
@group(0) @binding(1) var glow: texture_2d<f32>;
@group(0) @binding(2) var lin: sampler;
fn film(x: vec3f) -> vec3f { return clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), vec3f(0), vec3f(1)); }   // ACES curve, Narkowicz fit
@fragment fn print(f: Full) -> @location(0) vec4f {
  let c = mix(textureSampleLevel(scene, lin, f.uv, 0).rgb, textureSampleLevel(glow, lin, f.uv, 0).rgb, .14); let q = f.uv - .5;
  let grain = fract(sin(dot(f.pos.xy, vec2f(12.9898, 78.233))) * 43758.5453) - .5;                                           // hides banding in the dark
  return vec4f(pow(film(c * 1.15 * (1. - .7 * dot(q, q))), vec3f(1. / 2.2)) + grain / 255., 1);
}`,A=.529177210903,ae=1e-5,j=.0218,M=4*Math.PI,oe=e=>ae*Math.exp(e*j),se=e=>Math.log(e/ae)/j,N=Float64Array.from({length:700},(e,t)=>oe(t)),P=N.map(e=>e*e);function ce(e){let t=[];for(let[n,r]of[[1,0],[2,0],[2,1],[3,0],[3,1],[4,0],[3,2]]){let i=Math.min(e,2*(2*r+1));if(!i)break;t.push([n,r,i]),e-=i}return t}var le=(e,t,n,r)=>1-j*j/12*(t+2*P[r]*(e[r]-n));function ue(e,t,n,r,i){let a=t+.5,o=a*a;r[0]=N[0]**a,r[1]=N[1]**a;let s=0,c=le(e,o,n,0),l=le(e,o,n,1);for(let t=2;t<=i;t++){let i=le(e,o,n,t);if(i<.5||(r[t]=((12-10*l)*r[t-1]-c*r[t-2])/i,r[t]<0!=r[t-1]<0&&s++,Math.abs(r[t])>1e200))return s;c=l,l=i}return s}function de(e,t,n,r,i){let a=new Float64Array(700),o=n+.5,s=o*o,c=-i*i,l=.5;for(;l-c>1e-9*(1-c);){let r=(c+l)/2;ue(e,n,r,a,699)>t-n-1?l=r:c=r}let u=(c+l)/2,d=679;for(;d>20&&e[d]+.5*s/P[d]>u;)d--;ue(e,n,u,a,d);let f=a[d],p=699;for(;p>d+2&&P[p]*(e[p]-u)*j*j>1;)p--;a.fill(0,p),a[p]=1e-30,a[p-1]=1e-30*Math.exp(j*N[p]*Math.sqrt(2*Math.max(e[p]-u,0)));for(let t=p-1;t>d;t--)a[t-1]=((12-10*le(e,s,u,t))*a[t]-le(e,s,u,t+1)*a[t+1])/le(e,s,u,t-1);let m=f/a[d];for(let e=d;e<700;e++)a[e]*=m;let h=0;for(let e=0;e<700;e++)h+=a[e]*a[e]*P[e]*j;return{n:t,l:n,many:r,energy:u,u:a.map((e,t)=>e*Math.sqrt(N[t]/h))}}function et(e){if(e<1e-20)return[0,0];let t=-Math.cbrt(3*e/Math.PI),n=Math.cbrt(3/(M*e)),r=Math.sqrt(n),i=Math.log(n),a=1+1.0529*r+.3334*n;return n>=1?[.75*t-.1423/a,t-.1423/a*(1+7/6*1.0529*r+4/3*.3334*n)/a]:[.75*t+.0311*i-.048+.002*n*i-.0116*n,t+.0311*i-.048-.0311/3+2/3*.002*n*i+-.0084*n]}function tt(e){let t=new Float64Array(700),n=0,r=0;for(let r=0;r<700;r++){let i=M*e[r]*P[r]*N[r]*j;t[r]=(n+i/2)/N[r],n+=i}for(let n=699;n>=0;n--){let i=M*e[n]*P[n]*j;t[n]+=r+i/2,r+=i}return t}function nt(e){let t=ce(e),n=N.map(t=>-e/t*(e===1?1:.3+.7*Math.exp(-t*Math.cbrt(e)))),r=new Float64Array(700),i=0;for(let a=0;;a++){let o=t.map(([t,r,i])=>de(n,t,r,i,e)),s=new Float64Array(700);for(let e of o)for(let t=0;t<700;t++)s[t]+=e.many*e.u[t]*e.u[t]/(M*P[t]);if(e===1)return{orbitals:o,density:s,energy:o[0].energy};if(a)for(let e=0;e<700;e++)s[e]=.6*r[e]+.4*s[e];r=s;let c=tt(s),l=o.reduce((e,t)=>e+t.many*t.energy,0);for(let t=0;t<700;t++){let[r,i]=et(s[t]);l+=M*s[t]*P[t]*N[t]*j*(r-i-c[t]/2),n[t]=-e/N[t]+c[t]+i}let u=Math.abs(l-i);if(i=l,a>8&&u<1e-6*e*e||a===79)return{orbitals:o,density:s,energy:i}}}var rt=2048,it=.009648533,at=8617333e-11,ot=14.399645,st=27.211386,ct=[.4,.5,.6,.7,.8,.9,1,1.1,1.2,1.3,1.4,1.45,1.5,1.6,1.7,1.8,1.9,2,2.2,2.4,2.6,2.8,3,3.25,3.5,3.75,4,4.5,5,5.5,6,6.5,7,7.5,8,9],lt=[.8833797,.4767342,.2335374,.0808824,-.0174061,-.081221,-.1222757,-.1478998,-.1628393,-.1702791,-.172416,-.1719981,-.170796,-.1665271,-.1604057,-.1530238,-.1448185,-.1361176,-.1181599,-.1005076,-.083957,-.0689627,-.0557524,-.0418444,-.0307292,-.0221328,-.0156794,-.0075787,-.0035514,-.0016454,-7654e-7,-3619e-7,-176e-6,-891e-7,-473e-7,-153e-7],ut=[1.5341618,1.102866,.8359401,.6608692,.5410158,.4481513,.3783999,.3243455,.2812052,.2458316,.2161293,.202948,.1907004,.168605,.1492073,.1320592,.1168363,.1032927,.0804938,.0624393,.0481947,.0370118,.028277,.0200484,.0140949,.0098233,.0067847,.0031443,.0013942,5826e-7,2217e-7,697e-7,107e-7,-9e-6,-133e-7,-93e-7];function dt(e,t){let n=e.length,r=e.map(()=>0),i=e.map(()=>0);for(let a=1;a<n-1;a++){let n=(e[a]-e[a-1])/(e[a+1]-e[a-1]),o=n*r[a-1]+2;r[a]=(n-1)/o,i[a]=(6*((t[a+1]-t[a])/(e[a+1]-e[a])-(t[a]-t[a-1])/(e[a]-e[a-1]))/(e[a+1]-e[a-1])-n*i[a-1])/o}for(let e=n-2;e>=0;e--)r[e]=r[e]*r[e+1]+i[e];return i=>{let a=0;for(;a+2<n&&e[a+1]<i;)a++;let o=e[a+1]-e[a],s=(e[a+1]-i)/o,c=(i-e[a])/o;return s*t[a]+c*t[a+1]+((s*s*s-s)*r[a]+(c*c*c-c)*r[a+1])*o*o/6}}var en=dt(ct,ct.map((e,t)=>(lt[t]+ut[t])/2)),tn=dt(ct,ct.map((e,t)=>Math.log((ut[t]-lt[t])/2)));function nn(e){let t=e/A,n=(t>9?0:en(Math.max(t,.4)))+(t<.4?.8*(1/t-2.5):0),r=t<9?Math.exp(-((9/t-1)**2)):1;return st*(n-6.499/t**6*r)}function rn(e){return e>=6.5?0:-27.211386*Math.exp(tn(Math.max(e/A,.4)))*(e>4?Math.cos(Math.PI/2*(e-4)/2.5)**2:1)}function an(e,t,n){let r=e<1.28*t?Math.exp(-((1.28*t/e-1)**2)):1;return n*at/7.5*(6*Math.exp(13.5*(1-e/t))-13.5*(t/e)**6*r)}function on(e){let t=1/(1+.5*e);return t*Math.exp(-e*e-1.26551223+t*(1.00002368+t*(.37409196+t*(.09678418+t*(-.18628806+t*(.27886807+t*(-1.13520398+t*(1.48851587+t*(-.82215223+t*.17087277)))))))))}function sn(e,t,n,r){if(e>=n)return 0;let i=on(r*n)/n,a=i/n+2*r/Math.sqrt(Math.PI)*Math.exp(-r*r*n*n)/n;return ot*t*(on(r*e)/e-i+a*(e-n))}var cn=[[-.945,1.8215,.138,90.61],[.945,.894,.04,29.05],[1.89,.7204,.023,49.3]];function ln(e,t,n){let r=cn[e][2]+cn[t][2];return .0433641*r*Math.exp((cn[e][1]+cn[t][1]-n)/r)-cn[e][3]*cn[t][3]*.0103643/n**6}var un=[[4.15,6.46],[2.967,10.95],[3.9,50],[3.5,50],[3.087,42.25],[3.89,610],[4.2,200],[3.6,200]],dn=[3,5,6];function er({law:e,sorts:t,end:n,blur:r,charge:i},a,o){let s=t[a],c=t[o],l=Math.min(s,c);return e===2?e=>e<3.4?(e-3.4)**2*(1.2371147-.3592185*e-.0385607*e*e):0:e===3?e=>{let t=(3.41/e)**6,n=Math.min(1,Math.max(0,(e-2.6)/.5));return .00956*(t*t-t)*n*n*(3-2*n)}:e===4?a&&o?e=>sn(e,.5564**2*(a===2?-2:1)*(o===2?-2:1),n,.15):e=>{let t=(3.1589/e)**6;return a||o?0:.032124*(t*t-t)}:t===dn?e=>sn(e,cn[a][0]*cn[o][0],n,.2)+ln(a,o,e)+(e<1.2?120*(1.2-e)**2:0):l>=8?e=>ot*i*i/e*Math.exp(-e/r):s>=8||c>=8?e=>an(e,un[l][0]*.7,un[l][1])-ot*.33/(e*e+1.5)**2:e=>an(e,(un[s][0]+un[c][0])/2,Math.sqrt(un[s][1]*un[c][1]))}var tr=e=>e<3.569745?(e-3.569745)**2+1.8*(e-3.569745)**3/3.569745:0;function nr(e){let{law:t,end:n}=e,r=e.sorts.length,i=new Float32Array((r*r+2)*2049*2),a=n*1e-6,o=t===4?.5:t===1?.1:n<1?.002:.4,s=(e,t,r=0,s=0)=>{for(let c=0;c<rt;c++){let l=Math.max(n*(c/rt)**2,o),u=t(l)-r-s*(l-n),d=(t(l+a)-t(l-a))/2/a-s;for(let t of e){let e=(t*2049+c)*2;i[e]=u,i[e+1]=d}}};for(let i=0;i<r;i++)for(let o=i;o<r;o++)if(t!==1||i||o){let t=er(e,i,o);s([...new Set([i*r+o,o*r+i])],t,t(n),(t(n)-t(n-a))/a)}return t===2&&s([r*r],tr),t===1&&(s([r*r],nn,nn(n)),s([r*r+1],rn)),i}var rr=9e3,ir=8,ar=9,or=11,sr=12,cr=13,lr=4.5,ur=.1,dr=[1,2,6,8,10,12,14,26],ei=[1,4,12,16,20,24,28,56],ti=[`Hydrogen`,`Helium`,`Carbon`,`Oxygen`,`Neon`,`Magnesium`,`Silicon`,`Iron`],ni=[[.34,.6,1],[1,.72,.26],[.42,.62,.7],[1,.26,.18],[.8,.4,1],[.36,1,.36],[1,.7,.34],[1,.46,.16],[.34,.6,1],[.34,.6,1],[.14,.26,1]],ri=[13.598,24.587,11.26,13.618,21.565,7.646,8.152,7.902],ii=1e-5,F=()=>Math.random(),ai=e=>Math.hypot(...e),oi=(e,t,n)=>Math.min(n,Math.max(t,e)),si=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],I=e=>[e(0),e(1),e(2)];function ci(e,t,n,r=[0,0,0],i=F()){e.push(...t,n,...r,i)}function li(e){let t=2*F()-1,n=2*Math.PI*F(),r=Math.sqrt(1-t*t);return[e*r*Math.cos(n),e*t,e*r*Math.sin(n)]}function ui(e,t,n){let r=24146e17*t**1.5*Math.exp(-e/(at*t))/n;return r>1e9?1:(-r+Math.sqrt(r*r+4*r))/2}function di(e,t,n){let r=t+n,i=Array.from({length:r},()=>li(2*F()));for(let e=0;e<300;e++)for(let e=0;e<r;e++){let t=I(t=>i[e][t]*.985);for(let n of i)if(n!==i[e]){let e=t[0]-n[0],r=t[1]-n[1],i=t[2]-n[2],a=Math.sqrt(e*e+r*r+i*i)+1e-9,o=(1.7-a)/a*.5;o>0&&(t[0]+=e*o,t[1]+=r*o,t[2]+=i*o)}i[e]=t}for(let n=0;n<r;n++)ci(e,I(e=>i[n][e]*ii),r===1||Math.floor((n+1)*t/r)>Math.floor(n*t/r)?sr:cr);for(;e.length<480;)e.push(0)}var ea=e=>Math.max(1.2*Math.cbrt(ei[e]),1)*ii*3.4;function ta(e,t,n){let r=1400,i=Math.cbrt(r/n)*1e10,a=e.reduce((e,t)=>e+t),o=e.indexOf(Math.max(...e)),s=ui(ri[o],t,n),c=e[0]>0?function(e,t){let n=2658721568e17*e**1.5*Math.exp(-4.478/(at*e))*175.2/e/t;return n>1e9?0:1-(-n+Math.sqrt(n*n+8*n))/4}(t,n):0,l=[],u=[];di(l,dr[o],ei[o]-dr[o]);let d=()=>I(()=>(F()-.5)*i),f=o===0&&s>.5?11:o===0&&c>.5?ir:o,p=!1;for(let i=0;i<r;i++){let r=o,s=[0,0,0];if(i){let t=F()*a;for(r=0;r<7&&t>=e[r];)t-=e[r++]}if(i)for(let e=0;e<20&&(s=d(),u.some(e=>Math.abs(s[0]-e[0])<4&&Math.abs(s[1]-e[1])<4&&Math.abs(s[2]-e[2])<4));e++);u.push(s);let m=r===0&&(i?F()<c:f===ir),h=l.length;if(ci(l,s,0),m){let e=li(.742);ci(l,I(t=>s[t]+e[t]),0);continue}let g=i?F()<ui(ri[r],t,n):f===11;g&&r===0&&(p=!0),l[h+3]=g&&r===0?or:r,g&&ci(l,d(),10,li(4*Math.sqrt(at*t*it)))}return{name:s>.5?`${ti[o]} plasma`:f===ir?`Hydrogen molecules`:`${ti[o]} gas`,sites:new Float32Array(l),wide:i,reach:i/2,shake:0,focus:f,from:i*.42,atom:3.4,core:ea(o),body:7e8,tint:[1,.8,.5],haze:0,lone:o===0,packed:!1,law:+(e[0]>0),box:[i,i,i],heat:t,tick:.25,fastest:1500,middle:0,wild:0,charge:1,blur:p?Math.sqrt(at*t/(8*Math.PI*14.4*n*1e-30)):0}}function na(e,t,n,r,i,a,o){let s=Math.min(...r)/2;return{name:e,sites:new Float32Array(t),wide:0,reach:s,shake:0,focus:n,from:s*.75,atom:3.4,core:ea(n),body:6e6,tint:[.5,.5,.5],haze:0,lone:!1,packed:!0,law:a,box:r,heat:i,tick:1,fastest:250,middle:o,wild:0,blur:0,charge:1}}function ra(e,t,n,r,i,a){let o=n[0][1],s=[],c=r.map(e=>Math.floor(e/2)),l=0;di(s,dr[o],ei[o]-dr[o]);for(let e=0;e<r[0];e++)for(let i=0;i<r[1];i++)for(let a=0;a<r[2];a++){let r=[e-c[0],i-c[1],a-c[2]];r[0]||r[1]||r[2]||(l=s.length/8-60);for(let[e,i]of n)ci(s,I(i=>(r[i]+e[i]-n[0][0][i])*t[i]),i)}return na(e,s,o,I(e=>t[e]*r[e]),i,a,l)}var ia=(e,t,n)=>I(r=>{let i=e[r]-t[r];return i-n[r]*Math.round(i/n[r])});function aa(e){let t=[4.52,7.829,7.36],n=[7,4,4],r=I(e=>t[e]*n[e]),i=[],a=[],o=[[0,.3333,.0625],[.5,.8333,.0625],[0,.6667,.9375],[.5,.1667,.9375],[0,.3333,.4375],[.5,.8333,.4375],[0,.6667,.5625],[.5,.1667,.5625]];for(let e=0;e<n[0];e++)for(let r=0;r<n[1];r++)for(let a=0;a<n[2];a++)for(let n of o)i.push([(e+n[0])*t[0],(r+n[1]-.3333)*t[1],(a+n[2]-.0625)*t[2]]);let s=i.map((e,t)=>i.flatMap((n,i)=>t!==i&&ai(ia(e,n,r))<3?[i]:[])),c=i.map(()=>[]);for(let e=0;e<i.length;e++)for(let t=e;s[t].length;){let[e]=s[t].splice(Math.floor(F()*s[t].length)%s[t].length,1);s[e].splice(s[e].indexOf(t),1);let n=ia(i[e],i[t],r);c[t].push(I(e=>n[e]*.96/2.76)),t=e}return di(a,8,8),i.forEach((e,t)=>{ci(a,e,3);for(let n of c[t])ci(a,I(t=>e[t]+n[t]),0)}),{...na(`Ice`,a,3,r,e,4,0),tick:.5,fastest:150}}function oa(e,t,n){let r=[],i=1331,a=Math.cbrt(i/n)*1e10,o=a/11;di(r,8,8);for(let e=0;e<i;e++){let t=[e%11,Math.floor(e/11)%11,Math.floor(e/11/11)],n=I(e=>(t[e]-5)*o+(F()-.5)*o*.1);e===665&&(n=[0,0,0]);let i=F(),a=li(1),s=si(a,li(1)),c=ai(s);ci(r,n,3,[0,0,0],i),ci(r,I(e=>n[e]+a[e]*.942),0),ci(r,I(e=>n[e]+.942*(a[e]*-.29904+s[e]/c*.95424)),0)}let s=n>1e28;return{...na(e,r,3,[a,a,a],t,4,1995),wide:a,reach:a/2,from:a*.42,tint:[.2,.4,.8],packed:s,tick:.5,fastest:s?200:1500}}function sa(e,t){let n=Array.from({length:8},(t,n)=>e[8+n]),r=e[17],i=e[19],a=Math.max(e[16]/Math.max(e[0],1)**(2/3),1e-9),o=n.map((e,t)=>e/ei[t]);if(r===8){let e=Array(480).fill(0);for(let t=-5;t<6;t++)for(let n=-5;n<6;n++)for(let r=-5;r<6;r++){let i=[t,n,r],a=I(e=>(i[e]*1.9+(t||n||r?(F()-.5)*.7:0))*ii);ai(a)<10*ii&&ci(e,a,F()<.05?sr:cr)}return{name:`Neutrons side by side`,sites:new Float32Array(e),wide:0,reach:1,shake:.2*ii,focus:11,from:13*ii,atom:11*ii,core:7*ii,body:12e3,tint:[.6,.75,1],haze:0,lone:!1,packed:!1,law:9,box:[1,1,1],heat:0,tick:0,fastest:0,middle:0,wild:0,blur:0,charge:0}}if(r===7){let e=n[3]>n[2]?3:2,t=ra(`${ti[e]} nuclei in a sea of electrons`,[.0342,.0342,.0342],[[[0,0,0],e],[[.5,.5,.5],e]],[14,14,14],1e6,0);for(let e=483;e<t.sites.length;e+=8)t.sites[e]=or;return{...t,focus:11,from:.2,atom:.05,body:7e6,tint:[.7,.82,1],haze:.35,packed:!1,tick:3e-4,fastest:.05,blur:.043,charge:dr[e]}}if(i>0||r===9)return{...ta(o,i>0?i:100,i>0?1e23:1e21),body:i>0?7e8*a**.8:1e17,tint:i>0?[-i,0,0]:[.2,.1,.14]};let s=Math.max(t,20),c=Math.max(n[3]-.916*(n[5]+n[6]),0),l=Math.min(n[0]*9,c*1.125),u=64e5*(a/3e-6)**.27,d=1e5/(1380649e-29*s);if(n[0]+n[1]-l/9>.5)return{...ta([o[0],o[1],0,0,0,0,0,0],s,d),body:7e7,tint:[.8,.6,.4]};if(l>.15)return{...s<273?aa(s):s<373?oa(`Water`,s,334e26):oa(`Steam`,s,d),body:u,tint:s<273?[.75,.85,.95]:[.1,.3,.7]};let f=(n[5]+n[6])*1.916;if(n[2]>f&&n[2]>n[7])return{...ra(`Graphite`,[2.529,4.38,6.76],[[0,0,0],[.5,.5,0],[0,.3333,0],[.5,.8333,0],[0,.3333,.5],[.5,.8333,.5],[0,.6667,.5],[.5,.1667,.5]].map(e=>[e,2]),[16,9,6],s,3),body:u,tint:[.12,.12,.13],tick:.7,fastest:120};if(n[7]>f){let e=s>1811,t=2.8665*(1+13e-6*s)*(e?1.012:1);return{...ra(e?`Molten iron`:`Iron`,[t,t,t],[[[0,0,0],7],[[.5,.5,.5],7]],[14,14,14],s,2),wild:e?7e3:0,tick:2,body:u,tint:[.42,.24,.16]}}let p=s>1830,m=3.455*(1+1e-5*s)*(p?1.04:1);return{...ra(p?`Molten rock, MgSiO3`:`Rock, MgSiO3`,[m,m,m],[[[.5,.5,.5],6],[[0,0,0],5],[[.5,.5,0],3],[[.5,0,.5],3],[[0,.5,.5],3]],[10,10,10],s,0),wild:p?6e3:0,body:u,tint:[.5,.42,.34]}}var ca=e=>(e/255)**2*lr;function la(e,t){let n=e.map(()=>[0,0]),r=0;for(let i=0;i<220;i++){let a=1e-4*Math.exp(i*.055),o=a-r,s=(a+r)/2,c=t*t+s*s,l=Math.max(se(Math.sqrt(c)),1),u=Math.floor(l);if(r=a,u+1>=700)break;for(let r=0;r<n.length;r++){let i=e[r].u,a=i[u]*(1-l+u)+i[u+1]*(l-u),s=2*o*a*a/(4*Math.PI*c);n[r][0]+=s,n[r][1]+=s*t*t/c}}return n}function ua(e){let t=new Float32Array(2048),n=ni[e],r=A*A,i,a=1,o=0;if(e>=ir){let t=e===ar?1.568:.35,n=Float64Array.from({length:700},(n,r)=>oe(r)*(e===ir?2*1.104**1.5*Math.exp(-1.104*oe(r)):Math.sqrt(4*Math.PI*(t/Math.PI)**1.5*Math.exp(-t*oe(r)**2))));a=e===ir?.8365:e===ar?.327:1,i=[{n:1,l:0,many:1,energy:0,u:n}]}else i=nt(dr[e]).orbitals;let s=Math.max(...i.map(e=>e.n));for(let e=0;e<700;e++)i.reduce((t,n)=>t+n.many*a*n.u[e]**2,0)/(4*Math.PI*oe(e)**2)>ur&&(o=oe(e)*A);for(let e=0;e<256;e++){let c=[0,0,0],l=0,u=0,d=0;for(let[t,[o,f]]of la(i,ca(e)/A).entries()){let e=i[t],p=o*e.many*a/r,m=1-.75**((s-e.n)*1.6);l+=p;for(let e=0;e<3;e++)c[e]+=p*(n[e]+(1-n[e])*m);e.l===1&&e.n===s&&(u=3*f/r,d=3*(o-f)/r)}t.set([...c.map(e=>e/Math.max(l,1e-30)),l,u,d,o],e*8)}return t}var da=.3,eo=.66;function to(e,t){let n=[e.body*1e10,e.from,e.atom,e.core],r=[0,da,eo,1],i=t<.3?0:t<.66?1:2;return n[i]*(n[i+1]/n[i])**oi((t-r[i])/(r[i+1]-r[i]),0,1)}function no(e){let[t,n]=[[94607e11,`light years`],[1e3,`km`],[1,`m`],[.001,`mm`],[1e-6,`micrometres`],[1e-9,`nanometres`],[1e-12,`picometres`]].find(([t])=>e>=.95*t)??[1e-15,`femtometres`],r=e/t,i=10**Math.floor(Math.log10(r)),a=r<1?Math.round(r*10)/10:Math.round(r<10?r:Math.round(r/i)*i);return a===1?`1 ${n.replace(`metres`,`metre`).replace(`years`,`year`)}`:`${a<1?a.toFixed(1):a<1e6?a.toLocaleString(`en`):a<1e9?`${Math.floor(a/1e6)} million`:`${Math.floor(a/1e9)} billion`} ${n}`}function ro(e,t,n,r){let i=e.body<1e5||t<.61||e.focus>=11&&t<.85?e.name:t<.85?`${ti[e.focus>=8?0:e.focus]} atom, its electron cloud`:e.lone?`One proton`:`Protons and neutrons`;if(r<=0||t<.3||t>.85)return`${i} · ${no(n)} across`;let a=1e15/r,[o,s]=a<95e10?[a/1e9,`billion`]:a<95e13?[a/1e12,`trillion`]:[a/1e15,`quadrillion`],c=10**Math.floor(Math.log10(o));return`${i} · ${no(n)} across · ${Math.round(Math.round(o/c)*c)} ${s} times slower`}var io=rr-60,ao=150,oo=32e5,so=[1.008,4.0026,12.011,15.999,20.18,24.305,28.0855,55.845,1,1,1,1.00728],co=`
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
${w}
fn near(d: vec3f) -> vec3f { return d - w.box * round(d / w.box); }
/** A row of table k at distance r: energy, slope. */
fn look(k: i32, r: f32) -> vec2f { let x = sqrt(r / w.end) * ${rt}.; let i = min(i32(x), ${rt-1}); let c = k * ${rt+1} + i; return mix(t[c], t[c + 1], x - f32(i)); }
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
  acc[i] = vec4f(f * ${it} * per(s), e);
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
  acc[i] = vec4f((F[0] + M * MID) * ${it} * per(0), e); for (var k = 1; k < 3; k++) { acc[i + u32(k)] = vec4f((F[k] + M * ((1. - MID) / 2.)) * ${it} * per(1), 0.); }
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
  let far = length(o.xy / z * ${C} - vec2f(h.x, h.y)); let k = (1. - smoothstep(.1 * h.wide, .25 * h.wide, far)) * (1. - smoothstep(.3, .8, abs(o.z) / h.dist)); if (k <= 0.) { return; }
  var v = vec3f(h.vx, h.vy, 0.) * z / ${C}; let top = sqrt(h.top * per(i32(pos[i].w))); let fast = length(v); if (fast > top) { v *= top / fast; } v = turnBack(h.cam, v); vel[i] += vec4f((v - vel[i].xyz) * k * .5, 0.);
}
@compute @workgroup_size(1) fn aim() { let to = pos[u32(w.middle)].xyz; let c = centre[0].xyz; centre[0] = vec4f(select(near(c + near(to - c) * w.follow), to, w.follow >= 1.), 0.); }
/** Where everything is, seen from the camera's atom, and which part of a bond it has. After the atoms the bonds: in the middle of two, once per pair. */
@compute @workgroup_size(64) fn show(@builtin(global_invocation_id) id: vec3u) {
  let n = u32(w.many); let i = id.x; if (i >= n) { return; } let p = near(pos[i].xyz - centre[0].xyz); let mate = select(0., max(own[i].w, 0.), w.law == 1. && pos[i].w == 0.); shown[i] = vec4f(p, fract(mate));
  let j = u32(mate); shown[n + i] = select(vec4f(0.), vec4f(p + near(pos[j].xyz - pos[i].xyz) * .5, fract(mate)), mate > 0. && i < j);
}`,lo=()=>Math.sqrt(-2*Math.log(Math.max(Math.random(),1e-12)))*Math.cos(2*Math.PI*Math.random()),uo=(e,t)=>so[t]*(e.charge>1?2*e.charge:1);async function es(e){let t=n(e,`atoms`,co),r=Math.max(256,e.limits.minUniformBufferOffsetAlignment),i=t=>e.createBuffer({size:t*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC}),a=t=>e.createBuffer({size:t,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),o=a(151*r),s=a(48),[c,l,u,d]=[4,4,4,4].map(e=>i(io*e)),f=i(oo),p=i(83*(rt+1)*2),m=i(4),h=i(io*8),g=[o,c,l,u,d,f,p,m,h,s],_=e=>e===o||e===s,v=e.createBindGroupLayout({entries:g.map((e,t)=>({binding:t,visibility:GPUShaderStage.COMPUTE,buffer:{type:_(e)?`uniform`:`storage`,hasDynamicOffset:e===o}}))}),y=e.createPipelineLayout({bindGroupLayouts:[v]}),b=e.createBindGroup({layout:v,entries:g.map((e,t)=>({binding:t,resource:{buffer:e,size:e===o?128:void 0}}))}),[x,S,ee,te,C,w,T,E,ne]=await Promise.all([`neighbours`,`crowd`,`share`,`force`,`molecule`,`go`,`stir`,`aim`,`show`].map(n=>e.createComputePipelineAsync({layout:y,compute:{module:t,entryPoint:n}}))),D=new Float32Array(32),re=new Float32Array(o.size/4),O=0,k=9,ie=0,A=1,ae=1,j=0,M=1,oe=1,se=1,N=0,P=0,ce=1;return{load:function(t){if(k=t.law,O=k===9?0:t.sites.length/8-60,ie=P=0,!O)return;let n=t.packed&&k===0,r=n?dn:k===4?[3,0,0]:k===1?[0]:[],i=new Float32Array(O*4),a=new Float32Array(O*4),o=new Float32Array(O*4);M=1e3;for(let e=0;e<O;e++){let n=t.sites.subarray((e+60)*8),o=n[3],s=o===10,c=Math.sqrt(at*t.heat*it/uo(t,o));!s&&!r.includes(o)&&r.push(o),i.set([n[0],n[1],n[2],s?-1:r.indexOf(o)],e*4),M=Math.min(M,uo(t,o)),a.set(s?[n[4],n[5],n[6],e%2]:[lo()*c,lo()*c,lo()*c,e%2],e*4)}if(k===1)for(let e=1;e<O;e++){let t=e*4-4,n=e*4;!i[t+3]&&!i[n+3]&&Math.hypot(i[n]-i[t],i[n+1]-i[t+1],i[n+2]-i[t+2])<1&&(a[t+3]=2,a[n+3]=3,o[t+1]=o[n+1]=100)}let s=Math.min(...t.box);ae=k===1?t.blur>0?Math.min(25,t.box[0]/3):6.5:k===2?3.57:k===4?8.5:k===3||n?8:t.charge>1?.11:9,A=t.tick,oe=Math.max(t.heat,1),j=Math.sqrt(at*t.heat*it/M),se=Math.cbrt(t.box[0]*t.box[1]*t.box[2]/O),N=s/2-ae,D.set([...t.box,O,ae,0,Math.min(Math.floor(oo/O),2e3),r.length,k,A,1,0,0,t.middle,1,111111,.817,1.828905,0,0]),r.forEach((e,n)=>{D[20+n]=1/uo(t,e)});let f=(t,n)=>e.queue.writeBuffer(t,0,n);f(c,i),f(l,a),f(d,o),f(u,new Float32Array(O*4)),f(m,i.slice(t.middle*4,t.middle*4+4)),f(p,nr({law:k,sorts:r,end:ae,blur:Math.max(t.blur,.001),charge:t.charge}))},run:function(t,n,i,a,c,l){if(!O)return;let u=Math.min(Math.floor(n/A*.9999)+1,ao),d=Math.min(n/u,A),f=k===4?2:0;l?P=Math.sqrt(l[9]/M):P*=Math.exp(-n/Math.max(a,1));let p=2*Math.max(4.5*j*Math.sqrt(Math.max(i,oe)/oe),P)*Math.max(d,A*.01),m=Math.cbrt(.85*D[6]*(k===4?3:1)*3/4/Math.PI)*se-ae-f,h=Math.min(N,m,se<ae/2?.12*ae+2*p:1e9),g=Math.max(Math.floor(h/p),1),_=ae+Math.min(p*Math.min(g,u)*1.1,h)+f;D[5]=_*_,D[9]=d,D[10]=a>0?Math.exp(-d/a):1,D[11]=at*i*it,D[14]=c,D[18]=ie<200*A&&k!==1?.012*se:0;for(let e=0;e<u;e++)ce=(ce+1)%1e6,D[12]=ce,re.set(D,e*r/4);e.queue.writeBuffer(o,0,re,0,u*r/4),l&&e.queue.writeBuffer(s,0,new Float32Array(l));let v=t.beginComputePass(),y=(e,t=O)=>{v.setPipeline(e),v.dispatchWorkgroups(Math.ceil(t/64))};v.setBindGroup(0,b,[0]),l&&y(T);for(let e=0;e<u;e++)v.setBindGroup(0,b,[e*r]),e%g===0&&y(x),(k===1||k===2)&&y(S),k===1&&y(ee),k===4?y(C,O/3):y(te),y(w);y(E,1),y(ne),v.end(),ie+=u*d},shown:h}}var ts=11,ns=`
/** dist: of the camera, in angstrom; cover: how much of the stars is hidden; wide, reach, shake: see Matter; rush: how far the surface has come; veil: how much of it is there; show: the same for the atoms;
haze: evenly spread electrons; focus: the cloud in the middle; close: 1 when the nucleus has a size on the screen; size: radius of a proton; tight: 1 where atoms touch; balls: how much of an atom is still a ball there and not a cloud; alone: 1 in a gas of atoms; live: 1 when the atoms move by their forces, then \`now\` says where they are (see show in atoms.ts); many: atoms; middle: the one the camera is at; mates: 1 = hydrogen that can share its electrons. */
struct Deep { cam: Cam, dist: f32, time: f32, cover: f32, wide: f32, reach: f32, shake: f32, rush: f32, veil: f32, tint: vec3f, show: f32, haze: f32, focus: f32, close: f32, size: f32, tight: f32, balls: f32, alone: f32, live: f32, many: f32, middle: f32, mates: f32, spare: f32 }
struct Site { pos: vec3f, what: f32, vel: vec3f, luck: f32 }
@group(0) @binding(0) var<uniform> d: Deep;
@group(0) @binding(1) var<storage, read> sites: array<Site>;
@group(0) @binding(2) var<storage, read> clouds: array<vec4f>;
@group(0) @binding(3) var<storage, read> now: array<vec4f>;
${w}${T}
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
  let x = clamp(sqrt(far / ${lr}), 0., 1.) * 255.; let i = min(i32(x), 254); let f = x - f32(i); let c = (kind * 256 + i) * 2;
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
  let px = ${C} * .5 * d.cam.size.y; let ball = select(select(${lr}, 2.6, d.tight > 0.), 0., what == 11) * px / o.z; let least = select(select(1.9, 2.2, what == 11), 1.3, what == 10); let size = max(ball, least * 1.6);
  let w = cut * d.show * select(1., here.w, bond) * (1. - smoothstep(.75, 1., length(p) / d.reach)) * smoothstep(.06, .5, o.z / d.dist) * select(exp(-max(o.z / d.dist - 1., 0.) * 1.6), min(1., d.dist / o.z * 1.2), d.tight == 0. && d.wide > 0.); if (w < .003) { return NOWHERE; }
  let bright = row(i32(min(d.focus, 9.)), d.dist * ${.3/C}).sum + .02;   // the eye gets used to how dense it is where one looks: otherwise the outside would be black or the inside white
  let uv = corner(v); let axis = turn(d.cam, normalize(vec3f(sin(s.luck * 40.), .6, cos(s.luck * 40.))));
  var odd = 0.; if (d.alone > 0.) { if (what == 2 || what == 6) { odd = -1.; } else if (what == 3) { odd = 1.; } }   // alone, carbon and silicon miss an electron along one axis and oxygen has one more there (Hund)
  return Seen(vec4f((o.xy / o.z * px + uv * size) * 2. / d.cam.size, .5, 1.), uv, vec4f(w, bright, size / max(ball, 1e-6), select(1., .25, what == 10)), vec4f(axis, odd), what, 1. - smoothstep(2., 9., ball), mate);
}
@fragment fn cloud(f: Seen) -> @location(0) vec4f {
  let r = length(f.uv); if (r > 1.) { discard; } let kind = min(f.what, 10); let l = f.light; let spot = (1. - r * r) * (1. - r * r); if (f.what == 11) { return vec4f(vec3f(1., .62, .42) * spot * l.x * 1.4, 0.); }
  let c = row(kind, r * l.z * select(${lr}, 2.6, d.tight > 0.)); var sum = c.sum; if (f.mate > 0.) { sum = mix(sum, row(8, r * l.z * ${lr}).sum, f.mate); }
  if (f.lobe.w != 0.) { let along = dot(f.lobe.xy, f.uv / max(r, 1e-4)); sum = max(sum + f.lobe.w * (along * along * c.wide + f.lobe.z * f.lobe.z * c.along - (c.wide + c.along) / 3.), 0.); }
  let edge = 1. - smoothstep(.4, 1., r * l.z); let light = min(pow(sum / l.y, .8), 5.) * edge * select(.34, .2, d.tight > 0.); let far = row(kind, .4).color * spot * .9;
  return vec4f(mix(c.color * light * mix(1., .015, d.close), far, f.point) * l.x * l.w, 0.);
}
/** Atoms that touch, and the nucleus: from far a dot, then its protons (warm) and neutrons (cool). None of these are solid balls either, but they have about this size. */
struct Grain { @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) @interpolate(flat) color: vec3f, @location(2) @interpolate(flat) light: f32 }
@vertex fn grain_vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) n: u32) -> Grain {
  let s = sites[n]; let what = i32(s.what); let none = Grain(vec4f(0., 0., -1., 1.), vec2f(0.), vec3f(0.), 0.); let px = ${C} * .5 * d.cam.size.y; let uv = corner(v);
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
}`,rs=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},is=(e,t)=>as(e,t).catch(e=>{console.error(e)});async function as(e,t){let r=es(e),i=n(e,`deep`,ns),a=t=>e.createBuffer({size:t*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),o=e.createBuffer({size:112,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),s=a(rr*8),c=a(22528),l=GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,u=e.createBindGroupLayout({entries:[0,1,2,3].map(e=>({binding:e,visibility:e%2?GPUShaderStage.VERTEX:l,buffer:{type:e?`read-only-storage`:`uniform`}}))}),d=e.createPipelineLayout({bindGroupLayouts:[u]}),f=(n,r,a=!1)=>e.createRenderPipelineAsync({layout:d,vertex:{module:i,entryPoint:n+`_vertex`},fragment:{module:i,entryPoint:n,targets:[{format:t,blend:{color:{srcFactor:`one`,dstFactor:r},alpha:{srcFactor:`one`,dstFactor:r}}}]},primitive:{topology:n===`veil`?`triangle-list`:`triangle-strip`},depthStencil:{format:`depth32float`,depthCompare:a?`greater`:`always`,depthWriteEnabled:a}}),[p,m,h]=await Promise.all([f(`veil`,`one-minus-src-alpha`),f(`grain`,`zero`,!0),f(`cloud`,`one`)]),g=await r;return{atoms:g,look:o,sites:s,clouds:c,veil:p,grain:m,cloud:h,group:e.createBindGroup({layout:u,entries:[o,s,c,g.shown].map((e,t)=>({binding:t,resource:{buffer:e}}))})}}var os=.674,ss=.315,cs=.811,ls=2.7255,us=9209e-8,ds=.6849079100000001,ec=31557600,tc=30857e18,nc=os*1e5/tc*ec,rc=2.081,ic=1.2,ac=1/3,oc=1.686,sc=[[1e-6,63e11],[12e-7,58e11],[194e-7,18e11],[58e-6,116e10],[.001,31e10],[.01,998e8],[.1,315e8],[1,1003e7],[10,3335e6],[30,2061e6],[100,1249e6],[180,969e6],[300,766e6],[1e3,422e6]],cc=1400,lc=-20,uc=e=>Math.sqrt(us/e**4+ss/e**3+ds),dc=(e,t,n)=>{let r=Math.exp(e),i=uc(r)**2;return 1.5*ss/r**3/i*t-(2-(4*us/r**4+3*ss/r**3)/(2*i))*n},el=(e,t,n)=>({a:e.a*(t.a/e.a)**n,time:e.time+(t.time-e.time)*n,tau:e.tau+(t.tau-e.tau)*n,grown:e.grown+(t.grown-e.grown)*n,ball:e.ball+(t.ball-e.ball)*n});function tl({rows:e},t){let n=Math.log(t),r=0,i=1399;if(n<=e[0].time)return{...e[0],a:e[0].a*Math.exp((n-e[0].time)/2),time:n};for(;i-r>1;){let t=r+i>>1;e[t].time<=n?r=t:i=t}return el(e[r],e[i],Math.min((n-e[r].time)/(e[i].time-e[r].time),1))}function nl(e,t){let n=t*ec;if(n>=1e3)return ls/tl(e,t).a;let r=0;for(;r+2<sc.length&&n>sc[r+1][0];)r++;let[i,a]=[sc[r],sc[r+1]];return i[1]*(a[1]/i[1])**(Math.log(n/i[0])/Math.log(a[0]/i[0]))}function rl(e){let t=e/(ss*os*Math.exp(-.0493*(1+Math.sqrt(2*os)/ss)));return Math.log(1+2.34*t)/(2.34*t)*(1+3.89*t+(16.1*t)**2+(5.46*t)**3+(6.71*t)**4)**-.25}var il=e=>e**3.965*rl(e)**2;function al(e){let t=1200,n=0;for(let r=0;r<t;r++){let i=10**(-4+7*(r+.5)/t),a=i*e,o=a<.01?1:3*(Math.sin(a)-a*Math.cos(a))/a**3;n+=il(i)*o*o*7*Math.LN10/t}return Math.sqrt(n)}var ol=()=>cs/al(8);function sl(e){let t=Math.PI/ic,n=Math.PI/Math.cbrt(4.18879*ic**3/_),r=Math.log(n/t)/e,i=ol();return Array.from({length:e},(e,n)=>{let a=t*Math.exp((n+Math.random())*r);return{k:a,push:i*Math.sqrt(2*il(a*ic/rc/os)*r)/a,at:Math.random()*2*Math.PI}})}var cl=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],ll=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]},ul=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2832*Math.random()),dl=.97,eu=1.4,L=.6,tu=.15,nu=.05,R={main:.14,minor:0,barPull:.3,bar:.25,pitch:13*Math.PI/180,turn:.7},ru=.1,iu=ll([.25,1,.35]),au=ll(cl(iu,[0,0,1])),z={axis:iu,e1:au,e2:cl(iu,au)};function ou(e,t,n){let r=e.length/12,i=new Float32Array(r*12),a=sl(220).map(e=>({...e,way:ll([ul(),ul(),ul()])})),o=Math.cbrt(4.18879*ic**3/r*2),s=Math.ceil(ic/o)+1,c=ll([.62,.35,.7]),l=ll(cl(c,[.2,.9,-.4])),u=cl(c,l),d=()=>(Math.random()-.5)*.8,f=[];for(let e=-s;e<=s;e++)for(let t=-s;t<=s;t++)for(let n=-s;n<=s;n++)for(let r of[0,.5]){let i=(e+r+d())*o,a=(t+r+d())*o,s=(n+r+d())*o,p=[0,1,2].map(e=>i*c[e]+a*l[e]+s*u[e]),m=Math.hypot(...p);m<1.272&&f.push({q:p,far:m})}f.sort((e,t)=>e.far-t.far);let p=0;for(let t=0;t<r;t++)e[t*12+11]||p++;let m=f.slice(0,p).values(),h=f.slice(p,r).map(({q:e})=>({q:e,far:Math.hypot(...cl(e,z.axis))})).sort((e,t)=>e.far-t.far).values();for(let o=0;o<r;o++){let r=e[o*12+11],{q:s}=(r?h:m).next().value,c=[0,0,0];for(let{way:e,k:t,push:n,at:r}of a){let i=n*Math.sin(t*(s[0]*e[0]+s[1]*e[1]+s[2]*e[2])+r);c[0]+=e[0]*i,c[1]+=e[1]*i,c[2]+=e[2]*i}i.set([s[0]*n.ball+c[0]*n.grown,s[1]*n.ball+c[1]*n.grown,s[2]*n.ball+c[2]*n.grown,-t,...c,-1,0,0,0,r],o*12)}return i}var B={first:1e-4,stars:1.4,disc:4,today:17},su=1/ec,cu=[[0,1e-6*su,`Quarks and light`],[.1,2e-5*su,`Protons and neutrons form`],[.25,su,`Neutrinos break free`],[.35,180*su,`Helium forms`],[.5,1200*su,`Hot fog`],[.9,37e4,`Light breaks free`],[1.15,3e6,`Dark ages`],[B.stars,1e8,`First stars`],[2.6,8e8,`Matter falls together`],[B.disc,327e7,`A disc forms`],[9,7e9,`Spiral arms`],[B.today,1379e7,`Today`]],lu=2,uu=3.4,du=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function ed(e){let t=cu.filter(t=>e>=t[0]).length-1,[n,r,i]=cu[t],a=cu[t+1];return[a?r*(a[1]/r)**((e-n)/(a[0]-n)):r,i]}var td=e=>tl(nd,ed(e)[0]),nd=function(e){let t=20/1399,n=t/8,r=e/ac**2,i=.5*ss*(nc*r)**2*ic**3,a=[],o=.5/(nc*Math.sqrt(us))*Math.exp(lc)**2,s=0,c=1,l=0;for(let e=0;e<cc;e++){let i=lc+e*t;a.push({a:Math.exp(i),time:Math.log(o),tau:s,grown:c,ball:1});for(let e=0;e<8;e++){let t=i+e*n,a=Math.exp(t+n/2),u=1/(nc*uc(a));o+=u*n,s+=u/a**2*n/r;let d=dc(t,c,l),f=l+n/2*d,p=dc(t+n/2,c+n/2*l,f);c+=n*f,l+=n*p}}let u=a[1399].grown;for(let e of a)e.grown/=u;let d=oc/function(e,t){let n=Math.min(Math.max((Math.log(t)-lc)/20*1399,0),1399-1e-6),r=Math.floor(n);return el(e[r],e[r+1],n-r)}(a,ac).grown,f=a.findIndex(e=>e.a>=.001);for(let e=0;e<=f;e++)a[e].ball=1-d*a[e].grown/3;let p=a[f].ball,m=(p-a[f-1].ball)/(a[f].tau-a[f-1].tau);for(let e=f;e<1399;e++){let t=a[e],n=a[e+1],r=(n.tau-t.tau)/40;for(let e=0;e<40;e++){if(p<=.1){p=.1,m=0;break}let a=p+m*r/2;m+=i/ic**3*(t.a+(n.a-t.a)*(e+.5)/40)*(a-1/a**2)*r,p=a+m*r/2}n.ball=p}return{rows:a,pull:i}}(Math.log(4.0875)/(B.disc-2.6)*327e7),rd=()=>td(B.first),id=()=>td(B.disc-1e-9).tau-td(lu).tau+.5,ad=[0,0,0,0,1,1,0,0,0,0,0,0];function od(e,t,n,r,i){let[a,o]=ed(e);if(e>=B.today)return{age:0,text:`${o} · ${dd(a)}`,space:ad,sky:[0,0,0]};let s=e+.004*Math.min(1,1.3*Math.sqrt(n))*(1+.5*du(5,7,e)),c=nl(nd,a),l=tl(nd,a),u=td(s),d=e<B.disc?u.tau-l.tau:s-e,f=Math.max(d,1e-12),p=du(uu,4.8,e),m=nd.pull*Math.min((l.a+u.a)/2,ac);t[0]=d,t[1]=m+(r-m)*p,e<B.disc+.8&&(t[2]=i,t[3]=t[4]=0);let h=sd(c),g=1-.5*du(2.2,3.6,e)*(1-du(4.1,6,e));return{age:s,text:`${o} · ${dd(a)} · ${ef(c)}`+(e<2.6?` · ${tf(2*rc*tc*l.a*l.ball)} across`:``),space:[h,1-p,m/ic**3*(1-du(uu,B.disc,e)),e>=lu?0:s>=lu?2:1,l.ball,u.ball,(u.ball-l.ball)/f,0,l.grown,u.grown,(u.grown-l.grown)/f,0],sky:cd(c).map(e=>e*h),dist:e<6?x*(1+9*(1-du(0,1.6,e))**2)*g:void 0}}var sd=e=>e>=3e3?1:Math.exp(-25690*(1/e-1/3e3)*.35);function cd(e){let t=[610,550,465].map(t=>(Math.exp(14388e3/t/5772)-1)/(Math.exp(14388e3/t/Math.max(e,700))-1)),n=Math.max(...t);return t.map(e=>e/n)}var ld=e=>Number(e.toPrecision(2)).toLocaleString(`en`),ud=e=>e>=1e9?`${(e/1e9).toFixed(1)} billion years`:e>=1e6?`${ld(e/1e6)} million years`:ld(e)===`1`?`1 year`:`${ld(e)} years`;function dd(e){let t=e/su;if(t>=30295296)return ud(Math.max(e,1));let[n,r]=[[86400,`day`],[3600,`hour`],[60,`minute`],[1,`second`],[.001,`millisecond`],[1e-6,`microsecond`]].find(([e])=>t>=.96*e)??[1e-6,`microsecond`],i=ld(Math.max(t/n,1));return`${i} ${r}${i===`1`?``:`s`}`}function ef(e){for(let[t,n]of[[1e12,`trillion`],[1e9,`billion`],[1e6,`million`]])if(e>=.96*t)return`${ld(Math.max(e/t,1))} ${n} K`;return`${ld(e)} K`}function tf(e){let[t,n]=e>=8987665e9?[94607e11,`light years`]:[1e3,`km`],r=Number((e/t).toPrecision(1)),[i,a]=r>=1e9?[1e9,` billion`]:r>=1e6?[1e6,` million`]:[1,``];return r===1?`1 ${n.replace(`years`,`year`)}`:`${(r/i).toLocaleString(`en`)}${a} ${n}`}Object.assign(window,{arrived:!0});var V=location.hash!==`#liquid`,H=V?_:1e4,nf=V?1:20,rf=1,af=.03,of=Math.ceil(H/2),sf=Math.cbrt(4096/H),cf=V?1:5,lf=Math.min(260,Math.floor(2**25/H)),uf=V?Math.ceil(320*Math.min(1,45e3/H)**.65):H,df=V?Math.ceil(2400*Math.min(1,45e3/H)):27*H,ep=2**Math.ceil(Math.log2(H*2)),tp=.15,np=V?{gravity:[0,5,Math.cbrt(.01),3],density:[3,160,1,2],thickness:[0,40,0,2],stickiness:[0,1,0,2],mouse:[0,1,.5,1]}:{gravity:[0,2,.4,1],density:[.8,3,.5,1],thickness:[.015,.25,.25,2],stickiness:[0,40,.6,2],mouse:[0,1,.5,1]},U=32,rp=1.28,ip=4096,ap=ep,op=ap+U**3*4,sp=op+1,cp=sp+1,lp=cp+ip,up=lp+H*20,dp=Math.ceil(100*Math.max(1,H/45e3)),em=4096,tm=H+em,nm=[32,16,8,4],rm=nm.map((e,t)=>tm+nm.slice(0,t).reduce((e,t)=>e+t**3,0)),im=rm[3]+64,am=.25,om=2.44*te(H),sm=.006,cm={pull:.4,spin:.7,tear:10,warm:.07,glow:320,odd:.25},lm={one:40,turns:16,wide:.026,pull:36e-5,free:3,every:9},um=.002,dm=`
struct P { pos: vec3f, rho: f32, vel: vec3f, heat: f32, acc: vec3f, du: f32 }
@group(0) @binding(0) var<storage, read_write> p: array<P>;
@group(0) @binding(1) var<storage, read_write> head: array<atomic<i32>>; // neighbour grid: first particle in each bucket, -1 = empty
@group(0) @binding(2) var<storage, read_write> next: array<i32>;         // the one after it in the same bucket
@group(0) @binding(3) var<storage, read_write> spot: array<vec4f>;       // positions alone, quicker to read
@group(0) @binding(4) var<storage, read_write> near: array<u32>;         // who touches whom: MOST places per particle
@group(0) @binding(5) var<storage, read_write> count: array<u32>;        // how many of them are filled
const M = 1. / ${H}; const SUN = ${1/b}; const H = ${V?.03*Math.cbrt(45e3/H):.12*sf}; const PI = 3.14159; // particle mass, fluid radius
struct Dials { dt: f32, gravity: f32, rest: f32, visc: f32, stick: f32, hand: f32, wet: f32, age: f32, hot: f32, gone: f32, thin: f32, swell: f32, ball: vec3f, grown: vec3f, pit: vec4f, prey: vec4f, chase: vec4f }
@group(0) @binding(6) var<uniform> dials: Dials; // timestep, set by the speed slider, and the other sliders (hand: mouse force). wet: 1 while the stars act like water. age: time since the big bang while that plays, otherwise 0
// The rest is only for the big bang. hot: how bright the fog glows; gone: share of the galaxy's halo that is not there yet; thin: pull of evenly spread matter, which the growth of space makes up for;
// swell: 1 = ripples still grow by themselves, 2 = for the last time; ball: its size before and after this step, and its speed; grown: the same for the ripples
// pit: the black hole button: time since then (0 = off), 1 = a star cluster sets out now, which one, its own pull; prey, chase: where that cluster is and how fast, and how long it has been on its way; chase.w: how hard gas rubs in this step
@group(0) @binding(8) var<storage, read_write> flow: array<vec4f>;       // what the water does to a star. w: the radius it is drawn with
@group(0) @binding(9) var<storage, read_write> body: array<Body>;
${T}/** old, at: where the mouse was one picture ago and is now, 0 = middle of the window, 1 = top edge. The rest: where the camera is, as in render.ts. */
struct Mouse { cam: Cam, old: vec2f, at: vec2f, dist: f32, start: f32, goal: f32, part: f32, pull: f32, dt: f32, lit: f32, pan: vec3f }   // lit: 0 = every world gets new light in this step, else only one in eight, those with number lit - 1
@group(0) @binding(7) var<uniform> mouse: Mouse;
${w}
const STIFF = ${V?`1.5`:`8.`}; const SOFT = ${um}; // pressure, softening
const GLOW = 3.; const COOL = .8; // how bright friction makes the fluid, how fast it cools
/** Pulls neighbours together, hardest at half the fluid radius, and keeps them apart when they get very close (Akinci 2013). It is what rounds off drops. */
fn cohesion(r: f32) -> f32 { let k = (H - r) * r; let c = k * k * k; return 32. / (PI * pow(H, 9.)) * select(c, 2. * c - pow(H, 6.) / 64., 2. * r < H); }
fn pressure(rho: f32) -> f32 { return STIFF * max(rho - dials.rest, 0.); }

// Space is cut into cells as wide as the fluid radius, so everything a particle touches lies in the 27 cells around it.
fn cellOf(x: vec3f) -> vec3i { return vec3i(floor(x / H)); }
fn bucketOf(c: vec3i) -> u32 { let u = vec3u(c); return ((u.x * 73856093u) ^ (u.y * 19349663u) ^ (u.z * 83492791u)) & ${ep-1}u; }
@compute @workgroup_size(64) fn clear(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${ep}) { atomicStore(&head[id.x], -1); ${V?`atomicStore(&head[${up}u + id.x], 0);`:``} } }
@compute @workgroup_size(64) fn insert(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${H}) { return; } ${V?`var i = id.x; if (dials.pit.x > 0.) { i = (i * 7919u % ${H}u + u32(dials.pit.x * 4096.) * 613u % ${H}u) % ${H}u; }   // shuffled, a new way each step: near the hole only a few of each bucket are looked at, and the last ones in come first`:`let i = id.x;`}
  let x = p[i].pos; spot[i] = vec4f(x, 0); ${V?`if (body[i].mass == 0.) { return; }`:``} let b = bucketOf(cellOf(x)); next[i] = atomicExchange(&head[b], i32(i)); ${V?`atomicAdd(&head[${up}u + b], 1);`:``}
}
@compute @workgroup_size(64) fn density(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${H}) { return; } let x = spot[id.x].xyz; let home = cellOf(x); var rho = 0.; var n = 0u; var seen = 0;
  let way = 1 + 3 * i32(id.x % 9u); let side = select(way, 27 - way, id.x % 2u == 0u);   // its own cell first, then the others, each star in another order: where there are more than fit, the same side would always win and the crowd would push itself away
  for (var at = 0; at < 27; at++) {
    let k = (13 + at * side) % 27; let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1;
    var left = min(${uf}, ${df} - seen); for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0 && left > 0; j = next[j]) {
      left--; seen++; let y = spot[j].xyz; let d = y - x; let h = H*H - dot(d, d); if (h <= 0. || any(cellOf(y) != c)) { continue; } // too far, or another cell that shares the bucket
      rho += h * h * h; if (n < ${lf} && j != i32(id.x)) { near[id.x * ${lf} + n] = u32(j); n++; }
    }
  }
  let one = H*H; rho = max(rho, one * one * one); // at least itself
  count[id.x] = n; ${V?`spot[id.x].w`:`p[id.x].rho`} = rho * M * 315. / (64. * PI * pow(H, 9.));
}
@compute @workgroup_size(64) fn force(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${H}) { return; } let a = p[id.x]; let pa = pressure(a.rho) / (a.rho*a.rho); var acc = vec3f(0); var du = 0.;
  for (var k = 0u; k < count[id.x]; k++) {
    let b = p[near[id.x * ${lf} + k]]; let d = b.pos - a.pos; let r = length(d) + 1e-6; let dv = b.vel - a.vel;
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
  if (id.x >= ${H}) { return; } if (body[id.x].mass == 0.) { flow[id.x] = vec4f(vec3f(0.), flow[id.x].w); return; }
  let x = spot[id.x]; let v = p[id.x].vel; let pa = pressure(x.w) / (x.w * x.w); var acc = vec3f(0.); var drag = vec3f(0.); var sum = 1.;
  for (var k = 0u; k < count[id.x]; k++) {
    let j = near[id.x * ${lf} + k]; let y = spot[j]; let d = y.xyz - x.xyz; let r = length(d) + 1e-6; let s = max(H - r, 0.); let c = s / H; drag += c * (p[j].vel - v); sum += c;
    acc -= d / r * M * s * s * 45. / (PI * pow(H, 6.)) * (pa + pressure(y.w) / (y.w * y.w));
  }
  acc *= min(1., 15. / (length(acc) + 1e-6)); flow[id.x] = vec4f(acc + drag / sum * dials.visc, flow[id.x].w);
}
/** Pull of bar and arms on a dot at x, t = time since the start (they fade in, so that the disc is not shaken). w = how much it is inside an arm right now. */
fn arms(x: vec3f, t: f32) -> vec4f {
  const BAR = ${R.bar}; const TAN = ${Math.tan(R.pitch)}; const INNER = ${R.barPull*L*R.bar**2/(R.bar**2+tu**2)/2}; const MAIN = ${R.main*L*Math.tan(R.pitch)/2}; const MINOR = ${R.minor*L*Math.tan(R.pitch)/4};
  let a = dot(x, vec3f(${z.e1})); let b = dot(x, vec3f(${z.e2})); let h = dot(x, vec3f(${z.axis})); let r = length(vec2f(a, b)) + 1e-4;
  let phase = atan2(b, a) - ${R.turn} * t + log(max(r, BAR) / BAR) / TAN; let s = sin(2. * phase); let c = cos(2. * phase); var outward = 0.; var along = 0.; var inside = 0.;
  if (r < BAR) { let k = 2. * INNER * r / (BAR * BAR); outward = k * c; along = -k * s; inside = .6 * max(c, 0.) * max(c, 0.) * smoothstep(.05, .2, r); }
  else {
    let main = (MAIN + (INNER - MAIN) * exp((BAR - r) / .05)) * 2. / r * s; let minor = MINOR * 4. / r * sin(4. * phase) * smoothstep(BAR, BAR * 1.6, r); let edge = 1. - smoothstep(.85, 1.02, r);
    along = -(main + minor) * edge; outward = along / TAN; inside = max(exp(3. * (c - 1.)), ${R.minor?.7:0} * exp(-4. * (1. + c)) * smoothstep(.3, .45, r)) * edge;
  }
  let out = (a * vec3f(${z.e1}) + b * vec3f(${z.e2})) / r; let flat = clamp(t / select(8., 3., dials.age > 0.), 0., 1.) / (1. + h * h * 100.);
  return vec4f((out * outward + cross(vec3f(${z.axis}), out) * along) * flat, inside / (1. + h * h * 900.));
}
/** Eases a disc dot back to a round orbit with the spin it started with. Dots of the round cloud (spin 0) are left alone. */
fn calm(x: vec3f, v: vec3f, spin: f32) -> vec3f {
  if (spin == 0.) { return vec3f(0); } let n = vec3f(${z.axis}); let flat = x - n * dot(x, n); let r2 = dot(flat, flat);
  // young galaxy: gas falls together, cools, and keeps only its turning. That is what makes a round cloud flat. It begins as the halo does (gone)
  let cooling = select(1., 1. + 17. * (1. - smoothstep(${B.disc+3.5}, ${B.disc+7}, dials.age)), dials.age > 0.);
  return (cross(n, flat) * spin / (r2 + 1e-4) - v) * 0.1 * cooling * select(1., .25, r2 < ${(R.bar*1.2)**2});   // gently in the bar, its orbits are long and thin
}
/** Everything but the pull of the other dots. Also lights a dot up while it is in an arm: that is where new stars shine. */
var<private> untied = 0.;   // 1 = so close to the black hole that only gravity and the gas around it count
fn galaxy(i: u32, x: vec3f, dt: f32) -> vec3f {
  let wave = arms(x, p[i].rho); p[i].heat += (wave.w - p[i].heat) * min(3. * dt, 1.);
  return wave.xyz * (1. - untied) + calm(x, p[i].vel, p[i].du) * (1. - dials.gone) * (1. - untied) + x * dials.thin - x * ${L} * (1. - dials.gone) / (dot(x, x) + ${tu**2});
}
/** Lets bar and arms form before the first picture, in bigger steps and without the weak pull between the dots. */
@compute @workgroup_size(64) fn settle(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${H}) { return; } for (var k = 0; k < 25; k++) { p[id.x].vel += galaxy(id.x, p[id.x].pos, .02) * .02; p[id.x].pos += p[id.x].vel * .02; p[id.x].rho += .02; }
}
/** The big bang, as long as ripples are small: each dot moves along its own line (Zeldovich 1970), the ball as a whole as an even ball does. Until the last time vel holds how far the ripples move it by today. */
@compute @workgroup_size(64) fn swell(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${H}) { return; } let way = p[id.x].vel; let even = (p[id.x].pos - way * dials.grown.x) / dials.ball.x; spot[id.x].w = 1.;
  p[id.x].pos = even * dials.ball.y + way * dials.grown.y; if (dials.swell == 2.) { p[id.x].vel = even * dials.ball.z + way * dials.grown.z; }
}
/** How the latest move of the mouse went past a place. xy: away from the line it drew, z: how close, 0 = out of reach, 1 = right on it, w: distance from the camera. */
fn passing(x: vec3f) -> vec4f {
  let look = mix(p[u32(mouse.start)].pos, p[u32(mouse.goal)].pos, mouse.part) * mouse.pull + mouse.pan; let o = turn(mouse.cam, x - look) + vec3f(0., 0., mouse.dist);
  let way = mouse.at - mouse.old; let far2 = dot(way, way); if (far2 == 0. || o.z < .002) { return vec4f(0.); }
  let here = o.xy / o.z * ${C}; let d = here - mouse.old - way * clamp(dot(here - mouse.old, way) / far2, 0., 1.); let r = length(d) + 1e-5;
  return vec4f(d / r, max(1. - r / ${tp}, 0.), o.z);
}
/** Radius of the edge of a black hole, from where not even light gets out: 2GM / c^2. */
fn edge(suns: f32) -> f32 { return 2. * dials.gravity * SUN * suns / 25.; }
/** The mouse stirs the stars: it shoves them aside and along with it, then they drift back. Only shifts where a star is drawn (acc, otherwise unused by loose dots). Its orbit goes on undisturbed, so it always finds its way back. */
@compute @workgroup_size(64) fn stir(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${H}) { return; } let b = body[id.x]; let soon = 1. - exp(-7. * mouse.dt); flow[id.x].w += (select(select(0., radius(id.x, b), b.mass > 0.), -2.598 * edge(b.suns), b.mass > 0. && b.host == -1.) - flow[id.x].w) * soon;
  if (dials.pit.x > 0. && id.x == 0u) { p[id.x].acc = vec3f(0.); return; }   // too heavy for the mouse
  if (b.mass == 0.) { let host = u32(b.host); p[id.x].acc += (p[host].pos + p[host].acc - p[id.x].pos - p[id.x].acc) * soon; return; }   // sinks into the star that swallowed it
  var shift = p[id.x].acc * exp(-1.3 * mouse.dt); let it = passing(p[id.x].pos + shift); let way = mouse.at - mouse.old;
  if (it.z > 0.) {
    let shove = (it.xy * length(way) + way) * dials.hand * it.z * (2. - it.z);
    shift += turnBack(mouse.cam, vec3f(shove * it.w / ${C}, 0.)); shift *= min(1., ${tp*1.3/C} * it.w / (length(shift) + 1e-9));                 // never too far away
  }
  p[id.x].acc = shift;
}
${V?`/** How the worlds that do not shine are lit: by the star that is brightest there, and in whose shadow they are. Four places per star in flow, after the first N: where the light is seen from here and how big it is; its colour, how bright; where the thing is that casts a shadow and how big; the way most of the other light comes, how warm it gets here in kelvin. */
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
  if (id.x >= ${H}) { return; } let i = id.x; if (mouse.lit > 0. && i % 8u != u32(mouse.lit) - 1u) { return; } if (body[i].mass == 0. || body[i].temp > 0. || body[i].host == -1.) { return; } let x = spot[i].xyz;
  let look = mix(p[u32(mouse.start)].pos, p[u32(mouse.goal)].pos, mouse.part) * mouse.pull + mouse.pan; let o = turn(mouse.cam, x - look) + vec3f(0., 0., mouse.dist); if (o.z < .002 || flow[i].w / o.z < .0012) { return; }   // too small to see
  let home = cellOf(x); let bigs = min(atomicLoad(&head[${sp}]), ${ip}); best = 0.; lamp = i; others = vec3f(0.); dark = 0.; between = vec4f(0.);
  for (var k = 0; k < bigs; k++) { shines(i, u32(atomicLoad(&head[${cp} + k]))); }
  for (var k = 0; k < 27; k++) { let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1; var left = ${uf}; for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0 && left > 0; j = next[j]) { left--; if (body[j].mass < 10. && all(cellOf(spot[j].xyz) == c)) { shines(i, u32(j)); } } }
  let at = ${H}u + i * 4u; if (lamp == i) { flow[at + 1u] = vec4f(0.); flow[at + 3u] = vec4f(0., 0., 0., 30.); return; }
  let d = spot[lamp].xyz - x; let far = length(d); let way = d / far;
  for (var k = 0; k < bigs; k++) { covers(i, u32(atomicLoad(&head[${cp} + k])), way, far); }
  for (var k = 0; k < 27; k++) { let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1; var left = ${uf}; for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0 && left > 0; j = next[j]) { left--; if (body[j].mass < 10. && all(cellOf(spot[j].xyz) == c)) { covers(i, u32(j), way, far); } } }
  let sun = best * ${sm**2}; let rest = others - way * best;   // 1 = as much light as the earth gets
  flow[at] = vec4f(d, abs(flow[lamp].w)); flow[at + 1u] = vec4f(glowing(body[lamp].temp), clamp(1. + .22 * log2(sun + .001) / 2., .35, 1.8)); flow[at + 2u] = between;   // the eye gets used to dim light
  flow[at + 3u] = vec4f(rest / best, 278. * pow(sun + length(rest) * ${sm**2}, .25));
}`:``}
/** The mouse in the liquid: a real push. What it touches takes over its speed, so a quick swipe throws liquid off. */
@compute @workgroup_size(64) fn push(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${H}) { return; } let it = passing(p[id.x].pos); if (it.z <= 0.) { return; } let way = mouse.at - mouse.old;
  var goal = (way + it.xy * length(way) * .4) * it.w / ${C} * ${2.4/(nf*.004)} * dials.hand; goal *= min(1., 4. / (length(goal) + 1e-6));
  p[id.x].vel += turnBack(mouse.cam, vec3f(goal - turn(mouse.cam, p[id.x].vel).xy, 0.)) * .7 * min(1.5 * it.z, 1.) * min(2. * dials.hand, 1.);
}
${V?`@compute @workgroup_size(64) fn wipe(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${U**3*4+2}) { atomicStore(&head[${ap}u + id.x], 0); } }
/** Adds every star to its cell. Heavy ones pull on their own, a black hole with its mass below 0 to tell it apart, and its number instead of its place. */
@compute @workgroup_size(64) fn gather(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${H}) { return; } let mass = body[id.x].mass; if (mass == 0.) { return; } let x = spot[id.x].xyz; let suns = body[id.x].suns; let hole = body[id.x].host == -1.;
  if (mass >= 10. || hole) { let k = atomicAdd(&head[${sp}], 1); if (k < ${ip}) { atomicStore(&head[${cp} + k], i32(id.x)); } }
  if (mass >= ${dp}. || hole) { let k = atomicAdd(&head[${op}], 1); if (k < ${em}) { spot[${H} + k] = select(vec4f(x, suns), vec4f(f32(id.x), 0., 0., -suns), hole); } return; }
  let c = vec3u(clamp((x / ${rp} * .5 + .5) * ${U}., vec3f(0.), vec3f(31.))); let at = ${ap}u + 4u * (c.x + ${U}u * (c.y + ${U}u * c.z)); let m = vec3i(round(x * suns * 1000.));
  atomicAdd(&head[at], i32(round(suns * 1000.))); atomicAdd(&head[at + 1u], m.x); atomicAdd(&head[at + 2u], m.y); atomicAdd(&head[at + 3u], m.z);
}
/** Where the middle of mass of every cell is, and how heavy it is. */
@compute @workgroup_size(64) fn list(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${U**3}) { return; } let at = ${ap}u + 4u * id.x; let mass = f32(atomicLoad(&head[at])) / 1000.;
  let m = vec3f(f32(atomicLoad(&head[at + 1u])), f32(atomicLoad(&head[at + 2u])), f32(atomicLoad(&head[at + 3u]))); spot[${tm}u + id.x] = vec4f(m / max(mass * 1000., 1.), mass);
}
${[1,2,3].map(e=>`/** Eight cells make one of twice the width. */
@compute @workgroup_size(64) fn join${e}(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${nm[e]**3}) { return; } let c = vec3u(id.x, id.x / ${nm[e]}, id.x / ${nm[e]**2}) % ${nm[e]} * 2; var sum = vec4f(0.);
  for (var k = 0u; k < 8; k++) { let f = c + (vec3u(k, k >> 1, k >> 2) & vec3u(1)); let o = spot[${rm[e-1]} + f.x + ${nm[e-1]} * (f.y + ${nm[e-1]} * f.z)]; sum += vec4f(o.xyz * o.w, o.w); }
  spot[${rm[e]} + id.x] = vec4f(sum.xyz / max(sum.w, 1e-9), sum.w);
}`).join(`
`)}
fn pull(x: vec3f, o: vec4f) -> vec3f { let d = o.xyz - x; let f = inverseSqrt(dot(d, d) + SOFT); return d * (f * f * f * o.w); }
/** The pull at a corner: near cells one by one, the further away the wider the cells that are taken together (Barnes and Hut 1986). */
@compute @workgroup_size(64) fn field(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${33**3}) { return; } let n = vec3i(vec3u(id.x, id.x / 33, id.x / 1089) % 33); let x = (vec3f(n) / ${U/2}. - 1.) * ${rp}; var g = vec3f(0.);
${nm.map((e,t)=>`  { let c = min(n / ${U/e}, vec3i(${e-1})); let low = ${e>4?`max(c / 2 * 2 - 2, vec3i(0))`:`vec3i(0)`}; let high = ${e>4?`min(c / 2 * 2 + 3, vec3i(${e-1}))`:`vec3i(${e-1})`};
    for (var a = low.z; a <= high.z; a++) { for (var b = low.y; b <= high.y; b++) { for (var d = low.x; d <= high.x; d++) { ${t?`if (all(abs(vec3i(d, b, a) - c) <= vec3i(1))) { continue; } `:``}g += pull(x, spot[${rm[t]} + d + ${e} * (b + ${e} * a)]); } } } }`).join(`
`)}
  spot[${im}u + id.x] = vec4f(g, 0.);
}
/** The pull of all cells on something at x, read off between the eight corners around it. Outside of the cells: of the wide ones, one by one. */
fn cells(x: vec3f) -> vec3f {
  var g = vec3f(0.); if (any(abs(x) >= vec3f(${rp}))) { for (var k = 0; k < ${nm[2]**3}; k++) { g += pull(x, spot[${rm[2]} + k]); } return g; }
  let q = (x / ${rp} + 1.) * ${U/2}.; let c = min(vec3u(q), vec3u(31)); let f = q - vec3f(c); let at = ${im}u + c.x + 33u * (c.y + 33u * c.z);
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
/** Is this the hole of the black hole button? */
fn pitted(i: u32) -> bool { return dials.pit.x > 0. && i == 0u; }
/** Pull of that hole on something at d from it with speed v, seen from it: exactly the orbits of Einstein's equations around a mass, in the time of someone far away, so that slower clocks are in it (Tejeda and Rosswog 2013). Then what its spin adds (Lense and Thirring 1918). */
fn fallen(d: vec3f, v: vec3f) -> vec3f {
  let gm = dials.gravity * SUN * body[0].suns; let rs = edge(body[0].suns); let r = max(length(d), 1.02 * rs); let e = d / r; let out = dot(v, e); let turning = max(dot(v, v) - out * out, 0.) / (r * r); let left = 1. - rs / r; let j = body[0].spin;
  return e * (-gm / (r * r) * left * left - 1.5 * rs * turning) + v * (rs * out / (r * r * left)) + (3. * cross(e, v) * dot(e, j) + cross(v, j)) * gm * 0.08 / (r * r * r);
}
/** Is star i in a cluster that is just passing the hole? Stars are so small that thin gas does not hold them up: only gravity counts, until they are strewn about. */
fn flying(i: u32) -> bool { return dials.prey.w > 0. && dials.prey.w < ${lm.free} && i % ${lm.one}u == u32(dials.pit.z) + 1u; }
var<private> press: vec3f; var<private> packed: f32;
/** Gas next to gas, the two forces of Navier and Stokes: it takes over the speed of what is around it (viscosity, which also heats it) and is pushed away from where it is crowded (pressure). */
fn flows(i: u32, j: u32, all: f32) {   // all: how many stars this one stands for. Divided by how crowded it is on both sides, and along the line between them, so that whatever speed or turning one gets the other one loses (Monaghan 1992)
  let d = spot[j].xyz - spot[i].xyz; let r = length(d) + 1e-6; if (r >= H || j == i || j == 0u || flying(j)) { return; } let s = (1. - r / H) * all; let dv = p[j].vel - p[i].vel; sum += s;
  let fair = 2. / (packed + max(f32(count[j]) / 256., 1.)); let part = dot(dv, d) / r; drag += d / r * part * s * fair * 5.; rub += s * fair * part * part * 5.; press -= d / r * all * fair;
}
/** Everything pulls, however far, as hard as it is heavy. Sticky stars also grab what comes near, and pick the heaviest one they touch to fall into. */
@compute @workgroup_size(64) fn gravity(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${H}) { return; } let i = id.x; let x = spot[i].xyz; me = body[i].mass; body[i].goal = 0.; var dt = dials.dt; spot[i].w = 1.;
  if (me == 0.) { p[i].du = body[i].orbit; p[i].vel += galaxy(i, x, dt) * dt; return; }   // a swallowed star secretly stays on its own orbit, so that it can come back
  let pit = dials.pit.x > 0. && i != 0u; var law = vec3f(0.); var most = 4.9;
  black = body[i].host == -1.; var g = cells(x); var twist = vec3f(0.); let v = p[i].vel; var clock = 1.; torn = false; let sources = min(u32(atomicLoad(&head[${op}])), ${em}u);
  for (var k = 0u; k < sources; k++) {
    let o = spot[${H}u + k]; if (o.w > 0.) { g += pull(x, o); continue; }
    let h = u32(o.x); if (h == i) { continue; }
    if (pit && h == 0u) {
      let y = x - spot[0].xyz; let r = length(y) + 1e-6; let rs = edge(body[0].suns); let w = v - p[0].vel; law = fallen(y, w); law = fallen(y, w + law * dt * .5); law = fallen(y, w + law * dt * .5);   // with the speed in the middle of the step, or orbits would slowly gain energy
      most *= sqrt(max(1. - rs / r, .02)); let tear = ${cm.tear}. * rs; torn = torn || r < tear; untied = 1. - smoothstep(.8 * tear, 1.2 * tear, r); continue;
    }
    let d = spot[h].xyz - x; let r = length(d) + 1e-6; let rs = brink(body[h]); let near = max(r - rs, .1 * rs); g += d / r * -o.w / (near * near);   // close to a hole gravity is stronger than Newton's (Paczynski-Wiita): inside 3 rs no orbit is stable
    let out = max(r, 1.2 * rs); let e = -d / r; let j = body[h].spin * -o.w; twist += (3. * cross(e, v) * dot(e, j) + cross(v, j)) * 0.08 / (out * out * out);   // a hole that spins drags space around with it (Lense and Thirring 1918)
    clock *= sqrt(max(1. - rs / r, .01)); torn = torn || (!black && r < ${om} * pow(-o.w * SUN, 1. / 3.));                                // time runs slower there
  }
  sum = 1.; mine = body[i].suns; heaviest = select(mine, mine + 1e6, black); goal = i;
  if (dials.stick >= .001) {
    let bigs = min(atomicLoad(&head[${sp}]), ${ip}); for (var k = 0; k < bigs; k++) { meet(i, u32(atomicLoad(&head[${cp} + k])), 0.09 * dials.stick); }
    let home = cellOf(x); let reach = select(H * .6 * dials.stick, H, torn);
    if (!black) { var met = 0; for (var k = 0; k < 27 && met < 160; k++) { let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1; for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0 && met < 160; j = next[j]) { if (body[j].mass < 10. && all(cellOf(spot[j].xyz) == c)) { met++; meet(i, u32(j), reach); } } } }   // in a crowd some of them will do
    if (body[i].host < -1.) { body[i].goal = -1.; } else if (goal != i) { body[i].goal = f32(goal + 1u); } else if (torn) { body[i].goal = -1.; }
  }
  if (pit) {
    let caught = i % ${lm.one}u == u32(dials.pit.z) + 1u && dials.prey.w > 0.;
    let y = x - spot[0].xyz; let r = length(y) + 1e-6; if (r < 1.06 * edge(body[0].suns)) { body[i].goal = 1.; }                    // over the edge
    else if (torn && dials.stick < .001 && dials.chase.w > 0. && !flying(i)) {   // a few of every cell around it, so that no side counts for more
      let home = cellOf(x); packed = max(f32(count[i]) / 256., 1.);
      for (var k = 0; k < 27; k++) {
        let b = bucketOf(home + vec3i(k % 3, k / 3 % 3, k / 9) - 1); let full = atomicLoad(&head[${up}u + b]); let some = min(full, 4); var j = atomicLoad(&head[b]);
        for (var met = 0; met < some && j >= 0; met++) { flows(i, u32(j), f32(full) / f32(some)); j = next[j]; }
      }
      count[i] = u32(sum * 256.);
      law += press * ${cm.warm**2} / H * dials.gravity * SUN * body[0].suns / r * (1. + .5 * min(p[i].heat, 4.)) * dials.chase.w; p[i].heat += ${cm.glow}. * rub * dt * dials.chase.w;
    }
    if (caught) { p[i].heat = max(p[i].heat, 3.2 * exp(-.25 * dials.prey.w)); }   // the latest cluster glows for a while, or its stream would be lost among the others
    if (dials.pit.w > 0. && caught && body[i].goal == 0.) { let d = dials.prey.xyz - x; law += d * dials.pit.w / pow(dot(d, d) + ${(lm.wide*.5)**2}, 1.5); }   // its own cluster holds it
  }
  spot[i].w = clock; dt *= clock; if (torn && !(pit && dials.stick < .001)) { p[i].heat += 60 * rub / sum * dt; }
  twist *= SUN * dials.gravity; twist *= min(1., length(g) * SUN * dials.gravity / (length(twist) + 1e-9));
  p[i].vel += (g * SUN * dials.gravity + twist + law + galaxy(i, x, dt) + grab / sqrt(sum) * 2.5 * dials.stick) * dt + select(drag / sum, drag, pit && torn && dials.stick < .001) * (1. - exp(-select(6 * dials.stick, 5., torn) * dt * select(1., dials.chase.w, pit && torn && dials.stick < .001)));
  p[i].vel *= min(1., most / (length(p[i].vel) + 1e-6));   // nothing is faster than light
  if (me > 1.) { let b = body[i]; let top = fastest(b); let s = length(b.spin); if (s > top) { body[i].spin = b.spin * top / s; } }   // what is too much gets flung off
}
/** The spin a star is born with: mostly the way the disc turns, each a bit tilted, and none as fast as it could. */
fn start(i: u32) -> vec3f {
  let tilt = vec3f(own(i + 31u), own(i + 977u), own(i + 5003u)) - .5; return normalize(vec3f(${z.axis}) + tilt) * (.1 + .5 * own(i + 211u)) * ${.4*Math.sqrt(.05/H*te(1))};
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
@compute @workgroup_size(64) fn wind(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${H}) { newborn(id.x, own(id.x + 90001u)); } }
/** Right after the big bang: nothing but hydrogen and helium, as much as is measured in the oldest gas. Every dot weighs the same, most of that is dark matter. */
@compute @workgroup_size(64) fn fog(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${H}) { newborn(id.x, 0.); body[id.x].light = vec4f(.755, .245, 0., 0.); body[id.x].suns = M / SUN; body[id.x].heavy = vec4f(0.); body[id.x].stage = 9.; } }
/** Every star that is heavy enough presses light elements together into heavier ones, and shines from it. The masses it takes, how long it lasts and how hot that makes it are those of real stars. */
@compute @workgroup_size(64) fn burn(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${H}) { return; } let i = id.x; var b = body[i]; if (b.mass == 0. || b.host == -1.) { return; }
  let w = weight(b); let dt = dials.dt * spot[i].w * select(1., sqrt(max(1. - edge(body[0].suns) / max(distance(spot[i].xyz, spot[0].xyz), 1e-6), .01)), dials.pit.x > 0.);   // close to the hole they age more slowly
  let life = max(8 * 182. * pow(max(w, .01), -2.5), 8 * .055); let was = b.stage; var boom = false;   // the sun: 10 billion years, the heaviest: 3 million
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
      let c = vec3u(clamp((spot[i].xyz / ${rp} * .5 + .5) * ${U}., vec3f(0.), vec3f(31.))); let crowd = f32(atomicLoad(&head[${ap}u + 4u * (c.x + ${U}u * (c.y + ${U}u * c.z))])) / 1000.; let luck = own(i + 70001u);
      if (kind(i) == 0) { if (dials.age > ${B.stars} + luck * .8 && (crowd > 25. || dials.age > ${B.disc} + 2. * luck)) { b.suns = birth(i); b.stage = 0.; b.done = 0.; } }   // where enough of it has fallen together a star lights up, from hydrogen and helium alone
      else if (dials.age > ${B.disc} + 3. * luck) { let a = recipe(i); b.light = a[0]; b.heavy = a[1]; b.suns = birth(i); b.stage = 0.; b.done = 0.; }                             // worlds need the carbon, oxygen and iron that the first stars made
    }
  }
  if (b.stage != was) { b.done = select(0., b.done, was == 0.); if (b.stage == 7.) { b.suns = min(.1 * w + .45, 1.35) * pow(b.mass, 2. / 3.); } }   // its outer layers drift off, the core is left
  if (boom) {   // supernova: what it made flies out into space, for the next stars and planets
    if (squeeze(b) > ${am*.4}) { b.host = -1.; } else { b.stage = select(8., 9., was == 7.); b.done = 0.; b.suns = select(1.4, birth(i), was == 7.); p[i].heat = 40.; if (b.mass > 1.) { b.mass = 1.; b.host = -9.; } }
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
  if (id.x >= ${H}) { return; } let i = id.x; const HOLE = ${cm.pull/.05*b}; let gm = dials.gravity * SUN * HOLE; let rs = edge(HOLE);
  if (i == 0u) { newborn(0u, 0.); p[0].pos = vec3f(0.); p[0].vel = vec3f(0.); p[0].acc = vec3f(0.); p[0].du = 0.; p[0].heat = 0.; body[0].host = -1.; body[0].suns = HOLE; body[0].stage = 0.; body[0].temp = 0.; body[0].spin = vec3f(${z.axis}) * ${cm.spin} * gm / 5.; return; }
  if (body[i].mass == 0. && body[i].host == 0.) { newborn(i, own(i + 90001u)); }
  let x = p[i].pos; let r = max(length(x), 1.6 * rs); let halo = ${L} * r / (r * r + ${tu**2}); let left = 1. - rs / r; let was = sqrt(halo * r); let now = r * sqrt((gm / (r * r) * left * left + halo) / (r - 1.5 * rs));
  let n = vec3f(${z.axis}); var way = p[i].vel - x * dot(x, p[i].vel) / max(dot(x, x), 1e-9); if (p[i].du != 0.) { way = cross(n, x); } let round = way / (length(way) + 1e-9) * now;
  p[i].vel = round + (p[i].vel * now / was - round) * ${cm.odd}; p[i].vel *= min(1., .9 * 5. * sqrt(left) / (length(p[i].vel) + 1e-9)); if (p[i].du != 0.) { p[i].du = dot(cross(x, p[i].vel), vec3f(${z.axis})); }
}
/** A star cluster sets out towards the hole, out of stars from all over the galaxy and some that were swallowed before. */
@compute @workgroup_size(64) fn lure(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${H}) { return; } let i = id.x; if (i == 0u || i % ${lm.one}u != u32(dials.pit.z) + 1u || body[i].mass > 1.) { return; }
  let shot = 100u + u32(dials.pit.x * 4096.); let out = normalize(bell(chance(i, shot)) + 1e-5) * ${lm.wide} * pow(chance(i, shot + 1u).x, .45);
  newborn(i, own(i + 90001u)); p[i].pos = dials.prey.xyz + out; p[i].vel = dials.chase.xyz + bell(chance(i, shot + 2u)) * ${Math.sqrt(lm.pull/lm.wide)*.45}; p[i].acc = vec3f(0.); p[i].du = 0.; p[i].heat = 0.;
}
@compute @workgroup_size(64) fn home(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${H}) { return; } let i = id.x; let orbit = body[i].orbit; let l2 = orbit * orbit; let r = select(sqrt((l2 + sqrt(l2 * l2 + ${4*L*tu**2} * l2)) / ${2*L}), .1 + .3 * own(i), orbit == 0.);
  let x = p[i].pos; if (abs(length(x) - r) < .25 && length(p[i].vel) < 1.) { return; }
  let a = own(i + 17u) * 6.2832; let n = select(vec3f(${z.axis}), normalize(vec3f(own(i + 31u), own(i + 977u), own(i + 5003u)) - .5), orbit == 0.); let e = normalize(cross(n, vec3f(.31, .2, .93))); let out = e * cos(a) + cross(n, e) * sin(a);
  let place = out * r + n * (own(i + 401u) - .5) * .03; p[i].acc += x - place; p[i].pos = place; p[i].vel = cross(n, out) * r * sqrt(${L} / (r * r + ${tu**2}));   // acc: it is seen to glide there
}
/** Stars that touch become one. A star falls in only if the other one is not about to fall somewhere itself: it leaves its mass, speed, place, orbit and spin, seen from the other one, for grow. Hitting off-centre makes the other one turn, so no turning is ever lost. With no stickiness everything comes apart again. */
@compute @workgroup_size(64) fn fall(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${H}) { return; } let i = id.x; let b = body[i];
  if (dials.stick < .001 && dials.pit.x > 0. && (i == 0u || (b.mass == 0. && b.host == 0.))) { return; }   // the hole stays, and nothing comes out of it
  if (dials.stick < .001 && (dials.pit.x == 0. || b.goal != 1.)) { if (b.mass != 1. || b.host < 0.) { p[i].du = b.orbit; newborn(i, own(i + 90001u)); } return; }
  if (b.mass == 0.) {
    let host = u32(b.host); let h = body[host]; if (h.mass == 0.) { body[i].host = h.host; return; } if (h.mass > 1. || pitted(host)) { return; }   // still in there
    let side = vec3f(own(i), own(i + 7919u), own(i + 104729u)) - .5; p[i].pos = p[host].pos + side * .03; p[i].vel = p[host].vel + side * .1; p[i].acc = vec3f(0.); p[i].du = 0.;
    if (p[host].heat > 8.) { let out = normalize(side + 1e-5); p[i].pos = p[host].pos + out * .03; p[i].vel = p[host].vel + out * (.3 + .5 * own(i + 401u)); p[i].heat = 12.; }   // it exploded
    body[i].spin = start(i); body[i].light = h.light; body[i].heavy = h.heavy; body[i].suns = birth(i); body[i].stage = 0.; body[i].done = 0.; body[i].goal = -1.; body[i].mass = 1.; return;   // its ball was torn apart: it is a star of its own again
  }
  if (b.goal < 0.) { if (b.mass > 1.) { body[i].mass = 1.; body[i].host = -9.; body[i].spin = start(i); body[i].suns = birth(i); p[i].du = 0.; } else if (b.host < -1.) { body[i].host = select(b.host + 1., 0., b.host == -2.); } return; }
  if (b.goal == 0.) { if (b.host >= 0. && squeeze(b) > ${am}) { body[i].host = -1.; } return; }   // too heavy for its own pressure: it collapses
  let host = u32(b.goal) - 1u; if (body[host].goal != 0.) { return; } let at = ${lp}u + 20u * host; let part = b.suns / body[host].suns; let k = part * 65536. * grain(host);   // weighed against the other one, so that both rocks and giants add up exactly
  let v = vec3i(round((p[i].vel - p[host].vel) * k)); let x = vec3i(round((p[i].pos - p[host].pos) * k)); atomicAdd(&head[at], i32(b.mass)); atomicAdd(&head[at + 7u], i32(round((p[i].du - p[host].du) * k)));
  atomicAdd(&head[at + 1u], v.x); atomicAdd(&head[at + 2u], v.y); atomicAdd(&head[at + 3u], v.z); atomicAdd(&head[at + 4u], x.x); atomicAdd(&head[at + 5u], x.y); atomicAdd(&head[at + 6u], x.z);
  let s = vec3i(round((b.spin - body[host].spin + cross(p[i].pos - p[host].pos, p[i].vel - p[host].vel)) * k * 16.)); atomicAdd(&head[at + 8u], s.x); atomicAdd(&head[at + 9u], s.y); atomicAdd(&head[at + 10u], s.z);
  let fine = part * 1048576. * grain(host); let a = vec4i(round(b.light * fine)); let c = vec4i(round(b.heavy * fine)); atomicAdd(&head[at + 11u], i32(round(fine))); for (var e = 0u; e < 4u; e++) { atomicAdd(&head[at + 12u + e], a[e]); atomicAdd(&head[at + 16u + e], c[e]); }
  body[i].mass = 0.; body[i].host = f32(host);
}
/** The hole of the button is so heavy that a single star would be rounded away: there it is counted in finer steps. */
fn grain(host: u32) -> f32 { return select(1., 512., body[host].suns > ${2*b}); }
fn take(at: u32) -> f32 { return f32(atomicExchange(&head[at], 0)); }
@compute @workgroup_size(64) fn grow(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${H}) { return; } let at = ${lp}u + 20u * id.x; if (atomicLoad(&head[at]) == 0) { return; } body[id.x].mass += take(at); let steps = grain(id.x); let more = 1. + take(at + 11u) / (1048576. * steps); let k = 1. / (65536. * more * steps);
  let v = vec3f(take(at + 1u), take(at + 2u), take(at + 3u)) * k; p[id.x].vel += v; let x = vec3f(take(at + 4u), take(at + 5u), take(at + 6u)) * k; p[id.x].pos += x; p[id.x].acc -= x; p[id.x].du += take(at + 7u) * k;   // acc: it glides to its new middle
  body[id.x].spin += vec3f(take(at + 8u), take(at + 9u), take(at + 10u)) * k / 16. - cross(x, v);
  let a = vec4f(take(at + 12u), take(at + 13u), take(at + 14u), take(at + 15u)) / (1048576. * steps); let c = vec4f(take(at + 16u), take(at + 17u), take(at + 18u), take(at + 19u)) / (1048576. * steps);
  body[id.x].light = (body[id.x].light + a) / more; body[id.x].heavy = (body[id.x].heavy + c) / more; body[id.x].suns *= more; body[id.x].done /= more;   // fresh fuel makes it young again
  p[id.x].heat += min(dot(v, v) * 900., 3.);   // the crash turns motion into heat
}`:`@compute @workgroup_size(64) fn gravity(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${H}) { return; } let x = spot[id.x].xyz; var g = vec3f(0);
  for (var j = 0u; j < ${H}; j++) { let d = spot[j].xyz - x; let k = inverseSqrt(dot(d, d) + SOFT); g += d * (k * k * k); } // every particle pulls, however far
  p[id.x].vel += g * M * dials.gravity * dials.dt * ${cf};
}`}
@compute @workgroup_size(64) fn integrate(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${H}) { return; }
  let dt = dials.dt${V?` * spot[id.x].w`:``}; p[id.x].vel += ${V?`flow[id.x].xyz * dials.wet`:`p[id.x].acc`} * dt; p[id.x].pos += p[id.x].vel * dt;   // stars: each has a clock of its own
${V?`  p[id.x].rho += dt; // loose dots have no density, the place holds the time
  let b = body[id.x]; let wide = size(max(b.mass, 1.)); body[id.x].angle = (b.angle + length(b.spin) / (.4 * wide * wide) * dt) % 6.2831853;   // the same spin turns a small ball faster than a big one, like a skater pulling in the arms`:`  p[id.x].heat = (p[id.x].heat + GLOW * p[id.x].du * dials.dt) * exp(-COOL * dials.dt);`}
}`,eh=await navigator.gpu?.requestAdapter({powerPreference:`high-performance`}).catch(()=>null);if(!eh)throw t(`No WebGPU`);var W=await eh.requestDevice({requiredFeatures:[]}).catch(e=>{throw t(String(e))});W.lost.then(e=>t(e.message,`The graphics card stopped drawing. Reload the page to start again.`)),W.onuncapturederror=e=>{console.error(e.error.message),i0<100&&t(`Does not run here`)};var th=n(W,`sim`,dm),nh=.4*Math.cbrt(4.18879/of),rh=Math.ceil(.45/nh),ih=Array.from({length:rh*2+1},(e,t)=>(t-rh)*nh),ah=()=>(Math.random()-.5)*nh*.1,oh=ih.flatMap(e=>ih.flatMap(t=>ih.map(n=>[e,t,n]))).sort((e,t)=>Math.hypot(...e)-Math.hypot(...t)).slice(0,of),sh=e=>{let t=0;for(let n=0;n<8;n++)t|=(e>>n&1)<<3*n;return t},ch=e=>e.reduce((e,t,n)=>e|sh(Math.floor((t+1)*20))<<n,0);oh.sort((e,t)=>ch(e)-ch(t));var lh=V?function(e,t){let n=new Float32Array(e*12),{axis:r,e1:i,e2:a}=z,o=[];for(;o.length<e;)if(o.length<e*dl){let e=-.26*Math.log((1-Math.random())*(1-Math.random())),t=Math.random()*6.2832,n=ul()*.011;if(e>.98)continue;o.push({x:[0,1,2].map(o=>e*(Math.cos(t)*i[o]+Math.sin(t)*a[o])+n*r[o]),r:e,spin:r})}else{let e=.12*eu/Math.sqrt((1-Math.random())**(-2/3)-1),t=ll([ul(),ul(),ul()]);if(!(e<.6*eu))continue;o.push({x:[t[0]*e,t[1]*e,t[2]*e],r:e,spin:ll([ul(),ul(),ul()])})}return o.sort((e,t)=>e.r-t.r).forEach(({x:i,r:a,spin:o},s)=>{let c=a*Math.sqrt(L/(a*a+tu**2)+nu*s/e/(a*a+t)**1.5),l=ll(cl(o,i));n.set([...i,0,...l.map(e=>(e+ul()*ru)*c),0,0,0,0,o===r?a*c:0],s*12)}),n}(H,um):new Float32Array(H*12);if(!V)for(let e=0;e<H;e++){let t=e<of?-1:1,[n,r,i]=oh[e%of];lh.set([t*.8+n+ah(),r+ah(),i+ah(),0,0,t*.25,0,0],e*12)}var uh=W.createBuffer({size:lh.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC});W.queue.writeBuffer(uh,0,lh);var dh=e=>W.createBuffer({size:e,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC}),eg=[uh,dh((V?up+ep:ep)*4),dh(H*4),dh((V?im+33**3:H)*16),dh(H*lf*4),dh(H*4)],tg=W.createBuffer({size:128,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),ng=W.createBuffer({size:80,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),rg=dh(H*(V?80:16)),G=20,ig=W.createBuffer({size:H*G*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC}),ag=new Float32Array(H*G);for(let e=0;e<H;e++)ag[e*G]=1,ag[e*G+3]=lh[e*12+11];W.queue.writeBuffer(ig,0,ag);var og=[...eg,tg,ng,rg,ig],sg=W.createBindGroupLayout({entries:og.map((e,t)=>({binding:t,visibility:GPUShaderStage.COMPUTE,buffer:{type:e===tg||e===ng?`uniform`:`storage`}}))}),cg=W.createBindGroup({layout:sg,entries:og.map((e,t)=>({binding:t,resource:{buffer:e}}))}),K=(e,t=H)=>({groups:Math.ceil(t/64),pipe:W.createComputePipeline({layout:W.createPipelineLayout({bindGroupLayouts:[sg]}),compute:{module:th,entryPoint:e}})}),lg=K(`gravity`),ug=K(V?`stir`:`push`),dg=K(`insert`),e_=K(`integrate`),t_=K(`clear`,ep),n_=[K(`density`),K(V?`water`:`force`)],r_=V?K(`home`):void 0,i_=!1,a_=V?[K(`wipe`,U**3*4+2),K(`gather`),K(`list`,U**3),K(`join1`,4096),K(`join2`,512),K(`join3`,64),K(`field`,33**3)]:[],o_=V?[K(`burn`)]:[],s_=V?[K(`fall`),K(`grow`),...o_]:[],c_=V?[K(`swell`)]:[],l_=V?K(`shine`):void 0,u_=e=>a1[3]?[t_,dg,...a_,...o_,...c_]:[t_,dg,...i1()?n_:[],...e%cf?[]:[...a_,lg,...s_],e_],d_={getItem(e){try{return localStorage.getItem(e)}catch{return null}},setItem(e,t){try{localStorage.setItem(e,t)}catch{}}};function e1(e,t){let n=document.querySelector(`input[name=${e}]`),r=e===`pace`||e===`mouse`,i=r?parseFloat(d_.getItem(e)??``):NaN,a=()=>n.style.setProperty(`--at`,n.value);return n.value=String(i>=0&&i<=1?i:t),a(),n.oninput=()=>{r&&d_.setItem(e,n.value),a()},n.ondblclick=()=>{n.value=String(t),n.dispatchEvent(new Event(`input`))},n}var t1=e1(`pace`,Math.sqrt(af/rf)),n1=Object.entries(np).map(([e,[t,n,r,i]])=>({to:n,input:e1(e,r),get value(){return t+(n-t)*this.input.valueAsNumber**i}})),r1=()=>[.004*(V?rf*t1.valueAsNumber**2:1),...n1.map(e=>e.value)],i1=()=>!V||q[2]<n1[1].to*.99||q[3]>.01,q=r1(),a1=ad,o1=document.querySelector(`#speed`),s1=document.querySelector(`#dials`),c1=document.querySelector(`#fold`),l1=e=>{s1.hidden=!e,c1.ariaExpanded=String(e)};o1.hidden=!V,l1(!V||(d_.getItem(`panel`)??(innerWidth<600||innerHeight<800?`closed`:`open`))!==`closed`),c1.onclick=()=>{l1(!!s1.hidden),d_.setItem(`panel`,s1.hidden?`closed`:`open`)};var u1=new r(W),d1=document.querySelector(`canvas`),e0=function(e,t,r,i,a,o,s,c){let l=t.getContext(`webgpu`),d=navigator.gpu.getPreferredCanvasFormat();l.configure({device:e,format:d});let h=e.createBuffer({size:64,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),g=e.createSampler({magFilter:`linear`,minFilter:`linear`}),_={dots:n(e,`dots`,D(i)),balls:n(e,`balls`,ne(i)),smooth:n(e,`smooth`,re(i)),shade:n(e,`shade`,O(i)),bloom:n(e,`bloom`,k),print:n(e,`print`,ie(i))},v=u(),y=e.createBuffer({size:v.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});e.queue.writeBuffer(y,0,v);let b={color:{srcFactor:`one`,dstFactor:`one`},alpha:{srcFactor:`one`,dstFactor:`one`}},x=(t,n)=>e.createRenderPipeline({layout:`auto`,vertex:{module:t,entryPoint:`full`},fragment:{module:t,targets:[{format:n}]}}),S=(t,n,r)=>e.createComputePipeline({layout:`auto`,compute:{module:t,entryPoint:n,constants:r}}),ee=e.createRenderPipeline({layout:`auto`,vertex:{module:_.balls,entryPoint:`ball`},fragment:{module:_.balls,entryPoint:`nearest`,targets:[{format:`r32float`}]},primitive:{topology:`triangle-strip`},depthStencil:{format:`depth32float`,depthCompare:`less`,depthWriteEnabled:!0}}),te=e.createRenderPipeline({layout:`auto`,vertex:{module:_.balls,entryPoint:`ball`},fragment:{module:_.balls,entryPoint:`splat`,targets:[{format:m,blend:b},{format:m,blend:b}]},primitive:{topology:`triangle-strip`}}),C=(t,n,r,i)=>e.createRenderPipeline({layout:T,vertex:{module:_.dots,entryPoint:t},fragment:{module:_.dots,entryPoint:n,targets:[{format:m,blend:r,writeMask:n===`shape`?0:GPUColorWrite.ALL}]},primitive:{topology:`triangle-strip`},depthStencil:{format:`depth32float`,depthCompare:i,depthWriteEnabled:n===`shape`}}),w=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.VERTEX,buffer:{type:`read-only-storage`}},{binding:2,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:`read-only-storage`}},{binding:3,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:`read-only-storage`}},{binding:4,visibility:GPUShaderStage.VERTEX,buffer:{type:`read-only-storage`}}]}),T=e.createPipelineLayout({bindGroupLayouts:[w]}),E={srcFactor:`one`,dstFactor:`one-minus-src-alpha`},A=[C(`body_vertex`,`shape`,void 0,`greater`),C(`body_vertex`,`body`,{color:E,alpha:E},`equal`),C(`light_vertex`,`light`,b,`greater-equal`)],ae=[[1,0,.045],[0,1,.045],[1,0,.02],[0,1,.02]].map(([e,t,n])=>S(_.smooth,`melt`,{DX:e,DY:t,WIDTH:n})),j=x(_.shade,m),M=S(_.bloom,`down`),oe=S(_.bloom,`up`),se=x(_.print,d),N=(t,n)=>e.createBindGroup({layout:t.getBindGroupLayout(0),entries:Object.entries(n).map(([e,t])=>({binding:+e,resource:t instanceof GPUBuffer?{buffer:t}:t}))});function P(t,n){let i=[],a=GPUTextureUsage.RENDER_ATTACHMENT,o=GPUTextureUsage.TEXTURE_BINDING,l=GPUTextureUsage.STORAGE_BINDING,u=(r,a,o=0)=>{let s=e.createTexture({size:[Math.max(1,t>>o),Math.max(1,n>>o)],format:r,usage:a});return i.push(s),s.createView()},d=u(`depth32float`,a),p=u(`r32float`,a|o|l),_=u(`r32float`,o|l),v=u(m,a|o),b=u(m,a|o),x=u(m,a|o),S=Array.from({length:f},(e,t)=>u(m,o|l,t+1)),C=S.slice(1).map((e,t)=>u(m,o|l,t+1)),T=e=>[Math.ceil(Math.max(1,t>>e)/8),Math.ceil(Math.max(1,n>>e)/8)];return{w:t,h:n,depth:d,near:p,colors:v,body:b,scene:x,free:()=>i.forEach(e=>e.destroy()),stars:e.createBindGroup({layout:w,entries:[h,r,s,c,y].map((e,t)=>({binding:t,resource:{buffer:e}}))}),surface:N(ee,{0:h,1:r}),splat:N(te,{0:h,1:r,2:p}),smooth:ae.map((e,t)=>({pipe:e,group:N(e,{0:h,1:t%2?_:p,2:t%2?p:_}),size:T(0)})),shade:N(j,{0:h,1:p,2:v,3:b}),bloom:[...S.map((e,t)=>({pipe:M,group:N(M,{0:t?S[t-1]:x,2:g,3:e}),size:T(t+1)})),...C.map((e,t)=>({pipe:oe,group:N(oe,{0:S[t],1:C[t+1]??S[t+1],2:g,3:e}),size:T(t+1)})).reverse()],print:N(se,{0:x,1:C[0],2:g})}}let ce;return function(n,{yaw:r,pitch:s,dist:c,from:u,to:d,move:f,pull:m,pan:g,hole:_,exact:v,balls:y,sky:b},x,S=1){let C=S*Math.min(devicePixelRatio,2,Math.sqrt(p/(innerWidth*innerHeight))),w=Math.max(1,Math.round(innerWidth*C)),T=Math.max(1,Math.round(innerHeight*C));ce&&ce.w===w&&ce.h===T||(ce?.free(),t.width=w,t.height=T,ce=P(w,T)),e.queue.writeBuffer(h,0,new Float32Array([r,s,w,T,c,performance.now()/1e3,u,d,f,m,_+1,+v,...g,0]));let E=ce,ne=(e,t,r,i,o=0,s)=>{let c=n.beginRenderPass({timestampWrites:a.pass(e),colorAttachments:t.map(e=>({view:e,loadOp:`clear`,storeOp:`store`})),depthStencilAttachment:s&&{view:s,depthClearValue:1,depthLoadOp:`clear`,depthStoreOp:`discard`}});c.setPipeline(r),c.setBindGroup(0,i),o?c.draw(4,o):c.draw(3),c.end()},D=(e,t)=>{let r=n.beginComputePass({timestampWrites:a.pass(e)});for(let e of t)r.setPipeline(e.pipe),r.setBindGroup(0,e.group),r.dispatchWorkgroups(...e.size);r.end()};if(o){let e=n.beginRenderPass({timestampWrites:a.pass(`stars`),colorAttachments:[{view:E.scene,loadOp:`clear`,storeOp:`store`,clearValue:[...b,1]}],depthStencilAttachment:{view:E.depth,depthClearValue:0,depthLoadOp:`clear`,depthStoreOp:`discard`}});if(e.setBindGroup(0,E.stars),x.cover<1)for(let t of A)e.setPipeline(t),e.draw(4,_>=0&&(y||t===A[2])?i*2:i);x.draw(e,w,T),e.end()}else ne(`surface`,[E.near],ee,E.surface,i,E.depth),ne(`splat`,[E.colors,E.body],te,E.splat,i),D(`smooth`,E.smooth),ne(`shade`,[E.scene],j,E.shade);D(`bloom`,E.bloom),ne(`print`,[l.getCurrentTexture().createView()],se,E.print)}}(W,d1,uh,H,u1,V,rg,ig),t0=document.querySelector(`pre`),n0=V?te(1)*4.3:.012,r0=x*10,J={yaw:0,pitch:V?.75:.3,dist:x,from:0,to:0,move:1,pull:0,pan:[0,0,0],hole:-1,exact:!1,balls:!1,sky:[0,0,0]},i0=0,Y=x,a0=!1,o0={x:0,y:0};async function s0(e,t,n){let r=W.createBuffer({size:n,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),i=W.createCommandEncoder();i.copyBufferToBuffer(e,t,r,0,n),W.queue.submit([i.finish()]),await r.mapAsync(GPUMapMode.READ).catch(()=>new Promise(()=>{}));let a=new Float32Array(r.getMappedRange()).slice();return r.destroy(),a}var X=function(e,t,n,r){let i,a,o,s=!1,c=0,l=0,u=[],d=0,f=new Set,p=new Float32Array(28),m={dive:0,goal:0,cover:0,text:``,scroll(e,t){return!m.goal&&!(e<0&&t)?!1:(m.goal=Math.min(1,Math.max(0,m.goal-e/ts)),!0)},glide(e){m.dive+=(m.goal-m.dive)*(1-Math.exp(-e*5)),!m.goal&&m.dive<.002&&(m.dive=0),m.dive&&!o&&(m.dive=Math.min(m.dive,.04))},step(r,g,_,v,y,b){let{dive:x}=m;if(m.text=``,m.cover=0,r.pull>.5&&(i??=is(e,t)),m.goal&&l!==r.to&&(o=void 0),!x)return o=void 0,r;if(c=r.to,!o&&!s&&(s=!0,h(r.to).finally(()=>{s=!1})),o&&a){let t=o,{atoms:i}=a,s=to(t,x),c=u.shift(),l=t.law!==9,h=t.law===1,S=t.sites[(t.middle+60)*8+3],ee=t.sites.length/8-60,te=r.yaw+g*.04;c!==void 0&&(e.queue.writeBuffer(a.clouds,c*256*32,ua(c)),f.add(c));let w=l?Math.min(t.fastest,s/(2.5*Math.sqrt(at*t.heat*it/uo(t,S)))):0;if(l){let a=e.createCommandEncoder(),o=w*Math.min(_,.034)*Math.min(b[0]/n,2),c=(v.x-v.oldX)/Math.max(o,1e-9),l=(v.y-v.oldY)/Math.max(o,1e-9);d++<40?i.run(a,20*t.tick,d<=22&&t.wild?t.wild:t.heat,60*t.tick,1):i.run(a,o,t.heat,t.tick*(t.packed?1500:1e5),s<2.5?1:1-Math.exp(-_/(.001+.2*rs(2.5,12,s))),v.here&&!y&&o>0&&(c||l)?[te,r.pitch,0,0,s,v.x,v.y,c,l,2*(t.packed?6:20)*it*b[5],t.packed?1:3]:void 0),e.queue.submit([a.finish()])}m.cover=rs(.05,.15,x),x>.02&&(m.text=ro(t,x,2*s/C*1e-10,w)),p.set([te,r.pitch,0,0,s,g%3600,m.cover,t.wide,t.reach,t.shake,x*26,1-rs(.27,da+.04,x),...t.tint,rs(da,da+.04,x),t.haze,t.focus,1-rs(.02,.7,s),85e-7,+t.packed,1-rs(5,13,18-s),+(t.wide>0&&t.law!==4),+l,ee,t.middle,+h])}return v.oldX=v.x,v.oldY=v.y,{...r,dist:r.dist*Math.max(.0022/r.dist,.4)**rs(0,.14,x)}},draw(t,n,r){if(!m.cover||!a||!o)return;p[2]=n,p[3]=r,e.queue.writeBuffer(a.look,0,p),t.setBindGroup(0,a.group),t.setPipeline(a.veil),t.draw(3);let i=p[15],s=p[24];i&&(t.setPipeline(a.grain),t.draw(4,s+60),t.setPipeline(a.cloud),t.draw(4,p[26]?s*2:s),i<1&&(t.setPipeline(a.veil),t.draw(3,1,0,1)))}};async function h(n){let[[s,[p]]]=await Promise.all([r(n),i??=is(e,t)]);if((a=await i)||(m.goal=0),!a||!m.dive||n!==c)return;if(s[1]===-1){m.goal=m.dive=0;return}let h=sa(s,p);a.atoms.load(h),e.queue.writeBuffer(a.sites,0,h.sites),d=0,l=n,o=h,u=[...new Set([...h.law===1?[8,9]:[],...h.sites.filter((e,t)=>t>=480&&t%8==3)])].filter(e=>e<11&&!f.has(e))}return m}(W,m,.004*rf*af,e=>Promise.all([s0(ig,e*G*4,80),s0(rg,(H+4*e+3)*16+12,4)]));async function c0(e,t,n){let[r,i]=await Promise.all([s0(uh,0,lh.byteLength),s0(ig,0,H*G*4)]),{yaw:a,pitch:o,dist:s,from:c,to:l,move:u,pull:d,pan:f}=J,p=Math.sin(a),m=Math.cos(a),h=Math.sin(o),g=Math.cos(o),_=[0,1,2].map(e=>(r[c*12+e]*(1-u)+r[l*12+e]*u)*d+f[e]),v=-1,y=n;for(let n=0;n<H;n++){let a=i[n*G];if(!a)continue;let[o,c,l]=[0,1,2].map(e=>r[n*12+e]+r[n*12+8+e]-_[e]),u=m*o+p*l,d=m*l-p*o,f=h*c+g*d+s;if(f<.4*s)continue;let b=1.7*innerHeight/2/f,x=Math.max(0,Math.hypot(innerWidth/2+u*b-e,innerHeight/2-(g*c-h*d)*b-t)-(a>1?te(a)*b:0));x<y&&(y=x,v=n)}return v}var l0=n0;setInterval(async()=>{if(!V||e||document.hidden)return;if(J.exact=Q.on,J.balls=q[4]>=.001,q[4]<.001&&!Q.on){J.hole=-1,l0=n0;return}let t=J.to,n=await s0(ig,0,H*G*4),r=-1;for(let e=0;e<H;e++)n[e*G]&&n[e*G+1]===-1&&(r<0||n[e*G]>n[r*G])&&(r=e);if(Q.on&&(r=0),J.hole=r,J.pull<.05){l0=n0;return}if(t!==J.to)return;let[i,a]=[n[t*G],n[t*G+1]];i?l0=Math.max(n0,a===-1?(Q.on?.6:1)*2*q[1]*n[t*G+16]/b/25*14:te(i)*(i>1?4:1)):(X.goal=0,Object.assign(J,{from:t,to:a,move:0}))},300);async function u0(e,t,n){if(a0||J.move<.95)return!1;a0=!0;let r=await c0(e,t,n);return a0=!1,r<0||X.goal||X.dive?!1:(r!==J.to&&Object.assign(J,{from:J.to,to:r,move:0}),!0)}var d0=document.querySelector(`#pan`),ev=!1,tv=!1;function nv(e,t){let n=Math.sin(J.yaw),r=Math.cos(J.yaw),i=Math.sin(J.pitch),a=Math.cos(J.pitch),o=-i*t;J.pan=[J.pan[0]+r*e-n*o,J.pan[1]+a*t,J.pan[2]+n*e+r*o];let s=Math.hypot(...J.pan);s>1.5&&(J.pan=J.pan.map(e=>e*1.5/s))}d0.onclick=()=>{ev=!ev,tv=!1,X.goal=0,d0.ariaPressed=String(ev),d1.style.cursor=ev?`grab`:``,!ev&&J.dist<2.76&&u0(innerWidth/2,innerHeight/2,1/0)};var rv=document.querySelector(`#bang`),Z=document.querySelector(`#age`),iv=V?K(`fog`):void 0,av=0,ov=!1,sv=0;rv.onclick=()=>{Q.on=!1,uv.ariaPressed=`false`,W.queue.writeBuffer(uh,0,ou(lh,id(),rd())),av=B.first,ov=!0,i_=tv=!1,X.goal=X.dive=0,q[4]=0,Object.assign(J,{pull:0,pan:[0,0,0],hole:-1,from:0,to:0,move:1}),clearTimeout(sv);let e=W.createCommandEncoder(),t=e.beginComputePass();W.queue.writeBuffer(tg,0,new Float32Array(32)),t.setBindGroup(0,cg),t.setPipeline(iv.pipe),t.dispatchWorkgroups(iv.groups),t.end(),W.queue.submit([e.finish()])};function cv(...e){let t=W.createCommandEncoder(),n=t.beginComputePass();n.setBindGroup(0,cg);for(let{pipe:t,groups:r,times:i=1}of e){n.setPipeline(t);for(let e=0;e<i;e++)n.dispatchWorkgroups(r)}n.end(),W.queue.submit([t.finish()])}function lv(){W.queue.writeBuffer(uh,0,lh),W.queue.writeBuffer(tg,0,new Float32Array([...q,0,0,...a1,...Array(12).fill(0)])),cv({...K(`settle`),times:80},K(`wind`))}var uv=document.querySelector(`#hole`),dv=V?K(`dig`):void 0,ey=V?K(`lure`):void 0,ty=1.15,Q={on:!1,time:0,next:0,turn:-1,since:0,start:!1,x:[0,0,0],v:[0,0,0]},ny=()=>new Float32Array([...q,+i1(),av,...a1,Q.on?Q.time:0,+Q.start,Math.max(Q.turn,0),Q.on&&Q.turn>=0&&Q.since<2.5?lm.pull:0,...Q.x,Q.on&&Q.turn>=0?Q.since:0,...Q.v,i0%2*2]);uv.onclick=()=>{let e=av>0;av=X.goal=X.dive=0,a1=ad,ov=tv=!1,clearTimeout(sv),Z.style.opacity=`0`,Q.on=!Q.on,uv.ariaPressed=String(Q.on),J.sky=[0,0,0],Q.on?(Object.assign(Q,{time:1e-4,next:2.5,turn:-1,since:0,start:!1}),e&&(q=r1(),lv()),Object.assign(J,{from:J.to,to:0,move:0,hole:0,exact:!0}),Y=ty,q[1]=iy(),W.queue.writeBuffer(tg,0,ny()),cv(dv),ry(`A black hole in the middle of the galaxy`)):(Object.assign(J,{pull:0,pan:[0,0,0],hole:-1,from:0,to:0,move:1}),i_=!1,q=r1(),Y=x,lv())};var ry=e=>{clearTimeout(sv),Z.hidden=!1,Z.style.opacity=`1`,Z.textContent=e,sv=window.setTimeout(()=>{Z.style.opacity=`0`},6e3)},iy=()=>.05*Math.min(3,Math.max(.4,Math.cbrt(n1[0].value/.05)));function ay(e,t,n,r){let i=Math.hypot(...e),a=e.map(e=>e/i),o=a.reduce((e,n,r)=>e+n*t[r],0),s=Math.max(t.reduce((e,t)=>e+t*t,0)-o*o,0)/i**2,c=1-r/i;return a.map((e,a)=>e*(-n/i**2*c**2-1.5*r*s-L*i/(i*i+tu**2))+t[a]*r*o/(i*i*c))}function oy(){q[0]=.004*Math.min(1,1.3*Math.sqrt(t1.valueAsNumber)),q[1]=iy();let e=q[0],t=cm.pull*q[1]/.05,n=2*t/25;if(Q.time+=e,Q.start=!1,Q.time>Q.next){Q.next=Q.time+lm.every*(.8+.4*Math.random()),Q.turn=(Q.turn+1)%lm.turns,Q.since=0,Q.start=!0,ry(`A star cluster comes too close`);let{axis:e,e1:r,e2:i}=z,a=Math.random()*6.2832,o=(.3+.5*Math.random())*(Math.random()<.5?-1:1),s=1.25,c=4.2*n*(.9+.4*Math.random()),l=r.map((e,t)=>e*Math.cos(a)+i[t]*Math.sin(a)),u=r.map((t,n)=>(-t*Math.sin(a)+i[n]*Math.cos(a))*Math.cos(o)+e[n]*Math.sin(o)),d=e=>-t/e+L/2*Math.log(e*e+tu**2),f=.5*(t/s+L)*.5+d(s),p=Math.sqrt(2*(f-d(c))*c**3/(c-n)),m=p*(s-n)/s**2,h=(1-n/s)*Math.sqrt(Math.max(2*(f-d(s))-p**2*(s-n)/s**3,0));Q.x=l.map(e=>e*s),Q.v=u.map((e,t)=>e*m-l[t]*h)}if(Q.turn>=0&&!Q.start)for(let r=0;r<6;r++){let r=e/6,i=ay(Q.x,Q.v,t,n);Q.v=Q.v.map((e,t)=>e+i[t]*r),Q.x=Q.x.map((e,t)=>e+Q.v[t]*r)}Q.since+=e}function sy(){let e=od(av,q,t1.valueAsNumber,n1[0].value,n1[1].to);av=e.age,a1=e.space,J.sky=e.sky,ov&&e.dist&&(J.dist=Y=e.dist,J.pull=0),Z.hidden=!1,Z.style.opacity=`1`,Z.textContent=e.text,av||(sv=window.setTimeout(()=>{Z.style.opacity=`0`},6e3))}var cy=new Map,ly=e=>{cy.delete(e.pointerId)};onpointerdown=e=>{e.target instanceof HTMLInputElement||(e.isPrimary&&cy.clear(),cy.set(e.pointerId,{x:e.clientX,y:e.clientY}),o0=cy.size>1?{x:NaN,y:NaN}:{x:e.clientX,y:e.clientY})},onpointerup=onpointercancel=ly;function uy(e,t,n){tv=ov=!1,(Q.on&&!J.to||!X.scroll(Math.log(e),!ev&&J.pull>.9&&J.move>.95&&Y<=l0*1.01&&J.dist<l0*1.15))&&(!ev&&e<1&&J.pull<.03&&u0(t,n,1/0),Y=Math.min(r0,Math.max(n0,Y*e)))}var $={x:0,y:0,oldX:0,oldY:0,here:!1};onpointermove=e=>{let t=e.clientX,n=e.clientY;e.pointerType===`mouse`&&!e.buttons&&ly(e);let r=cy.get(e.pointerId);if(r){let i=[...cy].find(([t])=>t!==e.pointerId)?.[1],a=i?.5:1,o=(t-r.x)*a,s=(n-r.y)*a,c=i&&Math.hypot(r.x-i.x,r.y-i.y);if(r.x=t,r.y=n,ev&&V){let e=2*J.dist/C/innerHeight;nv(-o*e,s*e),tv=!1}else J.yaw-=o*.005,J.pitch-=s*.005;i&&(t=(t+i.x)/2,n=(n+i.y)/2,V&&uy((c/Math.max(1,Math.hypot(r.x-i.x,r.y-i.y)))**1.5,t,n))}$.x=(t*2-innerWidth)/innerHeight,$.y=1-n*2/innerHeight,(e.buttons||e.target!==d1||!$.here)&&($.oldX=$.x,$.oldY=$.y),$.here=e.target===d1},document.documentElement.onpointerleave=()=>{$.here=!1},V&&(d1.onclick=async e=>{!ev&&!X.dive&&Math.hypot(e.clientX-o0.x,e.clientY-o0.y)<(matchMedia(`(pointer: coarse)`).matches?12:5)&&await u0(e.clientX,e.clientY,30)&&(Y=Math.min(Y,l0*1.6))},d1.addEventListener(`wheel`,e=>{e.preventDefault(),uy(Math.exp(Math.max(-80,Math.min(80,e.deltaY))*(e.ctrlKey?.012:.0045)),e.clientX,e.clientY)},{passive:!1})),onkeydown=e=>{e.metaKey||e.ctrlKey||e.altKey||(e.key===`Escape`&&(Y=Q.on?ty:x,tv=!0,X.goal=0,Q.on&&J.to&&Object.assign(J,{from:J.to,to:0,move:0})),e.key.toLowerCase()===`m`&&(location.hash=V?`liquid`:`loose`))},onhashchange=()=>{V===(location.hash===`#liquid`)&&location.reload()},V&&lv();var dy=performance.now(),e2=!1,t2=1,n2=17,r2=0,i2=dy,a2=4e3,o2=!1;function s2(e){n2+=(Math.min(e,r2,r2>.7*e?60:17)-n2)*.02;let t=dy-i2;if(n2>21&&t2>.5&&t>1e3)o2&&t<6e3&&(a2*=2),t2=Math.max(.5,t2*Math.min(.9,Math.max(.6,Math.sqrt(17/n2)))),o2=!1;else if(n2<18&&t2<1&&t>a2)t2=Math.min(1,t2*1.2),o2=!0;else return;i2=dy,n2=17}var c2=0,l2=0,u2=0;async function d2(){if(!V||g||c2>100)return;let e=performance.now();await W.queue.onSubmittedWorkDone();let t=performance.now(),n=(t-Math.max(e,u2))/1e3;if(u2=t,(++c2>20||c2>3&&n>.25)&&(l2+=n),l2<=4||c2>100)return;c2=101;let r=h.find(e=>e<H);r&&(sessionStorage.setItem(`stars`,String(r)),location.reload())}requestAnimationFrame(function t(n){if(e||(requestAnimationFrame(t),n-dy<10))return;let r=Math.min(.25,(n-dy)/1e3);s2(n-dy),dy=n,Y=Math.max(Y,l0);let i=J.dist,a=ev&&!tv;if(X.glide(r),X.dive<.05&&(J.dist*=(Y/J.dist)**(1-Math.exp(-r*5))),J.move+=(1-J.move)*(1-Math.exp(-r*10)),a)nv($.x*(i-J.dist)/C,$.y*(i-J.dist)/C);else{let e=1-Math.exp(-r*8);J.pull+=((V?1-du(1.2,x*.95,J.dist):0)-J.pull)*e,J.pan=J.pan.map(t=>t*(1-e))}q=r1().map((e,t)=>q[t]+(e-q[t])*(1-Math.exp(-r*8))),av&&sy(),Q.on&&oy(),W.queue.writeBuffer(tg,0,ny());let o=X.step(J,n/1e3,r,$,ev,q);X.text?(Z.hidden=!1,Z.style.opacity=`1`,Z.textContent=X.text):e2&&!av&&(Z.style.opacity=`0`),e2=!!X.text,u1.begin();let s=W.createCommandEncoder(),c=s.beginComputePass({timestampWrites:u1.pass(`physics`)});c.setBindGroup(0,cg),Q.on&&Q.start&&(c.setPipeline(ey.pipe),c.dispatchWorkgroups(ey.groups)),r_&&i_&&q[4]<.001&&!Q.on&&(c.setPipeline(r_.pipe),c.dispatchWorkgroups(r_.groups)),i_=q[4]>=.001;for(let e=0;e<nf;e++,i0++)for(let e of u_(i0))c.setPipeline(e.pipe),c.dispatchWorkgroups(e.groups);W.queue.writeBuffer(ng,0,new Float32Array([J.yaw,J.pitch,0,0,$.oldX,$.oldY,$.x,$.y,V?J.dist:3,J.from,J.to,J.move,J.pull,r,Q.on?1+i0%8:0,0,...J.pan,0])),$.oldX=$.x,$.oldY=$.y,c.setPipeline(ug.pipe),c.dispatchWorkgroups(ug.groups),l_&&!(av&&av<B.disc)&&(c.setPipeline(l_.pipe),c.dispatchWorkgroups(l_.groups)),c.end(),e0(s,o,X,t2);let l=u1.end(s);W.queue.submit([s.finish()]),l();let u=performance.now();W.queue.onSubmittedWorkDone().then(()=>{r2=performance.now()-u}),d2(),t0.hidden||(t0.textContent=Object.entries(u1.ms).map(([e,t])=>`${e.padEnd(8)} ${t.toFixed(2)} ms`).join(`
`))});