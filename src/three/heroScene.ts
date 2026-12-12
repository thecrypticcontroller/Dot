/**
 * 3D hero: the TCC mascot as an inflated, lit 2.5D figure in a holographic research room.
 * No post-processing, capped pixel ratio, pauses off-screen: built for phones and 8 GB laptops.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Clock,
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from 'three';

export interface HeroOptions {
  reducedMotion: boolean;
  /** 0 at top of hero, 1 when the hero has scrolled out. */
  getScroll: () => number;
}

const CYAN = new Color('#38d6ff');
const BLUE = new Color('#4f8cff');
const VIOLET = new Color('#8b5cf6');

const mascotVert = /* glsl */ `
  uniform sampler2D uMaps;
  uniform float uDepth;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += texture2D(uMaps, uv).r * uDepth;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const mascotFrag = /* glsl */ `
  uniform sampler2D uColor;
  uniform sampler2D uMaps;
  uniform vec2 uTexel;
  uniform float uTime;
  uniform float uReveal;
  uniform vec3 uRim;
  uniform vec3 uGlow;
  uniform vec2 uLight;
  uniform float uFadeBottom;
  uniform float uFlash;
  varying vec2 vUv;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
  void main() {
    vec4 c = texture2D(uColor, vUv);
    if (c.a < 0.45) discard;
    // scan-line reveal from the feet up
    float edge = uReveal * 1.15 - 0.075 + (hash(floor(vUv * vec2(40.0, 120.0))) - 0.5) * 0.04;
    if (vUv.y > edge) discard;
    float scan = smoothstep(0.05, 0.0, edge - vUv.y) * step(uReveal, 0.999);

    // normals from the inflation map
    float dl = texture2D(uMaps, vUv - vec2(uTexel.x, 0.0)).r;
    float dr = texture2D(uMaps, vUv + vec2(uTexel.x, 0.0)).r;
    float dd = texture2D(uMaps, vUv - vec2(0.0, uTexel.y)).r;
    float du = texture2D(uMaps, vUv + vec2(0.0, uTexel.y)).r;
    vec3 n = normalize(vec3((dl - dr) * 6.0, (dd - du) * 6.0, 1.0));
    vec3 L = normalize(vec3(uLight, 0.9));
    float diff = clamp(dot(n, L), 0.0, 1.0);
    float rim = pow(1.0 - n.z, 1.6);
    float side = clamp(-n.x, 0.0, 1.0);

    float cel = floor(diff * 3.0 + 0.35) / 3.0; // anime cel bands
    vec3 col = c.rgb * (0.7 + 0.55 * cel);
    col += uRim * rim * 0.9;
    col += vec3(0.55, 0.36, 1.0) * side * rim * 0.6;

    float em = texture2D(uMaps, vUv).g;
    float eyes = smoothstep(0.86, 0.9, vUv.y) * smoothstep(0.96, 0.92, vUv.y);
    float pulse = 0.75 + 0.25 * sin(uTime * 2.2) + eyes * 0.6 * (0.5 + 0.5 * sin(uTime * 3.1));
    col += uGlow * em * pulse * (1.2 + eyes * 1.4);
    col += uGlow * scan * 2.2;
    col = mix(col, vec3(0.85, 0.97, 1.0), uFlash);
    if (vUv.y < uFadeBottom && hash(floor(vUv * vec2(90.0, 200.0)) + floor(uTime * 12.0)) > vUv.y / max(uFadeBottom, 0.001)) discard;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const auraFrag = /* glsl */ `
  uniform sampler2D uMaps;
  uniform float uTime;
  uniform float uPower;
  uniform float uReveal;
  uniform vec3 uA;
  uniform vec3 uB;
  varying vec2 vUv;
  void main() {
    float flick = sin(vUv.y * 46.0 - uTime * 9.0 + sin(vUv.x * 31.0 + uTime * 2.0) * 2.4) * 0.5 + 0.5;
    vec2 uv = vUv + vec2(0.0, -0.012 * flick * uPower);
    float a = texture2D(uMaps, uv).b * (0.55 + 0.75 * flick) * uPower;
    a *= smoothstep(uReveal * 1.1, uReveal * 1.1 - 0.15, vUv.y);
    vec3 col = mix(uA, uB, smoothstep(0.3, 0.9, vUv.y + flick * 0.2));
    gl_FragColor = vec4(col * a, a);
  }
`;

const flatVert = /* glsl */ `
  uniform sampler2D uMaps;
  uniform float uDepth;
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const speedVert = /* glsl */ `
  varying vec2 vP;
  void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;
const speedFrag = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform vec2 uCenter;
  uniform float uAspect;
  varying vec2 vP;
  float hash(float n){ return fract(sin(n) * 43758.5453); }
  void main(){
    vec2 d = vP - uCenter; d.x *= uAspect;
    float ang = atan(d.y, d.x);
    float r = length(d);
    float k = floor(ang * 70.0);
    float h = hash(k + floor(uTime * 14.0) * 7.0);
    float thin = smoothstep(0.5, 0.0, abs(fract(ang * 70.0) - 0.5) * (3.0 + h * 6.0) );
    float line = step(0.55, h) * thin;
    float inner = mix(1.2, 0.38, clamp(uSpeed, 0.0, 1.0)) + h * 0.3;
    float a = line * smoothstep(inner, inner + 0.35, r) * clamp(uSpeed, 0.0, 1.0);
    gl_FragColor = vec4(vec3(0.8, 0.95, 1.0) * a, a * 0.85);
  }
`;

const floorVert = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
`;
const floorFrag = /* glsl */ `
  uniform float uTime;
  uniform vec3 uA;
  uniform vec3 uB;
  varying vec2 vUv;
  float line(float x, float w){ float f = abs(fract(x) - 0.5); return smoothstep(w, 0.0, 0.5 - f); }
  void main(){
    vec2 p = (vUv - 0.5) * 40.0;
    p.y += uTime * 0.35;
    float g = max(line(p.x, 0.04), line(p.y, 0.04));
    float d = length(vUv - 0.5) * 2.0;
    float fade = smoothstep(1.0, 0.05, d);
    float pool = smoothstep(0.16, 0.0, d) * 0.55;
    vec3 col = mix(uA, uB, vUv.x) * (g * 0.55 + pool);
    gl_FragColor = vec4(col * fade, (g * 0.5 + pool) * fade);
  }
`;

function panelTexture(title: string, kind: number): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const g = c.getContext('2d')!;
  g.fillStyle = 'rgba(20,60,140,0.35)';
  g.fillRect(0, 0, 256, 160);
  g.strokeStyle = 'rgba(120,200,255,0.9)';
  g.lineWidth = 2;
  g.strokeRect(3, 3, 250, 154);
  g.fillStyle = '#9fe6ff';
  g.font = '600 18px ui-monospace, Menlo, Consolas, monospace';
  g.fillText(title, 16, 32);
  g.fillStyle = 'rgba(159,230,255,0.85)';
  if (kind === 0) {
    [40, 62, 34, 80, 56].forEach((h, i) => g.fillRect(20 + i * 30, 140 - h, 18, h));
  } else if (kind === 1) {
    for (let i = 0; i < 5; i++) {
      g.fillRect(20, 52 + i * 20, 8, 8);
      g.fillRect(36, 54 + i * 20, 80 + ((i * 53) % 110), 4);
    }
  } else if (kind === 2) {
    g.beginPath();
    g.moveTo(20, 130);
    [110, 118, 84, 96, 60, 72, 50].forEach((y, i) => g.lineTo(40 + i * 30, y));
    g.strokeStyle = '#9fe6ff';
    g.lineWidth = 3;
    g.stroke();
  } else {
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.arc(50 + (i % 3) * 70, 75 + Math.floor(i / 3) * 45, 9, 0, Math.PI * 2);
      g.fill();
    }
    g.fillRect(50, 74, 140, 2);
    g.fillRect(50, 119, 140, 2);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function glowTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.35, 'rgba(255,255,255,0.35)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

function loadTex(loader: TextureLoader, url: string): Promise<Texture> {
  return new Promise((res, rej) => loader.load(url, res, undefined, rej));
}

export async function mountHero(canvas: HTMLCanvasElement, opts: HeroOptions): Promise<() => void> {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1 : 1.25));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 60);

  const loader = new TextureLoader();
  const B = import.meta.env.BASE_URL;
  const [colorTex, mapsTex, colorB, mapsB] = await Promise.all([
    loadTex(loader, `${B}hero/mascot.webp`),
    loadTex(loader, `${B}hero/mascot-maps.png`),
    loadTex(loader, `${B}hero/present.webp`),
    loadTex(loader, `${B}hero/present-maps.png`),
  ]);
  colorTex.colorSpace = SRGBColorSpace;
  colorB.colorSpace = SRGBColorSpace;

  const disposables: { dispose: () => void }[] = [colorTex, mapsTex, colorB, mapsB];

  // Mascot poses: full-body stance, then the "presenting a brief" pose on scroll.
  const rig = new Group();
  scene.add(rig);
  const makeFigure = (color: Texture, maps: Texture, px: [number, number], h: number, y0: number, fadeBottom: number) => {
    const w = h * (px[0] / px[1]);
    const geo = new PlaneGeometry(w, h, small ? 70 : 110, small ? 190 : 300);
    geo.translate(0, h / 2 + y0, 0);
    const mat = new ShaderMaterial({
      vertexShader: mascotVert,
      fragmentShader: mascotFrag,
      uniforms: {
        uColor: { value: color },
        uMaps: { value: maps },
        uTexel: { value: new Vector2(1 / px[0], 1 / px[1]) },
        uDepth: { value: 0.26 },
        uTime: { value: 0 },
        uReveal: { value: 0 },
        uRim: { value: CYAN.clone().multiplyScalar(0.9) },
        uGlow: { value: CYAN },
        uLight: { value: new Vector2(-0.4, 0.5) },
        uFadeBottom: { value: fadeBottom },
        uFlash: { value: 0 },
      },
    });
    const mesh = new Mesh(geo, mat);
    // flat aura plane slightly behind: the anime "power-up" outline
    const agw = w * 1.0;
    const ageo = new PlaneGeometry(agw, h, 1, 1);
    ageo.translate(0, h / 2 + y0, -0.02);
    const amat = new ShaderMaterial({
      vertexShader: flatVert,
      fragmentShader: auraFrag,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { uMaps: { value: maps }, uTime: { value: 0 }, uPower: { value: 1 }, uReveal: { value: 0 }, uA: { value: CYAN }, uB: { value: VIOLET } },
    });
    const aura = new Mesh(ageo, amat);
    const g = new Group();
    g.add(aura, mesh);
    rig.add(g);
    disposables.push(geo, mat, ageo, amat);
    return { g, mat, amat };
  };
  const poseA = makeFigure(colorTex, mapsTex, [540, 1500], 3, 0, 0);
  const poseB = makeFigure(colorB, mapsB, [656, 800], 2.1, 0.75, 0.14);
  poseB.g.visible = false;

  // Speed lines (screen-space), the anime impact frame
  const speedMat = new ShaderMaterial({
    vertexShader: speedVert,
    fragmentShader: speedFrag,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uSpeed: { value: 0 }, uCenter: { value: new Vector2(0, 0.1) }, uAspect: { value: 1 } },
  });
  const speed = new Mesh(new PlaneGeometry(2, 2), speedMat);
  speed.frustumCulled = false;
  speed.renderOrder = 10;
  scene.add(speed);
  disposables.push(speedMat, speed.geometry);

  // Tap shockwave
  const shockMat = new MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0, blending: AdditiveBlending, side: DoubleSide, depthWrite: false });
  const shock = new Mesh(new RingGeometry(0.9, 1.0, 96), shockMat);
  shock.rotation.x = -Math.PI / 2;
  shock.position.y = 0.03;
  scene.add(shock);
  disposables.push(shockMat, shock.geometry);
  let shockT = 1;
  let burst = opts.reducedMotion ? 0 : 1.1; // intro impact
  let flash = 0;

  // Aura behind the figure
  const glowTex = glowTexture();
  const auraMat = new MeshBasicMaterial({ map: glowTex, color: BLUE, transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false });
  const aura = new Mesh(new PlaneGeometry(3.4, 4.2), auraMat);
  aura.position.set(0, 1.7, -0.6);
  scene.add(aura);
  const aura2Mat = auraMat.clone();
  aura2Mat.color = VIOLET.clone();
  aura2Mat.opacity = 0.35;
  const aura2 = new Mesh(new PlaneGeometry(2.6, 2.6), aura2Mat);
  aura2.position.set(0.6, 2.4, -0.9);
  scene.add(aura2);
  disposables.push(glowTex, auraMat, aura2Mat, aura.geometry, aura2.geometry);

  // Floor grid
  const floorMat = new ShaderMaterial({
    vertexShader: floorVert,
    fragmentShader: floorFrag,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uA: { value: BLUE }, uB: { value: VIOLET } },
  });
  const floor = new Mesh(new PlaneGeometry(24, 24), floorMat);
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  disposables.push(floorMat, floor.geometry);

  // Rings at the feet
  const rings: Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const rm = new MeshBasicMaterial({ color: i === 1 ? VIOLET : CYAN, transparent: true, opacity: 0.5 - i * 0.12, blending: AdditiveBlending, side: DoubleSide, depthWrite: false });
    const r = new Mesh(new RingGeometry(0.62 + i * 0.28, 0.64 + i * 0.28, 96, 1, 0, Math.PI * (1.2 + i * 0.3)), rm);
    r.rotation.x = -Math.PI / 2;
    r.position.y = 0.01 + i * 0.002;
    scene.add(r);
    rings.push(r);
    disposables.push(rm, r.geometry);
  }

  // Holo panels, one per offer
  const titles = ['ACCOUNT BRIEF', 'COMPANY BRAIN', 'REG WATCH', 'API DIFF'];
  const panels = titles.map((t, i) => {
    const tex = panelTexture(t, i);
    const pm = new MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.9, blending: AdditiveBlending, side: DoubleSide, depthWrite: false });
    const m = new Mesh(new PlaneGeometry(0.8, 0.5), pm);
    scene.add(m);
    disposables.push(tex, pm, m.geometry);
    return m;
  });

  // Dust
  const N = small ? 220 : 480;
  const pos = new Float32Array(N * 3);
  const seed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 9;
    pos[i * 3 + 1] = Math.random() * 5;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
    seed[i] = Math.random();
  }
  const dustGeo = new BufferGeometry();
  dustGeo.setAttribute('position', new BufferAttribute(pos, 3));
  dustGeo.setAttribute('seed', new BufferAttribute(seed, 1));
  const dustMat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPx: { value: renderer.getPixelRatio() } },
    vertexShader: /* glsl */ `
      attribute float seed; uniform float uTime; uniform float uPx; varying float vA;
      void main(){
        vec3 p = position; p.y = mod(p.y + uTime * (0.08 + seed * 0.12), 5.0);
        p.x += sin(uTime * 0.3 + seed * 20.0) * 0.15;
        vec4 mv = modelViewMatrix * vec4(p,1.0);
        gl_PointSize = (2.0 + seed * 3.0) * uPx * (4.0 / -mv.z);
        vA = (0.25 + seed * 0.6) * smoothstep(0.0, 0.6, p.y) * smoothstep(5.0, 3.8, p.y);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(0.55, 0.85, 1.0, vA * smoothstep(0.5, 0.0, d)); }`,
  });
  const dust = new Points(dustGeo, dustMat);
  scene.add(dust);
  disposables.push(dustGeo, dustMat);

  // Interaction
  const pointer = new Vector2();
  const eased = new Vector2();
  const onPointer = (e: PointerEvent) => {
    pointer.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  };
  const onTap = () => {
    shockT = 0;
    burst = Math.max(burst, 0.9);
    flash = 0.5;
  };
  if (!opts.reducedMotion) {
    window.addEventListener('pointermove', onPointer, { passive: true });
    canvas.addEventListener('pointerdown', onTap);
  }

  const resize = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const clock = new Clock();
  let raf = 0;
  let visible = true;
  let revealT = 0;
  let pose: 'A' | 'B' = 'A';
  let swapT = 1; // 0..1 progress of the current pose build-in
  let lastS = 0;
  if (opts.reducedMotion) {
    poseA.mat.uniforms.uReveal.value = 1;
    poseA.amat.uniforms.uReveal.value = 1;
  }

  const render = (dt: number, t: number) => {
    const s = opts.getScroll();
    eased.lerp(pointer, Math.min(1, dt * 3));

    const vel = Math.abs(s - lastS) / Math.max(dt, 0.001);
    lastS = s;

    if (!opts.reducedMotion) {
      revealT = Math.min(1, revealT + dt / 1.6);
      // pose swap with an impact frame
      const want = s > 0.16 ? 'B' : 'A';
      if (want !== pose && revealT >= 1) {
        pose = want;
        swapT = 0;
        burst = Math.max(burst, 1);
        flash = 0.85;
      }
      swapT = Math.min(1, swapT + dt / 0.55);
      const inn = pose === 'A' ? poseA : poseB;
      const out = pose === 'A' ? poseB : poseA;
      const k = pose === 'A' && swapT >= 1 ? 1 - Math.pow(1 - revealT, 3) : 1 - Math.pow(1 - swapT, 3);
      inn.g.visible = true;
      inn.mat.uniforms.uReveal.value = k;
      inn.amat.uniforms.uReveal.value = k;
      out.mat.uniforms.uReveal.value = 1 - k;
      out.amat.uniforms.uReveal.value = 1 - k;
      out.g.visible = k < 1;
      burst = Math.max(0, burst - dt * 1.0) + Math.min(0.5, vel * 0.25) * dt * 6;
      flash = Math.max(0, flash - dt * 3.5);
      shockT = Math.min(1, shockT + dt / 0.9);
    }
    for (const f of [poseA, poseB]) {
      f.mat.uniforms.uTime.value = t;
      f.mat.uniforms.uFlash.value = flash;
      f.amat.uniforms.uTime.value = t;
      f.amat.uniforms.uPower.value = 0.9 + 0.35 * Math.sin(t * 1.7) + burst * 1.2 + flash;
    }
    speedMat.uniforms.uTime.value = t;
    speedMat.uniforms.uSpeed.value = Math.min(1, burst);
    speedMat.uniforms.uAspect.value = camera.aspect;
    shock.scale.setScalar(0.6 + shockT * 4.5);
    shockMat.opacity = (1 - shockT) * 0.9;
    floorMat.uniforms.uTime.value = t;
    dustMat.uniforms.uTime.value = t;

    // scroll: turn and step back; pointer: subtle look
    rig.rotation.y = eased.x * 0.32 + Math.sin(t * 0.5) * 0.05 + s * 0.55;
    rig.position.y = Math.sin(t * 1.1) * 0.03;
    for (const f of [poseA, poseB]) f.mat.uniforms.uLight.value.set(-0.4 - eased.x * 0.6, 0.5 - eased.y * 0.4);

    const aspect = camera.aspect;
    const dist = aspect < 0.8 ? 7.4 : 6.4;
    // follow the canvas as it scrolls up so the figure stays on screen
    camera.position.set(eased.x * 0.35, 1.55 - eased.y * 0.2 + s * 2.9, dist + s * 1.1);
    camera.lookAt(0, 1.45 + s * 2.7, 0);

    rings.forEach((r, i) => (r.rotation.z = t * (0.4 - i * 0.22)));
    panels.forEach((p, i) => {
      const a = t * 0.35 + (i / panels.length) * Math.PI * 2;
      const rad = 1.25 + s * 0.9;
      p.position.set(Math.cos(a) * rad, 1.2 + s * 2.4 + i * 0.42 + Math.sin(t + i) * 0.06, Math.sin(a) * rad * 0.7);
      p.lookAt(camera.position);
      (p.material as MeshBasicMaterial).opacity = 0.85 * (0.55 + 0.45 * Math.max(0, Math.sin(a) * -1 + 0.4)) * (1 - s * 0.6);
    });
    renderer.render(scene, camera);
  };

  // Idle (no scroll or pointer for 1.5 s, no pose change running): 30 fps is plenty for the
  // breathing loop. Any input brings it straight back to full rate.
  let lastActive = performance.now();
  let skip = false;
  const wake = () => { lastActive = performance.now(); };
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('pointermove', wake, { passive: true });
  let slow = 0;
  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    const idle = performance.now() - lastActive > 1500 && swapT >= 1 && revealT >= 1;
    skip = idle && !skip;
    if (skip) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    // drop the hero to 1x pixels if it keeps running slow
    slow = slow * 0.95 + (dt > 1 / 40 && !idle ? 0.05 : 0);
    if (slow > 0.6 && renderer.getPixelRatio() > 1) {
      renderer.setPixelRatio(1);
      resize();
      slow = 0;
    }
    render(dt, clock.elapsedTime);
  };

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) clock.getDelta();
  });
  io.observe(canvas);

  if (opts.reducedMotion) {
    render(0, 1.2);
    const onRe = () => render(0, 1.2);
    ro.disconnect();
    const ro2 = new ResizeObserver(() => {
      resize();
      onRe();
    });
    ro2.observe(canvas);
    return () => {
      ro2.disconnect();
      io.disconnect();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }

  loop();
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('scroll', wake);
    window.removeEventListener('pointermove', wake);
    window.removeEventListener('pointermove', onPointer);
    canvas.removeEventListener('pointerdown', onTap);
    ro.disconnect();
    io.disconnect();
    disposables.forEach((d) => d.dispose());
    renderer.dispose();
  };
}
