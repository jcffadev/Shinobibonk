import * as THREE from 'three';
import type { Technique } from '../game/heroes';

export type BossCastShape = 'circle' | 'cone' | 'line' | 'lineV' | 'ring';
export const BOSS_CONE_HALF_ANGLE = Math.PI / 4.5;
export const BOSS_V_HALF_ANGLE = .28;
export const bossRingInner = (range: number) => Math.max(.6, range - 1.6);

type Motif = 'spires' | 'wind' | 'claws' | 'rush' | 'mist' | 'tail' | 'blast';
const motifs: Record<string, Motif> = {
  'Selo Fúnebre de Areia': 'spires',
  'Projéteis de Vento': 'wind',
  'Rugido de Chamas Azuis': 'mist',
  'Garras Flamejantes': 'claws',
  'Corais da Três Caudas': 'spires',
  'Investida da Carapaça': 'rush',
  'Erupção de Lava': 'spires',
  'Onda de Rocha Fundida': 'blast',
  'Investida de Chifres': 'rush',
  'Vapor Escaldante': 'mist',
  'Nuvem Corrosiva': 'mist',
  'Jato Alcalino': 'blast',
  'Nuvem de Escamas': 'wind',
  'Rasante Alada': 'wind',
  'Turbilhão de Tentáculos': 'tail',
  'Nuvem de Tinta': 'mist',
  'Varredura das Nove Caudas': 'tail',
  'Garra de Chakra': 'claws',
  'Bijūdama': 'blast',
};

function form(motif: Motif) {
  switch (motif) {
    case 'spires': return new THREE.ConeGeometry(.22, 1.44, 5).translate(0, .72, 0);
    case 'wind': return new THREE.TorusGeometry(.42, .044, 4, 16, Math.PI * 1.2).rotateX(-Math.PI / 3);
    case 'claws': return new THREE.TorusGeometry(.64, .08, 4, 18, Math.PI * .65).rotateY(Math.PI / 2).translate(0, -.2, 0);
    case 'rush': return new THREE.ConeGeometry(.43, 1.3, 5).rotateX(Math.PI / 2);
    case 'mist': return new THREE.IcosahedronGeometry(.46, 1).scale(1.4, .62, .92);
    case 'tail': return new THREE.TorusGeometry(.7, .13, 5, 16, Math.PI * .82).rotateY(Math.PI / 2);
    case 'blast': return new THREE.IcosahedronGeometry(.48, 1);
  }
}

export function createBijuuImpact(technique: Technique, shape: BossCastShape, range: number, width: number, direction: THREE.Vector3) {
  const motif = motifs[technique.name];
  if (!motif) return undefined;
  const group = new THREE.Group();
  group.name = 'impacto-bijū · ' + technique.name;
  group.rotation.y = Math.atan2(direction.x, direction.z);
  const life = motif === 'mist' ? .78 : .58;
  const geometry = form(motif);
  const peaks = new THREE.MeshBasicMaterial({
    color: technique.color, opacity: 0, transparent: true, depthWrite: false,
  });
  const cores = peaks.clone();
  cores.color.lerp(new THREE.Color(motif === 'mist' ? '#171222' : '#fff1cf'), .43);
  const count = shape === 'line' || shape === 'lineV' ? 16 : 21;
  const pieces = Array.from({ length: count }, (_, i) => {
    const part = new THREE.Mesh(geometry, i % 3 ? peaks : cores);
    group.add(part);
    const side = i % 2 ? 1 : -1;
    const band = ((i * 11) % count) / (count - 1);
    const radial = shape === 'circle' || shape === 'ring';
    const angle = radial ? i * 2.39996 : shape === 'cone' ? (2 * band - 1) * BOSS_CONE_HALF_ANGLE
      : shape === 'lineV' ? side * BOSS_V_HALF_ANGLE : 0;
    const inner = shape === 'ring' ? bossRingInner(range) : 0;
    const length = radial ? THREE.MathUtils.lerp(inner, range, .25 + band * .75)
      : range * ((i + 1) / count);
    const cross = radial || shape === 'cone' ? 0 : ((i % 5) / 4 - .5) * width;
    return { part, angle, length, cross, inner, band, side };
  });
  const bomb = technique.name === 'Bijūdama' ? new THREE.Mesh(
    new THREE.SphereGeometry(.82, 16, 12),
    new THREE.MeshBasicMaterial({ color: '#321b48', opacity: 0, transparent: true, depthWrite: false }),
  ) : undefined;
  if (bomb) group.add(bomb);
  group.userData.atlasFrame = (age: number) => {
    const progress = THREE.MathUtils.clamp(age / life, 0, 1);
    const fade = (1 - THREE.MathUtils.smoothstep(progress, .48, 1)) * THREE.MathUtils.smoothstep(progress, 0, .1);
    peaks.opacity = fade * (motif === 'mist' ? .52 : .94);
    cores.opacity = fade * (motif === 'mist' ? .40 : .84);
    if (bomb) {
      const blast = THREE.MathUtils.smoothstep(progress, .12, .45);
      bomb.position.y = .84;
      bomb.scale.setScalar(.65 + blast * 1.35);
      bomb.material.color.set('#321b48').lerp(cores.color, blast);
      bomb.material.opacity = fade * (1 - blast * .65);
    }
    for (const { part, angle, length, cross, inner, band, side } of pieces) {
      const rise = THREE.MathUtils.smoothstep(progress - band * .20, 0, .30);
      const distance = THREE.MathUtils.lerp(inner || length * .42, length, 1 - (1 - rise) ** 2);
      const sin = Math.sin(angle), cos = Math.cos(angle);
      const y = motif === 'spires' ? 0 : .16 + (motif === 'mist' ? .95 : .68) * rise * (.5 + band);
      part.position.set(sin * distance + cos * cross, y, cos * distance - sin * cross);
      part.rotation.set((motif === 'rush' ? -.12 : side * .21) * rise, angle, motif === 'tail' ? side * rise : 0);
      part.scale.setScalar(Math.max(.01, rise * (.75 + .6 * band)));
    }
  };
  return { object: group, life };
}
