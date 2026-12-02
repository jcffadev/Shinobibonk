import * as THREE from 'three';
import { PEIN_RIKUDO, type RikudoPath } from '../game/peinRikudo.ts';

export const RIKUDO_ART = '/assets/shinobi-motion/pein-rikudo-invocacao-v1.png';
export const RIKUDO_SUMMONS = '/assets/shinobi-motion/pein-rikudo-invocacoes-v1.png';
export const CHIKUSHODO_ART = '/assets/shinobi-motion/pein-chikushodo-criaturas-v1.png';

export const CHIKUSHODO_SUMMONS = [
  { id: 'rinoceronte', height: .90, advance: .90, arc: .04 },
  { id: 'cao', height: .48, advance: 1.15, arc: .23 },
  { id: 'ave', height: 1.82, advance: 1.24, arc: .70 },
  { id: 'boi', height: .22, advance: 1.31, arc: .02 },
  { id: 'camaleao', height: .25, advance: .67, arc: .08 },
  { id: 'centopeia', height: .05, advance: .93, arc: .02 },
  { id: 'crustaceo', height: .44, advance: .31, arc: .04 },
  { id: 'panda', height: .63, advance: .12, arc: .02 },
] as const;

type AnimalCast = { index: number; toward: THREE.Vector3 };

const ORDER: readonly RikudoPath[] = ['deva', 'asura', 'human', 'animal', 'preta', 'naraka'];
const PAINT: Record<RikudoPath, string> = {
  deva: '#d8e8ff', asura: '#ffae69', human: '#9bdbff', animal: '#cfae76', preta: '#d098fb', naraka: '#d1a9ff',
};
const LIFE: Record<RikudoPath, number> = { deva: .48, asura: .26, human: .57, animal: .66, preta: .30, naraka: .86 };
type PathActor = { sprite: THREE.Sprite; ring: THREE.Mesh; map: THREE.Texture; castUntil: number; x: number; z: number };
type PathEvent = {
  path: RikudoPath; at: THREE.Vector3; floor: number; radius: number; age: number;
  stage: THREE.Object3D; paint: THREE.MeshBasicMaterial | THREE.SpriteMaterial; animal?: AnimalCast;
};

export function createPeinRikudoFx(scene: THREE.Scene, ground: (x: number, z: number) => number) {
  const root = new THREE.Group();
  root.name = 'invocacao-seis-caminhos';
  root.visible = false;
  scene.add(root);

  const textureLoader = new THREE.TextureLoader();
  const circle = new THREE.RingGeometry(.955, 1, 42).rotateX(-Math.PI / 2);
  const orb = new THREE.IcosahedronGeometry(.5, 1);
  const spirit = new THREE.CapsuleGeometry(.25, .51, 4, 7);
  const portal = new THREE.TorusGeometry(.5, .035, 6, 30);
  const actorRing = new THREE.MeshBasicMaterial({
    color: '#ceb0ff', opacity: .50, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  const actors = new Map<RikudoPath, PathActor>();
  const events: PathEvent[] = [];
  const animals = new Map<number, THREE.Texture>();
  let sheet: THREE.Texture | undefined;
  let animalSheet: THREE.Texture | undefined;
  let narakaMap: THREE.Texture | undefined;
  let nextAnimal = 0;
  let clock = Infinity;
  const center = new THREE.Vector3();
  let heading = 0;

  function load(path: string) {
    const tex = textureLoader.load(path);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    return tex;
  }
  function loadActors() {
    sheet ??= load(RIKUDO_ART);
    for (const [index, path] of ORDER.entries()) {
      if (actors.has(path)) continue;
      const map = sheet.clone();
      map.repeat.set(1 / 6, .5);
      const material = new THREE.SpriteMaterial({
        map, transparent: true, opacity: 0, alphaTest: .23, depthWrite: true,
      });
      const sprite = new THREE.Sprite(material);
      sprite.name = path;
      const angle = index * Math.PI / 3;
      const x = Math.sin(angle) * 2.65, z = Math.cos(angle) * 2.65;
      const ring = new THREE.Mesh(circle, actorRing);
      ring.scale.set(.67, 1, .67);
      root.add(sprite, ring);
      actors.set(path, { sprite, ring, map, castUntil: 0, x, z });
    }
  }
  function animalTexture(index: number, striking: boolean, left: boolean) {
    const columns = CHIKUSHODO_SUMMONS.length;
    const key = index * 4 + Number(striking) * 2 + Number(left);
    let map = animals.get(key);
    if (map) return map;
    animalSheet ??= load(CHIKUSHODO_ART);
    map = animalSheet.clone();
    map.repeat.set((left ? -1 : 1) / columns, .5);
    map.offset.set((index + Number(left)) / columns, striking ? 0 : .5);
    animals.set(key, map);
    return map;
  }
  function narakaTexture() {
    if (narakaMap) return narakaMap;
    narakaMap = load(RIKUDO_SUMMONS);
    narakaMap.repeat.set(.5, 1);
    narakaMap.offset.x = .5;
    return narakaMap;
  }
  function remove(e: PathEvent) {
    e.stage.removeFromParent();
    e.paint.dispose();
  }

  return {
    root,
    start(origin: THREE.Vector3, facing: THREE.Vector3) {
      loadActors();
      center.copy(origin);
      heading = Math.atan2(facing.x, facing.z);
      for (const actor of actors.values()) actor.castUntil = 0;
      clock = 0;
    },
    cast(path: RikudoPath, at: THREE.Vector3, radius = 1) {
      const actor = actors.get(path);
      if (actor) actor.castUntil = clock + (path === 'preta' ? .24 : .58);
      if (events.length >= 18) return;
      const y = ground(at.x, at.z);
      let stage: THREE.Object3D, paint: PathEvent['paint'];
      let animal: AnimalCast | undefined;
      if (path === 'animal') {
        const toward = at.clone().sub(center).setY(0);
        if (toward.lengthSq() < 1e-6) toward.set(Math.sin(heading), 0, Math.cos(heading));
        animal = { index: nextAnimal, toward: toward.normalize() };
        nextAnimal = (nextAnimal + 1) % CHIKUSHODO_SUMMONS.length;
      }
      if (animal || path === 'naraka') {
        const map = animal ? animalTexture(animal.index, false, false) : narakaTexture();
        paint = new THREE.SpriteMaterial({ map, opacity: .85, transparent: true, depthWrite: false, alphaTest: .22 });
        stage = new THREE.Sprite(paint);
      } else {
        paint = new THREE.MeshBasicMaterial({
          color: PAINT[path], opacity: .73, transparent: true, depthWrite: false, side: THREE.DoubleSide,
        });
        stage = new THREE.Group();
        if (path === 'human') {
          const body = new THREE.Mesh(spirit, paint);
          body.position.y = .49;
          const head = new THREE.Mesh(orb, paint);
          head.scale.setScalar(.43);
          head.position.y = 1.05;
          const trace = new THREE.Mesh(portal, paint);
          trace.rotation.x = Math.PI / 2;
          stage.add(body, head, trace);
        } else if (path === 'preta') {
          for (let i = 0; i < 3; i++) {
            const orbit = new THREE.Mesh(portal, paint);
            orbit.rotation.set(i * Math.PI / 3, i * 1.05, 0);
            stage.add(orbit);
          }
        } else {
          stage.add(new THREE.Mesh(circle, paint));
          if (path === 'deva') {
            const upper = new THREE.Mesh(circle, paint);
            upper.position.y = .25;
            upper.scale.setScalar(.88);
            stage.add(upper);
          } else {
            for (let i = 0; i < 3; i++) {
              const shock = new THREE.Mesh(orb, paint);
              shock.position.set(i * .25 - .25, .33 + i * .12, i * -.10);
              shock.scale.setScalar(.45);
              stage.add(shock);
            }
          }
        }
      }
      const point = at.clone();
      stage.name = path + '-efeito';
      root.add(stage);
      events.push({ path, at: point, floor: y, radius, age: 0, stage, paint, animal });
    },
    update(dt: number, origin: THREE.Vector3, camera: THREE.Camera, hidden: boolean) {
      clock += dt;
      const active = clock < PEIN_RIKUDO.duration + .36;
      root.visible = !hidden && (active || events.length > 0);
      const alpha = Math.min(1, clock / .16, Math.max(0, (PEIN_RIKUDO.duration + .36 - clock) / .36));
      center.lerp(origin, Math.min(1, dt * 12));
      for (const [index, path] of ORDER.entries()) {
        const actor = actors.get(path);
        if (!actor) continue;
        const { sprite, ring, map } = actor;
        const x = center.x + actor.x * Math.cos(heading) + actor.z * Math.sin(heading);
        const z = center.z - actor.x * Math.sin(heading) + actor.z * Math.cos(heading);
        const floor = ground(x, z), casting = actor.castUntil > clock;
        const size = (path === 'preta' ? 1.95 : 1.86) * (.84 + .16 * alpha);
        sprite.visible = active && !!map.image;
        sprite.position.set(x, floor + size * .5 + Math.sin(clock * 3.1 + index) * .026, z);
        sprite.scale.set(size, size, 1);
        sprite.material.opacity = alpha * .94;
        const left = (camera.position.x - x) * Math.cos(heading) - (camera.position.z - z) * Math.sin(heading) < 0;
        map.repeat.x = left ? -1 / 6 : 1 / 6;
        map.offset.set((index + Number(left)) / 6, casting ? 0 : .5);
        ring.visible = active && casting;
        ring.position.set(x, floor + .065, z);
      }
      for (let i = events.length - 1; i >= 0; i--) {
        const e = events[i];
        e.age += dt;
        const t = e.age / LIFE[e.path];
        if (t >= 1) { remove(e); events.splice(i, 1); continue; }
        const { x, z } = e.at;
        const fade = 1 - t;
        e.paint.opacity = fade * (e.path === 'preta' ? .62 : .9);
        const p = Math.min(1, t * 3.5);
        const stage = e.stage;
        if (e.animal) {
          const { index, toward } = e.animal;
          const motion = CHIKUSHODO_SUMMONS[index];
          const sprite = stage as THREE.Sprite;
          const right = camera.matrixWorld.elements;
          const left = right[0] * toward.x + right[2] * toward.z < 0;
          sprite.material.map = animalTexture(index, t >= .18, left);
          const size = Math.max(2.35, e.radius * 1.69) * (.86 + .14 * p);
          const approach = (1 - p) * Math.min(e.radius * .32, 1) * motion.advance;
          const sx = x - toward.x * approach, sz = z - toward.z * approach;
          const lift = (1 - p) * motion.height + Math.sin(t * Math.PI) * motion.arc;
          stage.position.set(sx, ground(sx, sz) + size * (.5 - 12 / 256) + lift, sz);
          stage.scale.set(size, size, 1);
          stage.visible = !!sprite.material.map.image;
        } else if (e.path === 'naraka') {
          const size = 3.5 * (.77 + .23 * p);
          stage.position.set(x, e.floor + size * .48 + Math.sin(t * Math.PI) * .43, z);
          stage.scale.set(size, size, 1);
          stage.visible = !!(e.paint as THREE.SpriteMaterial).map?.image;
        } else if (e.path === 'human') {
          stage.position.set(x, e.floor + .45 + t * 1.7, z);
          stage.scale.set(.84 * fade, 1 + .35 * t, .84 * fade);
          stage.rotation.y = t * 3;
        } else if (e.path === 'preta') {
          stage.position.set(THREE.MathUtils.lerp(x, center.x, t), e.floor + .7, THREE.MathUtils.lerp(z, center.z, t));
          stage.scale.setScalar((.55 + t * .6) * fade);
          stage.rotation.set(t, t * 3, -t);
        } else {
          stage.position.set(x, e.floor + .08, z);
          stage.scale.setScalar(e.radius * (.25 + .75 * p));
        }
      }
    },
    clear() {
      clock = Infinity;
      root.visible = false;
      events.forEach(remove);
      events.length = 0;
    },
    dispose() {
      root.removeFromParent();
      events.forEach(remove);
      events.length = 0;
      for (const actor of actors.values()) {
        actor.map.dispose();
        actor.sprite.material.dispose();
      }
      animals.forEach(map => map.dispose());
      animalSheet?.dispose();
      narakaMap?.dispose();
      sheet?.dispose();
      circle.dispose(); orb.dispose(); spirit.dispose(); portal.dispose(); actorRing.dispose();
    },
  };
}
