import * as THREE from 'three';
import { animateReviewedJutsu, reviewedJutsuVisual } from './reviewedJutsuFx';
import { createFusionVisual, animateFusionVisual } from './fusionVisual';
import { createAtlasEffect } from './atlasEffects';
import { expansionVisual } from '../game/rosterExpansion';
import { SUMMON_EFFECT_ATLAS, signatureEffectTile } from '../game/techniqueVisualProfiles';
import type { Technique } from '../game/heroes';

const UP = new THREE.Vector3(0, 1, 0);
const TAU = Math.PI * 2;
const effectMaps = new Map<string,THREE.Texture>();
const effectAtlases = new Map<string,THREE.Texture>();
function summonSprite({path,cell,rows,cols=4}:NonNullable<ReturnType<typeof signatureEffectTile>>) {
  const key=path+':'+cell;
  let map=effectMaps.get(key);
  if(!map) {
    let atlas=effectAtlases.get(path);
    if(!atlas) {
      atlas=new THREE.TextureLoader().load(path,()=>{
        for(const [textureKey,texture] of effectMaps)if(textureKey.startsWith(path+':'))texture.needsUpdate=true;
      });
      atlas.colorSpace=THREE.SRGBColorSpace;
      atlas.minFilter=atlas.magFilter=THREE.NearestFilter;
      atlas.generateMipmaps=false;
      effectAtlases.set(path,atlas);
    }
    map=atlas.clone();
    map.repeat.set(1/cols,1/rows);
    map.offset.set(cell%cols/cols,(rows-1-Math.floor(cell/cols))/rows);
    effectMaps.set(key,map);
  }
  const material=new THREE.SpriteMaterial({map,transparent:true,alphaTest:.16,depthWrite:false});
  const sprite=new THREE.Sprite(material);
  sprite.position.set(0,.42,.22);
  sprite.scale.set(1.3,1.3,1);
  sprite.name='jutsu-sprite';
  sprite.visible=!!map.image;
  return sprite;
}
const round = (radius: number) => new THREE.IcosahedronGeometry(radius, 0);
const forward = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Geometria dos efeitos em espaço local. A direção de viagem é +Z. */
export function techniqueVisual(t: Technique, clone?: () => THREE.Sprite): THREE.Object3D {
  const fusion = createFusionVisual(t);
  if (fusion) return fusion;
  const reviewed=reviewedJutsuVisual(t);
  if(reviewed)return reviewed;
  const group = new THREE.Group();
  const solid = new Map<string, THREE.MeshBasicMaterial>();
  const mesh = (geometry: THREE.BufferGeometry, color: string, x = 0, y = 0, z = 0) => {
    let material = solid.get(color);
    if (!material) {
      material = new THREE.MeshBasicMaterial({color,transparent:true,opacity:.93,depthWrite:false,side:THREE.DoubleSide});
      solid.set(color, material);
    }
    const part = new THREE.Mesh(geometry, material);
    part.position.set(x, y, z);
    group.add(part);
    return part;
  };
  const ring = (radius: number, color: string, angle = TAU) =>
    mesh(new THREE.TorusGeometry(radius, .024, 3, 18, angle), color);
  const trace = (points: THREE.Vector3[], width: number, color: string) =>
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 12, width, 4, false), color);
  const grains = (color: string, count: number, size: number, rise: number) => {
    for (let i=0;i<count;i++) {
      const angle = i * 2.4;
      mesh(round(size * (i%2 ? .65 : 1)), color, Math.sin(angle)*.58, (i%4)*rise, Math.cos(angle)*.58);
    }
  };
  const blade = (points: [number, number][], color: string) => {
    const shape = new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,z)));
    const part = mesh(new THREE.ShapeGeometry(shape), color);
    part.rotation.x = Math.PI/2;
    return part;
  };
  const name = t.name;
  group.userData.motionElement=t.element;
  group.userData.motionShape=t.shape;
  if(name==='Espelhos Demoníacos de Gelo'||name==='Labirinto de Espelhos'){
    group.userData.iceMirrors=true;
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4;
      const mirror=mesh(new THREE.BoxGeometry(.43,.99,.07),'#d3f8ff',Math.sin(angle)*.88,0,Math.cos(angle)*.88);
      mirror.rotation.y=angle;
      const pane=new THREE.Mesh(new THREE.PlaneGeometry(.33,.87),new THREE.MeshBasicMaterial({color:'#66c8df',side:THREE.DoubleSide}));
      pane.position.z=-.043;
      mirror.add(pane);
    }
    return group;
  }
  const summon=signatureEffectTile(name);
  if(summon?.path===SUMMON_EFFECT_ATLAS)group.add(summonSprite(summon));

  const signature = expansionVisual(name);
  if(signature && !/Rasengan|Rasenshuriken|Bijūdama|Receptores de Chakra/.test(name)) {
    const color=t.color;
    const fan = (count:number,span:number,fn:(angle:number,index:number)=>void) => {
      for(let i=0;i<count;i++)fn(count===1?0:(i/(count-1)-.5)*span,i);
    };
    switch(signature) {
      case 'cube': {
        const geometry=new THREE.BoxGeometry(1.25,.85,1.25);
        const frame=new THREE.LineSegments(new THREE.EdgesGeometry(geometry),new THREE.LineBasicMaterial({color:'#e8faff'}));
        geometry.dispose();
        frame.position.set(0,.47,.62);
        group.add(frame);
        mesh(new THREE.BoxGeometry(.79,.52,.79),'#9bd4dd',0,.47,.62).rotation.y=.35;
        group.userData.directed=true;
        break;
      }
      case 'ice':
        fan(5,TAU*.82,(angle,i)=>{
          const panel=mesh(new THREE.BoxGeometry(.22,.65,.05),i%2?'#b8effa':'#e6fcff',Math.sin(angle)*.57,.4,Math.cos(angle)*.57);
          panel.rotation.y=angle;
        });
        group.userData.spin=2;
        break;
      case 'swarm':
        grains('#263027',22,.047,.14);
        grains('#6c8052',14,.03,.14);
        group.userData.spin=4.6;
        break;
      case 'paths':
      case 'mind':
      case 'scan':
        fan(signature==='paths'?6:3,TAU,(angle,i)=>{
          const radius=signature==='paths'?.65:.32+i*.19;
          const wave=ring(signature==='paths'?.21:radius,i%2?color:'#d9c6ff');
          wave.position.set(signature==='paths'?Math.sin(angle)*radius:0,.18+i*.075,signature==='paths'?Math.cos(angle)*radius:0);
          wave.rotation.x=Math.PI/2;
        });
        group.userData.spin=2.4;
        break;
      case 'shark':
      case 'ink': {
        const ink=signature==='ink', main=ink?'#222733':'#5ebbe8';
        const body=mesh(new THREE.SphereGeometry(.25,9,6),main,0,.34,.3);
        body.scale.set(.86,.72,1.85);
        const fin=mesh(new THREE.ConeGeometry(.18,.45,3),ink?'#e4e4de':'#b9edfb',0,.56,.19);
        fin.rotation.y=Math.PI/2;
        fan(2,1.9,(angle)=>{
          mesh(new THREE.ConeGeometry(.16,.47,3),main,Math.sin(angle)*.18,.34,-.15).rotation.z=angle;
        });
        group.userData.directed=true;
        break;
      }
      case 'gold':
      case 'iron':
        grains(signature==='gold'?'#ffb93f':'#292d42',23,.085,.1);
        grains(signature==='gold'?'#fff3ad':'#8c91aa',14,.038,.12);
        group.userData.spin=4.5;
        break;
      case 'paper':
        fan(7,2.4,(angle,i)=>{
          const sheet=mesh(new THREE.PlaneGeometry(.11,.25),i%2?'#f7f5ef':'#ced2f0',Math.sin(angle)*.58,.14+i*.06,Math.cos(angle)*.57);
          sheet.rotation.set(.3*i,angle,.47*i);
        });
        group.userData.spin=4;
        break;
      case 'clay':
        grains('#ffe1a6',13,.073,.12);
        grains('#ef6a36',7,.045,.16);
        group.userData.directed=true;
        break;
      case 'sleep':
        fan(9,TAU,(angle,i)=>{
          const feather=mesh(new THREE.PlaneGeometry(.08,.25),'#e7deff',Math.sin(angle)*.52,.24+i*.06,Math.cos(angle)*.52);
          feather.rotation.set(angle,i*.6,.4*i);
        });
        group.userData.spin=2.2;
        break;
      case 'cave':
      case 'bones':
        fan(7,TAU*.86,(angle,i)=>{
          const spike=mesh(new THREE.ConeGeometry(.06,.3+i%3*.22,5),signature==='cave'?'#9e8871':'#f2e5c9',Math.sin(angle)*.48,.23,Math.cos(angle)*.48);
          spike.rotation.z=Math.sin(angle)*.42;
          spike.rotation.x=Math.cos(angle)*.42;
        });
        break;
      case 'web':
      case 'threads':
        fan(5,1.3,(angle,i)=>{
          const x=Math.sin(angle)*.52;
          trace([forward(0,.12,0),forward(x*.44,.2+i*.06,.42),forward(x,.16,.89)],.019,signature==='web'?'#efdfad':'#393342');
        });
        group.userData.directed=true;
        break;
      case 'flute':
      case 'resonance':
      case 'air-cannon':
        fan(3,1,(angle,i)=>{
          const arc=ring(.28+i*.17,signature==='air-cannon'?'#c0edff':'#c6a5f4',Math.PI*1.24);
          arc.position.set(0,.31,.23+i*.17);
          arc.rotation.y=angle*.4;
        });
        group.userData.directed=true;
        break;
      case 'ritual':
        ring(.65,'#f14c56').rotation.x=Math.PI/2;
        blade([[-.34,-.18],[.34,-.18],[0,.41]],'#902e43').position.y=.026;
        break;
      case 'roots':
        fan(7,5.5,(angle,i)=>{
          const branch=mesh(new THREE.CylinderGeometry(.055,.11,.72+(i%3)*.2,5),i%2?'#674629':'#af7545',Math.sin(angle)*.52,.41,Math.cos(angle)*.52);
          branch.rotation.z=Math.sin(angle)*.25;
          branch.rotation.x=Math.cos(angle)*.25;
        });
        break;
      case 'staff':
      case 'juzo-blade':
      case 'blade':
      case 'chains':
        fan(signature==='chains'?7:3,1.1,(angle,i)=>{
          const edge=signature==='chains' ? ring(.13,i%2?'#ffc36c':'#f4deb2')
            : mesh(new THREE.BoxGeometry(.055,.045,signature==='staff'?.95:.64),signature==='staff'?'#65525a':'#edeeed');
          edge.position.set(Math.sin(angle)*.48,.27+(i%2)*.08,.36+i*.11);
          edge.rotation.y=angle+i*.3;
        });
        group.userData.directed=true;
        break;
      case 'fang':
      case 'wheel':
      case 'spiral':
      case 'wings':
        fan(signature==='wings'?2:3,1.8,(angle,i)=>{
          const swirl=ring(.35+i*.055,signature==='wings'?'#98dbff':color,Math.PI*1.43);
          swirl.rotation.set(.2+angle,.4,i*1.8);
          swirl.position.set(Math.sin(angle)*.28,.32,.36);
        });
        group.userData.spin=8;
        break;
      case 'lightning':
        fan(3,1,(angle,i)=>{
          const x=Math.sin(angle)*.35;
          trace([forward(x,.28,-.2),forward(x-.2,.52,.14),forward(x+.16,.22,.38),forward(x,.32,1.06)],.028,i%2?'#f6f5ff':'#b8abff');
        });
        group.userData.directed=true;
        break;
      case 'steam':
      case 'poison':
        grains(signature==='steam'?'#e9e8d9':'#b597d8',17,.13,.17);
        grains(signature==='steam'?'#a4c2c6':'#604787',9,.08,.17);
        group.userData.spin=1.6;
        break;
      case 'lava':
      case 'fire':
      case 'elements':
        fan(5,1.2,(angle,i)=>{
          const flame=mesh(new THREE.ConeGeometry(.13,.4,5),signature==='elements'?['#f98c4e','#9bf1df','#6db2fa','#d0ae83','#d5c1ff'][i]:i%2?'#ff9e47':'#ee4c35',Math.sin(angle)*.6,.22,.23+i*.13);
          flame.rotation.x=Math.PI*.4;
        });
        group.userData.directed=true;
        break;
      case 'water':
        fan(3,1.6,(angle,i)=>{
          const curl=ring(.34+i*.06,i%2?'#e0f8ff':'#78cafa',Math.PI*1.2);
          curl.position.set(Math.sin(angle)*.28,.27,.4);
          curl.rotation.y=angle;
        });
        group.userData.directed=true;
        break;
      default: {
        const pulse=ring(.67,color,Math.PI*1.7);
        pulse.rotation.x=Math.PI/2;
        grains(signature==='mark'?'#ead674':'#fff0d7',9,.07,.11);
        group.userData.directed=true;
      }
    }
    return group;
  }

  if (t.gravity === 'pull') {
    const waves = ['#e3d7ff','#ba92ff','#7952e5'].map(color => {
      const wave = ring(1,color);
      wave.rotation.x = Math.PI / 2;
      wave.position.y = .25;
      return wave;
    });
    group.userData.atlasFrame = (age:number) => {
      waves.forEach((wave,i) => {
        const p=THREE.MathUtils.clamp((age-i*.06)/.38,0,1);
        wave.visible=age>=i*.06&&p<1;
        wave.scale.setScalar(Math.max(.08,1-p**.65));
        wave.material.opacity=(1-p)*.85;
      });
    };
    return group;
  }

  if (name==='Shinra Tensei') {
    const rings=['#ffffff','#dbe9ff','#c4aeff'].map((color,index)=>{
      const wave=ring(1,color);
      wave.rotation.x=Math.PI/2;
      wave.position.y=-.24+index*.19;
      return wave;
    });
    const core=mesh(new THREE.SphereGeometry(.36,16,10),'#e1e6ff');
    const debris=Array.from({length:16},(_,i)=>mesh(round(i%2?.043:.065),i%2?'#9d7966':'#574851'));
    group.userData.atlasFrame=(age:number)=>{
      rings.forEach((wave,i)=>{
        const p=THREE.MathUtils.clamp((age-.05-i*.055)/.43,0,1);
        wave.visible=p>0&&p<1;
        const radius=.06+(.94*(1-(1-p)**3));
        wave.scale.set(radius,radius,Math.max(.4,1-p));
        wave.material.opacity=(1-p)*.84;
      });
      core.scale.setScalar(Math.max(.01,1-age/.25));
      core.material.opacity=Math.max(0,.8-age*3);
      debris.forEach((piece,i)=>{
        const p=THREE.MathUtils.clamp((age-.1-i%4*.024)/.48,0,1);
        const theta=i*2.39996;
        piece.visible=p>0&&p<1;
        piece.position.set(Math.cos(theta)*p,-.25+Math.sin(Math.PI*p)*.4,Math.sin(theta)*p);
        piece.rotation.set(p*4+i,p*7,0);
        piece.scale.setScalar(1-p);
      });
    };
    group.userData.atlasFrame(0);
  } else if (name==='Chibaku Tensei') {
    const core=mesh(round(.25),'#423945',0,.42,0);
    const fragments=Array.from({length:9},(_,i)=>mesh(round(.05+i%3*.022),i%2?'#9b6e58':'#6e514c'));
    group.userData.atlasFrame=(age:number)=>{
      const p=Math.min(1,age/.55);
      core.scale.setScalar(.3+.85*p);
      core.rotation.y=age*3;
      fragments.forEach((rock,i)=>{
        const angle=i*2.39996+age*9;
        const radius=.94*(1-p);
        rock.position.set(Math.cos(angle)*radius,.03+(.42+i%3*.035)*p,Math.sin(angle)*radius);
        rock.rotation.set(age*3+i,age*4,0);
      });
    };
    group.userData.atlasFrame(0);
  } else if (name==='Chute Giratório') {
    for(let i=0;i<3;i++){const blade=ring(.39+i*.12,i%2?'#e7f9ff':'#ffd7a0',Math.PI*1.12);blade.position.y=.05+i*.09;blade.rotation.set(Math.PI*.5,0,-i*.42);}
    group.userData.spin=15;
  } else if (name==='Mísseis de Asura') {
    mesh(new THREE.CylinderGeometry(.13,.13,.56,7).rotateX(Math.PI/2),'#78778d',0,.41,.17);
    mesh(new THREE.ConeGeometry(.14,.31,7).rotateX(Math.PI/2),'#dce0e8',0,.41,.57);
    mesh(new THREE.ConeGeometry(.11,.55,6).rotateX(-Math.PI/2),'#ff843c',0,.41,-.25);
    mesh(new THREE.ConeGeometry(.065,.35,6).rotateX(-Math.PI/2),'#fff5b8',0,.41,-.35);
    group.userData.directed=true;
  } else if (name==='Kaiten'||name==='Palmas Protetoras'||name==='Oito Trigramas') {
    const dome=mesh(new THREE.SphereGeometry(.87,24,10,0,TAU,0,Math.PI*.5),'#7bdcff');
    dome.material.opacity=.19;
    for(let i=0;i<5;i++){
      const spiral=ring(.62+i*.045,i%2?'#dbfeff':'#80d8ff',Math.PI*1.12);
      spiral.position.y=i*.14;
      spiral.rotation.set(Math.PI*.5,i*.15,i*1.7);
    }
    group.userData.spin=11;
  } else if (name==='Punhos dos Leões Gêmeos') {
    for(const side of [-1,1]){
      const x=side*.36;
      mesh(round(.24),'#65c4ff',x,.15,.49).scale.set(1,1,1.4);
      mesh(round(.15),'#dafbff',x,.08,.69).scale.set(1,.59,1.35);
      for(const jaw of [-1,1]){
        const fang=mesh(new THREE.ConeGeometry(.035,.13,4),'#effbff',x+jaw*.07,.13,.77);
        fang.rotation.z=Math.PI;
        mesh(round(.036),'#faffff',x+jaw*.1,.23,.67);
      }
      for(let i=0;i<5;i++){
        const theta=i*TAU/5;
        trace([forward(x,.18,.54),forward(x+Math.cos(theta)*.24,.18+Math.sin(theta)*.24,.34),forward(x+Math.cos(theta)*.16,.18+Math.sin(theta)*.16,.04)],.029,'#bdf5ff');
      }
    }
    group.userData.directed=true;
  } else if (name==='Caixão de Areia'||name==='Sepultamento'||name==='Grande Sepultamento Imperial') {
    const streams=Array.from({length:7},(_,i)=>{
      const strip=ring(.45+i*.031,i%2?'#edcb86':'#bc8c51',Math.PI*1.43);
      strip.rotation.set(Math.PI*.5,.12,i*1.13);
      return strip;
    });
    const shell=mesh(new THREE.IcosahedronGeometry(.39,1),'#ba8d55',0,.44,0);
    const grains=Array.from({length:12},(_,i)=>mesh(round(.055),i%2?'#e8c485':'#d29c63'));
    group.userData.atlasFrame=(age:number)=>{
      const grip=THREE.MathUtils.clamp(age/.18,0,1);
      shell.scale.set(.45+grip*.55,1.6+grip*.43,.45+grip*.55);
      shell.material.opacity=grip*.9;
      streams.forEach((strip,i)=>{
        strip.scale.setScalar(1.48-grip*.42);
        strip.rotation.z=i*1.13+age*7;
        strip.position.y=.12+i*.12;
      });
      grains.forEach((grain,i)=>{
        const angle=i*2.39996+age*3;
        const radius=.74-grip*.32+Math.max(0,age-.2)*3;
        grain.position.set(Math.cos(angle)*radius,(i%4)*.19,Math.sin(angle)*radius);
      });
    };
    group.userData.atlasFrame(0);
  } else if (name==='Kamui') {
    for(let i=0;i<6;i++){
      const spiral=ring(.15+i*.084,i%2?'#bda8f0':'#483258',Math.PI*(1.15+i*.1));
      spiral.rotation.set(Math.PI/2,.12*i,i*.95);
      spiral.position.y=.16+i*.07;
    }
    mesh(round(.28),'#120f24',0,.22,0).scale.set(1,.28,1);
    group.userData.spin=-15;
  } else if (name.includes('Bunshin') && clone) {
    group.add(clone());
    grains('#e8eef6', 6, .17, .09);
  } else if (/^Rasengan|Rasenshuriken|Bijūdama/.test(name)) {
    const bomb = name === 'Bijūdama';
    mesh(new THREE.SphereGeometry(.31, 10, 8), bomb ? '#20142f' : '#68cfff');
    for (let i=0;i<3;i++) {
      const swirl = ring(.36+i*.045, bomb ? '#e292ff' : i===1 ? '#fbffff' : '#a4f1ff', Math.PI*1.62);
      swirl.rotation.set(i*1.08,.5+i*.7,i);
    }
    if (name.includes('shuriken')) {
      for (let i=0;i<4;i++) {
        const edge=blade([[0,0],[.2,.32],[.3,1.04],[-.08,.65],[-.18,.23]], '#e3fbff');
        edge.rotateOnWorldAxis(UP,i*TAU/4);
      }
    }
    group.userData.spin = 12;
  } else if (/Dragão de Água|Dragão de Madeira|Kirin/.test(name)) {
    const wood = name.includes('Madeira'), lightning = name === 'Kirin';
    const skin = wood ? '#8b5838' : lightning ? '#5c9cfc' : '#379bdf';
    const crest = wood ? '#c38850' : '#d6f9ff';
    trace([forward(.22,-.11,-.98),forward(-.25,0,-.44),forward(-.18,.3,.02),forward(.07,.42,.38)],.12,skin);
    const head = mesh(round(.3), skin, 0,.4,.45);
    head.scale.set(1,.68,1.35);
    for (const side of [-1,1]) {
      mesh(round(.055),crest,side*.19,.48,.6);
      const horn = mesh(new THREE.ConeGeometry(.065,.32,4),crest,side*.15,.66,.34);
      horn.rotation.x=-.42;
      trace([forward(side*.19,.43,.66),forward(side*.37,.5,.53),forward(side*.44,.37,.36)],.023,crest);
    }
    mesh(round(.16),crest,0,.28,.63).scale.set(1,.42,1.25);
    group.userData.directed = true;
  } else if (name === 'Técnica de Substituição') {
    const puff=createAtlasEffect('substitution');
    group.add(puff.sprite);
    group.userData.atlasFrame=(age:number)=>puff.frame(Math.min(3,Math.floor(age/.1)));
    group.addEventListener('removed',puff.dispose);
  } else if (/Invocação do Sapo|Gamabunta|Katsuyu|Invocação de Manda/.test(name)) {
    if (name.includes('Manda')) {
      trace([forward(-.37,-.12,-.44),forward(.37,-.1,-.18),forward(.18,.26,.1),forward(-.1,.48,.36)],.18,'#7855a7');
      mesh(round(.24),'#ad80c6',-.08,.49,.41).scale.set(1,.68,1.4);
      mesh(round(.042),'#f6d775',.03,.56,.58);
    } else if (name.includes('Katsuyu')) {
      mesh(round(.43),'#fff4df',0,.04,0).scale.set(1,.65,1.6);
      mesh(round(.23),'#9cc9eb',0,.22,.27).scale.set(.75,.46,1.1);
      for(const side of [-1,1]) trace([forward(side*.12,.2,.45),forward(side*.18,.46,.6)],.035,'#fff4df');
    } else {
      mesh(round(.39),'#ad604a',0,.12,0).scale.set(1.2,.8,1.28);
      mesh(round(.28),'#d18a5d',0,.23,.33).scale.set(1.45,.55,1);
      for(const side of [-1,1]){
        mesh(round(.115),'#b56d55',side*.23,.38,.34);
        mesh(round(.039),'#ffe286',side*.24,.41,.43);
        mesh(round(.19),'#8c4438',side*.4,.02,-.05).scale.set(.65,.6,1.55);
      }
    }
    grains('#d9dee2',6,.16,.075);
  } else if (name === 'Turbilhão de Tentáculos') {
    for (let i=0;i<4;i++) {
      const angle=i*TAU/4;
      const arms=[forward(.12,0,0),forward(.38,.12,.23),forward(.55,.22,.58),forward(.17,.29,.74)];
      trace(arms.map(point=>point.applyAxisAngle(UP,angle)),.092,i%2?'#c46d83':'#e195a1');
    }
    group.userData.spin=10;
  } else if (/Nuvem de Escamas|Rasante Alada|Nuvem de Tinta/.test(name)) {
    if(name==='Rasante Alada'){
      blade([[0,-.2],[.54,.05],[.85,.62],[.18,.35]],'#f1a343');
      blade([[0,-.2],[-.54,.05],[-.85,.62],[-.18,.35]],'#f1a343');
      group.userData.directed=true;
    }
    grains(name==='Nuvem de Tinta'?'#301e49':'#e7e99b',9,.17,.12);
  } else if (/Barras de Chakra|Receptores de Chakra/.test(name)) {
    mesh(new THREE.CylinderGeometry(.025,.038,.85,6),'#171521',0,.17,.15).rotation.x=Math.PI/2;
    group.userData.directed=true;
  } else if (t.element === 'Raio') {
    mesh(round(.21),'#ecfbff',0,.12,.14);
    for (let i=0;i<5;i++) {
      const x=(i-2)*.19;
      const points=[forward(0,.12,.13),forward(x*.5,.29,.27),forward(x,.02,.49),forward(x*1.5,.25,.76)];
      const wire=new THREE.BufferGeometry().setFromPoints(points);
      group.add(new THREE.Line(wire,new THREE.LineBasicMaterial({color:i%2?'#c7f8ff':'#55a6ff'})));
    }
    group.userData.directed = true;
  } else if (/Kunai|Shuriken|Senbon/.test(name)) {
    if (name.includes('Shuriken')) {
      for(let i=0;i<4;i++){
        const edge=blade([[0,0],[.1,.14],[.41,.23],[.21,-.09]],'#c5d6e9');
        edge.rotateOnWorldAxis(UP,i*TAU/4);
      }
      ring(.074,name==='Shuriken Uchiha'?'#a34f4c':'#303951').rotation.x=Math.PI/2;
      if(name==='Shuriken Uchiha'){
        const gleam=ring(.31,'#8ab4d7',Math.PI*.85);
        gleam.rotation.x=Math.PI/2;
        gleam.position.y=.018;
      }
      group.userData.spin=22;
    } else if(name.includes('Senbon')) {
      for(const x of [-.12,0,.12])mesh(new THREE.CylinderGeometry(.007,.017,.63,5),'#e1f4f8',x,.14,.15).rotation.x=Math.PI/2;
      group.userData.directed=true;
    } else {
      blade([[0,.66],[.14,.16],[0,-.07],[-.14,.16]],'#c7d7e8');
      mesh(new THREE.BoxGeometry(.065,.035,.27),'#594561',0,0,-.18);
      ring(.064,'#a8bad0').rotateX(Math.PI/2).position.z=-.34;
      group.userData.directed = true;
    }
  } else if (t.element==='Madeira'||t.element==='Sábio'||/Mil Mãos/.test(name)) {
    for (let i=0;i<5;i++) {
      const x=(i-2)*.21, height=.48+(2-Math.abs(i-2))*.19;
      mesh(new THREE.CylinderGeometry(.032,.09,height,5),'#8d593a',x,height*.33,0).rotation.z=-x;
      trace([forward(x,.02,-.1),forward(x*1.3,.13,.25),forward(x*1.65,.015,.5)],.042,'#b8834d');
      mesh(round(.12),'#71a95a',x*1.1,height*.63,-.04).scale.set(1,.55,1.1);
    }
  } else if (t.element==='Areia'||/Deserto/.test(name)) {
    for (let i=0;i<3;i++) {
      const dune = ring(.38+i*.11,i===1?'#f3d798':'#b48650',Math.PI*1.27);
      dune.rotation.set(-1.2,i*.9,i*.55);
      dune.position.y=i*.14;
    }
    grains('#e9b873',9,.12,.11);
    group.userData.spin=5;
  } else if (t.element==='Fogo') {
    const dark=name==='Amaterasu', blue=t.color==='#69c9ff'||t.color==='#81e5ff';
    const edge=dark?'#23102f':blue?'#43a9ff':'#e74e20', core=dark?'#67428b':blue?'#d8faff':'#ffc253';
    const fireball=name==='Gōkakyū no Jutsu';
    if(name==='Bola de Fogo'||fireball) {
      const radius=fireball?.85:.42;
      mesh(new THREE.SphereGeometry(radius,12,8),core,0,.27,.04);
      if(fireball){
        for(let i=0;i<6;i++){
          const theta=i*TAU/6;
          const flame=mesh(new THREE.ConeGeometry(.35,1.15,6),i%2?edge:'#fb8a2d',Math.cos(theta)*.48,.27+Math.sin(theta)*.48,-.46);
          flame.rotation.set(-Math.PI/2,0,0);
        }
        group.userData.directed=true;
      }
    }
    for (let i=0;i<5;i++) {
      const x=(i-2)*.18;
      mesh(round(.21),edge,x,i%2*.19,.05).scale.set(.92,1.65,1.1);
      const flame=mesh(new THREE.ConeGeometry(.115,.52,5),i%2?edge:core,x,.22,.07);
      flame.rotation.set(.4,0,x);
    }
    grains(core,6,.07,.16);
  } else if (t.element==='Água'||t.element==='Gelo'||t.element==='Vento') {
    const water=t.element!=='Vento';
    for(let i=0;i<3;i++){
      const flow=ring(.37+i*.12,water?(i%2?'#c2f7ff':'#43b6e7'):'#ccfbde',Math.PI*.95);
      flow.rotation.set(Math.PI/2,.05+i*.18,-Math.PI/2);
      flow.position.set(0,i*.13,i*.11);
    }
    group.userData.directed = true;
  } else if(t.element==='Terra') {
    for(let i=0;i<6;i++) mesh(round(.15+i*.024),i%2?'#b78b67':'#715647',(i-2.5)*.19,i%3*.12,0).rotation.z=i*.25;
  } else if(t.school==='Genjutsu'||t.element==='Sombra') {
    for (let i=0;i<3;i++) {
      const shadow=ring(.31+i*.1,i===2?'#cf9bed':'#70488f',Math.PI*1.65);
      shadow.rotation.set(Math.PI/2,.2+i*.2,i*2);
    }
    grains('#37224d',6,.14,.08);
    group.userData.spin=-3;
  } else {
    const strike = ring(.48,t.color,Math.PI*.85);
    strike.rotation.set(Math.PI/2,.38,-Math.PI/3);
    strike.scale.set(1.3,.8,1);
    grains('#f4f2ee',4,.08,.08);
    group.userData.directed = true;
  }
  return group;
}

/** Técnicas com malha própria reconhecível (invocações, Rasengan, dragões…). As demais usam só partículas (particleFx.ts). */
const SIGNATURE_AREA = /^Rasengan|Rasenshuriken|Bijūdama|Dragão de Água|Dragão de Madeira|Kirin|Técnica de Substituição|Invocação do Sapo|Gamabunta|Katsuyu|Invocação de Manda|Turbilhão de Tentáculos|Nuvem de Escamas|Rasante Alada|Nuvem de Tinta|Shinra Tensei|Chibaku Tensei|Kaiten|Palmas Protetoras|Oito Trigramas|Punhos dos Leões Gêmeos|Caixão de Areia|Sepultamento|Kamui/;
const SIGNATURE_SHOT = /Bunshin|Kunai|Shuriken|Senbon/;
export const hasSignatureVisual = (t: Technique, projectile: boolean) => !t.setup || SIGNATURE_AREA.test(t.name) || (projectile && SIGNATURE_SHOT.test(t.name));

/** Cópia de um modelo em cache: compartilha geometria/material (sem alocar por cast). disposeObject ignora cópias compartilhadas. */
const visualCache = new Map<string, THREE.Object3D>();
export function cachedTechniqueVisual(t: Technique, clone?: () => THREE.Sprite): THREE.Object3D {
  if (/Bunshin|Substituição|Tensei|Caixão|Sepultamento|Oito Trigramas|Kaiten|Palmas Protetoras|Kamui/.test(t.name)) return techniqueVisual(t, clone);
  const cacheKey=t.name+'|'+t.element+'|'+t.color;
  let template = visualCache.get(cacheKey);
  if (!template) {
    template = techniqueVisual(t);
    if (template.userData.atlasFrame) return template;
    visualCache.set(cacheKey, template);
  }
  const copy = template.clone();
  copy.userData.shared = true;
  const poster=copy.getObjectByName('jutsu-sprite');
  if(poster instanceof THREE.Sprite)poster.material=poster.material.clone();
  return copy;
}

/** Impacto curto no alvo. Mantém o efeito legível mesmo com vários acertos. */
export function techniqueImpact(t: Technique) {
  const color = t.name.startsWith('Rasengan') ? '#a4edff' : t.element==='Areia' ? '#f3d798' : t.color;
  const geometry = new THREE.BufferGeometry();
  const rays: number[] = [];
  for (let i=0;i<7;i++) {
    const a = i*TAU/7, x = Math.cos(a), y = Math.sin(a);
    rays.push(x*.13,y*.13,0,x*(i%2?.31:.49),y*(i%2?.31:.49),0);
  }
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(rays,3));
  const impact = new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color,transparent:true,depthWrite:false}));
  impact.userData.impact = true;
  return impact;
}

type MotionPart={object:THREE.Object3D;position:THREE.Vector3;scale:THREE.Vector3;rotation:number};
const motionParts=new WeakMap<THREE.Object3D,MotionPart[]>();

/** A arte fornece a silhueta. As peças 3D têm movimento próprio do preparo à dissipação. */
export function animateTechniqueVisual(object: THREE.Object3D, dt: number, direction?: THREE.Vector3, absoluteAge?: number) {
  const age=absoluteAge??((object.userData.battleAge??0)+dt);
  object.userData.battleAge=age;
  if(object.userData.fusionMotif){animateFusionVisual(object,age,direction);return;}
  if(object.userData.reviewedMotion){animateReviewedJutsu(object,age,direction);return;}
  const sprite=object.getObjectByName('jutsu-sprite');
  if(sprite instanceof THREE.Sprite){
    const life=object.userData.motionShape==='Projétil'||object.userData.motionShape==='Em V'||object.userData.motionShape==='Onda' ? .46 : .30;
    const phase=THREE.MathUtils.clamp(age/life,0,1);
    const envelope=Math.sin(Math.PI*phase);
    sprite.visible=Boolean(sprite.material.map?.image)&&phase<1;
    sprite.material.opacity=envelope*.82;
    sprite.scale.set(.52+envelope*.72,.38+envelope*.87,1);
    sprite.position.y=.27+phase*.39;
  }
  if(object.userData.iceMirrors){
    for(const [i,mirror] of object.children.entries()){
      const rise=THREE.MathUtils.smoothstep(age-i*.008,0,.10);
      const melt=1-THREE.MathUtils.smoothstep(age,.20,.35);
      const height=Math.max(.001,rise*melt);
      mirror.visible=height>.01;
      mirror.scale.y=height;
      mirror.position.y=.495*height;
    }
    return;
  }
  if(object.userData.atlasFrame)object.userData.atlasFrame(age);
  else if(object.userData.motionElement&&!object.userData.spin){
    let parts=motionParts.get(object);
    if(!parts){
      parts=object.children.filter(child=>child instanceof THREE.Mesh).map(child=>({object:child,position:child.position.clone(),scale:child.scale.clone(),rotation:child.rotation.y}));
      motionParts.set(object,parts);
    }
    const element=object.userData.motionElement;
    const angle=element==='Vento'||element==='Sombra'||element==='Sábio'?4*age:0;
    const rise=element==='Fogo'||element==='Madeira'||element==='Terra'||element==='Areia';
    const stretch=element==='Raio'?1.55:1.15;
    for(const [i,part] of parts.entries()){
      const p=Math.min(1,age/(.32+i%4*.035));
      const spread=.38+.62*(1-(1-p)**2);
      const wave=Math.sin(p*Math.PI);
      part.object.position.copy(part.position).multiplyScalar(spread).applyAxisAngle(UP,angle);
      if(rise)part.object.position.y+=wave*(.13+i%4*.045);
      const scale=.58+.42*spread;
      part.object.scale.set(part.scale.x*scale*(1+wave*(stretch-1)),part.scale.y*scale*(1+wave*.32),part.scale.z*scale*(1+wave*(element==='Água'?.5:.1)));
      part.object.rotation.y=part.rotation+angle;
    }
  }
  if(object.userData.directed&&direction)object.rotation.y=Math.atan2(direction.x,direction.z);
  else if(object.userData.spin)object.rotation.y+=dt*object.userData.spin;
}

export function disposeObject(object:THREE.Object3D) {
  if(object.userData.shared) {
    const poster=object.getObjectByName('jutsu-sprite');
    if(poster instanceof THREE.Sprite)poster.material.dispose();
    return;
  }
  const materials = new Set<THREE.Material>();
  object.traverse(child=>{
    if(child instanceof THREE.Mesh || child instanceof THREE.Line) child.geometry.dispose();
    if(child instanceof THREE.Mesh || child instanceof THREE.Line || child instanceof THREE.Sprite)
      for(const material of Array.isArray(child.material)?child.material:[child.material]) materials.add(material);
  });
  materials.forEach(material=>material.dispose());
}
