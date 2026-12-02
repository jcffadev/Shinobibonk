import * as THREE from 'three';

const TAU = Math.PI * 2;
const CAP = 32;
const PRIMITIVE_CAP = 512;

type Display = 'blast' | 'trail' | 'wall' | 'rise' | 'coil' | 'slash' | 'bolt' | 'fall' | 'mist' | 'drain' | 'seal';
type Fig = { display: Display; color: string; accent: string; seconds: number; marks: number };
const fig = (display: Display, color: string, accent: string, seconds: number, marks: number): Fig =>
  ({ display, color, accent, seconds, marks });

export const SAGE_TOOL_VISUALS = {
  amuleto: fig('seal', '#eac361', '#fff0af', .85, 6),
  particulas: fig('drain', '#9bdcff', '#f0fcff', .63, 9),
  shakujo: fig('coil', '#bd91ff', '#efe0ff', .69, 6),
  espada: fig('slash', '#ffe2aa', '#fff8e8', .36, 2),
  bashosen: fig('slash', '#d3f4ff', '#fcfeef', .64, 5),
  kokinjo: fig('coil', '#e4a520', '#fff0a0', 1.5, 8),
  benihisago: fig('rise', '#f2884e', '#ffe16d', .88, 8),
  kohaku: fig('mist', '#ac92bd', '#eae2e6', .95, 8),
  shichiseiken: fig('fall', '#e9d88c', '#fff3c5', .57, 4),
  etiqueta: fig('blast', '#ff733a', '#ffcd72', .55, 11),
  'kunai-tres': fig('trail', '#718db3', '#dfedff', .28, 3),
  'hitai-ate': fig('wall', '#648eae', '#ddf3ff', .4, 4),
  cantil: fig('rise', '#57d4a0', '#daffe2', .82, 6),
  zori: fig('trail', '#5ebfdb', '#d9faff', .6, 8),
  corrente: fig('coil', '#56c6f4', '#cafdff', .84, 12),
  'pergaminho-invocacao': fig('fall', '#73934e', '#ffe4ac', .72, 6),
  'mascara-anbu': fig('mist', '#798297', '#eceef2', .84, 10),
  'luvas-ferro': fig('blast', '#8e9ca7', '#ebf3f9', .38, 8),
  'bolsa-ninja': fig('rise', '#b78337', '#ffeb8f', .68, 5),
  'grande-leque': fig('slash', '#7dd3dc', '#e1feff', .68, 7),
  samehada: fig('drain', '#497cc8', '#9edaff', .74, 8),
  kiba: fig('bolt', '#7e91f7', '#f4fdff', .34, 5),
  hiramekarei: fig('slash', '#427ec9', '#93e7ff', .54, 3),
  kabutowari: fig('fall', '#604249', '#ffae5e', .48, 7),
  'oito-trigramas': fig('seal', '#9279d6', '#f0dfff', .8, 8),
  'cajado-rikudo': fig('rise', '#c59241', '#ffe7a5', .76, 9),
  'busca-verdade': fig('trail', '#231e34', '#beafe5', .4, 4),
  'manto-kage': fig('rise', '#589bc9', '#cdf2ff', .78, 10),
  'kunai-hiraishin': fig('bolt', '#ffae35', '#ffffab', .3, 4),
  yata: fig('wall', '#db6047', '#ffdba2', .57, 7),
  totsuka: fig('fall', '#d65444', '#ffe0a2', .74, 5),
  gunbai: fig('seal', '#d05d69', '#ffb398', .56, 5),
  magatama: fig('seal', '#9060c6', '#e9b7ff', .52, 3),
  'manto-kurama': fig('drain', '#fc6728', '#ffdf8d', .64, 9),
} satisfies Record<string, Fig>;

export type SageToolVisual = keyof typeof SAGE_TOOL_VISUALS;
type Area = { radius?: number; target?: THREE.Vector3 };
type Effect = {
  id: SageToolVisual; style: Fig; age: number; color: THREE.Color; accent: THREE.Color;
  from: THREE.Vector3; to: THREE.Vector3; floor: number; radius: number;
};

export function createSageToolFx(scene: THREE.Scene, ground: (x: number, z: number) => number) {
  const root = new THREE.Group();
  root.name = 'ferramentas-do-sabio';
  scene.add(root);

  const paint = new THREE.MeshBasicMaterial({
    transparent: true, opacity: .82, depthWrite: false, side: THREE.DoubleSide,
  });
  const haze = new THREE.MeshBasicMaterial({ transparent: true, opacity: .28, depthWrite: false });
  const geometries = {
    ring: new THREE.RingGeometry(.973, 1, 48).rotateX(-Math.PI / 2),
    arc: new THREE.RingGeometry(.91, 1, 24, 1, -.74, 1.48).rotateX(-Math.PI / 2),
    hex: new THREE.RingGeometry(.88, 1, 6).rotateX(-Math.PI / 2),
    wire: new THREE.CylinderGeometry(.5, .5, 1, 5),
    plate: new THREE.BoxGeometry(1, 1, 1),
    shard: new THREE.OctahedronGeometry(.5),
    coin: new THREE.CylinderGeometry(.5, .5, .16, 12),
    blade: new THREE.ConeGeometry(.5, 1, 4),
    orb: new THREE.IcosahedronGeometry(.5, 1),
    haze: new THREE.IcosahedronGeometry(.5, 2),
  };
  type Primitive = keyof typeof geometries;
  const bins = new Map<Primitive, THREE.InstancedMesh>();
  for (const kind of Object.keys(geometries) as Primitive[]) {
    const mesh = new THREE.InstancedMesh(geometries[kind], kind === 'haze' ? haze : paint, PRIMITIVE_CAP);
    mesh.name = kind;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.count = 0;
    mesh.frustumCulled = false;
    root.add(mesh);
    bins.set(kind, mesh);
  }
  const effects: Effect[] = [];
  const pose = new THREE.Object3D();
  const axis = new THREE.Vector3(0, 1, 0);
  const vector = new THREE.Vector3();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();

  function append(kind: Primitive, color: THREE.Color) {
    const mesh = bins.get(kind)!;
    if (mesh.count >= PRIMITIVE_CAP) return;
    pose.updateMatrix();
    mesh.setMatrixAt(mesh.count, pose.matrix);
    mesh.setColorAt(mesh.count++, color);
  }
  function part(kind: Primitive, x: number, y: number, z: number, sx: number, sy: number, sz: number,
    color: THREE.Color, yaw = 0, pitch = 0, roll = 0) {
    pose.position.set(x, y, z);
    pose.rotation.set(pitch, yaw, roll);
    pose.scale.set(sx, sy, sz);
    append(kind, color);
  }
  function stroke(start: THREE.Vector3, end: THREE.Vector3, width: number, color: THREE.Color) {
    vector.subVectors(end, start);
    const length = vector.length();
    if (length < .003) return;
    pose.position.copy(start).addScaledVector(vector, .5);
    pose.quaternion.setFromUnitVectors(axis, vector.divideScalar(length));
    pose.scale.set(width, length, width);
    append('wire', color);
  }

  function draw(e: Effect) {
    const t = e.age / e.style.seconds;
    const fade = Math.max(.075, 1 - t);
    const f = Math.min(1, t * 4);
    const { x, y, z } = e.to;
    const { radius: r, color, accent, floor, id } = e;
    const { display, marks } = e.style;
    const ring = (radius: number, tone: THREE.Color) =>
      part('ring', x, floor + .09, z, radius, 1, radius, tone);

    if (display === 'trail' || display === 'bolt') {
      if (id === 'zori') {
        for (let i = 0; i < marks; i++) {
          const angle = i * TAU / marks + t * .9, distance = r * (.35 + .6 * t);
          part('plate', x + Math.cos(angle) * distance, floor + .08, z + Math.sin(angle) * distance,
            .14 * fade, .035, .4 * fade, i % 2 ? accent : color, -angle);
        }
        return;
      }
      const heading = Math.atan2(x - e.from.x, z - e.from.z);
      const startY = e.from.y + .34;
      const targetY = y + .17;
      const dark = id === 'busca-verdade';
      const travel = Math.min(1, .76 + t * .74);
      if (display === 'bolt') {
        a.set(e.from.x, startY, e.from.z);
        for (let i = 1; i <= marks; i++) {
          const along = i / marks;
          const bend = i < marks ? Math.sin(i * 9.1 + t * 21) * .53 : 0;
          b.set(THREE.MathUtils.lerp(e.from.x, x, along) + Math.cos(heading) * bend,
            THREE.MathUtils.lerp(startY, targetY, along) + Math.sin(along * Math.PI) * .6,
            THREE.MathUtils.lerp(e.from.z, z, along) - Math.sin(heading) * bend);
          stroke(a, b, .14 * fade, color);
          stroke(a, b, .054 * fade, accent);
          a.copy(b);
        }
      } else {
        a.set(THREE.MathUtils.lerp(e.from.x, x, travel - .23), THREE.MathUtils.lerp(startY, targetY, travel - .23),
          THREE.MathUtils.lerp(e.from.z, z, travel - .23));
        b.set(THREE.MathUtils.lerp(e.from.x, x, travel), THREE.MathUtils.lerp(startY, targetY, travel),
          THREE.MathUtils.lerp(e.from.z, z, travel));
        stroke(a, b, .10 * fade, accent);
        part(dark ? 'orb' : 'blade', b.x, b.y, b.z, dark ? .72 : .23, dark ? .72 : .6,
          dark ? .72 : .21, color, heading, Math.PI / 2);
      }
      part('hex', x, floor + .1, z, .23 + f * .55, 1, .23 + f * .55, accent, t);
      return;
    }

    if (display === 'wall') {
      const yaw = Math.atan2(e.from.x - x, e.from.z - z);
      const width = id === 'yata' ? 2.25 : 1.22;
      const outward = Math.sin(Math.PI * t);
      const centerX = x + Math.sin(yaw) * .72;
      const centerZ = z + Math.cos(yaw) * .72;
      for (let i = 0; i < marks; i++) {
        const fraction = i / (marks - 1) - .5;
        const bend = fraction * width, h = (.56 + (1 - Math.abs(fraction) * 1.3) * outward) * fade;
        part('plate', centerX + Math.cos(yaw) * bend, floor + .89, centerZ - Math.sin(yaw) * bend,
          width / marks + .02, h, .08, i % 2 ? accent : color, yaw + fraction * .58);
      }
      return;
    }

    if (display === 'fall') {
      const falling = Math.max(0, 1 - t * 4);
      const width = id === 'kabutowari' ? .78 : id === 'pergaminho-invocacao' ? 1.05 : .26;
      const height = id === 'totsuka' ? 2.25 : id === 'shichiseiken' ? 1.65 : 1.05;
      const partY = floor + height * .5 + 2 * falling;
      part(id === 'kabutowari' ? 'plate' : id === 'pergaminho-invocacao' ? 'orb' : 'blade',
        x, partY, z, width * fade, height, width * fade, color, t * .6, Math.PI);
      part('hex', x, floor + .10, z, .38 + f * .45, 1, .38 + f * .45, accent, t);
      for (let i = 0; i < marks; i++) {
        const angle = i * TAU / marks, distance = .17 + t * .94;
        part('shard', x + Math.cos(angle) * distance, floor + .14 + Math.sin(t * Math.PI) * .62,
          z + Math.sin(angle) * distance, .12 * fade, .3 * fade, .12 * fade, accent, angle, t * 2);
      }
      return;
    }

    if (display === 'mist' || display === 'rise') {
      if (display === 'mist') ring(r, color);
      const coins = id === 'benihisago' || id === 'bolsa-ninja';
      for (let i = 0; i < marks; i++) {
        const angle = i * TAU / marks + t * 1.7, distance = display === 'mist' ? r * (.14 + (.52 + i % 3 * .08) * f) : .25 + .44 * t;
        const h = display === 'mist' ? .34 + .27 * (i % 3) + t * .8 : .5 + t * 1.55 + i % 3 * .16;
        const sz = (display === 'mist' ? Math.max(.65, r * .44) * (.6 + t) : .29) * Math.sqrt(fade);
        part(display === 'mist' ? 'haze' : coins ? 'coin' : 'shard',
          x + Math.cos(angle) * distance, floor + h, z + Math.sin(angle) * distance,
          sz, sz * (coins ? 1 : 1.35), sz, i % 3 ? color : accent, angle, coins ? .8 + t * 8 : t * .6);
      }
      if (id === 'cantil' || id === 'cajado-rikudo') {
        const h = floor + 1.15 + t * .5;
        part('plate', x, h, z, .10 * fade, .64 * fade, .10 * fade, accent);
        part('plate', x, h, z, .55 * fade, .10 * fade, .10 * fade, accent);
      }
      return;
    }

    if (display === 'slash' && id === 'espada') {
      a.set(e.from.x, floor + .26, e.from.z);
      b.set(x, floor + .48, z);
      stroke(a, b, .25 * fade, color);
      stroke(a, b, .071 * fade, accent);
      return;
    }

    if (e.radius > 1.32) ring(r, color);
    for (let i = 0; i < marks; i++) {
      const angle = i * TAU / marks + (display === 'seal' ? 0 : t * 1.7);
      const size = Math.max(.12, r * .15) * fade;
      const tone = i % 2 ? color : accent;
      if (display === 'slash') {
        const range = r * (.44 + .52 * f);
        part('arc', x, floor + .16 + (i % 3) * .19, z, range, 1, range, tone,
          angle, Math.sin(angle + t * 2) * .11);
        continue;
      }
      const distance = r * (display === 'drain' ? .92 - .79 * t : display === 'coil' ? .81 : .32 + .62 * f);
      const px = x + Math.cos(angle) * distance, pz = z + Math.sin(angle) * distance;
      const py = e.radius > 1.32 ? ground(px, pz) : floor;
      if (display === 'coil') {
        const linkY = py + .19 + (i % 4) * .26 + Math.sin(t * 8 + i) * .08;
        part('hex', px, linkY, pz, .28 + size * .62, .24, .28 + size * .62, tone, angle + t, Math.PI / 2,
          i % 2 ? .45 : -.45);
      } else if (display === 'seal') {
        const shape = id === 'magatama' ? 'orb' : 'hex';
        part(shape, px, py + (id === 'magatama' ? .55 : .125), pz,
          .13 + size * .55, .11 + size * .42, .13 + size * .55, tone, angle + t * 1.8);
      } else {
        const lift = display === 'drain' ? .28 + t * .98 : .17 + Math.sin(t * Math.PI) * (1 + i % 3 * .22);
        part(id === 'manto-kurama' ? 'blade' : display === 'blast' && id === 'luvas-ferro' ? 'plate' : 'shard',
          px, py + lift, pz, size * .41, size * (display === 'drain' ? 1.8 : 1.25), size * .48,
          tone, angle, .38 + t, angle);
      }
    }
  }

  return {
    root,
    emit(id: string, origin: THREE.Vector3, opts: Area = {}) {
      if (!Object.hasOwn(SAGE_TOOL_VISUALS, id) || effects.length >= CAP) return false;
      const key = id as SageToolVisual, style = SAGE_TOOL_VISUALS[key];
      const to = (opts.target ?? origin).clone();
      const radius = Math.max(.1, opts.radius ?? 1.2);
      effects.push({ id: key, style, to, from: origin.clone(), age: 0, radius,
        floor: ground(to.x, to.z), color: new THREE.Color(style.color), accent: new THREE.Color(style.accent) });
      return true;
    },
    update(dt: number, hidden: boolean) {
      for (const mesh of bins.values()) mesh.count = 0;
      for (let i = effects.length - 1; i >= 0; i--) {
        const e = effects[i];
        e.age += dt;
        if (e.age >= e.style.seconds) { effects.splice(i, 1); continue; }
        if (!hidden) draw(e);
      }
      root.visible = !hidden && effects.length > 0;
      for (const mesh of bins.values()) if (mesh.count) {
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    },
    clear() {
      effects.length = 0;
      root.visible = false;
    },
    dispose() {
      root.removeFromParent();
      for (const mesh of bins.values()) mesh.dispose();
      for (const geometry of Object.values(geometries)) geometry.dispose();
      paint.dispose();
      haze.dispose();
    },
  };
}
