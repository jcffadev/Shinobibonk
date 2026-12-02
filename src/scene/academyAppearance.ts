import * as THREE from 'three';

const ACADEMY_GLB = '/assets/experimentos/naruto-academia.glb?v=2';

export type AcademyModelState = 'loading' | 'ready' | 'error';
export type AcademyPerformance = 'Attack' | 'Throw' | 'Seal' | 'Ultimate' | 'Hurt' | 'Defeat';
export const ACADEMY_PERFORMANCES: Record<string, { name: AcademyPerformance; seconds: number }> = {
  '1': { name: 'Attack', seconds: .43 },
  '2': { name: 'Throw', seconds: .47 },
  e: { name: 'Seal', seconds: .7 },
  r: { name: 'Ultimate', seconds: 1.13 },
  '3': { name: 'Hurt', seconds: .33 },
  '4': { name: 'Defeat', seconds: 1.47 },
};

export type AcademyMotion = {
  dt: number;
  moving: boolean;
  climbing: boolean;
  jump?: number;
  dash?: number;
  performance?: { name: AcademyPerformance; progress: number };
};

export function academyClip(motion: AcademyMotion) {
  const perf = motion.performance;
  if (perf?.name === 'Defeat') return 'Defeat';
  if (motion.dash !== undefined) return 'Dash';
  if (motion.jump !== undefined) return 'Jump';
  if (motion.climbing) return 'Climb';
  if (perf) {
    if (motion.moving && (perf.name === 'Attack' || perf.name === 'Throw' || perf.name === 'Seal')) return perf.name + 'Run';
    return perf.name;
  }
  return motion.moving ? 'Run' : 'Idle';
}

function release(root: THREE.Object3D) {
  const materials = new Set<THREE.Material>();
  const geometries = new Set<THREE.BufferGeometry>();
  const textures = new Set<THREE.Texture>();
  const skeletons = new Set<THREE.Skeleton>();
  root.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    geometries.add(object.geometry);
    if (object instanceof THREE.SkinnedMesh) skeletons.add(object.skeleton);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      materials.add(material);
      if (material.map) textures.add(material.map);
    }
  });
  geometries.forEach(geometry => geometry.dispose());
  materials.forEach(material => material.dispose());
  textures.forEach(texture => texture.dispose());
  skeletons.forEach(skeleton => skeleton.dispose());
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
  let mixer: THREE.AnimationMixer | undefined;
  const actions = new Map<string, THREE.AnimationAction>();
  let active: THREE.AnimationAction | undefined;
  root.name = 'Naruto Academia 3D';
  function animate(motion: AcademyMotion) {
    if (!mixer) return;
    const name = academyClip(motion);
    const next = actions.get(name);
    if (!next) return;
    root.userData.clip = name;
    const progress = name === 'Dash' ? motion.dash : name === 'Jump' ? motion.jump : motion.performance?.progress;
    const scrub = progress !== undefined && name !== 'Idle' && name !== 'Run' && name !== 'Climb';
    if (next !== active) {
      const blend = name === 'Dash' ? .035 : .09;
      next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
      if (active) {
        active.fadeOut(blend);
        next.fadeIn(blend);
      }
      active = next;
    }
    next.paused = scrub;
    if (scrub) next.time = Math.min(.9999, Math.max(0, progress)) * next.getClip().duration;
    mixer.update(motion.dt);
  }
  onState('loading');
  void import('three/addons/loaders/GLTFLoader.js').then(({ GLTFLoader }) => new GLTFLoader().loadAsync(ACADEMY_GLB)).then(({ scene: model, animations = [] }) => {
    if (disposed || !animations.some(clip => clip.name === 'Run') || !mountAcademyModel(root, model)) {
      release(model);
      if (!disposed) onState('error');
      return;
    }
    const oldMaterials = new Set<THREE.MeshStandardMaterial>();
    const paint = (original: THREE.MeshStandardMaterial) => {
      oldMaterials.add(original);
      if (original.map) {
        original.map.magFilter = THREE.LinearFilter;
        original.map.minFilter = THREE.LinearMipmapLinearFilter;
        original.map.anisotropy = 4;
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
    mixer = new THREE.AnimationMixer(model);
    for (const clip of animations) actions.set(clip.name, mixer.clipAction(clip));
    animate({ dt: 0, moving: false, climbing: false });
    loaded = true;
    onState('ready');
  }).catch(() => {
    if (!disposed) onState('error');
  });
  return {
    clip: () => loaded ? String(root.userData.clip ?? 'Idle') : undefined,
    update(position: THREE.Vector3, ground: number, heading: { x: number; z: number }, height: number, visible: boolean, motion?: AcademyMotion) {
      root.visible = visible && loaded;
      root.position.set(position.x, ground, position.z);
      root.rotation.y = Math.atan2(heading.x, heading.z);
      root.scale.setScalar(height);
      if (motion) animate(motion);
      return root.visible;
    },
    dispose() {
      disposed = true;
      mixer?.stopAllAction();
      if (mixer) mixer.uncacheRoot(mixer.getRoot());
      actions.clear();
      root.removeFromParent();
      release(root);
    },
  };
}
