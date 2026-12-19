import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import * as THREE from 'three';
import { installCanvasStub,load } from './helpers/load.mjs';
import { decodePng } from '../scripts/audit-walk-sheets.mjs';

installCanvasStub();
THREE.TextureLoader.prototype.load = function () { return new THREE.Texture(); };
const { VILLAGES, createVillageLayout, shuffledVillageSites, insideVillage, missionMapLayout, villageDeck, villageCanalX, villageSurface }=await load('/src/scene/villageLayout.ts');
const { createVillageGround, villageWater }=await load('/src/scene/villageTerrain.ts');
const { VILLAGE_LOTS }=await load('/src/scene/villageDistricts.ts');
const { createVillageScenery }=await load('/src/scene/villageScenery.ts');
const { createVillageNaturalProps }=await load('/src/scene/villageNature.ts');
const { createVillageTraversal, moveVillageActor }=await load('/src/scene/villageTraversal.ts');
const { createSolids, COLLISION_RULES }=await load('/src/scene/collision.ts');
const { foundationDistance }=await load('/src/scene/villageCollision.ts');
const { WATER, WATER_BODIES, createWater, waterSurfaceAt }=await load('/src/scene/water.ts');
const { MAP_BY_ID }=await load('/src/game/maps.ts');
const { WORLD_LIMIT }=await load('/src/game/worldScale.ts');
const sceneFixture=new Map();

test('árvores, bambus e rochas instanciadas têm volume, apoio no solo e lotes fixos', () => {
  const group = new THREE.Group();
  const atlas = new THREE.Texture();
  createVillageNaturalProps(group, [
    { kind: 0, x: 2, y: 1, z: 4, scale: 1.12 },
    { kind: 0, x: 5, y: 0, z: 7, scale: .9 },
    { kind: 0, x: 35, y: 0, z: 7, scale: 1.1 },
    { kind: 1, x: 2, y: 0, z: 7, scale: 1 },
    { kind: 2, x: 2, y: 0, z: 8, scale: 1 },
    { kind: 3, x: 2, y: 0, z: 9, scale: 1 },
  ], atlas, '#ffffff');
  assert.deepEqual(group.children.map(node => node.count), [2, 1, 1, 1, 1]);
  assert.equal(group.children[0].geometry, group.children[1].geometry);
  const bounds = new THREE.Box3();
  for (const node of group.children) {
    assert.ok(node instanceof THREE.InstancedMesh);
    assert.equal(node.material.map, atlas);
    node.geometry.computeBoundingBox();
    bounds.copy(node.geometry.boundingBox);
    assert.ok(bounds.min.y < 0 && bounds.min.y > -.3, node.name);
    const tree = ['arvores-de-copa-larga', 'pinheiros'].includes(node.name);
    assert.ok(bounds.max.y > (tree ? 4 : 1.35) && bounds.max.y < 4.5, node.name);
    assert.ok(bounds.max.z - bounds.min.z > (node.name==='pinheiros'?1.4:tree?2:1), node.name);
    assert.ok(node.geometry.getAttribute('position').count < 3000, node.name);
  }
  const tree = group.children[0];
  const instance = new THREE.Matrix4();
  tree.getMatrixAt(0, instance);
  const position = new THREE.Vector3().setFromMatrixPosition(instance);
  assert.ok(position.distanceTo(new THREE.Vector3(2, .96, 4)) < .0001);
  const camera = new THREE.PerspectiveCamera(45, 1, .1, 50);
  for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    camera.position.set(2 + Math.sin(angle) * 8, 5, 4 + Math.cos(angle) * 8);
    camera.lookAt(2, 3, 4);
    camera.updateMatrixWorld();
    group.updateMatrixWorld(true);
    const current = new THREE.Matrix4();
    tree.getMatrixAt(0, current);
    assert.ok(current.equals(instance));
  }
  const konoha = sceneFor('folha');
  assert.ok(konoha.scenery.root.getObjectByName('arvores-de-copa-larga'));
  assert.ok(konoha.scenery.root.getObjectByName('pinheiros'));
  for(const [body,leaves] of [['arvores-de-copa-larga','folhagem-copas'],['pinheiros','folhagem-pinheiros']]){
    const trunk=konoha.scenery.root.getObjectByName(body);
    const foliage=konoha.scenery.root.getObjectByName(leaves);
    assert.equal(foliage.count,trunk.count);
    assert.deepEqual(foliage.instanceMatrix.array,trunk.instanceMatrix.array);
    assert.ok(foliage.material.alphaTest>0);
    foliage.geometry.computeBoundingBox();
    assert.ok(foliage.geometry.boundingBox.getSize(new THREE.Vector3()).z>2);
  }
  assert.ok(konoha.scenery.root.getObjectByName('bambuzais'));
  assert.ok(konoha.scenery.root.getObjectByName('rochas-com-musgo'));
  const meshes=[konoha,...['areia','pedra','nevoa'].map(map=>sceneFor(map,6308))]
    .map(({scenery})=>scenery.root.getObjectByName('rochas-com-musgo'));
  for(const mesh of meshes){
    assert.ok(mesh?.isInstancedMesh);
    for(const name of ['position','normal','uv','color']){
      assert.ok(mesh.geometry.getAttribute(name).array.every(Number.isFinite),name);
    }
  }
  const rockColumns=meshes.slice(1).map(mesh=>Math.floor(mesh.geometry.attributes.uv.getX(0)*4));
  assert.equal(new Set(rockColumns).size,3,'cada material regional ocupa uma coluna própria do atlas');
});

test('a trilha do Monumento dos Hokages conserva vértices e normais finitos', () => {
  for (const seed of [0, 6308, 142]) {
    let shelves = 0;
    sceneFor('folha',seed).scenery.root.traverse(mesh => {
      if (mesh.name !== 'monte-hokage-trilha') return;
      shelves++;
      for (const name of ['position', 'normal']) {
        assert.ok(mesh.geometry.getAttribute(name).array.every(Number.isFinite), name+' / '+seed);
      }
    });
    assert.ok(shelves > 1);
  }
});

function sceneFor(map,seed=0) {
  const key=map+':'+seed;
  const cached=sceneFixture.get(key);
  if(cached)return cached;
  const layout=createVillageLayout(map,seed),waters=villageWater(map),ground=createVillageGround(layout,waters);
  const solids=createSolids();
  const scene=new THREE.Scene();
  const scenery=createVillageScenery(scene,MAP_BY_ID[map],layout,ground,waters,solids);
  const result={layout,waters,ground,solids,scenery,scene};
  sceneFixture.set(key,result);
  return result;
}

function explore(solids,from={x:0,z:0},extent={x:43,north:-73,south:9}) {
  const queue=[from],seen=new Set([`${from.x},${from.z}`]);
  for(let n=0;n<queue.length;n++) {
    const p=queue[n];
    for(const [dx,dz] of [[0,-1],[0,1],[-1,0],[1,0]]) {
      const x=p.x+dx,z=p.z+dz,key=`${x},${z}`;
      if(Math.abs(x)>extent.x||z<extent.north||z>extent.south||seen.has(key)||!solids.isFree(x,z,.2))continue;
      seen.add(key);queue.push({x,z});
    }
  }
  return seen;
}

test('o balanço sempre fica acessível no pátio da Academia de Konoha', () => {
  for (const seed of [0, 3497, 6308]) {
    const { layout, ground, scenery, solids } = sceneFor('folha', seed);
    const academy = layout.lots.find(lot => lot.style === 'academy');
    const marker = scenery.landmarks.find(point => point.id === 'academy-swing');
    const tree = scenery.root.getObjectByName('balanco-da-academia');
    const swing = tree.getObjectByName('balanco-assento-e-cordas');
    const seat = swing.getObjectByName('balanco-assento');
    assert.ok(marker.x < academy.x && marker.z > academy.z + academy.depth / 2);
    assert.ok(solids.isFree(marker.x, marker.z, .17), 'o assento não cria uma parede no pátio');
    for (const end of [marker.z, marker.z + 1.5, marker.z + 3]) {
      assert.ok(solids.isFree(marker.x, end, .17), 'a entrada do pátio está aberta até a rua');
      assert.ok(Math.abs(ground(marker.x, end) - ground(marker.x, marker.z)) < .17);
    }
    assert.ok(solids.big.some(solid => solid.x === tree.position.x && solid.z === tree.position.z && solid.r < .6));
    const reached = explore(solids);
    assert.ok([-1, 0, 1].some(dx => [-1, 0, 1].some(dz =>
      reached.has(`${Math.round(marker.x) + dx},${Math.round(marker.z) + dz}`))), 'dá para chegar pelo chão');
    scenery.update(0);
    const before = seat.getWorldPosition(new THREE.Vector3());
    assert.ok(Math.abs(before.x - marker.x) < .001 && Math.abs(before.z - marker.z) < .03);
    assert.ok(before.y - ground(marker.x, marker.z) > .44 && before.y - ground(marker.x, marker.z) < .92);
    scenery.update(1);
    const after = seat.getWorldPosition(new THREE.Vector3());
    assert.ok(Math.abs(before.z - after.z) > .08, 'cordas e assento oscilam juntos');
    assert.equal(tree.rotation.x, 0, 'a árvore não gira com o assento');
    scenery.update(0);
  }
  for (const id of ['areia', 'pedra', 'nevoa']) assert.equal(sceneFor(id).scenery.landmarks.length, 0);
  const canvas = readFileSync(new URL('../src/scene/GameCanvas.tsx', import.meta.url), 'utf8');
  assert.match(canvas, /landmarks\.find\(point=>point\.id===id\)/, 'o marcador inicial aceita rota');
  assert.match(canvas, /kind:'landmark' as const/, 'a missão publica o marcador fixo');
});

test('a Pedra Memorial tem base assentada e faces fechadas em Konoha', () => {
  const { ground, scenery, solids } = sceneFor('folha', 6308);
  const marker = scenery.landmarks.find(point => point.id === 'memorial-stone');
  const root = scenery.root.getObjectByName('pedra-memorial');
  const stone = root.getObjectByName('pedra-memorial-facetada');
  const base = root.getObjectByName('pedra-memorial-base');
  assert.equal(root.position.x, marker.x);
  assert.equal(root.position.z, marker.z);
  assert.equal(root.position.y, ground(marker.x, marker.z));
  root.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(base);
  assert.ok(Math.abs(box.min.y - (root.position.y + .027)) < .002);
  assert.ok(Math.abs(ground(marker.x, marker.z + 2.25) - root.position.y) < .05, 'a clareira apoia todo o piso');
  assert.ok(solids.isFree(marker.x, marker.z + 2, .17), 'a borda do piso deixa passar');
  const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  for (const [dx, dz] of directions) {
    const origin = new THREE.Vector3(marker.x + dx * 3, root.position.y + 1.36, marker.z + dz * 3);
    const ray = new THREE.Raycaster(origin, new THREE.Vector3(-dx, 0, -dz));
    assert.ok(ray.intersectObject(stone).length, 'a pedra tem face sólida para todos os lados');
  }
  assert.ok(root.getObjectByName('pedra-memorial-oferendas'));
});

test('novas partidas usam as vilas e uma partida antiga retoma em mapas_basicos',()=>{
  assert.equal(missionMapLayout(null),'vilas');
  assert.equal(missionMapLayout({}),'mapas_basicos');
  assert.equal(missionMapLayout({mapLayout:'mapas_basicos'}),'mapas_basicos');
  assert.equal(missionMapLayout({mapLayout:'vilas'}),'vilas');
  const canvas=readFileSync(new URL('../src/scene/GameCanvas.tsx',import.meta.url),'utf8');
  assert.match(canvas,/mapLayout:MapLayout=enabledRef.current\?missionMapLayout\(resume\):'mapas_basicos'/);
  assert.match(canvas,/mapLayout,villageSeed,surfaceElevation:hagoromoEvent\?hagoromoEvent\.origin\.elevation:traversal\.elevation/);
  assert.match(canvas,/resume.villageSeed\?\?0/);
  assert.match(canvas,/villageActive=false;traversal.reset\(\)/);
});

for(const map of Object.keys(VILLAGES))test(`${map} permite atravessar entrada e ir às praças e aos eventos`,()=>{
  const {layout,ground,waters,solids,scenery}=sceneFor(map);
  assert.ok(Math.abs(ground(0,0))<.5);
  for(let z=2;z>=layout.entry.z-1;z--)assert.ok(solids.isFree(layout.entry.x,z,.27),`entrada em z=${z}`);
  const seen=explore(solids);
  assert.ok(seen.has(`${layout.plaza.x},${layout.plaza.z}`));
  const connected=[...seen].filter(key=>{
    const [x,z]=key.split(',').map(Number);
    return insideVillage(layout,x,z);
  });
  assert.ok(connected.length>900,`piso conectado: ${connected.length} m² amostrados`);
  const available=layout.sites.filter(site=>solids.isFree(site.x,site.z,2.5,true)
    &&waterSurfaceAt(map,site.x,site.z,waters)===-Infinity
    &&seen.has(`${site.x},${site.z}`));
  assert.ok(available.length>=7,`pontos de evento livres: ${available.length}`);
  const shuffled=shuffledVillageSites(layout,4);
  const chosen=shuffled.find(site=>available.includes(site));
  assert.ok(chosen&&insideVillage(layout,chosen.x,chosen.z));
  const placements=[];
  for(let i=0;i<12;i++){
    const site=shuffled.find(p=>solids.isFree(p.x,p.z,2.5,true)
      &&waterSurfaceAt(map,p.x,p.z,waters)===-Infinity
      &&seen.has(`${p.x},${p.z}`)
      &&placements.every(previous=>Math.hypot(p.x-previous.x,p.z-previous.z)>6));
    if(site)placements.push(site);
  }
  assert.equal(placements.length,12,'NPCs e eventos cabem em rotas acessíveis dentro da vila');
  assert.equal(villageSurface(layout,layout.plaza.x,layout.plaza.z),'plaza');
  const buildings=scenery.root.children.filter(mesh=>mesh.name==='village-architecture');
  const vertices=buildings.reduce((sum,mesh)=>sum+mesh.geometry.attributes.position.count,0);
  assert.ok(layout.lots.length>=VILLAGE_LOTS[map].length);
  assert.ok(vertices>10000&&buildings.every(mesh=>mesh.isMesh&&mesh.material.map));
  for(const lot of VILLAGE_LOTS[map]){
    assert.equal(solids.isFree(lot.x,lot.z,0),false,'o corpo visível da casa tem colisão');
  }
  sceneFor(map).scene.updateMatrixWorld(true);
  const poses=buildings.map(mesh=>mesh.matrixWorld.clone());
  const camera=new THREE.PerspectiveCamera();
  camera.position.set(15,8,-22);camera.lookAt(0,0,-28);
  sceneFor(map).scene.updateMatrixWorld(true);
  assert.ok(buildings.every((mesh,i)=>mesh.matrixWorld.equals(poses[i])),'câmera não gira fachadas');
});

test('colisão atual usa o limite do muro e o contato redondo do tronco',()=>{
  const solids=createSolids();
  solids.addBox(0,0,2,.5,2.4);
  solids.add(9,0,.33,false,3.8);
  const side={x:2.11,z:.69};
  assert.equal(solids.resolve(side),false,'canto fora do círculo do pé');
  const touched={x:1,z:.57};
  assert.equal(solids.resolve(touched),true);
  assert.ok(Math.abs(touched.z-(.5+COLLISION_RULES.playerRadius))<.005);
  assert.equal(solids.resolve({x:1,z:.49},COLLISION_RULES.playerRadius,2.4),false,'já está acima');
  const trunk={x:9.37,z:0};
  assert.equal(solids.resolve(trunk),true);
  assert.ok(Math.abs(trunk.x-9.5)<.005);
  solids.addBox(9,8,1,.5,2.2);
  const enemy={x:7.8,z:7.9};
  assert.equal(solids.resolveBig(enemy),true);
  assert.ok(enemy.x<7.66,'casa na célula vizinha também resolve a colisão');
});

test('segurar a direção sobe paredes retas e troncos; soltar a parede e retomar no telhado respeita o apoio',()=>{
  const solids=createSolids();
  const wall=solids.addBox(0,0,2,.5,3.6);
  solids.add(7,0,.43,false,2.9);
  const traversal=createVillageTraversal(solids.all);
  const player={x:0,z:.68},forward={x:0,z:-1};
  assert.equal(traversal.jump(player,{x:0,z:1},0),false);
  assert.equal(traversal.jump(player,forward,0),true);
  traversal.advance(player,{x:0,z:0},0,.1);
  assert.equal(traversal.elevation,0);
  for(let i=0;i<42;i++)traversal.advance(player,forward,0,1/60);
  assert.equal(traversal.elevation,3.6);
  assert.ok(foundationDistance(player.x,player.z,wall)<0);
  assert.equal(traversal.climbing,false);
  traversal.restore(player,3.6,0);
  assert.equal(traversal.elevation,3.6);
  player.z=3;
  for(let i=0;i<80;i++)traversal.advance(player,{x:0,z:1},0,1/60);
  assert.equal(traversal.elevation,0);
  Object.assign(player,{x:7,z:.6});
  assert.equal(traversal.jump(player,forward,0),true);
  traversal.advance(player,forward,0,.1);
  assert.ok(traversal.elevation>0);
  assert.equal(traversal.jump(player,forward,0),false);
  assert.equal(traversal.climbing,false);
});

test('Kiri cava um canal próprio: a ponte se apoia nas duas margens e passa acima da água',()=>{
  const village=sceneFor('nevoa');
  assert.equal(village.waters.length,WATER_BODIES.nevoa.length+1);
  const bridgeMeshes=village.scenery.root.children.filter(mesh=>mesh.name==='ponte-detalhes');
  assert.ok(bridgeMeshes.length>0&&bridgeMeshes.length<=village.layout.bridges.length*5);
  for(const bridge of village.layout.bridges) {
    const x=villageCanalX(bridge.z),z=bridge.z;
    assert.ok(village.ground(x,z)<WATER.level);
    assert.equal(waterSurfaceAt('nevoa',x,z,village.waters),WATER.level);
    assert.ok(villageDeck(village.layout,village.ground,x,z)>WATER.level+.35);
    for(const side of [-1,1]){
      const end=x+bridge.halfSpan*side*.999999;
      assert.ok(Math.abs(villageDeck(village.layout,village.ground,end,z)-village.ground(end,z))<.13);
    }
  }
});

test('mapas novos mantêm o relevo interno baixo e horizonte proporcionado',()=>{
  const arches=sceneFor('areia').scenery.root.children.filter(mesh=>mesh.name==='arco-arenito');
  assert.equal(arches.length,2);
  for(const {geometry} of arches){
    geometry.computeBoundingBox();
    assert.ok(geometry.boundingBox.max.x-geometry.boundingBox.min.x>14);
    assert.ok(geometry.index.array.every(index=>index<geometry.attributes.position.count));
  }
  for(const map of Object.keys(VILLAGES)) {
    const {ground}=sceneFor(map);
    let highest=0,ledge=0;
    for(let x=-74;x<=74;x+=2)for(let z=-74;z<=74;z+=2){
      const h=ground(x,z);
      highest=Math.max(highest,h);
      if(h>.8)ledge++;
    }
    assert.ok(highest<5,`${map}: ${highest}`);
    assert.ok(ledge>180,`${map}: ${ledge} amostras acima de .8 m`);
  }
});


test('escada de Konoha aceita o avanço a pé degrau por degrau e perde o apoio fora da escada',()=>{
  const {solids,ground}=sceneFor('folha');
  const x=7.85,z=-15.4;
  const start=ground(x,z+2);
  let feet=start;
  for(let i=0;i<8;i++){
    const p={x,z:z+1.89-i*.54};
    feet=solids.stairTop(p.x,p.z,feet);
    assert.ok(Math.abs(feet-start-(i+1)*.15)<.0001);
    assert.equal(solids.resolve(p,COLLISION_RULES.playerRadius,feet),false);
  }
  assert.equal(solids.stairTop(x+2,z,feet),-Infinity);
});


test('dash percorre os degraus sem atravessar as escadas de Konoha',()=>{
  const {solids,ground}=sceneFor('folha',3497);
  const direction={x:0,z:-1};
  for(const [x,z,treads] of [[0,-5,5],[7.85,-13,8]]){
    const point={x,z},traversal=createVillageTraversal(solids.all);
    const base=x===0?ground(0,-8):ground(x,-13.4);
    const tops=[];
    for(let i=0;i<treads;i++){
      tops.push(moveVillageActor(point,direction,.52,0,.045,traversal,solids,ground,76));
      const surface=solids.stairTop(point.x,point.z,tops.at(-1));
      assert.ok(tops.at(-1)+.0001>=surface,'o pé continua acima da face que atravessou');
    }
    assert.ok(Math.max(...tops)>base+.65,'a escada sobe no dash');
    assert.ok(point.z<z-1.9,'a escada permanece transitável');
  }
});

test('telhados das casas de Konoha apoiam os pés na malha até o beiral',()=>{
  for(const seed of [0,3497,6308]){
    const {layout,ground,solids,scenery}=sceneFor('folha',seed);
    const buildings=scenery.root.children.filter(child=>child.name==='village-architecture');
    scenery.root.updateMatrixWorld(true);
    for(const lot of layout.lots){
      assert.ok(solids.big.some(s=>s.x===lot.x&&s.z===lot.z&&s.roof), 'cada lote tem cobertura andável');
    }
    const examples=[
      layout.lots.find(lot=>lot.shape==='rect'&&!lot.turns&&!lot.style&&lot.use==='house'),
      layout.lots.find(lot=>lot.shape==='round'&&!lot.turns&&!lot.style&&lot.use==='house'),
      layout.lots.find(lot=>lot.shape==='rect'&&lot.turns&&!lot.style&&lot.use==='house'),
      layout.lots.find(lot=>lot.shape==='rect'&&!lot.turns&&!lot.style&&lot.use==='shop'),
    ].filter(Boolean);
    assert.ok(examples.length>=2);
    for(const lot of layout.lots.filter(lot=>lot.use==='shop'&&lot.style!=='bathhouse'&&lot.style!=='academy')){
      const offset=lot.front*(lot.depth/2+.49);
      const x=lot.x+(lot.turns??0)*offset,z=lot.z+(lot.turns?0:offset);
      const canopy=solids.all.find(s=>Math.abs(s.x-x)<.001&&Math.abs(s.z-z)<.001&&s.roof);
      const hits=new THREE.Raycaster(new THREE.Vector3(x,40,z),new THREE.Vector3(0,-1,0)).intersectObjects(buildings,false);
      assert.ok(canopy&&hits.some(hit=>Math.abs(canopy.roof(x,z)-hit.point.y)<.002),`toldo em ${x}, ${z}: ${canopy?.roof(x,z)} vs. ${hits.map(hit=>hit.point.y)}`);
      assert.ok(canopy.bottom>ground(lot.x,lot.z)+2,'passeio livre sob o toldo');
    }
    for(const lot of examples){
      const {x,z}=lot;
      const shell=solids.big.find(s=>s.x===x&&s.z===z&&s.roof);
      const direction={x:-1,z:0};
      const player={x:x+shell.r+.28,z};
      const traversal=createVillageTraversal(solids.all);
      const base=ground(player.x,z);
      const rim={x:x+shell.r+.12,z};
      const edgeHeight=shell.roof(rim.x,rim.z);
      assert.ok(edgeHeight>shell.top,'apoio além da parede');
      assert.ok(shell.roof(x,z)>edgeHeight+.40,'o topo segue a inclinação');
      for(const probe of [rim,{x:x+shell.r*.61,z},{x,z}]){
        const ray=new THREE.Raycaster(new THREE.Vector3(probe.x,40,probe.z),new THREE.Vector3(0,-1,0));
        const hit=ray.intersectObjects(buildings,false)[0];
        assert.ok(hit&&Math.abs(shell.roof(probe.x,probe.z)-hit.point.y)<.002);
      }
      assert.equal(traversal.jump(player,direction,base),true);
      for(let i=0;i<100&&traversal.climbing;i++){
        moveVillageActor(player,direction,.10,0,1/60,traversal,solids,ground,WORLD_LIMIT);
      }
      assert.equal(traversal.climbing,false);
      traversal.restore(player,traversal.elevation,base);
      assert.ok(Math.abs(traversal.elevation-shell.roof(player.x,player.z))<.003);

      // Da parede ao ponto alto e de volta ao beiral em um dash, sempre com o pé na face de apoio.
      const move=(heading,stride)=>moveVillageActor(player,heading,stride,0,stride/15,traversal,solids,ground,WORLD_LIMIT);
      while(player.x>x+.31){
        const before=player.x;
        assert.ok(Math.abs(move(direction,.24)-shell.roof(player.x,player.z))<.003);
        assert.ok(player.x<before-.20,'parede não barra quem já chegou ao telhado');
      }
      while(player.x<rim.x-.002){
        const stride=Math.min(.52,rim.x-player.x);
        const before=player.x;
        assert.ok(Math.abs(move({x:1,z:0},stride)-shell.roof(player.x,player.z))<.003);
        assert.ok(player.x>before+stride-.002);
      }
      const beforeFall=traversal.elevation;
      for(let i=0;i<45;i++)moveVillageActor(player,{x:1,z:0},i===0?.68:0,0,1/60,traversal,solids,ground,WORLD_LIMIT);
      assert.ok(traversal.elevation<beforeFall-1,'ao sair do beiral volta a cair');
      assert.ok(Math.abs(traversal.elevation-ground(player.x,player.z))<.01);
    }
  }
});

test('lateral alta da escadaria bloqueia o dash vindo da rua',()=>{
  const {solids,ground}=sceneFor('folha',6308);
  const player={x:5.7,z:-16.7};
  const traversal=createVillageTraversal(solids.all);
  const base=ground(player.x,player.z);
  const edge=7.85-2.22/2;
  for(let i=0;i<6;i++){
    const height=moveVillageActor(player,{x:1,z:0},.76,0,.05,traversal,solids,ground,WORLD_LIMIT);
    assert.ok(player.x<=edge-COLLISION_RULES.playerRadius+.005);
    assert.ok(height<base+.30,'permanece na rua, sem entrar no bloco ou subir pela lateral');
  }
  const tread=solids.all.find(s=>s.stair&&s.x===7.85&&s.z>-13.6);
  const alongside={x:edge-.12,z:tread.z};
  const street=ground(alongside.x,alongside.z);
  assert.ok(tread.top>street+.10);
  assert.ok(Math.abs(moveVillageActor(alongside,{x:0,z:0},0,0,.05,createVillageTraversal(solids.all),solids,ground,WORLD_LIMIT)-street)<.01,
    'o alcance do corpo pela lateral não dá apoio fora do degrau');
});

test('cidades sorteiam lotes, entrada e eventos por semente sem bloquear os bairros',()=>{
  for(const map of Object.keys(VILLAGES)){
    const seed=6308;
    const {layout,ground,waters,solids}=sceneFor(map,seed);
    const other=createVillageLayout(map,seed+1);
    assert.deepEqual(layout.lots,createVillageLayout(map,seed).lots);
    assert.notDeepEqual(layout.lots,other.lots);
    assert.deepEqual(shuffledVillageSites(layout,seed),shuffledVillageSites(layout,seed));
    assert.notDeepEqual(shuffledVillageSites(layout,seed),shuffledVillageSites(layout,seed+1));
    for(const lot of layout.lots){
      assert.ok(!solids.isFree(lot.x,lot.z,0));
      assert.ok(Number.isFinite(ground(lot.x,lot.z)));
    }
    const connected=explore(solids),chosen=[];
    const spots=shuffledVillageSites(layout,seed);
    for(let i=0;i<12;i++){
      const site=spots.find(p=>solids.isFree(p.x,p.z,2.5,true)&&waterSurfaceAt(map,p.x,p.z,waters)===-Infinity
        &&connected.has(p.x+','+p.z)&&chosen.every(o=>Math.hypot(o.x-p.x,o.z-p.z)>6));
      if(site)chosen.push(site);
    }
    assert.equal(chosen.length,12,map);
    if(map==='folha'){
      assert.ok(layout.lots.length>=60);
      assert.ok(connected.has('-39,-43')&&connected.has('39,-43'));
    }
  }
});


test('escadas de Konoha têm um piso por trecho, sem faces sobrepostas na mesma altura',()=>{
  const {scenery,solids}=sceneFor('folha',6308);
  const floors=[];
  for(const mesh of scenery.root.children.filter(child=>child.name==='village-stairs')){
    const pos=mesh.geometry.attributes.position;
    for(let i=0;i<pos.count;i+=6){
      const points=Array.from({length:6},(_,j)=>[pos.getX(i+j),pos.getY(i+j),pos.getZ(i+j)]);
      const top=points[0][1];
      if(points.some(p=>Math.abs(p[1]-top)>.0001))continue;
      const x=points.map(p=>p[0]),z=points.map(p=>p[2]);
      floors.push({left:Math.min(...x),right:Math.max(...x),from:Math.min(...z),to:Math.max(...z),top});
    }
  }
  assert.equal(floors.length,solids.all.filter(solid=>solid.stair).length);
  for(const [i,floor] of floors.entries())for(const next of floors.slice(i+1)){
    const width=Math.min(floor.right,next.right)-Math.max(floor.left,next.left);
    const depth=Math.min(floor.to,next.to)-Math.max(floor.from,next.from);
    assert.ok(width<.0001||depth<.0001||Math.abs(floor.top-next.top)>.0001,'dois pisos disputando os mesmos pixels');
  }
});

test('o terraço lateral dá passagem entre duas ruas nos dois sentidos',()=>{
  const {solids,ground}=sceneFor('folha',6308);
  for(const [from,end,heading] of [[-12.9,-26.1,-1],[-26.1,-12.9,1]]){
    const traversal=createVillageTraversal(solids.all);
    const point={x:7.85,z:from};
    const levels=[];
    for(let i=0;i<54;i++){
      levels.push(moveVillageActor(point,{x:0,z:heading},.25,0,.05,traversal,solids,ground,WORLD_LIMIT));
    }
    assert.ok(Math.max(...levels)>1.0);
    assert.ok(Math.abs(point.z-end)<.55,'o outro lado da passagem está acessível');
    assert.ok(Math.abs(levels.at(-1)-ground(point.x,point.z))<.05);
  }
});

test('Konoha ocupa aproximadamente 80% da área jogável com bairros conectados',()=>{
  const {layout,ground,waters,solids}=sceneFor('folha',6308);
  let total=0,urban=0;
  for(let z=-WORLD_LIMIT;z<=WORLD_LIMIT;z++)for(let x=-WORLD_LIMIT;x<=WORLD_LIMIT;x++){
    total++;
    if(insideVillage(layout,x,z))urban++;
  }
  assert.ok(urban/total>=.78&&urban/total<=.85,'proporção do tecido urbano: '+urban/total);
  assert.ok(layout.lots.length>=150);
  const connected=explore(solids,{x:0,z:0},{x:WORLD_LIMIT,north:-WORLD_LIMIT,south:WORLD_LIMIT});
  for(const [x,z] of [[64,-26],[-64,-26],[2,62],[47,59],[-20,50],[1,-51]]){
    assert.ok(connected.has(x+','+z),'ligação com o bairro '+x+','+z);
  }
  assert.equal(layout.bridges.length,3);
  for(const bridge of layout.bridges){
    assert.equal(waterSurfaceAt('folha',bridge.x,bridge.z,waters),WATER.level);
    assert.ok(villageDeck(layout,ground,bridge.x,bridge.z)>WATER.level+.48);
  }
});


const pngs=new Map();
function useNpcPngs(t, deferred) {
  t.mock.method(THREE.TextureLoader.prototype,'load',function(path) {
    if(!path.includes('shinobi'))return new THREE.Texture();
    if(!pngs.has(path))pngs.set(path,decodePng(new URL('../public'+path,import.meta.url)));
    const image=pngs.get(path);
    const texture=new THREE.Texture(path===deferred?.path ? null : image);
    if (path===deferred?.path) Object.assign(deferred,{texture,image});
    return texture;
  });
  let crop;
  t.mock.method(globalThis.document,'createElement',()=>({
    getContext:()=>({
      drawImage:(image,x,y)=>{crop={image,x,y};},
      getImageData:(_x,_y,w,h)=>{
        const data=new Uint8ClampedArray(w*h*4);
        for(let y=0;y<h;y++)for(let x=0;x<w;x++)data[(y*w+x)*4+3]=crop.image.alpha(crop.x+x,crop.y+y);
        return {data};
      },
    }),
  }));
}
test('as construções ficam fixas e a pixel art dos NPCs tem apoio, animação e clique em todos os ângulos',async t=>{
  useNpcPngs(t);
  const {createMissionStructures}=await load('/src/scene/missionStructures.ts');
  const {createMissionNpcs,missionNpcForEvent}=await load('/src/scene/missionNpcs.ts');
  const {portraitRegion}=await load('/src/game/evolution.ts');
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(52,1,.1,40);
  const structures=createMissionStructures(),npcs=createMissionNpcs();
  const zetsu=npcs.create('zetsu'),npc=zetsu.root;
  const objects=[npc,...['guardian','ramen','merchant','altar'].map(kind=>structures.make(kind,0x85caec).obj)];
  for(const [i,obj] of objects.entries()){
    obj.position.set(i*3,0,0);
    scene.add(obj);
  }
  scene.updateMatrixWorld(true);
  const poses=objects.map(obj=>obj.matrixWorld.clone());
  const ray=new THREE.Raycaster();
  for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
    for(const [i,obj] of objects.entries()){
      camera.position.set(obj.position.x+Math.sin(angle)*6,.52,Math.cos(angle)*6);
      camera.lookAt(obj.position.x,.52,obj.position.z);
      camera.updateMatrixWorld();
      scene.updateMatrixWorld(true);
      assert.ok(obj.matrixWorld.equals(poses[i]));
      if(obj===npc){
        zetsu.update(angle,camera);
        scene.updateMatrixWorld(true);
        ray.setFromCamera(new THREE.Vector2(),camera);
        assert.ok(ray.intersectObject(npc,true).length>0,'alvo fixo clicável dos quatro lados');
      }
    }
  }
  const ids=['shikamaru','orochimaru','ebisu','iruka','challenge','slot','arsenal','youth','sapos-sabios'].map(missionNpcForEvent);
  assert.equal(new Set(ids).size,ids.length);
  assert.equal(missionNpcForEvent('trader'),undefined,'o mercador é o edifício da loja');
  for(const id of [...ids,'teuchi']){
    const actor=npcs.create(id);
    const visual=actor.root.getObjectByName('arte-original');
    camera.position.set(0,.52,6);
    actor.update(.2,camera);
    assert.equal(visual.material.map.name,portraitRegion(id).path,id+' usa a arte anterior de frente');
    assert.ok(visual.visible);
    assert.equal(actor.root.children.filter(node=>node.material?.map).length,1,'uma imagem visível por vez');
    const points=visual.geometry.attributes.position;
    const mesh=Array.from(points.array);
    actor.update(1.3,camera);
    assert.notDeepEqual(Array.from(points.array),mesh,id+' tem movimento de tronco/cabeça');
    let feet=0;
    for(let i=0;i<points.count;i++)if(mesh[i*3+1]===0){
      assert.equal(points.getX(i),mesh[i*3]);
      assert.equal(points.getY(i),0);
      assert.equal(Math.abs(points.getZ(i)),0);
      feet++;
    }
    assert.ok(feet>0,id+' tem uma fileira fixa nos pés');
    camera.position.set(6,.52,0);
    actor.update(1.3,camera);
    const sideMap=visual.material.map.name;
    const sideUV=visual.geometry.attributes.uv.getX(0);
    camera.position.set(0,.52,-6);
    actor.update(1.3,camera);
    assert.ok(sideMap!==visual.material.map.name || sideUV!==visual.geometry.attributes.uv.getX(0),id+' tem recortes distintos de perfil e costas');
    actor.dispose();
  }
  const zetsuVisual=npc.getObjectByName('arte-original');
  camera.position.set(6,.52,0);
  zetsu.update(1,camera);
  assert.match(zetsuVisual.material.map.name,/walk-side-6/);
  const sideU=zetsuVisual.geometry.attributes.uv.getX(0);
  camera.position.set(-6,.52,0);
  zetsu.update(1,camera);
  assert.notEqual(zetsuVisual.geometry.attributes.uv.getX(0),sideU,'perfis opostos usam sentidos opostos');
  camera.position.set(0,.52,-6);
  zetsu.update(1,camera);
  assert.equal(zetsuVisual.material.map.name,portraitRegion('zetsu').path);
  const backsV=zetsuVisual.geometry.attributes.uv.getY(0);
  camera.position.set(0,.52,6);
  zetsu.update(1,camera);
  assert.notEqual(zetsuVisual.geometry.attributes.uv.getY(0),backsV,'costas e frente são células distintas');
  zetsu.dispose();
  npcs.dispose();
  structures.dispose();
});

test('o NPC do Shikamaru mantém as vistas do Estrategista durante a rotação da câmera',async t=>{
  useNpcPngs(t);
  const {createMissionNpcs,missionNpcForEvent}=await load('/src/scene/missionNpcs.ts');
  const {portraitRegion}=await load('/src/game/evolution.ts');
  const npcs=createMissionNpcs(),id=missionNpcForEvent('shikamaru');
  assert.equal(id,'shikamaru-estrategista');
  const actor=npcs.create(id),visual=actor.root.getObjectByName('arte-original');
  const uv=visual.geometry.attributes.uv;
  const front=portraitRegion(id);
  for(const camera of [new THREE.PerspectiveCamera(52,1,.1,40),new THREE.OrthographicCamera(-2,2,2,-2,.1,40)]){
    for(const [x,z,path,row,rows] of [
      [0,6,front.path,Math.floor(front.index/front.cols),front.rows],
      [6,0,'/assets/shinobi-motion/walk-side-8.png',3,8],
      [0,-6,'/assets/shinobi-motion/walk-cardinal-11.png',7,10],
      [-6,0,'/assets/shinobi-motion/walk-side-8.png',3,8],
      [0,6,front.path,Math.floor(front.index/front.cols),front.rows],
    ]){
      camera.position.set(x,1,z);
      camera.lookAt(0,.5,0);
      actor.update(1,camera);
      assert.equal(visual.material.map.name,path);
      assert.ok(visual.visible);
      for(let i=0;i<uv.count;i++){
        const y=uv.getY(i);
        assert.ok(y>=1-(row+1)/rows-1e-6&&y<=1-row/rows+1e-6,`fileira ${row} da versão ${id}`);
      }
    }
  }
  actor.dispose();
  npcs.dispose();
});

test('NPC sempre virado para o jogador, mesmo girando a câmera (25/11/2026)',async t=>{
  useNpcPngs(t);
  const {createMissionNpcs,missionNpcForEvent}=await load('/src/scene/missionNpcs.ts');
  const {portraitRegion}=await load('/src/game/evolution.ts');
  const npcs=createMissionNpcs(),id=missionNpcForEvent('shikamaru'),actor=npcs.create(id),visual=actor.root.getObjectByName('arte-original');
  const camera=new THREE.PerspectiveCamera(52,1,.1,40),front=portraitRegion(id).path,player=new THREE.Vector3(0,0,-6);
  camera.position.set(0,1,-8);camera.lookAt(0,.5,0);
  actor.update(1,camera);
  assert.notEqual(visual.material.map.name,front,'sem o jogador, a câmera atrás mostra as costas');
  actor.update(1,camera,false,player);
  assert.equal(visual.material.map.name,front,'com o jogador atrás, o NPC vira de frente para ele');
  camera.position.set(6,1,0);camera.lookAt(0,.5,0);
  actor.update(1,camera,false,player);
  assert.equal(visual.material.map.name,'/assets/shinobi-motion/walk-side-8.png','girando a câmera, o NPC continua olhando o jogador (perfil)');
  const canvas=readFileSync(new URL('../src/scene/GameCanvas.tsx',import.meta.url),'utf8');
  assert.ok(canvas.includes('event.actor?.update(renderTime,camera,false,player.position);')&&canvas.includes('teuchiActor.update(renderTime,camera,false,player.position);'));
  assert.ok(canvas.includes('totem.fixedArt.update(renderTime,camera,totemCloneTimer<.24);'));
  actor.dispose();npcs.dispose();
});

test('Naruto Totem alterna preparação e selo Genin, com a célula traseira na câmera oposta',async t=>{
  useNpcPngs(t);
  const {createMissionNpcs}=await load('/src/scene/missionNpcs.ts');
  const camera=new THREE.OrthographicCamera(-2,2,2,-2,.1,40),npcs=createMissionNpcs();
  const naruto=npcs.create('naruto-genin');
  const visual=naruto.root.getObjectByName('arte-original');
  const uv=visual.geometry.attributes.uv;
  camera.position.set(0,1,6);
  camera.lookAt(0,.5,0);
  naruto.update(0,camera);
  assert.ok(naruto.sealing());
  assert.match(visual.material.map.name,/naruto-hand-seal-v1/);
  const preparing=uv.getX(0);
  naruto.update(.1,camera,true);
  const casting=uv.getX(0);
  assert.ok(casting>preparing);
  camera.position.set(0,1,-6);
  camera.lookAt(0,.5,0);
  naruto.update(.1,camera,true);
  assert.ok(uv.getX(0)>casting,'célula de costas');
  naruto.dispose();
  npcs.dispose();
});

test('as bordas das vias de Konoha misturam os materiais sem criar um degrau',async()=>{
  const {villageGroundBands}=await load('/src/scene/villageLayout.ts');
  const {paintGround,RENDERED_GROUND_SIZE}=await load('/src/scene/terrainArt.ts');
  const layout=createVillageLayout('folha',6308),waters=villageWater('folha');
  const ground=createVillageGround(layout,waters);
  const bands=(x,z)=>villageGroundBands(layout,x,z);
  assert.equal(bands(8,45).road,1);
  assert.equal(bands(11,45).road,0);
  assert.equal(bands(-21,22).plaza,1);
  assert.equal(bands(-29,15).plaza,0);
  const edge=bands(9.45,45).road;
  assert.ok(edge>.2 && edge<.8,'a borda recebe os dois materiais');
  assert.ok(Math.abs(ground(9.44,45)-ground(9.46,45))<.025);
  const size=512;
  const {surfaces}=paintGround(MAP_BY_ID.folha,ground,size,{waters,bands,surface:(x,z)=>villageSurface(layout,x,z)});
  const row=size-1-Math.round((45/RENDERED_GROUND_SIZE+.5)*size);
  const column=Math.round((9.45/RENDERED_GROUND_SIZE+.5)*size);
  const pixel=surfaces.subarray(4*(row*size+column),4*(row*size+column+1));
  assert.ok(pixel[1]>0 && pixel[1]<255,'a máscara mantém cobertura fracionária');
  assert.equal(pixel.reduce((sum,weight)=>sum+weight),255);
});

test('as três outras vilas têm bairros novos, fachadas próprias e pintura com acostamento',async()=>{
  const {villageGroundBands}=await load('/src/scene/villageLayout.ts');
  for(const [map,style,road] of [['areia','sand-rotunda',20],['pedra','stone-watchtower',20],['nevoa','mist-dockhouse',19]]){
    const {layout,solids,scenery}=sceneFor(map,6308);
    assert.ok(layout.lots.length>=VILLAGE_LOTS[map].length+18,map);
    assert.ok(layout.lots.some(lot=>lot.style===style),map);
    const batches=scenery.root.children.filter(mesh=>mesh.name==='village-architecture');
    assert.ok(batches.length>1&&batches.length<layout.lots.length,map+' agrupa fachadas e coberturas');
    for(const batch of batches){
      for(const name of ['position','normal','uv']){
        assert.ok(batch.geometry.getAttribute(name).array.every(Number.isFinite),map+' '+name);
      }
    }
    const seen=explore(solids,{x:0,z:0},{x:46,north:-68,south:28});
    assert.ok(seen.has('0,21')&&[...seen].some(key=>Math.abs(+key.split(',')[0])>32),map);
    assert.equal(villageGroundBands(layout,22,road).road,1,map);
    const edge=villageGroundBands(layout,22,road+1.65).road;
    assert.ok(edge>0&&edge<1,map);
  }
});

test('margens curvas usam malha fina conectada ao restante do chão',async()=>{
  const {createTerrainGeometry}=await load('/src/scene/terrainGeometry.ts');
  const {carveWater}=await load('/src/scene/water.ts');
  const lakes=[{kind:'lake',x:1.75,z:-.30,rx:4,rz:3}];
  const ground=(x,z)=>carveWater('folha',x,z,1,lakes);
  const geom=createTerrainGeometry('folha',ground,lakes,24);
  const positions=geom.attributes.position;
  const floor=new THREE.Mesh(geom,new THREE.MeshBasicMaterial());
  const coast=Math.sqrt(1+WATER.level/WATER.bed);
  for(let j=0;j<36;j++){
    const a=j*Math.PI/18,x=1.75+Math.cos(a)*4*coast,z=-.30+Math.sin(a)*3*coast;
    const ray=new THREE.Raycaster(new THREE.Vector3(x,4,z),new THREE.Vector3(0,-1,0));
    const [hit]=ray.intersectObject(floor);
    assert.ok(hit && Math.abs(hit.point.y-WATER.level)<.018,'a água encontra uma margem curva sem degraus de 1 m');
  }
  const shared=new Map();
  const indices=geom.index;
  for(let i=0;i<indices.count;i+=3){
    const triangle=[indices.getX(i),indices.getX(i+1),indices.getX(i+2)];
    for(let j=0;j<3;j++){
      const a=triangle[j],b=triangle[(j+1)%3];
      const key=a<b?a+':'+b:b+':'+a;
      shared.set(key,(shared.get(key)??0)+1);
    }
  }
  for(const [edge,count] of shared)if(count!==2){
    const [a,b]=edge.split(':').map(Number);
    assert.equal(count,1);
    const border=(axis)=>Math.abs(positions[axis](a))===12&&positions[axis](a)===positions[axis](b);
    assert.ok(border('getX')||border('getZ'),'malha de costa sem costuras internas');
  }
  geom.dispose();
});

test('monumentos têm relevo dentro da silhueta e é possível escalar até o mirante',async()=>{
  const {HOKAGE_MOUNTAIN_ROUTE}=await load('/src/scene/landmarkRelief.ts');
  const {layout,ground,waters,solids,scenery}=sceneFor('folha',6308);
  for(const name of ['estatua-hashirama','estatua-madara']){
    const monument=scenery.root.getObjectByName(name);
    assert.ok(monument&&monument.children.length===2);
    const relief=monument.getObjectByName('landmark-rock-relief');
    relief.geometry.computeBoundingBox();
    assert.ok(relief.geometry.boundingBox.min.z<-.6);
    assert.ok(relief.geometry.boundingBox.max.z<.001,'apoio acompanha o contorno da face');
  }
  for(const statue of layout.buildings.filter(landmark=>landmark.art==='leaf'&&landmark.index>0)){
    assert.equal(waterSurfaceAt('folha',statue.x,statue.z,waters),-Infinity);
  }
  const mountain=layout.buildings.find(landmark=>landmark.art==='leaf'&&landmark.index===0);
  const base=ground(mountain.x,mountain.z);
  let previous;
  for(const stage of HOKAGE_MOUNTAIN_ROUTE){
    const x=mountain.x+stage.dx,z=mountain.z+stage.dz;
    const left=x-stage.width/2;
    const approach={x:left-.16,z:previous?(z+previous.z)/2:z};
    const traversal=createVillageTraversal(solids.all);
    const terrain=ground(approach.x,approach.z);
    traversal.restore(approach,previous?.height,terrain);
    const direction={x:1,z:0};
    assert.ok(traversal.jump(approach,direction,terrain),'saliência tem acesso pela etapa anterior');
    for(let i=0;i<150&&traversal.climbing;i++)traversal.advance(approach,direction,terrain,.016);
    const height=base+mountain.height*stage.height;
    assert.ok(Math.abs(traversal.elevation-height)<.001,'saliência tem chão no topo');
    previous={height,z};
  }
  assert.ok(previous.height>16);
});

test('Monte Hokage é uma malha fechada com relevos e base enterrada em toda a volta',()=>{
  const {scenery,ground}=sceneFor('folha',6308);
  const mountain=scenery.root.getObjectByName('monte-hokage');
  assert.ok(mountain.isMesh);
  mountain.updateWorldMatrix(true,false);
  const {position,uv,normal}=mountain.geometry.attributes;
  const index=mountain.geometry.index, point=new THREE.Vector3(), edges=new Map(), welded=[];
  let buried=0, front=0, back=0;
  for(let i=0;i<position.count;i++){
    point.fromBufferAttribute(position,i).applyMatrix4(mountain.matrixWorld);
    welded.push(point.toArray().map(n=>Math.round(n*10000)).join(','));
    if(uv.getY(i)===0){
      buried++;
      assert.ok(point.y<ground(point.x,point.z)-.25,'base entra no terreno');
    }
    if(uv.getY(i)>.50&&uv.getY(i)<.70){
      if(uv.getX(i)>.10&&uv.getX(i)<.40&&normal.getZ(i)>.3)front++;
      if(uv.getX(i)>.60&&uv.getX(i)<.90&&normal.getZ(i)<-.3)back++;
    }
  }
  for(let i=0;i<index.count;i+=3)for(let j=0;j<3;j++){
    const a=welded[index.getX(i+j)], b=welded[index.getX(i+(j+1)%3)];
    const edge=[a,b].sort().join('|');
    edges.set(edge,(edges.get(edge)??0)+1);
  }
  assert.ok(buried>70&&front>50&&back>50,'frente e costas têm volume, com a base enterrada em toda a volta');
  assert.ok([...edges.values()].every(n=>n===2),'costura UV soldada e extremidades fechadas');
  assert.ok(existsSync('public/assets/monte-hokage-v2.webp'));
});

test('os versos das estátuas do Vale usam suas próprias áreas da arte',()=>{
  const {scenery}=sceneFor('folha',6308);
  for(const [i,name] of ['estatua-hashirama','estatua-madara'].entries()){
    const relief=scenery.root.getObjectByName(name).getObjectByName('landmark-rock-relief');
    const uv=relief.geometry.attributes.backArtUv;
    assert.ok(relief.material.userData.backArt);
    for(let j=0;j<uv.count;j++)assert.ok(uv.getX(j)>=.5*i && uv.getX(j)<=.5*(i+1));
    const shader={uniforms:{},vertexShader:'#include <uv_vertex>',fragmentShader:'#include <map_fragment>'};
    relief.material.onBeforeCompile(shader);
    assert.match(shader.fragmentShader,/texture2D\(backArt,carvedUv.xy\)/);
  }
});

test('o limite físico tem cerca nos quatro lados e o horizonte cobre a vista de baixo',async()=>{
  const {createMapBoundary}=await load('/src/scene/mapBoundary.ts');
  const {createLandscape,LANDSCAPE}=await load('/src/scene/landscape.ts');
  const scene=new THREE.Scene(),boundary=createMapBoundary('folha',()=>0,()=>0);
  scene.add(boundary.root);
  const landscape=createLandscape(scene,'folha');
  scene.updateMatrixWorld(true);
  const forest=boundary.root.getObjectByName('bosque-fora-do-limite');
  assert.ok(forest?.geometry.attributes.position.count>100);
  assert.equal(boundary.root.children.length,5);
  for(const dir of [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]]){
    const ray=new THREE.Raycaster(new THREE.Vector3(0,.85,0),new THREE.Vector3(...dir));
    const [rail]=ray.intersectObject(boundary.root,true);
    assert.ok(rail && Math.abs(rail.distance-WORLD_LIMIT)<.2);
  }
  const floor=scene.getObjectByName('fundo-abaixo-do-terreno');
  const down=new THREE.Raycaster(new THREE.Vector3(LANDSCAPE.radius-2,0,0),new THREE.Vector3(0,-1,0));
  assert.ok(down.intersectObject(floor).length>0);
  assert.equal(floor.material.transparent,false);
  landscape.dispose();
  boundary.dispose();
  assert.equal(scene.children.length,0);
});

test('a câmera sobe só quando a órbita entra no terreno',async()=>{
  const {cameraHeightAboveTerrain}=await load('/src/scene/heightField.ts');
  const ground=(x,z)=>Math.abs(x)<.4&&Math.abs(z)<.4?0:3;
  assert.ok(cameraHeightAboveTerrain(.5,0,0,ground)>3.5);
  assert.equal(cameraHeightAboveTerrain(8,0,0,ground),8);
  const {ground:konoha}=sceneFor('folha',6308);
  for(let i=0;i<16;i++){
    const angle=i*Math.PI/8,x=10+7*Math.sin(angle),z=-62+7*Math.cos(angle);
    const height=cameraHeightAboveTerrain(2,x,z,konoha);
    assert.ok(height>=konoha(x,z)+.79);
  }
});

test('Konoha varia arquitetura e a água usa profundidade, luz e margem local',()=>{
  const layout=createVillageLayout('folha',6308),styles=new Set(layout.lots.map(lot=>lot.style));
  for(const style of ['academy','uzumaki','bathhouse','apartments'])assert.ok(styles.has(style),style);
  const {ground,waters}=sceneFor('folha',6308);
  const scene=new THREE.Scene(),water=createWater(scene,'folha',ground,waters);
  assert.equal(scene.children.length,waters.length);
  for(const mesh of scene.children){
    const depth=mesh.geometry.attributes.waterDepth.array;
    assert.ok(depth.some(value=>value>0)&&depth.some(value=>value<0));
    const {index,attributes}=mesh.geometry;
    const flow=attributes.waterFlow;
    assert.equal(flow.count,depth.length);
    assert.ok(flow.array.every(Number.isFinite));
    assert.ok(index.count < mesh.geometry.parameters.widthSegments*mesh.geometry.parameters.heightSegments*6);
    for(let i=0;i<index.count;i+=3){
      assert.ok(Math.max(depth[index.getX(i)],depth[index.getX(i+1)],depth[index.getX(i+2)])>-.0351);
    }
  }
  const program=THREE.ShaderLib.standard;
  const shader={uniforms:{},vertexShader:program.vertexShader,fragmentShader:program.fragmentShader};
  scene.children[0].material.onBeforeCompile(shader);
  assert.match(shader.fragmentShader,/fresnel/);
  assert.match(shader.fragmentShader,/vWaterDepth\s*<=\s*0.0/);
  assert.match(shader.fragmentShader,/foam \* \.59 \+ rings/);
  assert.match(shader.fragmentShader,/shoreFade \* clamp/);
  assert.match(shader.fragmentShader,/refraction.*pow/);
  assert.ok(shader.uniforms.waterRipples);
  assert.ok(shader.uniforms.waterDetail);
  water.update(12);
  water.ripple(41.5,24,.8);
  assert.equal(shader.uniforms.waterTime.value,12);
  assert.deepEqual(shader.uniforms.waterRipples.value[0].toArray(),[41.5,24,12,.8]);
  assert.equal(shader.uniforms.waterRippleCount.value,1);
  water.update(13);
  water.ripple(41.2,24,.6);
  water.update(13.65);
  assert.equal(shader.uniforms.waterRippleCount.value,1);
  assert.deepEqual(shader.uniforms.waterRipples.value[0].toArray(),[41.2,24,13,.6]);
  water.update(15);
  assert.equal(shader.uniforms.waterRippleCount.value,0);
  for(let i=0;i<17;i++)water.ripple(i,24,.5);
  assert.equal(shader.uniforms.waterRippleCount.value,16);
  assert.equal(shader.uniforms.waterRipples.value[0].x,1);
  assert.equal(shader.uniforms.waterRipples.value[15].x,16);
  water.dispose();
  assert.equal(scene.children.length,0);
  for(const map of ['folha','areia','pedra','nevoa']){
    const {scenery}=sceneFor(map,6308);
    const fall=scenery.root.getObjectByName('quedas-e-espuma');
    assert.ok(fall?.isMesh&&fall.material.fog,map);
    const {position,uv,fallKind}=fall.geometry.attributes;
    assert.equal(position.count,uv.count);
    assert.equal(position.count,fallKind.count);
    assert.ok(position.array.every(Number.isFinite));
    assert.deepEqual([...new Set(fallKind.array)],[0,1]);
    assert.equal(fall.renderOrder,2);
    scenery.update(3.5);
    assert.equal(fall.material.uniforms.fallTime.value,3.5);
  }
  const suna=sceneFor('areia',6308);
  const walls=suna.scenery.root.children.filter(mesh=>mesh.name==='muro-suna');
  assert.equal(walls.length,suna.layout.walls.length);
  assert.ok(walls.every(mesh=>mesh.geometry.index.count>36));
  assert.ok(suna.scenery.root.getObjectByName('rochas-da-cascata'));
});

test('NPC aparece com o retrato animado enquanto a vista lateral é carregada', async t => {
  const deferred={path:'/assets/shinobi-motion/walk-side-8.png'};
  useNpcPngs(t,deferred);
  const {createMissionNpcs}=await load('/src/scene/missionNpcs.ts');
  const {portraitRegion}=await load('/src/game/evolution.ts');
  const npcs=createMissionNpcs(),actor=npcs.create('shikamaru-estrategista');
  const visual=actor.root.getObjectByName('arte-original');
  const camera=new THREE.PerspectiveCamera(52,1,.1,40);
  camera.position.set(6,1,0);
  actor.update(.2,camera);
  assert.ok(visual.visible);
  assert.equal(visual.material.map.name,portraitRegion('shikamaru-estrategista').path);
  const before=Array.from(visual.geometry.attributes.position.array);
  actor.update(.8,camera);
  assert.notDeepEqual(Array.from(visual.geometry.attributes.position.array),before);
  deferred.texture.image=deferred.image;
  actor.update(1.1,camera);
  assert.equal(visual.material.map.name,deferred.path);
  actor.dispose();
  npcs.dispose();
});
