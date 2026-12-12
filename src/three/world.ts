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
import { EPISODE_EVENT, episodes, stationAt, type Episode } from '../episodes';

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
  uniform float uAtmo;
  uniform float uFlash;
  uniform float uTrailOn;
  varying vec2 vUv;
  void main(){
    vec2 uv = vUv;
    vec2 off = vec2(0.0);
    if (uTrailOn > 0.5) for (int i = 0; i < 8; i++) {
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
    c += uTint * (0.15 + 0.85 * smoothstep(0.9, 0.0, vUv.y)) * uAtmo;
    c += vec3(0.85, 0.96, 1.0) * uFlash * 0.28 * smoothstep(1.1, 0.0, length(vUv - 0.5));
    gl_FragColor = vec4(c * v, 1.0);
  }
`;

const v3 = (a: readonly number[]) => new Vector3(a[0], a[1], a[2]);

export interface WorldHandle {
  dispose: () => void;
}

export function mountWorld(canvas: HTMLCanvasElement, startEpisode = 0): WorldHandle {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  // The post pass softens the image anyway, so the world never needs more than 1x pixels.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1));
  const startAt = Math.min(episodes.length - 1, Math.max(0, startEpisode));
  const env0: Episode = episodes[startAt];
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
  const core = new Mesh(new IcosahedronGeometry(1, small ? 24 : 44), coreMat);
  scene.add(core);

  // Particle field
  const N = small ? 1000 : 2200;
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
    uniforms: { uTime: { value: 0 }, uMouse: { value: new Vector3(0, 0, 100) }, uPx: { value: renderer.getPixelRatio() }, uColA: { value: v3(env0.particles[0]) }, uColB: { value: v3(env0.particles[1]) } },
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
  const LINES = small ? 56 : 110, PER = small ? 60 : 90;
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
    uniforms: { uTime: { value: 0 }, uPull: { value: new Vector3() }, uPx: { value: renderer.getPixelRatio() }, uOn: { value: 1 }, uForm: { value: 0 }, uColA: { value: v3(env0.shell[0]) }, uColB: { value: v3(env0.shell[1]) } },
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
  const rt = new WebGLRenderTarget(2, 2); // 8-bit is enough: no HDR in this scene
  const trail = Array.from({ length: 8 }, () => new Vector4(0.5, 0.5, 0, 0));
  const postMat = new ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: postFrag,
    uniforms: { tScene: { value: rt.texture }, uTrail: { value: trail }, uAspect: { value: 1 }, uTime: { value: 0 }, uShift: { value: 0 }, uTint: { value: v3(env0.haze) }, uAtmo: { value: env0.atmosphere }, uFlash: { value: 0 }, uTrailOn: { value: 0 } },
  });
  const postScene = new Scene();
  const quad = new Mesh(new PlaneGeometry(2, 2), postMat);
  quad.frustumCulled = false;
  postScene.add(quad);
  const postCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // Camera paths through the episode stations (from the episode config). Phones get their own,
  // tighter and more vertical, with the core kept in the top band of the screen.
  const path = new CatmullRomCurve3(episodes.map((e) => v3(e.desktop.camera)));
  const phonePath = new CatmullRomCurve3(episodes.map((e) => v3(e.mobile.camera)));
  const last = episodes.length - 1;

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

  // Episode controller input. Everything eases toward the target episode every frame, so a new
  // event simply retargets: no timelines to overlap and no stale transitions to cancel.
  let env: Episode = env0;
  let target = startAt; // active episode index
  let epPos = startAt; // eased position along the stations (fractional while travelling)
  let flash = 0;
  const onEp = (e: Event) => {
    const i = (e as CustomEvent<{ index?: number }>).detail?.index;
    if (typeof i !== 'number' || !episodes[i] || i === target) return;
    target = i;
    env = episodes[i];
    skyTarget.set(env.sky);
    flash = 1;
  };
  window.addEventListener(EPISODE_EVENT, onEp);
  const tgt = new Vector3();
  const lerpTo = (u: { value: Vector3 }, a: readonly number[], k: number) => u.value.lerp(tgt.set(a[0], a[1], a[2]), k);

  let rtScale = small ? 0.75 : 0.8;
  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    const pr = renderer.getPixelRatio() * rtScale; // scene renders below canvas size; post pass upsamples
    rt.setSize(Math.max(2, Math.floor(w * pr)), Math.max(2, Math.floor(h * pr)));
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
  let quality = 3;
  let frames = 0;
  let lastActive = performance.now();
  let skip = false;
  const wake = () => { lastActive = performance.now(); };
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('pointermove', wake, { passive: true });
  window.addEventListener(EPISODE_EVENT, wake);

  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (document.hidden) return;
    // When nothing is moving (no scroll, pointer or episode change for 1.5 s) the ambient
    // drift only needs 30 fps: render every other frame and hand the time back to the page.
    // While the hero's own 3D scene is on screen it is the focus, so the background world
    // shares the frame budget at half rate too.
    const heroOnScreen = window.scrollY < window.innerHeight * 0.7 && camera.aspect >= 0.8;
    const idle = (performance.now() - lastActive > 1500 && Math.abs(target - epPos) < 1e-3) || heroOnScreen;
    skip = idle && !skip;
    if (skip) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    frames++;
    const t = clock.elapsedTime;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const s = Math.min(1, Math.max(0, window.scrollY / max));
    sm += (s - sm) * Math.min(1, dt * 4);
    const vel = Math.abs(s - lastS) / Math.max(dt, 1e-3);
    lastS = s;

    // travel toward the active episode's station; the camera passes through the stations between
    epPos += (target - epPos) * Math.min(1, dt * 1.8);
    if (Math.abs(target - epPos) < 1e-3) epPos = target;
    const phone = camera.aspect < 0.8;
    const st = stationAt(epPos, phone);
    (phone ? phonePath : path).getPointAt(epPos / last, tmp);
    camera.position.lerp(tmp.add(new Vector3((mouse.x - 0.5) * 0.6, (mouse.y - 0.5) * 0.4, 0)), Math.min(1, dt * 5));

    // core station blend
    const aspect = camera.aspect;
    look.set(st.core[0], st.core[1], st.core[2]);
    core.position.lerp(look, Math.min(1, dt * 3));
    camera.lookAt(core.position.x * 0.5, core.position.y * 0.5, 0);
    // morph between the two neighbouring episodes' shapes as the camera travels
    coreMat.uniforms.uA.value = st.shapeA;
    coreMat.uniforms.uB.value = st.shapeB;
    coreMat.uniforms.uMix.value = st.f;
    coreMat.uniforms.uTime.value = t;
    coreMat.uniforms.uWobble.value += (Math.min(0.35, vel * 0.8) - coreMat.uniforms.uWobble.value) * Math.min(1, dt * 4);
    core.rotation.y = t * 0.15 + sm * 6;
    core.rotation.x = sm * 3 + (mouse.y - 0.5) * 0.4;
    const sc = aspect < 0.8 ? 0.6 : 1.15;
    const dim = st.dim;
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
    // Steps: 3 full → 2 smaller scene buffer → 1 lower canvas resolution → 0 half shell + particles.
    // Ignore the first frames (shader warm-up); judge on a short moving average.
    if (frames > 30 && !idle) slowAcc = slowAcc * 0.95 + (dt > 1 / 40 ? 0.05 : 0);
    if (slowAcc > 0.6 && quality > 0) {
      quality--;
      slowAcc = 0;
      if (quality === 2) rtScale = 0.6;
      if (quality === 1) renderer.setPixelRatio(0.75);
      if (quality === 0) {
        fGeo.setDrawRange(0, Math.floor((LINES * PER) / 2));
        pGeo.setDrawRange(0, Math.floor(N / 2));
      }
      fMat.uniforms.uPx.value = pMat.uniforms.uPx.value = renderer.getPixelRatio();
      resize();
    }
    points.rotation.y = sm * 2;

    // episode environment blend (~1 s) + impact flash decay
    const ke = Math.min(1, dt * 2.2);
    sky.lerp(skyTarget, ke);
    renderer.setClearColor(sky, 1);
    coreMat.uniforms.uBg.value.set(sky.r, sky.g, sky.b);
    lerpTo(coreMat.uniforms.uRim, env.rim, ke);
    lerpTo(pMat.uniforms.uColA, env.particles[0], ke);
    lerpTo(pMat.uniforms.uColB, env.particles[1], ke);
    lerpTo(fMat.uniforms.uColA, env.shell[0], ke);
    lerpTo(fMat.uniforms.uColB, env.shell[1], ke);
    lerpTo(postMat.uniforms.uTint, env.haze, ke);
    postMat.uniforms.uAtmo.value += (env.atmosphere - postMat.uniforms.uAtmo.value) * ke;
    flash *= Math.pow(0.02, dt);
    postMat.uniforms.uFlash.value = flash;

    let trailOn = 0;
    for (const tr of trail) {
      tr.z *= Math.pow(0.12, dt);
      if (tr.z > 0.01) trailOn = 1;
    }
    postMat.uniforms.uTrailOn.value = trailOn;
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
      window.removeEventListener('scroll', wake);
      window.removeEventListener('pointermove', wake);
      window.removeEventListener(EPISODE_EVENT, wake);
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
