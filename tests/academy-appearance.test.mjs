import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createAcademyAppearance, mountAcademyModel } from '../src/scene/academyAppearance.ts';

const glb = new URL('../public/assets/experimentos/naruto-academia.glb', import.meta.url);

test('a malha do Naruto é um GLB autocontido, com UV e volume nos três eixos', () => {
  const bytes = readFileSync(glb);
  assert.equal(bytes.toString('ascii', 0, 4), 'glTF');
  assert.equal(bytes.readUInt32LE(4), 2);
  assert.equal(bytes.readUInt32LE(8), bytes.length);
  const doc = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)));
  assert.equal(doc.meshes.length, 1);
  assert.equal(doc.skins.length, 1);
  assert.equal(doc.skins[0].joints.length, 16);
  assert.deepEqual(doc.animations.map(clip=>clip.name), [
    'Idle','Run','Jump','Dash','Climb','Attack','Throw','Seal','Ultimate','Hurt','Defeat','AttackRun','ThrowRun','SealRun',
  ]);
  assert.ok(doc.images.length && doc.images.every(image => Number.isInteger(image.bufferView)));
  assert.ok(doc.buffers.every(buffer => !buffer.uri));
  const painted = doc.meshes[0].primitives.find(primitive => primitive.attributes.TEXCOORD_0 !== undefined);
  assert.ok(painted);
  const positions = doc.accessors[painted.attributes.POSITION];
  assert.ok(positions.max.every((component, axis) => component - positions.min[axis] > .1));
});

test('a malha se centraliza nos pés e acompanha posição, rumo e escala do jogador', async t => {
  const source = new THREE.Mesh(new THREE.BoxGeometry(2, 4, 1), new THREE.MeshStandardMaterial());
  source.position.set(3, 5, -2);
  const scene = new THREE.Scene();
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async () => ({ scene: source, animations: [new THREE.AnimationClip('Run', 1, [])] }));
  let resolveReady;
  const ready = new Promise(resolve => { resolveReady = resolve; });
  const controller = createAcademyAppearance(scene, state => { if (state === 'ready') resolveReady(); });
  const root = scene.children[0];
  const point = new THREE.Vector3(7, 999, -4);
  const facing = new THREE.Vector3(1, 0, 0);
  assert.equal(controller.update(point, 3, facing, 1.2, true), false);
  await ready;
  assert.equal(controller.update(point, 3, facing, 1.2, true), true);
  assert.deepEqual(root.position.toArray(), [7, 3, -4]);
  assert.equal(root.rotation.y, Math.PI / 2);
  const bounds = new THREE.Box3().setFromObject(root);
  assert.ok(Math.abs(bounds.min.y - 3) < 1e-6 && Math.abs(bounds.max.y - 4.2) < 1e-6);
  assert.ok(Math.abs(bounds.getCenter(new THREE.Vector3()).x - point.x) < 1e-6);
  assert.equal(controller.update(point, 3, facing, 1.2, false), false);
  controller.dispose();
  assert.equal(scene.children.length, 0);
});

test('um modelo vazio é recusado e a falha de download mantém o sprite disponível', async t => {
  const root = new THREE.Group();
  assert.equal(mountAcademyModel(root, new THREE.Group()), false);
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async () => { throw new Error('teste offline'); });
  let resolveFailure;
  const failure = new Promise(resolve => { resolveFailure = resolve; });
  const states = [];
  const controller = createAcademyAppearance(new THREE.Scene(), state => {
    states.push(state);
    if (state === 'error') resolveFailure();
  });
  await failure;
  assert.deepEqual(states, ['loading', 'error']);
  assert.equal(controller.update(new THREE.Vector3(), 0, new THREE.Vector3(0, 0, 1), 1, true), false);
  controller.dispose();
});

test('o GLB real deforma a malha ao correr e executar dash e queda', async t => {
  const oldSelf = globalThis.self, oldBitmap = globalThis.createImageBitmap;
  globalThis.self = globalThis;
  globalThis.createImageBitmap = async () => ({width:4096,height:4096,close(){}});
  t.after(()=>{globalThis.self=oldSelf;globalThis.createImageBitmap=oldBitmap;});
  const gltf = await new GLTFLoader().parseAsync(Uint8Array.from(readFileSync(glb)).buffer,'');
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async () => gltf);
  const scene = new THREE.Scene();
  let settle;
  const ready = new Promise(resolve=>{settle=resolve;});
  const view = createAcademyAppearance(scene, state=>{if(state!=='loading')settle(state);});
  assert.equal(await ready,'ready');
  const parts=[];
  gltf.scene.traverse(o=>{if(o instanceof THREE.SkinnedMesh)parts.push(o);});
  assert.ok(parts.length,'a pele está ligada ao esqueleto exportado');
  const zero=new THREE.Vector3(), heading={x:0,z:1};
  const frame=(motion)=>{
    view.update(zero,0,heading,1,true,{dt:.05,moving:false,climbing:false,...motion});
    scene.updateMatrixWorld(true);
    return parts.flatMap(mesh=>Array.from({length:16},(_,i)=>{
      const index=Math.floor(i*mesh.geometry.attributes.position.count/16);
      return mesh.getVertexPosition(index,new THREE.Vector3()).toArray();
    }));
  };
  const idle=frame({});
  frame({moving:true});
  const run=frame({moving:true});
  assert.equal(view.clip(),'Run');
  assert.notDeepEqual(run,idle);
  assert.notDeepEqual(frame({moving:true}),run);
  const dash=frame({dash:.45});
  assert.equal(view.clip(),'Dash');
  assert.notDeepEqual(dash,run);
  frame({performance:{name:'Defeat',progress:.75}});
  assert.equal(view.clip(),'Defeat');
  view.dispose();
});
