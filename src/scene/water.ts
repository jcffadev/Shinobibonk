import * as THREE from 'three';
import type { MapId } from '../game/maps';

/**
 * Água dos mapas (Rodada 89 — pedido do usuário: "precisamos melhorar MUITO a qualidade da água, não está de acordo com o
 * nosso jogo"). Antes o rio da Folha era só pintado na textura do chão. Agora cada mapa tem lagos e rios CAVADOS no
 * terreno, com superfície animada (ondas, cor pela profundidade, espuma na margem, brilho em pixel art).
 * Na obra os ninjas andam sobre a água com chakra: os personagens ficam de pé na superfície.
 */
export type WaterBody =
  | { kind: 'lake'; x: number; z: number; rx: number; rz: number }
  | { kind: 'river'; width: number; from: number; to: number; at: (z: number) => number };

/**
 * Rodada 91 (pedido do usuário: "personagem ao pisar na água deve fazer a água mexer… deve ter um efeito dos pés de chakra,
 * azulzinho… igual no naruto anime"): ondas circulares onde o ninja pisa (até `RIPPLES.max` ao mesmo tempo, somem em
 * `RIPPLES.life` s) e um brilho azul de chakra sob os pés enquanto ele está sobre a água.
 * PARA O CODEX APRIMORAR: respingos em partículas ao correr/dash, ondas de aliados e inimigos, anel de chakra pulsando no
 * ritmo dos passos e arte própria do brilho (hoje é um disco aditivo procedural).
 */
/** Rodada 99: 16 ondas ao mesmo tempo (o jogador, aliados e inimigos que passam pela água). */
export const RIPPLES = { max: 16, life: 1.6, speed: 2.4, step: .32 } as const;
/** Rodada 99: respingos (gotas) ao correr, no dash e no pouso; ondas dos outros atores a até `othersRange` m. */
export const SPLASH = { pool: 180, gravity: 9, life: .7, othersEvery: .45, othersRange: 22, othersMax: 6 } as const;

/** Raio da frente da onda `age` segundos depois do passo (0 quando já sumiu). */
export const rippleRadius = (age: number) => age < 0 || age > RIPPLES.life ? 0 : .15 + age * RIPPLES.speed;

/** Superfície da água, profundidade máxima do leito e largura da margem (m, em coordenadas do mundo). */
export const WATER = { level: -.35, bed: 1.3, bank: 5, shore: .12 } as const;

export const WATER_LOOK: Record<MapId, { shallow: string; deep: string; sky: string }> = {
  folha: { shallow: '#4eb8a3', deep: '#184d65', sky: '#9acbdc' },
  areia: { shallow: '#6cbeb0', deep: '#215567', sky: '#bfd2d6' },
  pedra: { shallow: '#5fadb7', deep: '#183d67', sky: '#a6bbd7' },
  nevoa: { shallow: '#72a9a7', deep: '#284959', sky: '#bacfcd' },
};

// Velocidade da corrente, resposta do leito à luz, espuma e brilho da superfície.
const WATER_DETAIL: Record<MapId, readonly [number,number,number,number]> = {
  folha:[.62,.79,.64,.88],
  areia:[.16,1.16,.24,1.00],
  pedra:[.95,.43,.96,.66],
  nevoa:[.38,.32,.47,.48],
};

export const leafRiver = (z: number) => 41.5 + Math.sin(z * .13) * 2;

/** Corpos d'água por mapa. Longe do centro (onde o ninja nasce), da trilha e das construções. */
export const WATER_BODIES: Record<MapId, readonly WaterBody[]> = {
  folha: [
    { kind: 'river', width: 3.4, from: 12, to: 90, at: leafRiver },
    { kind: 'lake', x: -34, z: 34, rx: 7, rz: 6 },
  ],
  areia: [
    { kind: 'lake', x: -36, z: 34, rx: 6, rz: 5 },
    { kind: 'lake', x: 42, z: -24, rx: 5, rz: 4 },
  ],
  pedra: [
    { kind: 'lake', x: 26, z: -42, rx: 8, rz: 6 },
    { kind: 'lake', x: -42, z: 38, rx: 6, rz: 5 },
  ],
  nevoa: [
    { kind: 'lake', x: -36, z: 6, rx: 10, rz: 7 },
    { kind: 'lake', x: 30, z: -36, rx: 9, rz: 7 },
    { kind: 'lake', x: 8, z: 46, rx: 8, rz: 6 },
  ],
};

/** Distância normalizada ao corpo d'água (< 1 = dentro) e distância em metros fora dele. */
function bodyDistance(body: WaterBody, x: number, z: number) {
  if (body.kind === 'lake') {
    const s = Math.hypot((x - body.x) / body.rx, (z - body.z) / body.rz);
    return { s, outside: Math.max(0, s - 1) * Math.min(body.rx, body.rz) };
  }
  const half = body.width / 2, cz = Math.min(body.to, Math.max(body.from, z));
  const d = Math.hypot(x - body.at(cz), z - cz);
  return { s: d / half, outside: Math.max(0, d - half) };
}

/** O corpo d'água mais próximo deste ponto (menor distância normalizada). */
export function waterDistance(map: MapId, x: number, z: number, bodies: readonly WaterBody[] = WATER_BODIES[map]) {
  let best = { s: Infinity, outside: Infinity };
  for (const body of bodies) {
    const d = bodyDistance(body, x, z);
    if (d.s < best.s) best = d;
  }
  return best;
}

/** Cava o leito e baixa a margem até o nível do chão da água (0), por cima do relevo em terraços. */
export function carveWater(map: MapId, x: number, z: number, height: number, bodies?: readonly WaterBody[]) {
  const { s, outside } = waterDistance(map, x, z, bodies);
  if (s < 1) return -WATER.bed * (1 - s * s);
  if (outside >= WATER.bank) return height;
  return THREE.MathUtils.lerp(0, height, THREE.MathUtils.smoothstep(outside, 0, WATER.bank));
}

/** Altura da superfície da água aqui, ou -Infinity fora da água. */
export function waterSurfaceAt(map: MapId, x: number, z: number, bodies?: readonly WaterBody[]) {
  const { s } = waterDistance(map, x, z, bodies);
  return s < 1 && -WATER.bed * (1 - s * s) < WATER.level ? WATER.level : -Infinity;
}

/**
 * Malha da água de cada corpo, com shader animado sobre o MeshStandardMaterial (mantém luz e névoa do clima).
 * `ground` = altura do chão já com o leito cavado; a profundidade de cada vértice decide cor, espuma e transparência.
 */
export function createWater(scene: THREE.Scene, map: MapId, ground: (x: number, z: number) => number, bodies: readonly WaterBody[] = WATER_BODIES[map]) {
  const meshes: THREE.Mesh[] = [];
  const uniforms = {
    waterTime: { value: 0 },
    waterRippleCount: { value: 0 },
    waterRipples: { value: Array.from({ length: RIPPLES.max }, () => new THREE.Vector4()) },
  };
  const ripples=uniforms.waterRipples.value;
  const look = WATER_LOOK[map];
  const shallow = new THREE.Color(look.shallow), deep = new THREE.Color(look.deep), sky = new THREE.Color(look.sky);
  const material = new THREE.MeshStandardMaterial({color:'#ffffff', roughness: .23, metalness: .025, transparent: true, depthWrite: false});
  material.onBeforeCompile = shader => {
    shader.uniforms.waterTime = uniforms.waterTime;
    shader.uniforms.waterRipples = uniforms.waterRipples;
    shader.uniforms.waterRippleCount = uniforms.waterRippleCount;
    shader.uniforms.waterShallow = { value: shallow };
    shader.uniforms.waterDeep = { value: deep };
    shader.uniforms.waterSky = { value: sky };
    shader.uniforms.waterDetail = { value: new THREE.Vector4(...WATER_DETAIL[map]) };

    shader.vertexShader = `
      attribute float waterDepth;
      attribute vec2 waterFlow;
      uniform float waterTime;
      varying float vWaterDepth;
      varying vec3 vWaterWorld;
      varying vec2 vWaterFlow;
    ` + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vWaterDepth = waterDepth;
      vWaterFlow = waterFlow;
      float move = sin(position.x * 1.15 + position.z * .47 - waterTime * 1.24)
        + sin(position.x * -.37 + position.z * 1.70 + waterTime * .79);
      transformed.y += move * .017 * smoothstep(.04, .48, waterDepth);
      vWaterWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
    `);
    shader.fragmentShader = `
      uniform float waterTime;
      uniform vec3 waterShallow;
      uniform vec3 waterDeep;
      uniform vec3 waterSky;
      uniform vec4 waterDetail;
      uniform vec4 waterRipples[${RIPPLES.max}];
      uniform int waterRippleCount;
      varying float vWaterDepth;
      varying vec3 vWaterWorld;
      varying vec2 vWaterFlow;
    ` + shader.fragmentShader.replace('#include <map_fragment>', `
      #include <map_fragment>
      if (vWaterDepth <= 0.0) discard;
      vec2 channel = vWaterWorld.xz;
      vec2 drift = vWaterFlow * waterTime * waterDetail.x;
      float slowWave = dot(channel - drift, vec2(.51, .72)) - waterTime * .61;
      float crossing = dot(channel, vec2(-.80, .43)) + waterTime * .39;
      vec2 current = channel - drift + .24 * vec2(sin(crossing), cos(slowWave));
      float a = dot(current, vec2(1.20, .49)) - waterTime * 1.02;
      float b = dot(current, vec2(-.48, 1.74)) + waterTime * .71;
      float c = dot(current, vec2(2.8, 3.16)) - waterTime * 1.63;

      vec3 wave = cos(vec3(a, b, c));
      vec3 waterNormal = normalize(vec3(dot(wave, vec3(.098, -.053, .027)), 1.0,
        dot(wave, vec3(.04, .092, .030))));
      vec3 eye = normalize(cameraPosition - vWaterWorld);
      vec3 reflected = reflect(-eye, waterNormal);
      float angle = clamp(dot(eye, waterNormal), 0.0, 1.0);
      float fresnel = .026 + .73 * pow(1.0 - angle, 4.2);
      float depthMix = smoothstep(.015, .94, vWaterDepth);
      vec3 skyColor = mix(waterSky * .72, waterSky, smoothstep(0.04, .42, reflected.y));
      float cloudBand = sin(reflected.x * 9.4 + sin(reflected.z * 7.0) * 1.5 + waterTime * .09);
      skyColor += waterSky * .24 * smoothstep(.46, .94, cloudBand) * smoothstep(.08, .71, reflected.y);
      vec3 lightRay = normalize(vec3(-.41, .83, .29));
      float facingSun = max(dot(reflected, lightRay), 0.0);
      float specular = .21 * pow(facingSun, 27.0) + .46 * pow(facingSun, 94.0);

      // Curved interference bands give a sunlit riverbed without repeating a tiled grid.
      vec3 waterColor = mix(waterShallow, waterDeep, depthMix);
      if (depthMix < 1.0) {
        float vein = sin(2.37*a + .91*sin(b*.77) + .44*sin(c*.51 + slowWave));
        float refraction = pow(1.0 - abs(vein), 4.5);
        float caustics = refraction * (.26 + .74 * smoothstep(-.3, .94, cos(1.18*b + .52*sin(a))));
        float bedLight = caustics * (1.0 - depthMix) * smoothstep(0.0, .07, vWaterDepth);
        waterColor += waterShallow * 1.4 * bedLight * waterDetail.y;
      }
      waterColor = mix(waterColor, skyColor, fresnel) + specular * waterDetail.w * vec3(.86, .91, .85);

      float foamDepth = vWaterDepth + .027*sin(a*1.64 + .82*sin(b)) + .019*sin(c + .5*a);
      float edgeAA = max(.012, fwidth(vWaterDepth) * .72);
      float foam = (1.0 - smoothstep(edgeAA, .089 + edgeAA, abs(foamDepth - .067)))
        * smoothstep(.013, .047, vWaterDepth) * (.16 + .68 * smoothstep(-.26,.81,sin(c*.57 + b)))
        * waterDetail.z;
      float rings = 0.0;
      for (int i = 0; i < waterRippleCount; i++) {
        vec4 r = waterRipples[i];
        float age = waterTime - r.z;
        if (age < 0.0 || age > ${RIPPLES.life.toFixed(2)}) continue;
        float front = .15 + age * ${RIPPLES.speed.toFixed(2)};
        float lag = length(channel - r.xy) - front;
        float crest = 1.0 - smoothstep(.031, .145 + age*.04, abs(lag));
        float wake = 1.0 - smoothstep(.025, .095, abs(lag + .22));
        rings += r.w * (1.0 - age / ${RIPPLES.life.toFixed(2)}) * (crest + wake * .3);
      }
      diffuseColor.rgb = mix(waterColor, vec3(.73, .87, .83), clamp(foam * .59 + rings * .67, 0.0, .85));
      float shoreFade = smoothstep(0.0, .046 + edgeAA, vWaterDepth);
      diffuseColor.a = shoreFade * clamp(mix(.32, .91, depthMix) + fresnel * .25 + foam * .10, 0.0, .96);
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>', `
      #include <normal_fragment_maps>
      normal = normalize(mat3(viewMatrix) * waterNormal);
    `);
  };
  for (const body of bodies) {
    const bends = body.kind==='river' ? Array.from({length:17},(_,i)=>body.at(body.from+(body.to-body.from)*i/16)) : [];
    const box = body.kind === 'lake'
      ? { x0: body.x - body.rx - 1, x1: body.x + body.rx + 1, z0: body.z - body.rz - 1, z1: body.z + body.rz + 1 }
      : { x0: Math.min(...bends) - body.width - 3, x1: Math.max(...bends) + body.width + 3, z0: body.from - body.width, z1: body.to + body.width };
    const w = box.x1 - box.x0, d = box.z1 - box.z0;
    const geometry = new THREE.PlaneGeometry(w, d, Math.ceil(w * 3.4), Math.ceil(d * 3.4));
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(box.x0 + w / 2, WATER.level, box.z0 + d / 2);
    const position = geometry.attributes.position, depth = new Float32Array(position.count);
    const flow = new Float32Array(position.count*2);
    for (let i = 0; i < position.count; i++) {
      const z=position.getZ(i);
      depth[i] = WATER.level - ground(position.getX(i),z);
      if(body.kind==='river'){
        const center=THREE.MathUtils.clamp(z,body.from,body.to);
        const tangent=body.at(center+.5)-body.at(center-.5),length=Math.hypot(tangent,1);
        flow[i*2]=tangent/length;flow[i*2+1]=1/length;
      }
    }
    geometry.setAttribute('waterDepth', new THREE.BufferAttribute(depth, 1));
    geometry.setAttribute('waterFlow',new THREE.BufferAttribute(flow,2));
    // Fora da margem não há superfície visível. Preserve apenas os triângulos
    // molhados e seus vizinhos imediatos para manter a transição suave.
    const index=geometry.index!;
    const visible:number[]=[];
    for(let i=0;i<index.count;i+=3){
      const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
      if(Math.max(depth[a],depth[b],depth[c])>-.035)visible.push(a,b,c);
    }
    geometry.setIndex(visible);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.renderOrder = 1;
    scene.add(mesh); meshes.push(mesh);
  }
  return {
    update(time: number) {
      uniforms.waterTime.value = time;
      const count=uniforms.waterRippleCount.value;
      let active=0;
      for(let i=0;i<count;i++){
        const age=time-ripples[i].z;
        if(age>RIPPLES.life)continue;
        if(active!==i)ripples[active].copy(ripples[i]);
        active++;
      }
      uniforms.waterRippleCount.value=active;
    },
    /** Onda circular a partir de (x, z) agora; `strength` 0–1 (passo .6, pouso de pulo 1). */
    ripple(x: number, z: number, strength = .6) {
      const next=uniforms.waterRippleCount.value;
      if(next===RIPPLES.max){
        for(let i=1;i<next;i++)ripples[i-1].copy(ripples[i]);
      }else uniforms.waterRippleCount.value++;
      ripples[Math.min(next,RIPPLES.max-1)].set(x,z,uniforms.waterTime.value,strength);
    },
    dispose() { for (const mesh of meshes) { scene.remove(mesh); mesh.geometry.dispose(); } material.dispose(); },
  };
}

/** Brilho azul de chakra sob os pés do ninja enquanto ele está sobre a água (disco aditivo pulsando). */
export function createChakraFeet(scene: THREE.Scene) {
  const material = new THREE.MeshBasicMaterial({ color: '#6fd8ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.RingGeometry(.12, .42, 24), material);
  mesh.rotation.x = -Math.PI / 2; mesh.renderOrder = 2; mesh.visible = false;
  scene.add(mesh);
  let glow = 0, flash = 0;
  return {
    /** Rodada 99: pulso a cada passo na água (o anel de chakra acompanha o ritmo dos pés). */
    step() { flash = 1; },
    /** `onWater`: pés na superfície; `time` em segundos para o pulso. */
    update(x: number, z: number, onWater: boolean, time: number, dt: number) {
      glow = THREE.MathUtils.damp(glow, onWater ? 1 : 0, 10, dt);
      mesh.visible = glow > .02;
      if (!mesh.visible) return;
      mesh.position.set(x, WATER.level + .03, z);
      flash = Math.max(0, flash - dt * 4);
      const pulse = (1 + .12 * Math.sin(time * 9)) * (1 + .35 * flash);
      mesh.scale.setScalar(pulse);
      material.opacity = Math.min(.9, (.55 + .3 * flash) * glow);
    },
    dispose() { scene.remove(mesh); mesh.geometry.dispose(); material.dispose(); },
  };
}

/** Rodada 99: gotas de água (pontos) que saltam e caem; um único objeto para todos os respingos. */
export function createSplashes(scene: THREE.Scene) {
  const n = SPLASH.pool, positions = new Float32Array(n * 3), velocity = new Float32Array(n * 3), life = new Float32Array(n);
  positions.fill(-9999);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color: '#dff6ff', size: .14, transparent: true, opacity: .9, depthWrite: false });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false; points.renderOrder = 2;
  scene.add(points);
  let next = 0, alive = 0;
  return {
    /** `count` gotas a partir de (x, y, z); `power` 0–1,5 (passo .6, pouso 1,4). */
    burst(x: number, y: number, z: number, count: number, power = 1) {
      for (let k = 0; k < count; k++) {
        const i = next; next = (next + 1) % n;
        const angle = Math.random() * Math.PI * 2, out = (.6 + Math.random() * 1.2) * power;
        positions[i * 3] = x; positions[i * 3 + 1] = y + .05; positions[i * 3 + 2] = z;
        velocity[i * 3] = Math.cos(angle) * out; velocity[i * 3 + 1] = (1.8 + Math.random() * 1.6) * power; velocity[i * 3 + 2] = Math.sin(angle) * out;
        if (life[i] <= 0) alive++;
        life[i] = SPLASH.life * (.7 + Math.random() * .5);
      }
      geometry.attributes.position.needsUpdate = true;
    },
    update(dt: number) {
      if (!alive) return;
      alive = 0;
      for (let i = 0; i < n; i++) {
        if (life[i] <= 0) continue;
        life[i] -= dt;
        if (life[i] <= 0) { positions[i * 3 + 1] = -9999; continue; }
        alive++;
        velocity[i * 3 + 1] -= SPLASH.gravity * dt;
        positions[i * 3] += velocity[i * 3] * dt; positions[i * 3 + 1] += velocity[i * 3 + 1] * dt; positions[i * 3 + 2] += velocity[i * 3 + 2] * dt;
      }
      geometry.attributes.position.needsUpdate = true;
    },
    dispose() { scene.remove(points); geometry.dispose(); material.dispose(); },
  };
}
