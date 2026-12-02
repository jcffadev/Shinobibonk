import * as THREE from 'three';

const ROWS = 28, SEGMENTS = 96;
const TAU = Math.PI * 2;
// Horizontal centers in the front half of the atlas, from Hashirama to Tsunade.
const FACES = [.168, .346, .500, .674, .850] as const;
const bell = (d: number, width: number) => Math.exp(-((d / width) ** 2));

export function createHokageMountain(width: number, height: number, depth: number, map: THREE.Texture, footing: (x: number, z: number) => number) {
  const positions: number[] = [], uv: number[] = [], indices: number[] = [], colors: number[] = [];
  const stone = new THREE.Color(), baseStone = new THREE.Color('#fff4e4'), moss = new THREE.Color('#82945c');
  for (let row = 0; row <= ROWS; row++) {
    const t = row / ROWS;
    for (let i = 0; i <= SEGMENTS; i++) {
      const u = i / SEGMENTS;
      const front = u <= .5;
      const faceU = front ? u * 2 : (1 - u) * 2;
      const across = faceU * 2 - 1;
      // Broad face and deep, rounded shoulders. Facets vary through the back as well as the front.
      const angle = (u % 1) * TAU;
      const profile = 1 - Math.abs(across) ** 3.4;
      const edge = 1 - THREE.MathUtils.smoothstep(t, .72, 1);
      const mineral = .24 * Math.sin(angle * 17 + t * 10) + .14 * Math.cos(angle * 43 - t * 15);
      const x = across * width * (.49 - t * .092 + .022 * Math.sin(t * 8))
        + .38 * Math.cos(angle * 11 + t * 7) * Math.sin(Math.PI * t);
      const centerZ = -depth * (.33 + .065 * t);
      let z = centerZ + profile * depth * (front ? .41 - t * .045 : -.56 + t * .30) + mineral;
      if (!front) {
        const shoulder = 1 - THREE.MathUtils.smoothstep(Math.abs(x - 2.9), 9, 18);
        z -= 2.65 * shoulder * profile * (1 - THREE.MathUtils.smoothstep(t, .73, .895));
      }
      if (front && i > 0 && i < SEGMENTS / 2) for (const center of FACES) {
        const face = bell(faceU - center, .061) * bell(t - .63, .21);
        const nose = bell(faceU - center, .016) * bell(t - .62, .036);
        const ledge = bell(faceU - center, .042) * bell(t - .73, .026);
        z += edge * (.82 * face + .46 * nose + .22 * ledge);
      }
      const ridges = .042 * Math.cos(angle * 4 + .6) + .024 * Math.sin(angle * 9) + .014 * Math.cos(angle * 21);
      const crown = height * (.91 + ridges + .045 * profile);
      const localGround = footing(x, z);
      const base = localGround - .85;
      const y = row === 0 ? base : THREE.MathUtils.lerp(Math.min(localGround, .8) - .80, crown, t);
      positions.push(x, y, z);
      uv.push(u, t);
      const growth = (1 - THREE.MathUtils.smoothstep(t,.13,.30)) * (.10 + .30 * Math.max(0, Math.sin(angle*13+.4)));
      stone.copy(baseStone).lerp(moss, growth);
      colors.push(stone.r, stone.g, stone.b);

      if (row > 0 && i > 0) {
        const j = row * (SEGMENTS + 1) + i, prev = j - SEGMENTS - 1;
        indices.push(prev - 1, prev, j - 1, prev, j, j - 1);
      }
    }
  }

  // Two caps seal the geometry. A buried base has no edge to see from the village.
  for (const row of [0, ROWS]) {
    const top = row === ROWS, center = positions.length / 3, z = -depth * .395;
    positions.push(0, top ? height * .943 : footing(0, z) - 1.9, z);
    uv.push(.754, top ? .99 : 0);
    colors.push(baseStone.r,baseStone.g,baseStone.b);
    const first = row * (SEGMENTS + 1);
    for (let i = 0; i < SEGMENTS; i++) {
      indices.push(first + i, top ? first + i + 1 : center, top ? center : first + i + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const normals = geometry.attributes.normal, joined = new THREE.Vector3(), other = new THREE.Vector3();
  for (let row = 0; row <= ROWS; row++) {
    const a = row * (SEGMENTS + 1), b = a + SEGMENTS;
    joined.fromBufferAttribute(normals, a).add(other.fromBufferAttribute(normals, b)).normalize();
    normals.setXYZ(a, joined.x, joined.y, joined.z);
    normals.setXYZ(b, joined.x, joined.y, joined.z);
  }
  const stoneMaterial = new THREE.MeshStandardMaterial({ map, roughness: .94, vertexColors: true });
  const cliff = new THREE.Mesh(geometry, stoneMaterial);
  cliff.castShadow = true;
  cliff.receiveShadow = true;
  cliff.name = 'monte-hokage';
  return cliff;
}
