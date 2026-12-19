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
const branchPatches:readonly Patch[]=[[48,261,462,499],[573,264,961,499],[13,837,498,1011],[531,780,1003,1011]];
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
  const fork:THREE.Vector3Tuple=[wet?.42:dry?.15:-.10,2.80,wet?-.13:0];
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
  function crownLobe(
    at:THREE.Vector3Tuple, radii:THREE.Vector3Tuple, patch:Patch, yaw:number, phase:number, needles=false,
  ){
    const source=new THREE.SphereGeometry(1,needles?6:8,4);
    const points=source.getAttribute('position');
    const uv=source.getAttribute('uv');
    for(let i=0;i<points.count;i++){
      const x=points.getX(i),y=points.getY(i),z=points.getZ(i);
      const variation=.08*Math.sin(x*10+y*7+phase)*Math.cos(z*8-y*4);
      const taper=needles?.74+.26*(1-x)*.5:1;
      const depth=needles?.15*x*x-.22*x:0;
      points.setXYZ(i,x*(1+variation),y*taper*(1+variation)+depth,z*taper*(1+variation));
      // Cada lóbulo recebe a própria amostra e mantém as normais arredondadas.
      uv.setXY(i,.5+(uv.getX(i)-.5)*.83,.5+(uv.getY(i)-.5)*.83);
    }
    const foliage=source.toNonIndexed();
    source.dispose();
    fitPatch(foliage,patch);
    foliage.scale(...radii).rotateY(yaw).translate(...at);
    parts.push(foliage);
  }
  if (kind <= 1) {
    const knots=[
      [0,-.12,0,dry?.22:.30],[.035,.52,.04,.25],[wet?.19:dry?-.21:.10,1.36,wet?-.21:.09,.19],
      [fork[0]*.75,2.22,fork[2]*.8,.147],[...fork,.104],
    ];
    const vertices:number[]=[],uvs:number[]=[],indices:number[]=[];
    const sides=9;
    for(const [row,[x,y,z,radius]] of knots.entries()){
      for(let i=0;i<=sides;i++){
        const turn=(i%sides)*Math.PI*2/sides;
        const ridged=radius*(1+.11*Math.sin(turn*3+row*.82));
        vertices.push(x+Math.cos(turn)*ridged,y,z+Math.sin(turn)*ridged);
        uvs.push(i/sides,row/(knots.length-1));
        if(row>0&&i>0){
          const b=row*(sides+1)+i,a=b-sides-1;
          indices.push(a-1,b-1,a,b-1,b,a);
        }
      }
    }
    const wood=new THREE.BufferGeometry();
    wood.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    wood.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    wood.setIndex(indices);wood.computeVertexNormals();
    const trunk=wood.toNonIndexed();wood.dispose();fitPatch(trunk,trunkPatch);parts.push(trunk);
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
      [-.62, 3.70, -.32, .58, .42, .61], [.74, 3.56, .46, .61, .43, .55],
      [-.93, 3.25, .41, .58, .39, .58], [.18, 3.55, .68, .60, .42, .56],
    ];
    clusters.forEach(([x, y, z, sx, sy, sz], index) => {
      const cx=wet?x*.93+.19:dry?x*1.09:x;
      const cy=wet?y*.92:dry?y*.92+index%3*.13:y;
      const cz=wet?z*1.08:z;
      crownLobe([cx,cy,cz],[sx*(dry?.69:.82),sy*(dry?.62:wet?.81:1),sz*(dry?.72:.83)],
        dry?desertLeaf:index%3===1?canopy:canopyLight,index*.72,index);
      if (index >= 1 && index <= 5)
        branch([wet?.17:0,1.47+index*.09,0],[cx,cy-.10,cz],dry?.083:.115,.035);
    });
  } else if (kind === 1) {
    branch(fork,[crag?.28:wet?.37:.10,4.12,0],.105,.014);
    for(let i=0;i<6;i++){
      const width=(crag?1.29:1.42)-i*.19;
      const height=1.38+i*.45;
      const lean=i*(crag?.042:wet?.065:.014);
      for(let j=0;j<3;j++){
        const angle=i*1.38+j*Math.PI*2/3+Math.sin(i+j)*.19;
        const reach=width*(.87+.13*Math.cos(i*3+j*2));
        const rx=Math.cos(angle),rz=Math.sin(angle);
        const x=rx*reach*.52+lean,z=rz*reach*.52;
        crownLobe([x*.69,height+Math.sin(angle*2+i)*.13,z*.69],[reach*.47,.30-.022*i,reach*.32],
          (i+j)%3===0?needlesLight:needles,-angle,i*3+j,true);
      }
    }
    crownLobe([crag?.24:wet?.30:.09,4.03,0],[.29,.42,.29],needlesLight,.4,10);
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

function foliageGeometry(kind:0|1,village:MapId){
  const parts:THREE.BufferGeometry[]=[];
  const pine=kind===1;
  const lean=village==='nevoa'?.29:village==='pedra'?.20:.08;
  const tiers=pine?6:3;
  for(let tier=0;tier<tiers;tier++){
    const branches=pine?6:5;
    for(let i=0;i<branches;i++){
      const angle=i*Math.PI*2/branches+tier*.56;
      const size=pine?1.62-tier*.22:1.92-tier*.26;
      const patch=branchPatches[(pine?2:0)+(i+tier)%2];
      for(let surface=0;surface<2;surface++){
        const source=new THREE.PlaneGeometry(1,1,3,2);
        const positions=source.getAttribute('position');
        const uv=source.getAttribute('uv');
        for(let index=0;index<positions.count;index++){
          const u=uv.getX(index),v=uv.getY(index)-.5;
          const x=(pine?u*.94:u*.86+.15)*size;
          const slope=surface===0?.70:-.24;
          const y=(pine?1.55+tier*.43:2.91+tier*.36)+v*size*slope
            +(pine?(.17-.34*u)*size:.12*Math.sin(Math.PI*u))+.1*Math.sin(i+tier*2)+surface*.14;
          const z=v*size*(surface===0?.60:.70)+.13*Math.sin(i*2);
          positions.setXYZ(index,x,y,z);
        }
        const leaves=source.toNonIndexed();
        source.dispose();
        fitPatch(leaves,patch);
        leaves.rotateY(angle+surface*.12).translate(lean*(tier/tiers),0,0).computeVertexNormals();
        parts.push(leaves);
      }
    }
  }
  const geometry=mergeGeometries(parts)!;
  parts.forEach(part=>part.dispose());
  return geometry;
}

/** Os grupos espaciais limitam o envio de instâncias fora da câmera. */
export function createVillageNaturalProps(root: THREE.Group, props: readonly VillageNaturalProp[], map: THREE.Texture, tint: string, village:MapId='folha', foliageAtlas?:THREE.Texture) {
  const batches = new Map<string, VillageNaturalProp[]>();
  for (const prop of props) {
    const key = `${prop.kind}/${Math.floor(prop.x / chunkSize)}/${Math.floor(prop.z / chunkSize)}`;
    const existing = batches.get(key);
    if (existing) existing.push(prop);
    else batches.set(key, [prop]);
  }
  const shapes = new Map<NaturalKind, THREE.BufferGeometry>();
  const foliageShapes = new Map<0|1,THREE.BufferGeometry>();
  const material = new THREE.MeshStandardMaterial({ map, color: tint, vertexColors: true, roughness: .95 });
  const foliageMaterial=foliageAtlas&&village!=='areia'?new THREE.MeshStandardMaterial({
    map:foliageAtlas,alphaTest:.46,side:THREE.DoubleSide,roughness:.98,color:village==='nevoa'?'#c1dbd1':'#e8efd6',
  }):undefined;
  if(foliageAtlas)foliageAtlas.premultiplyAlpha=true;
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
    if(foliageMaterial&&(kind===0||kind===1)){
      let leaves=foliageShapes.get(kind);
      if(!leaves){leaves=foliageGeometry(kind,village);foliageShapes.set(kind,leaves);}
      const foliage=new THREE.InstancedMesh(leaves,foliageMaterial,batch.length);
      foliage.name=kind===0?'folhagem-copas':'folhagem-pinheiros';
      foliage.instanceMatrix.copy(mesh.instanceMatrix);
      foliage.instanceMatrix.needsUpdate=true;
      foliage.computeBoundingSphere();
      root.add(foliage);
    }
  }
}
