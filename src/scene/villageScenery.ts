import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { GameMap } from '../game/maps';
import { MAP_SIZE } from '../game/worldScale';
import { COLLISION_RULES, type Solid } from './collision';
import { createMemorialStone } from './memorialStone';
import { createAcademySwing } from './academySwing';
import { MEMORIAL } from './leafLandmarkLayout';
import { HAGOROMO_ARENA } from './terrainArt';
import { KONOHA_SQUARES, villageRandom } from './villageDistricts';
import { HOKAGE_MOUNTAIN_ROUTE, makeLandmarkRelief } from './landmarkRelief';
import { createHokageMountain } from './hokageMountain';
import { createVillageArchitecture } from './villageArchitecture';
import { bridgeHeight, villageSurface, type VillageLayout } from './villageLayout';
import { createVillageNaturalProps, type VillageNaturalProp } from './villageNature';
import { leafRiver, waterDistance, waterSurfaceAt, type WaterBody } from './water';
import { createVillageFalls, type VillageFall } from './villageFalls';

type Solids = ReturnType<typeof import('./collision').createSolids>;
type Ground = (x:number,z:number)=>number;

function pixelTexture(path:string) {
  const map=new THREE.TextureLoader().load(path);
  map.colorSpace=THREE.SRGBColorSpace;
  map.magFilter=THREE.NearestFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.anisotropy=4;
  return map;
}

export function createVillageScenery(
  scene:THREE.Scene, map:GameMap, layout:VillageLayout, ground:Ground, waters:readonly WaterBody[], solids:Solids,
) {
  const architecture=new THREE.Group();
  scene.add(architecture);
  const textures=new Map<string,THREE.Texture>();
  const cascades:VillageFall[]=[];
  const built=createVillageArchitecture(architecture,layout,ground,solids);
  built.textures.forEach((texture,index)=>textures.set('architecture-'+index,texture));
  const environmentAtlas = pixelTexture('/assets/environment-v2.png');
  textures.set('village-environment', environmentAtlas);
  const swing=built.academy?createAcademySwing(built.academy,ground,solids,built.atlas,environmentAtlas):null;
  if(swing)architecture.add(swing.root);
  const memorial=map.id==='folha'?createMemorialStone(ground,solids,built.atlas):null;
  if(memorial)architecture.add(memorial);
  const landmarks: {id:string;name:string;icon:string;x:number;z:number}[]=[];
  if(swing)landmarks.push({id:'academy-swing',name:'Academia · Balanço',icon:'🌳',x:swing.x,z:swing.z});
  if(memorial)landmarks.push({id:'memorial-stone',name:'Pedra Memorial',icon:'🪦',x:MEMORIAL.x,z:MEMORIAL.z});

  // Lotes densos, com as ruas livres entre os bairros. Semente fixa para salvar e retomar no mesmo lugar.
  const terrainSeed=map.id.split('').reduce((sum,char)=>sum+char.charCodeAt(0),1729);
  const random=villageRandom(terrainSeed^(layout.seed??0));
  const weights=map.scenery.weights,total=weights.reduce((sum,n)=>sum+n,0);
  const naturalProps = new Map<Solid, VillageNaturalProp>();
  function plant(kind:number,x:number,z:number,scale:number) {
    const h=(kind===3?1.8:4.2)*scale;
    const elevation = ground(x, z);
    const solid = solids.add(x,z,COLLISION_RULES.scenery[kind]*scale,false,elevation+h*(kind===3?.65:.87));
    naturalProps.set(solid, { kind: kind as VillageNaturalProp['kind'], x, y: elevation, z, scale });
  }
  if(map.id==='folha') {
    const gardens=[[-9,10,1.27],[9,12,1.28],[-4.37,-3,1.34],[4.35,-3,1.18],
      [-8.8,-24,1.08],[9.9,-29,1.12],[-10,-44,1.04],[7.2,-45,1.08]];
    gardens.forEach(([x,z,scale],i)=>plant(i%3===1?1:0,x,z,scale));
    // As árvores emolduram o memorial e guardam o acesso sul livre.
    for(const [dx,dz,scale,kind] of [[-4.4,-3.3,1.10,0],[-1.45,-4.6,1.02,1],[2.4,-4.15,1.04,0],
      [4.5,-2.15,.99,1],[-4.65,1.2,.93,1],[4.9,1.74,.88,0],[-3.83,3.5,.87,0]])
      plant(kind,MEMORIAL.x+dx,MEMORIAL.z+dz,scale);
    for(const square of KONOHA_SQUARES){
      for(const side of [-1,1]){
        plant(0,square.x+side*(square.rx-.9),square.z+square.rz-.8,1.13);
        plant(1,square.x+side*(square.rx-.9),square.z-square.rz+.8,.94);
      }
    }
    for(let i=0;i<28;i++){
      const x=-39+i*2.9+(random()-.5)*1.1,z=-61.5-(i%3)*1.4;
      plant(i%4===0?0:1,x,z,1.14+random()*.52);
    }
    for(const side of [-1,1])for(let i=0;i<12;i++){
      const x=side*(26.1+i%2*.6),z=-13-i*4.12;
      if(layout.crossings.some(crossing=>Math.abs(crossing-z)<2))continue;
      plant(i%3===1?1:0,x,z,.88+random()*.28);
    }
  }
  for(let i=0;i<22;i++){
    const angle=i*Math.PI*2/22,r=HAGOROMO_ARENA.r+2.4+(i%3)*.9;
    plant(i%4===0?1:0,HAGOROMO_ARENA.x+Math.cos(angle)*r,HAGOROMO_ARENA.z+Math.sin(angle)*r,.98);
  }

  for(let i=0;i<Math.round(map.scenery.count*(map.id==='folha'?1.79:1.55));i++) {
    const x=(random()-.5)*(MAP_SIZE-8),z=(random()-.5)*(MAP_SIZE-8);
    if(Math.hypot(x,z)<6||villageSurface(layout,x,z)||waterDistance(map.id,x,z,waters).outside<1.5) continue;
    if(swing&&Math.hypot(x-swing.x,z-swing.z)<2.3)continue;
    if(memorial&&Math.hypot(x-MEMORIAL.x,z-MEMORIAL.z)<MEMORIAL.radius+.25)continue;
    if(Math.hypot(x-HAGOROMO_ARENA.x,z-HAGOROMO_ARENA.z)<HAGOROMO_ARENA.r+1.5)continue;
    if (layout.sites.some(site=>Math.hypot(site.x-x,site.z-z)<2.7)) continue;
    let roll=random()*total,kind=0;
    while(kind<3&&roll>=weights[kind]) {roll-=weights[kind];kind++;}
    plant(kind,x,z,.8+random()*.36);
  }

  const materials = new Map<string,THREE.MeshStandardMaterial>();
  function surface(color:string,tile?:number) {
    const key=color+'/'+(tile??'');
    let result=materials.get(key);
    if (!result) {
      let texture:THREE.Texture|undefined;
      if(tile!==undefined) {
        const spritePath=map.id==='folha'?'/assets/ground-materials-v1.png':`/assets/ground-${map.id}-v2.png`;
        texture=pixelTexture(spritePath);
        texture.repeat.set(.488,.488);
        texture.offset.set(.006+(tile%2)*.5,.006+(1-Math.floor(tile/2))*.5);
        textures.set(key,texture);
      }
      result=new THREE.MeshStandardMaterial({color,map:texture??null,roughness:.9,flatShading:true});
      materials.set(key,result);
    }
    return result;
  }
  function box(x:number,y:number,z:number,w:number,h:number,d:number,material:THREE.Material) {
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
    mesh.position.set(x,y,z);
    architecture.add(mesh);
    return mesh;
  }
  const statueBacks=map.id==='folha'?pixelTexture('/assets/leaf-statue-backs-v1.png'):undefined;
  if(statueBacks)textures.set('valley-statue-backs',statueBacks);
  for(const item of layout.buildings) {
    if(item.art!=='leaf')continue;
    const {x,z,width,height,index}=item;
    const y=ground(x,z);
    const stone=surface(index===0?'#bd9c76':'#bfb9b4',2);
    stone.side=THREE.DoubleSide;
    if(index===0){
      const map=pixelTexture('/assets/monte-hokage-v2.webp');
      map.minFilter=THREE.LinearMipmapLinearFilter;
      map.generateMipmaps=true;
      textures.set('monte-hokage',map);
      const cliff=createHokageMountain(width,height,12,map,(dx,dz)=>ground(x+dx,z+dz)-y);
      cliff.position.set(x,y,z);
      architecture.add(cliff);
      const trailMap=map.clone();
      trailMap.needsUpdate=true;
      trailMap.repeat.x=.48;
      trailMap.offset.x=.51;
      textures.set('monte-hokage-trilha',trailMap);
      const trailRock=new THREE.MeshStandardMaterial({map:trailMap,color:'#e2cbb1',roughness:.94});
      materials.set('monte-hokage-trilha',trailRock);
      solids.addBox(x,z-3.5,width*.43,3.49,y+height*.22);
      // Saliências conectam a trilha do lado oeste ao mirante atrás dos rostos.
      for(const shelf of HOKAGE_MOUNTAIN_ROUTE){
        const cx=x+shelf.dx,cz=z+shelf.dz,top=y+height*shelf.height;
        const terrace=shelf.width>10;
        const footing=terrace?top-2.6:ground(cx,cz)-.35;
        const geometry=new THREE.BoxGeometry(shelf.width,top-footing,shelf.depth,Math.ceil(shelf.width / 1.2),8,5);
        const points=geometry.attributes.position,span=top-footing;
        for(let i=0;i<points.count;i++){
          const x=points.getX(i),y=points.getY(i),z=points.getZ(i);
          const t=THREE.MathUtils.clamp(y/span+.5,0,1);
          const below=1-t, anchored=below**1.45;
          const weathering=below*(.16+.08*Math.sin(x*1.4+z*1.7+y*1.1));
          const skirt=terrace?2.8:Math.min(3.0,span*.32);
          const chisel=terrace?.31*Math.sin(x*1.13+y*.67)*Math.sin(Math.PI*below):0;
          points.setXYZ(i,x*(terrace?1+weathering*.45:1-weathering),
            y+.18*below*Math.sin(x*2+z*1.35),z*(1-weathering)+anchored*skirt+chisel);
        }
        geometry.computeVertexNormals();
        const rock=new THREE.Mesh(geometry,trailRock);
        rock.name='monte-hokage-trilha';
        rock.position.set(cx,(top+footing)*.5,cz);
        rock.castShadow=true;rock.receiveShadow=true;
        architecture.add(rock);
        solids.addBox(cx,cz,shelf.width/2,shelf.depth/2,top);
      }
    }else {
      const texture=pixelTexture('/assets/leaf-landmarks-v1.png');
      texture.repeat.x=1/3;
      texture.offset.x=index/3;
      textures.set('leaf-'+index,texture);
      const depth=1.5;
      const statue=makeLandmarkRelief(index,width,height,depth,texture,stone,{backArt:statueBacks});
      statue.name=index===1?'estatua-hashirama':'estatua-madara';
      statue.position.set(x,y-.035,z);
      architecture.add(statue);
      solids.addBox(x,z-depth*.45,width*.31,depth*.48,y+height*.22);
    }
  }
  const wallPaint={folha:'#e7c291',areia:'#d99e62',pedra:'#a39992',nevoa:'#a3aba0'}[map.id];
  const wallBody=surface(wallPaint,3);
  const wood=surface('#90603f'),roof=surface(map.id==='folha'?'#a94c32':'#aa774a',2);
  const detailBox=new THREE.BoxGeometry(1,1,1);
  function placeBatch(name:string,material:THREE.Material,parts:THREE.BufferGeometry[],receiveShadow=false){
    const geometry=mergeGeometries(parts)!;
    parts.forEach(part=>part.dispose());
    const mesh=new THREE.Mesh(geometry,material);
    mesh.name=name;
    mesh.receiveShadow=receiveShadow;
    architecture.add(mesh);
  }
  for(const wall of layout.walls) {
    const {from,to,z,height,width}=wall;
    const count=Math.ceil((to-from)/3.6),step=(to-from)/count;
    const bodies:THREE.BufferGeometry[]=[],caps:THREE.BufferGeometry[]=[];
    for(let i=0;i<count;i++) {
      const x=from+(i+.5)*step,y=ground(x,z);
      if(map.id==='areia'){
        bodies.push(detailBox.clone().scale(step+.035,height,width).translate(x,y+height*.5,z));
        caps.push(detailBox.clone().scale(step+.05,.21,width*1.22).translate(x,y+height,z));
      }else{
        box(x,y+height*.5,z,step+.035,height,width,wallBody);
        box(x,y+height,z,step+.05,.21,width*1.22,roof);
      }
      if(map.id==='folha')box(x-step*.47,y+height*.48,z,.13,height,width*1.03,wood);
      solids.addBox(x,z,step/2,width/2,y+height+.10);
    }
    if(bodies.length){
      placeBatch('muro-suna',wallBody,bodies);
      placeBatch('cobertura-muro-suna',roof,caps);
    }
  }

  const stone=surface(map.id==='areia'?'#d09a61':'#a3a7a6',2);
  const bridgePaint={
    folha:['#a44b3b','#b97b52','#ecd1a5'],
    areia:['#985c33','#ca9a60','#c8ab78'],
    pedra:['#655d59','#858789','#cebfaa'],
    nevoa:['#3e6460','#736956','#9db6a7'],
  }[map.id];
  const bridgeRail=surface(bridgePaint[0]),bridgeWear=surface(bridgePaint[1],map.id==='pedra'?2:undefined);
  const bridgeCap=surface(bridgePaint[2]);
  for(const bridge of layout.bridges) {
    const batches=new Map<THREE.MeshStandardMaterial,THREE.BufferGeometry[]>();
    function piece(x:number,y:number,z:number,w:number,h:number,d:number,material:THREE.MeshStandardMaterial,slope=0){
      const geometry=detailBox.clone().scale(w,h,d).rotateZ(slope).translate(x,y,z);
      const parts=batches.get(material);
      if(parts)parts.push(geometry);
      else batches.set(material,[geometry]);
    }
    const segments=20,w=bridge.halfSpan*2/segments;
    if(!bridge.wood||map.id==='nevoa')for(const offset of [-.70,.70]){
      const px=bridge.x+offset*bridge.halfSpan;
      const top=bridgeHeight(bridge,px,ground)-.075;
      for(const side of [-1,1]){
        const pz=bridge.z+side*bridge.width*.34,bottom=ground(px,pz)-.08;
        if(top>bottom+.08)
          piece(px,(bottom+top)/2,pz,bridge.wood?.21:.55,top-bottom,bridge.wood?.21:.54,bridge.wood?wood:stone);
        if(top>bottom+.40)
          piece(px,top-.085,pz,bridge.wood?.30:.63,.17,bridge.wood?.31:.62,bridgeWear);
      }
    }
    for(let i=0;i<segments;i++) {
      const x=bridge.x-bridge.halfSpan+(i+.5)*w;
      const y=bridgeHeight(bridge,x,ground);
      const slope=(bridgeHeight(bridge,x+w/2,ground)-bridgeHeight(bridge,x-w/2,ground))/w;
      const angle=Math.atan(slope);
      piece(x,y-.10,bridge.z,w,.20,bridge.width,i%5===0?bridgeWear:bridge.wood?wood:stone,angle);
      for(const sign of [-1,1]) {
        const z=bridge.z+sign*(bridge.width/2-.10);
        const length=w*Math.sqrt(1+slope*slope);
        piece(x,y+.51,z,length+.018,.124,.14,bridge.wood?bridgeRail:stone,angle);
        if(bridge.wood)piece(x,y+.26,z,length+.018,.068,.091,bridgeWear,angle);
        if(i%3===0||i===segments-1){
          piece(x,y+.255,z,.16,.56,.19,bridge.wood?bridgeRail:stone);
          piece(x,y+.565,z,.22,.085,.24,bridgeCap);
        }
      }
    }
    for(const [material,parts] of batches)placeBatch('ponte-detalhes',material,parts,true);
  }
  detailBox.dispose();

  if(map.id==='areia') {
    for(const [x,z,rise] of [[-30,-52,6.4],[32,-55,7.3]]) {
      const steps=18,sides=10,positions:number[]=[],uvs:number[]=[],indices:number[]=[];
      for(let i=0;i<=steps;i++){
        const a=i*Math.PI/steps,archX=x+Math.cos(a)*6.7;
        const archY=ground(archX,z)+Math.sin(a)*rise-.55*Math.cos(a)**4;
        for(let s=0;s<=sides;s++){
          const b=s*2*Math.PI/sides;
          const ridge=1+.13*Math.cos(a*11+b*2)+.11*Math.sin(a*23+b*3+.3);
          const radius=Math.cos(b)*(1.42+.23*Math.cos(a*4))*ridge;
          positions.push(archX+Math.cos(a)*radius,archY+Math.sin(a)*radius,
            z+2.10*Math.sin(b)*ridge+.31*Math.sin(a*6));
          uvs.push(i/steps,s/sides);
          if(i>0&&s>0){
            const end=i*(sides+1)+s,previous=end-sides-1;
            indices.push(previous-1,end-1,end,previous-1,end,previous);
          }
        }
      }
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      const arch=new THREE.Mesh(geometry,stone);
      arch.name='arco-arenito';
      arch.receiveShadow=true;
      architecture.add(arch);
      for(const sign of [-1,1]) {
        const edge=x+sign*6.6;
        solids.add(edge,z,1.18,true,ground(edge,z)+1.5);
      }
    }
  }

  if(map.id==='nevoa'||map.id==='pedra') {
    // O segundo ressalto acompanha a borda do lago longe dos lotes do bairro.
    for(const [x,z] of map.id==='nevoa'?[[-15,-47],[35.2,-41.7]]:[[-19,-52],[31.6,-46]]) {
      const y=ground(x,z);
      const geometry=new THREE.BoxGeometry(4.75,2.20,3.48,7,4,6);
      const points=geometry.attributes.position;
      for(let i=0;i<points.count;i++){
        const px=points.getX(i),py=points.getY(i),pz=points.getZ(i);
        const height=(py+1.1)/2.2;
        const grain=Math.sin(px*5.3+pz*6.4+py*3.1);
        points.setXYZ(i,px*(1-.08*height),py+grain*.086*height,
          pz*(1-.057*height)+grain*.068*height);
      }
      geometry.computeVertexNormals();
      const ledge=new THREE.Mesh(geometry,stone);
      ledge.position.set(x,y+1.10,z);
      ledge.receiveShadow=true;
      architecture.add(ledge);
      solids.addBox(x,z,2.375,1.74,y+2.2);
      const poolZ=z+2.10,streamX=x+.42;
      const poolY=Math.max(ground(streamX,poolZ),waterSurfaceAt(map.id,streamX,poolZ,waters));
      cascades.push({
        lip:new THREE.Vector3(streamX,Math.max(y+2.28,poolY+.62),z+1.76),
        pool:new THREE.Vector3(streamX,poolY+.027,poolZ),
        width:map.id==='pedra'?1.0:1.28,
      });
    }
  }
  if(map.id==='folha'||map.id==='areia'){
    const forest=map.id==='folha';
    const x=forest?leafRiver(56)-1.86:-36,z=forest?56:29.15;
    const base=ground(x,z),height=forest?1.37:.86,dx=forest?1:0,dz=forest?0:1;
    const sideX=dz,sideZ=-dx;
    const source=new THREE.IcosahedronGeometry(1,1);
    const rocks:THREE.BufferGeometry[]=[];
    for(const side of [-1,0,1]){
      const size=side===0?1:.70;
      rocks.push(source.clone().scale((forest?.68:.51)*size,height*.58*size,(forest?.68:.55)*size)
        .rotateY(.61*side).translate(x+side*sideX*.46,base+height*.37*size,z+side*sideZ*.46));
    }
    source.dispose();
    placeBatch('rochas-da-cascata',stone,rocks,true);
    solids.add(x,z,forest?.56:.44,false,base+height*.76);
    const poolX=x+dx*(forest?1.16:.97),poolZ=z+dz*.97;
    const poolY=Math.max(ground(poolX,poolZ),waterSurfaceAt(map.id,poolX,poolZ,waters));
    cascades.push({
      lip:new THREE.Vector3(x+dx*.32,base+height*.90,z+dz*.36),
      pool:new THREE.Vector3(poolX,poolY+.026,poolZ),width:forest?.61:.34,
    });
  }
  const falls=createVillageFalls(map.id,cascades);
  architecture.add(falls.mesh);

  const skyline=surface(map.id==='areia'?'#d99755':map.id==='pedra'?'#888993':'#607b70',2);
  if(map.id!=='folha')for(let i=0;i<14;i++){
    const x=-61+i*9.3,z=-100-(i%4)*7,base=ground(x,z);
    const peak=map.id==='pedra'?12+(i*11%15):map.id==='areia'?11+(i*7%11):9+(i*7%13);
    const foot=map.id==='areia'?8.3:map.id==='pedra'?6.4:3.0;
    const top=map.id==='areia'?foot*.78:map.id==='pedra'?.60:.28;
    const geometry=new THREE.CylinderGeometry(top,foot,peak,9,7);
    const points=geometry.attributes.position;
    for(let j=0;j<points.count;j++){
      const px=points.getX(j),py=points.getY(j),pz=points.getZ(j);
      const h=py/peak+.5,a=Math.atan2(pz,px);
      const grit=1+.13*Math.sin(a*3+i*.82+h*7)+.11*Math.cos(h*19+i);
      const overhang=foot*(.11*Math.sin(h*6+i)-.14)*h;
      points.setXYZ(j,px*grit+overhang,py+.065*peak*Math.sin(a*3+i)*h*h,pz*grit*(.77+.23*Math.sin(i*.68)**2));
    }
    geometry.computeVertexNormals();
    const crag=new THREE.Mesh(geometry,skyline);
    crag.rotation.y=i*.72;
    crag.position.set(x,base+peak*.47,z);
    architecture.add(crag);
  }

  solids.prune(COLLISION_RULES.sceneryClearance, solid => { naturalProps.delete(solid); });
  if (naturalProps.size) {
    const natureAtlas = pixelTexture('/assets/vilas-natureza-v3.webp');
    textures.set('village-nature', natureAtlas);
    const foliage=map.id==='areia'?undefined:pixelTexture('/assets/copas-vilas-v4.png');
    if(foliage)textures.set('village-foliage',foliage);
    createVillageNaturalProps(architecture, [...naturalProps.values()], natureAtlas, map.scenery.tint,map.id,foliage);
  }

  return {
    landmarks, root:architecture,
    update(elapsed:number) {
      falls.update(elapsed);
      swing?.update(elapsed);
    },
    dispose() {
      const materials=new Set<THREE.Material>();
      const geometries=new Set<THREE.BufferGeometry>();
      architecture.traverse(object=>{
        if (object instanceof THREE.InstancedMesh) object.dispose();
        if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
          geometries.add(object.geometry);
          materials.add(object.material);
        }
      });
      geometries.forEach(geometry=>geometry.dispose());
      materials.forEach(material=>material.dispose());
      textures.forEach(texture=>texture.dispose());
      architecture.removeFromParent();
    },
  };
}
