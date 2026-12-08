import { createKuroari, puppetArt, KUROARI_TIME, KUROARI_STRIKE } from '../scene/kuroari';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { portraitRegion } from '../game/evolution';
import { familyOf, type Technique } from '../game/heroes';
import { aimedCenter } from '../game/combat';
import { sizeReviewedJutsu } from '../scene/reviewedJutsuFx';
import { animateTechniqueVisual, disposeObject, techniqueImpact, techniqueVisual } from '../scene/techniqueEffects';
import { createAtlasEffect } from '../scene/atlasEffects';
import { SEXY_JUTSU } from '../game/cloneTechniques';
import { disguiseRunFrame } from '../scene/cloneRunSprite';
import { createPlayerMotion } from '../scene/playerMotion';
import { createGamabunta, GAMABUNTA_IGNITION, GAMABUNTA_TIME } from '../scene/gamabunta';
import { createParticleFx } from '../scene/particleFx';
import { createSusanooFx } from '../scene/susanooFx';
import { susanooStyleFor } from '../game/susanoo';

export function TechniquePreview({technique,heroId}:{technique:Technique;heroId:string}){
  const host=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const box=host.current;
    if(!box)return;
    let renderer:THREE.WebGLRenderer;
    try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});}catch{return;}
    const scene=new THREE.Scene();
    const camera=new THREE.OrthographicCamera(-5,5,3,-3,.1,40);
    camera.position.set(3.1,7,10);
    camera.lookAt(0,.25,0);
    const loader=new THREE.TextureLoader(),maps:THREE.Texture[]=[];
    function texture(path:string){
      const map=loader.load(path);
      map.colorSpace=THREE.SRGBColorSpace;map.minFilter=map.magFilter=THREE.NearestFilter;
      map.generateMipmaps=false;maps.push(map);
      return map;
    }
    const region=portraitRegion(heroId);
    const character=texture(region.path);
    character.repeat.set(1/region.cols,1/region.rows);
    character.offset.set(region.index%region.cols/region.cols,1-(1+Math.floor(region.index/region.cols))/region.rows);
    const enemyArt=texture('/assets/shinobi-enemy-motion-v1.png');
    enemyArt.repeat.set(1/6,.25);enemyArt.offset.set(1/6,.75);
    const actor=(map:THREE.Texture,x:number,z:number)=>{
      const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map,alphaTest:.32,transparent:true}));
      sprite.scale.set(1.9,2.2,1);sprite.position.set(x,1,z);scene.add(sprite);return sprite;
    };
    const player=actor(character,-2.6,0);
    const playerMotion=createPlayerMotion(scene,player,heroId,false);
    const dummies=[actor(enemyArt,2,0),actor(enemyArt,3,.75),actor(enemyArt,2.7,-1.1)];
    if(technique.gravity==='pull')for(const [i,dummy] of dummies.entries())dummy.position.set(-.4+Math.cos(i*2)*1.2,1,Math.sin(i*2)*1.2);
    const dummyStarts=dummies.map(dummy=>dummy.position.clone());
    const grid=new THREE.GridHelper(12,12,'#397065','#2c4f50');
    scene.add(grid);
    const forward=new THREE.Vector3(1,0,0);
    const susanoo=susanooStyleFor(heroId,technique.name);
    const particles=susanoo?createParticleFx(scene,()=>0):null;
    const guardian=particles?createSusanooFx(scene,particles,()=>0):null;
    const impact=techniqueImpact(technique);impact.position.copy(dummies[0].position);scene.add(impact);
    const frogUltimate=technique.name==='Invocação de Gamabunta';
    const frog=frogUltimate||familyOf(heroId)==='naruto'&&technique.name==='Invocação do Sapo'
      ?createGamabunta(texture('/assets/gamabunta-oil-v1.png'),
        player.position.clone().lerp(dummies[0].position,.3).add(new THREE.Vector3(0,0,-1.2)),dummies[0].position,forward,
        {groundHeight:()=>0,scale:.52,invocationOnly:frogUltimate}):null;
    const disguise=technique.name===SEXY_JUTSU.name?texture(SEXY_JUTSU.runSheet):null;
    const movingClone=!!disguise||['Bunshin no Jutsu','Kage Bunshin','Técnica de Substituição','Rendan Uzumaki'].includes(technique.name);
    const clone=movingClone?actor(disguise??character,-2.6,0):null;
    const cloneMotion=clone&&!disguise?createPlayerMotion(scene,clone,heroId,false):null;
    const sage=technique.setup?.sage?createAtlasEffect('sage'):null;
    const puppetPath=puppetArt(technique.name);
    const puppet=puppetPath?createKuroari(texture(puppetPath),player.position,dummies[0].position,forward):null;
    const effect=frog?.group??puppet?.group??sage?.sprite??techniqueVisual(technique);
    scene.add(effect);
    const travel=movingClone||(!technique.gravity&&['Projétil','Em V','Onda'].includes(technique.shape));
    const anchored=!!technique.setup||aimedCenter(technique)==='origin';
    const resize=()=>{
      const w=Math.max(1,box.clientWidth),h=Math.max(1,box.clientHeight),ratio=w/h;
      const halfHeight=frog?Math.max(3.9,4.7/ratio):3;
      const halfWidth=(frog?halfHeight:3.05)*ratio;
      const centerY=frog ? .9 : 0;
      camera.left=-halfWidth;
      camera.right=halfWidth;
      camera.top=centerY+halfHeight;
      camera.bottom=centerY-halfHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(w,h,false);
    };
    const observer=new ResizeObserver(resize);
    box.appendChild(renderer.domElement);resize();observer.observe(box);
    let start=0,last=0,lastAge=0;
    renderer.setAnimationLoop((now)=>{
      start ||= now;
      const age=(now-start)/1000%2.65,dt=Math.min(.05,(now-(last||now))/1000);
      last=now;
      if(age<lastAge){guardian?.clear();particles?.clear();}
      if(lastAge<.25&&age>=.25){
        playerMotion.attack(['Projétil','Em V'].includes(technique.shape),false,false,technique.school==='Taijutsu'?(technique.name==='Chute Celestial'?'kick':'punch'):undefined,true,false,.38);
        if(susanoo)guardian?.trigger(susanoo,player.position,forward,dummies[0].position,1.2);
      }
      lastAge=age;
      playerMotion.update(dt,0,1,1,false,false,false,1,0,false,false,0,0);
      const p=Math.max(0,Math.min(1,(age-.33)/.54));
      const hitAt=frogUltimate?.23:frog?GAMABUNTA_IGNITION+.23:puppet?KUROARI_STRIKE+.23:susanoo?.47:.88;
      const hit=!technique.setup&&age>=hitAt&&age<hitAt+.23;
      for(const [i,dummy] of dummies.entries()){
        const contacted=i===0||['Área','Cone','Onda','Órbita','Em V'].includes(technique.shape);
        const pull=Math.max(0,Math.min(1,(age-.38)/.42));
        dummy.position.copy(dummyStarts[i]);
        if(technique.gravity==='pull')dummy.position.lerp(player.position,pull*.74);
        const charmed=disguise&&contacted&&age>=hitAt;
        if(charmed)dummy.position.lerp(player.position,Math.min(.62,(age-hitAt)*.44));
        dummy.material.color.set(hit&&contacted?'#ff796b':charmed?'#ffafd9':'#ffffff');
      }
      impact.position.copy(dummies[0].position);
      impact.material.opacity=hit?1-(age-hitAt)/.23:0;
      impact.visible=hit;
      impact.scale.setScalar(1+Math.max(0,age-hitAt)*4);
      impact.quaternion.copy(camera.quaternion);
      if(clone){
        clone.visible=age>=.33&&age<hitAt;
        clone.position.copy(player.position).lerp(dummies[0].position,p);
        if(disguise)disguiseRunFrame(disguise,age,false,false);
        cloneMotion?.update(dt,0,1,1,clone.visible,false,false,1,0,false,false,0,0);
        if(import.meta.env.DEV)renderer.domElement.dataset.clonePose=cloneMotion?.state()??'';
      }
      if(guardian){
        effect.visible=false;
        impact.visible=false;
        guardian.update(dt,camera);
        particles?.update(dt);
        if(import.meta.env.DEV)renderer.domElement.dataset.susanoo=JSON.stringify(guardian.active());
      }else if(puppet){
        effect.visible=age>=.23&&age<.23+KUROARI_TIME;
        if(effect.visible)puppet.tick(age-.23);
      }else if(frog){
        effect.visible=age>=.23&&age<.23+GAMABUNTA_TIME;
        if(effect.visible)frog.tick(age-.23);
      }else{
        effect.visible=age>=.33&&age<(technique.setup?1.65:1.23)&&(!movingClone||technique.name==='Técnica de Substituição'&&age>=hitAt);
        effect.position.copy(anchored&&!movingClone?player.position:travel?player.position.clone().lerp(dummies[0].position,p):dummies[0].position);
        if(effect.userData.fusionMotif&&!effect.userData.fusionTravel)effect.position.y=0;
        effect.scale.setScalar(technique.setup?1+p:Math.max(.65,p*1.45));
        if(sizeReviewedJutsu(effect,4.6,travel ? .62 : 1.22,.48)){
          const start=travel?.33:hitAt;
          effect.visible=age>=start&&age<(travel?hitAt+.16:hitAt+.48);
          effect.position.y=technique.name==='Ruptura do Solo'?.21:travel?.95:.015;
          animateTechniqueVisual(effect,dt,forward,Math.max(0,age-start));
        }
        else if(sage){sage.frame(Math.floor(age*9)%4);effect.scale.set(2.6,2.6,1);}
        else if(movingClone&&effect.userData.atlasFrame)effect.userData.atlasFrame(Math.max(0,age-hitAt));
        else if(technique.gravity==='pull'){effect.scale.setScalar(technique.range);animateTechniqueVisual(effect,dt,forward,Math.max(0,age-.33));}
        else animateTechniqueVisual(effect,dt,forward,Math.max(0,age-.33));
      }
      renderer.render(scene,camera);
    });
    return()=>{
      renderer.setAnimationLoop(null);observer.disconnect();guardian?.dispose();particles?.dispose();cloneMotion?.dispose();playerMotion.dispose();sage?.dispose();effect.removeFromParent();disposeObject(effect);
      scene.traverse(child=>{
        if(child instanceof THREE.Sprite)child.material.dispose();
      });
      grid.geometry.dispose();grid.material.dispose();disposeObject(impact);
      for(const map of maps)map.dispose();
      renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
    };
  },[technique.name,technique.element,technique.shape,heroId]);
  return <div ref={host} className="technique-preview" role="img" aria-label={'Prévia da técnica '+technique.name}/>;
}
