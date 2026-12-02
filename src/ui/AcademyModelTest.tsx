import { useEffect, useState } from 'react';
import { captureGamePointer, GameCanvas, type GamePanel } from '../scene/GameCanvas';
import type { AcademyModelState } from '../scene/academyAppearance';

const MOTION: Record<string, string> = { Idle:'Repouso', Run:'Corrida', Jump:'Pulo', Dash:'Dash', Climb:'Escalada', Attack:'Golpe', Throw:'Arremesso', Seal:'Selos', Ultimate:'Ultimate', Hurt:'Dano', Defeat:'Queda', AttackRun:'Golpe em corrida', ThrowRun:'Arremesso em corrida', SealRun:'Selos em corrida' };

export function AcademyModelTest({ onBack }: { onBack: () => void }) {
  const [panel, setPanel] = useState<GamePanel>('pause');
  const [showModel, setShowModel] = useState(true);
  const [modelState, setModelState] = useState<AcademyModelState>('loading');
  const [view, setView] = useState<{fps:number;academyClip?:string}>({fps:0});

  useEffect(() => () => {
    if (document.pointerLockElement) document.exitPointerLock();
  }, []);

  const explore = () => {
    setPanel(null);
    captureGamePointer();
  };

  return <main className="game-shell academy-lab">
    <GameCanvas heroId="naruto" mission="Genin" mapId="folha" itemPool={[]}
      preparation={{ permanent: {}, archivedSkills: [] }} enabled paused={panel !== null}
      panel={panel} onSnapshot={snapshot => setView({fps:snapshot.fps,academyClip:snapshot.academyClip})} onPanel={setPanel}
      appearanceTest={{ showModel, onModelState: setModelState }}/>
    <aside className="academy-lab-status" aria-label="Informações do teste">
      <b>Konoha · Naruto Academia</b>
      <span>{modelState === 'ready' && showModel ? 'Modelo 3D · '+(MOTION[view.academyClip??'Idle']??'Repouso') : 'Sprite'} · {view.fps || '—'} FPS · Esc abre o menu</span>
    </aside>
    {panel !== null && <div className="academy-lab-overlay">
      <section className="academy-lab-card" aria-label="Mapa de teste 3D">
        <p className="eyebrow">KONOHA · TESTE DE ARTE</p>
        <h1>Naruto Academia</h1>
        <p>Explore a vila e compare os movimentos do modelo 3D com o sprite original.</p>
        <div className="academy-lab-choices" role="group" aria-label="Visual do personagem">
          <button type="button" className="button secondary-button" disabled={modelState !== 'ready'} aria-pressed={showModel && modelState === 'ready'} onClick={() => setShowModel(true)}>Modelo 3D</button>
          <button type="button" className="button secondary-button" aria-pressed={!showModel || modelState !== 'ready'} onClick={() => setShowModel(false)}>Sprite original</button>
        </div>
        {modelState !== 'ready' && <p role="status">{modelState === 'loading' ? 'Carregando a malha 3D…' : 'A malha 3D falhou ao carregar. Você pode explorar com o sprite.'}</p>}
        <p className="academy-lab-keys"><kbd>WASD</kbd> mover <kbd>Espaço</kbd> pular <kbd>Shift</kbd> deslizar <kbd>Mouse</kbd> girar <kbd>Roda</kbd> zoom</p>
        {showModel && modelState === 'ready' && <p className="academy-lab-keys"><kbd>1</kbd> golpe <kbd>2</kbd> arremesso <kbd>E</kbd> selos <kbd>R</kbd> ultimate <kbd>3</kbd> dano <kbd>4</kbd> queda</p>}
        <div className="academy-lab-choices">
          <button type="button" className="button primary-button" onClick={explore}>Explorar Konoha</button>
          <button type="button" className="button secondary-button" onClick={onBack}>Voltar ao início</button>
        </div>
      </section>
    </div>}
  </main>;
}
