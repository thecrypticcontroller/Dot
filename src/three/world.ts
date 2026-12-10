/**
 * Full-page WebGL world that sits behind every section.
 * One iridescent "core" morphs sphere → cube → impact burst → diamond → blob as the
 * camera travels a scroll-locked path. Particles part around the cursor, and a screen
 * pass adds a fluid ripple trail and RGB split that follow the pointer.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Clock,
  Color,
  HalfFloatType,
  IcosahedronGeometry,
  Mesh,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { EPISODE_EVENT } from '../episodes';

const noise = /* glsl */ `
  vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
  float snoise(vec3 v){
    const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
    i=mod289(i);
    vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
    vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
    vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
    return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }
`;

const coreVert = /* glsl */ `
  uniform float uTime;
  uniform float uA;
  uniform float uB;
  uniform float uMix;
  uniform float uWobble;
  varying vec3 vN;
  varying vec3 vView;
  varying float vNoise;
  ${noise}
  vec3 shape(float k, vec3 d){
    if (k < 0.5) return d;                                         // sphere
    if (k < 1.5) return d / max(max(abs(d.x), abs(d.y)), abs(d.z)) * 0.82; // cube
    if (k < 2.5) {                                                 // anime impact burst
      float s = pow(abs(sin(d.x * 6.0) * sin(d.y * 6.0) * sin(d.z * 6.0)), 0.6);
      return d * (0.8 + 0.55 * s);
    }
    if (k < 3.5) return d / (abs(d.x) + abs(d.y) + abs(d.z)) * 1.15; // diamond
    return d * (1.0 + 0.25 * snoise(d * 1.6 + 3.0));               // blob
  }
  void main(){
    vec3 d = normalize(position);
    vec3 p = mix(shape(uA, d), shape(uB, d), smoothstep(0.0, 1.0, uMix));
    float n = snoise(d * 2.2 + uTime * 0.25);
    vNoise = n;
    p += d * n * (0.06 + uWobble);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vView = normalize(-mv.xyz);
    vN = normalize(normalMatrix * mix(d, normalize(p), 0.6));
    gl_Position = projectionMatrix * mv;
  }
`;

const coreFrag = /* glsl */ `
  uniform float uTime;
  uniform float uDim;
  uniform vec3 uRim;
  uniform vec3 uBg;
  varying vec3 vN;
  varying vec3 vView;
  varying float vNoise;
  vec3 palette(float t){ return 0.5 + 0.5 * cos(6.28318 * (vec3(1.0) * t + vec3(0.0, 0.33, 0.67))); }
  void main(){
    float f = pow(1.0 - max(dot(normalize(vN), normalize(vView)), 0.0), 2.2);
    vec3 film = palette(f * 1.4 + vNoise * 0.25 + uTime * 0.03);
    vec3 base = mix(vec3(0.02, 0.05, 0.14), vec3(0.12, 0.35, 0.95), 0.25 + 0.25 * vNoise);
    vec3 col = base + film * f * 1.1 + uRim * pow(f, 4.0) * 1.3;
    gl_FragColor = vec4(mix(uBg, col, uDim), 1.0);
  }
`;

const postFrag = /* glsl */ `
  uniform sampler2D tScene;
  uniform vec4 uTrail[8];
  uniform float uAspect;
  uniform float uTime;
  uniform float uShift;
  uniform vec3 uTint;
  uniform float uFlash;
  varying vec2 vUv;
  void main(){
    vec2 uv = vUv;
    vec2 off = vec2(0.0);
    for (int i = 0; i < 8; i++) {
      vec4 t = uTrail[i];
      vec2 d = uv - t.xy; d.x *= uAspect;
      float r = length(d);
      float ring = sin(r * 60.0 - uTime * 8.0 - float(i)) * exp(-r * 9.0);
      off += normalize(d + 1e-5) * ring * t.z * 0.012;
    }
    uv += off;
    float s = uShift + length(off) * 0.6;
    vec3 c;
    c.r = texture2D(tScene, uv + vec2(s, 0.0)).r;
    c.g = texture2D(tScene, uv).g;
    c.b = texture2D(tScene, uv - vec2(s, 0.0)).b;
    float v = smoothstep(1.2, 0.35, length(vUv - 0.5) * 1.6);
    // episode atmosphere: a horizon haze in the episode colour, plus an impact flash on cuts
    c += uTint * (0.15 + 0.85 * smoothstep(0.9, 0.0, vUv.y)) * 0.6;
    c += vec3(0.85, 0.96, 1.0) * uFlash * 0.28 * smoothstep(1.1, 0.0, length(vUv - 0.5));
    gl_FragColor = vec4(c * v, 1.0);
  }
`;

/** One environment per episode: sky, particle pair, shell pair, core rim light, horizon haze. */
type Env = { sky: string; pA: number[]; pB: number[]; sA: number[]; sB: number[]; rim: number[]; tint: number[] };
const envs: Env[] = [
  { sky: '#050b18', pA: [0.3, 0.85, 1], pB: [0.65, 0.5, 1], sA: [0.22, 0.84, 1], sB: [0.93, 0.36, 0.98], rim: [0.22, 0.84, 1], tint: [0.05, 0.15, 0.35] }, // EP01 awakening: deep navy
  { sky: '#031512', pA: [0.2, 1, 0.8], pB: [0.6, 1, 0.35], sA: [0.2, 1, 0.75], sB: [0.55, 1, 0.3], rim: [0.3, 1, 0.8], tint: [0.02, 0.26, 0.18] }, // EP02 trail: teal night
  { sky: '#0e0620', pA: [0.95, 0.4, 0.95], pB: [0.55, 0.35, 1], sA: [1, 0.45, 0.8], sB: [0.6, 0.35, 1], rim: [0.9, 0.45, 1], tint: [0.26, 0.05, 0.3] }, // EP03 transformation: violet nebula
  { sky: '#030a22', pA: [0.75, 0.92, 1], pB: [0.25, 0.5, 1], sA: [0.9, 0.97, 1], sB: [0.2, 0.8, 1], rim: [0.6, 0.85, 1], tint: [0.04, 0.1, 0.4] }, // EP04 action: electric blue
  { sky: '#0b0b0f', pA: [1, 0.7, 0.25], pB: [0.3, 0.85, 1], sA: [1, 0.65, 0.2], sB: [0.25, 0.85, 1], rim: [1, 0.7, 0.3], tint: [0.26, 0.14, 0.02] }, // EP05 engineering: blueprint amber
  { sky: '#150a14', pA: [1, 0.8, 0.35], pB: [1, 0.45, 0.6], sA: [1, 0.78, 0.35], sB: [1, 0.4, 0.6], rim: [1, 0.6, 0.45], tint: [0.3, 0.1, 0.12] }, // EP06 confidence: dawn
  { sky: '#0a0f22', pA: [1, 0.95, 0.85], pB: [0.4, 0.9, 1], sA: [1, 0.85, 0.45], sB: [0.3, 0.85, 1], rim: [0.9, 0.9, 1], tint: [0.25, 0.18, 0.1] }, // EP07 next chapter: sunrise
];
const v3 = (a: number[]) => new Vector3(a[0], a[1], a[2]);

export interface WorldHandle {
  dispose: () => void;
}

export function mountWorld(canvas: HTMLCanvasElement, startEpisode = 0): WorldHandle {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1 : 1.5));
  const env0 = envs[Math.min(envs.length - 1, Math.max(0, startEpisode))];
  const sky = new Color(env0.sky);
  const skyTarget = sky.clone();
  renderer.setClearColor(sky, 1);

  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 100);

  // Core
  const coreMat = new ShaderMaterial({
    vertexShader: coreVert,
    fragmentShader: coreFrag,
    uniforms: { uTime: { value: 0 }, uA: { value: 0 }, uB: { value: 1 }, uMix: { value: 0 }, uWobble: { value: 0 }, uDim: { value: 1 }, uRim: { value: v3(env0.rim) }, uBg: { value: new Vector3(sky.r, sky.g, sky.b) } },
  });
  const core = new Mesh(new IcosahedronGeometry(1, small ? 40 : 80), coreMat);
  scene.add(core);

  // Particle field
  const N = small ? 1400 : 3200;
  const pos = new Float32Array(N * 3);
  const rnd = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const r = 3 + Math.random() * 9;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.cos(ph) * 0.6;
    pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    rnd[i] = Math.random();
  }
  const pGeo = new BufferGeometry();
  pGeo.setAttribute('position', new BufferAttribute(pos, 3));
  pGeo.setAttribute('rnd', new BufferAttribute(rnd, 1));
  const pMat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uMouse: { value: new Vector3(0, 0, 100) }, uPx: { value: renderer.getPixelRatio() }, uColA: { value: v3(env0.pA) }, uColB: { value: v3(env0.pB) } },
    vertexShader: /* glsl */ `
      attribute float rnd; uniform float uTime; uniform vec3 uMouse; uniform float uPx; varying float vA; varying float vR;
      void main(){
        vec3 p = position;
        float a = uTime * (0.03 + rnd * 0.05);
        p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
        p.y += sin(uTime * 0.4 + rnd * 30.0) * 0.15;
        vec3 d = p - uMouse; float dist = length(d);
        p += normalize(d) * smoothstep(2.2, 0.0, dist) * 1.3;   // part around the cursor
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = (1.2 + rnd * 2.6) * uPx * (8.0 / -mv.z);
        vA = 0.25 + 0.75 * rnd; vR = rnd;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColA; uniform vec3 uColB; varying float vA; varying float vR;
      void main(){ float d = length(gl_PointCoord - 0.5); vec3 c = mix(uColA, uColB, vR);
        gl_FragColor = vec4(c, vA * smoothstep(0.5, 0.0, d)); }`,
  });
  const points = new Points(pGeo, pMat);
  scene.add(points);

  // Intelligence core shell: flowing filament particles that wrap the core and lean toward the cursor
  const LINES = small ? 70 : 150, PER = small ? 70 : 110;
  const fPos = new Float32Array(LINES * PER * 3);
  const fAttr = new Float32Array(LINES * PER * 2);
  for (let l = 0; l < LINES; l++) {
    const tilt = Math.random() * Math.PI, phase = Math.random() * Math.PI * 2, twist = 0.6 + Math.random() * 1.8;
    for (let j = 0; j < PER; j++) {
      const u = j / (PER - 1), k = (l * PER + j);
      const a = u * Math.PI * 2 + phase, b = Math.sin(u * Math.PI * 2 * twist + phase) * 0.9;
      const x = Math.cos(a) * Math.cos(b);
      let y = Math.sin(b), z = Math.sin(a) * Math.cos(b);
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      [y, z] = [y * ct - z * st, y * st + z * ct];
      fPos[k * 3] = x; fPos[k * 3 + 1] = y; fPos[k * 3 + 2] = z;
      fAttr[k * 2] = u; fAttr[k * 2 + 1] = l / LINES;
    }
  }
  const fGeo = new BufferGeometry();
  fGeo.setAttribute('position', new BufferAttribute(fPos, 3));
  fGeo.setAttribute('aLine', new BufferAttribute(fAttr, 2));
  const fMat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPull: { value: new Vector3() }, uPx: { value: renderer.getPixelRatio() }, uOn: { value: 1 }, uForm: { value: 0 }, uColA: { value: v3(env0.sA) }, uColB: { value: v3(env0.sB) } },
    vertexShader: /* glsl */ `
      attribute vec2 aLine; uniform float uTime; uniform vec3 uPull; uniform float uPx; uniform float uForm; varying float vT; varying float vA;
      void main(){
        vec3 n = normalize(position);
        float w = sin(uTime*0.7 + aLine.y*40.0 + aLine.x*12.0)*0.06 + sin(uTime*1.3 + n.y*6.0 + aLine.y*9.0)*0.05;
        float r = 1.55 + w + 0.12*sin(aLine.x*6.2831*3.0 + uTime*0.5);
        vec3 p = n * r;
        float lean = max(dot(n, normalize(uPull + 1e-4)), 0.0);
        p += n * lean * lean * length(uPull) * 0.35;
        // assemble from scattered dust on load
        float h = fract(sin(dot(aLine, vec2(12.9898, 78.233))) * 43758.5453);
        vec3 far = normalize(n + vec3(sin(h*40.0), cos(h*23.0), sin(h*61.0))) * (3.0 + h * 5.0);
        float f = smoothstep(h * 0.45, h * 0.45 + 0.55, uForm);
        p = mix(far, p, f);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = (2.0 + 2.2 * fract(aLine.y*17.0)) * uPx * (6.0 / -mv.z);
        vT = aLine.x; vA = 0.5 + 0.5 * pow(0.5 + 0.5*sin(aLine.x*6.2831*2.0 - uTime*1.6 + aLine.y*30.0), 3.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uOn; uniform vec3 uColA; uniform vec3 uColB; varying float vT; varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5);
        vec3 c = mix(uColA, uColB, smoothstep(0.2, 0.8, vT));
        gl_FragColor = vec4(c * 1.3, uOn * vA * smoothstep(0.5, 0.0, d)); }`,
  });
  const shell = new Points(fGeo, fMat);
  core.add(shell);

  // Post pass
  const rt = new WebGLRenderTarget(2, 2, { type: HalfFloatType });
  const trail = Array.from({ length: 8 }, () => new Vector4(0.5, 0.5, 0, 0));
  const postMat = new ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: postFrag,
    uniforms: { tScene: { value: rt.texture }, uTrail: { value: trail }, uAspect: { value: 1 }, uTime: { value: 0 }, uShift: { value: 0 }, uTint: { value: v3(env0.tint) }, uFlash: { value: 0 } },
  });
  const postScene = new Scene();
  const quad = new Mesh(new PlaneGeometry(2, 2), postMat);
  quad.frustumCulled = false;
  postScene.add(quad);
  const postCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // Scroll-locked camera path; one station per section
  const path = new CatmullRomCurve3([
    new Vector3(0, 0.2, 7.5),
    new Vector3(-3.2, 1.2, 5.2),
    new Vector3(0, 3.8, 4.2),
    new Vector3(3.6, 0.4, 4.6),
    new Vector3(1.2, -2.2, 5.4),
    new Vector3(-2.4, 0.6, 6.4),
    new Vector3(0, 0.2, 8.5),
  ]);
  // where the core sits on screen per station (keeps it beside the copy, not under it)
  const corePos = [new Vector3(2.9, -0.3, -1.5), new Vector3(-2.2, 0, 0), new Vector3(0, -0.4, 0), new Vector3(3.2, 0.6, -2.5), new Vector3(-3.4, 0.4, -2.5), new Vector3(4.2, 0.8, -3.5), new Vector3(5.2, 1.4, -5)];
  const dimAt = [1, 0.9, 0.85, 0.26, 0.26, 0.24, 0];
  // Phones get their own choreography: a tighter, more vertical path, with the core kept in
  // the top band of the screen and swapping sides per episode so it never sits under the copy.
  const phonePath = new CatmullRomCurve3([
    new Vector3(0, 0.4, 8.5),
    new Vector3(-1.4, 1.6, 7.4),
    new Vector3(0, 3.2, 6.6),
    new Vector3(1.6, 0.8, 7.0),
    new Vector3(0.6, -1.4, 7.6),
    new Vector3(-1.2, 0.8, 8.0),
    new Vector3(0, 0.6, 9.4),
  ]);
  const phonePos = [new Vector3(1.7, 2.1, -1.5), new Vector3(-1.6, 2.3, -1.5), new Vector3(0, 2.7, -1.2), new Vector3(1.6, 2.2, -2), new Vector3(-1.6, 2.0, -2), new Vector3(1.4, 2.4, -2.5), new Vector3(0, 2.3, -2)];
  const shapesAt = [0, 2, 1, 3, 4, 2, 0];

  // Input
  const mouse = new Vector2(0.5, 0.5);
  const mouseNdc = new Vector2();
  let lastMove = 0;
  let ti = 0;
  const onMove = (e: PointerEvent) => {
    const x = e.clientX / window.innerWidth;
    const y = 1 - e.clientY / window.innerHeight;
    const speed = Math.hypot(x - mouse.x, y - mouse.y);
    mouse.set(x, y);
    mouseNdc.set(x * 2 - 1, y * 2 - 1);
    const now = performance.now();
    if (now - lastMove > 40 && speed > 0.002) {
      trail[ti % 8].set(x, y, Math.min(1, speed * 25), 0);
      ti++;
      lastMove = now;
    }
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  // Episode environments: lerp every colour toward the current episode; a cut fires a flash.
  let env = env0;
  let flash = 0;
  const onEp = (e: Event) => {
    const i = (e as CustomEvent<{ index: number }>).detail?.index ?? 0;
    const next = envs[Math.min(envs.length - 1, Math.max(0, i))];
    if (next === env) return;
    env = next;
    skyTarget.set(env.sky);
    flash = 1;
  };
  window.addEventListener(EPISODE_EVENT, onEp);
  const tgt = new Vector3();
  const lerpTo = (u: { value: Vector3 }, a: number[], k: number) => u.value.lerp(tgt.set(a[0], a[1], a[2]), k);

  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    const pr = renderer.getPixelRatio();
    rt.setSize(Math.floor(w * pr), Math.floor(h * pr));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    postMat.uniforms.uAspect.value = w / h;
  };
  window.addEventListener('resize', resize);
  resize();

  const clock = new Clock();
  let raf = 0;
  let sm = 0; // smoothed scroll progress
  let lastS = 0;
  const tmp = new Vector3();
  const look = new Vector3();
  const mWorld = new Vector3();
  let slowAcc = 0;
  let quality = 2;

  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const s = Math.min(1, Math.max(0, window.scrollY / max));
    sm += (s - sm) * Math.min(1, dt * 4);
    const vel = Math.abs(s - lastS) / Math.max(dt, 1e-3);
    lastS = s;

    // camera along path (phones use their own)
    (camera.aspect < 0.8 ? phonePath : path).getPointAt(sm, tmp);
    camera.position.lerp(tmp.add(new Vector3((mouse.x - 0.5) * 0.6, (mouse.y - 0.5) * 0.4, 0)), Math.min(1, dt * 5));

    // core station blend
    const seg = sm * (corePos.length - 1);
    const i0 = Math.floor(seg);
    const i1 = Math.min(corePos.length - 1, i0 + 1);
    const f = seg - i0;
    const aspect = camera.aspect;
    look.copy(corePos[i0]).lerp(corePos[i1], f);
    if (aspect < 0.8) look.copy(phonePos[i0]).lerp(phonePos[i1], f); // phones: top band, out from under the copy
    core.position.lerp(look, Math.min(1, dt * 3));
    camera.lookAt(core.position.x * 0.5, core.position.y * 0.5, 0);
    coreMat.uniforms.uA.value = shapesAt[i0];
    coreMat.uniforms.uB.value = shapesAt[i1];
    coreMat.uniforms.uMix.value = f;
    coreMat.uniforms.uTime.value = t;
    coreMat.uniforms.uWobble.value += (Math.min(0.35, vel * 0.8) - coreMat.uniforms.uWobble.value) * Math.min(1, dt * 4);
    core.rotation.y = t * 0.15 + sm * 6;
    core.rotation.x = sm * 3 + (mouse.y - 0.5) * 0.4;
    const sc = aspect < 0.8 ? 0.6 : 1.15;
    const dim = dimAt[i0] + (dimAt[i1] - dimAt[i0]) * f;
    coreMat.uniforms.uDim.value += ((aspect < 0.8 ? dim * 0.6 : dim) - coreMat.uniforms.uDim.value) * Math.min(1, dt * 3);
    core.scale.setScalar(sc * Math.max(0.001, Math.min(1, coreMat.uniforms.uDim.value / 0.35)));

    // cursor in world, on the plane through the core
    mWorld.set(mouseNdc.x, mouseNdc.y, 0.5).unproject(camera).sub(camera.position).normalize();
    const k = (core.position.z - camera.position.z) / (mWorld.z || -1);
    pMat.uniforms.uMouse.value.copy(camera.position).addScaledVector(mWorld, k);
    pMat.uniforms.uTime.value = t;
    fMat.uniforms.uTime.value = t;
    fMat.uniforms.uForm.value = Math.min(1, t / 3.2);
    // pull toward the cursor, in the core's local space
    core.worldToLocal(fMat.uniforms.uPull.value.copy(pMat.uniforms.uMouse.value)).clampLength(0, 2.2);
    fMat.uniforms.uOn.value = Math.min(1, coreMat.uniforms.uDim.value * 1.4);
    shell.rotation.y = -t * 0.25;

    // adaptive quality: drop resolution, then thin the shell, if frames run slow
    slowAcc = slowAcc * 0.97 + (dt > 1 / 38 ? 0.03 : 0);
    if (slowAcc > 0.7 && quality > 0) {
      quality--;
      slowAcc = 0;
      renderer.setPixelRatio(quality === 1 ? 1 : 0.75);
      fMat.uniforms.uPx.value = pMat.uniforms.uPx.value = renderer.getPixelRatio();
      if (quality === 0) fGeo.setDrawRange(0, Math.floor((LINES * PER) / 2));
      resize();
    }
    points.rotation.y = sm * 2;

    // episode environment blend (~1 s) + impact flash decay
    const ke = Math.min(1, dt * 2.2);
    sky.lerp(skyTarget, ke);
    renderer.setClearColor(sky, 1);
    coreMat.uniforms.uBg.value.set(sky.r, sky.g, sky.b);
    lerpTo(coreMat.uniforms.uRim, env.rim, ke);
    lerpTo(pMat.uniforms.uColA, env.pA, ke);
    lerpTo(pMat.uniforms.uColB, env.pB, ke);
    lerpTo(fMat.uniforms.uColA, env.sA, ke);
    lerpTo(fMat.uniforms.uColB, env.sB, ke);
    lerpTo(postMat.uniforms.uTint, env.tint, ke);
    flash *= Math.pow(0.02, dt);
    postMat.uniforms.uFlash.value = flash;

    for (const tr of trail) tr.z *= Math.pow(0.12, dt);
    postMat.uniforms.uTime.value = t;
    postMat.uniforms.uShift.value = 0.0008 + Math.min(0.006, vel * 0.02) + flash * 0.006;

    renderer.setRenderTarget(rt);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
  };
  loop();

  return {
    dispose: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener(EPISODE_EVENT, onEp);
      window.removeEventListener('resize', resize);
      core.geometry.dispose();
      coreMat.dispose();
      pGeo.dispose();
      fGeo.dispose();
      fMat.dispose();
      pMat.dispose();
      postMat.dispose();
      quad.geometry.dispose();
      rt.dispose();
      renderer.dispose();
    },
  };
}
