import * as THREE from 'three';
import { ASUMA_ATLAS, formAt } from '../game/evolution';
import { createPlayerPose } from './playerPose';
import { actionArt, acrobaticsArt, cardinalWalkArt, directionalArt, handSealArt, lateralWalkArt, type HandGesture } from '../game/directionalArt';
import { runningArt, runningRow } from '../game/runningArt';
import { ACTOR_SCALE } from '../game/worldScale';
import { familyOf } from '../game/heroes';
import { HURT_BLINK, hurtColor } from '../game/damageFeedback';
import { castFrameAt, ultimateArt, ultimateCenter, type CastStyle } from '../game/castMotion';
import { techniqueSheets } from '../game/techniqueSheets';

export function movementFacing(vertical:number,horizontal:number){
  return { back: vertical > .001, left: horizontal < -.001, diagonal: Math.abs(vertical) > .32 && Math.abs(horizontal) > .32 };
}

export type FacingMemory = { back: boolean; left: boolean };
/**
 * Rodada 55 — orientação de atores que andam sozinhos (ajudantes, Kuri, clones, Mega Elites, inimigos comuns/elite).
 * `vertical`/`horizontal` são as componentes NORMALIZADAS do deslocamento na base da câmera (v1 = para longe da
 * câmera, v2 = direita da tela), então a regra vale com a câmera em qualquer ângulo (360°).
 * Histerese em vez de um limiar único: costas liga acima de 0,26 e desliga abaixo de 0,10; o espelho vira para a
 * esquerda abaixo de −0,10 e volta acima de +0,10, e na faixa do meio mantém o último lado. Assim, andando de lado
 * (vertical ≈ 0) ou reto para cima/baixo (horizontal ≈ 0), a fileira e o espelho NÃO piscam a cada quadro.
 * A memória fica no próprio ator (`holder.facing`, normalmente `sprite.userData`).
 */
export function stableFacing(holder: { facing?: FacingMemory }, vertical: number, horizontal: number) {
  const memory = holder.facing ?? (holder.facing = { back: vertical > .18, left: horizontal < -.18 });
  if (vertical > .26) memory.back = true; else if (vertical < .1) memory.back = false;
  if (horizontal < -.1) memory.left = true; else if (horizontal > .1) memory.left = false;
  return { back: memory.back, left: memory.left, diagonal: Math.abs(vertical) > .32 && Math.abs(horizontal) > .32 };
}

export type StrikePose = 'punch' | 'kick';
type Strike = { castSeconds?:number; weapon: boolean; left?: boolean; special: boolean; pose?: StrikePose; seal: HandGesture; back?: boolean; style?: CastStyle; technique?: string };
/** Fração do golpe a partir da qual um novo ataque pode encadear. Antes disso o pedido fica na fila (o mais recente vence)
 *  e começa assim que a soltura (3º quadro) terminou de aparecer; assim, com velocidade de ataque alta, o golpe nunca
 *  reinicia no quadro de preparação nem fica piscando. A Ultimate entra na hora. */
const CHAIN_AT = .75;

// Rodada 39 — proporção idêntica em qualquer movimento: os quadros das folhas de animação desenharam o corpo
// com alturas diferentes (folhas de ação medem ~15–30% MENORES que o repouso nas medições PIL). Medimos a
// bbox alfa da célula em uso e do repouso (medido DINAMICAMENTE, pois a textura de repouso muda por nível —
// Gaara/Asumo ficam autoconsistentes sozinhos) e compensamos com um fator clampado em 0,85–1,35.
// Cache por [textura, retângulo]: cada célula única é medida uma única vez (canvas 32×32, custo desprezível).
const alphaFracCache = new Map<string, number>();
const alphaFracOf = (map: THREE.Texture, px: number, py: number, pw: number, ph: number): number => {
  const key = map.uuid + ':' + px + ':' + py + ':' + pw + ':' + ph;
  const hit = alphaFracCache.get(key);
  if (hit !== undefined) return hit;
  const img = map.image as { width?: number; height?: number } | undefined;
  if (!img || !img.width || !img.height) return 0; // imagem ainda carregando: tenta de novo no próximo frame
  const S = 32;
  const cv = document.createElement('canvas');
  cv.width = S; cv.height = S;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  if (!ctx) return 0;
  ctx.clearRect(0, 0, S, S);
  ctx.drawImage(img as CanvasImageSource, px, py, pw, ph, 0, 0, S, S);
  let data: Uint8ClampedArray;
  try { data = ctx.getImageData(0, 0, S, S).data; } catch { return 0; }
  let top = S, bottom = -1;
  for (let y = 0; y < S; y++) {
    const row = y * S * 4;
    for (let x = 0; x < S; x++) {
      if (data[row + x * 4 + 3] > 24) { if (y < top) top = y; if (y > bottom) bottom = y; }
    }
  }
  if (bottom < 0) return 0; // célula vazia (ex.: quadros de pausa): segue sem fator
  const frac = (bottom - top + 1) / S;
  alphaFracCache.set(key, frac);
  return frac;
};

/**
 * Rodada 69 (pedido do usuário: "A cabeça dos personagens ao iniciar o movimento, estava ficando desproporcional ao
 * personagem e a ele parado"). Igualar a ALTURA da silhueta fazia o desenho inteiro crescer na corrida (o corpo inclinado
 * é mais baixo): medido nas 2.280 células de corrida, a cabeça ficava 20% maior na mediana e 80% maior em 5% dos quadros.
 * Agora a proporção iguala a LARGURA DA CABEÇA (mediana das linhas do topo 28% da silhueta, em 64×64), com piso de 70%
 * da altura parada para o corpo não encolher demais. Fórmula pura em headProportion (testada em tests/).
 */
const HEAD_BAND = .28, HEAD_SAMPLE = 64;
const headFracCache = new Map<string, number>();
const headFracOf = (map: THREE.Texture, px: number, py: number, pw: number, ph: number): number => {
  const key = map.uuid + ':' + px + ':' + py + ':' + pw + ':' + ph;
  const hit = headFracCache.get(key);
  if (hit !== undefined) return hit;
  const img = map.image as { width?: number; height?: number } | undefined;
  if (!img || !img.width || !img.height) return 0;
  const S = HEAD_SAMPLE, cv = document.createElement('canvas');
  cv.width = S; cv.height = S;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  if (!ctx) return 0;
  ctx.clearRect(0, 0, S, S);
  ctx.drawImage(img as CanvasImageSource, px, py, pw, ph, 0, 0, S, S);
  let data: Uint8ClampedArray;
  try { data = ctx.getImageData(0, 0, S, S).data; } catch { return 0; }
  const widths: number[] = []; let top = S, bottom = -1;
  for (let y = 0; y < S; y++) {
    let left = -1, right = -1;
    for (let x = 0; x < S; x++) if (data[(y * S + x) * 4 + 3] > 24) { if (left < 0) left = x; right = x; }
    widths.push(left < 0 ? 0 : right - left + 1);
    if (left >= 0) { if (y < top) top = y; bottom = y; }
  }
  if (bottom < 0) return 0;
  const band = widths.slice(top, top + Math.max(2, Math.round((bottom - top + 1) * HEAD_BAND))).sort((a, b) => a - b);
  const frac = band[band.length >> 1] / S;
  headFracCache.set(key, frac);
  return frac;
};
/**
 * Fator de proporção da célula em uso em relação ao repouso: iguala a cabeça (60%–135%), mas o corpo nunca fica abaixo de
 * 70% da altura parada. Sem medida de cabeça, cai na regra antiga (altura, 85%–135%).
 */
export function headProportion(idleHeight: number, cellHeight: number, idleHead: number, cellHead: number) {
  if (!(idleHeight > 0 && cellHeight > 0)) return 1;
  if (!(idleHead > 0 && cellHead > 0)) return Math.min(1.35, Math.max(.85, idleHeight / cellHeight));
  return Math.max(Math.min(1.35, Math.max(.6, idleHead / cellHead)), .7 * idleHeight / cellHeight);
}

const CHILD_FORMS:Record<string,readonly number[]>={
  naruto:[1,10],sasuke:[0,1],sakura:[0,1],gaara:[1],choji:[1],lee:[1],neji:[1],hinata:[1],tenten:[1],
  temari:[1],kankuro:[1],shikamaru:[1],hanabi:[1],kiba:[1],ino:[1],shino:[1],obito:[1],
};
/**
 * Rodada 96 (pedido do usuário: "Ele [Zabuza] parece um personagem um pouco maior que os demais, ajustar, todos precisam ter
 * o mesmo tamanho, tirando as versões que são Genin/Academia, ai precisam ser ligeiramente menores"): uma altura para todo
 * adulto (o Zabuza tinha 2,58) e Genin/Academia ~10% menores (antes ~17%).
 */
export const ADULT_HEIGHT = 2.32, CHILD_HEIGHT = 2.1;
export function actorVisibleHeight(family:string,form:number) {
  if(family==='akamaru'||family==='kuri')return 1.02;
  if(CHILD_FORMS[family]?.includes(form))return CHILD_HEIGHT;
  return ADULT_HEIGHT;
}

export function createPlayerMotion(scene: THREE.Scene, sprite: THREE.Sprite, heroId: string, healthBar=true, sizeMultiplier=1, prioritizeRun=false) {
  // Versões usam as folhas da família na forma da versão (ex.: naruto-shippuden → folhas do Naruto no nível 25).
  const family = familyOf(heroId);
  const runningSheet = runningArt(heroId);
  const hasWalkAtlas = family === 'naruto' && formAt(heroId, 1).level === 1;
  const pose = createPlayerPose();
  const bodyHeight = actorVisibleHeight(family,formAt(heroId).level)*sizeMultiplier;
  const asuma = family === 'asuma' ? new THREE.TextureLoader().load(ASUMA_ATLAS) : null;
  if (asuma) {
    asuma.colorSpace = THREE.SRGBColorSpace;
    asuma.magFilter = THREE.NearestFilter;
    asuma.minFilter = THREE.NearestMipmapLinearFilter;
    asuma.generateMipmaps = true;
  }
  const width = sprite.scale.x, height = sprite.scale.y;
  let bodyScale=1, targetBodyScale=1;
  const health = healthBar ? createHealthBar(scene) : null;
  const walk = hasWalkAtlas ? new THREE.TextureLoader().load('/assets/naruto-academia-walk-v1.png') : null;
  if (walk) {
    walk.colorSpace = THREE.SRGBColorSpace;
    walk.magFilter = THREE.NearestFilter;
    walk.minFilter = THREE.NearestMipmapLinearFilter;
    walk.generateMipmaps = true;
    walk.repeat.set(.25,.5);
  }
  const diagonal = hasWalkAtlas ? new THREE.TextureLoader().load('/assets/naruto-academia-diagonal-v1.png') : null;
  if (diagonal) {
    diagonal.colorSpace = THREE.SRGBColorSpace;
    diagonal.magFilter = THREE.NearestFilter;
    diagonal.minFilter = THREE.NearestMipmapLinearFilter;
    diagonal.generateMipmaps = true;
    diagonal.repeat.set(.25,.5);
  }
  const throwing = hasWalkAtlas ? new THREE.TextureLoader().load('/assets/naruto-academia-throw-v1.png') : null;
  if (throwing) {
    throwing.colorSpace = THREE.SRGBColorSpace;
    throwing.magFilter = THREE.NearestFilter;
    throwing.minFilter = THREE.NearestMipmapLinearFilter;
    throwing.generateMipmaps = true;
    throwing.repeat.set(.25,.82);
    throwing.offset.y = .075;
  }
  let idleMap = sprite.material.map;
  let throwingWeapon = false, mirror = false, rear = false, ultimate = false;
  let state = 'idle';
  let posePath = '';
  let previousLevel = 0;
  let directionSheet: ReturnType<typeof directionalArt>;
  let directionMap: THREE.Texture | undefined;
  let actionSheet: ReturnType<typeof actionArt>;
  let actionMap: THREE.Texture | undefined;
  let acrobaticsSheet:ReturnType<typeof acrobaticsArt>;
  let acrobaticsMap:THREE.Texture|undefined;
  let sealSheet: ReturnType<typeof handSealArt>;
  let specialPath: string | undefined;
  let specialMap: THREE.Texture | undefined;
  let specialCenter = .5;
  let kit: ReturnType<typeof techniqueSheets>;
  let techniqueName: string | undefined;
  let style: CastStyle | undefined;
  let cardinalSheet: ReturnType<typeof cardinalWalkArt>,sideSheet: ReturnType<typeof lateralWalkArt>;
  let cardinalMap: THREE.Texture|undefined,sideMap: THREE.Texture|undefined;
  let sealMap: THREE.Texture | undefined, alternateSealMap: THREE.Texture | undefined;
  const idleCenterX = sprite.center.x;
  let handSign: HandGesture = false;
  let strikeLeft = false, strikeBack = false;
  let strike: StrikePose | undefined;
  const directionTextures = new Map<string, THREE.Texture>();
  const animatedMaps = new Set<THREE.Texture | null>([walk, diagonal, throwing, asuma]);
  const sheetTexture = (path: string) => {
    let texture = directionTextures.get(path);
    if (!texture) {
      texture = new THREE.TextureLoader().load(path);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.magFilter = THREE.NearestFilter;
      const classicSasuke=heroId==='sasuke';
      texture.minFilter = classicSasuke ? THREE.NearestMipmapLinearFilter : THREE.NearestFilter;
      texture.generateMipmaps = classicSasuke;
      directionTextures.set(path, texture);
      animatedMaps.add(texture);
    }
    return texture;
  };
  let attack = 0, attackDuration = .22, hurt = 0, stepTime = 0, lastHp = -1, lastMax = -1;
  let idleFrac = 0, idleHead = 0, visualSize = 1; // Rodada 39: fração alfa do repouso, medida dinamicamente a cada frame idle (autoconsistente por nível).
  let propCur = 1; // Rodada 45: fator de proporção SUAVIZADO (lerp exponencial) — elimina o 'pulo' de tamanho/altura na troca de folha.
  let queued: Strike | undefined;
  let frameShown = 0, strideShown = 0, walkAttack = false, walkLean=0, rowShown = -1;
  const begin = (next: Strike) => {
    queued = undefined;
    attack = attackDuration = next.castSeconds ?? (next.special ? .55 : next.weapon ? .25 : .22);
    ultimate = next.special;
    throwingWeapon = next.weapon;
    strike = next.pose;
    handSign = next.seal;
    style = next.style;
    techniqueName = next.technique;
    strikeBack = next.back ?? rear;
    strikeLeft = next.left ?? mirror;
  };
  // Rastro do dash (só no jogador): duas cópias translúcidas do quadro atual nas posições anteriores.
  const trail = healthBar ? [0, 1].map(() => {
    const ghost = new THREE.Sprite(new THREE.SpriteMaterial({ map: sprite.material.map, alphaTest: .18, transparent: true, depthWrite: false, color: '#9fd8ff' }));
    ghost.visible = false; ghost.renderOrder = 2; scene.add(ghost); return ghost;
  }) : null;
  const trailHistory: THREE.Vector3[] = [];
  return {
    attack: (weapon = false, left?: boolean, special = false, pose?: StrikePose, seal: HandGesture = false, back?: boolean, castSeconds?:number, style?: CastStyle, technique?: string) => {
      if (ultimate && attack > 0 && !special) return;
      const next: Strike = { weapon, left, special, pose, seal, back, castSeconds, style, technique };
      // Golpe em andamento e ainda antes do ponto de encadeamento: não reinicia, guarda o pedido.
      if (!special && attack > 0 && 1 - attack / attackDuration < CHAIN_AT) { queued = next; return; }
      begin(next);
    },
    cancelAttack(){ attack = 0; queued = undefined; },
    state: () => state,
    /** Inspeção de testes: quadro (coluna) em uso, progresso do golpe e se as pernas estão no passo durante o ataque. */
    debug: () => ({ state, frame: frameShown, progress: attack > 0 ? +(1 - attack / attackDuration).toFixed(3) : 1, walkAttack, rear:!!sprite.material.map&&state==='walk'&&rear, uvY:sprite.material.map?.offset.y, stride: +strideShown.toFixed(4), queued: !!queued,
      /** Rodada 55: fileira da folha em uso (0 = frente, 1 = costas, −1 = sem folha direcional/repouso), espelho e folha. */
      row: rowShown, flip: (sprite.material.map?.repeat.x ?? 1) < 0, atlas: posePath }),
    atlas: () => posePath,
    hurt: () => { hurt = HURT_BLINK.seconds; },
    setBodyScale(scale:number){targetBodyScale=scale;},
    hideDashTrail(){trail?.forEach(ghost=>{ghost.visible=false;});},
    update(dt: number, floor: number, hp: number, maxHp: number, walkingInput: boolean, backwardView: boolean, leftward: boolean, level: number, jumpHeight: number, sliding: boolean, diagonalInput: boolean, jumpProgress: number, slideProgress: number, lateralInput = false) {
      if (!animatedMaps.has(sprite.material.map)) idleMap = sprite.material.map;
      if (level !== previousLevel) {
        previousLevel = level;
        const form = formAt(heroId, level).level;
        directionSheet = directionalArt(family, form);
        actionSheet = actionArt(family, form);
        directionMap = directionSheet && sheetTexture(directionSheet.path);
        actionMap = actionSheet && sheetTexture(actionSheet.path);
        acrobaticsSheet=acrobaticsArt(family,form);
        acrobaticsMap=acrobaticsSheet&&sheetTexture(acrobaticsSheet.path);
        sealSheet = handSealArt(family, form);
        specialPath = ultimateArt(family, form);
        specialCenter = ultimateCenter(family, form);
        specialMap = specialPath ? sheetTexture(specialPath) : undefined;
        kit = techniqueSheets(family, form);
        if (kit) for (const sheet of kit.values()) sheetTexture(sheet.path);
        cardinalSheet=cardinalWalkArt(family,form);
        sideSheet=lateralWalkArt(family,form);
        cardinalMap=cardinalSheet&&sheetTexture(cardinalSheet.path);
        sideMap=sideSheet&&sheetTexture(sideSheet.path);
        sealMap = sealSheet && sheetTexture(sealSheet.path);
        alternateSealMap = sealSheet?.alternate ? sheetTexture(sealSheet.alternate.path) : undefined;
      }
      attack = Math.max(0, attack - dt);
      rowShown = -1;
      if (queued && (attack === 0 || 1 - attack / attackDuration >= CHAIN_AT)) begin(queued);
      const attackProgress = attack > 0 ? 1 - attack / attackDuration : 1;
      // Rodada 45 — fase contínua: antes, ao parar, stepTime zerava e a caminhada 'reiniciava' do quadro 0 ao retomar (o 'snap'/falha que o usuário via). Agora a fase segue, e o ciclo de passos continua de onde parou (mais fluido, como uma caminhada real).
      stepTime += dt;
      hurt = Math.max(0, hurt - dt);
      // Ataques automáticos continuam resolvendo enquanto a corrida ocupa a animação do jogador.
      const showAttack = attack > 0 && (actionSheet?.kind === 'full' || hurt === 0)
        && (!prioritizeRun || !walkingInput);
      if (sliding || (walkingInput && !showAttack)) { mirror = leftward; rear = backwardView; }
      else if (showAttack) { mirror = strikeLeft; rear = strikeBack; }
      state = sliding ? 'dash' : jumpHeight > 0 ? 'jump' : showAttack ? (ultimate ? 'ultimate' : 'attack')
        : walkingInput ? 'walk' : hurt > 0 ? 'hurt' : 'idle';
      // Pernas no passo durante o golpe: fora a Ultimate (pose especial), o chute de Lee/Guy (a perna é o golpe)
      // e o Gaara (flutua na areia).
      walkAttack = state === 'attack' && walkingInput && strike !== 'kick' && family !== 'gaara';
      const academy = hasWalkAtlas && formAt(heroId, level).level === 1;
      const casting = academy && state === 'attack' && throwing?.image;
      const walkAtlas = diagonalInput && diagonal?.image ? diagonal : walk;
      const walking = academy && state === 'walk' && walkAtlas?.image;
      if (casting && throwing) {
        const frame = style ? castFrameAt(attackProgress, style) : throwingWeapon ? Math.min(3, Math.floor((.25 - attack) / .06)) : attack > .08 ? 2 : 3;
        frameShown = frame;
        throwing.repeat.x = mirror ? -.25 : .25;
        throwing.offset.x = (frame + Number(mirror)) / 4;
      } else if (walking && walkAtlas) {
        const frame = Math.floor(stepTime * 10) % 4;
        frameShown = frame;
        walkAtlas.repeat.x = leftward ? -.25 : .25;
        walkAtlas.offset.set((frame + Number(leftward)) / 4, backwardView ? 0 : .5);
        rowShown = Number(backwardView);
      }
      const sideDash=state==='dash'&&lateralInput&&cardinalSheet?.dashSide!==undefined;
      const sideWalk=state==='walk'&&lateralInput&&sideSheet?.row!==undefined;
      const verticalWalk=state==='walk'&&!diagonalInput&&!lateralInput&&!!cardinalSheet;
      const runningMap = state === 'walk' && runningSheet ? sheetTexture(runningSheet.path) : undefined;
      const useRun = !!runningMap?.image && !!runningSheet;
      const runView = runningRow(backwardView, diagonalInput, lateralInput);
      const leftRunRow = leftward ? runningSheet?.leftRows?.[runView] : undefined;
      const leftSideRow = leftward ? sideSheet?.leftRow : undefined;
      const exactMap = useRun ? runningMap : sideWalk ? sideMap : cardinalMap;
      const exactSheet = useRun ? runningSheet : sideWalk ? sideSheet : cardinalSheet;
      const exactRow = useRun ? runningSheet.firstRow + (leftRunRow ?? runView)
        : sideWalk ? leftSideRow ?? sideSheet?.row : sideDash ? cardinalSheet?.dashSide :
        verticalWalk?(backwardView?cardinalSheet?.back:cardinalSheet?.front):undefined;
      const useExact=!!exactMap?.image&&!!exactSheet&&exactRow!==undefined;
      if(useExact&&exactMap&&exactSheet&&exactRow!==undefined){
        const frame=sideDash?Math.min(3,Math.floor(slideProgress*4)):Math.floor(stepTime*10)%4;
        const drawnLeft = useRun ? leftRunRow !== undefined : sideWalk ? leftSideRow !== undefined : verticalWalk && cardinalSheet?.keepSide;
        const flip=(useRun||sideDash||sideWalk||verticalWalk)&&leftward&&!drawnLeft;
        frameShown=frame;rowShown=Number(backwardView);
        exactMap.repeat.set(flip?-.25:.25,1/exactSheet.rows);
        exactMap.offset.set((frame+Number(flip))/4,(exactSheet.rows-1-exactRow)/exactSheet.rows);
      }
      const acrobatic = state === 'jump' || state === 'dash';
      const useAsuma = !useExact && !!asuma?.image && state !== 'idle' && !(acrobatic && acrobaticsMap?.image);
      if (useAsuma && asuma) {
        const frame = state === 'walk' ? (rear ? 4 : 0) + Math.floor(stepTime * 11) % 4
          : state === 'jump' ? 8 : state === 'dash' ? 9 : state === 'hurt' ? 10
          : state === 'ultimate' ? 15 : throwingWeapon ? 12 + Math.min(2,castFrameAt(attackProgress,style)) : 11;
        frameShown = frame % 4;
        if (state === 'walk') rowShown = Number(rear);
        asuma.repeat.set(mirror ? -.25 : .25, .25);
        asuma.offset.set((frame % 4 + Number(mirror)) / 4, (3 - Math.floor(frame / 4)) / 4);
      }
      const directedCast = !!directionSheet?.cast && (state === 'attack' || state === 'ultimate');
      const useDirection = !useExact && !!directionMap?.image && (state === 'walk' || directedCast || state==='jump' || state==='dash');
      const attacking = state === 'attack' || state === 'ultimate';
      // Rodada 43 — Ultimate do Pain (Yahiko): levitação com os braços levantados. A folha de ação
      // (pain-1-action-v3.png) já tem a pose (fileira 2 frente / fileira 3 costas, quadro 0); seguramos
      // esse quadro durante o cast todo (receita do Gaara) e somamos um arco de elevação (0 → pico → 0).
      const painUltimate = family === 'pain' && ultimate && state === 'ultimate';
      const customUltimate = state === 'ultimate' && !handSign && !!specialMap?.image;
      const requested = state === 'attack' && techniqueName && !handSign ? kit?.get(techniqueName) : undefined;
      const individual = requested && directionTextures.get(requested.path)?.image ? requested : undefined;
      const fang = !!individual && family === 'kiba' && (techniqueName === 'Presa Rotativa' || techniqueName === 'Presa sobre Presa Dupla de Duas Cabeças');
      const custom = customUltimate || !!individual;
      const useAlternateGesture = sealSheet?.alternate?.gesture === handSign;
      const activeSealMap = individual ? directionTextures.get(individual.path) : customUltimate ? specialMap : useAlternateGesture ? alternateSealMap : sealMap;
      const useSeal = custom || (attacking && handSign && !throwingWeapon && !strike && !!activeSealMap?.image);
      if (useSeal && activeSealMap) {
        const directional = custom || sealSheet?.directional === true;
        const rows = custom ? 2 : sealSheet?.rows ?? 4;
        const leftRow = !custom && mirror ? sealSheet?.leftRow : undefined;
        const frame = directional ? castFrameAt(attackProgress, individual ? style : undefined) : (rear ? 2 : 0) + Number(attackProgress >= .22);
        // Quatro quadrantes do giro, relativos à direção em que o golpe começou.
        const rotating = !!individual && techniqueName === 'Kaiten';
        const flip = (mirror && leftRow === undefined) !== (rotating && frame >= 2);
        const inverted = fang && frame === 2;
        const showBack = rear !== (inverted || (rotating && (frame === 1 || frame === 2)));
        const row = (custom ? 0 : leftRow ?? sealSheet?.row ?? 0) + (directional ? Number(showBack) : 0);
        frameShown = frame;
        rowShown = Number(showBack);
        activeSealMap.repeat.set(flip ? -.25 : .25, (inverted ? -1 : 1) / rows);
        activeSealMap.offset.set((frame + Number(flip)) / 4, (rows - 1 - row + Number(inverted)) / rows);
      }
      const useAcrobatics = acrobatic && !!acrobaticsMap?.image && (acrobaticsSheet?.kind !== 'rear-acrobatics' || backwardView);
      const poseSheet = useAcrobatics ? acrobaticsSheet : actionSheet;
      const strikePath = attacking && !throwingWeapon && strike && actionSheet && 'strikePath' in actionSheet ? actionSheet.strikePath : undefined;
      const strikeMap = strikePath ? sheetTexture(strikePath) : undefined;
      const useStrike = !!strikeMap?.image;
      const poseMap = useAcrobatics ? acrobaticsMap : useStrike ? strikeMap : actionMap;
      const rearAcrobatics = poseSheet?.kind === 'rear-acrobatics';
      const directionalAcrobatics = poseSheet?.kind === 'directional-acrobatics';
      const acrobatics = poseSheet?.kind === 'acrobatics' && (state === 'jump' || state === 'dash');
      const fullAction = poseSheet?.kind === 'full' && (attacking || (acrobatic && !('leftRow' in poseSheet)));
      const useAction = !useExact && !!poseMap?.image && (rearAcrobatics || directionalAcrobatics || fullAction || acrobatics || (attacking && (poseSheet?.kind !== 'taijutsu' || !!strike) && !(academy && poseSheet?.kind==='acrobatics')));
      if (useAction && poseMap && poseSheet && !useSeal) {
        const progress = attackProgress;
        const castFrame = painUltimate
          ? 0 : family === 'gaara' && (ultimate || handSign) && progress >= .35 && progress < .84
          ? 2 : castFrameAt(progress, style);
        const separateAcrobatics = rearAcrobatics || directionalAcrobatics || 'separateAcrobatics' in poseSheet;
        const frame = state === 'jump' ? (separateAcrobatics ? Math.min(3,Math.floor(jumpProgress*4)) : Number(jumpProgress > .22 && jumpProgress < .77))
          : state === 'dash' ? (separateAcrobatics ? Math.min(3,Math.floor(slideProgress*4)) : 2 + Number(slideProgress > .7)) : castFrame;
        frameShown = frame;
        const secondRow = (acrobatics && ('directional' in poseSheet ? backwardView : true)) || (poseSheet.kind === 'cast' && rear) || (poseSheet.kind === 'taijutsu' && strike === 'kick');
        const leftRow = mirror && 'leftRow' in poseSheet && typeof poseSheet.leftRow === 'number'
          ? poseSheet.leftRow : undefined;
        const flip = acrobatic ? leftward : mirror && leftRow === undefined;
        const rows = useStrike ? 4 : poseSheet.rows ?? 2;
        const row = useStrike ? (strike === 'kick' ? 2 : 0) + Number(rear) : directionalAcrobatics
          ? ('fiveViews' in poseSheet
            ? (state === 'dash' ? 5 : 0) + runningRow(backwardView, diagonalInput, lateralInput)
            : (state === 'dash' ? 2 : 0) + Number(backwardView))
          : rearAcrobatics ? poseSheet.firstRow + Number(state === 'dash')
          : fullAction ? (leftRow ?? poseSheet.firstRow ?? 0) + (attacking ? (painUltimate ? 2 + Number(rear) : Number(rear)) : 2 + Number(separateAcrobatics ? state === 'dash' : backwardView))
          : (poseSheet.firstRow ?? 0) + Number(secondRow);
        poseMap.repeat.set(flip ? -.25 : .25, 1/rows);
        rowShown = (row - (poseSheet.firstRow ?? 0)) % 2;
        poseMap.offset.set((frame + Number(flip)) / 4, (rows-1-row)/rows);
      }
      if (useDirection && directionMap && directionSheet && (!useAction || directionMap!==poseMap)) {
        const frame = directedCast ? castFrameAt(attackProgress, style)
          : state==='jump' ? (jumpProgress<.24||jumpProgress>.76?0:2) : state==='dash' ? (slideProgress<.72?2:1) : Math.floor(stepTime * 10) % 4;
        if (!useSeal && !useAction) frameShown = frame;
        // Rodada 55 — a diagonal para longe da câmera (W+A / W+D) também usa a fileira de COSTAS. Antes a diagonal
        // caía sempre na fileira de frente (o personagem 'andava de costas olhando para a câmera').
        const leftRow = leftward ? directionSheet.leftRow : undefined;
        const row = directedCast ? 2 : (leftRow ?? directionSheet.firstRow ?? 0) + Number(backwardView);
        const flip = directedCast ? mirror : leftward && leftRow === undefined;
        if (!useSeal && !useAction) rowShown = directedCast ? Number(rear) : row - (directionSheet.firstRow ?? 0);
        directionMap.repeat.set(flip ? -.25 : .25, 1 / directionSheet.rows);
        directionMap.offset.set((frame + Number(flip)) / 4, (directionSheet.rows - 1 - row) / directionSheet.rows);
      }
      const usesSheet = useExact || useSeal || useAsuma || useAction || useDirection || !!casting || !!walking;
      const sealPath = individual?.path ?? (customUltimate ? specialPath : useAlternateGesture ? sealSheet?.alternate?.path : sealSheet?.path);
      posePath = useExact ? exactSheet!.path : useSeal ? sealPath! : useAsuma ? ASUMA_ATLAS : useAction ? (useStrike ? strikePath! : poseSheet!.path) : useDirection ? directionSheet!.path
        : casting ? '/assets/naruto-academia-throw-v1.png' : walking ? (walkAtlas === diagonal ? '/assets/naruto-academia-diagonal-v1.png' : '/assets/naruto-academia-walk-v1.png') : '';
      sprite.material.map = useExact ? exactMap! : useSeal ? activeSealMap! : useAsuma ? asuma : useAction ? poseMap! : useDirection ? directionMap! : casting ? throwing : walking ? walkAtlas : idleMap;
      // O leque aberto ocupa espaço ao lado de Temari. O pivô acompanha o corpo no recorte espelhado.
      const castCenterX = individual?.pivot ?? (customUltimate ? specialCenter : useSeal ? sealSheet?.centerX : undefined);
      sprite.center.x = castCenterX === undefined ? idleCenterX : mirror ? 1 - castCenterX : castCenterX;
      sprite.material.alphaTest = usesSheet ? (heroId==='sasuke'?.28:.55) : .18;
      // A passada do golpe em movimento usa a mesma frequência dos quadros de caminhada (10 quadros/s, ciclo de 4).
      const stride = state === 'walk' ? Math.sin(stepTime * 16) * .075 : walkAttack ? Math.sin(stepTime * Math.PI * 5) * (usesSheet ? .06 : .075)
        : state === 'dash' ? Math.sin(Math.PI*slideProgress)*.13 : 0;
      const lift = state === 'jump' ? Math.sin(Math.PI*jumpProgress)*.16 : state === 'dash' ? Math.sin(Math.PI*slideProgress)*.065 : 0;
      const reach = state === 'attack' ? Math.sin(Math.PI * attack / attackDuration) * .11
        : state === 'ultimate' ? .09 : -stride * .55;
      const guard = state === 'ultimate' ? .085 : state === 'attack' ? .045 : state === 'hurt' ? .04 : 0;
      const proceduralMotion=!usesSheet||useDirection&&!useAction&&(state==='jump'||state==='dash');
      // Rodada 45 — suaviza a amplitude da passada na troca de folha (andar <-> andar-atacando): antes, a deformação das pernas LIGAVA/DESLIGAVA de uma vez no início/fim do golpe (a 'falha de movimentação' reportada). Agora sobe/desce em ~0,1 s e a passada termina/retoma sem 'pulo'.
      // Rodada 47 (pedido do usuário: "animação distorcida ainda... bug de distorção ao tentar atacar + andar") — a passada
      // procedural (deformação de pernas/ braços da pose) NUNCA se sobrepõe a uma folha desenhada: o quadro de ataque fica
      // 100% íntegro (sem 'distorção'); o andar-livre continua porque o DESLOCAMENTO vem da simulação, não desta deformação.
      const strideTarget = proceduralMotion ? stride : 0;
      strideShown += (strideTarget - strideShown) * (1 - Math.exp(-dt * 16));
      if (!usesSheet) frameShown = 0;
      pose.apply(sprite.material, strideShown, proceduralMotion ? lift : 0,
        usesSheet ? 0 : reach, usesSheet ? 0 : guard, !usesSheet && mirror);
      const leanTarget=state==='walk'&&!useRun&&diagonalInput?(leftward?.09:-.09):0;
      walkLean+=(leanTarget-walkLean)*(1-Math.exp(-dt*18));
      sprite.material.rotation = !proceduralMotion ? walkLean : state === 'dash' ? (mirror ? .34 : -.34)
        : state === 'hurt' ? (mirror ? -.1 : .1) : state === 'walk' && backwardView ? (mirror ? .05 : -.05) : 0;
      // Squash/stretch do pulo (estica na decolagem, achata na aterrissagem) e leve alongamento horizontal no dash,
      // somados aos quadros da folha. Os pés continuam ancorados porque a altura usa a escala final.
      const takeoff = state === 'jump' ? Math.max(0, 1 - jumpProgress / .22) : 0;
      const landing = state === 'jump' ? Math.max(0, (jumpProgress - .8) / .2) : 0;
      const squashY = 1 + takeoff * .1 - landing * .1 - (state === 'dash' ? .05 : 0);
      const squashX = 1 - takeoff * .07 + landing * .09 + (state === 'dash' ? .08 : 0);
      // Rodada 39 — proporção idêntica em qualquer movimento: compensa quadros menores/maiores que o repouso.
      // A âncora nos pés se mantém porque a posição y usa a escala final. Choji (Jutsu de Expansão, fase 7)
      // seguirá a mesma regra: o repouso dele é medido na forma expandida, então o fator continua ≈ 1.
      let cellFrac = 0, cellHead = 0;
      const cellMap = sprite.material.map;
      if (cellMap) {
        const cellImg = cellMap.image as { width?: number; height?: number } | undefined;
        if (cellImg && cellImg.width && cellImg.height) {
          const rw = Math.abs(cellMap.repeat.x), rh = Math.abs(cellMap.repeat.y);
          const u0 = Math.min(cellMap.offset.x, cellMap.offset.x + cellMap.repeat.x);
          const v0 = Math.min(cellMap.offset.y, cellMap.offset.y + cellMap.repeat.y);
          const W = cellImg.width, H = cellImg.height;
          const cx = Math.max(0, Math.round(u0 * W));
          const cw = Math.min(W - cx, Math.max(2, Math.round(rw * W)));
          const cy = cellMap.flipY ? Math.round((1 - (v0 + rh)) * H) : Math.round(v0 * H);
          const ch = Math.min(H - cy, Math.max(2, Math.round(rh * H)));
          if (cw > 0 && ch > 0 && cy >= 0 && cx >= 0) { cellFrac = alphaFracOf(cellMap, cx, cy, cw, ch); cellHead = headFracOf(cellMap, cx, cy, cw, ch); }
        }
      }
      const idleCell=idleMap?.image as {width:number;height:number}|undefined;
      if(!idleFrac&&idleMap&&idleCell){
        const w=idleCell.width*idleMap.repeat.x,h=idleCell.height*idleMap.repeat.y;
        idleFrac=alphaFracOf(idleMap,idleCell.width*idleMap.offset.x,idleCell.height*(1-idleMap.offset.y)-h,w,h);
        idleHead=headFracOf(idleMap,idleCell.width*idleMap.offset.x,idleCell.height*(1-idleMap.offset.y)-h,w,h);
      }
      if (state === 'idle' && !usesSheet && cellFrac > 0) { idleFrac = cellFrac; if (cellHead > 0) idleHead = cellHead; }
      if(idleFrac>0){
        const target=Math.max(.9,Math.min(2.4,bodyHeight*ACTOR_SCALE/(height*idleFrac)));
        visualSize+=(target-visualSize)*(1-Math.exp(-dt*18));
      }
      const propTarget = headProportion(idleFrac, cellFrac, idleHead, cellHead);
      // Rodada 45 — suaviza o fator de proporção (lerp exponencial): antes, o fator era aplicado de uma vez e o personagem 'pulava' de tamanho (e de altura, pois position.y segue a escala) nas trocas repouso <-> andar <-> ataque. Agora a transição é fluida (~0,15 s) e os pés seguem ancorados. Choji (cresce), Gaara e Pain (flutuam) mantêm a âncora porque ela usa a escala final.
      propCur += (propTarget - propCur) * (1 - Math.exp(-dt * 14));
      bodyScale+=(targetBodyScale-bodyScale)*(1-Math.exp(-dt*10));
      sprite.scale.set(width * squashX * propCur * bodyScale * visualSize, height * squashY * propCur * bodyScale * visualSize, 1);
      const painFloat = painUltimate ? Math.sin(Math.PI * attackProgress) * .38 : 0;
      // A inversão axial do mergulho já eleva o corpo na célula. Suavizar a saída do solo.
      const dive = fang && frameShown === 1 ? sprite.scale.y * .17 : 0;
      const rendan = individual && techniqueName === 'Rendan Uzumaki' ? Math.sin(Math.PI * attackProgress) * sprite.scale.y * .22 : 0;
      sprite.position.y = floor + jumpHeight + sprite.scale.y*.5 + painFloat + dive + rendan;
      if (trail) {
        trailHistory.unshift(sprite.position.clone());
        trailHistory.length = Math.min(trailHistory.length, 6);
        trail.forEach((ghost, index) => {
          const point = trailHistory[(index + 1) * 2];
          ghost.visible = state === 'dash' && !!point;
          if (!ghost.visible || !point) return;
          ghost.material.map = sprite.material.map;
          ghost.material.alphaTest = sprite.material.alphaTest;
          ghost.material.opacity = .42 - index * .16;
          ghost.position.copy(point);
          ghost.scale.copy(sprite.scale);
        });
      }
      // Rodada 90: pisca vermelho vivo ↔ rosa a cada HURT_BLINK.period s enquanto dura o dano (antes: rosa claro fixo).
      sprite.material.color.set(hurtColor(hurt));
      if(!health)return;
      const {bar,paint,map}=health;
      bar.position.set(sprite.position.x,floor+jumpHeight-.09,sprite.position.z);
      const shownHp=Math.ceil(hp),shownMax=Math.ceil(maxHp);
      if(lastHp===shownHp&&lastMax===shownMax)return;
      lastHp=shownHp;lastMax=shownMax;
      const ratio = Math.max(0,Math.min(1,hp/Math.max(1,maxHp)));
      paint.clearRect(0,0,256,38);
      paint.fillStyle='#131726';paint.fillRect(0,3,256,32);
      paint.fillStyle='#d4bca2';paint.fillRect(4,7,248,24);
      paint.fillStyle=ratio>.35?'#50df91':'#ff656c';paint.fillRect(4,7,Math.round(248*ratio),24);
      paint.fillStyle='#ffffff66';paint.fillRect(4,7,Math.round(248*ratio),2);
      const label=shownHp.toLocaleString('pt-BR')+' / '+shownMax.toLocaleString('pt-BR');
      paint.font='900 24px sans-serif';
      paint.textAlign='center';
      paint.textBaseline='middle';
      paint.fillStyle='#090806';
      paint.fillText(label,128,19,244);
      map.needsUpdate=true;
    },
    healthBarWidth:()=>health?.bar.scale.x??0,
    fitHealthBar(unitsPerPixel:number,visible=true){
      if(!health)return;
      health.bar.visible=visible;
      const width=Math.max(2.05,106*unitsPerPixel);
      const pulse=1+.12*hurt/HURT_BLINK.seconds;
      health.bar.scale.set(width*pulse,width*.151*pulse,1);
    },
    dispose(){trail?.forEach(ghost=>{scene.remove(ghost);ghost.material.dispose();});if(health){scene.remove(health.bar);health.map.dispose();health.bar.material.dispose();}walk?.dispose();diagonal?.dispose();throwing?.dispose();asuma?.dispose();directionTextures.forEach(t=>t.dispose());},
  };
}

function createHealthBar(scene:THREE.Scene) {
  const canvas=document.createElement('canvas');
  canvas.width=256;canvas.height=38;
  const paint=canvas.getContext('2d')!;
  const map=new THREE.CanvasTexture(canvas);
  map.magFilter=THREE.LinearFilter;
  const bar=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false,fog:false}));
  bar.scale.set(2.05,.31,1);
  bar.center.set(.5,1);
  bar.renderOrder=30;
  scene.add(bar);
  return {bar,paint,map};
}
