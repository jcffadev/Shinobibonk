import * as THREE from 'three';
import { BIJUU, BIJUU_FRONT_SHEETS, bijuuSheetCell } from '../game/bijuu';

/** Aparição de chakra: usa as próprias silhuetas das Bijū, ancoradas no local do evento. */
export function createBijuuChakra() {
  const loader = new THREE.TextureLoader();
  const pages = new Map<number, THREE.Texture>();
  const poses = new Map<string, THREE.Texture>();
  function pose(beast: typeof BIJUU[number]) {
    const previous = poses.get(beast.id);
    if (previous) return previous;
    const { page, row } = bijuuSheetCell(BIJUU.indexOf(beast));
    let source = pages.get(page);
    if (!source) {
      source = loader.load(BIJUU_FRONT_SHEETS[page]);
      source.colorSpace = THREE.SRGBColorSpace;
      source.magFilter = THREE.NearestFilter;
      source.minFilter = THREE.NearestFilter;
      source.generateMipmaps = false;
      pages.set(page, source);
    }
    const map = source.clone();
    map.repeat.set(.25, 1 / 3);
    map.offset.set(0, (2 - row) / 3);
    poses.set(beast.id, map);
    return map;
  }
  const geometry = new THREE.RingGeometry(.89, 1, 48);
  const rings = new Set<THREE.MeshBasicMaterial>();
  const auras = new Set<THREE.SpriteMaterial>();
  return {
    make(tint: string, size: number) {
      const obj = new THREE.Group();
      const material = new THREE.SpriteMaterial({ color: '#faf0ff', transparent: true, alphaTest: .12, opacity: .86, depthWrite: false });
      const apparition = new THREE.Sprite(material);
      apparition.scale.set(size, size, 1);
      obj.add(apparition);
      auras.add(material);
      const ring = new THREE.MeshBasicMaterial({ color: tint, side: THREE.DoubleSide, transparent: true, opacity: .55, depthWrite: false });
      const seal = new THREE.Mesh(geometry, ring);
      seal.rotation.x = -Math.PI / 2;
      seal.scale.setScalar(size * .37);
      seal.position.y = .14;
      obj.add(seal);
      rings.add(ring);
      return {
        obj,
        set(beast: typeof BIJUU[number]) {
          material.map = pose(beast);
          material.needsUpdate = true;
        },
        update(clock: number, active: boolean) {
          apparition.visible = active;
          seal.visible = active;
          apparition.position.y = size * .54 + Math.sin(clock * 2.3) * .14;
          ring.opacity = .48 + Math.sin(clock * 2.3) * .16;
        },
      };
    },
    dispose() {
      geometry.dispose();
      for (const material of rings) material.dispose();
      for (const material of auras) material.dispose();
      for (const texture of poses.values()) texture.dispose();
      for (const texture of pages.values()) texture.dispose();
    },
  };
}
