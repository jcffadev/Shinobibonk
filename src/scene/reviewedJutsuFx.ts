import * as THREE from 'three';
import type { Technique } from '../game/heroes';
import { CONE_COS } from '../game/combat';

type Motion = 'travel' | 'wall' | 'fan' | 'strike' | 'lightning';
type PartMotion = 'core' | 'trail' | 'rise' | 'scatter' | 'flare';

export const REVIEWED_JUTSU = {
  'Doton: Pedregulho': 'travel',
  'Parede de Terra': 'wall',
  'Ruptura do Solo': 'travel',
  'Shannaro!': 'strike',
  'Chute Celestial': 'strike',
  'Agulhas de Cabelo': 'fan',
  'Barras de Chakra': 'travel',
  'Agulhas de Karasu': 'travel',
  'Flecha de Indra': 'lightning',
  'Impacto de Sakura': 'strike',
  'Golpe dos Cem Selos': 'strike',
  'Púrpura Elétrica': 'lightning',
  'Criação do Renascimento': 'strike',
} as const satisfies Record<string, Motion>;
const TAU = Math.PI * 2;
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);

export function reviewedJutsuVisual(t: Technique) {
  const profile = t.name === 'Sakura Interior: Shannaro!' ? 'Shannaro!' : t.name;
  const motion = (REVIEWED_JUTSU as Readonly<Record<string, Motion>>)[profile];
  if (!motion) return undefined;
  const group = new THREE.Group();
  group.userData.reviewedMotion = motion;
  const materials = new Map<string, THREE.MeshBasicMaterial>();
  function piece(geometry: THREE.BufferGeometry, color: string, x: number, y: number, z: number, kind: PartMotion) {
    let material = materials.get(color);
    if (!material) {
      material = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
      materials.set(color, material);
    }
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.userData.partMotion = kind;
    group.add(mesh);
    return mesh;
  }
  function stroke(a: THREE.Vector3, b: THREE.Vector3, width: number, color: string, kind: PartMotion) {
    const delta = b.clone().sub(a);
    const mesh = piece(new THREE.CylinderGeometry(width * .45, width, delta.length(), 4), color,
      (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, kind);
    mesh.quaternion.setFromUnitVectors(Y, delta.normalize());
  }
  function rock(x: number, y: number, z: number, size: number, color: string, kind: PartMotion) {
    return piece(new THREE.DodecahedronGeometry(size, 0), color, x, y, z, kind);
  }
  function ring(y: number, radius: number, color: string, angle = 0, arc = TAU) {
    return piece(new THREE.RingGeometry(radius * .94, radius, 32, 1, angle, arc).rotateX(-Math.PI / 2),
      color, 0, y, 0, 'flare');
  }

  if (motion === 'travel') {
    if (t.name === 'Barras de Chakra' || t.name === 'Agulhas de Karasu') {
      const poison = t.name === 'Agulhas de Karasu';
      const shaft = poison ? '#61485f' : '#231e31';
      const tip = poison ? '#a4d17d' : '#665470';
      piece(new THREE.CylinderGeometry(.12, .15, 1.42, 5).rotateX(Math.PI / 2), shaft, 0, .03, 0, 'core');
      piece(new THREE.ConeGeometry(.125, .43, 5).rotateX(Math.PI / 2), tip, 0, .03, .90, 'core');
      stroke(new THREE.Vector3(.074,.10,-.54),new THREE.Vector3(.06,.13,.59),.052,tip,'trail');
      for (let i = 0; i < 5; i++) rock((i % 2 - .5) * .47, (i % 3) * .10, -.48 - i * .19, .065 + (i % 2) * .025,
        i % 2 ? tip : shaft, 'trail');
    } else if (t.name === 'Doton: Pedregulho') {
      rock(0, .04, .10, .77, '#7e6b59', 'core').scale.set(1, .91, 1.18);
      rock(.2, .23, .39, .44, '#aa8f71', 'core');
      for (let i = 0; i < 7; i++) rock(Math.sin(i * 2.4) * .57, (i % 3 - 1) * .28, -.46 - i * .14,
        .11 + i % 3 * .045, i % 2 ? '#c6ac86' : '#5e4a3f', 'trail');
    } else {
      for (let i = 0; i < 7; i++) {
        const x = (i - 3) * .245;
        const slab=rock(x, -.09 + i % 3 * .19, .26 - Math.abs(x) * .4, .28 + (i % 3) * .025,
          i % 2 ? '#a37b58' : '#6b5141', 'rise');
        slab.scale.set(.88, 1.84, .85);
        slab.rotation.z = -x * .38;
        rock(x * .83, -.22, -.39 - i % 3 * .17, .099, '#c4976d', 'trail');
      }
    }
  } else if (motion === 'wall') {
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * .39;
      rock(x, .74 - Math.abs(x) * .24, .68 + i % 2 * .065, .31,
        ['#795d44', '#baa075', '#997150'][i % 3], 'rise').scale.set(.83, 4.6, .47);
      rock(x * .91, .13, .24 + i % 2 * .12, .16, '#806048', 'scatter').scale.set(1.4,.66,.48);
    }
    stroke(new THREE.Vector3(-.91,.025,.06),new THREE.Vector3(-.67,.018,.96),.04,'#c69b73','flare');
    stroke(new THREE.Vector3(.91,.025,.06),new THREE.Vector3(.67,.018,.96),.04,'#c69b73','flare');
  } else if (motion === 'fan') {
    for (let i = 0; i < 17; i++) {
      const angle = (i - 8) * Math.acos(CONE_COS) / 8 * .92;
      const end = .67 + (i % 4) * .10, start = end - .28 - i % 3 * .05;
      const a = new THREE.Vector3(Math.sin(angle) * start, .24 + i % 3 * .095, Math.cos(angle) * start);
      const b = new THREE.Vector3(Math.sin(angle) * end, .20 + i % 3 * .081, Math.cos(angle) * end);
      stroke(a, b, .027, i % 3 ? '#e7e0d5' : '#faf7ef', 'trail');
    }
  } else if (motion === 'lightning') {
    const arrow = t.name === 'Flecha de Indra';
    const primary = arrow ? '#dde5ff' : '#edcdff';
    const fringe = arrow ? '#8486f3' : '#9451e6';
    const points = Array.from({ length: 10 }, (_, i) =>
      new THREE.Vector3(i % 2 ? .32 : -.26, .32 + (i % 3) * .13, .025 + i * .10));
    for (let i = 1; i < points.length; i++) {
      stroke(points[i - 1], points[i], .07, fringe, 'flare');
      if (i % 2) stroke(points[i], new THREE.Vector3(i % 4 === 1 ? .86 : -.86, .84, i * .1 - .13), .034, primary, 'trail');
    }
    if (arrow) {
      stroke(new THREE.Vector3(0,.52,.03), new THREE.Vector3(0,.52,.80), .071, primary, 'core');
      const head = piece(new THREE.ConeGeometry(.24,.30,4), '#a5bdfb', 0, .52, .83, 'core');
      head.quaternion.setFromUnitVectors(Y, Z);
      for (const side of [-1, 1]) stroke(new THREE.Vector3(0,.52,.21),new THREE.Vector3(side * .67,.56,.06),.07,fringe,'core');
    } else {
      const inner = points.map(point => point.clone().multiply(new THREE.Vector3(.49,1,1)));
      for (let i = 1; i < inner.length; i++) stroke(inner[i - 1],inner[i],.034,primary,'core');
    }
  } else {
    const heel = t.name === 'Chute Celestial';
    const seal = t.name === 'Golpe dos Cem Selos';
    const regen = t.name === 'Criação do Renascimento';
    const shannaro = t.name.endsWith('Shannaro!');
    const color = regen ? '#a1efcd' : seal ? '#c9a3ff' : heel ? '#ffe3ac' : '#ffd0e0';
    const count = shannaro ? 6 : 9;
    for (let i = 0; i < count; i++) {
      const a = i * TAU / count, x = Math.cos(a), z = Math.sin(a);
      const bend = a + (i % 2 ? .12 : -.18);
      const mid = new THREE.Vector3(Math.cos(bend) * .46,.043,Math.sin(bend) * .46);
      const edge = new THREE.Vector3(x * (.84 + i % 2 * .10), .035, z * (.84 + i % 2 * .10));
      if (!regen) {
        stroke(new THREE.Vector3(x * .12,.05,z * .12),mid,.035,'#5a423e','flare');
        stroke(mid,edge,.023,'#78534d','flare');
      }
      rock(x * .64, heel ? .20 + (i % 3) * .10 : .10, z * .64, .09 + (i % 3) * .022,
        i % 2 ? color : regen ? '#54bb8d' : '#9d7763', 'scatter');
    }
    const blast = rock(0, .10, 0, shannaro ? .47 : .30, color, 'flare');
    blast.scale.set(1, heel ? .50 : .28, 1);
    if (!shannaro) ring(.049,.97,color);
    if (heel) {
      for (const side of [-1, 0, 1]) stroke(new THREE.Vector3(side*.34, 1.53, -.36),
        new THREE.Vector3(side*.15,.14,.08),.049,color,'flare');
    } else if (shannaro || t.name === 'Impacto de Sakura') {
      for (const side of [-1, 1]) {
        const slab=rock(side * .31,.18,.24,.22,'#aa776c','scatter');
        slab.scale.set(.9,1.13,1.6);
        slab.rotation.y=.37*side;
      }
    }
    if (seal || regen) {
      ring(.14,.65,regen?'#59c59e':'#e3cef8',Math.PI * .12,Math.PI * 1.67);
      ring(.20,.44,regen?'#d2ffe8':'#a882d8',-Math.PI * .3,Math.PI * 1.55);
      for(let i=0;i<4;i++){
        const angle=i*Math.PI/2;
        const spoke=new THREE.Vector3(.44,.14,.12).applyAxisAngle(Y,angle);
        const edge=new THREE.Vector3(.14,regen?.72:.14,.43).applyAxisAngle(Y,angle);
        stroke(spoke,edge,.04,color,regen?'trail':'flare');
      }
    }
  }
  return group;
}

/** Aligns a normalized visual with the same extent used to resolve the cast. */
export function sizeReviewedJutsu(object: THREE.Object3D, range: number, radius: number, halfWidth: number) {
  const motion = object.userData.reviewedMotion as Motion | undefined;
  if (!motion) return false;
  if (motion === 'travel') object.scale.set(radius, Math.max(.50, radius), Math.max(.42, radius));
  else if (motion === 'fan') object.scale.set(range, Math.max(.68, radius * .31), range);
  else if (motion === 'strike') object.scale.set(radius, Math.max(.57, radius * .72), radius);
  else object.scale.set(halfWidth, Math.max(.70, halfWidth), range);
  return true;
}

type Rest = { point: THREE.Vector3; scale: THREE.Vector3; rotation: THREE.Quaternion };
const rest = new WeakMap<THREE.Object3D, Rest>();

export function animateReviewedJutsu(object: THREE.Object3D, age: number, direction?: THREE.Vector3) {
  const travel = object.userData.reviewedMotion === 'travel';
  if (direction) object.rotation.y = Math.atan2(direction.x, direction.z);
  const phase = Math.min(1, age / .48);
  for (const [i, mesh] of object.children.entries()) {
    let frame = rest.get(mesh);
    if (!frame) {
      frame = { point: mesh.position.clone(), scale: mesh.scale.clone(), rotation: mesh.quaternion.clone() };
      rest.set(mesh, frame);
    }
    mesh.position.copy(frame.point);
    mesh.quaternion.copy(frame.rotation);
    const beat = .5 + Math.sin(age * 29 + i * 1.63) * .5;
    const local = THREE.MathUtils.clamp((phase - i % 3 * .073) * 1.32, 0, 1);
    const fade = 1 - THREE.MathUtils.smoothstep(phase, .60, 1);
    const kind = mesh.userData.partMotion as PartMotion;
    let scale = travel ? 1 : fade;
    if (kind === 'trail') {
      scale *= travel ? .38 + beat * .67 : .27 + beat * .85;
      if (travel) mesh.position.z -= beat * .26;
    } else if (kind === 'rise') {
      const rise = travel ? .69 + .31 * beat : Math.min(1, .31 + local * 2.6);
      mesh.position.y *= rise;
      mesh.scale.copy(frame.scale).multiplyScalar(scale);
      mesh.scale.y *= rise;
      continue;
    } else if (kind === 'scatter') {
      mesh.position.x *= .61 + phase * .44;
      mesh.position.z *= .61 + phase * .44;
      mesh.position.y += .35 * Math.sin(Math.PI * local);
      mesh.rotateY(phase * (i % 2 ? 2.5 : -2.5));
      scale *= .43 + local * .57;
    } else if (kind === 'flare') {
      scale *= .82 + beat * .18;
    } else if (travel && object.children.length > 8) {
      mesh.rotateX(age * 6);
      mesh.rotateZ(age * 2.2);
    }
    mesh.scale.copy(frame.scale).multiplyScalar(scale);
  }
}
