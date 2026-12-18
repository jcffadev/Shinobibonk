import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { MapId } from '../game/maps';
import type { Solid, createSolids } from './collision';
import { KONOHA_SQUARES, villageLots, villageRandom, type UrbanLot } from './villageDistricts';
import type { VillageLayout } from './villageLayout';
import { roofHeightFrom } from './villageRoof';

type Ground = (x:number,z:number)=>number;
type Solids = ReturnType<typeof createSolids>;
export const ARCHITECTURE_ATLAS = '/assets/vilas-arquitetura-v1.png';
const tile = {
  plaster:0,stone:1,red:2,gold:3,blue:4,wood:5,clay:6,sand:7,
  glass:8,vermillion:9,moss:10,cloth:11,bronze:12,slate:13,dark:14,paving:15,
} as const;
export type ArchitectureSurface=keyof typeof tile;
type Surface=ArchitectureSurface;
export function fitArchitectureTile(geometry:THREE.BufferGeometry,key:ArchitectureSurface) {
  const cell=tile[key],u=(cell%4)/4,v=(3-Math.floor(cell/4))/4;
  const uv=geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,u+.002+uv.getX(i)*.246,v+.002+uv.getY(i)*.246);
}

const palettes:Record<MapId,{wall:Surface[];roof:Surface[];base:Surface;trim:Surface}> = {
  folha:{wall:['plaster','plaster','sand'],roof:['red','gold','red'],base:'stone',trim:'wood'},
  areia:{wall:['sand','clay','plaster'],roof:['clay','sand','bronze'],base:'paving',trim:'bronze'},
  pedra:{wall:['stone','stone','plaster'],roof:['slate','dark','blue'],base:'stone',trim:'dark'},
  nevoa:{wall:['plaster','stone','plaster'],roof:['blue','slate','blue'],base:'stone',trim:'dark'},
};

export function loadArchitectureAtlas() {
  const atlas=new THREE.TextureLoader().load(ARCHITECTURE_ATLAS);
  atlas.colorSpace=THREE.SRGBColorSpace;
  atlas.magFilter=THREE.NearestFilter;
  atlas.minFilter=THREE.LinearMipmapLinearFilter;
  atlas.anisotropy=4;
  return atlas;
}

export function createVillageArchitecture(root:THREE.Group,layout:VillageLayout,ground:Ground,solids:Solids) {
  const atlas=loadArchitectureAtlas();
  const material=new THREE.MeshStandardMaterial({map:atlas,vertexColors:true,roughness:.84,flatShading:true});
  const lanternMaterial=new THREE.MeshBasicMaterial({map:atlas,vertexColors:true});
  const batches=new Map<string,{items:THREE.BufferGeometry[];lit:boolean;name:string}>();
  const boxIndexed=new THREE.BoxGeometry(1,1,1);
  const boxSource=boxIndexed.toNonIndexed();boxIndexed.dispose();
  const cylinders=new Map<number,THREE.BufferGeometry>();
  const roofs=new Map<string,THREE.BufferGeometry>();
  const sphereIndexed=new THREE.SphereGeometry(.5,12,6);
  const sphere=sphereIndexed.toNonIndexed();sphereIndexed.dispose();
  const state=new THREE.Object3D();
  const inKonoha=layout.map==='folha';
  let frontage:UrbanLot|undefined;
  function supportRoof(solid:Solid,parts:THREE.BufferGeometry[]) {
    if(inKonoha)solid.roof=roofHeightFrom(parts);
  }

  function add(geo:THREE.BufferGeometry,key:Surface,x:number,y:number,z:number,w:number,h:number,d:number,
    tint=0xffffff,axis=0,lit=false,name='village-architecture') {
    const g=geo.clone();
    if(frontage?.turns){
      const {x:cx,z:cz,turns}=frontage;
      const rotatedX=cx+(z-cz)*turns;
      z=cz-(x-cx)*turns;
      x=rotatedX;
      axis+=turns*Math.PI/2;
    }
    state.position.set(x,y,z);
    state.rotation.set(0,axis,0);
    state.scale.set(w,h,d);
    state.updateMatrix();
    g.applyMatrix4(state.matrix);
    fitArchitectureTile(g,key);
    const uv=g.attributes.uv;
    const color=new THREE.Color(tint);
    const vertices=new Float32Array(uv.count*3);
    // Profundidade sob beirais e nas bases, inclusive no modo sem sombras.
    g.computeBoundingBox();
    const bounds=g.boundingBox!;
    const span=Math.max(.001,bounds.max.y-bounds.min.y);
    for(let i=0;i<uv.count;i++){
      const height=(g.attributes.position.getY(i)-bounds.min.y)/span;
      const underside=Math.max(0,-g.attributes.normal.getY(i));
      const shade=lit?1:.88+.12*height-.13*underside;
      vertices[i*3]=color.r*shade;
      vertices[i*3+1]=color.g*shade;
      vertices[i*3+2]=color.b*(shade+.025*(1-height)*(lit?0:1));
    }
    g.setAttribute('color',new THREE.BufferAttribute(vertices,3));
    const id=`${Math.floor(x/24)},${Math.floor(z/24)},${Number(lit)}`+'/'+name;
    let batch=batches.get(id);
    if(!batch){batch={items:[],lit,name};batches.set(id,batch);}
    batch.items.push(g);
    return g;
  }
  function box(key:Surface,x:number,y:number,z:number,w:number,h:number,d:number,tint?:number,axis?:number,lit?:boolean) {
    return add(boxSource,key,x,y,z,w,h,d,tint,axis,lit);
  }
  function cylinder(key:Surface,x:number,y:number,z:number,w:number,h:number,d:number,top=1,tint?:number) {
    let geo=cylinders.get(top);
    if(!geo){
      const original=new THREE.CylinderGeometry(top*.5,.5,1,16);
      geo=original.toNonIndexed();original.dispose();cylinders.set(top,geo);
    }
    return add(geo,key,x,y,z,w,h,d,tint);
  }
  const circular=(key:Surface,x:number,y:number,z:number,w:number,h:number,d:number,tint?:number) =>
    add(sphere,key,x,y,z,w,h,d,tint);

  function slabRoof(key:Surface,x:number,z:number,y:number,w:number,d:number,rise:number,tint=0xffffff,curved=false) {
    const width=w+.66,depth=d+.60;
    const eaves=box('dark',x,y,z,width+.10,.15,depth+.08);
    const ratio=Math.max(.23,Math.min(.72,Math.round((w-d*.46)/width*20)/20));
    const roofKey=ratio+'/'+curved;
    let roof=roofs.get(roofKey);
    if(!roof){
      const a=[-.5,0,-.5],b=[.5,0,-.5],c=[.5,0,.5],e=[-.5,0,.5];
      const p=[-ratio/2,1,0],q=[ratio/2,1,0];
      roof=new THREE.BufferGeometry();
      const positions:number[]=[],uvs:number[]=[];
      for(const [left,right,crestLeft,crestRight,halfRidge] of [
        [e,c,p,q,ratio/2],[b,a,q,p,ratio/2],[a,e,p,p,0],[c,b,q,q,0],
      ] as const){
        const lowerLeft=new THREE.Vector3().fromArray(left),lowerRight=new THREE.Vector3().fromArray(right);
        const upperLeft=new THREE.Vector3().fromArray(crestLeft),upperRight=new THREE.Vector3().fromArray(crestRight);
        const lower={left:lowerLeft,right:lowerRight,half:.5,v:0};
        const ridge={left:upperLeft,right:upperRight,half:halfRidge,v:1};
        const middle={
          left:lowerLeft.clone().lerp(upperLeft,.49).setY(.32),
          right:lowerRight.clone().lerp(upperRight,.49).setY(.32),
          half:.5+(.49*(halfRidge-.5)),v:.49,
        };
        const bands=curved?[lower,middle,ridge]:[lower,ridge];
        for(let n=1;n<bands.length;n++){
          const from=bands[n-1],to=bands[n];
          positions.push(...from.left.toArray(),...from.right.toArray(),...to.right.toArray());
          uvs.push(.5-from.half,from.v,.5+from.half,from.v,.5+to.half,to.v);
          if(to.half>0){
            positions.push(...from.left.toArray(),...to.right.toArray(),...to.left.toArray());
            uvs.push(.5-from.half,from.v,.5+to.half,to.v,.5-to.half,to.v);
          }
        }
      }
      roof.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      roof.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
      roof.computeVertexNormals();
      roofs.set(roofKey,roof);
    }
    const slope=add(roof,key,x,y+.07,z,width,rise,depth,tint);
    const ridge=box(key,x,y+rise+.09,z,width*ratio+.14,.14,.18,tint);
    return [eaves,slope,ridge];
  }

  function sash(x:number,y:number,z:number,width:number,height:number,front:number,covered:boolean,wall:Surface) {
    box(wall,x,y,z,width+.20,height+.20,.10);
    box('dark',x,y,z+front*.05,width,height,.12);
    box(covered?'gold':'glass',x,y,z+front*.12,width*.73,height*.75,.026,covered?0xeac98e:0xaed2d9,0,covered);
    box('wood',x,y,z+front*.147,width*.75,.055,.035);
    box('wood',x,y,z+front*.148,.048,height*.75,.034);
    box('stone',x,y-height*.52,z+front*.14,width+.18,.09,.33);
  }

  function lantern(x:number,y:number,z:number,style:Surface) {
    box('dark',x,y+.18,z,.27,.07,.24);
    add(sphere,style,x,y,z,.29,.36,.27,0xffdfaa,0,true);
    box('dark',x,y-.17,z,.25,.054,.22);
  }
  function awning(x:number,y:number,z:number,width:number,front:number,paint:Surface) {
    box(paint,x,y,z+front*.36,width,.15,.95);
    const panels=Math.max(2,Math.round(width/.72));
    const panelWidth=width/panels;
    for(let i=0;i<panels;i++){
      box(paint,x-width/2+panelWidth*(i+.5),y-.14,z+front*.81,
        panelWidth-.025,.24+.035*Math.cos(i*1.8),.07,0xd8c8a8);
    }
    for(const s of [-1,1])box('wood',x+s*(width*.46),y-.80,z+front*.72,.08,1.39,.10);
  }

  const placards:THREE.Texture[]=[];
  function plaque(text:string,ink:string,back:string,x:number,y:number,z:number,w:number,h:number,round=false) {
    const canvas=document.createElement('canvas');
    canvas.width=128;canvas.height=round?128:64;
    const ctx=canvas.getContext('2d')!;
    ctx.fillStyle=ink;ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle=back;ctx.fillRect(4,4,canvas.width-8,canvas.height-8);
    ctx.fillStyle=ink;ctx.font=round?'bold 84px serif':'bold 42px serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(text,64,canvas.height/2+2,114);
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    const shape=round?new THREE.CircleGeometry(w/2,32):new THREE.PlaneGeometry(w,h);
    const label=new THREE.Mesh(shape,new THREE.MeshBasicMaterial({map}));
    if(frontage?.turns){
      const turn=frontage.turns,rx=frontage.x+(z-frontage.z)*turn;
      z=frontage.z-(x-frontage.x)*turn;
      x=rx;label.rotation.y=turn*Math.PI/2;
    }
    label.position.set(x,y,z);
    root.add(label);placards.push(map);
    return label;
  }

  function academy(lot:UrbanLot,y:number) {
    const {x,z,width:w,depth:d,body:h}=lot;
    box('stone',x,y+.15,z,w+.3,.30,d+.3);
    box('vermillion',x,y+h*.44,z,w,h*.88,d,0xe69a82);
    const roof=slabRoof('red',x,z,y+h*.88,w,d,.66);
    const doorZ=z+d/2;
    box('wood',x,y+.98,doorZ,.98,1.82,.21);
    box('dark',x,y+1,doorZ+.09,.76,1.52,.12);
    for(const side of [-1,1]){
      const towerX=x+side*(w*.467);
      cylinder('plaster',towerX,y+h*.5,z-.22,1.47,h,2.3);
      const towerRoof=cylinder('red',towerX,y+h+.36,z-.22,1.72,.79,2.44,.55);
      sash(towerX,y+2.68,z+.96,.52,.65,1,false,'wood');
      supportRoof(solids.add(towerX,z-.22,.72,true,inKonoha?y+h:y+h+.76),[towerRoof]);
    }
    const badge=new THREE.CylinderGeometry(.5,.5,1,32).rotateX(Math.PI/2);
    const badgeMesh=badge.toNonIndexed();
    add(badgeMesh,'moss',x,y+h*.85,doorZ+.19,1.86,1.86,.26,0x8fab7b);
    add(badgeMesh,'vermillion',x,y+h*.85,doorZ+.32,1.53,1.53,.062,0xffab92);
    badgeMesh.dispose();badge.dispose();
    plaque('忍','#362523','#bc6550',x,y+h*.85,doorZ+.353,1.46,1.46,true);
    supportRoof(solids.addBox(x,z,w/2,d/2,y+h*.88+(inKonoha?0:.73)),roof);
  }

  const colors=palettes[layout.map];
  // A mesma seção desenha a moldura e o vão recuado das portas e dos nichos de Suna.
  let sandArch:THREE.BufferGeometry|undefined;
  function arch(key:Surface,x:number,y:number,z:number,w:number,h:number,front:number,tint=0xffffff){
    if(!sandArch){
      const shape=new THREE.Shape();
      shape.moveTo(-.5,-.5);shape.lineTo(.5,-.5);
      for(let i=0;i<=8;i++){
        const a=i*Math.PI/8;
        shape.lineTo(Math.cos(a)*.5,.19+Math.sin(a)*.31);
      }
      shape.closePath();
      const indexed=new THREE.ShapeGeometry(shape);
      sandArch=indexed.toNonIndexed();indexed.dispose();
      const p=sandArch.attributes.position,uv=sandArch.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)+.5,p.getY(i)+.5);
    }
    return add(sandArch,key,x,y,z,w,h,1,tint,front<0?Math.PI:0);
  }

  let sandDome:THREE.BufferGeometry|undefined;
  function adobeDome(key:Surface,x:number,y:number,z:number,w:number,h:number,d:number){
    if(!sandDome){
      const profile=[new THREE.Vector2(0,0),new THREE.Vector2(.5,0)];
      for(let n=1;n<=6;n++){
        const a=n*Math.PI/12;
        profile.push(new THREE.Vector2(.5*Math.cos(a),Math.sin(a)));
      }
      const indexed=new THREE.LatheGeometry(profile,16);
      sandDome=indexed.toNonIndexed();indexed.dispose();
    }
    return add(sandDome,key,x,y,z,w,h,d,0xe9c99c);
  }

  function regionalFacade(lot:UrbanLot,y:number,pier:number){
    const {x,z,width:w,depth:d,body,shape,front,use,palette,style}=lot;
    const sand=layout.map==='areia',mist=layout.map==='nevoa',shop=use==='shop';
    const round=shape==='round',foot=y+pier,face=z+front*d*.5;
    const trim:Surface=sand?'bronze':mist?'wood':'slate',frame:Surface=sand?'sand':'stone';
    const glass=mist?0x83c0c1:0xa9b7bf,clad=mist?0xa1968d:0xd5bd9c;
    const offset=(dx:number)=>round?-d*.5*(1-Math.sqrt(Math.max(0,1-(2*dx/w)**2))):0;
    const panel=(key:Surface,dx:number,dy:number,depth:number,width:number,height:number,thickness:number,tint?:number)=>
      box(key,x+dx,foot+dy,face+front*depth,width,height,thickness,tint);
    const door=shop?1.18:.90;
    panel(frame,0,-.055,.19,door+.39,.20,.50,clad);
    if(sand){
      arch(frame,x,foot+.97,face+front*.103,door+.31,1.98,front,0xf7d09d);
      arch('dark',x,foot+.91,face+front*.12,door+.06,1.79,front);
      arch('wood',x,foot+.845,face+front*.14,door-.06,1.61,front,0xb49370);
      for(const dx of [-door*.22,door*.22])panel('bronze',dx,.70,.16,.035,1.16,.027,0xc2a47d);
    }else{
      panel(frame,0,.91,.037,door+.38,1.88,.19,clad);
      panel('dark',0,.86,.145,door+.055,1.66,.034);
      panel(mist?'blue':'wood',0,.85,.172,door-.09,1.58,.035,mist?0x97afaf:0x897461);
      for(const height of [.43,1.12])panel(trim,0,height,.204,door*.87,.092,.04);
      if(mist)panel('glass',0,1.39,.209,door*.54,.28,.029,glass);
    }
    panel('bronze',door*.29,.84,.241,.056,.095,.064,0xd8b17d);

    for(const s of [-1,1]){
      const dx=s*w*.245,faceInset=offset(dx);
      const height=shop?1.28:body*.64,span=shop?Math.min(1.22,w*.231):sand?.48:mist?.80:.51;
      if(sand){
        const niche=face+front*(faceInset+(shop?.24:.16));
        arch('sand',x+dx,foot+height,niche,span+.25,shop?1.23:.91,front,0xeed0a0);
        arch(shop?'wood':'dark',x+dx,foot+height,niche+front*.017,span,shop?.96:.69,front);
        if(!shop)for(const slat of [-.16,0,.16]){
          panel('bronze',dx+slat,height-.03,faceInset+.196,.029,.40,.035,0xc19b63);
        }
      }else{
        const windowHeight=mist?.72:.86;
        const projection=faceInset+(round?.24:.075);
        panel(frame,dx,height,projection,span+.24,windowHeight+.21,round?.31:.15,clad);
        panel('glass',dx,height,projection+(round?.172:.094),span,windowHeight,.029,glass);
        const bar=projection+(round?.197:.116);
        panel(trim,dx,height,bar,.060,windowHeight,.038);
        if(mist||shop)panel(trim,dx,height,bar,span,.065,.040);
        if(mist&&!shop){
          panel('blue',dx+s*(span*.51+.11),height,bar-.036,.22,windowHeight+.075,.081,0xa3b6ab);
          panel(trim,dx+s*(span*.51+.11),height+.12,bar+.012,.235,.055,.023);
        }
      }
      panel(shop?'wood':frame,dx,height-(shop?.51:.47),faceInset+(round?.28:.125),span+.32,.13,shop?.44:.27,clad);
    }
    if(shop){
      const awningY=foot+2.18;
      const fabric:Surface=sand?(['vermillion','cloth','red'] as const)[palette]
        :mist?(['blue','moss','slate'] as const)[palette]
          :(['slate','dark','vermillion'] as const)[palette];
      awning(x,awningY,face,w*.76,front,fabric);
      panel(trim,0,2.51,.17,Math.min(1.62,w*.37),.32,.15);
      panel(sand?'cloth':mist?'moss':'bronze',0,2.51,.264,Math.min(1.38,w*.33),.21,.042,0xe8d0ae);
      for(const s of [-1,1])panel('dark',s*.30,2.51,.294,.11,.082,.027);
      panel('bronze',0,2.51,.295,.20,.12,.031);
      lantern(x+w*.33,foot+1.88,face+front*.81,'gold');
    }
    if(!sand&&!mist){
      for(const s of [-1,1]){
        const dx=s*w*.37,projection=offset(dx)+.12;
        panel('stone',dx,.84,projection,.24,1.67,.24,0xa49b8f);
        panel('slate',dx,.15,projection,.38,.27,.38);
        panel('stone',dx,1.67,projection,.33,.15,.31,0xc7bbac);
      }
    }
    if(mist){
      panel('moss',0,.165,round?.02:.058,round?w*.57:w*.92,.22,.09,0x7a9080);
      if(!round)for(const side of [-1,1]){
        panel('wood',side*w*.38,.22,.44,.115,.44,.59,0xab9a7c);
      }
      if(style!=='mist-dockhouse'&&!shop)lantern(x-w*.27,foot+1.69,face+front*.24,'gold');
    }
  }

  function leafFacade(lot:UrbanLot,y:number,pier:number) {
    const {x,z,width:w,depth:d,body,shape,front,use,palette,style}=lot;
    const shop=use==='shop'&&style!=='bathhouse',round=shape==='round';
    const foot=y+pier,face=z+front*d/2;
    const hue=([0xe2b881,0xb9d4ce,0xca9e7c] as const)[palette];
    const fabric=(['vermillion','moss','blue'] as const)[palette];
    const panel=(key:Surface,dx:number,dy:number,projection:number,width:number,height:number,depth:number,tint?:number)=>
      box(key,x+dx,foot+dy,face+front*projection,width,height,depth,tint);

    if(style!=='bathhouse'){
      const door=shop?1.22:.85;
      panel('wood',0,.89,.031,door+.23,1.80,.19,hue);
      panel('dark',0,.87,.139,door+.01,1.64,.043);
      panel(shop?'glass':'wood',0,.86,.173,door-.12,1.55,.039,shop?0xb9d8d7:0xe3bd93);
      panel('wood',0,.45,.207,door-.19,.075,.035);
      if(shop){
        for(const s of [-1,1])panel('wood',s*door*.43,.86,.226,.085,1.57,.048,hue);
      }else{
        for(const center of [.67,1.24]){
          panel('wood',0,center,.206,door*.65,.39,.031,0xc0976d);
          panel('dark',0,center-.165,.225,door*.62,.034,.029);
        }
      }
      panel('bronze',door*.31,.86,.214,.064,.14,.059);
    }
    panel('stone',0,-.065,.17,shop?1.65:1.24,.22,.49);

    if(shop){
      const pane=Math.min(1.32,w*.248),hoodWidth=w*.86,hoodHeight=2.19;
      for(const s of [-1,1]){
        const dx=s*w*.255,offset=round?-.10:0;
        panel('wood',dx,1.17,offset+.09,pane+.18,1.09,round?.37:.20,hue);
        panel('glass',dx,1.26,offset+.29,pane,.71,.064,0xb9d4db);
        panel('wood',dx,1.26,offset+.34,.058,.73,.032);
        panel('wood',dx,.82,offset+.34,pane+.24,.14,.37,hue);
        panel('dark',s*hoodWidth*.46,1.06,.69,.12,2.12,.13);
      }
      panel('wood',0,hoodHeight+.045,.46,hoodWidth,.15,1.05);
      const canopy=panel(fabric,0,hoodHeight+.13,.49,hoodWidth+.05,.085,1.09);
      const turns=lot.turns??0,offset=front*(d/2+.49),halfWidth=(hoodWidth+.05)/2;
      const top=foot+hoodHeight+.1725;
      supportRoof(solids.add(x+turns*offset,z+(turns?0:offset),
        turns?.545:halfWidth,false,top,foot+hoodHeight-.03,turns?halfWidth:.545),[canopy]);
      for(let i=-2;i<=2;i++){
        panel(fabric,i*hoodWidth*.195,hoodHeight-.10,1.00,hoodWidth*.183,.31+(i%2===0?.047:0),.058,i%2===0?0xffe3bc:0xb9ac9d);
      }
      panel('wood',0,hoodHeight+.43,.19,1.65,.40,.15,hue);
      panel('cloth',0,hoodHeight+.43,.278,1.44,.27,.027,0xf0d9af);
      // Emblema da loja e bordas pintadas, no mesmo lote de malha da fachada.
      panel(fabric,0,hoodHeight+.43,.304,.21,.22,.021);
      for(const s of [-1,1])panel(fabric,s*.34,hoodHeight+.43,.304,.28,.041,.020);
      lantern(x+w*.40,foot+1.84,face+front*.90,'gold');
    }
    for(const s of [-1,1]){
      const dx=s*w*.268,upper=shop?Math.max(2.71,body*.72):body*.65;
      if(!shop||body>=3.28){
        sash(x+dx,foot+upper,z+front*d*(round?.425:.5),shop?.57:.78,shop?.51:.72,front,false,'wood');
      }
      if(!shop&&style!=='bathhouse'){
        const awningY=Math.min(1.99,body*.49);
        panel(fabric,s*(.78*.5+.17)+dx,upper,round?-.25:.075,.25,.75,.09,hue);
        if(s===front&&palette!==1){
          panel('wood',dx,awningY-.74,round?-.13:.13,.82,.15,.28);
          panel('moss',dx,awningY-.64,round?-.12:.19,.65,.085,.205);
        }
      }
    }
  }

  function building(lot:UrbanLot) {
    const {x,z,width:w,depth:d,body,shape,front,use,palette,style}=lot;
    const round=shape==='round';
    const pier=layout.map==='nevoa'&&x>18?.46:.18;
    const y=ground(x,z);
    if(style==='academy'){academy(lot,y);return;}
    const wall=colors.wall[palette],trim=colors.trim;
    const roof=style==='uzumaki'?'red':style==='bathhouse'?'blue':colors.roof[palette];
    const rise=layout.map==='areia'?.75:use==='terrace'?1.07:inKonoha&&use!=='shop'?.91:.78;
    const wallTop=y+pier+body;
    const roofParts:THREE.BufferGeometry[]=[];
    const sideZ=z+front*(d*.5);
    if(layout.map==='nevoa') {
      for(const sign of [-1,1])for(const side of [-1,1])
        box('dark',x+sign*w*.39,y+.16,z+side*d*.41,.26,pier+.42,.25);
    }
    box(colors.base,x,y+pier*.30,z,w*.98,pier*.63,d*.98);
    if(round) {
      const wallTint=layout.map==='nevoa'?0xd7b4a8:0xffffff;
      cylinder(wall,x,y+pier+body*.5,z,w,body,d,1,wallTint);
      cylinder(trim,x,y+pier+body-.09,z,w+.28,.18,d+.28);
      if(layout.map==='areia') {
        cylinder('clay',x,wallTop+.044,z,w+.29,.13,d+.29,.96,0xd7b38a);
        cylinder('sand',x,wallTop+.15,z,w+.18,.13,d+.18,.94,0xf0d1a8);
        adobeDome(roof,x,wallTop+.20,z,w*.95,rise*.95,d*.95);
        cylinder('clay',x,wallTop+rise+.11,z,w*.16,.10,d*.16,.77,0xe3b67d);
      } else if(inKonoha){
        const width=w+.62,depth=d+.64;
        const lip=cylinder(trim,x,wallTop+.022,z,width+.08,.12,depth+.08,.98);
        const lower=cylinder(roof,x,wallTop+.07+rise*.18,z,width,rise*.36,depth,.86,0xe2c2a1);
        const upper=cylinder(roof,x,wallTop+.07+rise*.68,z,width*.86,rise*.64,depth*.86,.66);
        const crown=cylinder(roof,x,wallTop+.12+rise,z,width*.57,.104,depth*.57,.90);
        roofParts.push(lip,lower,upper,crown);
      } else {
        const mist=layout.map==='nevoa';
        const lower=mist?.83:.72,upper=mist?.60:.51;
        cylinder(mist?'dark':'stone',x,wallTop+.015,z,w+.50,.15,d+.51,.98,0xb0a79b);
        cylinder(roof,x,wallTop+.07+rise*.15,z,w+.47,rise*.30,d+.48,lower,mist?0xb5cdc9:0xc9bbb0);
        cylinder(roof,x,wallTop+.07+rise*.65,z,(w+.47)*lower,rise*.70,(d+.48)*lower,upper/lower);
        cylinder(mist?'blue':'slate',x,wallTop+rise+.109,z,(w+.47)*upper,.095,(d+.48)*upper,.93);
      }
    } else {
      box(wall,x,y+pier+body/2,z,w,body,d,layout.map==='nevoa'?0xd7b4a8:0xffffff);
      box(trim,x,y+pier+body-.10,z,w+.05,.20,d+.09);
      roofParts.push(...slabRoof(roof,x,z,wallTop,w,d,rise,style==='bathhouse'?0xaed092:0xffffff,layout.map!=='pedra'));
      for(const s of [-1,1])for(const a of [-1,1])
        box(trim,x+s*(w/2-.055),y+pier+body/2,z+a*(d/2-.058),.14,body,.14);
    }
    const top=y+pier+body+rise+.17;
    const climbTop=inKonoha?wallTop:top;
    const shell=round ? solids.add(x,z,Math.min(w,d)*.49,true,climbTop)
      : solids.addBox(x,z,(lot.turns?d:w)*.5,(lot.turns?w:d)*.5,climbTop);
    supportRoof(shell,roofParts);
    if(inKonoha)leafFacade(lot,y,pier);
    else regionalFacade(lot,y,pier);
    for(const side of [-1,1]) {
      sash(x+side*w*.23,y+pier+body*.62,z-front*d*(round?.45:.5),.61,.63,-front,false,trim);
      if(!round){
        const sideX=x+side*w*.5;
        const windowY=y+pier+body*.59;
        box(trim,sideX,windowY,z,.10,.93,1.29);
        box('glass',sideX+side*.061,windowY,z,.04,.74,1.10,0xaccbd1);
        box(trim,sideX+side*.09,windowY,z,.035,.75,.067);
        box(colors.base,sideX+side*.07,windowY-.47,z,.25,.09,1.38);
      }
    }
    if(inKonoha&&lot.turns&&use!=='shop'){
      const porchTop=y+pier+1.91;
      const porch=slabRoof(roof,x,sideZ+front*.38,porchTop,w*.86,1.04,.41);
      supportRoof(solids.add(x+lot.turns*front*(d*.5+.38),z,.82,false,porchTop,porchTop-.075,w*.43),porch);
      for(const side of [-1,1]){
        box('wood',x+side*w*.41,y+pier+.91,sideZ+front*.89,.10,1.77,.13);
        cylinder('wood',x+side*w*.39,y+.25,sideZ+front*.54,.45,.50,.45,.94);
        cylinder('dark',x+side*w*.39,y+.41,sideZ+front*.54,.46,.05,.46);
      }
    }
    if(use==='terrace') {
      box(colors.base,x,y+pier+1.93,sideZ+front*.30,w*.71,.18,.72);
      box(trim,x,y+pier+2.30,sideZ+front*.61,w*.70,.10,.10);
      for(let i=-2;i<=2;i++)box(trim,x+i*w*.156,y+pier+2.10,sideZ+front*.61,.078,.37,.10);
      if(layout.map==='folha'){
        const tankX=x+w*.10;
        cylinder('slate',tankX,top+.37,z-.26,.81,.76,.81);
        cylinder('stone',tankX,top+.73,z-.26,.86,.15,.86,.70);
        for(const offset of [.18,.51])cylinder('dark',tankX,top+offset,z-.26,.84,.055,.84);
      }
    }
    if(style==='uzumaki'){
      const floor=top-.12;
      cylinder('plaster',x,floor+.67,z,w*.54,1.46,d*.54);
      cylinder('dark',x,floor+1.30,z,w*.58,.13,d*.58);
      const roof=cylinder('red',x,floor+1.58,z,w*.64,.54,d*.64,.58);
      sash(x,floor+.63,z+d*.262,.65,.65,1,false,'wood');
      sash(x,floor+.63,z-d*.262,.65,.65,-1,false,'wood');
      cylinder('stone',x-.38,floor+1.90,z-.32,.56,.61,.56);
      box('glass',x+.48,floor+1.91,z+.13,.67,.10,.50,0x7091a6);
      supportRoof(solids.add(x,z,inKonoha?Math.min(w,d)*.27:w*.31,true,
        floor+(inKonoha?1.3:1.84),inKonoha?floor-.06:top),[roof]);
    }else if(style==='bathhouse'){
      const facade=sideZ+front*.115;
      box('moss',x,y+1.03,facade,1.54,1.78,.17,0xe0ead5);
      for(let i=-4;i<=4;i++)box('dark',x+i*.162,y+1.03,facade+.10,.028,1.72,.03);
      box('wood',x,y+2.56,facade,.95,.65,.20);
      plaque('ゆ','#77312a','#e3d2ac',x,y+2.56,facade+.105,.79,.57);
      for(const side of [-1,1])box('vermillion',x+side*w*.29,y+.72,sideZ+.77,.055,1.31,.065);
    }else if(style==='apartments'){
      const terrace=top-.04;
      cylinder('stone',x-.48,terrace+.29,z-.06,.87,.56,.87);
      circular('plaster',x-.48,terrace+.79,z-.06,1.12,.90,1.07,0xc6d0d2);
      cylinder('bronze',x+.69,terrace+.60,z-.40,.14,1.14,.14);
      box('dark',x+w*.48,y+body*.52,z+.41,.12,body*.9,.11);
      box('wood',x,y+body*.51,sideZ+front*.24,w*.60,.075,.28);
    }else if(style==='sand-rotunda'){
      // O adobe tem nervuras, sombreamento na entrada e uma cúpula acima do mercado.
      for(const level of [.31,.87])
        cylinder('clay',x,y+pier+body*level,z,w+.12,.14,d+.12,1,0xd8b78e);
      for(const side of [-1,1]){
        const facade=sideZ+front*.29;
        box('sand',x+side*w*.36,y+1.03,facade,.34,2.06,.49);
        box('bronze',x+side*w*.36,y+1.96,facade,.47,.12,.55);
      }
      cylinder('sand',x,top+.22,z,w*.43,.46,d*.43);
      circular('clay',x,top+.46,z,w*.49,.58,d*.49,0xf4c8a0);
      cylinder('bronze',x,top+.81,z,.10,.22,.10);
      solids.add(x,z,w*.235,true,top+.76,top-.04);
    }else if(style==='stone-watchtower'){
      for(const side of [-1,1]){
        cylinder('slate',x+side*w*.445,y+body*.43,z,.57,body*.86,.68,.72);
        box('stone',x+side*w*.445,y+.16,z,.71,.32,.80);
      }
      cylinder('stone',x,top+.29,z,w*.49,.65,d*.49);
      cylinder('blue',x,top+.69,z,w*.56,.42,d*.56,.62,0xb1a8d4);
      box('dark',x,top+.32,z+d*.244,.40,.37,.10);
      solids.add(x,z,w*.255,true,top+.91,top-.04);
    }else if(style==='mist-dockhouse'){
      const dockZ=sideZ+front*.97;
      box('slate',x,y+.16,dockZ,w+.39,.26,1.13);
      for(const s of [-1,1]){
        const px=x+s*w*.46;
        box('dark',px,y+.49,dockZ,.11,.82,.13);
        box('wood',px,y+.99,dockZ,.20,.12,.21);
        box('blue',px,y+.71,dockZ+front*.47,.11,.09,.83);
        cylinder('wood',px,y+.29,dockZ+front*.43,.21,.49,.21,.85);
        cylinder('cloth',px,y+.40,dockZ+front*.43,.235,.082,.235,1,0xb9a680);
      }
      awning(x,y+pier+2.23,sideZ,w*.68,front,'moss');
    }
    if(layout.map==='nevoa') {
      box('wood',x,y+.12,sideZ+front*.55,w,.23,1.10);
    }
    // As fachadas laterais continuam legíveis quando o jogador orbita a câmera.
    for(const side of round?[-1,1]:[]) {
      box(trim,x+side*(w*.50),y+pier+body*.61,z,.14,.82,.92);
      box('dark',x+side*(w*.515),y+pier+body*.61,z,.11,.63,.68);
      box('glass',x+side*(w*.535),y+pier+body*.61,z,.06,.45,.50);
      box(trim,x+side*(w*.55),y+pier+body*.61,z,.047,.49,.05);
    }
  }
  const lots=layout.lots??villageLots(layout.map,0);
  for(const lot of lots){
    frontage=lot;
    building(lot);
  }
  frontage=undefined;

  const gate=layout.buildings.find(item=>item.gate);
  if(gate) {
    const {x,z,width:w,height:h}=gate;
    const y=ground(x,z),sand=layout.map==='areia',rock=layout.map==='pedra',leaf=layout.map==='folha';
    const side=w*(layout.map==='folha'?.315:.34), pier=sand?2.50:rock?2.30:1.15;
    const base=sand?'sand':rock?'stone':'vermillion';
    for(const s of [-1,1]) {
      const cx=x+s*side;
      const level=ground(cx,z);
      box(colors.base,cx,level+.30,z,pier+.24,.6,pier+.41);
      box(base,cx,level+h*.39,z,pier,h*.78,pier+.26);
      box(rock?'stone':'dark',cx,level+h*.77,z,pier+.24,.34,pier+.60);
      if(sand)cylinder('paving',cx,level+h*.86,z,pier+1.23,1.1,pier+.94,.78);
      lantern(cx,level+2.5,z+pier*.68,sand?'gold':'red');
      if(leaf) {
        // Folhas abertas do portão, alinhadas à passagem e apoiadas nos batentes.
        box('moss',cx,level+2.07,z-1.47,.21,3.81,2.24,0xc5dcc8);
        for(let i=0;i<4;i++)box('wood',cx,level+.39+i*1.11,z-1.47,.23,.092,2.29);
        box('stone',cx,level+2.01,z+.03,pier+.13,4.00,.61,0xe4d8c8);
        const doorSign=plaque(s>0?'ノ':'木','#a5463b','#92a682',cx-.115*s,level+2.40,z-1.51,1.27,1.53);
        doorSign.rotation.y=-s*Math.PI/2;
        solids.addBox(cx,z-1.47,.105,1.12,level+3.98);
      }
      solids.addBox(cx,z,pier*.5,(pier+.26)*.5,level+h*.80);
    }
    box(sand?'paving':rock?'slate':'dark',x,y+h*.75,z,w,.43,1.48);
    if(leaf){
      box('plaster',x,y+h*.714,z+.45,w*.88,.52,.73,0xf1e1cf);
      box('vermillion',x,y+h*.766,z,w,.26,1.45);
      const height=y+h*.79;
      const roof=slabRoof('red',x,z,height,w,1.76,1.02);
      supportRoof(solids.add(x,z,w*.5,false,height,y+h*.75-.215,.88),roof);
    }
    else {
      box(base,x,y+h*.84,z,w+1,.75,1.78);
      for(let i=-3;i<=3;i++)box(colors.base,x+i*w*.139,y+h*.89,z,.37,.43,1.74);
    }
    box(sand?'cloth':'vermillion',x,y+h*.75,z+1.0,1.28,.78,.16);
    plaque(leaf?'忍':sand?'砂':'岩','#7b2722','#f4dbad',x,y+h*.75,z+1.085,1.08,.64);
    if(leaf){
      buildStairs(x,3.24,
        steps(z-2.59,z-.49,y,y+.75),{from:z-.49,to:z+.49,top:y+.75},
        steps(z+.49,z+2.59,y+.75,y));
    }
  }

  function tower(x:number,z:number,diameter:number,height:number) {
    const y=ground(x,z),leaf=layout.map==='folha',sand=layout.map==='areia',mist=layout.map==='nevoa';
    const body:Surface=leaf?'vermillion':sand?'sand':mist?'slate':'stone';
    const roof:Surface=leaf?'gold':sand?'clay':mist?'blue':'dark';
    const plinth:Surface=leaf?'plaster':sand?'paving':'stone';
    cylinder('stone',x,y+.36,z,diameter,.72,diameter);
    cylinder(body,x,y+height*.234,z,diameter*.92,height*.34,diameter*.92);
    cylinder(plinth,x,y+height*.414,z,diameter*.95,.32,diameter*.95);
    const firstRoof=cylinder(roof,x,y+height*.478,z,diameter,height*.13,diameter,.76);
    cylinder(body,x,y+height*.65,z,diameter*.74,height*.25,diameter*.74);
    cylinder(plinth,x,y+height*.773,z,diameter*.77,.29,diameter*.77);
    const secondRoof=cylinder(roof,x,y+height*.84,z,diameter*.82,height*.13,diameter*.82,.59);
    if(sand)circular('clay',x,y+height*.91,z,diameter*.49,height*.39,diameter*.49);
    const capRoof=sand?undefined:cylinder(roof,x,y+height*.97,z,diameter*.48,height*.13,diameter*.48,.19);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      for(const [radius,level] of [[.46,.27],[.37,.66]] as const) {
        const px=x+diameter*radius*Math.sin(a),pz=z+diameter*radius*Math.cos(a);
        box('dark',px,y+height*level,pz,.62,.91,.12,0xffffff,a);
        box(mist?'gold':'glass',px+.085*Math.sin(a),y+height*level,pz+.085*Math.cos(a),.44,.69,.054,0xe3cbaa,a,mist);
      }
    }
    for(let i=0;i<4;i++)box('stone',x,y+.06+i*.11,z+diameter*.42+(4-i)*.39,2.5,.15,1.08);
    box('dark',x,y+1.36,z+diameter*.463,1.76,2.56,.24);
    plaque(leaf?'火':sand?'風':mist?'水':'土','#872a1d','#eed4a3',x,y+height*.67,z+diameter*.382,1.08,.69);
    const ledge=y+height*(leaf?.413:.41);
    const secondLedge=y+height*(leaf?.775:.77);
    supportRoof(solids.add(x,z,diameter*(leaf?.46:.49),true,ledge),[firstRoof]);
    supportRoof(solids.add(x,z,diameter*.37,true,secondLedge,leaf?y+height*.525:ledge),[secondRoof]);
    const cap=solids.add(x,z,diameter*.24,true,y+height*(leaf?.905:1.035),leaf?y+height*.905:secondLedge);
    if(capRoof)supportRoof(cap,[capRoof]);
  }

  if(layout.map==='folha')tower(-1,-39,11.4,11.4);
  for(const b of layout.buildings.filter(item=>item.art==='regional'&&!item.gate))tower(b.x,b.z,b.width*.66,b.height*.88);

  // Unidades pequenas dão escala às fachadas. Cada trecho muda com o relevo e deixa as transversais livres.
  for(const side of [-1,1])for(let i=0;i<23;i++){
    const z=5-i*2.75,x=side*(3.36+.39*Math.sin(z*.14));
    if(layout.crossings.some(crossing=>Math.abs(crossing-z)<2)||Math.abs(layout.entry.z-z)<2.3)continue;
    if(layout.map==='nevoa'&&side>0)continue;
    const y=ground(x,z);
    box(colors.base,x,y+.045,z,.46,.13,2.62);
    if(i%4===1) {
      box('dark',x+side*.69,y+.72,z,.10,1.42,.10);
      lantern(x+side*.69,y+1.45,z,'gold');
    }
    if(i%7===4&&layout.map!=='areia'){
      const planter=x+side*1.38,base=ground(planter,z);
      box(colors.base,planter,base+.15,z,1.34,.30,1.32);
      circular('moss',planter,base+.51,z,1.07,.73,1.08,0x99bc9c);
      solids.addBox(planter,z,.67,.66,base+.30);
    }
  }

  type Tread={from:number;to:number;top:number};
  function steps(from:number,to:number,start:number,end:number,count=Math.max(1,Math.ceil(Math.abs(end-start)/.17))):Tread[] {
    const depth=(to-from)/count;
    return Array.from({length:count},(_,i)=>({
      from:from+i*depth,to:from+(i+1)*depth,
      top:start+(end-start)*(start<end?i+1:i)/count,
    }));
  }

  function buildStairs(x:number,width:number,...sections:(Tread|Tread[])[]) {
    const profile=sections.flat();
    const half=width/2,left=x-half,right=x+half;
    const end=profile.at(-1)!;
    const base=Math.min(...profile.map(step=>Math.min(ground(left,step.from),ground(right,step.from),step.top)),
      ground(left,end.to),ground(right,end.to))-.30;
    const floor:number[]=[],wall:number[]=[];
    function quad(list:number[],a:number[],b:number[],c:number[],d:number[]) {
      list.push(...a,...b,...c,...a,...c,...d);
    }
    function riser(z:number,before:number,after:number) {
      if(Math.abs(before-after)<.0001)return;
      quad(wall,[right,before,z],[left,before,z],[left,after,z],[right,after,z]);
    }
    for(const [i,{from,to,top}] of profile.entries()){
      quad(floor,[left,top,to],[right,top,to],[right,top,from],[left,top,from]);
      quad(wall,[left,base,from],[left,base,to],[left,top,to],[left,top,from]);
      quad(wall,[right,base,to],[right,base,from],[right,top,from],[right,top,to]);
      riser(from,profile[i-1]?.top??base,top);
      solids.addStair(x,(from+to)/2,half,(to-from)/2,top);
    }
    riser(end.to,end.top,base);
    for(const [key,positions,tint] of [
      ['stone',floor,0xf1e8d8],['stone',wall,0xccba9f],
    ] as const){
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      const uv:number[]=[];
      for(let i=0;i<positions.length;i+=18)uv.push(0,0,1,0,1,1,0,0,1,1,0,1);
      geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      geometry.computeVertexNormals();
      add(geometry,key,0,0,0,1,1,1,tint,0,false,'village-stairs');
      geometry.dispose();
    }
  }

  if(layout.map==='folha') {
    const x=7.85,from=-13.24,landing=-17.56,court=-21.10,to=-25.70,width=2.22;
    const base=ground(x,-13.4),top=base+1.20,courtBase=ground(x,to-.20);
    buildStairs(x,width,steps(to,court,courtBase,top),{from:court,to:landing,top},steps(landing,from,top,base,8));
    // O patamar abre para o pátio elevado junto à fachada do quarteirão.
    const patioEdge=x+width/2,patioWidth=3.30;
    buildStairs(patioEdge+patioWidth/2,patioWidth,{from:court-.24,to:landing+.24,top});
    function railing(edge:number,from:number,to:number) {
      const length=to-from,center=(from+to)/2,foot=ground(edge,center)-.20;
      box('stone',edge,(top+foot)/2,center,.19,top-foot,length);
      box('dark',edge,top+.37,center,.13,.10,length-.08);
      for(let i=0;i<5;i++)box('wood',edge,top+.17,from+.18+i*(length-.36)/4,.155,.34,.15);
      solids.addBox(edge,center,.095,length/2,top+.42);
    }
    railing(x-width/2-.10,court,landing);
    railing(patioEdge+patioWidth+.095,court-.24,landing+.24);
    for(const sign of [-1,1]) {
      const z=sign<0?court-.24:landing+.24;
      const planterX=patioEdge+patioWidth*.65;
      box('stone',planterX,top+.16,z-sign*.43,1.34,.32,.69);
      circular('moss',planterX,top+.40,z-sign*.43,1.13,.38,.57,0x9fb46a);
      solids.addBox(planterX,z-sign*.43,.67,.345,top+.32);
    }

    // Arquitetura baixa nos limites das praças mantém o centro aberto para circulação e eventos.
    for(const [i,square] of KONOHA_SQUARES.entries()){
      const posts=i===2?[-2,0,2]:[-2.5,2.5];
      for(const dx of posts){
        const sx=square.x+dx,sz=square.z-square.rz+.8,sy=ground(sx,sz);
        if(i===2){
          cylinder('wood',sx,sy+.74,sz,.31,1.48,.31);
          cylinder('cloth',sx,sy+1.07,sz,.37,.31,.37,.94,0xd4bb95);
          solids.add(sx,sz,.16,false,sy+1.48);
        }else{
          box('stone',sx,sy+.26,sz,1.56,.15,.53);
          for(const offset of [-.55,.55])box('stone',sx+offset,sy+.094,sz,.22,.19,.38);
          solids.addBox(sx,sz,.78,.265,sy+.335);
        }
      }
    }

    // Pedras baixas e tufos compõem o acostamento. A passagem central fica livre.
    const random=villageRandom((layout.seed??0)^0xb053);
    for(const side of [-1,1])for(let i=0;i<52;i++){
      const z=11-i*.67+(random()-.5)*.32;
      if(Math.abs(z-layout.entry.z)<2.25||layout.crossings.some(crossing=>Math.abs(crossing-z)<1.55))continue;
      const x=side*(2.42+random()*.98);
      const y=ground(x,z),size=.12+random()*.25;
      circular('stone',x,y+.028,z,size,.082,size*.81,i%4?0xbdb09c:0xe0d4bd);
      if(i%3===0){
        const shrubX=side*(3.66+random()*.46);
        const shrubY=ground(shrubX,z);
        circular('moss',shrubX,shrubY+.09,z,.48,.25,.37,0xb7d481);
        circular('moss',shrubX+side*.13,shrubY+.12,z-.14,.34,.31,.36,0x96b568);
      }
    }
  }

  const meshes:THREE.Mesh[]=[];
  for(const batch of batches.values()){
    const merged=mergeGeometries(batch.items);
    batch.items.forEach(geo=>geo.dispose());
    if(!merged)continue;
    merged.computeBoundingSphere();
    const mesh=new THREE.Mesh(merged,batch.lit?lanternMaterial:material);
    mesh.name=batch.name;
    mesh.castShadow=true;
    mesh.receiveShadow=true;
    root.add(mesh);meshes.push(mesh);
  }
  boxSource.dispose();sphere.dispose();cylinders.forEach(geo=>geo.dispose());roofs.forEach(geo=>geo.dispose());
  sandArch?.dispose();sandDome?.dispose();
  return {atlas,textures:[atlas,...placards],academy:lots.find(lot=>lot.style==='academy')};
}
