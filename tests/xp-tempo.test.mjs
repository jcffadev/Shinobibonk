// 02/12/2026 — usuário: "a experiencia dos monstros também deve subir ao passar do tempo, para o leveling continuar progressivo, no
// final o que vai dizer se o personagem upa ou não é ele conseguir matar os monstros, que no late late game ficará mais dificil".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { XP_TIME, xpTimeScale, xpDropValue } from '../src/game/enemyTiers.ts';

test('XP do monstro cresce de forma composta com o tempo (antes linear)', () => {
  assert.deepEqual({ ...XP_TIME }, { after: 3, perMinute: .045 });
  assert.equal(xpTimeScale(0), 1); assert.equal(xpTimeScale(180), 1, 'sem ganho nos 3 primeiros minutos');
  const at = m => xpTimeScale(m * 60), linear = m => 1 + Math.max(0, m - 3) * .075;
  assert.ok(Math.abs(at(13) - 1.045 ** 10) < 1e-9);
  assert.ok(Math.abs(at(30) - linear(30)) / linear(30) < .2, 'até os 30 min fica perto do antigo (mortes iguais no simulador)');
  assert.ok(at(45) > linear(45) * 1.5 && at(60) > linear(60) * 2.2, 'no fim de jogo o XP segue subindo (45 min: ×6,4 contra ×4,2; 60 min: ×12,3 contra ×5,3)');
  for (let m = 4; m < 90; m++) assert.ok(at(m + 1) / at(m) > 1.04, 'cada minuto vale mais que o anterior');
  assert.ok(xpDropValue(10, 1, 1800) > xpDropValue(10, 1, 0) * 3, 'o abate usa a escala do tempo');
});

test('HUD mostra quantos revives restam, ao lado do nome (02/12/2026)', async () => {
  // Usuário: "Precisa mostrar no hud quantos itens de reviver temos, ao lado do nome do personagem ali no lado superior esquerdo".
  const fs = await import('node:fs');
  const canvas = fs.readFileSync('src/scene/GameCanvas.tsx', 'utf8'), main = fs.readFileSync('src/main.tsx', 'utf8');
  assert.ok(canvas.includes("revives:{big:Math.max(0,ex('revive60')-revives60),small:Math.max(0,ex('revive35')-revives35)},"), 'restantes = cópias − usados');
  assert.ok(main.includes('💫 ×{(world.revives?.big??0)+(world.revives?.small??0)}'), 'contador ao lado do nome');
  assert.ok(main.indexOf('hud-revives') > main.indexOf('🥷 {hero.name}</b>'), 'depois do nome');
});

test('marcas de alcance mais suaves, principalmente no modo H (02/12/2026)', async () => {
  // Usuário: "suavizar as marcas de onde está o alcance das habilidades do jogador principalmente quando apertarmos h".
  const fs = await import('node:fs');
  const areas = fs.readFileSync('src/scene/techniqueAreas.ts', 'utf8');
  assert.ok(areas.includes('float lineA=outline*(minimal>.5?.2:.45+.15*flash);'), 'contorno: H 20%, normal até 60%');
  assert.ok(areas.includes('float fillA=(minimal>.5?0.:(.05+.06*build+.14*flash)*(.45+.55*rim))*inside;'), 'preenchimento pela metade');
  assert.ok(areas.includes('float haloA=minimal>.5?0.:halo*.2;'));
  assert.ok(areas.includes('float width=max(minimal>.5?.035:.07,'), 'linha mais fina');
});
