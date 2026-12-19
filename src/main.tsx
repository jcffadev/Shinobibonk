import { GameGuide } from './ui/GameGuide';
import { CoopPage } from './ui/CoopPage';
import { coopAvailable } from './game/coop';
import { ProfilePortraitPicker } from './ui/ProfilePortraitPicker';
import type { ProfilePortrait } from './game/profilePortrait';
import { compactNumber, levelSealText } from './game/format';
import { PILL_NAMES, PILL_SLOTS, pillEffectText } from './game/pills';
import { WeatherOverlay } from './ui/WeatherOverlay';
import { pillForgetPreview, pillLevelsGained, pillStatPreview, pillStatText } from './game/pillPreview';
import { PillStatPreview } from './ui/PillStatPreview';
import { LevelRewardDetails } from './ui/LevelRewardDetails';
import { recordLocalRun, type LocalRank } from './game/ranking';
import { addLeagueMission, readLeague, resetLeagueMember, setLeaguePortrait, syncLeagueProfile, writeLeague, type League } from './game/league';
import { LeagueHome, LeagueScreen, Portrait, type LeagueStart } from './ui/League';
import { LiveSeason, OnlineLeagueHome, OnlineLeagueScreen } from './ui/OnlineLeague';
import { onlineRankingEnabled, onlineBoard, onlineProfile, setOnlineAvatar, openRankTicket, registerRankName, retryRankResults, submitRankResult, useRankSession, type OnlineBoard, type RankPlayer, type ResultStatus } from './game/onlineRanking';
import { MissionCard } from './ui/MissionCard';
import { EnemyDots } from './ui/EnemyDots';
import { MapSelect } from './ui/MapSelect';
import { EventsPage } from './ui/EventsPage'
import { BossBars } from './ui/BossBars';
import { EVENT_DUEL_BY_ID, EVENTS, eventPrizes, eventUnlocks, earnedTitle, eventProgress } from './game/events';
import { claimEventPrize, eventDuelsDone } from './game/account';
import { SettingsScreen } from './ui/SettingsScreen';
import { BuffText } from './ui/BuffText';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { captureGamePointer, GameCanvas, emptySnapshot, type GamePanel, type WorldSnapshot } from './scene/GameCanvas';
import './style.css';
import './sealing.css';
import './run-ui.css';
import './hud-dock.css';
import { ITEMS as items, ITEM_BY_NAME, missionItemPool } from './game/catalog';
import { ItemIcon, HeroPortrait, RunSheet, RunSheetButton } from './ui/RunSheet';
import { InventoryCorner } from './ui/InventoryCorner';
import { RunSummary } from './ui/RunSummary';
import { SkillIcon } from './ui/SkillIcon';
import { PoolFilters,EMPTY_FILTERS,matchesSearch } from './ui/PoolFilters';

import { calculateStats } from './game/progression';
import { HEROES as heroes, HERO_BY_ID, techniquePool, skillArchiveLimit, isProjectileUltimate, SHARED_TECHNIQUES, familyOf } from './game/heroes';
import { SAVED_RUN_KEY, type SavedRun } from './scene/GameCanvas';
import { sealedHeroes, sealForAccount, isHeroPlayable, comingSoon, isDifficultyUnlocked, markMapCompleted } from './game/account';
import { SEAL_ATTEMPTS, captureChance, inSeason } from './game/season';
import { MERGE_PLAN } from './game/techniqueMerge';
import { MAP_BY_ID, type MapId } from './game/maps';
import './maps.css';
import { formAt } from './game/evolution';
import { affectedTechniquesText, itemSchools, itemElement, itemAttribute, techniqueDetail, levelScaleText, techniqueStatusText, NO_GROWTH } from './game/combat';
import { PASSIVES, PASSIVE_SECTIONS, passiveCost, homeCapacity, prioritySlots, jiraiyaSlots, NEW_ADMIN, purchase, migratePermanentLevels, type AdminWallet } from './game/preparation';
import { readPresets, savePresets, addPreset, duplicatePreset, removePreset, migrateBagPresets, PRIORITY_KEY, type BagPresets } from './game/missionBag';
import { BuildPlanner, MissionTactics, type MissionTactic } from './ui/BuildPlanner';
import type { ArsenalControlsProps } from './ui/ArsenalControls';
import { MissionBag, HubHud, CompactItemCard } from './ui/MissionBag';
import './mission-bag.css';
import './mission-planner.css';
import { playYooo, preloadYooo } from './audio/sfx';
// Rodada 42 — trilha sonora (OST de Naruto, 15 faixas do usuário): boot, menus, run, bijū e derrota.
import { startBoot, startRun, playMenu, playDefeat } from './audio/music';
import { runLamens, type LamenReward } from './game/rewards';
import { ItemTradeDialog, tradeAction } from './ui/ItemTradeDialog';
import { TsunadeRoulette } from './ui/TsunadeRoulette';
import { AllyCards, AllyReplaceChoice } from './ui/AllyCards';
import { readSettings, saveSettings, keyName, type GameSettings } from './game/settings';
import { HagoromoButton, HagoromoStatus, SageToolSlots } from './ui/HagoromoButton';
import { YouthBanner, YouthPanel } from './ui/YouthPanel';
import { MapPanel, MapPlayerIcon, MinimapMarkers, RouteHud } from './ui/MapOverlay';
import { CardPortrait, CharacterSelect, CharacterTags } from './ui/CharacterSelect';
import './character-select.css';
import './hud-layout.css';
import { profileDisplayName, readLocalProfile } from './game/localProfile';
import { SagesWorkshop } from './ui/SagesWorkshop';
import { LocalAccountDialog } from './ui/LocalAccountDialog';
// Tema ninja da HUD (pergaminho, madeira, selo, pincel): importado por último para prevalecer sobre as folhas antigas.
import './ninja-theme.css';

type Difficulty = 'Genin' | 'Chunin' | 'Jonin' | 'Kage';
type Page = 'events' | 'home' | 'characters' | 'attacks' | 'build' | 'passives' | 'items' | 'bag' | 'archive' | 'tactics' | 'missions' | 'league' | 'guide' | 'coop' | 'game';
function readJson<T,>(key: string, fallback: T): T { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; } }
function readByHero<T>(key: string, heroId: string, fallback: T): T {
  return readJson<Record<string,T>>(key,{})?.[heroId]??fallback;
}
function migrateLegacyPlan(heroId:string){
  const keys=[
    ['sb_home_by_hero_v1','sb_archived_items'],
    ['sb_planned_by_hero_v1','sb_planned_attacks'],
    ['sb_priority_by_hero_v1',PRIORITY_KEY],
    ['sb_archived_skills_by_hero','sb_archived_skills'],
  ];
  try {
    if(localStorage.getItem('sb_legacy_plan_imported_v1'))return;
    for(const [key,legacy] of keys){
      const value=readJson<unknown>(legacy,undefined);
      if(value!==undefined&&readByHero(key,heroId,undefined)===undefined)writeByHero(key,heroId,value);
    }
    localStorage.setItem('sb_legacy_plan_imported_v1','1');
  } catch { /* armazenamento indisponível */ }
}
function writeByHero<T>(key: string, heroId: string, value: T) {
  try {
    const raw = localStorage.getItem(key);
    const obj = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    obj[heroId] = value;
    localStorage.setItem(key, JSON.stringify(obj));
  } catch { /* armazenamento indisponível: segue só em memória */ }
}
function SkillTimer({timer}:{timer?:{remaining:number;total:number;duration:number}}){
  if(!timer||(timer.remaining<=.05&&timer.duration<=0))return null;
  return <span className="skill-timer" title={timer.duration>0?'Duração restante do efeito':'Recarga da técnica'}>{timer.duration>0?<b className="skill-duration">{timer.duration.toFixed(1)}s</b>:timer.remaining>.05?<b>{timer.remaining.toFixed(1)}s</b>:null}<i style={{width:Math.min(100,100*timer.remaining/Math.max(.1,timer.total))+'%'}}/></span>;
}
function App() {
  const [world, setWorld] = useState<WorldSnapshot>(emptySnapshot);
  const [runId,setRunId]=useState(0);
  const [itemFilters,setItemFilters]=useState({...EMPTY_FILTERS}),[attackFilters,setAttackFilters]=useState({...EMPTY_FILTERS});

  const [confirmForfeit, setConfirmForfeit] = useState(false);
  const [gamePanel, setGamePanel] = useState<GamePanel>(null);
  // Run salva (Esc → Salvar e sair / salvamento automático): oferecida no hub para continuar de onde parou.
  const [resumeRun, setResumeRun] = useState<SavedRun|null>(null);
  /** Duelo de evento da run atual (aba Eventos, src/game/events.ts); missão comum = undefined. */
  const [eventDuel, setEventDuel] = useState<string|undefined>(undefined);
  const savedRun = (() => {
    try {
      const raw = localStorage.getItem(SAVED_RUN_KEY);
      const saved = raw ? JSON.parse(raw) as SavedRun : null;
      return saved && isHeroPlayable(saved.heroId) ? saved : null;
    } catch { return null; }
  })();
  const clearSavedRun = () => { try { localStorage.removeItem(SAVED_RUN_KEY); } catch { /* sem armazenamento */ } };
  const [page, setPage] = useState<Page>('home');
  const [modal, setModal] = useState(false);
  const [confirmReset,setConfirmReset]=useState(false);
  // Configurações locais (src/game/settings.ts): GameCanvas lê o valor salvo no momento do selamento.
  const [settings, setSettings] = useState<GameSettings>(readSettings);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [musicBlocked, setMusicBlocked] = useState(false);
  // Rodada 88: parte sempre do que está salvo (a partida também salva, ex.: Ultimate automática), para uma opção não desfazer outra.
  const updateSettings = (patch: Partial<GameSettings>) => { const next = { ...readSettings(), ...patch }; setSettings(next); saveSettings(next); };
  useEffect(() => { const sync = () => setSettings(readSettings()); window.addEventListener('shinobi-settings', sync); return () => window.removeEventListener('shinobi-settings', sync); }, []);
  const [profile, setProfile] = useState(readLocalProfile);
  const displayName=profileDisplayName(profile,settings.playerName);
  const leagueIdentity=useMemo(()=>({id:profile.id,name:displayName}),[profile.id,displayName]);
  const [league, setLeague] = useState(() => readLeague());
  const session = useRankSession();
  const [rankPlayer, setRankPlayer] = useState<RankPlayer>();
  const [portraitPicker,setPortraitPicker]=useState(false);
  const [cloudPortrait,setCloudPortrait]=useState<ProfilePortrait>();
  const [cloudBoard, setCloudBoard] = useState<OnlineBoard>();
  const [rankStatus,setRankStatus] = useState<ResultStatus|'sending'>();
  const rankRequest = useRef<Promise<SavedRun['rankTicket']>>(Promise.resolve(undefined));
  const [runTicket,setRunTicket] = useState<SavedRun['rankTicket']>();
  const ticketRef = useRef<SavedRun['rankTicket']>(undefined);
  const getRankTicket = useCallback(() => ticketRef.current, []);
  useEffect(() => {
    let active = true;
    setRankPlayer(undefined);
    if (session) {
      if (session.alias) void registerRankName(session.alias).then(() => {
        if (active) setRankPlayer(session);
      }).catch(() => { if (active) setRankPlayer({id:session.id}); });
      else setRankPlayer({id:session.id});
      const retry = () => void retryRankResults(session.id);
      retry();
      window.addEventListener('online',retry);
      return () => { active=false; window.removeEventListener('online',retry); };
    }
    return () => {active=false;};
  },[session]);
  const armRankedRun = (heroId:string,map:MapId,diff:Difficulty,saved?:SavedRun,event=false) => {
    const owner=rankPlayer?.alias ? rankPlayer.id : undefined;
    ticketRef.current=undefined;
    setRunTicket(undefined);
    setRankStatus(undefined);
    const request = event || saved?.eventDuel || !owner || !onlineRankingEnabled || import.meta.env.DEV ? Promise.resolve(undefined)
      : saved ? Promise.resolve(saved.rankTicket?.owner===owner?saved.rankTicket:undefined)
      : openRankTicket(map,diff,heroId).then(id=>({id,owner})).catch(()=>undefined);
    rankRequest.current=request;
    void request.then(ticket=>{ if(rankRequest.current===request){ticketRef.current=ticket;setRunTicket(ticket);} });
  };
  const [leagueStart, setLeagueStart] = useState<LeagueStart>({ tab: 'ranking' });
  useEffect(() => {
    try { setLeague(syncLeagueProfile(leagueIdentity)); } catch { setLeague(readLeague()); }
  }, [leagueIdentity]);
  const openLeague = (start: LeagueStart) => { setLeagueStart(start); setPage('league'); };
  const updateLeague = (update: (board: League) => League) => {
    const board = update(syncLeagueProfile(leagueIdentity));
    writeLeague(board);
    setLeague(board);
  };
  useEffect(()=>{
    let active=true;
    setCloudPortrait(undefined);
    if(rankPlayer?.alias)void onlineProfile(rankPlayer.id).then(value=>{
      if(active&&value)setCloudPortrait({avatar:value.avatar,frame:value.frame});
    }).catch(()=>{});
    return ()=>{active=false;};
  },[rankPlayer?.id,rankPlayer?.alias]);
  const accountPortrait=cloudPortrait??league.members[profile.id]??{};
  const savePortrait=async(value:ProfilePortrait)=>{
    if(rankPlayer?.alias){await setOnlineAvatar(value);setCloudPortrait(value);void onlineBoard({mode:'classic',size:1}).then(setCloudBoard).catch(()=>{});}
    updateLeague(board=>setLeaguePortrait(board,leagueIdentity,value));
  };
  // Modo debug (F9) sem login: disponível só ao rodar localmente com o servidor de desenvolvimento (pnpm dev / ABRIR_JOGO.bat).
  const debugEnabled = import.meta.env.DEV;
  const [heroId, setHeroId] = useState(() => {
    const stored=localStorage.getItem('sb_hero')??'naruto';
    // 27/11/2026: shinobi salvo fora da temporada ("Em breve") volta para o Naruto Academia.
    const id=HERO_BY_ID[stored]&&inSeason(stored)?stored:'naruto';
    migrateLegacyPlan(id);
    migrateBagPresets(id);
    return id;
  });
  const [mission, setMission] = useState<Difficulty>('Genin');
  // Mapa da missão (4 mapas temáticos) e progresso da conta (Chunin libera ao vencer Genin daquele mapa, etc.).
  const [mapId, setMapIdState] = useState<MapId>(() => { try { const saved = localStorage.getItem('sb_map') as MapId | null; return saved && MAP_BY_ID[saved] ? saved : 'folha'; } catch { return 'folha'; } });
  const [, setAccountTick] = useState(0);
  useEffect(() => { const on = () => setAccountTick((n) => n + 1); window.addEventListener('shinobi-account', on); return () => window.removeEventListener('shinobi-account', on); }, []);
  // Rodada 42 — música: ao abrir o jogo toca SEMPRE "I'll Do It Right" (boot; ao terminar → menus). Nas trocas de
  // página fora do jogo, pool de menus aleatório. A run entra por startRun() em beginMission/"continuar missão".
  useEffect(() => {
    const onBlocked = (event: Event) => setMusicBlocked(Boolean((event as CustomEvent<boolean>).detail));
    window.addEventListener('shinobi-music-blocked', onBlocked);
    return () => window.removeEventListener('shinobi-music-blocked', onBlocked);
  }, []);
  const musicBooted = useRef(false);
  useEffect(() => {
    if (!musicBooted.current) { musicBooted.current = true; startBoot(); preloadYooo(); return; }
    if (page !== 'game') playMenu();
  }, [page]);
  const setMapId = (id: MapId) => { setMapIdState(id); try { localStorage.setItem('sb_map', id); } catch { /* sem armazenamento */ } if (!isDifficultyUnlocked(id, mission)) setMission('Genin'); };
  const [wallet,setWallet]=useState<AdminWallet>(()=>{const saved=readJson<AdminWallet|null>('sb_admin_wallet_v1',null);if(saved&&Number.isFinite(saved.balance)&&Number.isFinite(saved.spent))return saved;localStorage.setItem('sb_admin_wallet_v1',JSON.stringify(NEW_ADMIN));return {...NEW_ADMIN};});
  const lamens=wallet.balance;
  const saveWallet=(next:AdminWallet)=>{setWallet(next);localStorage.setItem('sb_admin_wallet_v1',JSON.stringify(next));};
  const spendLamens=(cost:number)=>{const next=purchase(wallet,cost);if(!next)return false;saveWallet(next);return true;};
  const [archivesByHero,setArchivesByHero]=useState<Record<string,string[]>>(()=>readJson('sb_archived_skills_by_hero',{}));
  const learnable=techniquePool(heroId,sealedHeroes()).filter(t=>!t.locked);
  const archiveLimit=skillArchiveLimit(learnable.length);
  const archivable=new Set(learnable.filter(t=>t.name!==HERO_BY_ID[heroId]?.skills[0]).map(t=>t.name));
  const archivedSkills=[...new Set(archivesByHero[heroId]??[])].filter(name=>archivable.has(name)).slice(0,archiveLimit);

  // Rodada 40 — migração não destrutiva do rename "Couraça" → "Colete Shinobi" (a chave antiga do save nunca é apagada).
  const [levels, setLevels] = useState<Record<string, number>>(() => migratePermanentLevels(readJson('sb_permanent_levels', {})));
  const [unlocked, setUnlocked] = useState<string[]>(() => readJson('sb_unlocked_items', ['damage']));
  const [archived, setArchived] = useState<string[]>(() => readByHero('sb_home_by_hero_v1',heroId,[]));
  const [storedPlanned, setPlanned] = useState<string[]>(() => readByHero('sb_planned_by_hero_v1',heroId,[]));
  const validPlanNames=new Set([...learnable.map(t=>t.name),...PILL_NAMES,...items.map(item=>item.name)]);
  const planned=storedPlanned.filter(name=>validPlanNames.has(name)&&!archivedSkills.includes(name)&&!archived.includes(ITEM_BY_NAME[name]?.id));
  const savePlan=(next:string[])=>{setPlanned(next);writeByHero('sb_planned_by_hero_v1',heroId,next);};
  // Rodada 39 — Fusões planejadas (pares de técnicas, até 4 por herói) e Táticas de Missão (snapshot do plano).
  const [fusionPlan, setFusionPlan] = useState<[string, string][]>(() => readByHero('sb_fusion_plan_by_hero_v1',heroId,[]));
  const [tactics, setTactics] = useState<MissionTactic[]>(() => readByHero('sb_tactics_by_hero_v1',heroId,[]));
  const [trainingByHero,setTrainingByHero]=useState<Record<string,string[]>>(()=>readJson('sb_jiraiya_training',{}));
  const trainingSlots=jiraiyaSlots(levels).length;
  const trained=(trainingByHero[heroId]??[]).filter(name=>archivable.has(name)||learnable.some(t=>t.name===name)) .filter(name=>planned.includes(name)&&!archivedSkills.includes(name)).slice(0,trainingSlots);
  // Rodada 47 (pedido do usuário: "ao treinar a passiva... já tem que habilitar o Treinar para selecionar no
  // plano de build") — treinar uma técnica que ainda NÃO está planejada agora auto-planeja junto (antes era no-op,
  // pois `trained` filtra por `planned`). Remover o treinamento apenas desmarca a estrela.
  const trainTechnique=(name:string)=>{const removing=trained.includes(name);const next=removing?trained.filter(t=>t!==name):trained.length<trainingSlots?[...trained,name]:trained;const map={...trainingByHero,[heroId]:next};setTrainingByHero(map);localStorage.setItem('sb_jiraiya_training',JSON.stringify(map));if(!removing&&!planned.includes(name)){const nextPlanned=[...planned,name];setPlanned(nextPlanned);writeByHero('sb_planned_by_hero_v1',heroId,nextPlanned);}};

  const togglePlanned=(name:string)=>{
    if(!validPlanNames.has(name))return;
    if(planned.includes(name)){savePlan(planned.filter(n=>n!==name));return;}
    const item=ITEM_BY_NAME[name];
    if(item&&archived.includes(item.id))setHome(archived.filter(id=>id!==item.id));
    if(archivedSkills.includes(name))toggleSkill(name);
    savePlan([...planned,name]);
  };
  const toggleSkill=(name:string)=>{if(!archivedSkills.includes(name)&&(!archivable.has(name)||archivedSkills.length>=archiveLimit))return;const next=archivedSkills.includes(name)?archivedSkills.filter(n=>n!==name):[...archivedSkills,name];const archives={...archivesByHero,[heroId]:next};setArchivesByHero(archives);localStorage.setItem('sb_archived_skills_by_hero',JSON.stringify(archives));if(next.includes(name)){savePlan(planned.filter(n=>n!==name));const pairs=fusionPlan.filter(pair=>!pair.includes(name));setFusionPlan(pairs);writeByHero('sb_fusion_plan_by_hero_v1',heroId,pairs);}};

  const resetAccount=()=>{try { writeLeague(resetLeagueMember(readLeague(), profile.id)); } catch { /* Armazenamento indisponível. */ } if(page==='game'){creditedRun.current=runId;window.dispatchEvent(new CustomEvent('shinobi-forfeit'));}for(const key of Object.keys(localStorage))if(key.startsWith('sb_'))localStorage.removeItem(key);location.reload();};
  const hero = heroes.find((entry) => entry.id === heroId) ?? heroes[0];
  const updateWorld = useCallback((snapshot: WorldSnapshot) => setWorld(snapshot), []);
  const changeGamePanel = useCallback((panel: GamePanel) => {
    setConfirmForfeit(false);setGamePanel(panel);
    const params=new URLSearchParams(location.search);
    const testWithoutPointer=params.has('test')&&params.get('pointer')!=='real';
    if(panel===null&&page==='game'&&!settingsOpen&&!world.choice&&!world.sealing&&!world.roulette&&!world.defeated&&!world.victory&&!testWithoutPointer&&!document.hidden&&document.hasFocus())
      captureGamePointer();
  }, [page,settingsOpen,world.choice,world.sealing,world.roulette,world.defeated,world.victory]);
  const sageInfused=world.stats.sage>0||world.setups.some(setup=>world.techniques.find(t=>t.name===setup.name)?.setup?.sage);
  const choiceNpc=world.choice?({'-1':'tenten','-2':'teuchi','-3':'ebisu','-4':'iruka','-5':'iruka','-6':'sapos-sabios','-9':'tsunade'} as Record<number,string>)[world.choice.level]:undefined;
  const hasPendingChoice=Boolean(world.choice||world.sealing||world.roulette);
  const openRunSheet=()=>changeGamePanel('sheet');
  const changePage = (target: Page) => setPage(target);
  const updateLevels = (next: Record<string, number>) => { setLevels(next); localStorage.setItem('sb_permanent_levels', JSON.stringify(next)); };
  // Arsenal de Missão: "Deixar em casa" (antigo Arquivar) tira o item do pool da run; limite de vagas do Baú do Clã.
  const [priority,setPriority]=useState<string[]>(()=>readByHero('sb_priority_by_hero_v1',heroId,[]));
  const [presets,setPresetsState]=useState<BagPresets>(()=>readPresets(heroId));
  const updatePresets=(next:BagPresets)=>{setPresetsState(next);savePresets(heroId,next,presets);};
  const unlockedCount=unlocked.filter(id=>{const it=items.find(i=>i.id===id);return it&&it.rarity!=='Comum';}).length;
  const homeCap=homeCapacity(levels,unlockedCount);
  const setHome=(next:string[],active:number|null=presets.active)=>{
    setArchived(next);
    writeByHero('sb_home_by_hero_v1',heroId,next);
    if(presets.active!==active)updatePresets({...presets,active});
    const pr=priority.filter(id=>!next.includes(id));
    if(pr.length!==priority.length){setPriority(pr);writeByHero('sb_priority_by_hero_v1',heroId,pr);}
    savePlan(planned.filter(name=>!next.includes(ITEM_BY_NAME[name]?.id)));
  };
  const toggleArchived=(id:string)=>{
    if(!archived.includes(id)&&archived.length>=homeCap.total)return;
    setHome(archived.includes(id)?archived.filter(item=>item!==id):[...archived,id]);
  };
  const togglePriority=(id:string)=>{
    const next=priority.includes(id)?priority.filter(p=>p!==id):priority.length<prioritySlots(levels)?[...priority,id]:priority;
    setPriority(next);writeByHero('sb_priority_by_hero_v1',heroId,next);
  };
  const itemAvailable=(id:string)=>items.some(item=>item.id===id&&(item.rarity==='Comum'||unlocked.includes(id)));
  const applyPreset=(index:number|null)=>{
    if(index===null){updatePresets({...presets,active:null});return;}
    const slot=presets.slots[index];if(!slot)return;
    const home=slot.items.filter(itemAvailable).slice(0,homeCap.total);
    setHome(home,index);
    {
      const names=items.filter(item=>slot.plannedItems?.includes(item.id)&&itemAvailable(item.id)&&!home.includes(item.id)).map(item=>item.name);
      savePlan([...planned.filter(name=>!ITEM_BY_NAME[name]),...names]);
    }
  };
  const currentPlannedItems=planned.flatMap(name=>ITEM_BY_NAME[name]?[ITEM_BY_NAME[name].id]:[]);
  const saveItemPreset=(name:string,index:number|null=null)=>{
    const slot=index===null?undefined:presets.slots[index];
    if(!slot){updatePresets(addPreset(presets,archived,name,currentPlannedItems,heroId));return;}
    updatePresets({...presets,slots:presets.slots.map((entry,i)=>i===index?{
      ...entry,name,items:[...archived],plannedItems:[...currentPlannedItems],originHeroId:entry.originHeroId??heroId,
    }:entry)});
  };
  const arsenalControls:ArsenalControlsProps={
    presets,homeCount:archived.length,onSelect:applyPreset,onSave:saveItemPreset,
    onDuplicate:index=>updatePresets(duplicatePreset(presets,index)),
    onDelete:index=>updatePresets(removePreset(presets,index)),
  };
  // Rodada 39 — Fusões planejadas: pares de técnicas do pool do herói (até 4); a execução continua na
  // Oficina dos Sapos Sábios (1 uso por zona). O badge ⚗ no pool do jogo marca as técnicas de um par.
  const fusionNames=useMemo(()=>new Set(fusionPlan.flat()),[fusionPlan]);
  const addFusionPair=(a:string,b:string)=>{if(!a||!b||a===b||fusionPlan.some(p=>(p[0]===a&&p[1]===b)||(p[0]===b&&p[1]===a))||fusionPlan.length>=MERGE_PLAN.limit)return;const next=[...fusionPlan,[a,b] as [string,string]];setFusionPlan(next);writeByHero('sb_fusion_plan_by_hero_v1',heroId,next);};
  const removeFusionPair=(index:number)=>{const next=fusionPlan.filter((_,i)=>i!==index);setFusionPlan(next);writeByHero('sb_fusion_plan_by_hero_v1',heroId,next);};
  // Tática de Missão: preset nomeado por herói com snapshot {planejado · treinadas · em casa · prioridade · fusões}.
  const snapshotTactic=(name:string):MissionTactic=>({
    name,planned:[...planned],trained:[...trained],home:[...archived],priority:[...priority],
    fusion:fusionPlan.map(([a,b])=>[a,b]),archivedSkills:[...archivedSkills],
  });
  const persistTactics=(next:MissionTactic[])=>{
    setTactics(next);
    writeByHero('sb_tactics_by_hero_v1',heroId,next);
  };
  const updateTactic=(index:number)=>{
    const selected=tactics[index];
    if(selected)persistTactics(tactics.map((t,i)=>i===index?snapshotTactic(selected.name):t));
  };
  const saveTactic=(name:string)=>{
    const clean=(name??'').trim().slice(0,32)||'Tática '+(tactics.length+1);
    if(tactics.length>=4)return;
    persistTactics([...tactics,snapshotTactic(clean)]);
  };
  const applyTactic=(index:number)=>{
    const t=tactics[index];if(!t)return;
    const home=[...new Set(t.home)].filter(itemAvailable).slice(0,homeCap.total);
    const blockedSkills=[...new Set(t.archivedSkills??archivedSkills)].filter(name=>archivable.has(name)).slice(0,archiveLimit);
    savePlan(t.planned.filter(name=>validPlanNames.has(name)&&!blockedSkills.includes(name)&&!home.includes(ITEM_BY_NAME[name]?.id)));
    setArchived(home);writeByHero('sb_home_by_hero_v1',heroId,home);
    updatePresets({...presets,active:null});
    if(t.archivedSkills){
      const skills=blockedSkills;
      const archives={...archivesByHero,[heroId]:skills};
      setArchivesByHero(archives);localStorage.setItem('sb_archived_skills_by_hero',JSON.stringify(archives));
    }
    const pr=[...new Set(t.priority)].filter(id=>!home.includes(id)).slice(0,prioritySlots(levels));
    setPriority(pr);writeByHero('sb_priority_by_hero_v1',heroId,pr);
    const fusion=t.fusion.filter(pair=>pair.every(name=>!blockedSkills.includes(name)&&learnable.some(tech=>tech.name===name&&!tech.setup))).slice(0,4);
    setFusionPlan(fusion);writeByHero('sb_fusion_plan_by_hero_v1',heroId,fusion);
    const training={...trainingByHero,[heroId]:[...t.trained]};
    setTrainingByHero(training);localStorage.setItem('sb_jiraiya_training',JSON.stringify(training));
  };
  const deleteTactic=(index:number)=>{const next=tactics.filter((_,i)=>i!==index);setTactics(next);writeByHero('sb_tactics_by_hero_v1',heroId,next);};
  // Troca de herói no MESMO componente montado (CharacterSelect → setHeroId): o estado acima não
  // remonta, então recarrega o plano individual do novo herói (fallback: chaves globais antigas).
  useEffect(()=>{
    setPlanned(readByHero('sb_planned_by_hero_v1',heroId,[]));
    setArchived(readByHero('sb_home_by_hero_v1',heroId,[]));
    setPriority(readByHero('sb_priority_by_hero_v1',heroId,[]));
    setPresetsState(readPresets(heroId));
    setFusionPlan(readByHero('sb_fusion_plan_by_hero_v1',heroId,[]));
    setTactics(readByHero('sb_tactics_by_hero_v1',heroId,[]));
  },[heroId]);
  const buyItem=(item:typeof items[number])=>{if(item.rarity==='Comum'||unlocked.includes(item.id)||!spendLamens(item.cost))return;const next=[...unlocked,item.id];setUnlocked(next);localStorage.setItem('sb_unlocked_items',JSON.stringify(next));};
  const attackList = useMemo(() => techniquePool(hero.id,sealedHeroes()).map(t=>({...t,source:t.source==='basica'?'Básica da Academia':t.source==='kit'?(SHARED_TECHNIQUES.has(t.name)?'Kit do shinobi · compartilhada':'Kit do shinobi · ÚNICA'):t.source==='vila'?'Compartilhada · mesma vila ('+(HERO_BY_ID[t.origin]?.name??t.origin)+')':t.source==='elemento'?'Compartilhada · mesmo elemento ('+(HERO_BY_ID[t.origin]?.name??t.origin)+')':(t.locked?'🔒 ':'')+'Única de '+(HERO_BY_ID[t.origin]?.name??t.origin)+(t.locked?' · selar para liberar':''),level:'Nível '+t.unlockLevel})), [hero]);

  const playEntry = () => { playYooo(); setPage(profile.signedIn ? 'missions' : 'characters'); };
  const missionSelect = () => setPage('missions');
  const beginMission = () => {setEventDuel(undefined);armRankedRun(heroId,mapId,mission);writeByHero('sb_planned_by_hero_v1',heroId,planned);if(!new URLSearchParams(location.search).has('test')||new URLSearchParams(location.search).get('pointer')==='real')captureGamePointer();playYooo();startRun(familyOf(hero.id));setResumeRun(null);setWorld(emptySnapshot);setGamePanel(null);setRunId(n=>n+1);setPage('game');};
  /** Aba Eventos: começa o duelo com o mapa, a dificuldade e o shinobi do lado escolhido. */
  const beginEventDuel = (duelId:string,playAs:string) => {
    const duel=EVENT_DUEL_BY_ID[duelId];if(!duel)return;
    if(playAs!==heroId){setHeroId(playAs);setPlanned(readByHero('sb_planned_by_hero_v1',playAs,[]));setArchived(readByHero('sb_home_by_hero_v1',playAs,[]));setPriority(readByHero('sb_priority_by_hero_v1',playAs,[]));setFusionPlan(readByHero('sb_fusion_plan_by_hero_v1',playAs,[]));}
    setMapIdState(duel.map);setMission(duel.difficulty);setEventDuel(duelId);armRankedRun(playAs,duel.map,duel.difficulty,undefined,true);
    if(!new URLSearchParams(location.search).has('test')||new URLSearchParams(location.search).get('pointer')==='real')captureGamePointer();
    playYooo();startRun(familyOf(playAs));setResumeRun(null);setWorld(emptySnapshot);setGamePanel(null);setRunId(n=>n+1);setPage('game');
  };
  /** Prêmios de evento em Lamens: credita uma vez cada (fases fechadas e evento completo). */
  useEffect(()=>{
    const grant=()=>{let gain=0;const done=eventDuelsDone();for(const event of EVENTS)for(const prize of eventPrizes(event,done))if(claimEventPrize(prize.id))gain+=prize.lamens;
      // 27/11/2026: evento completo libera os shinobis dele (Exame Chūnin → Iruka).
      for(const id of eventUnlocks(done))if(!sealedHeroes().has(id))sealForAccount(id);
      if(gain>0)setWallet(prev=>{const next={...prev,balance:prev.balance+gain};localStorage.setItem('sb_admin_wallet_v1',JSON.stringify(next));return next;});};
    grant();window.addEventListener('shinobi-account',grant);return ()=>window.removeEventListener('shinobi-account',grant);
  },[]);
  const accountTitle=earnedTitle(eventDuelsDone());
  const retryRun = () => eventDuel ? beginEventDuel(eventDuel,hero.id) : beginMission();
  const bagKey=currentPlannedItems.join('|');
  const pool=useMemo(()=>missionItemPool(unlocked,archived,bagKey?bagKey.split('|'):[]),[unlocked,archived,bagKey]);
  // Lamens por desempenho: credita UMA vez por run (guarda o runId já pago), na vitória ou na derrota.
  const creditedRun=useRef<number|null>(null);
  const [runReward,setRunReward]=useState<{runId:number;reward:LamenReward;rank:LocalRank}|null>(null);
  const runEnded=page==='game'&&(world.defeated||world.victory);
  const liveKills=useRef(world.kills);
  liveKills.current=world.kills;
  useEffect(()=>{
    if(!onlineRankingEnabled||(page!=='home'&&page!=='game'))return;
    let active=true,busy=false;
    setCloudBoard(undefined);
    const refresh=()=>{
      if(busy)return;
      busy=true;
      void onlineBoard({mode:'classic',size:1},page==='game'&&!runEnded?runTicket?.id:undefined,liveKills.current)
        .then(board=>{if(active)setCloudBoard(board);}).catch(()=>{}).finally(()=>{busy=false;});
    };
    refresh();
    const timer=window.setInterval(refresh,page==='game'?5000:30000);
    return ()=>{active=false;window.clearInterval(timer);};
  },[page,rankPlayer?.id,runTicket?.id,runEnded]);

  useEffect(()=>{
    if(!runEnded||creditedRun.current===runId)return;
    creditedRun.current=runId;
    if(world.defeated)playDefeat();else playMenu(); // Rodada 42 — fim de run: derrota toca "Grief and Sorrow"; vitória volta ao pool de menus.
    clearSavedRun();if(eventDuel)return;const reward=runLamens(world,mission);if(world.victory)markMapCompleted(mapId,mission);
    const {victory,zone,kills,elapsed,level,totalDamage}=world;
    const result = { heroId: hero.id, victory, zone, kills, elapsed, level, totalDamage };
    const finishedAt = Date.now();
    try {
      updateLeague(board => addLeagueMission(board, leagueIdentity, {
        ...result, map: mapId, difficulty: mission, finishedAt,
        build: { skills: world.skillLevels, items: world.items, pills: world.pills, allies: world.allies },
      }));
    } catch { /* A classificação não deve impedir o crédito de Lamens. */ }
    const request = rankRequest.current;
    void request.then(ticket => {
      if (!ticket) return;
      if (rankRequest.current===request) setRankStatus('sending');
      return submitRankResult(ticket.owner,ticket.id,{ ...result, map:mapId,difficulty:mission,finishedAt,
        build:{skills:world.skillLevels,items:world.items,pills:world.pills,allies:world.allies} }).then(status=>{if(rankRequest.current===request)setRankStatus(status);});
    });
    const rank=recordLocalRun(mapId,mission,result,finishedAt);
    setRunReward({runId,reward,rank});
    if(reward.total>0)setWallet(prev=>{const next={...prev,balance:prev.balance+reward.total};localStorage.setItem('sb_admin_wallet_v1',JSON.stringify(next));return next;});
  },[runEnded,runId,world,mission,mapId,hero.id,profile,eventDuel]);


  return <main className={`game-shell ${world.hagoromo?.stage?'in-hagoromo ':''}${settings.minimap?'':'hide-minimap'} ${settings.toasts?'':'hide-toasts'}`} style={{['--hud-scale' as string]:settings.hudScale,['--hud-opacity' as string]:settings.hudOpacity,['--minimap-scale' as string]:settings.minimapScale}}>
    <GameCanvas key={runId} eventDuel={page==='game'?eventDuel:undefined} heroId={page==='game'?hero.id:'naruto'} mission={page==='game'?mission:'Genin'} mapId={page==='game'?mapId:'folha'} resume={resumeRun} itemPool={pool} preparation={{permanent:levels,archivedSkills,planned,trained,priorityItems:priority}} enabled={page === 'game'} panel={gamePanel} paused={(gamePanel !== null && gamePanel!=='quickmap') || settingsOpen} onSnapshot={updateWorld} onPanel={changeGamePanel} getRankTicket={getRankTicket} debug={debugEnabled} />
    {page==='coop'? <CoopPage name={rankPlayer?.alias??profile.name} heroId={heroId} onBack={()=>changePage('home')}/> : page !== 'game' ? <div className={`home-shade hub-on-${page}`}>
      {/* Fundo ilustrado do hub: as 4 vilas (map-previews-v1) se alternam; marcos do próprio projeto em camadas. Só decoração. */}
      <div className="hub-backdrop" data-map={mapId} aria-hidden="true"><i className="hub-vila vila-folha"/><i className="hub-vila vila-areia"/><i className="hub-vila vila-pedra"/><i className="hub-vila vila-nevoa"/><i className="hub-marco marco-monumento"/><i className="hub-marco marco-estatua-a"/><i className="hub-marco marco-estatua-b"/><i className="hub-marco marco-torii"/><i className="hub-vinheta"/></div>
      <header className="home-topbar"><button className="language-chip" aria-label="Início do ShinobiBonk" onClick={() => changePage('home')}>忍 <span>SHINOBIBONK</span></button><nav className="hub-nav"><button className={page === 'characters' || page === 'attacks' ? 'active' : ''} onClick={() => changePage('characters')}>Shinobis</button><button className={page === 'passives' ? 'active' : ''} onClick={() => changePage('passives')}>Passivas Shinobi</button><button className={page === 'items' ? 'active' : ''} onClick={() => changePage('items')}>Itens</button><button className={page === 'bag' ? 'active' : ''} onClick={() => changePage('bag')}>Arsenal de Missão</button><button className={page==='tactics'?'active':''} onClick={()=>changePage('tactics')}>Táticas de Missão</button><button className={page==='events'?'active':''} onClick={()=>changePage('events')}>Eventos</button><button className={page==='league'?'active':''} onClick={()=>openLeague({tab:'ranking'})}>Ranking</button>{page==='home'&&<><button onClick={() => setSettingsOpen(true)}>⚙ Configurações</button>{musicBlocked&&settings.volume>0&&settings.musicVolume>0&&<button type="button" onClick={()=>setMusicBlocked(false)}>♫ Ativar música</button>}</>}</nav><div className="account-area"><button type="button" className="button archive-button" onClick={()=>changePage('archive')}>Arquivo Shinobi</button><div className="lamen-wallet account-lamens"><span aria-hidden="true">🍜</span><span><small>Lamens <span>disponíveis</span></small><b>{lamens.toLocaleString('pt-BR')}</b></span></div><div className="account-badge"><button type="button" className="account-avatar profile-avatar-button" aria-label="Personalizar avatar e moldura" onClick={()=>setPortraitPicker(true)}><Portrait id={accountPortrait.avatar} frame={accountPortrait.frame}/></button><span><b>{rankPlayer?.alias??displayName}</b>{accountTitle&&<small className="account-title" title="Título da Prova Chūnin">{accountTitle}</small>}</span></div><button className="button account-button" onClick={() => setModal(true)}>{profile.signedIn ? 'Minha conta' : 'Entrar / Criar conta'}</button></div></header>
      <section className="hub-body">
        {page === 'home' && <div className="hub-home"><section className="home-left"><div className="game-logo"><span className="logo-mark">忍</span><div>SHINOBI<span>BONK</span><small>UM SURVIVOR NINJA</small></div></div><p className="eyebrow">SUA JORNADA NINJA COMEÇA AQUI</p><h1>Monte sua equipe.<br /><em>Enfrente as hordas.</em></h1><p className="home-copy">Escolha um shinobi, conheça suas técnicas e prepare uma build antes de entrar na missão.</p><div className="home-actions"><button className="button primary-button" onClick={playEntry}><span className="button-icon">▶</span><span><b>{profile.signedIn ? 'Iniciar Missão' : 'Jogar como convidado'}</b><small>{profile.signedIn ? 'Escolha o mapa e a dificuldade' : profile.name + ' · escolha seu shinobi'}</small></span></button>{EVENTS.map(event=>{const progress=eventProgress(event,eventDuelsDone());return <button key={event.id} type="button" className="button event-button home-event-card" onClick={() => changePage('events')}><span className="button-icon" aria-hidden="true">🏆</span><span><b>Evento · {event.title}</b><small>{progress.complete?'Concluído':progress.finished+'/'+progress.total+' duelos vencidos'} · Abrir evento →</small></span></button>;})}{coopAvailable&&<button type="button" className="button secondary-button" onClick={()=>changePage('coop')}><span className="button-icon" aria-hidden="true">忍</span><span><b>Cooperativo</b><small>Criar sala ou entrar por código</small></span></button>}<button className="button secondary-button" onClick={() => changePage('characters')}><span className="button-icon">🥷</span><span><b>Escolher shinobi</b><small>{hero.name} · {hero.village}</small></span></button><button type="button" className="button secondary-button" onClick={()=>changePage('guide')}><span className="button-icon" aria-hidden="true">📖</span><span><b>Guia do jogo</b><small>Controles, eventos, NPCs e glossário</small></span></button>{savedRun&&HERO_BY_ID[savedRun.heroId]&&<button className="button primary-button resume-button" onClick={() => { captureGamePointer();startRun(familyOf(savedRun.heroId));setHeroId(savedRun.heroId); setMapIdState(savedRun.mapId); setMission(savedRun.mission); setEventDuel(savedRun.eventDuel); setResumeRun(savedRun); armRankedRun(savedRun.heroId,savedRun.mapId,savedRun.mission,savedRun); setWorld(emptySnapshot); setGamePanel(null); setRunId(n=>n+1); setPage('game'); }}><span className="button-icon">⏯</span><span><b>Continuar missão salva</b><small>{HERO_BY_ID[savedRun.heroId].name} · {MAP_BY_ID[savedRun.mapId]?.name} · {savedRun.mission} · {Math.max(0,Math.ceil((600-savedRun.elapsed)/60))} min restantes · nível {savedRun.level}</small></span></button>}</div><div className="mode-cards"><article><span>📋</span><div><b>Build preparada</b><small>{planned.length} ataques planejados</small></div><button onClick={() => changePage('build')}>Abrir plano →</button></article></div><div className="hub-vilas-tira" aria-hidden="true"><span className="vila-folha"><i/>Folha</span><span className="vila-areia"><i/>Areia</span><span className="vila-pedra"><i/>Pedra</span><span className="vila-nevoa"><i/>Névoa</span></div></section>{onlineRankingEnabled ? <OnlineLeagueHome board={cloudBoard} player={rankPlayer} open={openLeague}/>:<LeagueHome board={league} profileId={profile.id} open={openLeague}/>}</div>}

        {page === 'guide' && <GameGuide keys={settings.keys} onBack={()=>changePage('home')}/>}
        {page === 'league' && (onlineRankingEnabled ? <OnlineLeagueScreen start={leagueStart} player={rankPlayer} onBack={()=>changePage('home')}/> : <LeagueScreen ownTitle={accountTitle} board={league} profileId={profile.id} start={leagueStart} onBack={() => changePage('home')} act={updateLeague}/>)}
        {page === 'characters' && <div className="hub-page"><div className="page-heading"><div><p className="eyebrow">ELENCO JOGÁVEL</p><h1>Escolha seu <em>shinobi</em></h1></div><button className="button secondary-button" onClick={() => changePage('attacks')}>Ver todos os ataques →</button></div><div className="character-layout"><CharacterSelect selectedId={hero.id} onSelect={(id) => { setHeroId(id); localStorage.setItem('sb_hero', id); }}/><article className="detail-panel"><div className={`detail-title ${isHeroPlayable(hero.id)?'':'detail-locked'}`}><span className="detail-portrait"><CardPortrait id={hero.id} decorative={!isHeroPlayable(hero.id)} fullBody/></span><div><p className="eyebrow">{hero.village}</p><h2>{isHeroPlayable(hero.id)?hero.name:comingSoon(hero.id)?'Em breve':hero.id==='iruka'?'Liberado pelo Exame Chūnin':'Liberado com missão'}</h2>{isHeroPlayable(hero.id)&&<CharacterTags id={hero.id}/>}</div>{isHeroPlayable(hero.id)&&<div className="base-stats">{(()=>{const b=calculateStats(hero.id,1);return [[b.maxHp,'HP base'],[b.damage,'Dano base'],[b.armor,'Armadura'],[b.moveSpeed,'Movimento / s'],[Math.round(b.crit*100)+'%','Chance crítica'],[b.regen,'Regeneração / s']].map(([value,label])=><div key={label}><small>{label}</small><b>{typeof value==='number'?value.toLocaleString('pt-BR',{maximumFractionDigits:1}):value}</b></div>);})()}</div>}</div>{!isHeroPlayable(hero.id)&&<div className="detail-mission"><MissionCard id={hero.id} anonymous/></div>}{isHeroPlayable(hero.id)&&<><div className="detail-actions"><button className="button secondary-button" onClick={() => changePage('attacks')}>Ataques do shinobi</button><button className="button primary-button" onClick={()=>changePage('build')}>Planejar missão →</button></div><div className="passive-box"><small>PASSIVA EXCLUSIVA</small><p>{hero.passive}</p></div><small>Ficha base no nível 1. Passiva natural incluída; compras e itens somam durante a missão.</small><h3>Kit · técnicas automáticas (liberadas por nível do personagem)</h3><div className="skill-chips">{hero.techniques.map((tech, i) => <span key={tech.name} title={`Liberada a partir do nível ${tech.unlockLevel}`}><SkillIcon heroId={hero.id} index={i} name={tech.name}/>{tech.name}<small className="kit-level">Nv. {tech.unlockLevel}</small></span>)}</div><div className="passive-box ultimate-box"><small>ULTIMATE NATURAL · R</small><p><SkillIcon heroId={hero.id} name={hero.ultimate}/>{hero.ultimate}</p><small>Dano total, Taijutsu, Ninjutsu, Genjutsu, bônus elementais, críticos e efeitos condicionais válidos. {isProjectileUltimate(hero.id)?'Recebe quantidade, velocidade e ricochete de projéteis.':'Ataque em área.'}</small></div></>}</article></div></div>}

        {page === 'attacks' && <div className="hub-page"><div className="page-heading"><div><p className="eyebrow">GOLPES DE {hero.name.toUpperCase()}</p><h1>Biblioteca de <em>ataques</em></h1><p className="home-copy">Os quatro ataques do kit aparecem conforme o nível. Habilidades comuns disparam automaticamente.</p></div><button className="button secondary-button" onClick={() => changePage('characters')}>← Voltar ao shinobi</button></div><PoolFilters value={attackFilters} onChange={setAttackFilters} facets={{school:attackList.map(t=>t.school),element:attackList.map(t=>t.element),shape:attackList.map(t=>t.shape)}}/><div className="attack-grid">{attackList.filter(t=>matchesSearch(t.name,attackFilters.search)&&(!attackFilters.school||t.school===attackFilters.school)&&(!attackFilters.element||t.element===attackFilters.element)&&(!attackFilters.shape||t.shape===attackFilters.shape)).map((attack, i) => <article className="attack-card" key={`${attack.name}-${i}`}><SkillIcon heroId={hero.id} index={i<4?i:4} name={attack.name}/><div><small>{attack.source} · {attack.level}</small><h3>{attack.name}</h3><p>{attack.setup?techniqueDetail(attack):<>{attack.school} · {attack.element} · Alcance inicial {attack.range} m · Recarga {attack.cooldown} s. {techniqueStatusText(attack)}{attack.school==='Ninjutsu'&&attack.element==='Sábio'?' Linha Senjutsu (modo sábio).':''}</>}</p><div className="attack-tags"><span>{attack.setup?'Setup (buff)':attack.shape}</span><span>Automática</span></div></div><button className={`star-button ${planned.includes(attack.name) ? 'marked' : ''}`} title="Planejar ataque" onClick={() => togglePlanned(attack.name)}>{planned.includes(attack.name) ? '★' : '☆'}</button></article>)}</div></div>}

        {page === 'build' && <div className="hub-page planner-page"><div className="page-heading"><h1>Plano de missão <em>{hero.name}</em></h1><button className="button primary-button" onClick={missionSelect}>Escolher missão →</button></div><BuildPlanner key={hero.id} hero={hero} unlocked={unlocked} planned={planned} togglePlanned={togglePlanned} archivedItems={archived} archiveItemLimit={homeCap.total} toggleArchivedItem={toggleArchived} arsenalControls={arsenalControls} archivedSkills={archivedSkills} archiveLimit={archiveLimit} trainingSlots={trainingSlots} trained={trained} trainTechnique={trainTechnique} toggleSkill={toggleSkill} fusionPlan={fusionPlan} addFusionPair={addFusionPair} removeFusionPair={removeFusionPair} tactics={tactics} saveTactic={saveTactic} applyTactic={applyTactic} deleteTactic={deleteTactic} updateTactic={updateTactic}/></div>}

    {page==='passives'&&<div className="hub-page"><div className="page-heading"><div><p className="eyebrow">TREINAMENTO PERMANENTE · ADMIN LOCAL</p><h1>Passivas <em>Shinobi</em></h1><p className="home-copy">Compras aplicadas na próxima missão. Reset de conta apaga o progresso local.</p></div></div><HubHud lamens={lamens} levels={levels} poolCount={pool.length} home={archived.length} capacity={homeCap.total}/>{PASSIVE_SECTIONS.map(section=><section className="passive-section" key={section.id}><h2 className="passive-section-title">{section.id} <small>{section.subtitle}</small></h2><div className="passive-grid">{PASSIVES.filter(p=>p.section===section.id).map(def=>{const {name,buff,max,icon}=def,level=levels[name]||0,cost=passiveCost(def,level),art=items.find(i=>i.id===icon);return <article className="passive-card" key={name}><div className="passive-art">{art&&<ItemIcon name={art.name}/>}<b>{level>=max?'MÁX.':`Nv. ${level}/${max}`}</b></div><h3>{name}</h3><p>{buff}</p>{name==='Treinamento com Jiraiya'&&<div className="jiraiya-slots" aria-label="Espaços do Treinamento com Jiraiya">{Array.from({length:4},(_,i)=>{const slot=jiraiyaSlots(levels)[i];return <span key={i} className={slot?slot.rarity==='Lendário'?'legendary':'rare':'empty'} title={slot?`${slot.rarity} · ${Math.round(slot.chance*100)}%`:'Espaço fechado'}>{slot?`${Math.round(slot.chance*100)}%`:'—'}</span>;})}</div>}{name==='Baú do Clã'&&<small className="passive-extra">Você tem {homeCap.total} vagas: {homeCap.fromChest} do Baú e {homeCap.fromUnlocks} pelos seus {unlockedCount} itens desbloqueados.</small>}<div className="level-pips">{Array.from({length:max},(_,i)=><i className={i<level?'filled':''} key={i}/>)}</div><button className="buy-passive" disabled={level>=max||lamens<cost} onClick={()=>{if(level>=max||!spendLamens(cost))return;updateLevels({...levels,[name]:level+1});}}>{level>=max?'Concluído':`Comprar · ${cost} Lamens`}</button></article>;})}</div></section>)}</div>}

        {page === 'items' && <div className="hub-page"><div className="page-heading"><div><p className="eyebrow">LOJA PRÉ-MISSÃO</p><h1>Arsenal <em>shinobi</em> · {items.length} itens</h1><p className="home-copy">Desbloqueie itens para o pool da missão; desbloquear nunca entrega o item diretamente. Para deixar itens em casa, use a Arsenal de Missão.</p></div><button className="button secondary-button" onClick={() => changePage('bag')}>🎒 Arsenal de Missão →</button></div><HubHud lamens={lamens} levels={levels} poolCount={pool.length} home={archived.length} capacity={homeCap.total}/><PoolFilters value={itemFilters} onChange={setItemFilters} facets={{rarity:items.map(i=>i.rarity),school:['Taijutsu','Ninjutsu','Genjutsu'],element:items.map(itemElement),attribute:items.map(itemAttribute)}}/><div className="compact-grid">{items.filter(i=>matchesSearch(i.name+' '+i.description,itemFilters.search)&&(!itemFilters.rarity||i.rarity===itemFilters.rarity)&&(!itemFilters.school||itemSchools(i).includes(itemFilters.school))&&(!itemFilters.element||itemElement(i)===itemFilters.element)&&(!itemFilters.attribute||itemAttribute(i)===itemFilters.attribute)).map((item) => { const owned = item.rarity==='Comum'||unlocked.includes(item.id); return <CompactItemCard key={item.id} item={item} className="shop-card" status={!owned?'Bloqueado':archived.includes(item.id)?'Em casa':'No pool'}><button className="compact-buy" disabled={owned || lamens < item.cost} onClick={() => buyItem(item)}>{owned ? '✓ Desbloqueado' : `Desbloquear · ${item.cost} 🍜`}</button></CompactItemCard>; })}</div><div className="prototype-note">Conta Administrador local: crédito inicial de 999.999 Lamens para testes. Compras e saldo ficam neste navegador. Preços provisórios; Reset de conta apaga o progresso local.</div></div>}

        {(page === 'bag'||page==='archive') && <div className="hub-page"><div className="page-heading"><div><p className="eyebrow">PREPARAÇÃO DA MOCHILA</p><h1>{page==='archive'?'Arquivo Shinobi':'Arsenal de Missão'}</h1><p className="home-copy">{hero.name} · predefinições de itens</p></div><button className="button secondary-button" onClick={()=>changePage('characters')}>Trocar shinobi</button></div><HubHud lamens={lamens} levels={levels} poolCount={pool.length} home={archived.length} capacity={homeCap.total}/><MissionBag key={page+hero.id} heroId={heroId} arsenalControls={arsenalControls} showArchive={page==='archive'} plannedItems={currentPlannedItems} unlocked={unlocked} home={archived} capacity={homeCap.total} fromUnlocks={homeCap.fromUnlocks} priority={priority} prioritySlots={prioritySlots(levels)} presets={presets} onToggleHome={toggleArchived} onTogglePriority={togglePriority} onPresets={updatePresets} onApply={applyPreset}/></div>}

        {page === 'tactics' && <div className="hub-page">
          <div className="page-heading"><div><h1>Táticas de Missão</h1><p className="home-copy">{hero.name}</p></div><button className="button secondary-button" onClick={()=>changePage('characters')}>Trocar shinobi</button><button className="button primary-button" onClick={()=>changePage('build')}>Editar plano</button></div>
          <MissionTactics key={hero.id} heroName={hero.name} tactics={tactics} saveTactic={saveTactic} applyTactic={applyTactic} deleteTactic={deleteTactic} updateTactic={updateTactic}/>
        </div>}
        {page === 'events' && <EventsPage heroId={hero.id} onPlay={beginEventDuel} onBack={() => changePage('home')}/>}
        {page === 'missions' && <MapSelect heroId={hero.id} mapId={mapId} onMap={setMapId} mission={mission} onMission={setMission} planned={planned} tactics={tactics} onApplyTactic={applyTactic} arsenalControls={arsenalControls} onStart={beginMission} onBack={() => changePage('build')} onChangeHero={() => changePage('characters')} onEditPlan={() => changePage('build')} onBag={() => changePage('bag')} />}
      </section>
      {page !== 'home' && <footer className="home-footer"><button onClick={() => changePage('home')}>← HUB INICIAL</button><span>SHINOBIBONK · PROTÓTIPO EM DESENVOLVIMENTO · {hero.name.toUpperCase()}</span></footer>}
    </div> : <><WeatherOverlay event={world.weatherEvent} golden={world.weatherGold}/><div className="run-hud"><header className="game-topbar"><div className="topbar-block topbar-mission"><span className="game-mission">{`MISSÃO ${mission.toUpperCase()} · ${hero.name.toUpperCase()}`}</span><span className="run-weather">{world.weather}{world.weatherRemaining!==undefined&&<b className="climate-clock"> · {world.weatherRemaining} s</b>} · {world.phase==='exit'?'Portal de saída':world.phase==='arena'?'Arena da Bijū':'Zona '+world.zone+'/3'}</span></div><div className="topbar-block topbar-clock">{(world.overtime??0)>0?<span className="run-clock final-swarm-clock" title="FINAL SWARM: tempo sobrevivido depois que o relógio zerou" style={{color:'#ff5a5a',fontWeight:800}}>☠ FINAL SWARM +{Math.floor((world.overtime??0)/60)}:{String(Math.floor((world.overtime??0)%60)).padStart(2,'0')}</span>:<span className="run-clock">⏱ {Math.floor(world.remaining/60)}:{String(Math.floor(world.remaining%60)).padStart(2,'0')}</span>}</div><div className="topbar-block topbar-resources"><span className="run-weapons" title={world.kills.toLocaleString('pt-BR')+' abates na missão'}>{compactNumber(world.kills)} abates</span><span className="run-wallet" title={`${Math.round(world.runMoney).toLocaleString('pt-BR')} Ryu`}>🪙 {compactNumber(world.runMoney)} Ryu</span><span className="run-weapons" title={`${world.kunai} Kunai · ${world.shuriken} Shuriken`}>🗡 {world.kunai} · 🌀 {world.shuriken}</span></div><div className="run-prices" aria-label="Preços atuais da missão"><span>Kunai <b>{compactNumber(world.weaponCost)}</b></span><span>Shuriken <b>{compactNumber(world.weaponCost)}</b></span><span>Mercador <b>{world.merchantRerollCost==null?'…':compactNumber(world.merchantRerollCost)}</b></span><span>Roleta <b>{world.tsunadeSpinCost==null?'…':compactNumber(world.tsunadeSpinCost)}</b></span><small>Ryu</small></div></header><div className="run-status"><section className="game-level"><HeroPortrait id={hero.id} level={world.level}/><span className="level-seal" aria-hidden="true" data-digits={levelSealText(world.level).digits}>{levelSealText(world.level).text}</span><b data-len={hero.name.length>18?'long':undefined}>🥷 {hero.name}</b>{/* 02/12/2026 — usuário: "Precisa mostrar no hud quantos itens de reviver temos, ao lado do nome do personagem" */}<span className={`hud-revives${(world.revives?.big??0)+(world.revives?.small??0)?'':' empty'}`} title={`Revives restantes: ${world.revives?.big??0} com 60% do HP (Chakra de Hagoromo) e ${world.revives?.small??0} com 35% (Células de Hashirama)`} aria-label={`Revives restantes: ${(world.revives?.big??0)+(world.revives?.small??0)}`}>💫 ×{(world.revives?.big??0)+(world.revives?.small??0)}</span><strong>NÍVEL {world.level} · {formAt(hero.id,world.level).name}</strong><div className="hp-track"><i style={{width:`${Math.max(0,world.hp/world.maxHp*100)}%`}} /></div><small>❤️ {Math.ceil(world.hp).toLocaleString('pt-BR')} / {Math.ceil(world.maxHp).toLocaleString('pt-BR')}{world.protection&&<span className="run-protection" title={world.protection==='debug'?'Invulnerabilidade do modo debug':'Invulnerabilidade temporária'}>🛡 {world.protection==='debug'?'Debug':'Protegido'}</span>}</small><div className="xp-track"><i style={{width:`${Math.min(100,world.xp/Math.max(1,world.xpNext)*100)}%`,minWidth:world.xp>0?2:0}} /></div><small className="xp-counter">XP {world.xp.toLocaleString('pt-BR')} / {world.xpNext.toLocaleString('pt-BR')}</small><SageToolSlots tools={world.hagoromo?.tools??[]} levels={world.hagoromo?.levels}/></section>
      <AllyCards synergies={world.synergies} allies={world.allies} affinity={world.affinity} slots={world.stats.supportSlots} charge={world.allyCharge} level={world.level} stats={world.stats}/>
      </div></div>
      <div className={`minimap${world.weatherEvent==='mist'?' mist-map':''}`} aria-label="Minimapa" title="Segure Tab para o mapa rápido · M para o mapa completo"><div className="map-grid"/><span className="map-player"><MapPlayerIcon heading={world.player.heading}/></span><MinimapMarkers world={world}/><EnemyDots enemies={world.enemies} project={(x,z)=>{const dx=(x-world.player.x)*1.55,dy=(z-world.player.z)*1.55,r=Math.hypot(dx,dy),k=r>45?45/r:1;return [50+dx*k,50+dy*k];}}/></div><div className="minimap-caption" aria-hidden="true"><kbd>Tab</kbd> rápido · <kbd>M</kbd> mapa</div>{page==='game'&&<RouteHud world={world}/>}{page==='game'&&world.youth?.run&&<YouthBanner run={world.youth.run}/>}
      <div className="skill-dock">
      <section className="vitamin-row" aria-label="Pílulas e vitaminas">{Object.entries(world.pills).map(([name,count])=><div className="inv-icon pill-icon" title={(()=>{const next=pillStatText(pillStatPreview(name,world.stats,hero.id,pillLevelsGained(name,count,world.stats.extra.pillCap??0)));return `${name} · Nv. ${count} · ${pillEffectText(name,count+(world.pillQuality?.[name]||0))}${next?' · Próximo nível: '+next:' · Nível máximo'}`;})()} key={name}><ItemIcon name={name}/><small>{count}</small></div>)}{Array.from({length:Math.max(0,PILL_SLOTS-Object.keys(world.pills).length)},(_,i)=><div className="inv-icon pill-slot-empty" title="Espaço livre para outro tipo de pílula" key={i}>+</div>)}</section>
      <section className="ability-bar" aria-label="Habilidades automáticas">{[...Object.keys(world.skillLevels),...Array.from({length:Math.max(0,4-Object.keys(world.skillLevels).length)},(_,i)=>'Espaço '+(Object.keys(world.skillLevels).length+i+1))].map((skill,i)=><button key={skill} className={`${world.skillLevels[skill]?'learned':'unlearned'}${world.setups.some(s=>s.name===skill)?' setup-on':''}`} title={`${skill} · ${world.skillLevels[skill]?'Nv. '+world.skillLevels[skill]:i===3&&!world.permanent['Quarta técnica']?'Desbloqueie Quarta técnica nas Passivas Shinobi':'Aprenda no level-up'}${(()=>{const tech=world.techniques.find(x=>x.name===skill);return tech&&world.skillLevels[skill]?' — '+levelScaleText(tech,world.skillLevels[skill],world.skillGrowth[skill]??NO_GROWTH)+' — '+techniqueDetail(tech,world.skillGrowth[skill]??NO_GROWTH,world.stats.sage>0||world.setups.some(s=>world.techniques.find(x=>x.name===s.name)?.setup?.sage),world.techniques.some(x=>x.setup?.sage&&world.skillLevels[x.name])):'';})()}`}><SkillIcon heroId={hero.id} index={i} name={skill}/><SkillTimer timer={world.skillTimers?.[skill]}/><small>{i+1} · {world.skillLevels[skill]?'Nv. '+world.skillLevels[skill]:'—'}{(()=>{const active=world.setups.find(s=>s.name===skill);return active?' · '+Math.ceil(active.remaining)+' s':'';})()}</small></button>)}<button className={`ultimate ${world.autoUlt?'auto-enabled':''}`} aria-label={hero.ultimate+(world.chakra>=100?' · Pronta':' · Carregando')} onClick={()=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'r'}))}><span className="ultimate-charge" aria-hidden="true" style={{'--charge':Math.min(100,Math.max(0,world.chakra))+'%'} as React.CSSProperties}/><SkillIcon heroId={hero.id} index={4} name={hero.ultimate}/><small>R</small><span className="ultimate-auto-mark" title="Alternar Ultimate automática" onClick={(event)=>{event.stopPropagation();window.dispatchEvent(new Event('shinobi-toggle-auto-ult'));}}>{world.autoUlt?'AUTO':'MANUAL'}</span></button>{world.hagoromo&&<HagoromoButton keys={world.hagoromo.keys} progress={world.hagoromo.progress} need={world.hagoromo.need} active={world.hagoromo.active} recharge={world.hagoromo.recharge} keyLabel={keyName(settings.keys.hagoromo)}/>}</section>
      </div>
      <InventoryCorner items={world.items}/>{page==='game'&&<LiveSeason board={cloudBoard} kills={world.kills} streak={world.killStreak??0} online={onlineRankingEnabled}/>}<div className="runtime-readout">{settings.showFps&&<>{world.fps} FPS <i/></>}Zona {world.zone} <i/> {world.visibleEnemyCount} na câmera · {world.enemyCount} vivos</div>{world.interaction&&<div className="world-interaction">{world.interaction.key&&<kbd>{world.interaction.key}</kbd>}<span><b>{world.interaction.name}</b><small>{world.interaction.description}</small></span></div>}{world.hagoromo?.stage&&<HagoromoStatus stage={world.hagoromo.stage} boss={world.boss}/>}<BossBars bars={world.bossBars??[]}/>{world.totem&&!world.hagoromo?.active&&<div className="guardian-banner" style={{top:110,background:'#4a2a12ea',borderColor:'#ffb34d'}}>🍥 Naruto Totem · {world.totem.hp}/{world.totem.maxHp} HP · some em {Math.ceil(world.totem.remaining)} s</div>}{world.defenseProgress>0&&<div className="defense-progress">{world.defenseName??'Dominando chakra'} · {world.defenseProgress}%</div>}{world.toast&&<div className="world-toast">{world.toast}</div>}{page==='game'&&world.sealEscape&&<div className="seal-escape-banner" role="alert">💨 {world.sealEscape} ESCAPOU! <small>O selo falhou {SEAL_ATTEMPTS} vezes</small></div>}{page==='game'&&(world.overtime??0)>0&&(world.overtime??0)<5&&!world.defeated&&!world.victory&&<div className="final-swarm-banner" role="alert" style={{position:'absolute',top:'28%',left:'50%',transform:'translateX(-50%)',zIndex:40,pointerEvents:'none',textAlign:'center',color:'#ff4d4d',fontSize:'clamp(36px,7vw,84px)',fontWeight:900,letterSpacing:'.08em',textShadow:'0 0 18px #000,0 4px 0 #3a0000',opacity:Math.min(1,(5-(world.overtime??0))/1.5)}}>FINAL SWARM<small style={{display:'block',fontSize:'clamp(14px,2vw,22px)',color:'#ffd27a',letterSpacing:'.02em'}}>O tempo acabou · sobreviva! Dificuldade ×3 e subindo</small></div>}
      {(world.defeated||world.victory)&&page==='game'&&<RunSummary world={world} hero={hero} mission={mission} reward={runReward?.runId===runId?runReward.reward:null} onlineRankStatus={rankStatus} rank={runReward?.runId===runId?runReward.rank:null} onRetry={retryRun} onPrepare={missionSelect} onMenu={()=>{changeGamePanel(null);setPage(eventDuel?'events':'home');}}/>}
      {world.choice&&page==='game'&&world.choice.level===-7&&<AllyReplaceChoice onSheet={openRunSheet} heroId={hero.id} cards={world.choice.cards} allies={world.allies} affinity={world.affinity} slots={world.stats.supportSlots} allyBuff={world.stats.allyBuff}/>}
      {world.choice&&page==='game'&&world.choice.level<=-8&&<ItemTradeDialog onSheet={openRunSheet} choice={world.choice} money={world.runMoney}/>}
      {world.choice&&page==='game'&&world.choice.level===-6&&<SagesWorkshop world={world} heroId={hero.id} onSheet={openRunSheet}/>}
      {world.choice&&page==='game'&&(world.choice.level===-10||world.choice.level===-11||world.choice.level===-12||world.choice.level>-7&&world.choice.level!==-6)&&<div className="level-choice-backdrop"><section className={`level-choice cards-${Math.max(1,Math.min(4,world.choice.cards.length))}${world.choice.level>0?' level-up-choice':''}`}><div className="level-choice-title">{choiceNpc&&<aside className="choice-npc"><HeroPortrait id={choiceNpc}/></aside>}{world.choice.level<=0&&<small>{world.choice.level===-11?'TREINAMENTO DO HAGOROMO':world.choice.level===-12?'MANTER?':world.choice.level===-10?'ALTAR CONQUISTADO':world.choice.level===-6?'MONTE MYŌBOKU · FUKASAKU E SHIMA':world.choice.level===-3?'EBISU · TREINO DE ELITE':world.choice.level===-4?'IRUKA · AULA DA ACADEMIA':world.choice.level===-5?'IRUKA · PERGAMINHO LENDÁRIO':world.choice.level===-2?'TEUCHI · BARRACA ICHIRAKU':world.choice.level===-1?'ARSENAL DA TENTEN':world.choice.level===0?'SAQUE DA MISSÃO':'VOCÊ FICOU MAIS FORTE'}</small>}<h1>{world.choice.level===-11?'Escolha uma ferramenta do Sábio':world.choice.level===-12?'Trocar uma ferramenta':world.choice.level===-10?'Escolha uma bênção':world.choice.level===-6?'Fundir ou combinar técnicas':world.choice.level===-3?'Troque um atributo por outro':world.choice.level===-4?'Escolha uma aula':world.choice.level===-5?'Escolha 1 atributo lendário':world.choice.level===-2&&world.choice.cards.some(c=>c.id.startsWith('recall-'))?'Tente lembrar o planejado':world.choice.level===-2?'Esquecer pílula ou técnica':world.choice.level===-1?'Copiar um item da bolsa':world.choice.level===0?'Você encontrou itens!':`Nível ${world.choice.level}!`}</h1><p>{world.choice.level===-11?'Fica até o fim da missão (no máximo 3). X: nenhuma.':world.choice.level===-12?'Você já tem 3. Clique na nova para dispensá-la ou numa que você já tem para trocá-la. X dispensa a nova.':world.choice.level===-10?'Escolha um atributo para aprimorar nesta missão.':world.choice.level===-6?(world.choice.cards.length?'Escolha duas técnicas no nível máximo para liberar um espaço.':'Evolua duas técnicas de ataque até o nível máximo para usar a oficina dos Sapos Sábios.'):world.choice.level===-3?'Cada carta mostra o ganho e o custo: você perde 10% a mais do que ganha, em outro atributo da ficha (P). X sai sem gastar o Ebisu.':world.choice.level===-4?'Uma lição grátis, um pergaminho lendário com custo ou o próprio Iruka como ajudante. X sai sem gastar a aula.':world.choice.level===-5?'Cada atributo vem no valor máximo; o custo de 20% aparece na carta antes de confirmar. X volta às aulas.':world.choice.level===-2&&!world.choice.cards.length?'Por aqui ainda não há pílulas ou técnicas que possam ser esquecidas.':world.choice.level===-2&&world.choice.cards.some(c=>c.id.startsWith('recall-'))?'Escolha 1 técnica para aprender (as planejadas aparecem com 50% a mais de chance). X sai e guarda esta oferta até o fim da zona.':world.choice.level===-2?`Você tem ${compactNumber(world.runMoney)} Ryu. Pague para esquecer quantas vezes quiser; a sua última técnica não pode ser esquecida.`:world.choice.level===-1?'Escolha um item que você já carrega para ganhar mais uma cópia (respeita o limite do item).':world.choice.level===0?`Sorte ${world.luck} · escolha um item`: 'Escolha uma recompensa'}</p></div><div className={`level-choice-cards ${world.choice.cards.length>4?'many-cards':''}`} style={{gridTemplateColumns:`repeat(${Math.max(1,Math.min(4,world.choice.cards.length))},minmax(0,1fr))`}}>{world.choice.cards.map((card,index)=><button className={`${world.choices.banning&&(card.kind==='skill'||card.kind==='pill')?'ban-target':''} ${planned.includes(card.name)?'planned-choice':''} level-choice-card rarity-${card.rarity.toLowerCase()}`} key={card.id} disabled={Boolean(card.disabled)||world.choices.banning&&card.kind!=='skill'&&card.kind!=='pill'} title={card.disabled} style={card.disabled?{opacity:.5,cursor:'not-allowed',filter:'grayscale(.7)'}:undefined} onClick={event=>window.dispatchEvent(new CustomEvent('shinobi-choose',{detail:{offer:card,clickCount:event.detail}}))}><div className="choice-art"><small>{card.rarity}</small><b>{card.disabled?'INDISPONÍVEL':world.choice?.level===-3?'TROCA':world.choice?.level===-4?'AULA':world.choice?.level===-5?'LENDÁRIO':world.choice?.level===-2?'ICHIRAKU':world.choice?.level===-1?'CÓPIA':(card.kind==='skill'&&world.skillLevels[card.name]||card.kind==='pill'&&world.pills[card.name])?'MELHORIA':'NOVA'}</b>{card.id==='iruka-ally'?<span className="choice-ally-portrait"><CardPortrait id="iruka" decorative fullBody/></span>:card.kind==='item'||card.kind==='pill'?<ItemIcon name={card.name}/>:card.kind==='skill'?<SkillIcon heroId={hero.id} index={hero.skills.indexOf(card.name)} name={card.name}/>:<span>{card.icon}</span>}{planned.includes(card.name)&&<em>{trained.includes(card.name)&&<strong>+15% de dano</strong>}Planejado{trained.includes(card.name)?' · Treinada':''}</em>}{world.choice!.level<=0&&card.kind==='skill'&&fusionNames.has(card.name)&&<em className="fusion-badge">⚗ Requisito de Fusão</em>}</div><div className="choice-copy"><h2>{card.name}</h2>
        {world.choice!.level>0
          ? <LevelRewardDetails card={card} world={world} heroId={hero.id} sageInfused={sageInfused} plannedPairs={fusionPlan} trained={trained.includes(card.name)}/>
          : <p><BuffText text={card.description}/></p>}
        {world.choice?.level===-2&&card.price!==undefined&&<span className="ichiraku-cost"><span aria-hidden="true">🪙</span> {card.price} Ryu</span>}{card.disabled&&<small className="affects-skills">Indisponível: {card.disabled}</small>}{card.kind==='item'&&ITEM_BY_NAME[card.name]&&<small className="affects-skills">{affectedTechniquesText(ITEM_BY_NAME[card.name],world.techniques.filter(t=>world.skillLevels[t.name]),sageInfused)}</small>}{card.kind==='pill'&&world.choice!.level<=0&&world.choice?.level!==-2&&<PillStatPreview title="Seu atributo" lines={pillStatPreview(card.name,world.stats,hero.id,pillLevelsGained(card.name,world.pills[card.name]||0,world.stats.extra.pillCap??0,card.rarity))}/>}{card.kind==='pill'&&world.choice?.level===-2&&<PillStatPreview title="Ao esquecer" lines={pillForgetPreview(card.name,world.stats,hero.id,(world.pills[card.name]||0)+(world.pillQuality?.[card.name]||0))}/>}{world.choice?.level===-2&&<span className="ichiraku-forget-action">{card.id==='ichiraku-recall'?'Lembrar':card.id.startsWith('recall-')?'Aprender':'Esquecer'}</span>}{index<9&&<kbd>[{index+1}]</kbd>}</div></button>)}</div>{world.choice.level===-10?null:world.choice.level<0?<div className="reward-actions"><button onClick={event=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'x',repeat:event.detail>1}))}>{world.choice.level===-6?'✕ Voltar à missão':world.choice.level===-3?'✕ Recusar (sem gastar o Ebisu)':world.choice.level===-4?'✕ Sair (sem gastar a aula)':world.choice.level===-5?'← Voltar às aulas':world.choice.level===-2?'✕ Sair da barraca':'✕ Cancelar (sem gastar o Arsenal)'} <kbd>X</kbd></button></div>:<div className="reward-actions"><button disabled={!world.choices.reroll} onClick={event=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'f',repeat:event.detail>1}))}>↻ Atualizar ({world.choices.reroll}) <kbd>F</kbd></button><button disabled={!world.choices.skip} onClick={event=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'x',repeat:event.detail>1}))}>» Pular ({world.choices.skip}) <kbd>X</kbd></button>{world.choice.cards.some(card=>card.kind==='skill'||card.kind==='pill')&&<button className={world.choices.banning?'banning':''} disabled={!world.choices.ban} onClick={event=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'z',repeat:event.detail>1}))}>⊗ {world.choices.banning?'Cancelar banimento':'Banir'} ({world.choices.ban}) <kbd>Z</kbd></button>}{Boolean(world.choice.sale)&&<button disabled={world.choices.banning} onClick={()=>tradeAction('sell')}>Vender recompensa · +{world.choice.sale} Ryu <kbd>V</kbd></button>}</div>}{world.choices.banning&&<p className="ban-instruction">Escolha uma técnica ou pílula para retirar das próximas ofertas.</p>}<div className="choice-sheet-row"><RunSheetButton onClick={openRunSheet}/></div>{world.choice.level<=0&&world.choice.cards.length>0&&<div className="choice-controls">Escolha clicando em uma carta ou use as teclas <b>1–{world.choice.cards.length}</b>. A partida está pausada.</div>}</section></div>}
      {world.youth?.panel&&page==='game'&&<YouthPanel challenge={world.youth.challenge}/>}
      {world.roulette&&page==='game'&&!world.defeated&&!world.victory&&<TsunadeRoulette view={world.roulette}/>}
      {world.sealing&&page==='game'&&<div className={`sealing-backdrop phase-${world.sealing.phase}`}><section className="sealing-modal"><div className="sealing-heading"><small>{world.sealing.account?'SHINOBI PARA SELAR':'MEGA ELITE DERROTADO'}</small><h1>{world.sealing.account?'Selamento de Conta':'Selamento Edo Tensei'}</h1><p>Você venceu <b>{world.sealing.target}</b>. O que fará?</p><p className="seal-odds">Tentativa {Math.min(SEAL_ATTEMPTS,(world.sealing.attempts??0)+1)}/{SEAL_ATTEMPTS} · {Math.round(captureChance(world.sealing.heroId)*100)}% de chance por tentativa · falhando {SEAL_ATTEMPTS} vezes, ele escapa</p></div><div className={`seal-stage phase-${world.sealing.phase}`}><div className="seal-scroll">巻</div><div className="seal-glyph">封</div><div className="seal-character" role="img" aria-label={world.sealing.target+' sendo selado'}><HeroPortrait id={world.sealing.heroId} level={world.level}/></div><div className="seal-orbit orbit-one"/><div className="seal-orbit orbit-two"/><div className="seal-energy"/></div><p className="seal-caption">{world.sealing.phase==='ready'?'O shinobi aguarda sua decisão':world.sealing.phase==='sealing'?'Os selos prendem o chakra do inimigo…':(world.sealing.account?'Selamento concluído · '+world.sealing.target+' está DESBLOQUEADO na sua conta':'Selamento concluído · '+world.sealing.target+' entrou na equipe')}</p>{world.sealing.phase==='ready'?<div className="seal-actions"><button className="button primary-button" onClick={()=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'e'}))}>{world.sealing.account?'E · Selar e desbloquear na conta':world.allies.length>=world.stats.supportSlots?`E · Selar e trocar um ajudante (${world.allies.length}/${world.stats.supportSlots})`:'E · Selar e recrutar'}</button><button className="button secondary-button" onClick={()=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'g'}))}>{world.sealing.account?'G · Deixar escapar':'G · Recusar e receber drop'}</button></div>:world.sealing.phase==='complete'&&<button className="button primary-button" onClick={()=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'enter'}))}>Continuar missão</button>}{world.sealing.phase!=='sealing'&&<div className="choice-sheet-row"><RunSheetButton onClick={openRunSheet}/></div>}<label className="seal-skip-setting"><input type="checkbox" checked={!settings.sealAnimation} onChange={(event)=>updateSettings({sealAnimation:!event.target.checked})}/> Selar direto nas próximas capturas (sem card/animação · muda em ⚙ Configurações)</label></section></div>}
      {gamePanel && <div className={`game-panel-backdrop${gamePanel==='quickmap'?' quickmap-backdrop':''}${gamePanel==='sheet'&&hasPendingChoice?' over-choice':''}`}><section className={`game-panel ${gamePanel==='sheet'||gamePanel==='pause'?'sheet-panel':''} ${gamePanel==='pause'?'pause-panel':''} ${gamePanel==='map'?'map-panel':''} ${gamePanel==='quickmap'?'quickmap-panel':''}`}><header><div><small>{gamePanel==='map'?'EXPLORAÇÃO COMPLETA':gamePanel==='quickmap'?'MAPA RÁPIDO':gamePanel==='pause'?'PAUSA · FICHA DO SHINOBI':'FICHA DO SHINOBI'}</small><h2>{gamePanel==='map'||gamePanel==='quickmap'?'Mapa da região':`${hero.name} · Nv. ${world.level}`}</h2></div><button onClick={()=>changeGamePanel(null)}>Fechar · Esc</button></header>
      {(gamePanel==='map'||gamePanel==='quickmap') ? <MapPanel world={world} quick={gamePanel==='quickmap'}/> : <RunSheet world={world} hero={hero} planned={planned} trained={trained} pool={pool} returningToChoice={gamePanel==='sheet'&&hasPendingChoice} onContinue={()=>changeGamePanel(null)} onMap={()=>changeGamePanel('map')}/> }
      {gamePanel==='pause'&&<footer className="pause-footer">
        <p className="pause-keys"><kbd>Esc</kbd> continuar · <kbd>WASD</kbd> mover · <kbd>Espaço</kbd> pular · <kbd>Shift</kbd> deslizar · <kbd>Mouse</kbd> girar/inclinar câmera · <kbd>Botão direito</kbd> fixar alvo · <kbd>Roda</kbd> zoom · <kbd>E</kbd> interagir · <kbd>R</kbd> Ultimate · <kbd>Y</kbd> Ultimate automática · <kbd>Tab</kbd> mapa rápido · <kbd>M</kbd> mapa grande · <kbd>P</kbd> ficha (também pausa) · <kbd>G</kbd> marcar ponto · <kbd>H</kbd> ocultar efeitos · <kbd>F</kbd>/<kbd>X</kbd>/<kbd>Z</kbd> atualizar/pular/banir no level-up</p>
        <div className="pause-actions">
          <button className="pause-danger" onClick={()=>{if(!confirmForfeit){setConfirmForfeit(true);return;}window.dispatchEvent(new CustomEvent('shinobi-forfeit'));changeGamePanel(null);}}>{confirmForfeit?'Realmente deseja desistir? Clique novamente':'Desistir'}</button>
          <button onClick={()=>{window.dispatchEvent(new CustomEvent('shinobi-save'));setGamePanel(null);setPage('home');}}>Salvar e sair</button>
          <button onClick={()=>{clearSavedRun();setResumeRun(null);retryRun();}}>Reiniciar</button>
          <button onClick={()=>changeGamePanel('map')}>Mapa grande</button>
          <button title="Tela cheia" onClick={()=>{void (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{});}}>⛶</button>
          <button onClick={()=>{window.dispatchEvent(new CustomEvent('shinobi-stuck'));setGamePanel(null);}}>Preso</button>
          <button onClick={()=>changeGamePanel('quickmap')}>Mapa</button>
          <button onClick={()=>{setConfirmForfeit(false);setSettingsOpen(true);}}>Configurações</button>
          <button onClick={()=>{const report=`ShinobiBonk · ${hero.name} · ${MAP_BY_ID[mapId].name} · ${mission} · nível ${world.level} · ${Math.floor(world.elapsed)} s · ${world.kills} abates · ${world.fps} FPS · ${navigator.userAgent}`;void navigator.clipboard?.writeText(report).then(()=>window.alert('Relatório copiado. Cole onde quiser relatar o problema.'),()=>window.alert(report));}}>🐞 Relatar</button>
        </div>
        <button className="pause-continue" onClick={()=>changeGamePanel(null)}>Continuar</button>
      </footer>}
      </section></div>}
      </>}
    {settingsOpen && <SettingsScreen onResetAccount={()=>setConfirmReset(true)} settings={settings} onChange={(next) => { setSettings(next); saveSettings(next); }} onClose={() => setSettingsOpen(false)} />}
    {confirmReset&&<div className="modal-backdrop account-reset-backdrop"><section className="account-modal" role="alertdialog" aria-label="Confirmar reset de conta"><h2>Reset de conta</h2><p>Todo o progresso desta conta será apagado. Shinobis, mapas, Lamens, builds, ranking local e missão salva voltarão ao estado inicial do jogo.</p><div className="reward-actions"><button onClick={()=>setConfirmReset(false)}>Cancelar</button><button className="reset-danger" onClick={resetAccount}>Confirmar reset de conta</button></div></section></div>}
    {portraitPicker&&<ProfilePortraitPicker initial={accountPortrait} onClose={()=>setPortraitPicker(false)} onSave={savePortrait}/>}
    {modal && <LocalAccountDialog profile={profile} close={() => setModal(false)} onCreate={setProfile} />}
  </main>;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
