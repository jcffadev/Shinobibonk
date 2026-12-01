import * as THREE from 'three';

const ACADEMY_GLB = '/assets/experimentos/naruto-academia.glb';

export type AcademyModelState = 'loading' | 'ready' | 'error';

function release(root: THREE.Object3D) {
  const materials = new Set<THREE.Material>();
  const geometries = new Set<THREE.BufferGeometry>();
  const textures = new Set<THREE.Texture>();
  root.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    geometries.add(object.geometry);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      materials.add(material);
      if (material.map) textures.add(material.map);
    }
  });
  geometries.forEach(geometry => geometry.dispose());
  materials.forEach(material => material.dispose());
  textures.forEach(texture => texture.dispose());
}

export function mountAcademyModel(root: THREE.Object3D, model: THREE.Object3D) {
  const bounds = new THREE.Box3().setFromObject(model);
  const height = bounds.max.y - bounds.min.y;
  if (!Number.isFinite(height) || height <= 0) return false;
  const center = bounds.getCenter(new THREE.Vector3());
  const fitted = new THREE.Group();
  fitted.add(model);
  fitted.position.set(-center.x / height, -bounds.min.y / height, -center.z / height);
  fitted.scale.setScalar(1 / height);
  root.add(fitted);
  return true;
}

export function createAcademyAppearance(scene: THREE.Scene, onState: (state: AcademyModelState) => void) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);
  let loaded = false;
  let disposed = false;
  onState('loading');
  void import('three/addons/loaders/GLTFLoader.js').then(({ GLTFLoader }) => new GLTFLoader().loadAsync(ACADEMY_GLB)).then(({ scene: model }) => {
    if (disposed || !mountAcademyModel(root, model)) {
      release(model);
      if (!disposed) onState('error');
      return;
    }
    const oldMaterials = new Set<THREE.MeshStandardMaterial>();
    const paint = (original: THREE.MeshStandardMaterial) => {
      oldMaterials.add(original);
      if (original.map) {
        original.map.magFilter = THREE.NearestFilter;
        original.map.minFilter = THREE.NearestMipmapLinearFilter;
        original.map.needsUpdate = true;
      }
      return new THREE.MeshBasicMaterial({ color: original.color, map: original.map, fog: false, toneMapped: false });
    };
    model.traverse(object => {
      if (object instanceof THREE.Mesh) {
        object.material = Array.isArray(object.material) ? object.material.map(paint) : paint(object.material);
      }
    });
    oldMaterials.forEach(material => material.dispose());
    loaded = true;
    onState('ready');
  }).catch(() => {
    if (!disposed) onState('error');
  });
  return {
    update(position: THREE.Vector3, ground: number, heading: THREE.Vector3, height: number, visible: boolean) {
      root.visible = visible && loaded;
      root.position.set(position.x, ground, position.z);
      root.rotation.y = Math.atan2(heading.x, heading.z);
      root.scale.setScalar(height);
      return root.visible;
    },
    dispose() {
      disposed = true;
      root.removeFromParent();
      release(root);
    },
  };
}
