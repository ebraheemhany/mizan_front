// The hero's roll-up shop shutter, in real 3D (three.js).
//
// The shutter is a stack of corrugated galvanised slats with the shop's name painted across
// them. Scrolling winds it up around a coil at the top: each slat follows the path (straight
// down the shop front, then around the coil) and is laid along the chord between its two
// edges, so the painted letters bend over the coil like the real thing. The camera is set so
// one world unit is one CSS pixel on the shutter's plane, which lets the HTML plate bolted to
// it (headline + button) move in step with the slats.
import {
  ACESFilmicToneMapping,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  RepeatWrapping,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type ShutterPaint = {
  /** Painted large across the shutter: the shop's name. */
  word: string;
  /** Painted small under it. */
  line: string;
  rtl: boolean;
  /** Pixels from the canvas top to the top of the headline plate: the paint stays above it. */
  paintBottom: () => number;
  /** Two columns (the name beside the plate) instead of stacked. */
  split: () => boolean;
  /** Bare zinc, nothing painted on it (the closing section's shutter). */
  plain?: boolean;
  /** Evening: a dim blue sky, and warm shop light from inside hitting the lower slats. */
  night?: boolean;
};

export type ShutterLayout = {
  /** Pixels the shutter travels until it is fully wound up. */
  travel: number;
  /** Pixels from the canvas top to where the slats start bending over the coil. */
  coilBottom: number;
};

export type Shutter = {
  layout(): ShutterLayout;
  resize(width: number, height: number): void;
  /** progress 0 (closed) → 1 (open); pointer −1..1; time in ms since the scene started. */
  render(progress: number, pointerX: number, pointerY: number, time: number): void;
  dispose(): void;
};

/** Same as the CSS rail (.shutter-rail) so the HTML layer lines up with it. */
export const RAIL_HEIGHT = 30;
const SLAT_TARGET = 46;
const FOV = 30;
const COBALT = '#1f47a3';
const SIGN_YELLOW = '#f2b826';
const INK = '#0e1830';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/** Small seeded random, so the zinc pattern is the same on every visit. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The slat's cross-section (0 = top hinge, 1 = bottom hinge): a convex face with a rib. */
function profile(t: number) {
  const face = Math.pow(Math.sin(Math.PI * clamp(t, 0, 1)), 0.62);
  const rib = 0.32 * Math.exp(-(((t - 0.5) / 0.05) ** 2));
  return face - rib - 0.1;
}

function slatGeometry(width: number, height: number, depth: number, vTop: number, vBottom: number) {
  const SEG = 24;
  const positions = new Float32Array((SEG + 1) * 2 * 3);
  const normals = new Float32Array((SEG + 1) * 2 * 3);
  const uvs = new Float32Array((SEG + 1) * 2 * 2);
  const index: number[] = [];
  const e = 0.004;
  for (let j = 0; j <= SEG; j++) {
    const t = j / SEG;
    const z = profile(t) * depth;
    // dz/dt, kept finite at the hinges (they read as the dark joint between slats)
    const dz = clamp(((profile(t + e) - profile(t - e)) / (2 * e)) * depth, -height * 2.2, height * 2.2);
    const len = Math.hypot(dz, height);
    for (let k = 0; k < 2; k++) {
      const o = j * 2 + k;
      positions.set([(k === 0 ? -0.5 : 0.5) * width, -t * height, z], o * 3);
      normals.set([0, dz / len, height / len], o * 3);
      uvs.set([k, vTop + (vBottom - vTop) * t], o * 2);
    }
    if (j < SEG) {
      const a = j * 2;
      index.push(a, a + 2, a + 3, a, a + 3, a + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(positions, 3));
  g.setAttribute('normal', new BufferAttribute(normals, 3));
  g.setAttribute('uv', new BufferAttribute(uvs, 2));
  g.setIndex(index);
  return g;
}

function fontFamily(el: Element, variable: string, fallback: string) {
  const value = getComputedStyle(el).getPropertyValue(variable).trim();
  return value || fallback;
}

async function fontsReady(fonts: string[], text: string) {
  if (!('fonts' in document)) return;
  await Promise.race([
    Promise.all(fonts.map((f) => document.fonts.load(f, text).catch(() => []))),
    new Promise((resolve) => setTimeout(resolve, 2500)),
  ]);
}

/**
 * Paints the closed shutter: zinc spangle, rain streaks, grime at the bottom, then the
 * name in cobalt enamel paint with a yellow swash, worn like hand lettering. The second
 * canvas holds roughness (green) and metalness (blue): paint is matte, zinc is metal.
 */
function paintShutter(
  width: number,
  height: number,
  paint: ShutterPaint,
  display: string,
  body: string,
  avail: number,
) {
  const maxW = 2048;
  let cw = Math.min(maxW, Math.round(width * Math.min(window.devicePixelRatio || 1, 1.5)));
  let ch = Math.round((cw * height) / width);
  if (ch > 4096) {
    cw = Math.round((cw * 4096) / ch);
    ch = 4096;
  }
  const k = cw / width; // canvas px per CSS px

  const color = document.createElement('canvas');
  color.width = cw;
  color.height = ch;
  const g = color.getContext('2d')!;
  const rm = document.createElement('canvas');
  rm.width = cw;
  rm.height = ch;
  const r = rm.getContext('2d')!;

  const rand = seeded(11);

  // Galvanised zinc
  g.fillStyle = '#c3cad2';
  g.fillRect(0, 0, cw, ch);
  const spangles = Math.round((cw * ch) / (5200 * k * k));
  for (let i = 0; i < spangles; i++) {
    const x = rand() * cw;
    const y = rand() * ch;
    const rad = (14 + rand() * 38) * k;
    const shade = 176 + Math.floor(rand() * 44);
    g.fillStyle = `rgba(${shade - 8},${shade},${shade + 9},${0.12 + rand() * 0.14})`;
    g.beginPath();
    const sides = 5 + Math.floor(rand() * 3);
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2 + rand() * 0.5;
      const rr = rad * (0.6 + rand() * 0.5);
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr;
      if (s === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
  }
  // Rain streaks from the top
  for (let i = 0; i < cw / (7 * k); i++) {
    const x = rand() * cw;
    const top = rand() * ch * 0.35;
    const len = ch * (0.25 + rand() * 0.6);
    const grad = g.createLinearGradient(0, top, 0, top + len);
    grad.addColorStop(0, 'rgba(70,80,96,0)');
    grad.addColorStop(0.3, `rgba(70,80,96,${0.04 + rand() * 0.06})`);
    grad.addColorStop(1, 'rgba(70,80,96,0)');
    g.fillStyle = grad;
    g.fillRect(x, top, (0.8 + rand() * 2.2) * k, len);
  }
  // Street grime near the bottom
  const grime = g.createLinearGradient(0, ch * 0.72, 0, ch);
  grime.addColorStop(0, 'rgba(58,52,46,0)');
  grime.addColorStop(1, 'rgba(58,52,46,0.24)');
  g.fillStyle = grime;
  g.fillRect(0, ch * 0.72, cw, ch * 0.28);

  // Metal: roughness 0.42, metalness 0.8
  r.fillStyle = 'rgb(0,107,204)';
  r.fillRect(0, 0, cw, ch);
  if (paint.plain) return { color, rm };

  // ---- The painted name, on its own layer so it can be worn without touching the zinc
  const layer = document.createElement('canvas');
  layer.width = cw;
  layer.height = ch;
  const p = layer.getContext('2d')!;
  // Wide screens: two columns, the name centred in the reading-start half and vertically
  // centred on the shutter (the plate takes the other half, on the same middle line).
  // Narrow screens: name, swash and line stacked and centred above the plate (`avail` =
  // CSS px from the top of the slats to the plate).
  const split = paint.split();
  const room = split ? ch : Math.max(avail, 150) * k;
  let size = Math.min(room / (split ? 1.5 : 1.38), ch * (split ? 0.4 : 0.5));
  p.font = `400 ${size}px ${display}`;
  p.direction = paint.rtl ? 'rtl' : 'ltr';
  const maxWord = cw * (split ? 0.4 : 0.86);
  const measured = p.measureText(paint.word).width;
  if (measured > maxWord) size *= maxWord / measured;
  p.font = `400 ${size}px ${display}`;
  const wordW = p.measureText(paint.word).width;

  const wordAscent = p.measureText(paint.word).actualBoundingBoxAscent || size * 0.8;

  // The line's size first (never wider than its column), so the whole block can be measured
  let lineSize = Math.max(size * 0.15, 14 * k);
  p.font = `800 ${lineSize}px ${body}`;
  const maxLine = cw * (split ? 0.42 : 0.84);
  const lineW = p.measureText(paint.line).width;
  if (lineW > maxLine) lineSize *= maxLine / lineW;
  p.font = `800 ${lineSize}px ${body}`;
  const lineDescent = p.measureText(paint.line).actualBoundingBoxDescent || lineSize * 0.3;

  // Measured from the word's baseline: inked top (ascent) to the line's inked bottom
  const swOffset = size * 0.16;
  const swH = Math.max(size * 0.085, 9 * k);
  const lineOffset = swOffset + swH + lineSize * 1.6;
  const blockH = wordAscent + lineOffset + lineDescent;
  const centerX = split ? cw * (paint.rtl ? 0.74 : 0.26) : cw / 2;
  const startX = centerX - wordW / 2;
  const baseY = Math.max(10 * k, (room - blockH) / 2) + wordAscent;
  p.font = `400 ${size}px ${display}`;

  // Yellow swash under the word, a single loaded-brush stroke
  const swY = baseY + swOffset;
  const x0 = startX - size * 0.04;
  const x1 = startX + wordW * 0.98;
  p.fillStyle = SIGN_YELLOW;
  p.beginPath();
  p.moveTo(x0, swY + swH * 0.35);
  p.bezierCurveTo(x0 + (x1 - x0) * 0.3, swY - swH * 0.4, x0 + (x1 - x0) * 0.7, swY + swH * 0.1, x1, swY - swH * 0.2);
  p.lineTo(x1 - swH * 0.3, swY + swH * 0.55);
  p.bezierCurveTo(x0 + (x1 - x0) * 0.7, swY + swH * 0.9, x0 + (x1 - x0) * 0.3, swY + swH * 0.6, x0 + swH * 0.2, swY + swH * 1.05);
  p.closePath();
  p.fill();

  // The word: two passes, the second a hair offset, like paint laid on twice
  p.textBaseline = 'alphabetic';
  p.fillStyle = COBALT;
  p.save();
  if (paint.rtl) p.direction = 'rtl';
  p.textAlign = paint.rtl ? 'right' : 'left';
  const anchorX = paint.rtl ? startX + wordW : startX;
  p.fillText(paint.word, anchorX, baseY);
  p.globalAlpha = 0.35;
  p.fillText(paint.word, anchorX + 1.2 * k, baseY - 0.8 * k);
  p.restore();

  // The small painted line, centred under the swash
  p.font = `800 ${lineSize}px ${body}`;
  p.fillStyle = INK;
  p.direction = paint.rtl ? 'rtl' : 'ltr';
  p.textAlign = 'center';
  p.fillText(paint.line, centerX, baseY + lineOffset);

  // Wear: specks and a few scuffs taken out of the paint
  p.globalCompositeOperation = 'destination-out';
  const specks = Math.round((cw * ch) / (900 * k * k));
  for (let i = 0; i < specks; i++) {
    p.globalAlpha = 0.25 + rand() * 0.75;
    const s = (0.6 + rand() * 2.4) * k;
    p.fillRect(rand() * cw, rand() * ch, s, s * (0.6 + rand()));
  }
  for (let i = 0; i < 26; i++) {
    p.globalAlpha = 0.5;
    const sx = rand() * cw;
    const sy = rand() * ch;
    p.fillRect(sx, sy, (20 + rand() * 90) * k, (0.8 + rand() * 1.2) * k);
  }
  p.globalCompositeOperation = 'source-over';
  p.globalAlpha = 1;

  g.drawImage(layer, 0, 0);

  // Paint is matte enamel: roughness ~0.72, metalness ~0.06
  const mask = document.createElement('canvas');
  mask.width = cw;
  mask.height = ch;
  const m = mask.getContext('2d')!;
  m.drawImage(layer, 0, 0);
  m.globalCompositeOperation = 'source-in';
  m.fillStyle = 'rgb(0,184,16)';
  m.fillRect(0, 0, cw, ch);
  r.drawImage(mask, 0, 0);

  return { color, rm };
}

function coilTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 4;
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 64, 0);
  grad.addColorStop(0, '#5f6874');
  grad.addColorStop(0.18, '#cfd5dc');
  grad.addColorStop(0.45, '#eef1f4');
  grad.addColorStop(0.8, '#9aa3ae');
  grad.addColorStop(1, '#5f6874');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 4);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  t.wrapT = RepeatWrapping;
  return t;
}

export async function createShutter(canvas: HTMLCanvasElement, paint: ShutterPaint): Promise<Shutter> {
  const display = fontFamily(canvas, '--font-rakkas', 'serif');
  const body = fontFamily(canvas, '--font-cairo', 'sans-serif');
  await fontsReady([`400 120px ${display}`, `800 24px ${body}`], paint.word + paint.line);

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = paint.night ? 0.18 : 0.42;

  const camera = new PerspectiveCamera(FOV, 1, 1, 10000);
  const sky = new HemisphereLight(paint.night ? 0x8fa6e8 : 0xe2eaff, paint.night ? 0x0b1328 : 0x262a33, 0.5);
  const sun = new DirectionalLight(paint.night ? 0xa9bcff : 0xffe9c8, 0);
  scene.add(sky, sun, sun.target);
  // At night the shop is still lit inside: warm light from under the shutter
  const shopLight = new PointLight(0xffb15e, paint.night ? 2.4 : 0, 0, 0);
  scene.add(shopLight);

  const zincMat = new MeshStandardMaterial({ roughness: 1, metalness: 1 });
  const railMat = paint.night
    ? new MeshStandardMaterial({ color: 0x6a7382, metalness: 0.45, roughness: 0.5 })
    : new MeshStandardMaterial({ color: 0x29303c, metalness: 0.72, roughness: 0.36 });
  const coilTex = coilTexture();
  const coilMat = new MeshStandardMaterial({ map: coilTex, metalness: 0.78, roughness: 0.4 });

  const group = new Group();
  scene.add(group);

  let width = 0;
  let height = 0;
  let distance = 1;
  let slatH = SLAT_TARGET;
  let shutterLen = 0;
  let yTop = 0;
  let r0 = 30;
  let r1 = 56;
  let slats: Mesh[] = [];
  let rail: Mesh | null = null;
  let coil: Mesh | null = null;
  let paintTex: CanvasTexture | null = null;
  let rmTex: CanvasTexture | null = null;

  const travel = () => shutterLen + RAIL_HEIGHT + r1 * 2.2;

  function clearMeshes() {
    for (const s of slats) {
      s.geometry.dispose();
      group.remove(s);
    }
    slats = [];
    if (rail) {
      rail.geometry.dispose();
      group.remove(rail);
      rail = null;
    }
    if (coil) {
      coil.geometry.dispose();
      group.remove(coil);
      coil = null;
    }
    paintTex?.dispose();
    rmTex?.dispose();
  }

  function build(w: number, h: number) {
    width = w;
    height = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    distance = h / 2 / Math.tan(((FOV / 2) * Math.PI) / 180);
    camera.position.set(0, 0, distance);
    camera.near = distance * 0.2;
    camera.far = distance * 3;
    camera.updateProjectionMatrix();
    camera.lookAt(0, 0, 0);

    clearMeshes();
    r0 = clamp(h * 0.034, 22, 36);
    r1 = r0 * 1.85;
    yTop = h / 2 - r0 * 0.7;
    shutterLen = yTop + h / 2 - RAIL_HEIGHT;
    const n = Math.max(6, Math.round(shutterLen / SLAT_TARGET));
    slatH = shutterLen / n;
    const depth = slatH * 0.25;
    const span = w * 1.04;

    // Room above the plate, measured from where the slats start (just under the coil)
    const avail = paint.paintBottom() - (h / 2 - yTop) - 24;
    const { color, rm } = paintShutter(span, shutterLen, paint, display, body, avail);
    paintTex = new CanvasTexture(color);
    paintTex.colorSpace = SRGBColorSpace;
    paintTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    rmTex = new CanvasTexture(rm);
    zincMat.map = paintTex;
    zincMat.roughnessMap = rmTex;
    zincMat.metalnessMap = rmTex;
    zincMat.needsUpdate = true;

    for (let i = 0; i < n; i++) {
      const geo = slatGeometry(span, slatH * 1.004, depth, 1 - i / n, 1 - (i + 1) / n);
      const mesh = new Mesh(geo, zincMat);
      group.add(mesh);
      slats.push(mesh);
    }
    const railGeo = new BoxGeometry(span, RAIL_HEIGHT, 16);
    railGeo.translate(0, -RAIL_HEIGHT / 2, 4);
    rail = new Mesh(railGeo, railMat);
    group.add(rail);

    const coilGeo = new CylinderGeometry(1, 1, span, 72, 1, true);
    coilGeo.rotateZ(Math.PI / 2);
    coil = new Mesh(coilGeo, coilMat);
    group.add(coil);
  }

  /** Where the path is at distance s below the coil's front (s < 0: wound around the coil). */
  function pathPoint(s: number, radius: number): [number, number, number] {
    if (s >= 0) return [yTop - s, 0, 0];
    const th = -s / radius;
    return [yTop + radius * Math.sin(th), -radius + radius * Math.cos(th), th];
  }

  function place(mesh: Mesh, s: number, len: number, radius: number) {
    const [y0, z0, th] = pathPoint(s, radius);
    if (th > Math.PI * 0.8) {
      mesh.visible = false;
      return;
    }
    const [y1, z1] = pathPoint(s + len, radius);
    mesh.visible = true;
    mesh.position.set(0, y0, z0);
    mesh.rotation.x = Math.atan2(-(z1 - z0), -(y1 - y0));
  }

  function render(progress: number, pointerX: number, pointerY: number, time: number) {
    if (!rail || !coil) return;
    const p = clamp(progress, 0, 1);
    const offset = p * travel();
    const radius = r0 + (r1 - r0) * p;

    slats.forEach((mesh, i) => place(mesh, i * slatH - offset, slatH, radius));
    place(rail, slats.length * slatH - offset, RAIL_HEIGHT, radius);

    coil.position.set(0, yTop, -radius);
    coil.scale.set(1, radius * 0.97, radius * 0.97);
    coil.rotation.x = offset / radius;
    coilTex.repeat.set((Math.PI * 2 * radius) / slatH, 1);

    if (paint.night) {
      // Evening: a faint blue sky from above, the shop's warm light from below the rail
      sun.intensity = 0.55;
      sun.position.set((-0.6 + pointerX * 0.3) * distance, 1.6 * distance, 0.7 * distance);
      sky.intensity = 0.22;
      const railY = yTop - (slats.length * slatH - offset) - RAIL_HEIGHT;
      shopLight.position.set(pointerX * width * 0.2, railY - 60, 120);
    } else {
      // Dawn: the low sun swings in across the ridges, then follows the pointer a little.
      const dawn = easeOutCubic(clamp(time / 1900, 0, 1));
      sun.intensity = 0.4 + 2.9 * dawn;
      const sx = -1.7 + 2.5 * dawn + pointerX * 0.5;
      const sy = 1.9 + pointerY * 0.35;
      sun.position.set(sx * distance, sy * distance, 0.62 * distance);
      sky.intensity = 0.32 + 0.16 * dawn;
    }

    renderer.render(scene, camera);
  }

  function layout(): ShutterLayout {
    return { travel: travel(), coilBottom: height / 2 - yTop };
  }

  function resize(w: number, h: number) {
    if (Math.abs(w - width) < 1 && Math.abs(h - height) < 1) return;
    build(w, h);
  }

  function dispose() {
    clearMeshes();
    zincMat.dispose();
    railMat.dispose();
    coilMat.dispose();
    coilTex.dispose();
    env.dispose();
    pmrem.dispose();
    renderer.dispose();
  }

  const rect = canvas.getBoundingClientRect();
  build(Math.max(1, Math.round(rect.width)), Math.max(1, Math.round(rect.height)));
  return { layout, resize, render, dispose };
}
