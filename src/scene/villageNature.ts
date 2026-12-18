import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { MapId } from '../game/maps';

type NaturalKind = 0 | 1 | 2 | 3;
export type VillageNaturalProp = { kind: NaturalKind; x: number; y: number; z: number; scale: number };
type Patch = readonly [left: number, top: number, right: number, bottom: number];

// Quatro pixels de margem repetem as bordas de cada material nos mipmaps.
function tile(index: number): Patch {
  const x = (index % 4) * 256, y = Math.floor(index / 4) * 256;
  return [x + 4, y + 4, x + 252, y + 252];
}
const [bark, pineBark, canopy, canopyLight, needles, needlesLight,
  bambooStalk, bambooNode, boulder, boulderShade] = Array.from({length: 10}, (_, i) => tile(i));
const [desertLeaf, sandstone, slate, wetRock] = [12,13,14,15].map(tile);
const propNames = ['arvores-de-copa-larga', 'pinheiros', 'bambuzais', 'rochas-com-musgo'] as const;
const textureSize = 1024;
const chunkSize = 28;

function fitPatch(geometry: THREE.BufferGeometry, [left, top, right, bottom]: Patch) {
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) {
    const u = (left + (right - left) * THREE.MathUtils.clamp(uv.getX(i), 0, 1)) / textureSize;
    const v = 1 - (bottom - (bottom - top) * THREE.MathUtils.clamp(uv.getY(i), 0, 1)) / textureSize;
    uv.setXY(i, u, v);
  }
}

function naturalGeometry(kind: NaturalKind, village:MapId) {
  const parts: THREE.BufferGeometry[] = [];
  const dry=village==='areia',crag=village==='pedra',wet=village==='nevoa';
  const broadleaf=kind===0||(dry&&kind===1);
  const trunkPatch = broadleaf ? bark : pineBark;
  const vertical = new THREE.Vector3(0, 1, 0);
  function branch(start: THREE.Vector3Tuple, end: THREE.Vector3Tuple, base: number, tip: number, patch = trunkPatch) {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const axis = b.clone().sub(a);
    const source = new THREE.CylinderGeometry(tip, base, axis.length(), kind === 2 ? 6 : 7, 1, kind === 2);
    const wood = source.toNonIndexed();
    source.dispose();
    fitPatch(wood, patch);
    wood.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(vertical, axis.normalize()));
    wood.translate(...a.lerp(b, .5).toArray());
    parts.push(wood);
  }
  if (kind <= 1) {
    const elbow:THREE.Vector3Tuple=[wet?.19:dry?-.21:.10,1.36,wet?-.21:.09];
    const fork:THREE.Vector3Tuple=[wet?.42:dry?.15:-.10,2.80,wet?-.13:0];
    branch([0,-.12,0],elbow,dry?.22:.30,.19);
    branch(elbow,fork,.195,.104);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5;
      branch([0, .49, 0], [Math.cos(a) * .57, -.16, Math.sin(a) * .52], .13, .04);
    }
  }
  if (broadleaf) {
    const clusters = [
      [0, 3.58, -.08, 1.03, .60, .91], [-.87, 3.13, -.14, .74, .53, .65],
      [.84, 3.10, .13, .79, .55, .70], [.22, 3.22, -.79, .76, .51, .65],
      [-.17, 3.16, .77, .82, .54, .66], [-.56, 2.83, .55, .65, .47, .59],
      [.54, 2.82, -.51, .61, .45, .62], [.61, 3.54, -.48, .59, .53, .60],
    ];
    clusters.forEach(([x, y, z, sx, sy, sz], index) => {
      const cx=wet?x*.93+.19:dry?x*1.09:x;
      const cy=wet?y*.92:dry?y*.92+index%3*.13:y;
      const cz=wet?z*1.08:z;
      const tuft = new THREE.IcosahedronGeometry(1, 1);
      const points = tuft.getAttribute('position');
      const uv = tuft.getAttribute('uv');
      for (let i = 0; i < points.count; i++) {
        const vx = points.getX(i), vy = points.getY(i), vz = points.getZ(i);
        const relief = 1 + .18 * Math.sin(vx * 16 + vy * 7 + vz * 10 + index);
        points.setXYZ(i, vx * relief, vy * relief, vz * relief);
        uv.setXY(i,.5+.32*vx+.14*vz,.5+.38*vy-.09*vz);
      }
      fitPatch(tuft, dry?desertLeaf:index % 3 === 1 ? canopy : canopyLight);
      tuft.scale(sx*(dry?.69:1),sy*(dry?.62:wet?.81:1.06),sz*(dry?.72:1)).rotateY(index*.72).translate(cx,cy,cz).computeVertexNormals();
      parts.push(tuft);
      if (index >= 1 && index <= 5)
        branch([wet?.17:0,1.47+index*.09,0],[cx,cy-.10,cz],dry?.083:.115,.035);
    });
  } else if (kind === 1) {
    for (let i = 0; i < 5; i++) {
      const width = (crag?1.19:1.27) - i*.206;
      const source = new THREE.LatheGeometry([
        new THREE.Vector2(0, -.10), new THREE.Vector2(width * .68, -.01),
        new THREE.Vector2(width, .10), new THREE.Vector2(width * .64, .39),
        new THREE.Vector2(width * .28, .72), new THREE.Vector2(0, 1.02),
      ], 9);
      const shape=source.toNonIndexed();
      source.dispose();
      const points = shape.getAttribute('position');
      for (let p = 0; p < points.count; p++) {
        const x = points.getX(p), y = points.getY(p), z = points.getZ(p);
        const angle = Math.atan2(z, x);
        const ripple = Math.cos(angle*3+i*1.1)*.12+Math.sin(angle*5+i)*.06;
        points.setXYZ(p,x*(1+ripple)+i*(crag?.044:wet?.061:.020),
          y+Math.hypot(x,z)*(ripple+(wet?-.08:0)),z*(1+ripple));
      }
      fitPatch(shape, i % 3 === 0 ? needlesLight : needles);
      shape.rotateY(i * .74).translate(.04 * Math.sin(i), 1.18 + i * .50, 0).computeVertexNormals();
      parts.push(shape);
    }
  } else if (kind === 2) {
    for (let index = 0; index < 6; index++) {
      const angle = index * 2.4;
      const x = Math.cos(angle) * .37, z = Math.sin(angle) * .37;
      const height = 3.35 + .48 * Math.sin(index * 1.65);
      for (let segment = 0; segment < 4; segment++) {
        const start = segment / 4, end = (segment + 1) / 4;
        const at = (t: number, offset: number): THREE.Vector3Tuple =>
          [x * (1 + .35 * t), -.10 + height * t + offset, z * (1 + .35 * t)];
        const width = .105 - start * .055;
        branch(at(start, 0), at(end, 0), width, width - .009, bambooStalk);
        branch(at(end, -.025), at(end, .02), width * 1.11, width, bambooNode);
      }
      for (let fan = 0; fan < 2; fan++) {
        for (let i = 0; i < 4; i++) {
          const reach = .56 + .24 * Math.sin(i * 2.17 + index)+(wet?.14:0);
          const patch = new THREE.BufferGeometry();
          patch.setAttribute('position', new THREE.Float32BufferAttribute([
            0,0,0,reach*.48,.19,-.12,reach,-.17,0,reach*.48,.15,.12,reach*.43,.23,0,
          ], 3));
          patch.setAttribute('uv',new THREE.Float32BufferAttribute([0,.5,.5,0,1,.5,.5,1,.46,.5],2));
          patch.setIndex([0,1,4,1,2,4,2,3,4,3,0,4,4,1,0,4,2,1,4,3,2,4,0,3]);
          const leaf = patch.toNonIndexed();
          patch.dispose();
          fitPatch(leaf,dry?desertLeaf:i%3===0?canopy:needlesLight);
          leaf.rotateY(angle + fan * 1.85 + (i - 2) * .38);
          leaf.translate(x * 1.23, height * (.64 + fan * .25) + i * .058, z * 1.23);
          leaf.computeVertexNormals();
          parts.push(leaf);
        }
      }
    }
  } else {
    const rocks = [
      [0, .68, 0, .82, .86, .69], [-.61, .32, .19, .53, .48, .45],
      [.67, .32, -.16, .49, .48, .44], [.18, .17, .58, .39, .31, .40],
    ];
    rocks.forEach(([x, y, z, sx, sy, sz], index) => {
      const geometry = new THREE.IcosahedronGeometry(1, 1);
      const points = geometry.getAttribute('position');
      const uv = geometry.getAttribute('uv');
      for (let corner = 0; corner < points.count; corner += 3) {
        const patch=dry?sandstone:crag?slate:wet?wetRock
          :index%2===0?boulder:boulderShade;
        const [left, top, right, bottom] = patch;
        for (let i = corner; i < corner + 3; i++) {
          const vx = points.getX(i), vy = points.getY(i), vz = points.getZ(i);
          const roughness=1+(wet?.072:dry?.14:.19)*Math.sin(vx*8+vy*5+vz*10+index);
          const peak=crag?Math.max(0,vy)*(.14+vx*.15):0;
          points.setXYZ(i,vx*roughness+(dry?vy*.13:0),vy*roughness+peak,vz*roughness);
          const u=.5+.30*vx+.17*vz,v=.5+.38*vy-.07*vz;
          uv.setXY(i,(left+u*(right-left))/textureSize,1-(bottom-v*(bottom-top))/textureSize);
        }
      }
      const height=dry?sy*.84:wet?sy*.87:sy;
      geometry.scale(sx*(dry?1.08:1),height,sz*(wet?1.18:1)).rotateY(index*2.2)
        .translate(x,y+height-sy,z);
      for(let i=0;i<points.count;i++)points.setY(i,Math.max(-.22,points.getY(i)));
      geometry.computeVertexNormals();
      parts.push(geometry);
    });
  }
  const merged = mergeGeometries(parts)!;
  // Luz ambiente pintada na malha: raízes e faces inferiores ficam mais frias.
  const positions = merged.getAttribute('position');
  const normals = merged.getAttribute('normal');
  const colors = new Float32Array(positions.count * 3);
  for (let i = 0; i < positions.count; i++) {
    const height = THREE.MathUtils.clamp(positions.getY(i) / (kind === 3 ? 1.55 : 4), 0, 1);
    const exposure = .68 * height + .32 * (.5 + .5 * normals.getY(i));
    const lichen=village==='folha'&&kind===3
      ?THREE.MathUtils.smoothstep(height+.062*Math.sin(positions.getX(i)*6+positions.getZ(i)*7),.36,.80)
      :0;
    colors[i * 3] = (.72 + .28 * exposure)*(1-.26*lichen);
    colors[i * 3 + 1] = (.79 + .21 * exposure)*(1-.08*lichen);
    colors[i * 3 + 2] = (.84 + .14 * exposure)*(1-.48*lichen);
  }
  merged.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  parts.forEach(part => part.dispose());
  return merged;
}

/** Os grupos espaciais limitam o envio de instâncias fora da câmera. */
export function createVillageNaturalProps(root: THREE.Group, props: readonly VillageNaturalProp[], map: THREE.Texture, tint: string, village:MapId='folha') {
  const batches = new Map<string, VillageNaturalProp[]>();
  for (const prop of props) {
    const key = `${prop.kind}/${Math.floor(prop.x / chunkSize)}/${Math.floor(prop.z / chunkSize)}`;
    const existing = batches.get(key);
    if (existing) existing.push(prop);
    else batches.set(key, [prop]);
  }
  const shapes = new Map<NaturalKind, THREE.BufferGeometry>();
  const material = new THREE.MeshStandardMaterial({ map, color: tint, vertexColors: true, roughness: .95 });
  const variation = new THREE.Color();
  const model = new THREE.Object3D();
  for (const batch of batches.values()) {
    const kind = batch[0].kind;
    let geometry = shapes.get(kind);
    if (!geometry) {
      geometry = naturalGeometry(kind,village);
      shapes.set(kind, geometry);
    }
    const mesh = new THREE.InstancedMesh(geometry, material, batch.length);
    mesh.name = propNames[kind];
    mesh.receiveShadow = true;
    batch.forEach(({ x, y, z, scale }, index) => {
      model.position.set(x, y - .04, z);
      model.rotation.y = Math.sin(x * 7.17 + z * 9.3) * Math.PI;
      model.scale.setScalar(scale);
      model.updateMatrix();
      mesh.setMatrixAt(index, model.matrix);
      const warmth = .5 + .5 * Math.sin(x * 2.13 + z * 4.81);
      mesh.setColorAt(index, variation.setRGB(.91 + .09 * warmth, .96 + .04 * warmth, 1 - .09 * warmth));
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    root.add(mesh);
  }
}
