(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e=!1;function t(t,n){return e=!0,document.body.className=`off`,n&&(document.querySelector(`#sorry`).textContent=n),Error(t)}function n(e,t,n){let r=e.createShaderModule({code:n,label:t}),i=n.split(`
`);return r.getCompilationInfo().then(e=>{for(let n of e.messages)if(n.type===`error`){let e=Math.max(0,n.lineNum-3);console.error(`WGSL ${t}:${n.lineNum}:${n.linePos} ${n.message}
`+i.slice(e,n.lineNum+2).map((t,n)=>`${e+n+1}| ${t}`).join(`
`))}}),r}var r=class{max;ms={};names=[];free=[];set;buf;constructor(e,t=32){if(this.max=t,e.features.has(`timestamp-query`)){this.set=e.createQuerySet({type:`timestamp`,count:t*2}),this.buf=e.createBuffer({size:t*16,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC});for(let n=0;n<4;n++)this.free.push(e.createBuffer({size:t*16,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}))}}begin(){this.names=[]}pass(e){if(!this.set||this.names.length>=this.max)return;let t=this.names.push(e)-1;return{querySet:this.set,beginningOfPassWriteIndex:t*2,endOfPassWriteIndex:t*2+1}}end(e){let t=this.names,n=t.length?this.free.pop():void 0,r=t.length*16;return n?(e.resolveQuerySet(this.set,0,t.length*2,this.buf,0),e.copyBufferToBuffer(this.buf,0,n,0,r),()=>{n.mapAsync(GPUMapMode.READ,0,r).then(()=>{let e=new BigInt64Array(n.getMappedRange(0,r)),i={};t.forEach((t,n)=>{i[t]=(i[t]??0)+Number(e[n*2+1]-e[n*2])/1e6});for(let e in i)i[e]>=0&&i[e]<1e3&&(this.ms[e]=this.ms[e]===void 0?i[e]:this.ms[e]*.92+i[e]*.08);n.unmap(),this.free.push(n)}).catch(()=>{})}):()=>{}}},i=[[``,`Look around`,matchMedia(`(hover: none)`).matches?`Drag to turn the galaxy and pinch to zoom. Tap a star to fly to it, keep zooming to go inside.`:`Drag to turn the galaxy and scroll to zoom. Click a star to fly to it, keep scrolling to go inside, Esc to come back.`],[`[name=pace]`,`Speed`,`How fast time runs. All the way to the left it stands still.`],[`#bang`,`Big Bang`,`Starts from the beginning of the universe and lets the galaxy form.`],[`#hole`,`Black hole`,`Puts a black hole into the middle and takes you there. Press again to go back.`],[`#pan`,`Slide`,`With this on, dragging slides the view instead of turning it.`],[`#dials`,`Sliders`,`<dl><dt>Gravity<dd>how hard stars pull<dt>Density<dd>lower it: they flow like water<dt>Thickness<dd>from water to honey<dt>Stickiness<dd>stars that touch become one</dl>`]],a=56,o=288,s=.012,c=.96,l=7;function u(e,t){let n=0;for(let r=0;r<220;r++){let i=(r+.5)/220*Math.PI/2,a=t*Math.sin(i);n+=t*Math.cos(i)/Math.sqrt(Math.max(1/(e*e)-a*a+a*a*a,1e-13))}return n*Math.PI/2/220}function d(){let e=new Float32Array(a*o),t=1.5*Math.sqrt(3);for(let n=0;n<a;n++){let r=(Math.sqrt(s)+(Math.sqrt(c)-Math.sqrt(s))*n/55)**2,i=1/r/Math.sqrt(1-r),a=Math.asin(Math.min(1,t/i)),d=r<2/3?Math.PI-a:a,f=0,p=1,m=0;for(let a=1;a<=260&&m<o;a++){let s=d*(1-Math.exp(-a*.06)),c=i*Math.sin(s),h;h=s<=Math.PI/2?u(c,r):2*u(c,1/(-2/Math.sqrt(3)*c*Math.cos((Math.acos(Math.min(1,t/c))+2*Math.PI)/3))*(1-1e-9))-u(c,r);let g=Math.cos(s);for(;m<o&&m/287*l<=h;m++)e[n*o+m]=p+(g-p)*((m/287*l)**2-f**2)/Math.max(h**2-f**2,1e-12);f=h,p=g}for(;m<o;m++)e[n*o+m]=p}return e}var f=`const LEAST = ${s};
fn leaves(u: f32, psi: f32) -> f32 {
  let y = clamp((sqrt(u) - ${Math.sqrt(s)}) / ${Math.sqrt(c)-Math.sqrt(s)}, 0., .9999) * 55.; let x = clamp(psi / ${l}., 0., .9999) * 287.; let at = u32(y) * ${o}u + u32(x); let whole = floor(x); let f = (x * x - whole * whole) / (2. * whole + 1.);   // a cosine starts out flat, like a square
  return mix(mix(paths[at], paths[at + 1u], f), mix(paths[at + ${o}u], paths[at + 289u], f), fract(y));
}`,p=14,m=2,h=16,g=1.1,_=.03/77,v=125,y=3.6,ee=25e-5,b=8;function te(){let e=.55*(16*O+.016),t=`
struct P { pos: vec3f, rho: f32, vel: vec3f, heat: f32, acc: vec3f, du: f32 }
${j}${M}
struct View { cam: Cam, dist: f32, time: f32, start: f32, goal: f32, part: f32, pull: f32, hole: f32, exact: f32, pan: vec3f }   // the beginning of struct Lens in render.ts
struct Now { time: f32, seconds: f32, first: u32, turned: f32 }   // time: of the galaxy; turned: the same for pulsars, see MOST; seconds: of the clock on the wall; first: star to look from
@group(0) @binding(0) var<uniform> lens: View;
@group(0) @binding(1) var<uniform> now: Now;
@group(0) @binding(2) var<storage, read> q: array<P>;
@group(0) @binding(3) var<storage, read> body_of: array<Body>;
fn lookAt() -> vec3f { return mix(q[u32(lens.start)].pos, q[u32(lens.goal)].pos, lens.part) * lens.pull + lens.pan; }
fn reach() -> f32 { return clamp(lens.dist, .02, .25); }   // so close to what the camera looks at a star has to be for the extra places
`;return{watching:t+`
struct Item { who: atomic<u32>, born: f32, seen: f32, spun: f32 }   // who: number of the star + 1, 0 = free; seen: since when it is drawn; spun: when it was born by the clock for pulsars
@group(0) @binding(4) var<storage, read_write> items: array<Item>;
/** Gives back the places of those that are over, or if something else happened to the star. */
@compute @workgroup_size(${h}) fn tend(@builtin(global_invocation_id) id: vec3u) {
  let who = atomicLoad(&items[id.x].who); if (who == 0u) { return; } let b = &body_of[who - 1u]; let far = id.x >= ${p}u && (lens.dist > 1. || distance(q[who - 1u].pos, lookAt()) > 2. * reach());
  if ((*b).stage != 8. || (*b).mass < 1. || far || now.time - items[id.x].born > ${g}) { atomicStore(&items[id.x].who, 0u); }
}
fn claim(at: u32, i: u32, age: f32) { if (atomicLoad(&items[at].who) == 0u && atomicCompareExchangeWeak(&items[at].who, 0u, i + 1u).exchanged) { items[at].born = now.time - age; items[at].seen = select(now.seconds, now.seconds - 9., age < .01); items[at].spun = now.turned - age; } }
@compute @workgroup_size(64) fn find(@builtin(global_invocation_id) id: vec3u) {
  let i = now.first + id.x; if (i >= ${w}u) { return; } let b = &body_of[i]; if ((*b).stage != 8. || (*b).mass < 1. || (*b).host == -1.) { return; }
  let age = (*b).done * 20.; if (age > ${.8*g}) { return; } let lot = u32(own(i + 5501u) * 16777215.);   // done: see burn, this stage takes 20
  let place = lot % ${p}u; if (atomicLoad(&items[place].who) == i + 1u) { return; }
  if (age < .04 && own(i + 8807u) < ${Math.min(1,4300/w).toFixed(7)}) { claim(place, i, age); return; }   // so few of them that new ones come one by one
  if (lens.dist < 1. && distance(q[i].pos, lookAt()) < reach()) { claim(${p}u + lot % ${m}u, i, age); }
}`,drawing:t+`
struct Item { who: u32, born: f32, seen: f32, spun: f32 }
@group(0) @binding(4) var<storage, read> items: array<Item>;
struct V { @builtin(position) clip: vec4f, @location(0) @interpolate(flat) middle: vec3f, @location(1) @interpolate(flat) beam: vec4f, @location(2) @interpolate(flat) k: vec2f }   // middle: from the camera; beam: magnetic pole, from the camera, w: how strong; k: how bright, light of the supernova
const LONG = ${9*O};   // a beam
/** Light of a supernova after so many days, 1 = at the peak: nickel turns into cobalt (half of it in 6.1 days) and that into iron (77 days), and what this sets free keeps the gas hot (Nadyozhin 1994). It takes about two weeks to get out. */
fn explosion(days: f32) -> f32 { return (6.45 * exp(-days / 8.8) + 1.45 * exp(-days / 111.3)) / 1.9 * (1. - exp(-days * days / 150.)); }
@vertex fn corner(@builtin(vertex_index) v: u32, @builtin(instance_index) n: u32) -> V {
  let none = V(vec4f(2., 2., 2., 1.), vec3f(0.), vec4f(0.), vec2f(0.)); let it = items[n]; if (it.who == 0u) { return none; } let i = it.who - 1u; let age = max(now.time - it.born, 0.); let t = age / ${g};
  let c = turn(lens.cam, q[i].pos + q[i].acc - lookAt()) + vec3f(0., 0., lens.dist); var bright = smoothstep(0., 1.5, now.seconds - it.seen) * smoothstep(1., .7, t);
  if (lens.hole > 0.) { bright *= smoothstep(.35, .6, distance(q[i].pos, q[u32(lens.hole) - 1u].pos)); }   // there the way of light is bent
  // the magnetic poles are not where the axis is, and a turning magnet loses energy: the turns get slower as 1 / sqrt(1 + age). Really it starts with about 50 turns in a second: here with one
  let boom = explosion(age / ${_}); let spin = normalize(body_of[i].spin + vec3f(1e-9, 2e-9, 1e-9)); let side = normalize(cross(spin, vec3f(.31, .2, .93))); let turns = ${v/y} * (sqrt(1. + ${2*y} * max(now.turned - it.spun, 0.)) - 1.); let at = fract(turns) * 6.2831853; let tilt = .35 + .8 * own(i + 99u);
  let beam = vec4f(turn(lens.cam, spin * cos(tilt) + (side * cos(at) + cross(spin, side) * sin(at)) * sin(tilt)), smoothstep(.02, .06, t));
  let r = max(LONG, ${e} * smoothstep(.01, .2, boom)); if (bright <= 0. || c.z < -r) { return none; }
  let px = ${A} * .5 * lens.cam.size.y; let uv = vec2f(vec2u(v & 1u, v >> 1u)) * 2. - 1.; var clip = vec4f(uv, .002 / max(c.z, .002), 1.);
  if (c.z > 1.3 * r) { clip = vec4f((c.xy / c.z * px + uv * (r * px / sqrt(c.z * c.z - r * r) * 1.15 + 1.)) * 2. / lens.cam.size, clip.z, 1.); }   // else it is all around the camera
  return V(clip, c, beam, vec2f(bright, boom));
}
@fragment fn glow(v: V) -> @location(0) vec4f {
  let d = normalize(vec3f((v.clip.xy / lens.cam.size * 2. - 1.) * vec2f(lens.cam.size.x / lens.cam.size.y, -1.) / ${A}, 1.)); let c = v.middle; let along = dot(c, d); let miss2 = max(dot(c, c) - along * along, 0.); var color = vec3f(0.);
  let miss = sqrt(miss2); let boom = v.k.y; if (boom > .001) { let halo = max(1. - miss / ${e}, 0.); color += mix(vec3f(1., .55, .28), vec3f(.75, .86, 1.), smoothstep(.15, .8, boom)) * boom * (halo * halo * halo * .5 + exp(-miss2 / ${(1.6*O)**2}) * 2.) * v.k.x; }
  let m = v.beam.xyz; let b = dot(d, m); let e = dot(m, c); let flat = max(1. - b * b, 1e-3); let s = clamp((b * along - e) / flat, -LONG, LONG); let t = along + b * s; let far = abs(s) / LONG;   // where the line of sight comes closest to the beam
  if (t > 0. && v.beam.w > 0.) { let off = d * t - c - m * s; let wide = LONG * (.012 + .075 * far); color += vec3f(.50, .72, 1.) * exp(-dot(off, off) / (wide * wide)) * exp(-far * 3.2) * smoothstep(1., .75, far) * min(1. / sqrt(flat), 4.) * .55 * v.beam.w * v.k.x; }
  let to_us = abs(e) / max(length(c), 1e-6); let hit = pow(to_us, 260.); if (hit > .003) { let halo = max(1. - miss / LONG, 0.); color += vec3f(.75, .88, 1.) * hit * pow(halo, 6.) * 2.5 * v.beam.w * v.k.x; }   // it sweeps right over us: a flash
  return vec4f(color, 0.);
}`}}function ne(e,t,r,i){let a=e.createBuffer({size:256,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC}),o=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),{watching:s,drawing:c}=te(),l=n(e,`watching`,s),u=n(e,`remnants`,c),d=GPUShaderStage.COMPUTE,f=GPUShaderStage.VERTEX,p=GPUShaderStage.FRAGMENT,m=(t,n)=>e.createBindGroupLayout({entries:[...[`uniform`,`uniform`,`read-only-storage`,`read-only-storage`,n].map((e,n)=>({binding:n,visibility:n?t:t|(t===f?p:0),buffer:{type:e}}))]}),g=[m(d,`storage`),m(f,`read-only-storage`)],_=g.map(n=>e.createBindGroup({layout:n,entries:[i,o,t,r,a].map((e,t)=>({binding:t,resource:{buffer:e}}))})),v=g.map(t=>e.createPipelineLayout({bindGroupLayouts:[t]})),y={srcFactor:`one`,dstFactor:`one`},ne,re,x,ie=0,C=0,T=0;return e.createComputePipelineAsync({layout:v[0],compute:{module:l,entryPoint:`tend`}}).then(e=>ne=e,console.error),e.createComputePipelineAsync({layout:v[0],compute:{module:l,entryPoint:`find`}}).then(e=>re=e,console.error),e.createRenderPipelineAsync({layout:v[1],vertex:{module:u,entryPoint:`corner`},fragment:{module:u,entryPoint:`glow`,targets:[{format:S,blend:{color:y,alpha:y}}]},primitive:{topology:`triangle-strip`},depthStencil:{format:`depth32float`,depthCompare:`greater-equal`,depthWriteEnabled:!1}}).then(e=>x=e,console.error),{items:a,now:()=>ie,watch(t,n){let r=Math.ceil(w/b/64)*64,i=new ArrayBuffer(16);T=(T+1)%b,ie+=n,C+=Math.min(n,ee),new Float32Array(i).set([ie,performance.now()/1e3,0,C]),new Uint32Array(i)[2]=T*r,e.queue.writeBuffer(o,0,i),ne&&re&&(t.setBindGroup(0,_[0]),t.setPipeline(ne),t.dispatchWorkgroups(1),n>0&&n<.02&&(t.setPipeline(re),t.dispatchWorkgroups(r/64)))},draw(e){x&&(e.setPipeline(x),e.setBindGroup(0,_[1]),e.draw(4,h))}}}var re=6,x=3e6,S=`rgba16float`,ie=[1e6,5e5,2e5,1e5,45e3],C=Math.min(Math.floor(Number(new URLSearchParams(location.search).get(`stars`)))||0,1e6),w=C>=1e3?C:(()=>{try{return Number(sessionStorage.getItem(`stars`))||0}catch{return 0}})()||ie[matchMedia(`(pointer: coarse)`).matches?4:0],T=w/4500,E=1/Math.cbrt(T),D=w*2.33,ae=4.6,O=.0028*E,oe=.009,k=e=>O+oe*E*(Math.cbrt(e)-1),A=1.7,j=`struct Cam { yaw: f32, pitch: f32, size: vec2f }
fn turn(cam: Cam, p: vec3f) -> vec3f {   // world to view, z points away from the camera
  let s = sin(vec2f(cam.yaw, cam.pitch)); let c = cos(vec2f(cam.yaw, cam.pitch));
  let q = vec3f(c.x*p.x + s.x*p.z, p.y, c.x*p.z - s.x*p.x); return vec3f(q.x, c.y*q.y - s.y*q.z, s.y*q.y + c.y*q.z);
}
fn turnBack(cam: Cam, p: vec3f) -> vec3f {
  let s = sin(vec2f(cam.yaw, cam.pitch)); let c = cos(vec2f(cam.yaw, cam.pitch));
  let q = vec3f(p.x, c.y*p.y + s.y*p.z, c.y*p.z - s.y*p.y); return vec3f(c.x*q.x - s.x*q.z, q.y, s.x*q.x + c.x*q.z);
}
`,M=`/** Stars that merged. mass: how many stars it is made of, 0 = swallowed; host: by whom, -1 = it is a black hole, -9 to -2 = just torn apart, waiting for the stars in it to come out; goal: number + 1 of the star it is about to fall into, 0 = none, -1 = being torn apart; orbit: the one it was born on (see calm).
spin: how it turns around itself, as angular momentum per mass, along its axis; angle: how far it has turned.
light, heavy: which part of it is hydrogen, helium, carbon, oxygen; neon, magnesium, silicon, iron. suns: how much of that there is, in masses of the sun, added up over the stars in it.
stage: 0 = nothing fuses, 1 to 6 = fuses hydrogen, helium, carbon, neon, oxygen, silicon, 7 = white dwarf, 8 = neutron star, 9 = cloud of gas; done: how much of that stage is over, 0 to 1; temp: of the surface, in kelvin, 0 = does not shine. */
struct Body { mass: f32, host: f32, goal: f32, orbit: f32, spin: vec3f, angle: f32, light: vec4f, heavy: vec4f, suns: f32, stage: f32, done: f32, temp: f32 }
fn hash(p: vec3f) -> f32 { let v = vec3u(vec3i(floor(p)) + 32768) * vec3u(1597334677u, 3812015801u, 2798796415u); let h = (v.x ^ v.y ^ v.z) * 1597334677u; return f32((h ^ (h >> 16u)) & 0xffffffu) / 16777215.; }
fn own(i: u32) -> f32 { return hash(vec3f(f32(i), 7., 3.)); }     // a number of its own for every star
fn size(mass: f32) -> f32 { return ${O} + ${oe*E} * (pow(mass, 1. / 3.) - 1.); }
/** The kind of thing star i is born as: 0 = star, 1 = gas giant, 2 = ice, 3 = rock, 4 = iron, 5 = carbon. */
fn kind(i: u32) -> i32 { let k = own(i + 60013u); return i32(k > .7) + i32(k > .8) + i32(k > .88) + i32(k > .95) + i32(k > .98); }
/** Its mass in suns. The big blue ones live in the disc, the old middle has only small ones left. */
fn birth(i: u32) -> f32 {
  let k = kind(i); let h = own(i); 
  switch k { case 1: { return .0003 * pow(40., h); } case 2: { return 1e-6 * pow(50., h); } case 3: { return 3e-7 * pow(50., h); } case 4: { return 5e-8 * pow(20., h); } case 5: { return 3e-6 * pow(5., h); } default: {} }   // from a third of Jupiter to 12 of them, up to Neptune, Mars to 5 earths, Mercury and smaller
  let blue = hash(vec3f(f32(i), 5., 9.)) < smoothstep(.12, .45, f32(i) / ${w}.); return select(.4 + .6 * h, 2.3 + 4. * h + select(0., 8., h > .985), blue);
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
  return (size(max(b.mass, 1.)) + ${O} * (.9 * h * h - .4)) * k; }
`,N=e=>`
struct P { pos: vec3f, rho: f32, vel: vec3f, heat: f32, acc: vec3f, du: f32 }
const R = ${.058*Math.cbrt(4096/e)};      // radius of a drawn ball, a bit more than the distance between particles
const FOCAL = ${A};
const DIST = f32(3);     // camera to centre
const SUN = vec3f(.48, .62, -.62);
${j}fn viewAt(cam: Cam, px: vec2f, z: f32) -> vec3f { let n = (px / cam.size * 2. - 1.) * vec2f(cam.size.x / cam.size.y, -1.) / FOCAL; return vec3f(n, 1.) * z; }
struct Full { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
@vertex fn full(@builtin(vertex_index) i: u32) -> Full { let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u)); return Full(vec4f(p.x * 2. - 1., 1. - p.y * 2., 0., 1.), p); }
`,se=e=>N(e)+`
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
}`,ce=4,le=5,P=2**14,F=`
const OLD = vec3f(1., .55, .20); const YOUNG = vec3f(.20, .42, 1.);
/** dist: camera to what it looks at. That is the middle of the galaxy, or, the more pull there is, a star: on the way (part) from one to the next. */
struct Lens { cam: Cam, dist: f32, time: f32, start: f32, goal: f32, part: f32, pull: f32, hole: f32, exact: f32, pan: vec3f, slice: f32, sky: vec3f }   // hole: number of the heaviest black hole + 1, 0 = there is none; exact: 1 = speeds near it are what someone far away would measure
/** A star as it is drawn. at: middle on the screen, depth, half its width in pixels; who: its number; k: that width over the radius of the ball, how much of a ball it is, its own number from 0 to 1, radius of the ball in pixels. */
struct Item { at: vec4f, color: vec3f, who: u32, k: vec4f }
struct Point { at: vec2f, depth: f32, size: f32, color: vec3f, plain: bool }   // plain: color is only how much of OLD and how much of YOUNG
/** A colour in 4 bytes, with one exponent for all three. */
fn tight(color: vec3f) -> u32 { let e = clamp(frexp(max(color.r, max(color.g, color.b)) + 1e-9).exp, -15, 16); let c = min(vec3u(ldexp(max(color, vec3f(0.)), vec3i(9 - e)) + .5), vec3u(511u)); return c.r | (c.g << 9u) | (c.b << 18u) | (u32(e + 15) << 27u); }
fn loose(c: u32) -> vec3f { return ldexp(vec3f(vec3u(c, c >> 9u, c >> 18u) & vec3u(511u)), vec3i(i32(c >> 27u) - 24)); }
/** A small star in 16 bytes: middle in 1/2048 of a pixel, size in 1/4096, if it is plain, depth, colour. */
fn pack(p: Point) -> vec4u {
  let x = vec2u((p.at + 16.) * 2048.); let s = u32(p.size * 4096. + .5) | (u32(p.plain) << 15u); return vec4u(x.x | (s << 24u), x.y | ((s >> 8u) << 24u), bitcast<u32>(p.depth), tight(p.color));
}
fn unpack(p: vec4u) -> Point { return Point(vec2f(p.xy & vec2u(0xffffffu)) / 2048. - 16., bitcast<f32>(p.z), f32((p.x >> 24u) | (((p.y >> 24u) & 127u) << 8u)) / 4096., loose(p.w), (p.y >> 31u) > 0u); }
/** What is the same for all stars, worked out once per picture (aim). x, y, z: how the camera is turned; look: what it looks at; for the heaviest black hole: where it is seen, its radius (0 = there is none), the middle of its shadow, where it is and how it moves. pairs: 1 = no place is so bright that three colours do not fit into two numbers (see splat); unit: steps of light per 1 for plain stars, 0 = too bright for one number; peak: brightest place of the last picture. */
struct Aim { x: vec3f, y: vec3f, z: vec3f, look: vec3f, hole: vec3f, rs: f32, shadow: vec3f, pairs: f32, at: vec3f, unit: f32, vel: vec3f, peak: f32 }`,ue=e=>N(e)+F+`
@group(0) @binding(0) var<uniform> lens: Lens;
@group(0) @binding(1) var<storage, read> q: array<P>;
@group(0) @binding(2) var<storage, read> made: array<vec4f>;   // w: radius of the star, 0 once another one has swallowed it, below 0 for a black hole: then it is the size of its shadow. After those, four for every star: how it is lit, see shine in main.ts
@group(0) @binding(3) var<storage, read> body_of: array<Body>;
@group(0) @binding(4) var<storage, read> paths: array<f32>;    // how light gets away from a black hole, see light.ts
const DOT = ${.0095*T**-.2};     // radius of the point of light that a star is from far away
@group(0) @binding(5) var<storage, read_write> bodies: array<Item>;
@group(0) @binding(6) var<storage, read_write> lights: array<Item>;
@group(0) @binding(7) var<storage, read_write> points: array<vec4u>;   // small stars. After those, four in one, the look of every star, see looks
@group(0) @binding(8) var<storage, read_write> many: array<atomic<u32>, 24>;   // how many of each, in the way the draw calls want it: 1 = are there small balls, 5 = big lights, 8 = groups of 64 points, 11 = points, 13 = big balls, 16 = groups of 64 small balls, 19 = small balls, 20 and 23 = the same for small lights. In the lists small ones stand in front, big ones at the end
@group(0) @binding(9) var<uniform> aim: Aim;
@group(0) @binding(10) var<storage, read_write> aiming: Aim;
${M}fn turned(v: vec3f) -> vec3f { return vec3f(dot(aim.x, v), dot(aim.y, v), dot(aim.z, v)); }
fn seen(i: u32) -> vec3f { return turned(q[i].pos + q[i].acc - aim.look) + vec3f(0, 0, lens.dist); }   // from the camera
const RS = 1. / 2.598;   // the edge of the hole is smaller than its shadow: light that comes closer than 3 / 2 * sqrt(3) times that falls in too
/** Middle of the shadow of a black hole that is seen at c, wide: how big, s: its spin. Light that goes along with its spin may pass closer, so the shadow sits a bit off to the other side. */
fn shade(c: vec3f, wide: f32, s: vec3f) -> vec3f { let rg = wide * RS * .5; let most = length(s) + 1e-20; let a = min(most / (rg * 5.+ 1e-20), 1.); return c + vec3f(-s.y, s.x, 0.) / most * 2. * rg * a; }
${f}
var<private> leaving: vec3f;   // the way the light sets out that reaches us, set by bent
/** Where a star seems to be when its light passes a black hole on the way. Light reaches us on two ways: around the near side and around the far side (second). It follows the exact paths of light.ts, but for stars very far behind a hole, where 4GM / (c^2 * distance) is as good. w: how much brighter that makes it. */
fn bent(o: vec3f, i: u32, second: bool) -> vec4f {
  leaving = -normalize(o); let none = vec4f(o, f32(!second)); if (aim.rs <= 0. || aim.hole.z < .002 || i == u32(lens.hole) - 1u) { return none; } let h = aim.hole;
  let rs = aim.rs; let away = o - h; let r = max(length(away), 1.02 * rs); let far = length(h); let to = -h / far; let up = away / r; let u = rs / r; let c = aim.shadow;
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
  if (aim.rs <= 0. || i == u32(lens.hole) - 1u) { return 1.; } let d = q[i].pos - aim.at; let r = max(length(d), 1e-4);
  let deep = sqrt(max(1. - aim.rs / r, .0004)); var w = q[i].vel - aim.vel; if (lens.exact > 0.) { w = (w + d / r * dot(w, d / r) * (1. / deep - 1.)) / deep; }   // what someone right there would measure
  var v = turned(w) / 5.; v *= min(1., .98 / (length(v) + 1e-20)); return deep * sqrt(1. - dot(v, v)) / (1. - dot(v, leaving));
}
/** The look of a star that follows from what it is made of: the light it gives off by itself, and if it shines, is gas, is gas that was in no star yet. Changes slowly and is costly, so it is kept, in 4 bytes, and worked out anew for an eighth of the stars per picture. */
struct Look { cold: vec3f, shining: bool, gas: bool, first: bool }
fn lookOf(i: u32) -> Look { let b = &body_of[i]; let shining = (*b).temp > 0.; let gas = (*b).stage == 9.; return Look(glowing((*b).temp) * select(0., clamp(.8 * pow(weight(*b), .3), .5, 1.7), shining), shining, gas, gas && (*b).light.z == 0.); }   // a world that does not shine only glows when a crash heated it
fn kept(i: u32) -> Look { let k = points[${2*e}u + i / 4u][i % 4u]; let c = vec3f(vec3u(k, k >> 10u, k >> 20u) & vec3u(1023u, 1023u, 511u)) / vec3f(1023., 1023., 511.); return Look(c * c * 1.7, ((k >> 29u) & 1u) > 0u, ((k >> 30u) & 1u) > 0u, (k >> 31u) > 0u); }
@compute @workgroup_size(64) fn looks(@builtin(global_invocation_id) id: vec3u) {
  let i = (id.x + u32(lens.slice)) * 4u; if (i >= ${e}u) { return; } var out: vec4u;
  for (var k = 0u; k < 4u && i + k < ${e}u; k++) { let l = lookOf(i + k); let c = vec3u(sqrt(min(l.cold / 1.7, vec3f(1.))) * vec3f(1023., 1023., 511.) + .5); out[k] = c.r | (c.g << 10u) | (c.b << 20u) | (u32(l.shining) << 29u) | (u32(l.gas) << 30u) | (u32(l.first) << 31u); }
  points[${2*e}u + i / 4u] = out;
}
@compute @workgroup_size(1) fn aimed() {
  let s = sin(vec2f(lens.cam.yaw, lens.cam.pitch)); let c = cos(vec2f(lens.cam.yaw, lens.cam.pitch)); let look = mix(q[u32(lens.start)].pos, q[u32(lens.goal)].pos, lens.part) * lens.pull + lens.pan;
  aiming.x = vec3f(c.x, 0., s.x); aiming.y = vec3f(s.y * s.x, c.y, -s.y * c.x); aiming.z = vec3f(-c.y * s.x, s.y, c.y * c.x); aiming.look = look; aiming.rs = 0.;   // the same as turn
  let room = exp2(floor(log2(16384. / max(aiming.peak, 1.)))); aiming.pairs = f32(aiming.peak > 0. && aiming.peak < 32.); aiming.unit = select(0., room, aiming.peak > 0. && room >= 1024.); aiming.peak = 0.;   // both leave room for four times the light of the last picture
  if (lens.hole > 0.) { let k = u32(lens.hole) - 1u; let wide = -made[k].w; let h = turn(lens.cam, q[k].pos + q[k].acc - look) + vec3f(0., 0., lens.dist); aiming.hole = h; aiming.rs = max(wide, 0.) * RS; aiming.shadow = shade(h, wide, turn(lens.cam, body_of[k].spin)); aiming.at = q[k].pos; aiming.vel = q[k].vel; }
}
var<workgroup> small: array<vec4u, 128>; var<workgroup> few: atomic<u32>; var<workgroup> first_at: u32;
/** Works out what one star looks like, once for the whole picture, and puts it on the lists it belongs to: its ball, the light around it, or, if it is only a few pixels wide, a point. grow: how far it has turned from a point (0) into a ball (1). */
fn sort_one(i: u32, second: bool) {
  let hole = made[i].w < 0.; let wide = abs(made[i].w); if (wide < 2e-4) { return; } var real = seen(i); if (hole) { real = shade(real, wide, turned(body_of[i].spin)); } if (real.z < .002) { return; }   // nothing to draw: before the costly part
  let way = bent(real, i, second); let o = way.xyz; if (o.z < .002 || way.w < .02) { return; } let there = smoothstep(.5, .53, o.z / lens.dist); if (there <= 0.) { return; }                      // stars right in front of the camera are in the way
  let px = FOCAL * .5 * lens.cam.size.y; let point = DOT * px / o.z; let most = DOT * px / ${ae} * 1.3; let ball = wide * px / o.z; let center = o.xy / o.z * px * 2. / lens.cam.size;
  if (any(abs(center) >= 1. + (18. * max(max(most, 1.5), ball * 3.4) + 2.) * 2. / lens.cam.size)) { return; }                                                                                  // beside the picture, however much it glows
  let heat = q[i].heat; let hot = max(heat - 1., 0.); let shift = shifted(i); var grow = smoothstep(.5 * most, 1.5 * most, ball); var look: Look; if (grow > 0. || hot > 7.) { look = lookOf(i); } else { look = kept(i); } let gas = look.gas; if (gas) { grow = 0.; }   // gas has no surface
  let far = smoothstep(.12, .45, f32(i) / ${e}.); let arm = clamp(heat, 0., 1.); let clear = clamp(1. + heat, 0., 1.); let glow = clamp(hot * shift, 0., 6.); let s3 = min(shift, 1.6);
  let warm = mix(mix(look.cold, vec3f(1., .42, .10), min(glow * select(.3, 2., look.shining || gas), 1.)), vec3f(1., .88, .74), smoothstep(.8, 4., glow));     // rubbing heats: orange first, then white
  let tint = f32(!hole) * (1. + .5 * glow) * s3 * s3 * s3 * mix(warm * vec3f(1., .5, .2), warm, clamp(shift, 0., 1.));
  let grown = sqrt(clamp(way.w, .05, 4.)) * select(1., 1. + 8. * min(glow, 1.), gas);
  let odd = min(max(glow, abs(1. - shift) * 3.), 1.); let plain = odd == 0. && !gas && grow == 0.; let dot = ${T**-.45} * way.w * mix(select(select(mix(OLD, YOUNG, far), vec3f(1. - far, far, 0.), plain) * (.22 + mix(.5, 1.7, far) * arm) * select(vec3f(1.), vec3f(.30, .16, .22), gas), vec3f(.022, .024, .042), look.first), tint * select(1.5, .16, gas), odd) * min(${Math.min(1,(2e5/w)**.4)}, point * point / 2.25) * min(1., wide / ${O*.12}) * clear;                  // old gold middle, young blue arms. first: gas from the big bang that was in no star yet, clear: below 1 while it is one bright fog with everything around it
  let depth = .002 / o.z; let k = grow * there; let edge = 2. / lens.cam.size; let h = select(own(i), -1. - own(i), !look.shining && !hole);   // below 0: a world that does not shine
  if (grow > 0.) { let size = ball * grown + 1.5; if (all(abs(center) < 1. + size * edge)) { 
    let it = Item(vec4f(center, depth, size), tint, i, vec4f(size / (ball * grown), grow, h, ball * grown));
    if (ball * grown > ${ce}.) { let at = atomicAdd(&many[13], 1u); if (at < ${e}u) { bodies[${e-1}u - at] = it; } else { atomicSub(&many[13], 1u); } }
    else { let at = atomicAdd(&many[19], 1u); if (at < ${e}u) { bodies[at] = it; if (at % 64u == 0u) { atomicAdd(&many[16], 1u); atomicStore(&many[1], 1u); } } }
  } }
  let color = mix(dot, tint * ${.55*Math.min(1,(w/2e5)**-.6)}, grow) * there; let size = grown * max(clamp(point, 1.5, max(most, 1.5)), ball * 3.4 * grow); if (hole || max(color.r, max(color.g, color.b)) < 1e-5 || any(abs(center) >= 1. + size * edge)) { return; }
  if (grow == 0. && size <= ${le}) { small[atomicAdd(&few, 1u)] = pack(Point((center * vec2f(.5, -.5) + .5) * lens.cam.size, depth, size, color, plain)); return; }
  let it = Item(vec4f(center, depth, size), color, i, vec4f(size / (ball * grown), k, h, ball * grown));
  if (size > ${le}) { let at = atomicAdd(&many[5], 1u); if (at < ${e}u) { lights[${e-1}u - at] = it; } else { atomicSub(&many[5], 1u); } }
  else { let at = atomicAdd(&many[23], 1u); if (at < ${e}u) { lights[at] = it; if (at % 64u == 0u) { atomicAdd(&many[20], 1u); } } }
}
@compute @workgroup_size(64) fn sort(@builtin(global_invocation_id) id: vec3u, @builtin(local_invocation_index) me: u32) {
  if (id.x < ${e}u) { sort_one(id.x, false); if (aim.rs > 0.) { sort_one(id.x, true); } }   // behind a black hole every star shows twice
  workgroupBarrier(); if (me == 0u) { let c = atomicLoad(&few); let at = atomicAdd(&many[11], c); first_at = at; atomicAdd(&many[8], (at + c + 63u) / 64u - (at + 63u) / 64u); }   // the whole group asks for room at once: a million stars at one counter would wait for each other
  workgroupBarrier(); let c = atomicLoad(&few); if (me < c) { points[first_at + me] = small[me]; } if (me + 64u < c) { points[first_at + me + 64u] = small[me + 64u]; }
}
`,I=e=>N(e)+F+`fn corona(d: f32) -> f32 { return smoothstep(.985, 1.02, d) * (.55 * exp((1. - d) * 6.) + .09 / max(d * d, .01)); }

@group(0) @binding(0) var<uniform> lens: Lens;
@group(0) @binding(1) var<storage, read> points: array<vec4u>;
@group(0) @binding(2) var<storage, read> many: array<u32, 24>;
@group(0) @binding(3) var<storage, read_write> sum: array<atomic<u32>>;
@group(0) @binding(4) var depth: texture_depth_2d;
@group(0) @binding(5) var<storage, read> lights: array<Item>;
@group(0) @binding(6) var<uniform> aim: Aim;
@group(0) @binding(7) var<storage, read_write> aimed: array<atomic<u32>, 32>;   // the same, 23 = pairs, 27 = unit, 31 = peak
@compute @workgroup_size(64) fn put(@builtin(global_invocation_id) id: vec3u) { if (id.x < many[11]) { splat(unpack(points[id.x]), 0., 0.); } }
@compute @workgroup_size(64) fn halo(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= many[23]) { return; } let o = lights[id.x]; splat(Point((o.at.xy * vec2f(.5, -.5) + .5) * lens.cam.size, o.at.z, min(o.at.w, ${le}.), o.color, false), o.k.x, o.k.y);
}
/** Looks for the brightest place, at every fourth pixel across and down: bright is where many stars crowd, and that is never just one pixel. The next picture has room for four times as much. */
@compute @workgroup_size(8, 8) fn glance(@builtin(global_invocation_id) id: vec3u) {
  let size = vec2u(lens.cam.size); let p = id.xy * 4u; if (any(p >= size)) { return; } let at = (p.y * size.x + p.x) * 3u; let c = atomicLoad(&sum[at + 2u]);
  let a = atomicLoad(&sum[at]); var light = vec2f(vec2u(a, c)) / ${P}.; if (bitcast<f32>(atomicLoad(&aimed[23])) > 0.) { light = vec2f(vec2u(a, atomicLoad(&sum[at + 1u]) - ((a >> 21u) << 10u)) & vec2u(0x1fffffu)) / ${P}. + vec2f(vec2u(c & 0xffffu, c >> 16u)) / max(bitcast<f32>(atomicLoad(&aimed[27])), 1.); }
  let most = bitcast<u32>(max(light.x, light.y)); if (most > atomicLoad(&aimed[31])) { atomicMax(&aimed[31], most); }   // red and blue. Positive numbers sort the same way as their bits
}
/** wide_as: how many times as wide as its ball, round: how much of a ball it is, both as in light below. */
fn splat(p: Point, wide_as: f32, round: f32) {
  let duo = p.plain && aim.unit > 0.; let tone = select(p.color, OLD * p.color.r + YOUNG * p.color.g, p.plain && !duo) * select(${P}., aim.unit, duo);
  let size = vec2i(lens.cam.size); let low = max(i32(ceil(p.at.y - p.size - .5)), 0); let high = min(i32(floor(p.at.y + p.size - .5)), size.y - 1); let balls = many[1] + many[13] > 0u;
  for (var y = low; y <= high; y++) {
    let dy = (f32(y) + .5 - p.at.y) / p.size; let left = 1. - dy * dy; if (left <= 0.) { continue; } let wide = sqrt(left) * p.size; let last = min(i32(floor(p.at.x + wide - .5)), size.x - 1);   // only what is inside of the circle
    for (var x = max(i32(ceil(p.at.x - wide - .5)), 0); x <= last; x++) {
      if (balls && textureLoad(depth, vec2i(x, y), 0) > p.depth) { continue; } let dx = (f32(x) + .5 - p.at.x) / p.size; let h = max(left - dx * dx, 0.);   // behind a ball
      var edge = h * h; if (round > 0.) { let d = sqrt(1. - h) * wide_as; edge *= mix(1., corona(d), round); }
      let c = vec3u(min(tone * edge, vec3f(262144.)) + .5); let to = u32(y * size.x + x); if (duo) { atomicAdd(&sum[to * 3u + 2u], c.r | (c.g << 16u)); continue; } let at = to * 3u;
      if (aim.pairs == 0.) { if (c.r > 0u) { atomicAdd(&sum[at], c.r); } if (c.g > 0u) { atomicAdd(&sum[at + 1u], c.g); } if (c.b > 0u) { atomicAdd(&sum[at + 2u], c.b); } continue; }
      atomicAdd(&sum[at], c.r + (c.g << 21u)); atomicAdd(&sum[at + 1u], c.b + (c.g << 10u));
    }
  }
}`,de=e=>N(e)+F+`
@group(0) @binding(0) var<uniform> lens: Lens;
@group(0) @binding(1) var<storage, read> sum: array<u32>;
@group(0) @binding(2) var<uniform> aim: Aim;
@fragment fn added(f: Full) -> @location(0) vec4f {
  let p = vec2u(f.pos.xy); let to = (p.y * u32(lens.cam.size.x) + p.x) * 3u; let a = sum[to]; let c = sum[to + 2u]; if (aim.pairs == 0.) { return vec4f(min(vec3f(vec3u(a, sum[to + 1u], c)) / ${P}., vec3f(6e4)), 0.); } let low = a >> 21u; let b = sum[to + 1u] - (low << 10u);
  var light = vec3f(vec3u(a & 0x1fffffu, low | ((b >> 21u) << 11u), b & 0x1fffffu)) / ${P}.; if (c > 0u) { light += (OLD * f32(c & 0xffffu) + YOUNG * f32(c >> 16u)) / aim.unit; }
  return vec4f(light, 0.);
}`,fe=e=>N(e)+F+`fn corona(d: f32) -> f32 { return smoothstep(.985, 1.02, d) * (.55 * exp((1. - d) * 6.) + .09 / max(d * d, .01)); }

@group(0) @binding(0) var<uniform> lens: Lens;
@group(0) @binding(1) var<storage, read> items: array<Item>;
@group(0) @binding(2) var<storage, read> made: array<vec4f>;
@group(0) @binding(3) var<storage, read> body_of: array<Body>;
struct V { @invariant @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) @interpolate(flat) color: vec3f, @location(2) @interpolate(flat) k: vec4f, @location(3) @interpolate(flat) who: u32 }
${M}/** Four corners around everything big on the list. */
@vertex fn corner(@builtin(vertex_index) v: u32, @builtin(instance_index) k: u32) -> V {
  let o = items[${e-1}u - k]; let uv = vec2f(vec2u(v & 1u, v >> 1u)) * 2. - 1.; return V(vec4f(o.at.xy + uv * o.at.w * 2. / lens.cam.size, o.at.z, 1.), uv, o.color, o.k, o.who);
}
/** A soft point from afar; from close by a corona that starts at the edge of the ball. The max is for a pixel right in the middle of a star: 0 / 0 there would spread through the glow as a big black square. */
@fragment fn light(v: V) -> @location(0) vec4f {
  let r2 = dot(v.uv, v.uv); if (r2 >= 1.) { return vec4f(0.); } let edge = (1. - r2) * (1. - r2); if (v.k.y == 0.) { return vec4f(v.color * edge, 0.); } return vec4f(v.color * edge * mix(1., corona(sqrt(r2) * v.k.x), v.k.y), 0);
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
@fragment fn shape(v: V) { if (gone(v)) { discard; } }
fn gone(v: V) -> bool { return length(v.uv) * v.k.x > 1. || v.k.y < fract(52.9829189 * fract(dot(v.clip.xy, vec2f(.06711056, .00583715)))); }                             // stars that appear or make way do so grain by grain
@group(0) @binding(4) var<storage, read_write> front: array<atomic<u32>>;   // per pixel: how near the nearest small ball is (its depth, positive numbers sort the same way as their bits), 0 = none
@group(0) @binding(5) var<storage, read_write> paint: array<u32>;              // and its colour
@group(0) @binding(6) var<storage, read> many: array<u32, 24>;
/** Small balls, most are just two pixels wide: first who is in front, then the colour of the one that is. */
fn tiny(n: u32, paints: bool) {
  if (n >= many[19]) { return; } let o = items[n]; let size = vec2i(lens.cam.size); let at = (o.at.xy * vec2f(.5, -.5) + .5) * lens.cam.size; let r = min(o.k.w, ${ce}.); let low = max(vec2i(ceil(at - r - .5)), vec2i(0)); let high = min(vec2i(floor(at + r - .5)), size - 1); let near = bitcast<u32>(o.at.z);
  for (var y = low.y; y <= high.y; y++) { for (var x = low.x; x <= high.x; x++) {
    let p = vec2f(vec2i(x, y)) + .5; let v = V(vec4f(p, o.at.z, 1.), (p - at) * vec2f(1., -1.) / o.at.w, o.color, o.k, o.who); if (gone(v)) { continue; } let to = u32(y * size.x + x);
    if (!paints) { atomicMax(&front[to], near); } else if (atomicLoad(&front[to]) == near) { let c = surface(v); paint[to] = tight(c.rgb + lens.sky * (1. - c.a)); }
  } }
}
@compute @workgroup_size(64) fn nearest_of(@builtin(global_invocation_id) id: vec3u) { tiny(id.x, false); }
@compute @workgroup_size(64) fn painted(@builtin(global_invocation_id) id: vec3u) { tiny(id.x, true); }
struct Seen { @location(0) color: vec4f, @builtin(frag_depth) depth: f32 }
/** Puts them into the picture, and wipes for the next one. */
@fragment fn shown(f: Full) -> Seen {
  let p = vec2u(f.pos.xy); let at = p.y * u32(lens.cam.size.x) + p.x; let near = atomicLoad(&front[at]); if (near == 0u) { discard; } atomicStore(&front[at], 0u); return Seen(vec4f(loose(paint[at]), 1.), bitcast<f32>(near));
}
/** A world that does not shine: what it looks like follows from its elements and from how warm it is there. n: which way this place faces, p: the same on the turning surface, y: 1 = north pole. */
fn world(i: u32, n: vec3f, p: vec3f, y: f32, px: f32) -> vec3f {
  let e = body_of[i].light; let f = body_of[i].heavy; let sun = made[${e}u + 4u * i]; let shine = made[${e}u + 4u * i + 1u]; let block = made[${e}u + 4u * i + 2u]; let rest = made[${e}u + 4u * i + 3u]; let warm = rest.w;
  // chemistry: magnesium and silicon take the oxygen first (MgSiO3), what is left makes water with the hydrogen (H2O)
  let stone = (f.y + f.z) * 1.916; let left = max(e.w - .916 * (f.y + f.z), 0.); let water = min(e.x * 9., left * 1.125); let gas = max(e.x + e.y - water / 9., 0.); let iron = f.w; let coal = e.z;
  let fine = smoothstep(6., 40., px); let lumps = cloudy(p * 3.) - .5; var grit = 0.; if (fine > 0.) { grit = (cloudy(p * 11.) - .5) * fine; } var color: vec3f; var shiny = 0.; var own_light = vec3f(0.); var air = vec3f(0.);
  if (gas > .5) {                                                                       // bands of cloud, torn along by the wind
    let band = noise(vec3f(y * 7. + (rough(p * vec3f(2., 5., 2.)) - .5) * .9, own(i) * 90., 0.)); let h = own(i + 5u); let a = mix(vec3f(.80, .62, .42), vec3f(.30, .48, .80), step(.6, h)); let b = mix(vec3f(.42, .22, .12), vec3f(.62, .80, .90), step(.6, h));   // Jupiter, or Neptune where methane swallows the red
    color = mix(b, a, smoothstep(.25, .75, band)) * (1. + .5 * grit); air = a * .35;
  } else {
    var pits = 1.; if (fine > 0.) { pits = mix(1., .55 + .45 * smoothstep(.0, .5, grains(p * 5.)), fine); }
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
@fragment fn body(v: V) -> @location(0) vec4f { return surface(v); }
fn surface(v: V) -> vec4f {
  let uv = v.uv * v.k.x; let r = length(uv); let px = v.k.w; let solid = 1. - smoothstep(1. - 1.5 / px, 1., r); let mu = sqrt(max(1. - r * r, 0.)); let detail = smoothstep(6., 40., px); let dark = v.k.z < 0.; var hot = .8;
  if (dark || detail > 0.) {                                                                                                                                  // on a tiny one nothing of this would show
    let n = turnBack(lens.cam, vec3f(uv, -mu)); let me = &body_of[v.who]; let a = (*me).angle; let axis = (*me).spin / (length((*me).spin) + 1e-20); let east = normalize(cross(axis, vec3f(.31, .2, .93))); let m = vec3f(dot(n, east), dot(n, axis), dot(n, cross(axis, east))); let seed = select(v.k.z, -1. - v.k.z, dark) * 90.;
    let p = vec3f(cos(a) * m.x + sin(a) * m.z, m.y, cos(a) * m.z - sin(a) * m.x) + seed; let boil = vec3f(0, lens.time * .02, 0);
    if (dark) { return vec4f(world(v.who, n, p, p.y - seed, px) + v.color * (.25 + .75 * mu), 1.) * solid; }
    let flow = vec3f(rough(p * 3. + boil), rough(p * 3. + 31.), rough(p * 3. + 57.)) - .5;
    let gas = cloudy(p * 8. + flow * 4. + boil * 3.) - .5; let fine = smoothstep(50., 180., px);
    var cells = .5; if (fine > 0.) { cells = mix(noise(p * 15. + flow * 5. + boil * 6.), grains(p * 36. + flow * 7. + boil * 16.), .55); }                                                             // bright bubbles with dark lanes between them
    let thread = pow(1. - abs(2. * cloudy(p * 3.5 + flow * 4. - boil) - 1.), 10.);
    let belt = 1. - smoothstep(.35, .6, abs(p.y - seed)); let spot = smoothstep(.77, .84, noise(p * 6. + flow * 1.5)) * belt * detail;                 // spots keep to a belt around the middle, as on the sun
    hot = max(.8 + (gas * 1.25 + (cells - .5) * .7 * fine + thread * .3) * detail, .1) * (1. - .8 * spot);
  }
  let blue = smoothstep(-.3, .3, v.color.b - v.color.r); let ramp = mix(vec3f(.8, 1.5, 2.3), vec3f(1.7, 1.25, .8), blue);                             // cooler places are darker and deeper in colour
  let color = v.color * pow(vec3f(hot), ramp) * pow(vec3f(.14 + .86 * mu), ramp * .75);
  return vec4f(color * 1.15, 1.) * solid;
}`,pe=e=>N(e)+`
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
}`,me=e=>N(e)+`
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
}`,he=`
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
}`,ge=e=>N(e)+`
@group(0) @binding(0) var scene: texture_2d<f32>;
@group(0) @binding(1) var glow: texture_2d<f32>;
@group(0) @binding(2) var lin: sampler;
fn film(x: vec3f) -> vec3f { return clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), vec3f(0), vec3f(1)); }   // ACES curve, Narkowicz fit
@fragment fn print(f: Full) -> @location(0) vec4f {
  let c = mix(textureLoad(scene, vec2i(f.pos.xy), 0).rgb, textureSampleLevel(glow, lin, f.uv, 0).rgb, .14); let q = f.uv - .5;
  let grain = fract(sin(dot(f.pos.xy, vec2f(12.9898, 78.233))) * 43758.5453) - .5;                                           // hides banding in the dark
  return vec4f(pow(film(c * 1.15 * (1. - .7 * dot(q, q))), vec3f(1. / 2.2)) + grain / 255., 1);
}`,_e=.529177210903,et=1e-5,L=.0218,tt=4*Math.PI,nt=e=>et*Math.exp(e*L),rt=e=>Math.log(e/et)/L,R=Float64Array.from({length:700},(e,t)=>nt(t)),it=R.map(e=>e*e);function at(e){let t=[];for(let[n,r]of[[1,0],[2,0],[2,1],[3,0],[3,1],[4,0],[3,2]]){let i=Math.min(e,2*(2*r+1));if(!i)break;t.push([n,r,i]),e-=i}return t}var ot=(e,t,n,r)=>1-L*L/12*(t+2*it[r]*(e[r]-n));function st(e,t,n,r,i){let a=t+.5,o=a*a;r[0]=R[0]**a,r[1]=R[1]**a;let s=0,c=ot(e,o,n,0),l=ot(e,o,n,1);for(let t=2;t<=i;t++){let i=ot(e,o,n,t);if(i<.5||(r[t]=((12-10*l)*r[t-1]-c*r[t-2])/i,r[t]<0!=r[t-1]<0&&s++,Math.abs(r[t])>1e200))return s;c=l,l=i}return s}function ct(e,t,n,r,i){let a=new Float64Array(700),o=n+.5,s=o*o,c=-i*i,l=.5;for(;l-c>1e-9*(1-c);){let r=(c+l)/2;st(e,n,r,a,699)>t-n-1?l=r:c=r}let u=(c+l)/2,d=679;for(;d>20&&e[d]+.5*s/it[d]>u;)d--;st(e,n,u,a,d);let f=a[d],p=699;for(;p>d+2&&it[p]*(e[p]-u)*L*L>1;)p--;a.fill(0,p),a[p]=1e-30,a[p-1]=1e-30*Math.exp(L*R[p]*Math.sqrt(2*Math.max(e[p]-u,0)));for(let t=p-1;t>d;t--)a[t-1]=((12-10*ot(e,s,u,t))*a[t]-ot(e,s,u,t+1)*a[t+1])/ot(e,s,u,t-1);let m=f/a[d];for(let e=d;e<700;e++)a[e]*=m;let h=0;for(let e=0;e<700;e++)h+=a[e]*a[e]*it[e]*L;return{n:t,l:n,many:r,energy:u,u:a.map((e,t)=>e*Math.sqrt(R[t]/h))}}function lt(e){if(e<1e-20)return[0,0];let t=-Math.cbrt(3*e/Math.PI),n=Math.cbrt(3/(tt*e)),r=Math.sqrt(n),i=Math.log(n),a=1+1.0529*r+.3334*n;return n>=1?[.75*t-.1423/a,t-.1423/a*(1+7/6*1.0529*r+4/3*.3334*n)/a]:[.75*t+.0311*i-.048+.002*n*i-.0116*n,t+.0311*i-.048-.0311/3+2/3*.002*n*i+-.0084*n]}function ut(e){let t=new Float64Array(700),n=0,r=0;for(let r=0;r<700;r++){let i=tt*e[r]*it[r]*R[r]*L;t[r]=(n+i/2)/R[r],n+=i}for(let n=699;n>=0;n--){let i=tt*e[n]*it[n]*L;t[n]+=r+i/2,r+=i}return t}function dt(e){let t=at(e),n=R.map(t=>-e/t*(e===1?1:.3+.7*Math.exp(-t*Math.cbrt(e)))),r=new Float64Array(700),i=0;for(let a=0;;a++){let o=t.map(([t,r,i])=>ct(n,t,r,i,e)),s=new Float64Array(700);for(let e of o)for(let t=0;t<700;t++)s[t]+=e.many*e.u[t]*e.u[t]/(tt*it[t]);if(e===1)return{orbitals:o,density:s,energy:o[0].energy};if(a)for(let e=0;e<700;e++)s[e]=.6*r[e]+.4*s[e];r=s;let c=ut(s),l=o.reduce((e,t)=>e+t.many*t.energy,0);for(let t=0;t<700;t++){let[r,i]=lt(s[t]);l+=tt*s[t]*it[t]*R[t]*L*(r-i-c[t]/2),n[t]=-e/R[t]+c[t]+i}let u=Math.abs(l-i);if(i=l,a>8&&u<1e-6*e*e||a===79)return{orbitals:o,density:s,energy:i}}}var ft=2048,pt=.009648533,mt=8617333e-11,ht=14.399645,gt=27.211386,_t=[.4,.5,.6,.7,.8,.9,1,1.1,1.2,1.3,1.4,1.45,1.5,1.6,1.7,1.8,1.9,2,2.2,2.4,2.6,2.8,3,3.25,3.5,3.75,4,4.5,5,5.5,6,6.5,7,7.5,8,9],en=[.8833797,.4767342,.2335374,.0808824,-.0174061,-.081221,-.1222757,-.1478998,-.1628393,-.1702791,-.172416,-.1719981,-.170796,-.1665271,-.1604057,-.1530238,-.1448185,-.1361176,-.1181599,-.1005076,-.083957,-.0689627,-.0557524,-.0418444,-.0307292,-.0221328,-.0156794,-.0075787,-.0035514,-.0016454,-7654e-7,-3619e-7,-176e-6,-891e-7,-473e-7,-153e-7],tn=[1.5341618,1.102866,.8359401,.6608692,.5410158,.4481513,.3783999,.3243455,.2812052,.2458316,.2161293,.202948,.1907004,.168605,.1492073,.1320592,.1168363,.1032927,.0804938,.0624393,.0481947,.0370118,.028277,.0200484,.0140949,.0098233,.0067847,.0031443,.0013942,5826e-7,2217e-7,697e-7,107e-7,-9e-6,-133e-7,-93e-7];function nn(e,t){let n=e.length,r=e.map(()=>0),i=e.map(()=>0);for(let a=1;a<n-1;a++){let n=(e[a]-e[a-1])/(e[a+1]-e[a-1]),o=n*r[a-1]+2;r[a]=(n-1)/o,i[a]=(6*((t[a+1]-t[a])/(e[a+1]-e[a])-(t[a]-t[a-1])/(e[a]-e[a-1]))/(e[a+1]-e[a-1])-n*i[a-1])/o}for(let e=n-2;e>=0;e--)r[e]=r[e]*r[e+1]+i[e];return i=>{let a=0;for(;a+2<n&&e[a+1]<i;)a++;let o=e[a+1]-e[a],s=(e[a+1]-i)/o,c=(i-e[a])/o;return s*t[a]+c*t[a+1]+((s*s*s-s)*r[a]+(c*c*c-c)*r[a+1])*o*o/6}}var rn=nn(_t,_t.map((e,t)=>(en[t]+tn[t])/2)),an=nn(_t,_t.map((e,t)=>Math.log((tn[t]-en[t])/2)));function on(e){let t=e/_e,n=(t>9?0:rn(Math.max(t,.4)))+(t<.4?.8*(1/t-2.5):0),r=t<9?Math.exp(-((9/t-1)**2)):1;return gt*(n-6.499/t**6*r)}function sn(e){return e>=6.5?0:-27.211386*Math.exp(an(Math.max(e/_e,.4)))*(e>4?Math.cos(Math.PI/2*(e-4)/2.5)**2:1)}function cn(e,t,n){let r=e<1.28*t?Math.exp(-((1.28*t/e-1)**2)):1;return n*mt/7.5*(6*Math.exp(13.5*(1-e/t))-13.5*(t/e)**6*r)}function ln(e){let t=1/(1+.5*e);return t*Math.exp(-e*e-1.26551223+t*(1.00002368+t*(.37409196+t*(.09678418+t*(-.18628806+t*(.27886807+t*(-1.13520398+t*(1.48851587+t*(-.82215223+t*.17087277)))))))))}function un(e,t,n,r){if(e>=n)return 0;let i=ln(r*n)/n,a=i/n+2*r/Math.sqrt(Math.PI)*Math.exp(-r*r*n*n)/n;return ht*t*(ln(r*e)/e-i+a*(e-n))}var dn=[[-.945,1.8215,.138,90.61],[.945,.894,.04,29.05],[1.89,.7204,.023,49.3]];function fn(e,t,n){let r=dn[e][2]+dn[t][2];return .0433641*r*Math.exp((dn[e][1]+dn[t][1]-n)/r)-dn[e][3]*dn[t][3]*.0103643/n**6}var pn=[[4.15,6.46],[2.967,10.95],[3.9,50],[3.5,50],[3.087,42.25],[3.89,610],[4.2,200],[3.6,200]],mn=[3,5,6];function hn({law:e,sorts:t,end:n,blur:r,charge:i},a,o){let s=t[a],c=t[o],l=Math.min(s,c);return e===2?e=>e<3.4?(e-3.4)**2*(1.2371147-.3592185*e-.0385607*e*e):0:e===3?e=>{let t=(3.41/e)**6,n=Math.min(1,Math.max(0,(e-2.6)/.5));return .00956*(t*t-t)*n*n*(3-2*n)}:e===4?a&&o?e=>un(e,.5564**2*(a===2?-2:1)*(o===2?-2:1),n,.15):e=>{let t=(3.1589/e)**6;return a||o?0:.032124*(t*t-t)}:t===mn?e=>un(e,dn[a][0]*dn[o][0],n,.2)+fn(a,o,e)+(e<1.2?120*(1.2-e)**2:0):l>=8?e=>ht*i*i/e*Math.exp(-e/r):s>=8||c>=8?e=>cn(e,pn[l][0]*.7,pn[l][1])-ht*.33/(e*e+1.5)**2:e=>cn(e,(pn[s][0]+pn[c][0])/2,Math.sqrt(pn[s][1]*pn[c][1]))}var gn=e=>e<3.569745?(e-3.569745)**2+1.8*(e-3.569745)**3/3.569745:0;function _n(e){let{law:t,end:n}=e,r=e.sorts.length,i=new Float32Array((r*r+2)*2049*2),a=n*1e-6,o=t===4?.5:t===1?.1:n<1?.002:.4,s=(e,t,r=0,s=0)=>{for(let c=0;c<ft;c++){let l=Math.max(n*(c/ft)**2,o),u=t(l)-r-s*(l-n),d=(t(l+a)-t(l-a))/2/a-s;for(let t of e){let e=(t*2049+c)*2;i[e]=u,i[e+1]=d}}};for(let i=0;i<r;i++)for(let o=i;o<r;o++)if(t!==1||i||o){let t=hn(e,i,o);s([...new Set([i*r+o,o*r+i])],t,t(n),(t(n)-t(n-a))/a)}return t===2&&s([r*r],gn),t===1&&(s([r*r],on,on(n)),s([r*r+1],sn)),i}var er=9e3,tr=8,nr=9,rr=11,ir=12,ar=13,or=4.5,sr=.1,cr=[1,2,6,8,10,12,14,26],lr=[1,4,12,16,20,24,28,56],ur=[`Hydrogen`,`Helium`,`Carbon`,`Oxygen`,`Neon`,`Magnesium`,`Silicon`,`Iron`],dr=[[.34,.6,1],[1,.72,.26],[.42,.62,.7],[1,.26,.18],[.8,.4,1],[.36,1,.36],[1,.7,.34],[1,.46,.16],[.34,.6,1],[.34,.6,1],[.14,.26,1]],fr=[13.598,24.587,11.26,13.618,21.565,7.646,8.152,7.902],pr=1e-5,mr=()=>Math.random(),hr=e=>Math.hypot(...e),gr=(e,t,n)=>Math.min(n,Math.max(t,e)),_r=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],z=e=>[e(0),e(1),e(2)];function ei(e,t,n,r=[0,0,0],i=mr()){e.push(...t,n,...r,i)}function ti(e){let t=2*mr()-1,n=2*Math.PI*mr(),r=Math.sqrt(1-t*t);return[e*r*Math.cos(n),e*t,e*r*Math.sin(n)]}function ni(e,t,n){let r=24146e17*t**1.5*Math.exp(-e/(mt*t))/n;return r>1e9?1:(-r+Math.sqrt(r*r+4*r))/2}function ri(e,t,n){let r=t+n,i=Array.from({length:r},()=>ti(2*mr()));for(let e=0;e<300;e++)for(let e=0;e<r;e++){let t=z(t=>i[e][t]*.985);for(let n of i)if(n!==i[e]){let e=t[0]-n[0],r=t[1]-n[1],i=t[2]-n[2],a=Math.sqrt(e*e+r*r+i*i)+1e-9,o=(1.7-a)/a*.5;o>0&&(t[0]+=e*o,t[1]+=r*o,t[2]+=i*o)}i[e]=t}for(let n=0;n<r;n++)ei(e,z(e=>i[n][e]*pr),r===1||Math.floor((n+1)*t/r)>Math.floor(n*t/r)?ir:ar);for(;e.length<480;)e.push(0)}var ii=e=>Math.max(1.2*Math.cbrt(lr[e]),1)*pr*3.4;function ai(e,t,n){let r=1400,i=Math.cbrt(r/n)*1e10,a=e.reduce((e,t)=>e+t),o=e.indexOf(Math.max(...e)),s=ni(fr[o],t,n),c=e[0]>0?function(e,t){let n=2658721568e17*e**1.5*Math.exp(-4.478/(mt*e))*175.2/e/t;return n>1e9?0:1-(-n+Math.sqrt(n*n+8*n))/4}(t,n):0,l=[],u=[];ri(l,cr[o],lr[o]-cr[o]);let d=()=>z(()=>(mr()-.5)*i),f=o===0&&s>.5?11:o===0&&c>.5?tr:o,p=!1;for(let i=0;i<r;i++){let r=o,s=[0,0,0];if(i){let t=mr()*a;for(r=0;r<7&&t>=e[r];)t-=e[r++]}if(i)for(let e=0;e<20&&(s=d(),u.some(e=>Math.abs(s[0]-e[0])<4&&Math.abs(s[1]-e[1])<4&&Math.abs(s[2]-e[2])<4));e++);u.push(s);let m=r===0&&(i?mr()<c:f===tr),h=l.length;if(ei(l,s,0),m){let e=ti(.742);ei(l,z(t=>s[t]+e[t]),0);continue}let g=i?mr()<ni(fr[r],t,n):f===11;g&&r===0&&(p=!0),l[h+3]=g&&r===0?rr:r,g&&ei(l,d(),10,ti(4*Math.sqrt(mt*t*pt)))}return{name:s>.5?`${ur[o]} plasma`:f===tr?`Hydrogen molecules`:`${ur[o]} gas`,sites:new Float32Array(l),wide:i,reach:i/2,shake:0,focus:f,from:i*.42,atom:3.4,core:ii(o),body:7e8,tint:[1,.8,.5],haze:0,lone:o===0,packed:!1,law:+(e[0]>0),box:[i,i,i],heat:t,tick:.25,fastest:1500,middle:0,wild:0,charge:1,blur:p?Math.sqrt(mt*t/(8*Math.PI*14.4*n*1e-30)):0}}function oi(e,t,n,r,i,a,o){let s=Math.min(...r)/2;return{name:e,sites:new Float32Array(t),wide:0,reach:s,shake:0,focus:n,from:s*.75,atom:3.4,core:ii(n),body:6e6,tint:[.5,.5,.5],haze:0,lone:!1,packed:!0,law:a,box:r,heat:i,tick:1,fastest:250,middle:o,wild:0,blur:0,charge:1}}function si(e,t,n,r,i,a){let o=n[0][1],s=[],c=r.map(e=>Math.floor(e/2)),l=0;ri(s,cr[o],lr[o]-cr[o]);for(let e=0;e<r[0];e++)for(let i=0;i<r[1];i++)for(let a=0;a<r[2];a++){let r=[e-c[0],i-c[1],a-c[2]];r[0]||r[1]||r[2]||(l=s.length/8-60);for(let[e,i]of n)ei(s,z(i=>(r[i]+e[i]-n[0][0][i])*t[i]),i)}return oi(e,s,o,z(e=>t[e]*r[e]),i,a,l)}var ci=(e,t,n)=>z(r=>{let i=e[r]-t[r];return i-n[r]*Math.round(i/n[r])});function li(e){let t=[4.52,7.829,7.36],n=[7,4,4],r=z(e=>t[e]*n[e]),i=[],a=[],o=[[0,.3333,.0625],[.5,.8333,.0625],[0,.6667,.9375],[.5,.1667,.9375],[0,.3333,.4375],[.5,.8333,.4375],[0,.6667,.5625],[.5,.1667,.5625]];for(let e=0;e<n[0];e++)for(let r=0;r<n[1];r++)for(let a=0;a<n[2];a++)for(let n of o)i.push([(e+n[0])*t[0],(r+n[1]-.3333)*t[1],(a+n[2]-.0625)*t[2]]);let s=i.map((e,t)=>i.flatMap((n,i)=>t!==i&&hr(ci(e,n,r))<3?[i]:[])),c=i.map(()=>[]);for(let e=0;e<i.length;e++)for(let t=e;s[t].length;){let[e]=s[t].splice(Math.floor(mr()*s[t].length)%s[t].length,1);s[e].splice(s[e].indexOf(t),1);let n=ci(i[e],i[t],r);c[t].push(z(e=>n[e]*.96/2.76)),t=e}return ri(a,8,8),i.forEach((e,t)=>{ei(a,e,3);for(let n of c[t])ei(a,z(t=>e[t]+n[t]),0)}),{...oi(`Ice`,a,3,r,e,4,0),tick:.5,fastest:150}}function ui(e,t,n){let r=[],i=1331,a=Math.cbrt(i/n)*1e10,o=a/11;ri(r,8,8);for(let e=0;e<i;e++){let t=[e%11,Math.floor(e/11)%11,Math.floor(e/11/11)],n=z(e=>(t[e]-5)*o+(mr()-.5)*o*.1);e===665&&(n=[0,0,0]);let i=mr(),a=ti(1),s=_r(a,ti(1)),c=hr(s);ei(r,n,3,[0,0,0],i),ei(r,z(e=>n[e]+a[e]*.942),0),ei(r,z(e=>n[e]+.942*(a[e]*-.29904+s[e]/c*.95424)),0)}let s=n>1e28;return{...oi(e,r,3,[a,a,a],t,4,1995),wide:a,reach:a/2,from:a*.42,tint:[.2,.4,.8],packed:s,tick:.5,fastest:s?200:1500}}function di(e,t){let n=Array.from({length:8},(t,n)=>e[8+n]),r=e[17],i=e[19],a=Math.max(e[16]/Math.max(e[0],1)**(2/3),1e-9),o=n.map((e,t)=>e/lr[t]);if(r===8){let e=Array(480).fill(0);for(let t=-5;t<6;t++)for(let n=-5;n<6;n++)for(let r=-5;r<6;r++){let i=[t,n,r],a=z(e=>(i[e]*1.9+(t||n||r?(mr()-.5)*.7:0))*pr);hr(a)<10*pr&&ei(e,a,mr()<.05?ir:ar)}return{name:`Neutrons side by side`,sites:new Float32Array(e),wide:0,reach:1,shake:.2*pr,focus:11,from:13*pr,atom:11*pr,core:7*pr,body:12e3,tint:[.6,.75,1],haze:0,lone:!1,packed:!1,law:9,box:[1,1,1],heat:0,tick:0,fastest:0,middle:0,wild:0,blur:0,charge:0}}if(r===7){let e=n[3]>n[2]?3:2,t=si(`${ur[e]} nuclei in a sea of electrons`,[.0342,.0342,.0342],[[[0,0,0],e],[[.5,.5,.5],e]],[14,14,14],1e6,0);for(let e=483;e<t.sites.length;e+=8)t.sites[e]=rr;return{...t,focus:11,from:.2,atom:.05,body:7e6,tint:[.7,.82,1],haze:.35,packed:!1,tick:3e-4,fastest:.05,blur:.043,charge:cr[e]}}if(i>0||r===9)return{...ai(o,i>0?i:100,i>0?1e23:1e21),body:i>0?7e8*a**.8:1e17,tint:i>0?[-i,0,0]:[.2,.1,.14]};let s=Math.max(t,20),c=Math.max(n[3]-.916*(n[5]+n[6]),0),l=Math.min(n[0]*9,c*1.125),u=64e5*(a/3e-6)**.27,d=1e5/(1380649e-29*s);if(n[0]+n[1]-l/9>.5)return{...ai([o[0],o[1],0,0,0,0,0,0],s,d),body:7e7,tint:[.8,.6,.4]};if(l>.15)return{...s<273?li(s):s<373?ui(`Water`,s,334e26):ui(`Steam`,s,d),body:u,tint:s<273?[.75,.85,.95]:[.1,.3,.7]};let f=(n[5]+n[6])*1.916;if(n[2]>f&&n[2]>n[7])return{...si(`Graphite`,[2.529,4.38,6.76],[[0,0,0],[.5,.5,0],[0,.3333,0],[.5,.8333,0],[0,.3333,.5],[.5,.8333,.5],[0,.6667,.5],[.5,.1667,.5]].map(e=>[e,2]),[16,9,6],s,3),body:u,tint:[.12,.12,.13],tick:.7,fastest:120};if(n[7]>f){let e=s>1811,t=2.8665*(1+13e-6*s)*(e?1.012:1);return{...si(e?`Molten iron`:`Iron`,[t,t,t],[[[0,0,0],7],[[.5,.5,.5],7]],[14,14,14],s,2),wild:e?7e3:0,tick:2,body:u,tint:[.42,.24,.16]}}let p=s>1830,m=3.455*(1+1e-5*s)*(p?1.04:1);return{...si(p?`Molten rock, MgSiO3`:`Rock, MgSiO3`,[m,m,m],[[[.5,.5,.5],6],[[0,0,0],5],[[.5,.5,0],3],[[.5,0,.5],3],[[0,.5,.5],3]],[10,10,10],s,0),wild:p?6e3:0,body:u,tint:[.5,.42,.34]}}var fi=e=>(e/255)**2*or;function pi(e,t){let n=e.map(()=>[0,0]),r=0;for(let i=0;i<220;i++){let a=1e-4*Math.exp(i*.055),o=a-r,s=(a+r)/2,c=t*t+s*s,l=Math.max(rt(Math.sqrt(c)),1),u=Math.floor(l);if(r=a,u+1>=700)break;for(let r=0;r<n.length;r++){let i=e[r].u,a=i[u]*(1-l+u)+i[u+1]*(l-u),s=2*o*a*a/(4*Math.PI*c);n[r][0]+=s,n[r][1]+=s*t*t/c}}return n}function mi(e){let t=new Float32Array(2048),n=dr[e],r=_e*_e,i,a=1,o=0;if(e>=tr){let t=e===nr?1.568:.35,n=Float64Array.from({length:700},(n,r)=>nt(r)*(e===tr?2*1.104**1.5*Math.exp(-1.104*nt(r)):Math.sqrt(4*Math.PI*(t/Math.PI)**1.5*Math.exp(-t*nt(r)**2))));a=e===tr?.8365:e===nr?.327:1,i=[{n:1,l:0,many:1,energy:0,u:n}]}else i=dt(cr[e]).orbitals;let s=Math.max(...i.map(e=>e.n));for(let e=0;e<700;e++)i.reduce((t,n)=>t+n.many*a*n.u[e]**2,0)/(4*Math.PI*nt(e)**2)>sr&&(o=nt(e)*_e);for(let e=0;e<256;e++){let c=[0,0,0],l=0,u=0,d=0;for(let[t,[o,f]]of pi(i,fi(e)/_e).entries()){let e=i[t],p=o*e.many*a/r,m=1-.75**((s-e.n)*1.6);l+=p;for(let e=0;e<3;e++)c[e]+=p*(n[e]+(1-n[e])*m);e.l===1&&e.n===s&&(u=3*f/r,d=3*(o-f)/r)}t.set([...c.map(e=>e/Math.max(l,1e-30)),l,u,d,o],e*8)}return t}var hi=.3,gi=.66;function _i(e,t){let n=[e.body*1e10,e.from,e.atom,e.core],r=[0,hi,gi,1],i=t<.3?0:t<.66?1:2;return n[i]*(n[i+1]/n[i])**gr((t-r[i])/(r[i+1]-r[i]),0,1)}function ea(e){let[t,n]=[[94607e11,`light years`],[1e3,`km`],[1,`m`],[.001,`mm`],[1e-6,`micrometres`],[1e-9,`nanometres`],[1e-12,`picometres`]].find(([t])=>e>=.95*t)??[1e-15,`femtometres`],r=e/t,i=10**Math.floor(Math.log10(r)),a=r<1?Math.round(r*10)/10:Math.round(r<10?r:Math.round(r/i)*i);return a===1?`1 ${n.replace(`metres`,`metre`).replace(`years`,`year`)}`:`${a<1?a.toFixed(1):a<1e6?a.toLocaleString(`en`):a<1e9?`${Math.floor(a/1e6)} million`:`${Math.floor(a/1e9)} billion`} ${n}`}function ta(e,t,n,r){let i=e.body<1e5||t<.61||e.focus>=11&&t<.85?e.name:t<.85?`${ur[e.focus>=8?0:e.focus]} atom, its electron cloud`:e.lone?`One proton`:`Protons and neutrons`;if(r<=0||t<.3||t>.85)return`${i} · ${ea(n)} across`;let a=1e15/r,[o,s]=a<95e10?[a/1e9,`billion`]:a<95e13?[a/1e12,`trillion`]:[a/1e15,`quadrillion`],c=10**Math.floor(Math.log10(o));return`${i} · ${ea(n)} across · ${Math.round(Math.round(o/c)*c)} ${s} times slower`}var na=er-60,ra=150,ia=32e5,aa=[1.008,4.0026,12.011,15.999,20.18,24.305,28.0855,55.845,1,1,1,1.00728],oa=`
/** box: in angstrom; many: atoms; end: no force further away; reach2: square of how far neighbours are written down; most: how many of them fit; sorts: of atoms; law: see forces.ts; dt: in fs; keep: which part of its speed an atom keeps in a step, the rest it swaps with
the matter around the box; heat: times 1 / mass = square of the speed it gets back; seed: another one for every step; middle: the atom the camera is at; follow: how closely it follows that one, 1 = exactly; ease: how strongly the pull starts to be shared, squared; share: see crowd; metal: strength for iron; calm: no atom goes further in one step, 0 = as far as it likes. */
struct Rule { box: vec3f, many: f32, end: f32, reach2: f32, most: f32, sorts: f32, law: f32, dt: f32, keep: f32, heat: f32, seed: f32, middle: f32, follow: f32, ease: f32, share: f32, metal: f32, calm: f32, spare: f32, per_mass: array<vec4f, 3> }
@group(0) @binding(0) var<uniform> w: Rule;
@group(0) @binding(1) var<storage, read_write> pos: array<vec4f>;     // w: sort of atom, below 0 = flies straight on (an electron)
@group(0) @binding(2) var<storage, read_write> vel: array<vec4f>;     // w: 1 = its electron spins the other way, + 2 = it was in a molecule
@group(0) @binding(3) var<storage, read_write> acc: array<vec4f>;     // w: energy
@group(0) @binding(4) var<storage, read_write> own: array<vec4f>;     // x = how crowded it is there, y = S, z = how the energy changes with x, w = how much of a bond it has
@group(0) @binding(5) var<storage, read_write> list: array<u32>;      // who is near: \`most\` places per atom, the first says how many
@group(0) @binding(6) var<storage, read_write> t: array<vec2f>;       // the tables
@group(0) @binding(7) var<storage, read_write> centre: array<vec4f>;  // where the camera looks
@group(0) @binding(8) var<storage, read_write> shown: array<vec4f>;   // where to draw the atoms, and then their bonds
${j}
fn near(d: vec3f) -> vec3f { return d - w.box * round(d / w.box); }
/** A row of table k at distance r: energy, slope. */
fn look(k: i32, r: f32) -> vec2f { let x = sqrt(r / w.end) * ${ft}.; let i = min(i32(x), ${ft-1}); let c = k * ${ft+1} + i; return mix(t[c], t[c + 1], x - f32(i)); }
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
  acc[i] = vec4f(f * ${pt} * per(s), e);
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
  acc[i] = vec4f((F[0] + M * MID) * ${pt} * per(0), e); for (var k = 1; k < 3; k++) { acc[i + u32(k)] = vec4f((F[k] + M * ((1. - MID) / 2.)) * ${pt} * per(1), 0.); }
}

@compute @workgroup_size(64) fn go(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x; if (i >= u32(w.many)) { return; } let p = pos[i]; var v = vel[i].xyz; let s = i32(p.w);
  if (s >= 0) {
    v += acc[i].xyz * w.dt; if (w.keep < 1.) { v = v * w.keep + chance(i, u32(w.seed)) * sqrt((1. - w.keep * w.keep) * w.heat * per(s)); }
    if (w.calm > 0.) { let far = length(v) * w.dt; if (far > w.calm) { v *= w.calm / far; } }   // while it settles
  }
  pos[i] = vec4f(near(p.xyz + v * w.dt), p.w); vel[i] = vec4f(v, vel[i].w);
}

@compute @workgroup_size(1) fn aim() { let to = pos[u32(w.middle)].xyz; let c = centre[0].xyz; centre[0] = vec4f(select(near(c + near(to - c) * w.follow), to, w.follow >= 1.), 0.); }
/** Where everything is, seen from the camera's atom, and which part of a bond it has. After the atoms the bonds: in the middle of two, once per pair. */
@compute @workgroup_size(64) fn show(@builtin(global_invocation_id) id: vec3u) {
  let n = u32(w.many); let i = id.x; if (i >= n) { return; } let p = near(pos[i].xyz - centre[0].xyz); let mate = select(0., max(own[i].w, 0.), w.law == 1. && pos[i].w == 0.); shown[i] = vec4f(p, fract(mate));
  let j = u32(mate); shown[n + i] = select(vec4f(0.), vec4f(p + near(pos[j].xyz - pos[i].xyz) * .5, fract(mate)), mate > 0. && i < j);
}`,sa=()=>Math.sqrt(-2*Math.log(Math.max(Math.random(),1e-12)))*Math.cos(2*Math.PI*Math.random()),ca=(e,t)=>aa[t]*(e.charge>1?2*e.charge:1);async function la(e){let t=n(e,`atoms`,oa),r=Math.max(256,e.limits.minUniformBufferOffsetAlignment),i=t=>e.createBuffer({size:t*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC}),a=(t=>e.createBuffer({size:t,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}))(151*r),[o,s,c,l]=[4,4,4,4].map(e=>i(na*e)),u=i(ia),d=i(83*(ft+1)*2),f=i(4),p=i(na*8),m=[a,o,s,c,l,u,d,f,p],h=e.createBindGroupLayout({entries:m.map((e,t)=>({binding:t,visibility:GPUShaderStage.COMPUTE,buffer:{type:e===a?`uniform`:`storage`,hasDynamicOffset:e===a}}))}),g=e.createPipelineLayout({bindGroupLayouts:[h]}),_=e.createBindGroup({layout:h,entries:m.map((e,t)=>({binding:t,resource:{buffer:e,size:e===a?128:void 0}}))}),[v,y,ee,b,te,ne,re,x]=await Promise.all([`neighbours`,`crowd`,`share`,`force`,`molecule`,`go`,`aim`,`show`].map(n=>e.createComputePipelineAsync({layout:g,compute:{module:t,entryPoint:n}}))),S=new Float32Array(32),ie=new Float32Array(a.size/4),C=0,w=9,T=0,E=1,D=1,ae=0,O=1,oe=1,k=1,A=0,j=1;return{load:function(t){if(w=t.law,C=w===9?0:t.sites.length/8-60,T=0,!C)return;let n=t.packed&&w===0,r=n?mn:w===4?[3,0,0]:w===1?[0]:[],i=new Float32Array(C*4),a=new Float32Array(C*4),u=new Float32Array(C*4);O=1e3;for(let e=0;e<C;e++){let n=t.sites.subarray((e+60)*8),o=n[3],s=o===10,c=Math.sqrt(mt*t.heat*pt/ca(t,o));!s&&!r.includes(o)&&r.push(o),i.set([n[0],n[1],n[2],s?-1:r.indexOf(o)],e*4),O=Math.min(O,ca(t,o)),a.set(s?[n[4],n[5],n[6],e%2]:[sa()*c,sa()*c,sa()*c,e%2],e*4)}if(w===1)for(let e=1;e<C;e++){let t=e*4-4,n=e*4;!i[t+3]&&!i[n+3]&&Math.hypot(i[n]-i[t],i[n+1]-i[t+1],i[n+2]-i[t+2])<1&&(a[t+3]=2,a[n+3]=3,u[t+1]=u[n+1]=100)}let p=Math.min(...t.box);D=w===1?t.blur>0?Math.min(25,t.box[0]/3):6.5:w===2?3.57:w===4?8.5:w===3||n?8:t.charge>1?.11:9,E=t.tick,oe=Math.max(t.heat,1),ae=Math.sqrt(mt*t.heat*pt/O),k=Math.cbrt(t.box[0]*t.box[1]*t.box[2]/C),A=p/2-D,S.set([...t.box,C,D,0,Math.min(Math.floor(ia/C),2e3),r.length,w,E,1,0,0,t.middle,1,111111,.817,1.828905,0,0]),r.forEach((e,n)=>{S[20+n]=1/ca(t,e)});let m=(t,n)=>e.queue.writeBuffer(t,0,n);m(o,i),m(s,a),m(l,u),m(c,new Float32Array(C*4)),m(f,i.slice(t.middle*4,t.middle*4+4)),m(d,_n({law:w,sorts:r,end:D,blur:Math.max(t.blur,.001),charge:t.charge}))},run:function(t,n,i,o,s){if(!C)return;let c=Math.min(Math.floor(n/E*.9999)+1,ra),l=Math.min(n/c,E),u=w===4?2:0,d=9*ae*Math.sqrt(Math.max(i,oe)/oe)*Math.max(l,E*.01),f=Math.cbrt(.85*S[6]*(w===4?3:1)*3/4/Math.PI)*k-D-u,p=Math.min(A,f,k<D/2?.12*D+2*d:1e9),m=Math.max(Math.floor(p/d),1),h=D+Math.min(d*Math.min(m,c)*1.1,p)+u;S[5]=h*h,S[9]=l,S[10]=o>0?Math.exp(-l/o):1,S[11]=mt*i*pt,S[14]=s,S[18]=T<200*E&&w!==1?.012*k:0;for(let e=0;e<c;e++)j=(j+1)%1e6,S[12]=j,ie.set(S,e*r/4);e.queue.writeBuffer(a,0,ie,0,c*r/4);let g=t.beginComputePass(),O=(e,t=C)=>{g.setPipeline(e),g.dispatchWorkgroups(Math.ceil(t/64))};g.setBindGroup(0,_,[0]);for(let e=0;e<c;e++)g.setBindGroup(0,_,[e*r]),e%m===0&&O(v),(w===1||w===2)&&O(y),w===1&&O(ee),w===4?O(te,C/3):O(b),O(ne);O(re,1),O(x),g.end(),T+=c*l},shown:p}}var ua=11,da=`
/** dist: of the camera, in angstrom; cover: how much of the stars is hidden; wide, reach, shake: see Matter; rush: how far the surface has come; veil: how much of it is there; show: the same for the atoms;
haze: evenly spread electrons; focus: the cloud in the middle; close: 1 when the nucleus has a size on the screen; size: radius of a proton; tight: 1 where atoms touch; balls: how much of an atom is still a ball there and not a cloud; alone: 1 in a gas of atoms; live: 1 when the atoms move by their forces, then \`now\` says where they are (see show in atoms.ts); many: atoms; middle: the one the camera is at; mates: 1 = hydrogen that can share its electrons. */
struct Deep { cam: Cam, dist: f32, time: f32, cover: f32, wide: f32, reach: f32, shake: f32, rush: f32, veil: f32, tint: vec3f, show: f32, haze: f32, focus: f32, close: f32, size: f32, tight: f32, balls: f32, alone: f32, live: f32, many: f32, middle: f32, mates: f32, spare: f32 }
struct Site { pos: vec3f, what: f32, vel: vec3f, luck: f32 }
@group(0) @binding(0) var<uniform> d: Deep;
@group(0) @binding(1) var<storage, read> sites: array<Site>;
@group(0) @binding(2) var<storage, read> clouds: array<vec4f>;
@group(0) @binding(3) var<storage, read> now: array<vec4f>;
${j}${M}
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
  let x = clamp(sqrt(far / ${or}), 0., 1.) * 255.; let i = min(i32(x), 254); let f = x - f32(i); let c = (kind * 256 + i) * 2;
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
  let px = ${A} * .5 * d.cam.size.y; let ball = select(select(${or}, 2.6, d.tight > 0.), 0., what == 11) * px / o.z; let least = select(select(1.9, 2.2, what == 11), 1.3, what == 10); let size = max(ball, least * 1.6);
  let w = cut * d.show * select(1., here.w, bond) * (1. - smoothstep(.75, 1., length(p) / d.reach)) * smoothstep(.06, .5, o.z / d.dist) * select(exp(-max(o.z / d.dist - 1., 0.) * 1.6), min(1., d.dist / o.z * 1.2), d.tight == 0. && d.wide > 0.); if (w < .003) { return NOWHERE; }
  let bright = row(i32(min(d.focus, 9.)), d.dist * ${.3/A}).sum + .02;   // the eye gets used to how dense it is where one looks: otherwise the outside would be black or the inside white
  let uv = corner(v); let axis = turn(d.cam, normalize(vec3f(sin(s.luck * 40.), .6, cos(s.luck * 40.))));
  var odd = 0.; if (d.alone > 0.) { if (what == 2 || what == 6) { odd = -1.; } else if (what == 3) { odd = 1.; } }   // alone, carbon and silicon miss an electron along one axis and oxygen has one more there (Hund)
  return Seen(vec4f((o.xy / o.z * px + uv * size) * 2. / d.cam.size, .5, 1.), uv, vec4f(w, bright, size / max(ball, 1e-6), select(1., .25, what == 10)), vec4f(axis, odd), what, 1. - smoothstep(2., 9., ball), mate);
}
@fragment fn cloud(f: Seen) -> @location(0) vec4f {
  let r = length(f.uv); if (r > 1.) { discard; } let kind = min(f.what, 10); let l = f.light; let spot = (1. - r * r) * (1. - r * r); if (f.what == 11) { return vec4f(vec3f(1., .62, .42) * spot * l.x * 1.4, 0.); }
  let c = row(kind, r * l.z * select(${or}, 2.6, d.tight > 0.)); var sum = c.sum; if (f.mate > 0.) { sum = mix(sum, row(8, r * l.z * ${or}).sum, f.mate); }
  if (f.lobe.w != 0.) { let along = dot(f.lobe.xy, f.uv / max(r, 1e-4)); sum = max(sum + f.lobe.w * (along * along * c.wide + f.lobe.z * f.lobe.z * c.along - (c.wide + c.along) / 3.), 0.); }
  let edge = 1. - smoothstep(.4, 1., r * l.z); let light = min(pow(sum / l.y, .8), 5.) * edge * select(.34, .2, d.tight > 0.); let far = row(kind, .4).color * spot * .9;
  return vec4f(mix(c.color * light * mix(1., .015, d.close), far, f.point) * l.x * l.w, 0.);
}
/** Atoms that touch, and the nucleus: from far a dot, then its protons (warm) and neutrons (cool). None of these are solid balls either, but they have about this size. */
struct Grain { @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) @interpolate(flat) color: vec3f, @location(2) @interpolate(flat) light: f32 }
@vertex fn grain_vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) n: u32) -> Grain {
  let s = sites[n]; let what = i32(s.what); let none = Grain(vec4f(0., 0., -1., 1.), vec2f(0.), vec3f(0.), 0.); let px = ${A} * .5 * d.cam.size.y; let uv = corner(v);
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
}`,fa=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},pa=(e,t)=>ma(e,t).catch(e=>{console.error(e)});async function ma(e,t){let r=la(e),i=n(e,`deep`,da),a=t=>e.createBuffer({size:t*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),o=e.createBuffer({size:112,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),s=a(er*8),c=a(22528),l=GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,u=e.createBindGroupLayout({entries:[0,1,2,3].map(e=>({binding:e,visibility:e%2?GPUShaderStage.VERTEX:l,buffer:{type:e?`read-only-storage`:`uniform`}}))}),d=e.createPipelineLayout({bindGroupLayouts:[u]}),f=(n,r,a=!1)=>e.createRenderPipelineAsync({layout:d,vertex:{module:i,entryPoint:n+`_vertex`},fragment:{module:i,entryPoint:n,targets:[{format:t,blend:{color:{srcFactor:`one`,dstFactor:r},alpha:{srcFactor:`one`,dstFactor:r}}}]},primitive:{topology:n===`veil`?`triangle-list`:`triangle-strip`},depthStencil:{format:`depth32float`,depthCompare:a?`greater`:`always`,depthWriteEnabled:a}}),[p,m,h]=await Promise.all([f(`veil`,`one-minus-src-alpha`),f(`grain`,`zero`,!0),f(`cloud`,`one`)]),g=await r;return{atoms:g,look:o,sites:s,clouds:c,veil:p,grain:m,cloud:h,group:e.createBindGroup({layout:u,entries:[o,s,c,g.shown].map((e,t)=>({binding:t,resource:{buffer:e}}))})}}var ha=.674,ga=.315,_a=.811,eo=2.7255,to=9209e-8,no=.6849079100000001,ro=31557600,io=30857e18,ao=ha*1e5/io*ro,oo=2.081,so=1.2,co=1/3,lo=1.686,uo=[[1e-6,63e11],[12e-7,58e11],[194e-7,18e11],[58e-6,116e10],[.001,31e10],[.01,998e8],[.1,315e8],[1,1003e7],[10,3335e6],[30,2061e6],[100,1249e6],[180,969e6],[300,766e6],[1e3,422e6]],fo=1400,po=-20,mo=e=>Math.sqrt(to/e**4+ga/e**3+no),ho=(e,t,n)=>{let r=Math.exp(e),i=mo(r)**2;return 1.5*ga/r**3/i*t-(2-(4*to/r**4+3*ga/r**3)/(2*i))*n},go=(e,t,n)=>({a:e.a*(t.a/e.a)**n,time:e.time+(t.time-e.time)*n,tau:e.tau+(t.tau-e.tau)*n,grown:e.grown+(t.grown-e.grown)*n,ball:e.ball+(t.ball-e.ball)*n});function _o({rows:e},t){let n=Math.log(t),r=0,i=1399;if(n<=e[0].time)return{...e[0],a:e[0].a*Math.exp((n-e[0].time)/2),time:n};for(;i-r>1;){let t=r+i>>1;e[t].time<=n?r=t:i=t}return go(e[r],e[i],Math.min((n-e[r].time)/(e[i].time-e[r].time),1))}function es(e,t){let n=t*ro;if(n>=1e3)return eo/_o(e,t).a;let r=0;for(;r+2<uo.length&&n>uo[r+1][0];)r++;let[i,a]=[uo[r],uo[r+1]];return i[1]*(a[1]/i[1])**(Math.log(n/i[0])/Math.log(a[0]/i[0]))}function ts(e){let t=e/(ga*ha*Math.exp(-.0493*(1+Math.sqrt(2*ha)/ga)));return Math.log(1+2.34*t)/(2.34*t)*(1+3.89*t+(16.1*t)**2+(5.46*t)**3+(6.71*t)**4)**-.25}var ns=e=>e**3.965*ts(e)**2;function rs(e){let t=1200,n=0;for(let r=0;r<t;r++){let i=10**(-4+7*(r+.5)/t),a=i*e,o=a<.01?1:3*(Math.sin(a)-a*Math.cos(a))/a**3;n+=ns(i)*o*o*7*Math.LN10/t}return Math.sqrt(n)}var is=()=>_a/rs(8);function as(e){let t=Math.PI/so,n=Math.PI/Math.cbrt(4.18879*so**3/w),r=Math.log(n/t)/e,i=is();return Array.from({length:e},(e,n)=>{let a=t*Math.exp((n+Math.random())*r);return{k:a,push:i*Math.sqrt(2*ns(a*so/oo/ha)*r)/a,at:Math.random()*2*Math.PI}})}var os=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],ss=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]},cs=.97,ls=1.4,B=.6,us=.15,ds={main:.14,minor:0,barPull:.3,bar:.25,pitch:13*Math.PI/180,turn:.7},fs=ss([.25,1,.35]),ps=ss(os(fs,[0,0,1])),V={axis:fs,e1:ps,e2:os(fs,ps)};function ms(e,t,n){let r=65536,i=new Uint32Array(65537),a=new Uint16Array(t),o=new Uint32Array(t);for(let o=0;o<t;o++){let t=Math.min(65535,e[o]/n*r)|0;a[o]=t,i[t+1]++}for(let e=0;e<r;e++)i[e+1]+=i[e];for(let e=0;e<t;e++)o[i[a[e]]++]=e;return o}var hs={x1:ss([.62,.35,.7]),x2:ss(os(ss([.62,.35,.7]),[.2,.9,-.4])),step:e=>Math.cbrt(4.18879*so**3/e*2),waves:220};function gs(e){let t=e.length,n=hs.step(t)/2,r=so*1.03,i=Math.ceil(t*1.15)+999,a=new Float32Array(i*3),o=new Float32Array(i),s=Math.ceil(r/n),{x1:c,x2:l}=hs,u=os(c,l),{axis:d}=V,f=0;for(let e=-s;e<=s;e++)for(let t=-s+(e+s&1);t<=s;t+=2){let s=e*n,d=t*n,p=r*r-s*s-d*d;if(p<0)continue;let m=Math.floor(Math.sqrt(p)/n);m+e&1&&m--;for(let e=-m*n,t=-e+n/2;e<t&&f<i;e+=2*n,f++){for(let t=0;t<3;t++)a[f*3+t]=s*c[t]+d*l[t]+e*u[t];o[f]=Math.sqrt(s*s+d*d+e*e)}}let p=ms(o,f,r),m=new Float32Array((t+2*hs.waves)*4),h=0;for(let n=0;n<t;n++)h+=e[n]&1;let g=new Float32Array(t-h);for(let e=h;e<t;e++){let t=p[e],n=a[t*3]*d[0]+a[t*3+1]*d[1]+a[t*3+2]*d[2];g[e-h]=Math.sqrt(Math.max(o[t]*o[t]-n*n,0))}let _=ms(g,t-h,r),v=0,y=0;for(let n=0;n<t;n++){let t=e[n]&1?p[v++]:p[h+_[y++]];for(let e=0;e<3;e++)m[n*4+e]=a[t*3+e]}return as(hs.waves).forEach(({k:e,push:n,at:r},i)=>{let a=2*Math.random()-1,o=6.2832*Math.random(),s=Math.sqrt(1-a*a);m.set([s*Math.cos(o),s*Math.sin(o),a,e,n,r],(t+2*i)*4)}),m}var H={first:1e-4,stars:1.4,disc:4,today:17},_s=1/ro,ec=[[0,1e-6*_s,`Quarks and light`],[.1,2e-5*_s,`Protons and neutrons form`],[.25,_s,`Neutrinos break free`],[.35,180*_s,`Helium forms`],[.5,1200*_s,`Hot fog`],[.9,37e4,`Light breaks free`],[1.15,3e6,`Dark ages`],[H.stars,1e8,`First stars`],[2.6,8e8,`Matter falls together`],[H.disc,327e7,`A disc forms`],[9,7e9,`Spiral arms`],[H.today,1379e7,`Today`]],tc=2,nc=3.4,rc=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function ic(e){let t=ec.filter(t=>e>=t[0]).length-1,[n,r,i]=ec[t],a=ec[t+1];return[a?r*(a[1]/r)**((e-n)/(a[0]-n)):r,i]}var ac=e=>_o(oc,ic(e)[0]),oc=function(e){let t=20/1399,n=t/8,r=e/co**2,i=.5*ga*(ao*r)**2*so**3,a=[],o=.5/(ao*Math.sqrt(to))*Math.exp(po)**2,s=0,c=1,l=0;for(let e=0;e<fo;e++){let i=po+e*t;a.push({a:Math.exp(i),time:Math.log(o),tau:s,grown:c,ball:1});for(let e=0;e<8;e++){let t=i+e*n,a=Math.exp(t+n/2),u=1/(ao*mo(a));o+=u*n,s+=u/a**2*n/r;let d=ho(t,c,l),f=l+n/2*d,p=ho(t+n/2,c+n/2*l,f);c+=n*f,l+=n*p}}let u=a[1399].grown;for(let e of a)e.grown/=u;let d=lo/function(e,t){let n=Math.min(Math.max((Math.log(t)-po)/20*1399,0),1399-1e-6),r=Math.floor(n);return go(e[r],e[r+1],n-r)}(a,co).grown,f=a.findIndex(e=>e.a>=.001);for(let e=0;e<=f;e++)a[e].ball=1-d*a[e].grown/3;let p=a[f].ball,m=(p-a[f-1].ball)/(a[f].tau-a[f-1].tau);for(let e=f;e<1399;e++){let t=a[e],n=a[e+1],r=(n.tau-t.tau)/40;for(let e=0;e<40;e++){if(p<=.1){p=.1,m=0;break}let a=p+m*r/2;m+=i/so**3*(t.a+(n.a-t.a)*(e+.5)/40)*(a-1/a**2)*r,p=a+m*r/2}n.ball=p}return{rows:a,pull:i}}(Math.log(4.0875)/(H.disc-2.6)*327e7),sc=()=>ac(H.first),cc=()=>ac(H.disc-1e-9).tau-ac(tc).tau+.5,lc=[0,0,0,0,1,1,0,0,0,0,0,0];function uc(e,t,n,r,i){let[a,o]=ic(e);if(e>=H.today)return{age:0,text:`${o} · ${hc(a)}`,space:lc,sky:[0,0,0]};let s=e+.004*Math.min(1,1.3*Math.sqrt(n))*(1+.5*rc(5,7,e)),c=es(oc,a),l=_o(oc,a),u=ac(s),d=e<H.disc?u.tau-l.tau:s-e,f=Math.max(d,1e-12),p=rc(nc,4.8,e),m=oc.pull*Math.min((l.a+u.a)/2,co);t[0]=d,t[1]=m+(r-m)*p,e<H.disc+.8&&(t[2]=i,t[3]=t[4]=0);let h=dc(c),g=1-.5*rc(2.2,3.6,e)*(1-rc(4.1,6,e));return{age:s,text:`${o} · ${hc(a)} · ${gc(c)}`+(e<2.6?` · ${_c(2*oo*io*l.a*l.ball)} across`:``),space:[h,1-p,m/so**3*(1-rc(nc,H.disc,e)),e>=tc?0:s>=tc?2:1,l.ball,u.ball,(u.ball-l.ball)/f,0,l.grown,u.grown,(u.grown-l.grown)/f,0],sky:fc(c).map(e=>e*h),dist:e<6?ae*(1+9*(1-rc(0,1.6,e))**2)*g:void 0}}var dc=e=>e>=3e3?1:Math.exp(-25690*(1/e-1/3e3)*.35);function fc(e){let t=[610,550,465].map(t=>(Math.exp(14388e3/t/5772)-1)/(Math.exp(14388e3/t/Math.max(e,700))-1)),n=Math.max(...t);return t.map(e=>e/n)}var pc=e=>Number(e.toPrecision(2)).toLocaleString(`en`),mc=e=>e>=1e9?`${(e/1e9).toFixed(1)} billion years`:e>=1e6?`${pc(e/1e6)} million years`:pc(e)===`1`?`1 year`:`${pc(e)} years`;function hc(e){let t=e/_s;if(t>=30295296)return mc(Math.max(e,1));let[n,r]=[[86400,`day`],[3600,`hour`],[60,`minute`],[1,`second`],[.001,`millisecond`],[1e-6,`microsecond`]].find(([e])=>t>=.96*e)??[1e-6,`microsecond`],i=pc(Math.max(t/n,1));return`${i} ${r}${i===`1`?``:`s`}`}function gc(e){for(let[t,n]of[[1e12,`trillion`],[1e9,`billion`],[1e6,`million`]])if(e>=.96*t)return`${pc(Math.max(e/t,1))} ${n} K`;return`${pc(e)} K`}function _c(e){let[t,n]=e>=8987665e9?[94607e11,`light years`]:[1e3,`km`],r=Number((e/t).toPrecision(1)),[i,a]=r>=1e9?[1e9,` billion`]:r>=1e6?[1e6,` million`]:[1,``];return r===1?`1 ${n.replace(`years`,`year`)}`:`${(r/i).toLocaleString(`en`)}${a} ${n}`}Object.assign(window,{arrived:!0});var U=location.hash!==`#liquid`,W=U?w:1e4,el=U?1:20,tl=1,nl=.03,rl=Math.ceil(W/2),il=Math.cbrt(4096/W),al=U?1:5,ol=Math.min(260,Math.floor(2**25/W)),sl=U?Math.ceil(320*Math.min(1,45e3/W)**.65):W,cl=U?Math.ceil(2400*Math.min(1,45e3/W)):27*W,G=2**Math.ceil(Math.log2(W*2)),ll=U?{gravity:[0,5,Math.cbrt(.01),3],density:[3,160,1,2],thickness:[0,40,0,2],stickiness:[0,1,0,2]}:{gravity:[0,2,.4,1],density:[.8,3,.5,1],thickness:[.015,.25,.25,2],stickiness:[0,40,.6,2]},K=32,ul=1.28,dl=4096,fl=2**Math.ceil(Math.log2(.66/(.03*Math.cbrt(45e3/W)))),pl=G,ml=pl+K**3*4,hl=ml+1,gl=hl+1,_l=gl+dl,eu=_l+W*20,tu=eu+G,nu=tu+fl**3*4+1,ru=4096,iu=nu+ru+dl,au=iu+48**3,ou=au+2,su=2**18,cu=Math.ceil(100*Math.max(1,W/45e3)),lu=4096,uu=W+lu,du=[32,16,8,4],fu=du.map((e,t)=>uu+du.slice(0,t).reduce((e,t)=>e+t**3,0)),pu=fu[3]+64,mu=pu+33**3,hu=mu+W,gu=8,_u=4,ed=U?Math.ceil(W/2e5):1,td=2*W,nd=3*W,rd=1024,id=G/rd,ad=nd+G+1,od=Math.max(1,Math.floor(ed*.8)),sd=.25,cd=2.44*k(W),ld=.006,ud=.09,dd={pull:.4,spin:.7,tear:10,thick:3.5,warm:.07,glow:410*Math.min(1,(2e5/W)**.5),odd:.25},q={one:40,turns:16,wide:.026,pull:36e-5,free:3,every:9},fd=`
struct P { pos: vec3f, rho: f32, vel: vec3f, heat: f32, acc: vec3f, du: f32 }
@group(0) @binding(0) var<storage, read_write> p: array<P>;
@group(0) @binding(1) var<storage, read_write> head: array<atomic<i32>>; // neighbour grid: first particle in each bucket, -1 = empty
@group(0) @binding(2) var<storage, read_write> next: array<i32>;         // the one after it in the same bucket
@group(0) @binding(3) var<storage, read_write> spot: array<vec4f>;       // positions alone, quicker to read
@group(0) @binding(4) var<storage, read_write> near: array<${U?`vec4u`:`u32`}>;         // who touches whom: MOST places per particle. Stars: see pack
@group(0) @binding(5) var<storage, read_write> count: array<u32>;        // how many of them are filled
const M = 1. / ${W}; const SUN = ${1/D}; const H = ${U?.03*Math.cbrt(45e3/W):.12*il}; const PI = 3.14159; // particle mass, fluid radius
struct Dials { dt: f32, gravity: f32, rest: f32, visc: f32, stick: f32, spare: f32, wet: f32, age: f32, hot: f32, gone: f32, thin: f32, swell: f32, ball: vec3f, slice: f32, grown: vec3f, close: f32, pit: vec4f, prey: vec4f, chase: vec4f, turn: vec4f }
@group(0) @binding(6) var<uniform> dials: Dials; // timestep, set by the speed slider, and the other sliders. wet: 1 while the stars act like water. age: time since the big bang while that plays, otherwise 0
// The rest is only for the big bang. hot: how bright the fog glows; gone: share of the galaxy's halo that is not there yet; thin: pull of evenly spread matter, which the growth of space makes up for;
// swell: 1 = ripples still grow by themselves, 2 = for the last time; ball: its size before and after this step, and its speed; grown: the same for the ripples
// pit: the black hole button: time since then (0 = off), 1 = a star cluster sets out now, which one, its own pull; prey, chase: where that cluster is and how fast, and how long it has been on its way; chase.w: the number of the step
@group(0) @binding(8) var<storage, read_write> flow: array<vec4f>;       // what the water does to a star. w: the radius it is drawn with
@group(0) @binding(9) var<storage, read_write> body: array<Body>;
${M}/** Where the camera is, as in render.ts. */
struct Eye { cam: Cam, dist: f32, start: f32, goal: f32, part: f32, pull: f32, dt: f32, lit: f32, slice: f32, pan: vec3f }   // slice: 1 = calm, ease is left out; lit: 0 = every world gets new light in this step, else only one in eight, those in groups of 64 with number lit - 1
@group(0) @binding(7) var<uniform> eye: Eye;
${j}
const STIFF = ${U?`1.5`:`8.`}; const SOFT = 0.002; // pressure, softening
const GLOW = 3.; const COOL = .8; // how bright friction makes the fluid, how fast it cools
/** Pulls neighbours together, hardest at half the fluid radius, and keeps them apart when they get very close (Akinci 2013). It is what rounds off drops. */
fn cohesion(r: f32) -> f32 { let k = (H - r) * r; let c = k * k * k; return 32. / (PI * pow(H, 9.)) * select(c, 2. * c - pow(H, 6.) / 64., 2. * r < H); }
fn pressure(rho: f32) -> f32 { return STIFF * max(rho - dials.rest, 0.); }

// Space is cut into cells as wide as the fluid radius, so everything a particle touches lies in the 27 cells around it.
fn cellOf(x: vec3f) -> vec3i { return vec3i(floor(x / H)); }
fn bucketOf(c: vec3i) -> u32 { ${ed>1?`let t = vec3u(c >> vec3u(2u)); let o = vec3u(c) & vec3u(3u); return ((((t.x * 73856093u) ^ (t.y * 19349663u) ^ (t.z * 83492791u)) & ${G/64-1}u) << 6u) | o.x | (o.y << 2u) | (o.z << 4u); }   // with very many stars blocks of 4 x 4 x 4 cells stay together: what is close in space is close in memory`:`let u = vec3u(c); return ((u.x * 73856093u) ^ (u.y * 19349663u) ^ (u.z * 83492791u)) & ${G-1}u; }`}
@compute @workgroup_size(64) fn clear(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${G}) { atomicStore(&head[id.x], -1); ${U?`if (dials.wet > 0. || dials.stick >= .001) { atomicStore(&head[${eu}u + id.x], 0); }`:``} }${U?` if (id.x == 0u) { atomicStore(&head[${nu-1}], 0); }`:``} }
@compute @workgroup_size(64) fn insert(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${W}) { return; } let i = id.x; let x = p[i].pos; ${U?`let there = body[i].mass > 0.; spot[i] = vec4f(x, f32(there)); if (!there) { return; }`:`spot[i] = vec4f(x, 0);`} let b = bucketOf(cellOf(x)); next[i] = atomicExchange(&head[b], i32(i)); ${U?`if (dials.wet > 0. || dials.stick >= .001) { let place = atomicAdd(&head[${eu}u + b], 1); if (dials.wet > 0. && dials.swell == 0.) { spot[i].w = f32(place + 1); } }   // for pack, until gravity sets its clock`:``}
}
${U?``:`@compute @workgroup_size(64) fn density(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x; if (i >= ${W}) { return; } let x = spot[i].xyz; let home = cellOf(x); var rho = 0.; var n = 0u;
  let way = 1 + 3 * i32(i % 9u); let side = select(way, 27 - way, i % 2u == 0u);   // its own cell first, then the others, each star in another order: where there are more than fit, the same side would always win and the crowd would push itself away
  for (var at = 0; at < 27; at++) {
    let k = (13 + at * side) % 27; let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1;
    for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0; j = next[j]) {
      let y = spot[j].xyz; let d = y - x; let h = H*H - dot(d, d); if (h <= 0. || any(cellOf(y) != c)) { continue; } // too far, or another cell that shares the bucket
      rho += h * h * h; if (n < ${ol} && j != i32(i)) { near[id.x * ${ol} + n] = u32(j); n++; }
    }
  }
  let one = H*H; rho = max(rho, one * one * one); // at least itself
  rho *= M * 315. / (64. * PI * pow(H, 9.)); count[i] = n; p[i].rho = rho;
}
@compute @workgroup_size(64) fn force(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${W}) { return; } let a = p[id.x]; let pa = pressure(a.rho) / (a.rho*a.rho); var acc = vec3f(0); var du = 0.;
  for (var k = 0u; k < count[id.x]; k++) {
    let b = p[near[id.x * ${ol} + k]]; let d = b.pos - a.pos; let r = length(d) + 1e-6; let dv = b.vel - a.vel;
    let w = max(H - r, 0.) * M * 45. / (PI * pow(H, 6.)); let v = dials.visc * w * dials.rest / (1.9 * max(a.rho, dials.rest) * max(b.rho, dials.rest));   // max: a few drops of spray would shake otherwise
    acc -= d / r * w * max(H - r, 0.) * (pa + pressure(b.rho) / (b.rho*b.rho)); // pressure: push apart
    acc += v * dv;                                                              // viscosity: match neighbours
    if (r < H) { acc += d / r * dials.stick * M * cohesion(r) * 2. * dials.rest / (a.rho + b.rho); } // stickiness: hold on to neighbours, more so at the surface
    du += .5 * v * dot(dv, dv);                                                 // the motion that viscosity eats turns into heat
  }
  let out = length(a.pos); acc -= a.pos * (.5 + 12. * max(out - 1.35, 0.) / (out + 1e-6)) + a.vel * .1;   // a hint of a pull home, so that nothing gets lost
  p[id.x].acc = acc; p[id.x].du = du;
}`}
/** The same for stars, in one go. They are sorted by bucket first (tally, stack, begin, pack), so that a star reads its neighbours one after the other instead of jumping through memory for each. Here: how many stars are in each block of buckets. */
${U?`var<workgroup> parts: array<u32, 64>; var<workgroup> whole: atomic<u32>;
@compute @workgroup_size(64) fn tally(@builtin(workgroup_id) w: vec3u, @builtin(local_invocation_index) t: u32) {
  if (w.x >= ${id}) { return; } var sum = 0u; for (var k = 0u; k < ${rd/64}; k++) { sum += u32(atomicLoad(&head[${eu}u + w.x * ${rd}u + t * ${rd/64}u + k])); }
  atomicAdd(&whole, sum); workgroupBarrier(); if (t == 0u) { count[${ad}u + w.x] = atomicLoad(&whole); }
}
/** Adds the blocks up: how many stars come before each one. */
@compute @workgroup_size(1) fn stack() { var sum = 0u; for (var k = ${ad}u; k < ${ad+id}u; k++) { let n = count[k]; count[k] = sum; sum += n; } count[${nd+G}u] = sum; }
/** Where each bucket begins. */
@compute @workgroup_size(64) fn begin(@builtin(workgroup_id) w: vec3u, @builtin(local_invocation_index) t: u32) {
  if (w.x >= ${id}) { return; } let low = w.x * ${rd}u + t * ${rd/64}u; var full: array<u32, ${rd/64}>; var sum = 0u; for (var k = 0u; k < ${rd/64}; k++) { full[k] = u32(atomicLoad(&head[${eu}u + low + k])); sum += full[k]; }
  parts[t] = sum; workgroupBarrier(); sum = count[${ad}u + w.x]; for (var k = 0u; k < t; k++) { sum += parts[k]; }
  for (var k = 0u; k < ${rd/64}; k++) { count[${nd}u + low + k] = sum; sum += full[k]; }
}
fn pushes(j: u32) -> f32 { let rho = max(bitcast<f32>(count[${W}u + j]), 1e-6); return pressure(rho) / (rho * rho); }
/** Puts everything a neighbour has to know about star i into 16 bytes, in the order of the buckets: place (3 x 21 bits, in steps of H / 2048), speed and how hard it pushes (4 x 16 bits). */
@compute @workgroup_size(64) fn pack(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x; if (i >= ${W}) { return; } let s = spot[i]; if (s.w == 0.) { flow[i] = vec4f(vec3f(0.), flow[i].w); return; }   // swallowed
  let k = count[${nd+1}u + bucketOf(cellOf(s.xyz))] - u32(s.w); let v = p[i].vel; let q = vec3u(vec3i(floor(s.xyz / H * 2048.))); near[k] = vec4u((q.x << 11u) | (q.z & 2047u), (q.y << 11u) | ((q.z >> 11u) & 1023u), pack2x16float(v.xy), pack2x16float(vec2f(v.z, pushes(i)))); count[${td}u + k] = i;
}
/** Where a packed star is, in whole numbers. Taking two away from each other gives the way between them, also where they wrap around. */
fn place(o: vec4u) -> vec3u { return vec3u(o.xy, (o.y << 22u) | ((o.x & 2047u) << 11u)) & vec3u(0xfffff800u); }
/** Pushes star number k in that order away from where it is crowded, and lets it take over the speed of the stars around it: thickness is how quickly. How crowded its neighbours are is known from their last turn. */
fn wade(k: u32) {
  let i = count[${td}u + k]; let me = near[k]; let x = place(me); let v = vec3f(unpack2x16float(me.z), unpack2x16float(me.w).x); let home = cellOf(spot[i].xyz); var rho = 0.; var n = 0u; var seen = 0u; var even = vec3f(0.); var push = vec3f(0.); var drag = vec3f(0.); var sum = 1.;
  let way = 1 + 3 * i32(i % 9u); let side = select(way, 27 - way, i % 2u == 0u);   // its own cell first, then the others, each star in another order: where there are more than fit, the same side would always win and the crowd would push itself away
  var at = 0; var j = 0u; var to = 0u;
  loop {
    if (j == to) { if (at == 27 || seen >= ${cl}) { break; } let q = (13 + at * side) % 27; at++; let b = ${nd}u + bucketOf(home + vec3i(q % 3, q / 3 % 3, q / 9) - 1); j = count[b]; to = min(count[b + 1u], j + min(${sl}u, ${cl}u - seen)); seen += to - j; if (j == to) { continue; } }
    let y = near[j]; let d = vec3f(vec3i(place(y) - x)) * (H / 4194304.); let r2 = dot(d, d); let h = max(H*H - r2, 0.); rho += h * h * h;
    let ok = h > 0. && n < ${ol} && j != k; n += u32(ok); let r = sqrt(r2) + 1e-6; let s = select(0., max(H - r, 0.), ok); let e = d * (s * s / r); even += e; let w = unpack2x16float(y.w); push += e * w.y; let c = s / H; drag += c * (vec3f(unpack2x16float(y.z), w.x) - v); sum += c; j++;
  }
  let one = H*H; rho = max(rho, one * one * one) * M * 315. / (64. * PI * pow(H, 9.)); count[i] = n; count[${W}u + i] = bitcast<u32>(rho);   // at least itself
  var acc = -(even * pushes(i) + push) * M * 45. / (PI * pow(H, 6.)); acc *= min(1., 15. / (length(acc) + 1e-6)); flow[i] = vec4f(acc + drag / sum * dials.visc, flow[i].w);
}
var<workgroup> turns: array<u32, ${od*64}>;
/** Finds those whose turn it is among the next stars in that order, and shares them out evenly. */
@compute @workgroup_size(64) fn water(@builtin(global_invocation_id) id: vec3u, @builtin(local_invocation_index) t: u32) {
  let all = count[${nd+G}u]; for (var e = 0u; e < ${od}; e++) { let k = id.x * ${od}u + e; if (k < all && count[${td}u + k] % ${ed}u == u32(dials.turn.x)) { turns[atomicAdd(&whole, 1u)] = k; } }
  workgroupBarrier(); let n = atomicLoad(&whole); for (var k = t; k < n; k += 64u) { wade(turns[k]); }
}`:``}
/** Pull of bar and arms on a dot at x, t = time since the start (they fade in, so that the disc is not shaken). w = how much it is inside an arm right now. */
fn arms(x: vec3f, t: f32) -> vec4f {
  const BAR = ${ds.bar}; const TAN = ${Math.tan(ds.pitch)}; const INNER = ${ds.barPull*B*ds.bar**2/(ds.bar**2+us**2)/2}; const MAIN = ${ds.main*B*Math.tan(ds.pitch)/2}; const MINOR = ${ds.minor*B*Math.tan(ds.pitch)/4};
  let a = dot(x, vec3f(${V.e1})); let b = dot(x, vec3f(${V.e2})); let h = dot(x, vec3f(${V.axis})); let r = length(vec2f(a, b)) + 1e-4;
  let phase = atan2(b, a) - ${ds.turn} * t + log(max(r, BAR) / BAR) / TAN; let s = sin(2. * phase); let c = cos(2. * phase); var outward = 0.; var along = 0.; var inside = 0.;
  if (r < BAR) { let k = 2. * INNER * r / (BAR * BAR); outward = k * c; along = -k * s; inside = .6 * max(c, 0.) * max(c, 0.) * smoothstep(.05, .2, r); }
  else {
    let main = (MAIN + (INNER - MAIN) * exp((BAR - r) / .05)) * 2. / r * s; let minor = MINOR * 4. / r * sin(4. * phase) * smoothstep(BAR, BAR * 1.6, r); let edge = 1. - smoothstep(.85, 1.02, r);
    along = -(main + minor) * edge; outward = along / TAN; inside = max(exp(3. * (c - 1.)), ${ds.minor?.7:0} * exp(-4. * (1. + c)) * smoothstep(.3, .45, r)) * edge;
  }
  let out = (a * vec3f(${V.e1}) + b * vec3f(${V.e2})) / r; let flat = clamp(t / select(8., 3., dials.age > 0.), 0., 1.) / (1. + h * h * 100.);
  return vec4f((out * outward + cross(vec3f(${V.axis}), out) * along) * flat, inside / (1. + h * h * 900.));
}
/** Eases a disc dot back to a round orbit with the spin it started with. Dots of the round cloud (spin 0) are left alone. */
fn calm(x: vec3f, v: vec3f, spin: f32) -> vec3f {
  if (spin == 0.) { return vec3f(0); } let n = vec3f(${V.axis}); let flat = x - n * dot(x, n); let r2 = dot(flat, flat);
  // young galaxy: gas falls together, cools, and keeps only its turning. That is what makes a round cloud flat. It begins as the halo does (gone)
  let cooling = select(1., 1. + 17. * (1. - smoothstep(${H.disc+3.5}, ${H.disc+7}, dials.age)), dials.age > 0.);
  return (cross(n, flat) * spin / (r2 + 1e-4) - v) * 0.1 * cooling * select(1., .25, r2 < ${(ds.bar*1.2)**2});   // gently in the bar, its orbits are long and thin
}
/** Everything but the pull of the other dots. Also lights a dot up while it is in an arm: that is where new stars shine. */
var<private> untied = 0.;   // 1 = so close to the black hole that only gravity and the gas around it count
fn galaxy(i: u32, x: vec3f, dt: f32) -> vec3f {
  let wave = arms(x, p[i].rho); p[i].heat += (wave.w - p[i].heat) * min(3. * dt, 1.);
  return wave.xyz * (1. - untied) + calm(x, p[i].vel, p[i].du) * (1. - dials.gone) * (1. - untied) + x * dials.thin - x * ${B} * (1. - dials.gone) / (dot(x, x) + ${us**2});
}
/** Lets bar and arms form before the first picture: 40 units of time in big steps, without the weak pull between the dots. The speed changes in the middle of each step (leapfrog), which is as exact as steps half as long. */
@compute @workgroup_size(64) fn settle(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${W}) { return; } var a = p[id.x]; for (var k = 0; k < 25; k++) {
    a.pos += a.vel * .02; let wave = arms(a.pos, a.rho + .02); a.heat += (wave.w - a.heat) * .12;
    a.vel += (wave.xyz + calm(a.pos, a.vel, a.du) - a.pos * ${B} / (dot(a.pos, a.pos) + ${us**2})) * .04; a.pos += a.vel * .02; a.rho += .04;
  } p[id.x] = a;
}
/** The big bang, as long as ripples are small: each dot moves along its own line (Zeldovich 1970), the ball as a whole as an even ball does. Until the last time vel holds how far the ripples move it by today. */
@compute @workgroup_size(64) fn swell(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${W}) { return; } let way = p[id.x].vel; let even = (p[id.x].pos - way * dials.grown.x) / dials.ball.x; p[id.x].heat = -min(3. * dials.hot, 1.);   // in the fog nothing can be told apart: the whole sky glows. It cools as space grows, and matter is seen when it is too cold to shine
  p[id.x].pos = even * dials.ball.y + way * dials.grown.y; if (dials.swell == 2.) { p[id.x].vel = even * dials.ball.z + way * dials.grown.z; }
}
/** Radius of the edge of a black hole, from where not even light gets out: 2GM / c^2. */
fn edge(suns: f32) -> f32 { return 2. * dials.gravity * SUN * suns / 25.; }
/** The way back to where a star really is. Once it is there the shift is 0 and costs nothing any more. */
fn glide(shift: vec3f, dt: f32) -> vec3f { return select(vec3f(0.), shift * exp(-1.3 * dt), dot(shift, shift) > 1e-12); }
/** Star number id of those whose turn it is, when so many turns go round. In groups of 64, which lie together in memory. */
fn whose(id: u32, turns: u32, turn: f32) -> u32 { return (id / 64u * turns + u32(turn) - 1u) * 64u + id % 64u; }
/** Balls grow and shrink smoothly, and a star that was put somewhere else is seen to glide there: acc, otherwise unused by loose dots, only shifts where it is drawn. */
@compute @workgroup_size(64) fn ease(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${W}) { return; } let i = id.x; let away = any(p[i].acc != vec3f(0.)) || i == 0u; if (!away && i / 64u % ${gu}u != u32(dials.slice) - 1u) { return; }   // most stars just sit there: a look at one eighth of them is enough
  let dt = eye.dt * select(${gu}., 1., away); let b = body[i]; let soon = 1. - exp(-7. * dt); flow[i].w += (select(select(0., radius(i, b), b.mass > 0.), -2.598 * edge(b.suns), b.mass > 0. && b.host == -1.) - flow[i].w) * soon;
  if (dials.pit.x > 0. && i == 0u) { p[i].acc = vec3f(0.); return; }
  if (b.mass == 0.) { let host = u32(b.host); p[i].acc += (p[host].pos + p[host].acc - p[i].pos - p[i].acc) * soon; return; }   // sinks into the star that swallowed it
  if (away) { p[i].acc = glide(p[i].acc, dt); }
}
${U?`/** How the worlds that do not shine are lit: by the star that is brightest there, and in whose shadow they are. Four places per star in flow, after the first N: where the light is seen from here and how big it is; its colour, how bright; where the thing is that casts a shadow and how big; the way most of the other light comes, how warm it gets here in kelvin. */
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
  if (id.x >= ${W}) { return; } let i = id.x; if (eye.lit > 0. && i / 64u % 8u != u32(eye.lit) - 1u) { return; } if (body[i].mass == 0. || body[i].temp > 0. || body[i].host == -1.) { return; } let x = spot[i].xyz;
  let o = turn(eye.cam, p[i].pos - middle()) + vec3f(0., 0., eye.dist); if (o.z < .002 || flow[i].w / o.z < .0012 || abs(o.x) > 1.6 * o.z + .02 || abs(o.y) > .7 * o.z + .02) { return; }   // too small to see, or beside the picture
  let home = cellOf(x); let bigs = min(atomicLoad(&head[${hl}]), ${dl}); best = 0.; lamp = i; others = vec3f(0.); dark = 0.; between = vec4f(0.);
  for (var k = 0; k < bigs; k++) { shines(i, u32(atomicLoad(&head[${gl} + k]))); }
  for (var k = 0; k < 27; k++) { let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1; var left = ${sl}; for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0 && left > 0; j = next[j]) { left--; if (body[j].mass < 10. && all(cellOf(spot[j].xyz) == c)) { shines(i, u32(j)); } } }
  let at = ${W}u + i * 4u; if (lamp == i) { flow[at + 1u] = vec4f(0.); flow[at + 3u] = vec4f(0., 0., 0., 30.); return; }
  let d = spot[lamp].xyz - x; let far = length(d); let way = d / far;
  for (var k = 0; k < bigs; k++) { covers(i, u32(atomicLoad(&head[${gl} + k])), way, far); }
  for (var k = 0; k < 27; k++) { let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1; var left = ${sl}; for (var j = atomicLoad(&head[bucketOf(c)]); j >= 0 && left > 0; j = next[j]) { left--; if (body[j].mass < 10. && all(cellOf(spot[j].xyz) == c)) { covers(i, u32(j), way, far); } } }
  let sun = best * ${ld**2}; let rest = others - way * best;   // 1 = as much light as the earth gets
  flow[at] = vec4f(d, abs(flow[lamp].w)); flow[at + 1u] = vec4f(glowing(body[lamp].temp), clamp(1. + .22 * log2(sun + .001) / 2., .35, 1.8)); flow[at + 2u] = between;   // the eye gets used to dim light
  flow[at + 3u] = vec4f(rest / best, 278. * pow(sun + length(rest) * ${ld**2}, .25));
}`:``}
${U?`@compute @workgroup_size(64) fn wipe(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${K**3*4+2}) { atomicStore(&head[${pl}u + id.x], 0); } if (id.x < ${ru}) { atomicStore(&head[${nu}u + id.x], 0); } if (dials.stick >= .001 && id.x < ${48**3+2}) { atomicStore(&head[${iu}u + id.x], 0); } }
fn wideCell(x: vec3f) -> vec3i { return vec3i(floor(x / 0.16)); }
fn wideBucket(c: vec3i) -> u32 { let u = vec3u(c); return ${nu}u + (((u.x * 73856093u) ^ (u.y * 19349663u) ^ (u.z * 83492791u)) & 4095u); }
/** Adds every star to its cell, or a quarter of them in each step (dials.turn.y), at the place where it will be in the middle of the time that the field is used. Heavy ones pull on their own, a black hole with its mass below 0 to tell it apart, and its number instead of its place. */
@compute @workgroup_size(64) fn gather(@builtin(global_invocation_id) id: vec3u) {
  let i = select(id.x, whose(id.x, ${_u}u, dials.turn.y), dials.turn.y > 0.); if (i >= ${W}) { return; } let mass = body[i].mass; if (mass == 0.) { return; } let x = p[i].pos + select(vec3f(0.), p[i].vel * dials.dt * (4.5 - dials.turn.y + 1.), dials.turn.y > 0. && dials.swell == 0.); let suns = body[i].suns; let hole = body[i].host == -1.;
  if (mass >= 10. || hole) { let k = atomicAdd(&head[${hl}], 1); if (k < ${dl}) { atomicStore(&head[${gl} + k], i32(i)); atomicStore(&head[${nu+ru}u + u32(k)], atomicExchange(&head[wideBucket(wideCell(x))], k + 1)); } }   // k + 1: 0 is the end
  if (mass >= ${cu}. || hole) { let k = atomicAdd(&head[${ml}], 1); if (k < ${lu}) { spot[${W} + k] = select(vec4f(x, suns), vec4f(f32(i), 0., 0., -suns), hole); } return; }
  let c = vec3u(clamp((x / ${ul} * .5 + .5) * ${K}., vec3f(0.), vec3f(31.))); let at = ${pl}u + 4u * (c.x + ${K}u * (c.y + ${K}u * c.z)); let m = vec3i(round(x * suns * 1000.));
  atomicAdd(&head[at], i32(round(suns * 1000.))); atomicAdd(&head[at + 1u], m.x); atomicAdd(&head[at + 2u], m.y); atomicAdd(&head[at + 3u], m.z);
}
/** Where the middle of mass of every cell is, and how heavy it is. */
@compute @workgroup_size(64) fn list(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${K**3}) { return; } let at = ${pl}u + 4u * id.x; let mass = f32(atomicLoad(&head[at])) / 1000.;
  let m = vec3f(f32(atomicLoad(&head[at + 1u])), f32(atomicLoad(&head[at + 2u])), f32(atomicLoad(&head[at + 3u]))); spot[${uu}u + id.x] = vec4f(m / max(mass * 1000., 1.), mass);
}
${[1,2,3].map(e=>`/** Eight cells make one of twice the width. */
@compute @workgroup_size(64) fn join${e}(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${du[e]**3}) { return; } let c = vec3u(id.x, id.x / ${du[e]}, id.x / ${du[e]**2}) % ${du[e]} * 2; var sum = vec4f(0.);
  for (var k = 0u; k < 8; k++) { let f = c + (vec3u(k, k >> 1, k >> 2) & vec3u(1)); let o = spot[${fu[e-1]} + f.x + ${du[e-1]} * (f.y + ${du[e-1]} * f.z)]; sum += vec4f(o.xyz * o.w, o.w); }
  spot[${fu[e]} + id.x] = vec4f(sum.xyz / max(sum.w, 1e-9), sum.w);
}`).join(`
`)}
fn pull(x: vec3f, o: vec4f) -> vec3f { let d = o.xyz - x; let f = inverseSqrt(dot(d, d) + SOFT); return d * (f * f * f * o.w); }
/** The pull at a corner: near cells one by one, the further away the wider the cells that are taken together (Barnes and Hut 1986). */
@compute @workgroup_size(64) fn field(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${33**3}) { return; } let n = vec3i(vec3u(id.x, id.x / 33, id.x / 1089) % 33); let x = (vec3f(n) / ${K/2}. - 1.) * ${ul}; var g = vec3f(0.);
${du.map((e,t)=>`  { let c = min(n / ${K/e}, vec3i(${e-1})); let low = ${e>4?`max(c / 2 * 2 - 2, vec3i(0))`:`vec3i(0)`}; let high = ${e>4?`min(c / 2 * 2 + 3, vec3i(${e-1}))`:`vec3i(${e-1})`};
    for (var a = low.z; a <= high.z; a++) { for (var b = low.y; b <= high.y; b++) { for (var d = low.x; d <= high.x; d++) { ${t?`if (all(abs(vec3i(d, b, a) - c) <= vec3i(1))) { continue; } `:``}g += pull(x, spot[${fu[t]} + d + ${e} * (b + ${e} * a)]); } } } }`).join(`
`)}
  spot[${pu}u + id.x] = vec4f(g, 0.);
}
/** The pull of all cells on something at x, read off between the eight corners around it. Outside of the cells: of the wide ones, one by one. */
fn cells(x: vec3f) -> vec3f {
  var g = vec3f(0.); if (any(abs(x) >= vec3f(${ul}))) { for (var k = 0; k < ${du[2]**3}; k++) { g += pull(x, spot[${fu[2]} + k]); } return g; }
  let q = (x / ${ul} + 1.) * ${K/2}.; let c = min(vec3u(q), vec3u(31)); let f = q - vec3f(c); let at = ${pu}u + c.x + 33u * (c.y + 33u * c.z);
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
/** What a sticky star does with another one that is near, at d from it, with a gap between their surfaces: pull it in, slow down with it, and remember the heaviest it touches. A black hole does not stick, one has to cross its edge. Stars that a hole tears loose only rub against each other. */
fn meet(i: u32, j: u32, d: vec3f, gap: f32, reach: f32, suns: f32, hole: bool) {
  if (!hole) { let s = (1. - max(gap, 0.) / reach) * suns / (suns + mine); let dv = p[j].vel - p[i].vel; drag += dv * s; sum += s; if (torn) { rub += s * dot(dv, dv); return; } grab += d / (length(d) + 1e-6) * s; }
  let weight = select(suns, suns + 1e6, hole); if (gap < 0. && (weight > heaviest || (weight == heaviest && j < goal))) { heaviest = weight; goal = j; }   // into a hole rather than into any ball
}
/** The same with big ball number k: where it is and how big, then how heavy and which one, a hole with its mass below 0. */
fn meetBig(i: u32, k: u32, x: vec3f, wide: f32, reach: f32) {
  let o = spot[${hu}u + k * 2u]; let d = o.xyz - x; let far = o.w + reach + wide; if (dot(d, d) > far * far) { return; }
  let b = spot[${hu+1}u + k * 2u]; let hole = b.x < 0.; let gap = length(d) + 1e-6 - o.w - select(wide, 0., hole); let j = u32(b.y); if (j == i || gap > reach || (hole && gap > 0.) || (black && !hole)) { return; } meet(i, j, d, gap, reach, abs(b.x), hole);
}
fn turnOf(i: u32) -> bool { return i / 64u % ${ed}u == u32(dials.turn.x); }
fn gridWide() -> f32 { return max(.04, ${ud} * dials.stick); }
fn gridCell(x: vec3f) -> vec3i { return clamp(vec3i(floor(x / gridWide())) + 24, vec3i(0), vec3i(47)); }   // whatever is further out counts for the cells at the edge
/** Enters every big ball in all cells from where a star smaller than BIG can feel it. */
@compute @workgroup_size(64) fn spread(@builtin(global_invocation_id) id: vec3u) {
  let k = id.x; if (k >= min(u32(atomicLoad(&head[${hl}])), ${dl}u)) { return; } let j = u32(atomicLoad(&head[${gl}u + k])); let b = body[j]; let hole = b.host == -1.; let x = spot[j].xyz;
  let wide = select(size(b.mass), brink(b) * 1.08, hole); spot[${hu}u + k * 2u] = vec4f(x, wide); spot[${hu+1}u + k * 2u] = vec4f(select(b.suns, -b.suns, hole), f32(j), 0., 0.);
  let far = wide + select(${ud} * dials.stick + size(10.), 0., hole); let w = gridWide(); let low = gridCell(x - far); let high = gridCell(x + far);
  for (var c = low.z; c <= high.z; c++) { for (var b = low.y; b <= high.y; b++) { for (var a = low.x; a <= high.x; a++) {
    let cell = vec3i(a, b, c); let near = vec3f(cell - 24) * w; let d = max(max(near - x, x - near - w), vec3f(0.)); if (all(cell > vec3i(0)) && all(cell < vec3i(47)) && dot(d, d) > far * far) { continue; }   // it only touches a corner of the box around it
    let at = atomicAdd(&head[${au}], 1); if (at >= ${su-1}) { return; } atomicStore(&head[${ou+1} + at], atomicExchange(&head[${iu} + a + 48 * (b + 48 * c)], at + 1) * ${dl} + i32(k));   // at + 1: 0 is the end
  } } }
}
/** Sorts the stars by bucket, so that neighbours lie side by side in memory: first how many there are gives each bucket its place, in \`next\` after the stars: where it begins and how many, */
@compute @workgroup_size(64) fn rank(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${G}) { return; } let full = atomicLoad(&head[${eu}u + id.x]); var at = 0; if (full > 0) { at = atomicAdd(&head[${au+1}], full) * 4096 + min(full, 4095); } next[${W}u + id.x] = at;
}
/** then every star goes there: its position, and in one number which one it is and how many stars are in it, BIG for all that \`spread\` takes care of. */
@compute @workgroup_size(64) fn shelve(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${W}) { return; } let mass = body[id.x].mass; if (mass == 0.) { return; } let x = spot[id.x].xyz; let b = bucketOf(cellOf(x)); let left = atomicSub(&head[${eu}u + b], 1); if (left < 1) { return; }
  spot[${mu}u + (u32(next[${W}u + b]) >> 12u) + u32(left) - 1u] = vec4f(x, f32(id.x + ${2**20}u * u32(select(min(mass, 10.), 10., body[id.x].host == -1.))));
}
/** Sticky stars grab what comes near, and pick the heaviest one they touch to fall into. */
fn cling(at: vec4f) {
  let x = at.xyz; let i = u32(at.w) % ${2**20}u; let b = body[i]; if (dials.pit.x > 0. && (i == 0u || b.goal == 1.)) { return; }
  me = b.mass; mine = b.suns; black = b.host == -1.; torn = b.goal == -1.; grab = vec3f(0.); drag = vec3f(0.); rub = 0.; sum = 1.; heaviest = select(mine, mine + 1e6, black); goal = i; let wide = size(max(me, 1.)); let out = ${ud} * dials.stick;
  if (me < 10. && !black) { let c = gridCell(x); for (var e = atomicLoad(&head[${iu} + c.x + 48 * (c.y + 48 * c.z)]); e > 0;) { let o = atomicLoad(&head[${ou} + e]); meetBig(i, u32(o) % ${dl}u, x, wide, out); e = o / ${dl}; } }
  else { let around = wideCell(x); for (var k = 0; k < 27; k++) {
    let c = around + vec3i(k % 3, k / 3 % 3, k / 9) - 1; var left = ${dl}; for (var b = atomicLoad(&head[wideBucket(c)]); b > 0 && left > 0; b = atomicLoad(&head[${nu+ru}u + u32(b) - 1u])) { left--; if (all(wideCell(spot[${hu} + b * 2 - 2].xyz) == c)) { meetBig(i, u32(b) - 1u, x, wide, out); } }
  } }
  if (!black) {
    let home = cellOf(x); let reach = select(H * .6 * dials.stick, H, torn); let far = reach + wide + size(10.); var rows: array<u32, 27>; var cell: array<vec3i, 27>; var some = 0; var all = 0u;
    for (var k = 0; k < 27; k++) {
      let c = home + vec3i(k % 3, k / 3 % 3, k / 9) - 1; let near = vec3f(c) * H; let off = max(max(near - x, x - near - H), vec3f(0.)); if (dot(off, off) > far * far) { continue; }
      let row = u32(next[${W}u + bucketOf(c)]); if (row != 0u) { rows[some] = row; cell[some] = c; some++; all += row & 4095u; }
    }
    let every = (all + 149u) / 150u; var at = (bitcast<u32>(x.x) >> 2u) % max(every, 1u);   // in a crowd some of them will do, from all sides alike, others each time
    for (var k = 0; k < some;) {
      let full = rows[k] & 4095u; if (at >= full) { at -= full; k++; continue; } let o = spot[${mu}u + (rows[k] >> 12u) + at]; at += every;
      let d = o.xyz - x; let r2 = dot(d, d); if (r2 > far * far) { continue; } let which = u32(o.w); let mass = which >> 20u; let j = which % ${2**20}u;
      let gap = sqrt(r2) + 1e-6 - wide - size(f32(mass)); if (gap > reach || mass >= 10u || j == i || any(cellOf(o.xyz) != cell[k])) { continue; } meet(i, j, d, gap, reach, body[j].suns, false);
    }
  }
  body[i].goal = select(select(0., -1., torn), f32(goal + 1u), goal != i); if (b.host < -1.) { body[i].goal = -1.; }
  let dt = dials.dt * spot[i].w * ${ed}.; if (torn) { p[i].heat += 60 * rub / sum * dt; }
  let v = p[i].vel + grab / sqrt(sum) * 2.5 * dials.stick * dt + drag / sum * (1. - exp(-select(6 * dials.stick, 5., torn) * dt)); p[i].vel = v * min(1., 4.9 / (length(v) + 1e-6));
}
var<workgroup> theirs: array<u32, ${ed*256}>; var<workgroup> found: atomic<u32>; var<workgroup> taken: atomic<u32>;
/** Goes through the sorted stars, so that those worked on together have the same neighbours. First each group finds those in its part whose turn it is, then all help until they are done. */
@compute @workgroup_size(64) fn stick(@builtin(workgroup_id) id: vec3u, @builtin(local_invocation_index) me: u32) {
  let all = u32(atomicLoad(&head[${au+1}])); for (var k = me; k < ${ed*256}u; k += 64u) { let at = id.x * ${ed*256}u + k; if (at >= all) { break; } if (turnOf(u32(spot[${mu}u + at].w) % ${2**20}u)) { theirs[atomicAdd(&found, 1u)] = at; } }
  workgroupBarrier(); let some = atomicLoad(&found); for (var k = 0u; k < ${ed*256}u; k++) { let at = atomicAdd(&taken, 1u); if (at >= some) { break; } cling(spot[${mu}u + theirs[at]]); }
}
/** Is this the hole of the black hole button? */
fn pitted(i: u32) -> bool { return dials.pit.x > 0. && i == 0u; }
/** Pull of that hole on something at d from it with speed v, seen from it: exactly the orbits of Einstein's equations around a mass, in the time of someone far away, so that slower clocks are in it (Tejeda and Rosswog 2013). Then what its spin adds (Lense and Thirring 1918). */
fn fallen(d: vec3f, v: vec3f) -> vec3f {
  let gm = dials.gravity * SUN * body[0].suns; let rs = edge(body[0].suns); let r = max(length(d), 1.02 * rs); let e = d / r; let out = dot(v, e); let turning = max(dot(v, v) - out * out, 0.) / (r * r); let left = 1. - rs / r; let j = body[0].spin;
  return e * (-gm / (r * r) * left * left - 1.5 * rs * turning) + v * (rs * out / (r * r * left)) + (3. * cross(e, v) * dot(e, j) + cross(v, j)) * gm * 0.08 / (r * r * r);
}
/** Is star i in a cluster that is just passing the hole? Stars are so small that thin gas does not hold them up: only gravity counts, until they are strewn about. */
fn flying(i: u32) -> bool { return dials.prey.w > 0. && dials.prey.w < ${q.free} && i % ${q.one}u == u32(dials.pit.z) + 1u; }
/** Everything pulls, however far, as hard as it is heavy. */
@compute @workgroup_size(64) fn gravity(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${W}) { return; } let i = id.x; let x = spot[i].xyz; me = body[i].mass; body[i].goal = 0.; var dt = dials.dt; spot[i].w = 1.;
  if (me == 0.) { p[i].du = body[i].orbit; p[i].vel += galaxy(i, x, dt) * dt; return; }   // a swallowed star secretly stays on its own orbit, so that it can come back
  let pit = dials.pit.x > 0. && i != 0u; var law = vec3f(0.); var most = 4.9;
  black = body[i].host == -1.; var g = cells(x); var twist = vec3f(0.); let v = p[i].vel; var clock = 1.; torn = false; let sources = min(u32(atomicLoad(&head[${ml}])), ${lu}u);
  for (var k = 0u; k < sources; k++) {
    let o = spot[${W}u + k]; if (o.w > 0.) { g += pull(x, o); continue; }
    let h = u32(o.x); if (h == i) { continue; }
    if (pit && h == 0u) {
      let y = x - spot[0].xyz; let r = length(y) + 1e-6; let rs = edge(body[0].suns); let w = v - p[0].vel; law = fallen(y, w); law = fallen(y, w + law * dt * .5); law = fallen(y, w + law * dt * .5);   // with the speed in the middle of the step, or orbits would slowly gain energy
      most *= sqrt(max(1. - rs / r, .02)); let tear = ${dd.tear}. * rs; torn = torn || r < tear; untied = 1. - smoothstep(.8 * tear, 1.2 * tear, r); continue;
    }
    let d = spot[h].xyz - x; let r = length(d) + 1e-6; let rs = brink(body[h]); let near = max(r - rs, .1 * rs); g += d / r * -o.w / (near * near);   // close to a hole gravity is stronger than Newton's (Paczynski-Wiita): inside 3 rs no orbit is stable
    let out = max(r, 1.2 * rs); let e = -d / r; let j = body[h].spin * -o.w; twist += (3. * cross(e, v) * dot(e, j) + cross(v, j)) * 0.08 / (out * out * out);   // a hole that spins drags space around with it (Lense and Thirring 1918)
    clock *= sqrt(max(1. - rs / r, .01)); torn = torn || (!black && r < ${cd} * pow(-o.w * SUN, 1. / 3.));                                // time runs slower there
  }
  if (torn && dials.stick >= .001 && turnOf(i)) { body[i].goal = -1.; }   // \`stick\` does the rest
  if (pit) {
    let caught = i % ${q.one}u == u32(dials.pit.z) + 1u && dials.prey.w > 0.;
    let y = x - spot[0].xyz; let r = length(y) + 1e-6; if (r < 1.06 * edge(body[0].suns)) { body[i].goal = 1.; }                    // over the edge
    if (caught) { p[i].heat = max(p[i].heat, 3.2 * exp(-.25 * dials.prey.w)); }   // the latest cluster glows for a while, or its stream would be lost among the others
    if (dials.pit.w > 0. && caught && body[i].goal == 0.) { let d = dials.prey.xyz - x; law += d * dials.pit.w / pow(dot(d, d) + ${(q.wide*.5)**2}, 1.5); }   // its own cluster holds it
  }
  spot[i].w = clock; dt *= clock;
  twist *= SUN * dials.gravity; twist *= min(1., length(g) * SUN * dials.gravity / (length(twist) + 1e-9));
  p[i].vel += (g * SUN * dials.gravity + twist + law + galaxy(i, x, dt)) * dt;
  p[i].vel *= min(1., most / (length(p[i].vel) + 1e-6));   // nothing is faster than light
  if (me > 1.) { let b = body[i]; let top = fastest(b); let s = length(b.spin); if (s > top) { body[i].spin = b.spin * top / s; } }   // what is too much gets flung off
}
/** The spin a star is born with: mostly the way the disc turns, each a bit tilted, and none as fast as it could. */
fn start(i: u32) -> vec3f {
  let tilt = vec3f(own(i + 31u), own(i + 977u), own(i + 5003u)) - .5; return normalize(vec3f(${V.axis}) + tilt) * (.1 + .5 * own(i + 211u)) * ${.4*Math.sqrt(.05/W*k(1))};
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
@compute @workgroup_size(64) fn wind(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${W}) { newborn(id.x, own(id.x + 90001u)); let w = birth(id.x); if (w >= .5 && own(id.x + 41003u) < .09) { let f = clamp(.1 + .02 * w, .1, .5); body[id.x].stage = 2.; body[id.x].light += vec4f(-f, f, 0., 0.); } } }   // for the last eleventh of its life a star fuses helium: so many of them are that old when you arrive
fn ball(u: vec2f) -> vec3f { let z = 2. * u.x - 1.; return vec3f(sqrt(1. - z * z) * vec2f(cos(6.2831853 * u.y), sin(6.2831853 * u.y)), z); }   // a point on it, all are as likely
/** The galaxy before its first step. next says how far out each star is and, in the last bit, whether it belongs to the disc (0) or to the round cloud, whose orbits lie in all directions (see galaxies.ts). It starts on a circular orbit, as fast as the mass inside of it demands, and a little off. dials.turn.w: other numbers for every visit. */
@compute @workgroup_size(64) fn born(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${W}) { return; } let i = id.x; let seed = u32(dials.turn.w); let r = bitcast<f32>(next[i]); let disc = (next[i] & 1) == 0; let n = vec3f(${V.axis}); let u = chance(i, seed); let off = vec3f(bell(chance(i, seed + 1u)).xy, bell(chance(i, seed + 2u)).x);
  var x = ball(u.xy) * r; var spin = ball(chance(i, seed + 3u).xy); if (disc) { let a = 6.2831853 * u.x; x = r * (cos(a) * vec3f(${V.e1}) + sin(a) * vec3f(${V.e2})) + n * bell(u.zyx).x * .011; spin = n; }
  let speed = r * sqrt(${B} / (r * r + ${us**2}) + 0.05 * f32(i) / ${W}. / pow(r * r + SOFT, 1.5)); let orbit = select(0., r * speed, disc);   // orbit: spin that a disc dot returns to
  p[i] = P(x, 0., (normalize(cross(spin, x)) + off * 0.1) * speed, 0., vec3f(0.), orbit); body[i].orbit = orbit; body[i].angle = 0.;
}
/** Right after the big bang: nothing but hydrogen and helium, as much as is measured in the oldest gas. Every dot weighs the same, most of that is dark matter. spot holds its place on an even grid, then the ripples, see galaxies.ts. dials.ball: how the ball and its ripples are at the beginning, and how long the arms have to wait. */
@compute @workgroup_size(64) fn fog(@builtin(global_invocation_id) id: vec3u) { if (id.x < ${W}) {
  let shake = (chance(id.x, u32(dials.turn.w)) - .5) * ${.8*hs.step(W)}; let q = spot[id.x].xyz + shake.x * vec3f(${hs.x1}) + shake.y * vec3f(${hs.x2}) + shake.z * cross(vec3f(${hs.x1}), vec3f(${hs.x2})); var push = vec3f(0.);
  for (var k = ${W}u; k < ${W+2*hs.waves}u; k += 2u) { let way = spot[k]; let much = spot[k + 1u]; push += way.xyz * (much.x * sin(way.w * dot(q, way.xyz) + much.y)); }
  p[id.x] = P(q * dials.ball.x + push * dials.ball.y, -dials.ball.z, push, -1., vec3f(0.), body[id.x].orbit);   // vel: how far the ripples move it by today, see swell
  newborn(id.x, 0.); body[id.x].light = vec4f(.755, .245, 0., 0.); body[id.x].suns = M / SUN; body[id.x].heavy = vec4f(0.); body[id.x].stage = 9.;
} }
/** gravity and integrate in one go, for a galaxy in which nothing sticks, falls or tears: then only the cells, the halo and the arms pull, and what water does. dials.turn.z: whose turn it is to be pulled, four times as hard, 0 = everybody's. */
@compute @workgroup_size(64) fn drift(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${W}) { return; } let i = id.x; let dt = dials.dt; let x = p[i].pos; var v = p[i].vel; let turn = dials.turn.z;
  if (turn == 0. || i / 64u % ${_u}u == u32(turn) - 1u) {
    let t = dt * select(1., ${_u}., turn > 0.); var g = cells(x) * SUN * dials.gravity + galaxy(i, x, t); if (dials.wet > 0.) { g += flow[i].xyz * dials.wet; }
    v += g * t; v *= min(1., 4.9 / (length(v) + 1e-6)); p[i].vel = v;
  }
  p[i].pos = x + v * dt; p[i].rho += dt; if (eye.slice > 0. && any(p[i].acc != vec3f(0.))) { p[i].acc = glide(p[i].acc, eye.dt); } spinning(i, dt);
}
/** What the camera looks at. */
fn middle() -> vec3f { return mix(p[u32(eye.start)].pos, p[u32(eye.goal)].pos, eye.part) * eye.pull + eye.pan; }
/** Turns a star around itself, if it can be seen that big: more than about 4 pixels across. Reading all of them just for that would take longer than moving them. */
fn spinning(i: u32, dt: f32) {
  if (dials.stick < .001 && eye.dist > ${k(1)*2.6/.0015}) { return; } let far = max(distance(p[i].pos, middle()) - eye.dist, .5 * eye.dist); if (abs(flow[i].w) < .003 * far) { return; }   // far: at least so far from the camera. Closer than half way to the middle nothing is drawn
  let b = body[i]; let wide = size(max(b.mass, 1.)); body[i].angle = (b.angle + length(b.spin) / (.4 * wide * wide) * dt) % 6.2831853;   // the same spin turns a small ball faster than a big one, like a skater pulling in the arms
}
/** gravity and integrate in one go, for the galaxy with the black hole of the button while nothing sticks. The gas near the hole then gets its turn in gas. spot.w: 0 = swallowed, so that nobody has to look it up in the far bigger body. */
@compute @workgroup_size(64) fn whirl(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${W}) { return; } let i = id.x; let dt = dials.dt; var x = p[i].pos; var v = p[i].vel; var there = spot[i].w > 0.; let rs = edge(body[0].suns); let tear = ${dd.tear}. * rs; let fly = flying(i);
  if (!there) { v += galaxy(i, x, dt) * dt; p[i].acc -= v * dt; }   // a swallowed star secretly stays on its own orbit, but is not seen there
  else {
    var law = cells(x) * SUN * dials.gravity; var most = 4.9;
    if (i > 0u) {
      let y = x - p[0].pos; let r = length(y) + 1e-6; let w = v - p[0].vel; var f = fallen(y, w); f = fallen(y, w + f * dt * .5); law += fallen(y, w + f * dt * .5);   // with the speed in the middle of the step, or orbits would slowly gain energy
      most *= sqrt(max(1. - rs / r, .02)); untied = 1. - smoothstep(.8 * tear, 1.2 * tear, r); if (r < 1.06 * rs) { body[i].goal = 1.; there = false; }   // over the edge: fall adds it to the hole within eight steps
      if (i % ${q.one}u == u32(dials.pit.z) + 1u && dials.prey.w > 0.) {
        p[i].heat = max(p[i].heat, 3.2 * exp(-.25 * dials.prey.w));   // the latest cluster glows for a while, or its stream would be lost among the others
        if (dials.pit.w > 0. && there) { let d = dials.prey.xyz - x; law += d * dials.pit.w / pow(dot(d, d) + ${(q.wide*.5)**2}, 1.5); }   // its own cluster holds it
      }
    }
    v += (law + galaxy(i, x, dt)) * dt; v *= min(1., most / (length(v) + 1e-6)); if (dials.wet > 0.) { v += flow[i].xyz * dials.wet * dt; }   // nothing is faster than light
  }
  x += v * dt; p[i].vel = v; p[i].pos = x; p[i].rho += dt; spot[i] = vec4f(x, f32(there)); if (!there || i == 0u) { return; }
  let r = distance(x, p[0].pos);
  if (r < tear + 1.8 * H && !fly) {   // gas: the lot decides who stands for its cell in this step
    let at = gasCell(cellOf(x)); atomicAdd(&head[at], 1); let ticket = i32(((lot(i, u32(dials.chase.w)) >> 21u) << 20u) | i); atomicMax(&head[at + 2u], min(ticket, atomicMax(&head[at + 1u], ticket)));   // the highest ticket, then the second highest: whoever loses the first place tries for the second
    if (r < tear && (i & 1u) == (u32(dials.chase.w) & 1u)) { count[${td}u + u32(atomicAdd(&head[${nu-1}], 1))] = i; }
  }
  if (dials.close > 0.) {   // only what is close to the camera is seen turning, and only worlds there get light: from what is near them
    let look = mix(p[u32(eye.start)].pos, p[u32(eye.goal)].pos, eye.part) * eye.pull + eye.pan; let o = turn(eye.cam, x - look) + vec3f(0., 0., eye.dist); const ROUND = 4. * H + .02;
    if (o.z > -ROUND && o.z < ${1.5*k(1)/.0012} + ROUND && abs(o.x) < 1.6 * o.z + 3. * ROUND && abs(o.y) < .7 * o.z + 2. * ROUND) {
      body[i].angle = (body[i].angle + length(body[i].spin) / (.4 * size(1.) * size(1.)) * dt) % 6.2831853; if (dials.wet == 0.) { next[i] = atomicExchange(&head[bucketOf(cellOf(x))], i32(i)); }
    }
  }
}
fn gasCell(c: vec3i) -> u32 { let u = vec3u(c) & vec3u(${fl-1}u); return ${tu}u + 4u * (u.x + ${fl}u * (u.y + ${fl}u * u.z)); }
/** A random whole number for star i, another one in each step. */
fn lot(i: u32, k: u32) -> u32 { var h = i * 0x9e3779b9u + k * 0x85ebca6bu; h = (h ^ (h >> 15u)) * 0x2c1b3c6du; h = (h ^ (h >> 12u)) * 0x297a2d39u; return h ^ (h >> 15u); }
/** Copies those picked from each cell of gas next to each other, where they are quick to read: place, how many each stands for (0 = nobody), speed, how crowded it is there. Then empties the cell. */
@compute @workgroup_size(64) fn pick(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${fl**3}) { return; } let at = ${tu}u + 4u * id.x; var to = 4u * id.x; near[to] = vec4u(0u); let full = atomicLoad(&head[at]); if (full == 0) { return; } atomicStore(&head[at], 0);
  for (var k = 0u; k < 2u; k++) {
    let ticket = atomicExchange(&head[at + 1u + k], 0); if (ticket == 0) { near[to] = vec4u(0u); return; } let j = u32(ticket) & 0xfffffu; near[to] = vec4u(bitcast<vec3u>(spot[j].xyz), bitcast<u32>(f32(full))); near[to + 1u] = vec4u(bitcast<vec3u>(p[j].vel), bitcast<u32>(max(f32(count[j]) / 256., 1.)));
    to += 2u;
  }
}
/** Gas next to gas, the two forces of Navier and Stokes: it takes over the speed of what is around it (viscosity, which also heats it) and is pushed away from where it is crowded (pressure). A few of every cell around it count for all, so that no side counts for more. Half of the stars in each step, twice as hard. */
@compute @workgroup_size(64) fn gas(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= u32(atomicLoad(&head[${nu-1}]))) { return; } let i = count[${td}u + id.x]; let x = spot[i].xyz; let v = p[i].vel; let home = cellOf(x); let part = x / H - vec3f(home); let packed = max(f32(count[i]) / 256., 1.);
  var sum = 1.; var drag = vec3f(0.); var press = vec3f(0.); var rub = 0.; let far = distance(x, p[0].pos); let dt = dials.dt * 2.;
  for (var k = 0; k < 27; k++) {
    let c = vec3i(k % 3, k / 3 % 3, k / 9) - 1; let off = select(select(vec3f(0.), 1. - part, c > vec3i(0)), part, c < vec3i(0)); if (dot(off, off) >= 1.) { continue; }   // out of reach
    let at = (gasCell(home + c) - ${tu}u) / 4u * 4u;
    let full = bitcast<f32>(near[at].w); if (full == 0.) { continue; } let some = select(1u, 2u, full > 1. && (k % 2 == 1 || full < 8.)); let all = full / f32(some);   // two from its own cell, from those across an edge and where there are few, one from the others
    for (var n = 0u; n < some; n++) {
      let to = at + 2u * n; let d = bitcast<vec3f>(near[to].xyz) - x; let r = length(d) + 1e-9; if (r >= H || r < 2e-9) { continue; }
      // all: how many stars this one stands for. Divided by how crowded it is on both sides, and along the line between them, so that whatever speed or turning one gets the other one loses (Monaghan 1992)
      let o = near[to + 1u]; let dv = bitcast<vec3f>(o.xyz) - v; let s = (1. - r / H) * all; sum += s;
      let fair = 2. / (packed + bitcast<f32>(o.w)); let along = dot(dv, d) / r; drag += d / r * along * s * fair * ${dd.thick}; rub += s * fair * along * along * ${dd.thick}; press -= d / r * all * fair;
    }
  }
  count[i] = u32(sum * 256.);
  let to = v + press * ${dd.warm**2} / H * dials.gravity * SUN * body[0].suns / far * (1. + .5 * min(p[i].heat, 4.)) * dt + drag * (1. - exp(-5. * dt)); p[i].heat += ${dd.glow} * rub * dt;
  p[i].vel = to * min(1., 4.9 * sqrt(max(1. - edge(body[0].suns) / far, .02)) / (length(to) + 1e-6));
}
/** Every star that is heavy enough presses light elements together into heavier ones, and shines from it. The masses it takes, how long it lasts and how hot that makes it are those of real stars. */
@compute @workgroup_size(64) fn burn(@builtin(global_invocation_id) id: vec3u) {
  let i = whose(id.x, ${gu}u, dials.slice); if (i >= ${W}) { return; } var b = body[i]; let still = dials.stick < .001 && dials.pit.x == 0.;
  if (still && (b.mass != 1. || b.host < 0.)) { p[i].du = b.orbit; newborn(i, own(i + 90001u)); return; } if (b.mass == 0. || b.host == -1.) { return; }   // the first: as in fall, which is left out while nothing sticks
  let w = weight(b); let dt = dials.dt * ${gu}. * select(spot[i].w, 1., still) * select(1., sqrt(max(1. - edge(body[0].suns) / max(distance(spot[i].xyz, spot[0].xyz), 1e-6), .01)), dials.pit.x > 0.);   // close to the hole they age more slowly
  let life = max(8 * 182. * pow(max(w, .01), -2.5), 8 * .055); let was = b.stage; var boom = false; let most = select(.08, ${.08*gu}, dials.stick >= .001 || dials.wet > 0. || dials.age > 0.);   // the sun: 10 billion years, the heaviest: 3 million. most: so much of a stage passes in one turn at the most, or the last ones before an explosion would be over at once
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
      let c = vec3u(clamp((p[i].pos / ${ul} * .5 + .5) * ${K}., vec3f(0.), vec3f(31.))); let crowd = spot[${uu}u + c.x + ${K}u * (c.y + ${K}u * c.z)].w; let luck = own(i + 70001u);
      if (kind(i) == 0) { if (dials.age > ${H.stars} + luck * .8 && (crowd > 25. || dials.age > ${H.disc} + 2. * luck)) { b.suns = birth(i); b.stage = 0.; b.done = 0.; } }   // where enough of it has fallen together a star lights up, from hydrogen and helium alone
      else if (dials.age > ${H.disc} + 3. * luck) { let a = recipe(i); b.light = a[0]; b.heavy = a[1]; b.suns = birth(i); b.stage = 0.; b.done = 0.; }                             // worlds need the carbon, oxygen and iron that the first stars made
    }
  }
  if (b.stage != was) { b.done = select(0., b.done, was == 0.); if (b.stage == 7.) { b.suns = min(.1 * w + .45, 1.35) * pow(b.mass, 2. / 3.); } }   // its outer layers drift off, the core is left
  if (boom) {   // supernova: what it made flies out into space, for the next stars and planets
    if (squeeze(b) > ${sd*.4}) { b.host = -1.; } else { b.stage = select(8., 9., was == 7.); b.done = 0.; b.suns = select(1.4, birth(i), was == 7.); p[i].heat = 40.; if (b.mass > 1.) { b.mass = 1.; b.host = -9.; } }
  } else if (b.stage >= 7. && (dials.age == 0. || b.stage < 9.) && b.mass == 1. && b.done >= 1. && p[i].heat > .6 && p[i].heat < 1.1) {   // an arm of the galaxy presses fresh gas together with what was left of old stars: a new one is born
    let a = recipe(i); let old = .02; b.light = mix(a[0], b.light, old); b.heavy = mix(a[1], b.heavy, old); b.suns = birth(i); b.stage = 0.; b.done = 0.;
  }
  let stage = i32(b.stage); b.temp = 0.; if (stage == 1) { b.temp = clamp(5772. * pow(w, .505), 2600., 45000.); } else if (stage >= 2 && stage <= 6) { b.temp = 3600.; } else if (stage == 7) { b.temp = mix(30000., 4500., min(b.done, 1.)); } else if (stage == 8) { b.temp = 60000.; }
  body[i].host = b.host; body[i].mass = b.mass; body[i].light = b.light; body[i].heavy = b.heavy; body[i].suns = b.suns; body[i].stage = b.stage; body[i].done = b.done; body[i].temp = b.temp;
  if (eye.slice > 0.) { flow[i].w += (radius(i, b) - flow[i].w) * (1. - exp(-56. * eye.dt)); }   // does what ease does, which is left out in a calm galaxy
}
/** Three random numbers for star i, others for every k (pcg3d, Jarzynski and Olano 2020). In whole numbers, so that they stay random however long it runs. */
fn chance(i: u32, k: u32) -> vec3f { var v = vec3u(i, k, 77003u) * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> vec3u(16u); v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return vec3f(v >> vec3u(8u)) / 16777216.; }
fn bell(u: vec3f) -> vec3f { let a = sqrt(-2. * log(max(u.x, 1e-6))); return vec3f(a * cos(6.2832 * u.y), a * sin(6.2832 * u.y), sqrt(3.) * (2. * u.z - 1.)); }
/** The black hole button: star 0 in the middle becomes the hole. All the others stay where they are and go on as they were, as much faster as it takes to go round it. */
@compute @workgroup_size(64) fn dig(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${W}) { return; } let i = id.x; const HOLE = ${dd.pull/.05*D}; let gm = dials.gravity * SUN * HOLE; let rs = edge(HOLE); spot[i].w = 1.;
  if (i == 0u) { newborn(0u, 0.); p[0].pos = vec3f(0.); p[0].vel = vec3f(0.); p[0].acc = vec3f(0.); p[0].du = 0.; p[0].heat = 0.; body[0].host = -1.; body[0].suns = HOLE; body[0].stage = 0.; body[0].temp = 0.; body[0].spin = vec3f(${V.axis}) * ${dd.spin} * gm / 5.; return; }
  if (body[i].mass == 0. && body[i].host == 0.) { newborn(i, own(i + 90001u)); }
  let x = p[i].pos; let r = max(length(x), 1.6 * rs); let halo = ${B} * r / (r * r + ${us**2}); let left = 1. - rs / r; let was = sqrt(halo * r); let now = r * sqrt((gm / (r * r) * left * left + halo) / (r - 1.5 * rs));
  let n = vec3f(${V.axis}); var way = p[i].vel - x * dot(x, p[i].vel) / max(dot(x, x), 1e-9); if (p[i].du != 0.) { way = cross(n, x); } let round = way / (length(way) + 1e-9) * now;
  p[i].vel = round + (p[i].vel * now / was - round) * ${dd.odd}; p[i].vel *= min(1., .9 * 5. * sqrt(left) / (length(p[i].vel) + 1e-9)); if (p[i].du != 0.) { p[i].du = dot(cross(x, p[i].vel), vec3f(${V.axis})); }
}
/** A star cluster sets out towards the hole, out of stars from all over the galaxy and some that were swallowed before. */
@compute @workgroup_size(64) fn lure(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${W}) { return; } let i = id.x; if (i == 0u || i % ${q.one}u != u32(dials.pit.z) + 1u || body[i].mass > 1.) { return; }
  let shot = 100u + u32(dials.pit.x * 4096.); let out = normalize(bell(chance(i, shot)) + 1e-5) * ${q.wide} * pow(chance(i, shot + 1u).x, .45);
  newborn(i, own(i + 90001u)); p[i].pos = dials.prey.xyz + out; p[i].vel = dials.chase.xyz + bell(chance(i, shot + 2u)) * ${Math.sqrt(q.pull/q.wide)*.45}; p[i].acc = vec3f(1e-5); p[i].du = 0.; p[i].heat = 0.; spot[i].w = 1.;
}
@compute @workgroup_size(64) fn home(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${W}) { return; } let i = id.x; let orbit = body[i].orbit; let l2 = orbit * orbit; let r = select(sqrt((l2 + sqrt(l2 * l2 + ${4*B*us**2} * l2)) / ${2*B}), .1 + .3 * own(i), orbit == 0.);
  let x = p[i].pos; if (abs(length(x) - r) < .25 && length(p[i].vel) < 1.) { return; }
  let a = own(i + 17u) * 6.2832; let n = select(vec3f(${V.axis}), normalize(vec3f(own(i + 31u), own(i + 977u), own(i + 5003u)) - .5), orbit == 0.); let e = normalize(cross(n, vec3f(.31, .2, .93))); let out = e * cos(a) + cross(n, e) * sin(a);
  let place = out * r + n * (own(i + 401u) - .5) * .03; p[i].acc += x - place; p[i].pos = place; p[i].vel = cross(n, out) * r * sqrt(${B} / (r * r + ${us**2}));   // acc: it is seen to glide there
}
/** Stars that touch become one. A star falls in only if the other one is not about to fall somewhere itself: it leaves its mass, speed, place, orbit and spin, seen from the other one, for grow. Hitting off-centre makes the other one turn, so no turning is ever lost. With no stickiness everything comes apart again. */
@compute @workgroup_size(64) fn fall(@builtin(global_invocation_id) id: vec3u) {
  let eighth = dials.stick < .001 && dials.pit.x > 0.; let i = select(id.x, whose(id.x, ${gu}u, dials.slice), eighth); if (i >= ${W}) { return; } let b = body[i];   // with the button's hole it can wait: see whirl
  if (dials.stick < .001 && dials.pit.x > 0. && (i == 0u || (b.mass == 0. && b.host == 0.))) { return; }   // the hole stays, and nothing comes out of it
  if (dials.stick < .001 && (dials.pit.x == 0. || b.goal != 1.)) { if (b.mass != 1. || b.host < 0.) { p[i].du = b.orbit; newborn(i, own(i + 90001u)); } return; }
  if (b.mass == 0.) {
    let host = u32(b.host); let h = body[host]; if (h.mass == 0.) { body[i].host = h.host; return; } if (h.mass > 1. || pitted(host)) { return; }   // still in there
    let side = vec3f(own(i), own(i + 7919u), own(i + 104729u)) - .5; p[i].pos = p[host].pos + side * .03; p[i].vel = p[host].vel + side * .1; p[i].acc = vec3f(1e-5); p[i].du = 0.;
    if (p[host].heat > 8.) { let out = normalize(side + 1e-5); p[i].pos = p[host].pos + out * .03; p[i].vel = p[host].vel + out * (.3 + .5 * own(i + 401u)); p[i].heat = 12.; }   // it exploded
    body[i].spin = start(i); body[i].light = h.light; body[i].heavy = h.heavy; body[i].suns = birth(i); body[i].stage = 0.; body[i].done = 0.; body[i].goal = -1.; body[i].mass = 1.; return;   // its ball was torn apart: it is a star of its own again
  }
  if (b.goal < 0.) { if (b.mass > 1.) { body[i].mass = 1.; body[i].host = -9.; body[i].spin = start(i); body[i].suns = birth(i); p[i].du = 0.; } else if (b.host < -1.) { body[i].host = select(b.host + 1., 0., b.host == -2.); } return; }
  if (b.goal == 0.) { if (b.host >= 0. && squeeze(b) > ${sd}) { body[i].host = -1.; p[i].acc += 1e-5; } return; }   // too heavy for its own pressure: it collapses
  let host = u32(b.goal) - 1u; if (body[host].goal != 0.) { return; } let at = ${_l}u + 20u * host; let part = b.suns / body[host].suns; let k = part * 65536. * grain(host);   // weighed against the other one, so that both rocks and giants add up exactly
  let v = vec3i(round((p[i].vel - p[host].vel) * k)); let x = vec3i(round((p[i].pos - p[host].pos) * k)); atomicAdd(&head[at], i32(b.mass)); atomicAdd(&head[at + 7u], i32(round((p[i].du - p[host].du) * k)));
  atomicAdd(&head[at + 1u], v.x); atomicAdd(&head[at + 2u], v.y); atomicAdd(&head[at + 3u], v.z); atomicAdd(&head[at + 4u], x.x); atomicAdd(&head[at + 5u], x.y); atomicAdd(&head[at + 6u], x.z);
  let s = vec3i(round((b.spin - body[host].spin + cross(p[i].pos - p[host].pos, p[i].vel - p[host].vel)) * k * 16.)); atomicAdd(&head[at + 8u], s.x); atomicAdd(&head[at + 9u], s.y); atomicAdd(&head[at + 10u], s.z);
  let fine = part * 1048576. * grain(host); let a = vec4i(round(b.light * fine)); let c = vec4i(round(b.heavy * fine)); atomicAdd(&head[at + 11u], i32(round(fine))); for (var e = 0u; e < 4u; e++) { atomicAdd(&head[at + 12u + e], a[e]); atomicAdd(&head[at + 16u + e], c[e]); }
  body[i].mass = 0.; body[i].host = f32(host); p[i].acc += 1e-5; if (eighth) { spot[i].w = 0.; p[i].du = b.orbit; }   // acc: not 0, so that ease looks after it in every step
}
/** The hole of the button is so heavy that a single star would be rounded away: there it is counted in finer steps. */
fn grain(host: u32) -> f32 { return select(1., 512., body[host].suns > ${2*D}); }
fn take(at: u32) -> f32 { return f32(atomicExchange(&head[at], 0)); }
@compute @workgroup_size(64) fn grow(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${W}) { return; } let at = ${_l}u + 20u * id.x; if (atomicLoad(&head[at]) == 0) { return; } body[id.x].mass += take(at); let steps = grain(id.x); let more = 1. + take(at + 11u) / (1048576. * steps); let k = 1. / (65536. * more * steps);
  let v = vec3f(take(at + 1u), take(at + 2u), take(at + 3u)) * k; p[id.x].vel += v; let x = vec3f(take(at + 4u), take(at + 5u), take(at + 6u)) * k; p[id.x].pos += x; p[id.x].acc -= x; p[id.x].du += take(at + 7u) * k;   // acc: it glides to its new middle
  body[id.x].spin += vec3f(take(at + 8u), take(at + 9u), take(at + 10u)) * k / 16. - cross(x, v);
  let a = vec4f(take(at + 12u), take(at + 13u), take(at + 14u), take(at + 15u)) / (1048576. * steps); let c = vec4f(take(at + 16u), take(at + 17u), take(at + 18u), take(at + 19u)) / (1048576. * steps);
  body[id.x].light = (body[id.x].light + a) / more; body[id.x].heavy = (body[id.x].heavy + c) / more; body[id.x].suns *= more; body[id.x].done /= more;   // fresh fuel makes it young again
  p[id.x].heat += min(dot(v, v) * 900., 3.);   // the crash turns motion into heat
}`:`@compute @workgroup_size(64) fn gravity(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${W}) { return; } let x = spot[id.x].xyz; var g = vec3f(0);
  for (var j = 0u; j < ${W}; j++) { let d = spot[j].xyz - x; let k = inverseSqrt(dot(d, d) + SOFT); g += d * (k * k * k); } // every particle pulls, however far
  p[id.x].vel += g * M * dials.gravity * dials.dt * ${al};
}`}
@compute @workgroup_size(64) fn integrate(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= ${W}) { return; }
  let dt = dials.dt${U?` * spot[id.x].w`:``}; ${U?`if (dials.wet > 0.) { p[id.x].vel += flow[id.x].xyz * dials.wet * dt; }`:`p[id.x].vel += p[id.x].acc * dt;`} p[id.x].pos += p[id.x].vel * dt;   // stars: each has a clock of its own
${U?`  p[id.x].rho += dt; spinning(id.x, dt); // loose dots have no density, the place holds the time`:`  p[id.x].heat = (p[id.x].heat + GLOW * p[id.x].du * dials.dt) * exp(-COOL * dials.dt);`}
}`,pd=await navigator.gpu?.requestAdapter({powerPreference:`high-performance`}).catch(()=>null);if(!pd)throw t(`No WebGPU`);var md=!1,hd=0;function gd(e=0){let t=ie.filter(e=>e<W),n=t.find(t=>t*e<=W*40)??t.at(-1);if(md||!U||C||!n)return md;try{sessionStorage.setItem(`stars`,String(n))}catch{return!1}return md=!0,location.reload(),!0}var J=await pd.requestDevice({requiredFeatures:[]}).catch(e=>{throw t(String(e))});J.lost.then(e=>{(hd>300||!gd())&&t(e.message,`The graphics card stopped drawing. Reload the page to start again.`)}),J.onuncapturederror=e=>{md||(console.error(e.error.message),e.error instanceof GPUOutOfMemoryError&&gd())||hd<100&&t(`Does not run here`)};var _d=n(J,`sim`,fd),ef=J.createBindGroupLayout({entries:Array.from({length:10},(e,t)=>({binding:t,visibility:GPUShaderStage.COMPUTE,buffer:{type:t===6||t===7?`uniform`:`storage`}}))}),tf=Promise.all(Array.from(fd.matchAll(/@compute @workgroup_size\([^)]*\) fn (\w+)/g),async([,e])=>[e,await J.createComputePipelineAsync({layout:J.createPipelineLayout({bindGroupLayouts:[ef]}),compute:{module:_d,entryPoint:e}})])).then(e=>new Map(e)),nf=J.createBuffer({size:W*48,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC}),rf=U?function(e){let t=new Float32Array(e),n=new Uint32Array(t.buffer),r=.12*ls,i=.6*ls,a=.98,o=8192,s=e=>1-(1+e/.26)*Math.exp(-e/.26),c=e=>e**3/(e*e+r*r)**1.5,l=cs/s(a),u=.030000000000000027/c(i),d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=.5;for(let r=0;r<e;r++){let ee=(r+Math.random())/e;for(;h<=ee&&d<o;)f=p,m=h,g=_,p=a*++d/o,_=u*c(Math.min(p,i)),h=l*s(p)+_,v=(_-g)/(h-m);t[r]=f+(p-f)*Math.min(1,(ee-m)/(h-m)),(y+=v)>=1?(y--,n[r]|=1):n[r]&=-2}return n}(W):new Uint32Array;U||J.queue.writeBuffer(nf,0,function(){let e=.4*Math.cbrt(4.18879/rl),t=Math.ceil(.45/e),n=Array.from({length:t*2+1},(n,r)=>(r-t)*e),r=()=>(Math.random()-.5)*e*.1,i=new Float32Array(W*12),a=n.flatMap(e=>n.flatMap(t=>n.map(n=>[e,t,n]))).sort((e,t)=>Math.hypot(...e)-Math.hypot(...t)).slice(0,rl),o=e=>{let t=0;for(let n=0;n<8;n++)t|=(e>>n&1)<<3*n;return t},s=e=>e.reduce((e,t,n)=>e|o(Math.floor((t+1)*20))<<n,0);a.sort((e,t)=>s(e)-s(t));for(let e=0;e<W;e++){let t=e<rl?-1:1,[n,o,s]=a[e%rl];i.set([t*.8+n+r(),o+r(),s+r(),0,0,t*.25,0,0],e*12)}return i}());var af=e=>J.createBuffer({size:e,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST}),of=[nf,af((U?ou+su:G)*4),af((U?W+G:W)*4),af((U?hu+dl*2:W)*16),af(U?Math.max(W,fl**3*2*2)*16:W*ol*4),af((U?ad+id:W)*4)],sf=J.createBuffer({size:144,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),cf=J.createBuffer({size:64,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),lf=af(W*(U?80:16)),uf=20,df=af(W*uf*4),ff=[...of,sf,cf,lf,df],pf=J.createBindGroup({layout:ef,entries:ff.map((e,t)=>({binding:t,resource:{buffer:e}}))}),mf=new r(J),hf=document.querySelector(`canvas`),gf=async function(e,t,r,i,a,o,s,c){let l=t.getContext(`webgpu`),u=navigator.gpu.getPreferredCanvasFormat();l.configure({device:e,format:u});let f=e.createBuffer({size:144,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.STORAGE}),p=e.createBuffer({size:80,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),m=e.createSampler({magFilter:`linear`,minFilter:`linear`}),h={sort:n(e,`sort`,ue(i)),put:n(e,`put`,I(i)),added:n(e,`added`,de(i)),dots:n(e,`dots`,fe(i)),...o?{}:{balls:n(e,`balls`,se(i)),smooth:n(e,`smooth`,pe(i)),shade:n(e,`shade`,me(i))},bloom:n(e,`bloom`,he),print:n(e,`print`,ge(i))},g=d(),_=e.createBuffer({size:g.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});e.queue.writeBuffer(_,0,g);let v={color:{srcFactor:`one`,dstFactor:`one`},alpha:{srcFactor:`one`,dstFactor:`one`}},y=Promise.resolve(void 0),ee=(t,n)=>e.createRenderPipelineAsync({layout:`auto`,vertex:{module:t,entryPoint:`full`},fragment:{module:t,targets:[{format:n}]}}),b=(t,n,r)=>e.createComputePipelineAsync({layout:`auto`,compute:{module:t,entryPoint:n,constants:r}}),te=o?y:e.createRenderPipelineAsync({layout:`auto`,vertex:{module:h.balls,entryPoint:`ball`},fragment:{module:h.balls,entryPoint:`nearest`,targets:[{format:`r32float`}]},primitive:{topology:`triangle-strip`},depthStencil:{format:`depth32float`,depthCompare:`less`,depthWriteEnabled:!0}}),ie=o?y:e.createRenderPipelineAsync({layout:`auto`,vertex:{module:h.balls,entryPoint:`ball`},fragment:{module:h.balls,entryPoint:`splat`,targets:[{format:S,blend:v},{format:S,blend:v}]},primitive:{topology:`triangle-strip`}}),C=(e,t=!1)=>({format:`depth32float`,depthCompare:e,depthWriteEnabled:t}),w=(t,n,r)=>e.createRenderPipelineAsync({layout:ae,vertex:{module:h.dots,entryPoint:`corner`},fragment:{module:h.dots,entryPoint:t,targets:[{format:S,blend:n,writeMask:t===`shape`?0:GPUColorWrite.ALL}]},primitive:{topology:`triangle-strip`},depthStencil:r}),T=GPUShaderStage.VERTEX,E=GPUShaderStage.FRAGMENT,D=e.createBindGroupLayout({entries:[{binding:0,visibility:T|E,buffer:{type:`uniform`}},{binding:1,visibility:T,buffer:{type:`read-only-storage`}},{binding:2,visibility:E,buffer:{type:`read-only-storage`}},{binding:3,visibility:E,buffer:{type:`read-only-storage`}}]}),ae=e.createPipelineLayout({bindGroupLayouts:[D]}),O={srcFactor:`one`,dstFactor:`one-minus-src-alpha`},oe=Promise.all([w(`shape`,void 0,C(`greater`,!0)),w(`body`,{color:O,alpha:O},C(`equal`))]),k=w(`light`,v,C(`greater-equal`)),A=b(h.dots,`nearest_of`),j=b(h.dots,`painted`),M=b(h.put,`halo`),N=b(h.put,`glance`),ce=e.createRenderPipelineAsync({layout:`auto`,vertex:{module:h.dots,entryPoint:`full`},fragment:{module:h.dots,entryPoint:`shown`,targets:[{format:S}]},depthStencil:C(`greater`,!0)}),le=b(h.sort,`sort`),P=b(h.sort,`aimed`),F=b(h.sort,`looks`),_e=b(h.put,`put`),et=e.createRenderPipelineAsync({layout:`auto`,vertex:{module:h.added,entryPoint:`full`},fragment:{module:h.added,entryPoint:`added`,targets:[{format:S,blend:v}]},depthStencil:C(`always`)}),L=t=>e.createBuffer({size:o?t:64,usage:GPUBufferUsage.STORAGE}),tt=L(i*48),nt=L(i*48),rt=L(i*36+16),R=e.createBuffer({size:96,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.INDIRECT|GPUBufferUsage.COPY_DST}),it=Promise.all(o?[]:[[1,0,.045],[0,1,.045],[1,0,.02],[0,1,.02]].map(([e,t,n])=>b(h.smooth,`melt`,{DX:e,DY:t,WIDTH:n}))),at=o?y:ee(h.shade,S),ot=b(h.bloom,`down`),st=b(h.bloom,`up`),ct=ee(h.print,u);return Promise.all([te,ie,oe,k,le,P,F,A,j,ce,_e,M,N,et,it,at,ot,st,ct]).then(([n,u,d,h,g,v,y,ee,b,te,ie,C,w,T,E,ae,O,oe,k])=>{let A=(t,n)=>t?e.createBindGroup({layout:t.getBindGroupLayout(0),entries:Object.entries(n).map(([e,t])=>({binding:+e,resource:t instanceof GPUBuffer?{buffer:t}:t}))}):void 0;function j(t,i){let a=[],l=GPUTextureUsage.RENDER_ATTACHMENT,d=GPUTextureUsage.TEXTURE_BINDING,h=GPUTextureUsage.STORAGE_BINDING,ne=o?31:0,x=(n,r,o=0)=>{let s=e.createTexture({size:[Math.max(1,t>>o),Math.max(1,i>>o)],format:n,usage:r});return a.push(s),s.createView()},j=x(`depth32float`,l|d),M=x(`r32float`,l|d|h,ne),N=x(`r32float`,d|h,ne),se=x(S,l|d,ne),ce=x(S,l|d,ne),le=x(S,l|d),P=Array.from({length:re},(e,t)=>x(S,d|h,t+1)),F=P.slice(1).map((e,t)=>x(S,d|h,t+1)),[ue,I,de]=[12,4,4].map(n=>{let r=e.createBuffer({size:o?t*i*n:64,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});return a.push(r),r}),fe=t=>e.createBindGroup({layout:D,entries:[p,t,s,c].map((e,t)=>({binding:t,resource:{buffer:e}}))}),pe=e=>[Math.ceil(Math.max(1,t>>e)/8),Math.ceil(Math.max(1,i>>e)/8)];return{w:t,h:i,depth:j,near:M,colors:se,body:ce,scene:le,free:()=>a.forEach(e=>e.destroy()),round:fe(tt),lights:fe(nt),sum:ue,sort:A(g,{0:p,1:r,2:s,3:c,4:_,5:tt,6:nt,7:rt,8:R,9:f}),aim:A(v,{0:p,1:r,2:s,3:c,10:f}),looks:A(y,{0:p,3:c,7:rt}),put:A(ie,{0:p,1:rt,2:R,3:ue,4:j,6:f}),peaks:A(w,{0:p,3:ue,7:f}),halo:A(C,{0:p,2:R,3:ue,4:j,5:nt,6:f}),nearest:A(ee,{0:p,1:tt,2:s,3:c,4:I,5:de,6:R}),painted:A(b,{0:p,1:tt,2:s,3:c,4:I,5:de,6:R}),shown:A(te,{0:p,4:I,5:de}),added:A(T,{0:p,1:ue,2:f}),surface:A(n,{0:p,1:r}),splat:A(u,{0:p,1:r,2:M}),smooth:E.map((e,t)=>({pipe:e,group:A(e,{0:p,1:t%2?N:M,2:t%2?M:N}),size:pe(0)})),shade:A(ae,{0:p,1:M,2:se,3:ce}),bloom:[...P.map((e,t)=>({pipe:O,group:A(O,{0:t?P[t-1]:le,2:m,3:e}),size:pe(t+1)})),...F.map((e,t)=>({pipe:oe,group:A(oe,{0:P[t],1:F[t+1]??P[t+1],2:m,3:e}),size:pe(t+1)})).reverse()],print:A(k,{0:le,1:F[0],2:m})}}let M,N=-1,se=o?ne(e,r,c,p):void 0;return function(r,{yaw:s,pitch:c,dist:f,from:m,to:_,move:ne,pull:re,pan:S,hole:E,exact:D,sky:O},oe,A=1,ce=0){let le=Math.ceil(i/2048),P=A*Math.min(devicePixelRatio,2,Math.sqrt(x/(innerWidth*innerHeight))),F=Math.max(1,Math.round(innerWidth*P)),ue=Math.max(1,Math.round(innerHeight*P));M&&M.w===F&&M.h===ue||(M?.free(),t.width=F,t.height=ue,M=j(F,ue)),e.queue.writeBuffer(p,0,new Float32Array([s,c,F,ue,f,performance.now()/1e3,m,_,ne,re,E+1,+D,...S,N<0?0:N%8*le*64,...O,0]));let I=M,de=(e,t,n,i,o=0,s)=>{let c=r.beginRenderPass({timestampWrites:a.pass(e),colorAttachments:t.map(e=>({view:e,loadOp:`clear`,storeOp:`store`})),depthStencilAttachment:s&&{view:s,depthClearValue:1,depthLoadOp:`clear`,depthStoreOp:`discard`}});c.setPipeline(n),c.setBindGroup(0,i),o?c.draw(4,o):c.draw(3),c.end()},fe=(e,t)=>{let n=r.beginComputePass({timestampWrites:a.pass(e)});for(let e of t)n.setPipeline(e.pipe),n.setBindGroup(0,e.group),n.dispatchWorkgroups(...e.size);n.end()};if(o){let t=oe.cover<1,n=Math.ceil(i/64),o=(e,t)=>{let n=r.beginComputePass({timestampWrites:a.pass(e)});t(n),n.end()};e.queue.writeBuffer(R,0,new Uint32Array([3,0,0,0,4,0,0,0,0,1,1,0,4,0,0,0,0,1,1,0,0,1,1,0])),t&&(r.clearBuffer(I.sum),o(`remnants`,e=>se.watch(e,ce)),o(`sort`,e=>{e.setPipeline(v),e.setBindGroup(0,I.aim),e.dispatchWorkgroups(1),e.setPipeline(y),e.setBindGroup(0,I.looks),e.dispatchWorkgroups(N++<0?le*8:le),e.setPipeline(g),e.setBindGroup(0,I.sort),e.dispatchWorkgroups(n)})),t&&o(`tiny`,e=>{e.setPipeline(ee),e.setBindGroup(0,I.nearest),e.dispatchWorkgroupsIndirect(R,64),e.setPipeline(b),e.setBindGroup(0,I.painted),e.dispatchWorkgroupsIndirect(R,64)});let s=r.beginRenderPass({timestampWrites:a.pass(`balls`),colorAttachments:[{view:I.scene,loadOp:`clear`,storeOp:`store`,clearValue:[...O,1]}],depthStencilAttachment:{view:I.depth,depthClearValue:0,depthLoadOp:`clear`,depthStoreOp:`store`}});if(t){s.setBindGroup(0,I.round);for(let e of d)s.setPipeline(e),s.drawIndirect(R,48);s.setPipeline(te),s.setBindGroup(0,I.shown),s.drawIndirect(R,0)}s.end(),t&&o(`points`,e=>{e.setPipeline(ie),e.setBindGroup(0,I.put),e.dispatchWorkgroupsIndirect(R,32),e.setPipeline(C),e.setBindGroup(0,I.halo),e.dispatchWorkgroupsIndirect(R,80),e.setPipeline(w),e.setBindGroup(0,I.peaks),e.dispatchWorkgroups(Math.ceil(F/32),Math.ceil(ue/32))});let c=r.beginRenderPass({timestampWrites:a.pass(`lights`),colorAttachments:[{view:I.scene,loadOp:`load`,storeOp:`store`}],depthStencilAttachment:{view:I.depth,depthLoadOp:`load`,depthStoreOp:`discard`}});t&&(c.setPipeline(T),c.setBindGroup(0,I.added),c.draw(3),c.setPipeline(h),c.setBindGroup(0,I.lights),c.drawIndirect(R,16)),t&&se.draw(c),oe.draw(c,F,ue),c.end()}else de(`surface`,[I.near],n,I.surface,i,I.depth),de(`splat`,[I.colors,I.body],u,I.splat,i),fe(`smooth`,I.smooth),de(`shade`,[I.scene],ae,I.shade);fe(`bloom`,I.bloom),de(`print`,[l.getCurrentTexture().createView()],k,I.print)}})}(J,hf,nf,W,mf,U,lf,df),_f=document.querySelector(`pre`),[ep,tp]=await Promise.all([tf,gf]).catch(e=>{throw t(`Does not run here: `+e)}),Y=(e,t=W)=>({groups:Math.ceil(t/64),pipe:ep.get(e)}),np=Y(`gravity`),rp=U?Y(`ease`):void 0,ip=Y(`insert`),ap=Y(`integrate`),op=Y(`clear`,G),sp=U?[Y(`tally`,id*64),Y(`stack`,1),Y(`begin`,id*64),Y(`pack`),Y(`water`,W/od)]:[Y(`density`),Y(`force`)],cp=U?Y(`home`):void 0,lp=!1,up=U?[Y(`wipe`,K**3*4+2),Y(`gather`),Y(`list`,K**3),Y(`join1`,4096),Y(`join2`,512),Y(`join3`,64),Y(`field`,33**3)]:[],dp=U?[Y(`burn`,W/gu)]:[],fp=U?[Y(`fall`),Y(`grow`)]:[],pp=U?[Y(`swell`)]:[],mp=U?Y(`shine`):void 0,hp=U?[Y(`spread`,dl),Y(`rank`,G),Y(`shelve`),Y(`stick`,Math.ceil(W/ed/4))]:[],gp=U?Y(`drift`):void 0,_p={...up[1],groups:Math.ceil(W/64/_u)},em={...fp[1],groups:1},tm={...fp[0],groups:Math.ceil(W/64/gu)},nm=U?[Y(`whirl`),Y(`pick`,fl**3),Y(`gas`)]:[],rm=-99,im=0,am=0,om=()=>im>2,sm=()=>Q.cover<1&&(Z.pull>.05||Z.dist<1.8+k(1)*2.6/.0012),cm=()=>sm()&&!(ag&&ag<H.disc),lm=e=>{let t=(am-1)%_u,n=am?[...t?[]:up.slice(0,1),_p,...t<3?[]:up.slice(2)]:up;return eh[3]?[...n,...dp,...pp]:om()?[..._m()?[op,ip,...sp]:cm()&&e%4==0?[op,ip]:[],...n,gp,...dp]:$.on&&X[4]<.001?[..._m()?[op,ip,...sp]:e-rm<10?[ip,op]:[op],...e%4?[]:up,...nm,tm,em,...dp]:[op,ip,..._m()?sp:[],...e%al?[]:[...up,np,...U&&X[4]>=.001?hp:[],...fp,...dp],ap]},um={getItem(e){try{return localStorage.getItem(e)}catch{return null}},setItem(e,t){try{localStorage.setItem(e,t)}catch{}}};function dm(e,t){let n=document.querySelector(`input[name=${e}]`),r=e===`pace`,i=r?parseFloat(um.getItem(e)??``):NaN,a=()=>n.style.setProperty(`--at`,n.value);return n.value=String(i>=0&&i<=1?i:t),a(),n.oninput=()=>{r&&um.setItem(e,n.value),a()},n.ondblclick=()=>{n.value=String(t),n.dispatchEvent(new Event(`input`))},n}var fm=dm(`pace`,Math.sqrt(nl/tl)),pm=Object.entries(ll).map(([e,[t,n,r,i]])=>({to:n,input:dm(e,r),get value(){return t+(n-t)*this.input.valueAsNumber**i},reset(){this.input.value=String(r),this.input.style.setProperty(`--at`,this.input.value)}})),mm=!1;for(let{input:e}of pm)e.addEventListener(`input`,()=>{mm=!0});var hm=()=>{for(let e of pm)e.reset();X=gm()},gm=()=>[.004*(U?tl*fm.valueAsNumber**2:1),...pm.map(e=>e.value)],_m=()=>!U||X[2]<pm[1].to*.99||X[3]>.01,X=gm(),eh=lc,th=document.querySelector(`#speed`),nh=document.querySelector(`#dials`),rh=document.querySelector(`#fold`),ih=e=>{nh.hidden=!e,rh.ariaExpanded=String(e)},ah=()=>ih(!U||(um.getItem(`panel`)??(innerWidth<600||innerHeight<800?`closed`:`open`))!==`closed`);th.hidden=!U,ah(),U&&(!um.getItem(`tips`)||new URLSearchParams(location.search).has(`tips`))&&function(e,t){let n=e=>document.querySelector(e),r=n(`#tip`),[a,o,s]=[`b`,`p`,`span`].map(e=>n(`#tip `+e)),[c,l]=r.querySelectorAll(`button`),u=0,d=null,f=()=>{let e=r.parentElement.getBoundingClientRect(),t=(d??r.parentElement).getBoundingClientRect(),n=t.left+t.width/2-e.left,i=Math.max(0,Math.min(e.width-r.offsetWidth,n-r.offsetWidth/2));r.style.marginLeft=i+`px`,r.style.setProperty(`--arrow`,n-i+`px`)},p=new ResizeObserver(f),m=()=>{let[t,p,m]=i[u],h=innerHeight<420,g=t===`#dials`&&h?`#fold`:t,_=u===i.length-1;d?.classList.remove(`lit`),d=g?n(g):null,d?.classList.add(`lit`),e(g===`#dials`),a.textContent=p,o.innerHTML=m,s.textContent=`${u+1} of ${i.length}`,l.textContent=_?`Done`:`Next`,c.style.visibility=_?`hidden`:``,r.classList.toggle(`plain`,!g),f()},h=()=>{p.disconnect(),removeEventListener(`keydown`,g),d?.classList.remove(`lit`),r.hidden=!0,t()},g=e=>{e.key===`Escape`&&h()};c.onclick=h,l.onclick=()=>{++u<i.length?m():h()},e(!1),setTimeout(()=>{r.hidden=!1,m(),p.observe(r.parentElement),addEventListener(`keydown`,g)},1200)}(ih,()=>{um.setItem(`tips`,`seen`),ah()}),rh.onclick=()=>{ih(!!nh.hidden),um.setItem(`panel`,nh.hidden?`closed`:`open`)};var oh=U?k(1)*4.3:.012,sh=ae*10,Z={yaw:0,pitch:U?.75:.3,dist:ae,from:0,to:0,move:1,pull:0,pan:[0,0,0],hole:-1,exact:!1,sky:[0,0,0]},ch=ae,lh=!1,uh={x:0,y:0};async function dh(e,t,n){let r=J.createBuffer({size:n,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),i=J.createCommandEncoder();i.copyBufferToBuffer(e,t,r,0,n),J.queue.submit([i.finish()]),await r.mapAsync(GPUMapMode.READ).catch(()=>new Promise(()=>{}));let a=new Float32Array(r.getMappedRange()).slice();return r.destroy(),a}var Q=function(e,t,n,r){let i,a,o,s=!1,c=0,l=0,u=[],d=0,f=new Set,p=new Float32Array(28),m={dive:0,goal:0,cover:0,text:``,scroll(e,t){return!m.goal&&!(e<0&&t)?!1:(m.goal=Math.min(1,Math.max(0,m.goal-e/ua)),!0)},glide(e){m.dive+=(m.goal-m.dive)*(1-Math.exp(-e*5)),!m.goal&&m.dive<.002&&(m.dive=0),m.dive&&!o&&(m.dive=Math.min(m.dive,.04))},step(r,g,_,v){let{dive:y}=m;if(m.text=``,m.cover=0,r.pull>.5&&(i??=pa(e,t)),m.goal&&l!==r.to&&(o=void 0),!y)return o=void 0,r;if(c=r.to,!o&&!s&&(s=!0,h(r.to).finally(()=>{s=!1})),o&&a){let t=o,{atoms:i}=a,s=_i(t,y),c=u.shift(),l=t.law!==9,h=t.law===1,ee=t.sites[(t.middle+60)*8+3],b=t.sites.length/8-60,te=r.yaw+g*.04;c!==void 0&&(e.queue.writeBuffer(a.clouds,c*256*32,mi(c)),f.add(c));let ne=l?Math.min(t.fastest,s/(2.5*Math.sqrt(mt*t.heat*pt/ca(t,ee)))):0;if(l){let r=e.createCommandEncoder(),a=ne*Math.min(_,.034)*Math.min(v[0]/n,2);d++<40?i.run(r,20*t.tick,d<=22&&t.wild?t.wild:t.heat,60*t.tick,1):i.run(r,a,t.heat,t.tick*(t.packed?1500:1e5),s<2.5?1:1-Math.exp(-_/(.001+.2*fa(2.5,12,s)))),e.queue.submit([r.finish()])}m.cover=fa(.05,.15,y),y>.02&&(m.text=ta(t,y,2*s/A*1e-10,ne)),p.set([te,r.pitch,0,0,s,g%3600,m.cover,t.wide,t.reach,t.shake,y*26,1-fa(.27,hi+.04,y),...t.tint,fa(hi,hi+.04,y),t.haze,t.focus,1-fa(.02,.7,s),85e-7,+t.packed,1-fa(5,13,18-s),+(t.wide>0&&t.law!==4),+l,b,t.middle,+h])}return{...r,dist:r.dist*Math.max(.0022/r.dist,.4)**fa(0,.14,y)}},draw(t,n,r){if(!m.cover||!a||!o)return;p[2]=n,p[3]=r,e.queue.writeBuffer(a.look,0,p),t.setBindGroup(0,a.group),t.setPipeline(a.veil),t.draw(3);let i=p[15],s=p[24];i&&(t.setPipeline(a.grain),t.draw(4,s+60),t.setPipeline(a.cloud),t.draw(4,p[26]?s*2:s),i<1&&(t.setPipeline(a.veil),t.draw(3,1,0,1)))}};async function h(n){let[[s,[p]]]=await Promise.all([r(n),i??=pa(e,t)]);if((a=await i)||(m.goal=0),!a||!m.dive||n!==c)return;if(s[1]===-1){m.goal=m.dive=0;return}let h=di(s,p);a.atoms.load(h),e.queue.writeBuffer(a.sites,0,h.sites),d=0,l=n,o=h,u=[...new Set([...h.law===1?[8,9]:[],...h.sites.filter((e,t)=>t>=480&&t%8==3)])].filter(e=>e<11&&!f.has(e))}return m}(J,S,.004*tl*nl,e=>Promise.all([dh(df,e*uf*4,80),dh(lf,(W+4*e+3)*16+12,4)]));async function fh(e,t,n){let[r,i]=await Promise.all([dh(nf,0,W*48),dh(df,0,W*uf*4)]),{yaw:a,pitch:o,dist:s,from:c,to:l,move:u,pull:d,pan:f}=Z,p=Math.sin(a),m=Math.cos(a),h=Math.sin(o),g=Math.cos(o),_=[0,1,2].map(e=>(r[c*12+e]*(1-u)+r[l*12+e]*u)*d+f[e]),v=-1,y=n;for(let n=0;n<W;n++){let a=i[n*uf];if(!a)continue;let[o,c,l]=[0,1,2].map(e=>r[n*12+e]+r[n*12+8+e]-_[e]),u=m*o+p*l,d=m*l-p*o,f=h*c+g*d+s;if(f<.4*s)continue;let ee=1.7*innerHeight/2/f,b=Math.max(0,Math.hypot(innerWidth/2+u*ee-e,innerHeight/2-(g*c-h*d)*ee-t)-(a>1?k(a)*ee:0));b<y&&(y=b,v=n)}return v}var ph=oh,mh=0;setInterval(async()=>{if(!U||e||document.hidden)return;if(Z.exact=$.on,X[4]<.001&&!$.on){Z.hole=-1,ph=oh;return}if(!$.on&&W>2e5&&mh++%3)return;let t=Z.to,n=$.on,r=await dh(df,n?t*uf*4:0,(n?1:W)*uf*4);if(n!==$.on)return;let i=-1;if(!n)for(let e=0;e<W;e++)r[e*uf]&&r[e*uf+1]===-1&&(i<0||r[e*uf]>r[i*uf])&&(i=e);if($.on&&(i=0),Z.hole=i,Z.pull<.05){ph=oh;return}if(t!==Z.to)return;let a=n?0:t*uf,[o,s]=[r[a],r[a+1]];o?ph=Math.max(oh,s===-1?($.on?.6:1)*2*X[1]*r[a+16]/D/25*14:k(o)*(o>1?4:1)):(Q.goal=0,Object.assign(Z,{from:t,to:s,move:0}))},300);async function hh(e,t,n){if(lh||Z.move<.95)return!1;lh=!0;let r=await fh(e,t,n);return lh=!1,r<0||Q.goal||Q.dive?!1:(r!==Z.to&&Object.assign(Z,{from:Z.to,to:r,move:0}),!0)}var gh=document.querySelector(`#pan`),_h=!1,eg=!1;function tg(e,t){let n=Math.sin(Z.yaw),r=Math.cos(Z.yaw),i=Math.sin(Z.pitch),a=Math.cos(Z.pitch),o=-i*t;Z.pan=[Z.pan[0]+r*e-n*o,Z.pan[1]+a*t,Z.pan[2]+n*e+r*o];let s=Math.hypot(...Z.pan);s>1.5&&(Z.pan=Z.pan.map(e=>e*1.5/s))}gh.onclick=()=>{_h=!_h,eg=!1,Q.goal=0,gh.ariaPressed=String(_h),hf.style.cursor=_h?`grab`:``,!_h&&Z.dist<2.76&&hh(innerWidth/2,innerHeight/2,1/0)};var ng=document.querySelector(`#bang`),rg=document.querySelector(`#age`),ig=U?Y(`fog`):void 0,ag=0,og=!1,sg=0;ng.onclick=()=>{hm(),mm=!1,$.on=!1,mg.ariaPressed=`false`;let e=sc();J.queue.writeBuffer(of[3],0,gs(rf)),ag=H.first,og=!0,lp=eg=!1,Q.goal=Q.dive=0,X[4]=0,Object.assign(Z,{pull:0,pan:[0,0,0],hole:-1,from:0,to:0,move:1}),clearTimeout(sg);let t=new Float32Array(36);t.set([e.ball,e.grown,cc()],12),t[35]=Math.random()*1e6,J.queue.writeBuffer(sf,0,t),cg(ig)};function cg(...e){let t=J.createCommandEncoder(),n=t.beginComputePass();n.setBindGroup(0,pf);for(let{pipe:t,groups:r,times:i=1}of e){n.setPipeline(t);for(let e=0;e<i;e++)n.dispatchWorkgroups(r)}n.end(),J.queue.submit([t.finish()])}function lg(){mm=!1,J.queue.writeBuffer(of[2],0,rf);let e=new Float32Array(36);e.set([...X,0,0,0,...eh]),e[35]=ug,J.queue.writeBuffer(sf,0,e),cg(dg);let t=Array.from({length:8},()=>(cg({...fg,times:5}),J.queue.onSubmittedWorkDone().then(()=>performance.now())));return cg(pg),t}var ug=Math.floor(Math.random()*1e6),[dg,fg,pg]=U?[`born`,`settle`,`wind`].map(e=>Y(e)):[],mg=document.querySelector(`#hole`),hg=U?Y(`dig`):void 0,gg=U?Y(`lure`):void 0,_g=1.15,$={on:!1,time:0,next:0,turn:-1,since:0,start:!1,x:[0,0,0],v:[0,0,0]},e_=()=>{let e=om()&&!ag&&!_m()&&X[1]<.1;return new Float32Array([...X,0,+_m(),ag,...eh.slice(0,7),1+hd%gu,...eh.slice(8,11),sm()?Z.pull>.05||Z.dist<.7?2:1:0,$.on?$.time:0,+$.start,Math.max($.turn,0),$.on&&$.turn>=0&&$.since<2.5?q.pull:0,...$.x,$.on&&$.turn>=0?$.since:0,...$.v,hd%65536,hd%ed,am&&1+(am-1)%_u,e?1+hd%_u:0,0])};mg.onclick=()=>{hm();let e=ag>0;ag=Q.goal=Q.dive=0,eh=lc,og=eg=!1,clearTimeout(sg),rg.style.opacity=`0`,$.on=!$.on,mg.ariaPressed=String($.on),Z.sky=[0,0,0],$.on?(Object.assign($,{time:1e-4,next:2.5,turn:-1,since:0,start:!1}),(e||mm)&&(lp=!1,lg()),Object.assign(Z,{from:Z.to,to:0,move:0,hole:0,exact:!0}),ch=_g,X[1]=n_(),J.queue.writeBuffer(sf,0,e_()),cg(hg),t_(`A black hole in the middle of the galaxy`)):(Object.assign(Z,{pull:0,pan:[0,0,0],hole:-1,from:0,to:0,move:1}),lp=!1,ch=ae,lg())};var t_=e=>{clearTimeout(sg),rg.hidden=!1,rg.style.opacity=`1`,rg.textContent=e,sg=window.setTimeout(()=>{rg.style.opacity=`0`},6e3)},n_=()=>.05*Math.min(3,Math.max(.4,Math.cbrt(pm[0].value/.05)));function r_(e,t,n,r){let i=Math.hypot(...e),a=e.map(e=>e/i),o=a.reduce((e,n,r)=>e+n*t[r],0),s=Math.max(t.reduce((e,t)=>e+t*t,0)-o*o,0)/i**2,c=1-r/i;return a.map((e,a)=>e*(-n/i**2*c**2-1.5*r*s-B*i/(i*i+us**2))+t[a]*r*o/(i*i*c))}function i_(){X[0]=.004*Math.min(1,1.3*Math.sqrt(fm.valueAsNumber)),X[1]=n_();let e=X[0],t=dd.pull*X[1]/.05,n=2*t/25;if($.time+=e,$.start=!1,$.time>$.next){$.next=$.time+q.every*(.8+.4*Math.random()),$.turn=($.turn+1)%q.turns,$.since=0,$.start=!0,t_(`A star cluster comes too close`);let{axis:e,e1:r,e2:i}=V,a=Math.random()*6.2832,o=(.3+.5*Math.random())*(Math.random()<.5?-1:1),s=1.25,c=4.2*n*(.9+.4*Math.random()),l=r.map((e,t)=>e*Math.cos(a)+i[t]*Math.sin(a)),u=r.map((t,n)=>(-t*Math.sin(a)+i[n]*Math.cos(a))*Math.cos(o)+e[n]*Math.sin(o)),d=e=>-t/e+B/2*Math.log(e*e+us**2),f=.5*(t/s+B)*.5+d(s),p=Math.sqrt(2*(f-d(c))*c**3/(c-n)),m=p*(s-n)/s**2,h=(1-n/s)*Math.sqrt(Math.max(2*(f-d(s))-p**2*(s-n)/s**3,0));$.x=l.map(e=>e*s),$.v=u.map((e,t)=>e*m-l[t]*h)}if($.turn>=0&&!$.start)for(let r=0;r<6;r++){let r=e/6,i=r_($.x,$.v,t,n);$.v=$.v.map((e,t)=>e+i[t]*r),$.x=$.x.map((e,t)=>e+$.v[t]*r)}$.since+=e}function a_(){let e=uc(ag,X,fm.valueAsNumber,pm[0].value,pm[1].to);ag=e.age,eh=e.space,Z.sky=e.sky,og&&e.dist&&(Z.dist=ch=e.dist,Z.pull=0),rg.hidden=!1,rg.style.opacity=`1`,rg.textContent=e.text,ag||(sg=window.setTimeout(()=>{rg.style.opacity=`0`},6e3))}var o_=new Map,s_=e=>{o_.delete(e.pointerId)};onpointerdown=e=>{e.target instanceof HTMLInputElement||(e.isPrimary&&o_.clear(),o_.set(e.pointerId,{x:e.clientX,y:e.clientY}),uh=o_.size>1?{x:NaN,y:NaN}:{x:e.clientX,y:e.clientY})},onpointerup=onpointercancel=s_;function c_(e,t,n){eg=og=!1,($.on&&!Z.to||!Q.scroll(Math.log(e),!_h&&Z.pull>.9&&Z.move>.95&&ch<=ph*1.01&&Z.dist<ph*1.15))&&(!_h&&e<1&&Z.pull<.03&&hh(t,n,1/0),ch=Math.min(sh,Math.max(oh,ch*e)))}var l_={x:0,y:0};if(onpointermove=e=>{let t=e.clientX,n=e.clientY;e.pointerType===`mouse`&&!e.buttons&&s_(e);let r=o_.get(e.pointerId);if(r){let i=[...o_].find(([t])=>t!==e.pointerId)?.[1],a=i?.5:1,o=(t-r.x)*a,s=(n-r.y)*a,c=i&&Math.hypot(r.x-i.x,r.y-i.y);if(r.x=t,r.y=n,_h&&U){let e=2*Z.dist/A/innerHeight;tg(-o*e,s*e),eg=!1}else Z.yaw-=o*.005,Z.pitch-=s*.005;i&&(t=(t+i.x)/2,n=(n+i.y)/2,U&&c_((c/Math.max(1,Math.hypot(r.x-i.x,r.y-i.y)))**1.5,t,n))}l_.x=(t*2-innerWidth)/innerHeight,l_.y=1-n*2/innerHeight},U&&(hf.onclick=async e=>{!_h&&!Q.dive&&Math.hypot(e.clientX-uh.x,e.clientY-uh.y)<(matchMedia(`(pointer: coarse)`).matches?12:5)&&await hh(e.clientX,e.clientY,30)&&(ch=Math.min(ch,ph*1.6))},hf.addEventListener(`wheel`,e=>{e.preventDefault(),c_(Math.exp(Math.max(-80,Math.min(80,e.deltaY))*(e.ctrlKey?.012:.0045)),e.clientX,e.clientY)},{passive:!1})),onkeydown=e=>{e.metaKey||e.ctrlKey||e.altKey||(e.key===`Escape`&&(ch=$.on?_g:ae,eg=!0,Q.goal=0,$.on&&Z.to&&Object.assign(Z,{from:Z.to,to:0,move:0})),e.key.toLowerCase()===`m`&&(location.hash=U?`liquid`:`loose`))},onhashchange=()=>{U===(location.hash===`#liquid`)&&location.reload()},U){let e=lg();Promise.all([e[1],e[3]]).then(([e,t])=>{t-e>160&&gd((t-e)/5)})}var u_=performance.now(),d_=!1,f_=1,p_=17,m_=0,h_=u_,g_=4e3,__=!1;function e1(e){p_+=(Math.min(e,m_,m_>.7*e?60:17)-p_)*.02;let t=u_-h_;if(p_>21&&f_>.5&&t>1e3)__&&t<6e3&&(g_*=2),f_=Math.max(.5,f_*Math.min(.9,Math.max(.6,Math.sqrt(17/p_)))),__=!1;else if(p_<18&&f_<1&&t>g_)f_=Math.min(1,f_*1.2),__=!0;else return;h_=u_,p_=17}var t1=0,n1=0,r1=0;async function i1(){if(!U||C||t1>200)return;let e=performance.now();await J.queue.onSubmittedWorkDone();let t=performance.now(),n=t-Math.max(e,r1);if(r1=t,t1>=120&&!om()||++t1<4)return;t1===121&&(n1=0),n1+=n;let r=t1>120?120:3;if(t1===200?n1>2400:t1<=120&&n1>4e3){let e=n1/(t1-r);t1=201,gd(e)}}requestAnimationFrame(function t(n){if(e||(requestAnimationFrame(t),n-u_<10))return;let r=Math.min(.25,(n-u_)/1e3);e1(n-u_),u_=n,ch=Math.max(ch,ph);let i=Z.dist,a=_h&&!eg;if(Q.glide(r),Q.dive<.05&&(Z.dist*=(ch/Z.dist)**(1-Math.exp(-r*5))),Z.move+=(1-Z.move)*(1-Math.exp(-r*10)),a)tg(l_.x*(i-Z.dist)/A,l_.y*(i-Z.dist)/A);else{let e=1-Math.exp(-r*8);Z.pull+=((U?1-rc(1.2,ae*.95,Z.dist):0)-Z.pull)*e,Z.pan=Z.pan.map(t=>t*(1-e))}X=gm().map((e,t)=>X[t]+(e-X[t])*(1-Math.exp(-r*8))),ag&&a_(),$.on&&i_(),im=U&&!$.on&&X[4]<.001?im+1:0,am=eh[3]||om()?am+1:0,J.queue.writeBuffer(sf,0,e_());let o=Q.step(Z,n/1e3,r,X);Q.text?(rg.hidden=!1,rg.style.opacity=`1`,rg.textContent=Q.text):d_&&!ag&&(rg.style.opacity=`0`),d_=!!Q.text,mf.begin();let s=J.createCommandEncoder(),c=s.beginComputePass({timestampWrites:mf.pass(`physics`)});c.setBindGroup(0,pf),$.on&&$.start&&(c.setPipeline(gg.pipe),c.dispatchWorkgroups(gg.groups)),cp&&lp&&X[4]<.001&&!$.on&&(c.setPipeline(cp.pipe),c.dispatchWorkgroups(cp.groups)),(lp=X[4]>=.001)&&(rm=hd);for(let e=0;e<el;e++,hd++)for(let e of lm(hd))c.setPipeline(e.pipe),c.dispatchWorkgroups(e.groups);let l=im>60;J.queue.writeBuffer(cf,0,new Float32Array([Z.yaw,Z.pitch,0,0,U?Z.dist:3,Z.from,Z.to,Z.move,Z.pull,r,$.on||W>1e5?1+hd%8:0,+l,...Z.pan,0])),rp&&!l&&(c.setPipeline(rp.pipe),c.dispatchWorkgroups(rp.groups)),mp&&cm()&&(c.setPipeline(mp.pipe),c.dispatchWorkgroups(mp.groups)),c.end(),tp(s,o,Q,f_,X[0]);let u=mf.end(s);J.queue.submit([s.finish()]),u();let d=performance.now();J.queue.onSubmittedWorkDone().then(()=>{m_=performance.now()-d}),i1(),_f.hidden||(_f.textContent=Object.entries(mf.ms).map(([e,t])=>`${e.padEnd(8)} ${t.toFixed(2)} ms`).join(`
`))});