import * as THREE from 'three';
import { portraitRegion } from '../game/evolution';
import { MAP_BY_ID } from '../game/maps';
import type { CoopBattle } from '../game/coop';
import { createPlayerMotion } from './playerMotion';
import { createGroundMaterial } from './terrainArt';

export function mountCoopArena(container:HTMLElement,read:()=>CoopBattle|undefined,me:string){
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  const scene=new THREE.Scene();
  scene.background=new THREE.Color('#172e22');
  const camera=new THREE.OrthographicCamera(-18,18,10,-10,.1,180);
  const subject=new THREE.Vector3();
  const floor=createGroundMaterial(MAP_BY_ID.folha);
  const floorArt=floor.material.map!;
  floorArt.repeat.set(.28,.28);
  floorArt.offset.set(.36,.36);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(90,90),floor.material);
  ground.rotation.x=-Math.PI/2;
  scene.add(ground);
  const light=new THREE.DirectionalLight(0xffe6ba,2);
  light.position.set(-12,18,6);
  scene.add(new THREE.HemisphereLight(0xe8f7ff,0x586534,1.5),light);
  const boundary=new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints([[-24,-24],[24,-24],[24,24],[-24,24]].map(([x,z])=>new THREE.Vector3(x,.06,z))),
    new THREE.LineBasicMaterial({color:'#e8bc61',transparent:true,opacity:.8}),
  );
  scene.add(boundary);

  function portrait(hero:string){
    const {path,cols,rows,index}=portraitRegion(hero);
    const texture=new THREE.TextureLoader().load(path);
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.magFilter=THREE.NearestFilter;
    texture.minFilter=THREE.LinearMipmapLinearFilter;
    texture.repeat.set(1/cols,1/rows);
    texture.offset.set((index%cols)/cols,1-(Math.floor(index/cols)+1)/rows);
    return texture;
  }
  const players=new Map<string,{sprite:THREE.Sprite;texture:THREE.Texture;motion:ReturnType<typeof createPlayerMotion>;hp:number;attackAt:number;ultimateAt:number}>();
  const enemies=new Map<number,THREE.Sprite>();
  const effects=new Map<number,THREE.Line>();
  const gruntTexture=portrait('zabuza');
  const guardianTexture=portrait('gaara');
  const ringShape=Array.from({length:41},(_,i)=>new THREE.Vector3(Math.cos(i/40*Math.PI*2)*5,.14,Math.sin(i/40*Math.PI*2)*5));
  let last=performance.now();

  function removeEffect(line:THREE.Line){
    line.removeFromParent();line.geometry.dispose();(line.material as THREE.Material).dispose();
  }
  function resize(){
    const width=Math.max(1,container.clientWidth),height=Math.max(1,container.clientHeight);
    const aspect=width/height;
    camera.left=-10*aspect;camera.right=10*aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(width,height);
  }
  let cameraStarted=false;
  function draw(now:number){
    const dt=Math.min(.055,(now-last)/1000);
    const snapshot=read();
    last=now;
    if(!snapshot)return;
    const smoothing=1-Math.exp(-dt*15);
    for(const p of snapshot.players){
      let actor=players.get(p.id);
      if(!actor){
        const texture=portrait(p.hero);
        const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,alphaTest:.15}));
        sprite.position.set(p.x,1.25,p.z);sprite.scale.set(2.5,2.5,1);
        scene.add(sprite);
        actor={sprite,texture,motion:createPlayerMotion(scene,sprite,p.hero,true,1,true),hp:p.hp,attackAt:0,ultimateAt:0};
        players.set(p.id,actor);
      }
      const pos=actor.sprite.position;
      const moving=Math.hypot(pos.x-p.x,pos.z-p.z)>.045;
      pos.x=THREE.MathUtils.lerp(pos.x,p.x,smoothing);
      pos.z=THREE.MathUtils.lerp(pos.z,p.z,smoothing);
      const back=p.dz<0,left=p.dx<0,dash=snapshot.time<p.dashUntil;
      if(p.attackAt>actor.attackAt){actor.motion.attack(p.hero!=='sakura-academia',left,false,'punch',false,back);actor.attackAt=p.attackAt;}
      if(p.ultimateAt>actor.ultimateAt){actor.motion.attack(false,left,true,undefined,true,back);actor.ultimateAt=p.ultimateAt;}
      if(p.hp<actor.hp)actor.motion.hurt();
      actor.hp=p.hp;
      actor.sprite.material.opacity=p.hp<=0||!p.connected ? .32 : 1;
      actor.motion.update(dt,0,p.hp,p.maxHp,moving&&p.hp>0,back,left,1,0,dash,
        Math.abs(p.dx)>.32&&Math.abs(p.dz)>.32,0,dash?Math.max(0,1-(p.dashUntil-snapshot.time)/.17):0,Math.abs(p.dx)>.9);
      if(p.id===me){
        if(!cameraStarted){subject.set(pos.x,0,pos.z);cameraStarted=true;}
        subject.lerp(new THREE.Vector3(pos.x,0,pos.z),smoothing);
      }
    }
    const foes=new Set(snapshot.enemies.map(e=>e.id));
    for(const [id,actor] of enemies)if(!foes.has(id)){actor.removeFromParent();actor.material.dispose();enemies.delete(id);}
    for(const e of snapshot.enemies){
      let actor=enemies.get(e.id);
      const size=e.guardian?4.4:1.65;
      if(!actor){
        actor=new THREE.Sprite(new THREE.SpriteMaterial({map:e.guardian?guardianTexture:gruntTexture,alphaTest:.15,color:e.guardian?'#ffb674':'#b9bacd'}));
        actor.scale.set(size,size,1);
        actor.position.set(e.x,size/2,e.z);
        scene.add(actor);enemies.set(e.id,actor);
      }
      actor.position.x=THREE.MathUtils.lerp(actor.position.x,e.x,smoothing);
      actor.position.z=THREE.MathUtils.lerp(actor.position.z,e.z,smoothing);
    }
    const active=new Set(snapshot.effects.map(e=>e.id));
    for(const [id,line] of effects)if(!active.has(id)){removeEffect(line);effects.delete(id);}
    for(const e of snapshot.effects){
      if(effects.has(e.id))continue;
      const pulse=e.type==='pulse';
      const points=pulse?ringShape:[new THREE.Vector3(e.x,.8,e.z),new THREE.Vector3(e.tx??e.x,.8,e.tz??e.z)];
      const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:e.color,transparent:true,opacity:.95}));
      if(pulse)line.position.set(e.x,0,e.z);
      scene.add(line);effects.set(e.id,line);
    }
    camera.position.set(subject.x,23,subject.z+20);
    camera.lookAt(subject.x,0,subject.z-1.5);
    renderer.render(scene,camera);
  }
  renderer.domElement.setAttribute('aria-label','Arena cooperativa');
  container.appendChild(renderer.domElement);
  const observer=new ResizeObserver(resize);
  resize();observer.observe(container);
  renderer.setAnimationLoop(draw);

  return ()=>{
    observer.disconnect();renderer.setAnimationLoop(null);
    players.forEach(({sprite,motion,texture})=>{motion.dispose();sprite.material.dispose();texture.dispose();});
    enemies.forEach(actor=>actor.material.dispose());
    effects.forEach(removeEffect);
    floor.dispose();ground.geometry.dispose();ground.material.dispose();
    boundary.geometry.dispose();boundary.material.dispose();
    gruntTexture.dispose();guardianTexture.dispose();
    renderer.dispose();renderer.domElement.remove();
  };
}
