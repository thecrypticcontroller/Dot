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

    vec3 col = c.rgb * (0.72 + 0.5 * diff);
    col += uRim * rim * 0.9;
    col += vec3(0.55, 0.36, 1.0) * side * rim * 0.6;

    float em = texture2D(uMaps, vUv).g;
    float eyes = smoothstep(0.86, 0.9, vUv.y) * smoothstep(0.96, 0.92, vUv.y);
    float pulse = 0.75 + 0.25 * sin(uTime * 2.2) + eyes * 0.6 * (0.5 + 0.5 * sin(uTime * 3.1));
    col += uGlow * em * pulse * (1.2 + eyes * 1.4);
    col += uGlow * scan * 2.2;
    gl_FragColor = vec4(col, 1.0);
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
  const renderer = new WebGLRenderer({ canvas, antialias: !small, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.6));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 60);

  const loader = new TextureLoader();
  const [colorTex, mapsTex] = await Promise.all([loadTex(loader, `${import.meta.env.BASE_URL}hero/mascot.webp`), loadTex(loader, `${import.meta.env.BASE_URL}hero/mascot-maps.png`)]);
  colorTex.colorSpace = SRGBColorSpace;

  const disposables: { dispose: () => void }[] = [colorTex, mapsTex];

  // Mascot
  const H = 3;
  const W = H * (540 / 1500);
  const geo = new PlaneGeometry(W, H, small ? 70 : 110, small ? 190 : 300);
  geo.translate(0, H / 2, 0);
  const mat = new ShaderMaterial({
    vertexShader: mascotVert,
    fragmentShader: mascotFrag,
    uniforms: {
      uColor: { value: colorTex },
      uMaps: { value: mapsTex },
      uTexel: { value: new Vector2(1 / 540, 1 / 1500) },
      uDepth: { value: 0.26 },
      uTime: { value: 0 },
      uReveal: { value: opts.reducedMotion ? 1 : 0 },
      uRim: { value: CYAN.clone().multiplyScalar(0.9) },
      uGlow: { value: CYAN },
      uLight: { value: new Vector2(-0.4, 0.5) },
    },
  });
  const mascot = new Mesh(geo, mat);
  const rig = new Group();
  rig.add(mascot);
  scene.add(rig);
  disposables.push(geo, mat);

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
  if (!opts.reducedMotion) window.addEventListener('pointermove', onPointer, { passive: true });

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

  const render = (dt: number, t: number) => {
    const s = opts.getScroll();
    eased.lerp(pointer, Math.min(1, dt * 3));

    if (!opts.reducedMotion) {
      revealT = Math.min(1, revealT + dt / 1.8);
      mat.uniforms.uReveal.value = 1 - Math.pow(1 - revealT, 3);
    }
    mat.uniforms.uTime.value = t;
    floorMat.uniforms.uTime.value = t;
    dustMat.uniforms.uTime.value = t;

    // scroll: turn and step back; pointer: subtle look
    rig.rotation.y = eased.x * 0.32 + Math.sin(t * 0.5) * 0.05 + s * 0.55;
    rig.position.y = Math.sin(t * 1.1) * 0.03;
    mat.uniforms.uLight.value.set(-0.4 - eased.x * 0.6, 0.5 - eased.y * 0.4);

    const aspect = camera.aspect;
    const dist = aspect < 0.8 ? 7.4 : 6.4;
    camera.position.set(eased.x * 0.35, 1.55 - eased.y * 0.2 + s * 0.6, dist + s * 2.2);
    camera.lookAt(0, 1.45 + s * 0.2, 0);

    rings.forEach((r, i) => (r.rotation.z = t * (0.4 - i * 0.22)));
    panels.forEach((p, i) => {
      const a = t * 0.35 + (i / panels.length) * Math.PI * 2;
      const rad = 1.25 + s * 1.6;
      p.position.set(Math.cos(a) * rad, 1.2 + i * 0.42 + Math.sin(t + i) * 0.06, Math.sin(a) * rad * 0.7);
      p.lookAt(camera.position);
      (p.material as MeshBasicMaterial).opacity = 0.85 * (0.55 + 0.45 * Math.max(0, Math.sin(a) * -1 + 0.4)) * (1 - s * 0.6);
    });
    renderer.render(scene, camera);
  };

  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05);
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
    window.removeEventListener('pointermove', onPointer);
    ro.disconnect();
    io.disconnect();
    disposables.forEach((d) => d.dispose());
    renderer.dispose();
  };
}
