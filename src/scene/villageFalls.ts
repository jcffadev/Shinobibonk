import * as THREE from 'three';
import type { MapId } from '../game/maps';

export type VillageFall = {
  lip: THREE.Vector3;
  pool: THREE.Vector3;
  width: number;
};

const fallLook: Record<MapId, {water:string; foam:string; speed:number; softness:number}> = {
  folha:{water:'#65bcbc',foam:'#e1f0d1',speed:.70,softness:.64},
  areia:{water:'#86b7a1',foam:'#f5e4bd',speed:.43,softness:.44},
  pedra:{water:'#75a5c2',foam:'#eef8fd',speed:1.05,softness:.72},
  nevoa:{water:'#779fa2',foam:'#cce2d7',speed:.58,softness:.78},
};

/** Ribbons and their landing foam share one material and one static mesh. */
export function createVillageFalls(map:MapId,falls:readonly VillageFall[]){
  const position:number[]=[],uv:number[]=[],kind:number[]=[],index:number[]=[];
  for(const {lip,pool,width} of falls){
    const forward=pool.clone().sub(lip).setY(0).normalize();
    const side=new THREE.Vector3(forward.z,0,-forward.x);
    const base=position.length/3;
    const rows=8,columns=6;
    for(let j=0;j<=rows;j++){
      const t=j/rows,point=lip.clone().lerp(pool,t*t);
      point.y=THREE.MathUtils.lerp(lip.y,pool.y,t**1.46);
      for(let i=0;i<=columns;i++){
        const u=i/columns;
        const x=(u-.5)*width*(1+.39*t);
        const bulge=(1-4*(u-.5)**2)*Math.sin(t*Math.PI)*width*.19;
        const p=point.clone().addScaledVector(side,x).addScaledVector(forward,bulge);
        position.push(p.x,p.y,p.z);uv.push(u,t);kind.push(0);
        if(i&&j){
          const n=base+j*(columns+1)+i,prior=n-columns-1;
          index.push(prior-1,n-1,n,prior-1,n,prior);
        }
      }
    }
    const foam=position.length/3;
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const p=pool.clone().addScaledVector(side,(u-.5)*width*2.4)
        .addScaledVector(forward,(v-.36)*width*1.83);
      position.push(p.x,p.y+.027,p.z);uv.push(u,v);kind.push(1);
    }
    index.push(foam,foam+1,foam+2,foam,foam+2,foam+3);
  }

  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setAttribute('fallKind',new THREE.Float32BufferAttribute(kind,1));
  geometry.setIndex(index);
  const look=fallLook[map];
  const uniforms=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{
    fallTime:{value:0},fallColor:{value:new THREE.Color(look.water)},foamColor:{value:new THREE.Color(look.foam)},
    fallSpeed:{value:look.speed},fallSoftness:{value:look.softness},
  }]);
  const material=new THREE.ShaderMaterial({
    uniforms,fog:true,depthWrite:false,transparent:true,side:THREE.DoubleSide,
    vertexShader:`
      attribute float fallKind;
      varying float vKind;
      varying vec2 vFallUv;
      #include <fog_pars_vertex>
      void main() {
        vKind=fallKind;
        vFallUv=uv;
        vec4 mvPosition=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader:`
      uniform float fallTime,fallSpeed,fallSoftness;
      uniform vec3 fallColor,foamColor;
      varying float vKind;
      varying vec2 vFallUv;
      #include <fog_pars_fragment>
      void main() {
        vec2 uv=vFallUv;
        float time=fallTime*fallSpeed;
        vec3 pigment;
        float alpha;
        if(vKind<.5) {
          vec2 drift=vec2(uv.x,uv.y-time);
          float threads=.5+.5*sin(drift.x*56.+1.9*sin(drift.y*8.)+.8*cos(drift.y*15.+drift.x*13.));
          float sheets=.5+.5*sin(drift.y*20.+sin(drift.x*17.)*1.6);
          float edge=smoothstep(0.,.21,min(uv.x,1.-uv.x));
          float whiteWater=smoothstep(.25,.95,threads*.66+sheets*.34);
          pigment=mix(fallColor,foamColor,.17+whiteWater*.69+uv.y*.12);
          alpha=edge*(.49+.40*whiteWater)*smoothstep(0.,.09,uv.y+.04);
        } else {
          vec2 center=vec2(uv.x-.5,uv.y-.36)*vec2(2.,1.7);
          float radius=length(center);
          float crest=.5+.5*sin(radius*34.-time*9.+.8*sin(center.x*6.));
          float contour=1.-smoothstep(.27,.98,radius);
          pigment=mix(fallColor,foamColor,.48+.50*crest);
          alpha=contour*(.26+.51*crest)*fallSoftness;
        }
        if(alpha<.015)discard;
        gl_FragColor=vec4(pigment,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `,
  });
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name='quedas-e-espuma';
  mesh.renderOrder=2;
  return {mesh,update(time:number){uniforms.fallTime.value=time;}};
}
