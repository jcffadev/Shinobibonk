import * as THREE from 'three';
import { SEXY_JUTSU } from '../game/cloneTechniques';

export function loadDisguiseRunSheet() {
  const source = new THREE.TextureLoader().load(SEXY_JUTSU.runSheet);
  source.colorSpace = THREE.SRGBColorSpace;
  source.magFilter = source.minFilter = THREE.NearestFilter;
  source.generateMipmaps = false;
  return source;
}

export function disguiseRunFrame(map: THREE.Texture, seconds: number, back: boolean, left: boolean) {
  const column = Math.floor(seconds * 13) % 4;
  map.repeat.set(left ? -.25 : .25, .5);
  map.offset.set((column + Number(left)) / 4, back ? 0 : .5);
}
