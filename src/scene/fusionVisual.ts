import * as THREE from 'three';
import type { Technique } from '../game/heroes';
import { fusionByName } from '../game/techniqueMerge.ts';

type Motif = 'ice' | 'roots' | 'current' | 'mist' | 'light' | 'orbit' | 'debris' | 'sphere' | 'stars' | 'sword' | 'slashing' | 'eye';
type Visual = readonly [Motif, string, string?];

export const FUSION_VISUALS: Readonly<Record<string, Visual>> = {
  'Ōdama Rasengan': ['sphere', '#e5fcff'],
  'Shuriken Kage Bunshin': ['stars', '#e5edf0'],
  'Enton: Espada de Kagutsuchi': ['sword', '#201026', '#9459c4'],
  'Bijūdama Rasenshuriken': ['sphere', '#201229', '#ddf1ff'],
  'Chidori Senbon': ['light', '#f6fbff'],
  'Fūton: Rasenshuriken': ['sphere', '#ecffff', '#7cc2fe'],
  'Katon: Gamayu Endan': ['current', '#ffe884', '#6b241c'],
  'Hyōton: Domo de Gelo': ['ice', '#d7faff'],
  'Mokuton: Nascimento da Floresta': ['roots', '#7f4d39', '#a4dc6d'],
  'Yōton: Torrente de Lava': ['current', '#ffdd77', '#44282a'],
  'Futton: Névoa Corrosiva': ['mist', '#e5cfdf', '#7c4969'],
  'Ranton: Circo Laser': ['light', '#dfbfff', '#edfaff'],
  'Shakuton: Morte por Evaporação': ['orbit', '#fff4af', '#ed5b29'],
  'Jiton: Areia Magnética': ['current', '#2d2937', '#d5ac5f'],
  'Bakuton: Argila Explosiva': ['debris', '#fff1bf', '#ff932c'],
  'Katon: Gōka Mekkyaku': ['current', '#fff1a5', '#e1281a'],
  'Suiton: Daibakufu': ['current', '#e9fbff', '#268dc9'],
  'Fūton: Shinkū Taigyoku': ['slashing', '#deffff'],
  'Doton: Doryū Taiga': ['current', '#bf8650', '#725035'],
  'Raiton: Kirin': ['light', '#f9f7ff', '#8e8be8'],
  'Ryūsa Bakuryū': ['debris', '#ead6ad', '#b08c50'],
  'Hyōton: Sensatsu Suishō': ['ice', '#eefeff', '#84bce4'],
  'Kage Buyō': ['slashing', '#fff0bd', '#b28e58'],
  'Magen: Narakumi': ['eye', '#502347', '#ed99c8'],
};

const TAU = Math.PI * 2;
const UP = new THREE.Vector3(0, 1, 0);

export function createFusionVisual(t: Technique): THREE.Group | undefined {
  const recipe = fusionByName(t.name);
  if (!recipe) return;
  const visual = FUSION_VISUALS[recipe.name];
  if (!visual) return;
  const [motif, light, shade = t.color] = visual;
  const group = new THREE.Group();
  group.userData.fusionMotif = motif;
  group.userData.fusionTravel = t.shape === 'Projétil' || t.shape === 'Onda' || t.shape === 'Em V';
  const palette = new Map<string, THREE.MeshBasicMaterial>();
  function part(geo: THREE.BufferGeometry, color: string, x: number, y: number, z: number, opacity = .91) {
    const key = color + opacity;
    let material = palette.get(key);
    if (!material) {
      material = new THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false, side: THREE.DoubleSide });
      palette.set(key, material);
    }
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  }
  function strand(points: [number, number, number][], thickness: number, color: string) {
    const curve = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
    return part(new THREE.TubeGeometry(curve, 12, thickness, 5, false), color, 0, 0, 0);
  }
  const orb = (x: number, y: number, z: number, r: number, color: string, opacity?: number) =>
    part(new THREE.IcosahedronGeometry(r, 1), color, x, y, z, opacity);
  const rim = (radius: number, width: number, color: string, opacity = .8) =>
    part(new THREE.RingGeometry(radius - width, radius, 40).rotateX(-Math.PI / 2), color, 0, .025, 0, opacity);
  const needle = (radius: number, height: number, color: string, x: number, y: number, z: number) =>
    part(new THREE.ConeGeometry(radius, height, 5), color, x, y, z);
  const circle = (count: number, generate: (x: number, z: number, angle: number, index: number) => void) => {
    for (let i = 0; i < count; i++) {
      const angle = i * TAU / count;
      generate(Math.cos(angle), Math.sin(angle), angle, i);
    }
  };
  const fan = recipe.name === 'Chidori Senbon' || recipe.name === 'Fūton: Shinkū Taigyoku';

  switch (motif) {
    case 'ice': {
      const dome = recipe.name === 'Hyōton: Domo de Gelo';
      rim(.97, .045, light);
      if (dome) part(new THREE.SphereGeometry(.86, 16, 10, 0, TAU, 0, Math.PI / 2), shade, 0, .035, 0, .23)
        .scale.y = .68;
      circle(dome ? 9 : 15, (x, z, angle, i) => {
        const spike = needle(dome ? .11 : .047, .24 + (i % 4) * .12, i % 2 ? light : shade, x * .83, dome ? .26 : .65, z * .83);
        spike.rotation.set(-.33, angle, dome ? 0 : Math.PI * .78);
      });
      break;
    }
    case 'roots': {
      rim(.96, .06, t.color, .5);
      circle(9, (x, z, _angle, i) => {
        const r = i % 3 ? .58 : .85;
        const h = .44 + (i % 4) * .14;
        const cx = x * r, cz = z * r;
        strand([[cx, 0, cz], [cx * 1.08, h * .5, cz], [cx * .87, h, cz * .85]], .047, light);
        strand([[cx, h * .48, cz], [cx * .63, h * .7, cz * .75], [cx * .52, h * .97, cz * .62]], .029, light);
        orb(cx * .87, h, cz * .85, .14, shade);
      });
      break;
    }
    case 'current': {
      const vertical = recipe.name === 'Suiton: Daibakufu';
      if (vertical) rim(.98, .055, light);
      for (let i = 0; i < 9; i++) {
        const x = (i - 4) * .16;
        if (vertical) {
          const z = (i % 3 - 1) * .42;
          strand([[x, 1.12, z - .18], [x + .05, .52, z], [x * 1.2, .065, z + .23]], .056 + i % 2 * .035, i % 2 ? shade : light);
        } else {
          strand([[x * .32, .12, -.27], [x + .11, .36 + i % 3 * .09, .18], [x * 1.12, .10, .81]], .07 + i % 2 * .05, i % 3 ? t.color : light);
          orb(x * 1.13, .13 + i % 2 * .19, .66 + i % 3 * .09, .1, shade);
        }
      }
      break;
    }
    case 'mist':
      rim(.98, .035, light, .36);
      circle(12, (x, z, _angle, i) => { orb(x * (.39 + i % 4 * .11), .29 + i % 3 * .16, z * (.39 + i % 4 * .11),
        .23 + i % 3 * .05, i % 2 ? light : shade, .26); });
      break;
    case 'light': {
      const kirin = recipe.name === 'Raiton: Kirin';
      for (let i = 0; i < (kirin ? 4 : fan ? 9 : 5); i++) {
        const step = i - 2;
        if (kirin) {
          strand([[step * .25, 1.63, -.26], [step * .22 + .1, 1.05, -.08], [step * .17 - .1, .61, .32], [step * .09, .10, .08]], .032, i % 2 ? shade : light);
        } else {
          const x = (i / (fan ? 8 : 4) - .5) * .87;
          strand([[x * .2, .16, -.24], [x * .38 + .06, .37, .15], [x * .69 - .05, .32, .57], [x, .30, .91]], .023 + i % 2 * .006, i % 2 ? shade : light);
        }
      }
      if (kirin) {
        const snout = needle(.20, .45, light, 0, .46, .34);
        snout.rotation.x = Math.PI * .62;
        rim(.92, .05, shade);
      }
      break;
    }
    case 'orbit':
      rim(.94, .036, light, .51);
      circle(4, (x, z) => {
        orb(x * .69, .59, z * .69, .22, shade, .73);
        orb(x * .69, .59, z * .69, .13, light);
      });
      break;
    case 'debris':
      rim(.99, .035, light);
      circle(13, (x, z, _angle, i) => {
        const d = .19 + (i % 5) * .14;
        const debris = orb(x * d, .14 + (i % 4) * .13, z * d, .09 + (i % 4) * .028, i % 2 ? shade : light);
        debris.scale.set(1.1, 1.3, .88);
      });
      break;
    case 'sphere': {
      const sharp = recipe.name.includes('Rasenshuriken');
      orb(0, .54, 0, .46, light);
      part(new THREE.TorusGeometry(.50, .033, 5, 34).rotateX(Math.PI / 2), shade, 0, .54, 0);
      part(new THREE.TorusGeometry(.40, .028, 5, 28).rotateX(Math.PI * .37), t.color, 0, .55, 0);
      if (sharp) circle(4, (x, z, angle) => {
        const wing = needle(.15, .51, shade, x * .58, .54, z * .58);
        wing.rotation.set(Math.PI / 2, angle, 0);
      });
      break;
    }
    case 'stars':
      for(let n = 0; n < 4; n++){
        const x = (n - 1.5) * .30, z = n % 2 ? .38 : .80;
        circle(4, (dx, dz, angle) => {
          const wing = needle(.052, .22, light, x + dx * .09, .32, z + dz * .09);
          wing.rotation.set(Math.PI / 2, -angle, 0);
        });
        part(new THREE.TorusGeometry(.053, .012, 4, 10).rotateX(Math.PI / 2), shade, x, .32, z);
      }
      break;
    case 'sword': {
      part(new THREE.BoxGeometry(.26, .07, 1.04), light, 0, .32, .31);
      const tip = needle(.20, .60, shade, 0, .32, .76);
      tip.rotation.x = Math.PI / 2;
      for (const side of [-1, 1]) {
        strand([[side * .06, .31, -.25], [side * .15, .39, .13], [side * .11, .52, .61], [0, .43, .99]], .047, shade);
      }
      break;
    }
    case 'slashing':
      for (let i = 0; i < (fan ? 5 : 3); i++) {
        const angle = (i - 1.5) * .34;
        const arc = part(new THREE.TorusGeometry(.46 + i * .045, .027, 5, 22, 1.48), i % 2 ? light : shade,
          fan ? i * .15 - .3 : 0, .21 + i * .11, fan ? .22 + i * .08 : .14);
        arc.rotation.set(Math.PI * .37, angle, angle + Math.PI * .26);
      }
      break;
    case 'eye':
      rim(.96, .05, shade, .58);
      circle(5, (x, z, angle, i) => {
        orb(x * .66, .4 + i % 2 * .31, z * .66, .21, light, .59);
        part(new THREE.TorusGeometry(.15, .023, 5, 16), shade, x * .66, .4 + i % 2 * .31, z * .66).rotation.y = angle;
      });
      break;
  }
  return group;
}

type Pose = { position: THREE.Vector3; scale: THREE.Vector3; yaw: number };
const poses = new WeakMap<THREE.Object3D, Pose[]>();

export function animateFusionVisual(object: THREE.Object3D, age: number, direction?: THREE.Vector3) {
  const motif: Motif = object.userData.fusionMotif;
  let state = poses.get(object);
  if (!state) {
    state = object.children.map(c => ({ position: c.position.clone(), scale: c.scale.clone(), yaw: c.rotation.y }));
    poses.set(object, state);
  }
  if (direction) object.rotation.y = Math.atan2(direction.x, direction.z);
  const travel = object.userData.fusionTravel;
  const surge = THREE.MathUtils.smoothstep(age, 0, .12);
  const decay = travel ? 1 : 1 - THREE.MathUtils.smoothstep(age, .16, .37);
  const spin = motif === 'orbit' || motif === 'sphere' || motif === 'eye' || motif === 'mist';
  const upright = motif === 'roots' || motif === 'ice';
  for (let i = 0; i < state.length; i++) {
    const child = object.children[i], pose = state[i];
    const spread = motif === 'debris' || motif === 'mist' ? .46 + .61 * surge : .78 + .22 * surge;
    child.position.copy(pose.position);
    child.position.x *= spread;
    child.position.z *= spread;
    if (spin) child.position.applyAxisAngle(UP, age * (motif === 'sphere' ? 8 : 2.2));
    if (upright) child.position.y *= .12 + .88 * surge;
    if (motif === 'debris') child.position.y += Math.sin(Math.min(1, age / .38) * Math.PI) * (.18 + i % 4 * .12);
    if (motif === 'current' || motif === 'light') child.position.y += Math.sin(age * 32 + i) * .06;
    const size = Math.max(.025, (.40 + .60 * surge) * (.20 + .80 * decay));
    child.scale.set(pose.scale.x * size, pose.scale.y * (upright ? Math.max(.04, surge) * decay : size), pose.scale.z * size);
    child.rotation.y = pose.yaw + (spin || motif === 'stars' ? age * 7 : 0);
  }
}
