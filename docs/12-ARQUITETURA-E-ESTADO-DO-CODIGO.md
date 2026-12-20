# Arquitetura e estado do código

`sb_rank.team_matches` armazena resultados cooperativos validados por um produtor confiável. A rotina de gravação é exclusiva do papel de serviço e fica fora da API Netlify pública. A consulta por tamanho e região tem uma classificação pessoal pelo melhor time do jogador. O aplicativo Windows em `desktop/` usa somente a origem HTTPS configurada na criação do pacote. [Homologação](development/RANKING-E-CLAS.md#homologação-do-ranking).

O save v1 da cena aceita campos opcionais para Guardião ativo, cartas de item abertas e instância de Hagoromo. No treino, o estado da arena guarda posição, fase, inimigos vivos e recompensas restantes. A origem e os pickups do mapa externo ficam no registro da campanha. A recriação de inimigos usa a criação normal da cena e restaura os atributos gravados. Saves legados que guardavam apenas nomes dos itens terminam a migração creditando esses itens uma única vez.

`water.ts` mantém um vetor reutilizável de ondas ativas, limitado às 16 mais recentes. A contribuição óptica do leito é calculada onde a mistura de profundidade deixa essa contribuição visível. `villageScenery.ts` agrupa a muralha de Suna por trecho e material e reúne as pedras da cascata.

`water.ts` calcula o vetor de corrente pela tangente do rio e conserva apenas triângulos com água ou na transição da margem. `terrainArt.ts` mistura o leito e o material da margem por vila. `villageFalls.ts` agrupa as lâminas curvas e sua espuma em uma malha por vila, com névoa e relógio da cena.

`villageNature` escolhe o estilo usando a vila e compartilha a malha instanciada por espécie e lote. O atlas `vilas-natureza-v3.webp` acrescenta quatro materiais em uma linha com bordas protegidas. As pontes em `villageScenery` são montadas em grupos por material.

Fachadas regionais usam `regionalFacade` com variações de Suna, Iwa e Kiri. As cúpulas usam perfil de revolução e os arcos usam geometria compartilhada durante a montagem. Os detalhes entram nos lotes espaciais do atlas, sem uma malha renderizada por janela.

Em `villageArchitecture.ts`, Konoha usa fachadas próprias para moradias e lojas. Portas, venezianas, vitrines e emblemas usam o atlas compartilhado e os lotes espaciais existentes. A superfície de escalada dos telhados e toldos vem dos triângulos da cobertura.

O cenário carrega vilas-natureza-v2.webp para os grupos instanciados de vegetação e rochas. As cores dos vértices dão profundidade às bases. Janelas laterais, toldos e lanternas integram os lotes de arquitetura existentes.

As presas de Kiba usam a vista oposta e inversão vertical no terceiro quadro. O Rendan de Naruto acrescenta um arco visual à altura durante a execução. A posição de combate continua sob controle da simulação.

`src/game/techniqueSheets.ts` associa família, nível da forma e nome ao arquivo e pivô. O controlador carrega as texturas da versão ativa, preserva o nome na fila e mantém a ação da versão enquanto a textura carrega. A seleção ocorre no ataque parado e respeita a prioridade dos selos, da corrida, do salto e do dash.

`src/game/castMotion.ts` associa a forma ao atlas de Ultimate e a técnica ao ritmo de execução. `playerMotion.ts` mantém o ritmo do golpe na fila e restaura o pivô ao sair da pose. `particleFx.ts` usa o conjunto de partículas já alocado. [Auditoria](development/COBERTURA-DE-VISTAS.md#revisão-por-técnica).

Em 02/12/2026, `hokageMountain.ts` passou a montar a malha fechada do monumento com relevo, textura e base ajustada ao terreno. `water.ts` fornece uma paleta e o shader da água, e `terrainArt.ts` mistura leito e margem. O HUD usa `countEnemiesInView` para o enquadramento e o comprimento de `enemyList` para o total. `hagoromoTraining.ts` concentra o saque e o reforço do desafio duplo. `combat.ts` dá pesos próprios à qualidade das cartas de técnica e pílula.

Em 02/12/2026, `playerMotion.ts` recebeu prioridade de corrida para o jogador em `GameCanvas.tsx`. `techniqueEffects.ts` conserva animadores de quadros ao usar o cache e usa a arte de invocação apenas nas técnicas correspondentes. `bijuuImpact.ts` reaproveita as medidas de cone, V e anel dos avisos de chefe. `missionNpcs.ts` obtém a altura da Oficina dos Sapos de `worldScale.ts`.

Atualizado em 11/11/2026 após leitura do código, `tsc -b`, `vite build` e `scripts/verify-rules.mjs`. Este é o inventário da base presente, não uma promessa de produto final.

## Mapa de arquivos

`movementInput.ts` controla a pressão e a soltura do Tab sem limpar o estado físico do movimento. `GameCanvas.tsx` encaminha o mouse para o mapa rápido pelo mesmo cursor virtual dos painéis, com a simulação ativa. `drops.ts` mantém as recompensas em células de chão e em um conjunto separado enquanto estão em trânsito. `GameCanvas.tsx` consulta células próximas para a coleta e as que cruzam o campo de visão para renderização. O relógio de simulação da coleta é separado do cronômetro da zona. `hagoromoVisual.ts` apresenta o selo de fase na clareira. `hagoromoTraining.ts` define as transições das ondas à recompensa. `missions.ts` calcula a armadura, o HP e o multiplicador de dano do Guardião e da Bijū.

`sageToolFx.ts` anima as ferramentas com malhas instanciadas, acionadas por eventos do GameCanvas. `fusionVisual.ts` resolve a animação pelo nome da receita e roda em `techniqueEffects.ts`, na prévia e em combate. `peinRikudoFx.ts` apresenta os seis corpos, com dois quadros por corpo e efeitos temporizados pelos eventos de `peinRikudo.ts`. `peinRikudoFx.ts` também controla a rotação visual das oito criaturas do Caminho Animal e reutiliza as texturas por quadro e orientação. A tecla H governa a visibilidade dos efeitos. [Auditoria de efeitos](24-AUDITORIA-DE-EFEITOS.md#arte-de-combate--01122026).

Em Konoha, `villageArchitecture.ts` registra a parede e o perfil de apoio separadamente. `villageRoof.ts` interpola a altura nas faces voltadas para cima das malhas prontas. `villageTraversal.ts` usa o mesmo apoio nos subpassos de caminhada e dash, e `collision.ts` diferencia o espaço de contato da escadaria do apoio dos pés. [Travessia da vila](01-CAMERA-MAPAS-EVENTOS.md#telhados-e-escadas-de-konoha--02122026).

`GameCanvas.tsx` mantém temporizadores separados para pulo, dash e recarga. `playerMotion.ts` prioriza a pose de dash durante a ação enquanto aplica a altura do salto. O guia do jogo informa o comando remapeável. `reviewedJutsuFx.ts` é chamado por `techniqueEffects.ts` e ajusta os modelos animados às dimensões usadas pelo combate. [Auditoria](24-AUDITORIA-DE-EFEITOS.md#revisão-dos-13-jutsus--02122026).

`targetFocus.ts` escolhe o alvo em distância horizontal e mede o contato dos projéteis no caminho percorrido a cada quadro. `GameCanvas.tsx` usa a mesma seleção no preparo, no lançamento e no ricochete. Cone e linha partem da posição do lançamento. O alcance e as áreas de cada técnica seguem as regras de combate.

`combat.ts` centraliza o dano por acerto em `techniqueHitDamage`, usado pela cena, pela ficha e pelo simulador. A cena resolve os bônus condicionais, o crítico e a defesa do alvo. [Auditoria de itens e dano](04-ITENS-HABILIDADES-ECONOMIA.md#dano-por-acerto-e-itens--24112026).

`src/game/susanoo.ts` descreve as nove versões com Susanoo e é compartilhado pelo pool, pela prévia, pela partida e por `bossCombat.ts`. `src/scene/susanooFx.ts` usa folhas de quatro fases para Madara, Itachi e Sasuke, com transição na janela do golpe. `TechniquePreview.tsx` usa o mesmo efeito para a Espada de Totsuka. `techniqueEffects.ts` forma e dissolve oito painéis para os espelhos de Haku. A revisão acrescenta Kakashi dos Dois Mangekyō na fábrica de versões. Sua ultimate segue a área de acerto no alvo. As técnicas antigas mantêm suas fórmulas. [Auditoria de efeitos](24-AUDITORIA-DE-EFEITOS.md).

`src/game/runningArt.ts` indexa as folhas de corrida por ID da versão jogável. `playerMotion` seleciona uma das cinco vistas e a primeira fileira da versão. A textura carrega no primeiro deslocamento. Ações específicas continuam nos atlas de combate e acrobacia.

**Atualização de 14/11/2026.** `cardinalWalkArt` fornece W/S, `lateralWalkArt` fornece A/D e as folhas direcionais fornecem as diagonais. `playerMotion` escolhe a vista e conserva a fase. O jogador, os Mega Elites e os ajudantes usam esse controlador e a base da câmera. `playerFocus.ts` calcula sobreposição, e `enemyRenderer.ts` separa as poucas entidades translúcidas em lotes. A seleção e a ficha compartilham o `CardPortrait`. O recorte de três quartos e a centralização pela silhueta foram atualizados em 15/11. [Cobertura das vistas](development/COBERTURA-DE-VISTAS.md).

`directionalArt.ts` registra as folhas por shinobi e nível da forma. Os 24 shinobis jogáveis têm caminhada com quatro quadros de frente e quatro de costas por forma, com espelhamento em X. A pose parada continua usando o sprite de `portraitRegion`, referência para a caminhada. Nas folhas que reúnem formas, `firstRow` aponta para o primeiro quadro de frente da dupla de fileiras. A textura é carregada e reutilizada por caminho durante a missão. `terrainArt.ts` define a cadeia de montanhas fora da área jogável e o céu em gradiente. `choiceCount` concentra o teto de quatro ofertas. A lista da roleta exclui pílulas dos novos giros.

O cadastro local fica em `localProfile.ts`. Os perfis e verificadores PBKDF2 ficam no navegador. Ao trocar de perfil, os dados `sb_*` ativos são arquivados e os do perfil escolhido passam a ser os dados ativos. A criação de conta promove o Guest sem trocar os dados ativos.

O fluxo de movimento usa `playerMotion.ts` para selecionar poses conforme o estado. `GameCanvas` suaviza o ângulo de caminhada sem reduzir o comprimento do vetor. No dash, o vetor capturado ao acionar Shift orienta deslocamento, fileira e espelho. `playerPose.ts` ajusta pernas e braços nos UVs da forma atual e mantém a câmera independente. `evolution.ts` aponta o Asuma para `public/assets/asuma-motion-v1.png`, folha original 4×4. A fila de recompensas fica em `GameCanvas.tsx` e aparece em `ItemTradeDialog.tsx`. O snapshot separa o total de inimigos (`enemyCount`) dos marcadores limitados do mapa (`enemies`).

`actionArt` aponta para os atlases de ações por forma. As folhas 4×4 de Itachi Akatsuki e das três versões de Madara combinam duas fileiras de técnicas e duas de acrobacias. Sasuke Rinnegan registra as folhas separadas em `sasukeWarArt.ts`. Seus golpes e conjurações usam as fileiras 0 e 1 para frente e costas em três quartos à direita e 2 e 3 para as duas vistas à esquerda. O atlas de corrida tem oito fileiras, com os dois rumos cardinais compartilhados e seis vistas laterais ou diagonais desenhadas. `playerMotion` também seleciona a segunda fileira pela direção no Naruto Clássico, pela ação de pulo/dash no Sasuke inicial e pelo chute no Lee/Guy. `SavedRun.pillQuality` guarda somente o bônus extra de raridade, separado de `knownPills`. Saves anteriores sem o campo mantêm os níveis e seus bônus base.

| Caminho | Responsabilidade |
|---|---|
| `index.html` | Entrada HTML do Vite, com o root React. |
| `src/main.tsx` | Componente `App`: páginas do hub, estado local (herói, carteira, árvore, desbloqueios, arquivamentos, plano), HUD da run, mapas, cartas de recompensa, selamento e telas de vitória/derrota. |
| `src/scene/GameCanvas.tsx` | Cena Three.js e simulação da run inteira; envia `WorldSnapshot` para o React. |
| `src/scene/bossCombat.ts` | Chefes: barra de vida 3D e técnicas dos mega elites/guardiões com aviso no chão (`BOSS_RULES`). |
| `src/scene/techniqueEffects.ts` | Geometria original por golpe e elemento, orientação na direção do ataque, rotação de efeitos, raios de impacto e descarte de recursos. O limite local de efeitos de impacto evita criar uma malha por inimigo em hordas grandes. |
| `src/game/heroes.ts` | 72 famílias e 114 versões jogáveis (`HERO_VERSIONS`; `family`, `form`, `title`; `familyOf`, `familyVersions`, `versionStep`, `versionForEncounter`, `DETERMINATION`): aldeia, atributos base, passiva, bônus, 4 técnicas da fase (escola, elemento, forma, status), Ultimate. Bibliotecas `L` (compartilhadas) e `U` (únicas por família). `skillPool` respeita elemento, vila e selamento; versões da mesma família não emprestam técnicas. `sandSynergy` por família. Formas do Naruto. `HERO_CLAN`, `ORGANIZATIONS`, `HERO_NATURES` (naturezas canônicas da Narutopedia) e `heroAffinity`. |
| `src/game/catalog.ts` | 95 itens no formato da referência (raridade, custo, limite, bônus), `StatKey` com as chaves de mecânica, `availableItems` e `rollItems` (pesos por raridade afetados por Sorte). |
| `src/game/progression.ts` | `calculateStats` (recalcula tudo das fontes: base, nível, evoluções, itens, pílulas, árvore, buffs da run), `difficultyAt`, `incomingDamage`, `rollCritical`. |
| `src/game/progression.ts` (nota) | `Stats.extra` guarda a soma bruta de todos os bônus; `genjutsu` é o multiplicador da escola Genjutsu; `healthPct` e `regenMult` ajustam HP máximo e regeneração. |
| `src/game/combat.ts` | Afixos de técnica por raridade (`rollGrowth`) e classificação de itens para filtros. |
| `src/game/evolution.ts` | Formas de cada família, recorte de retrato nos atlas e nível de desbloqueio das técnicas. `formAt` devolve sempre a forma fixa da versão (sem evolução na run); `portraitRegion`/`spriteFile` aceitam id de versão e usam a família. |
| `src/game/preparation.ts` | 24 nós das Passivas Shinobi (seções Treinamento e Equipe da partida; `passiveCost`, `homeCapacity`, `prioritySlots`, `jiraiyaSlots`/`jiraiyaRolls`), usos de atualizar/pular/banir, preço das kunais, carteira administrativa (999.999), compra e reembolso. |
| `src/game/missions.ts` | Três zonas: nome, início, tempo do guardião e guardiões possíveis; `GUARDIAN_RULES` e `guardianHpMultiplier(zoneElapsed)` (0,6× → 1,0× aos 160 s). |
| `src/game/npcs.ts` | Ebisu e Iruka: `NPC_RULES`, `LEGENDARY_VALUES`, `TOTEM_RULES`, sorteio de trocas, `NPC_ALLIES.iruka`, `NPC_NAMES` e `NPC_PORTRAITS` (sprites pixel art `public/assets/shinobis/iruka-1.svg` e `ebisu-1.svg`, gerados por `node scripts/generate-sprites.mjs --npcs`). Telas de escolha: −3 Ebisu, −4 menu do Iruka, −5 pergaminho lendário. |
| `src/scene/narutoTotem.ts` | Barra 3D do Naruto Totem (nome, HP, segundos restantes). |
| `src/game/roulette.ts` + `src/ui/TsunadeRoulette.tsx` + `src/tsunade-roulette.css` | Caça-Níquel da Tsunade (ex-"Roleta da Tsunade"): casas (incluindo as 5 de combos de 3 iguais), pesos por sorte/dificuldade, custo crescente (giros/tempo/zona), entrega de combos ao sair, armadilhas shinobi ao sair e overlay de 3 rolos. |
| `src/scene/dropSprites.ts` | Sprites procedurais (canvas) dos drops: essência roxa de XP (3 tamanhos), orbe azul de chakra, moeda 両 de Ryu, tigela de lamen de cura (`RAMEN_DROP` em GameCanvas: até 5%/35%), pílula e pergaminho. Hooks `dropShowcase`/`drops`. |
| `src/ui/MapOverlay.tsx` + `src/map.css` | Ícones do mapa M/Tab e do minimapa, rota/ping, seta e metros na HUD, "Chegou!". Evento `shinobi-route`. |
| `src/ui/MissionBag.tsx` + `src/game/missionBag.ts` + `src/mission-bag.css` | Bolsa da Missão: abas, busca, botões de raridade, "em casa", prioridade, sub-aba "Itens em casa" (até 12 listas com nome e descrição, em `sb_bag_presets_v1`) e hudzinho do hub. |
| `src/ui/RarityFilter.tsx` + `src/rarity.css` | Filtro de raridade com cores do jogo, combinável e com contagem (Bolsa da Missão e aba Itens do plano de build). `rarity.css` define `--rarity-*` e expõe `--rarity`/`--rarity-strong` nas classes `rarity-*`. |
| `src/ui/BuffText.tsx` | Pinta ganhos em verde e perdas em vermelho nos textos dos cards. |
| `src/game/maps.ts` + `src/maps.css` | 4 mapas temáticos (`MAPS`, `MAP_BY_ID`), zonas e guardiões por mapa; CSS do seletor de mapas, seleção bloqueada e pausa. |
| `src/game/unlockMissions.ts` | Missões de desbloqueio por shinobi (`UNLOCK_MISSIONS`, `LEGENDARY`) e cadeia das versões (`VERSION_MISSIONS`, campo `playWith`). `missingRequirements` inclui a versão anterior bloqueada. O spawn fica em `accountCandidates()` do `GameCanvas`. |
| `src/game/account.ts` | Conta: iniciais, desbloqueados, selados, pesquisa e progresso por mapa (`isDifficultyUnlocked`, `markMapCompleted`). |
| `src/game/enemyTiers.ts` | Tipos de inimigo e saque por HP/dificuldade. |
| `src/scene/playerMotion.ts` | (Codex, EM ANDAMENTO) Movimento do jogador: direção pela câmera, diagonais normalizadas, pulo (Espaço, 0,54 s, 1,3 m), dash/deslize (Shift, 0,24 s, 2,6×, recarga 0,9 s, 0,14 s invulnerável), quadros de caminhada/arremesso/pulo/dash do Naruto Academia. Pulo e dash têm prioridade sobre o estado de dano; squash/stretch no pulo e rastro de duas cópias no dash do jogador. Folhas por família e forma da versão. |
| `src/scene/terrainArt.ts` + `public/assets/ground-materials-v1.png` | (Codex, EM ANDAMENTO) Materiais do chão e bordas do mapa; validação visual final pendente. |
| `src/game/worldScale.ts` | (Codex) Escala do mundo: mapa de 160 m, limite, duração de zona (600 s), escala dos atores e alcance de ataques. |
| `src/game/bijuu.ts` + `public/assets/bijuu-atlas-v1.png` + `public/assets/bijuu/` | Dados das nove bijū e texturas. Chōmei e Gyūki têm texturas próprias. Os outros sete continuam no atlas 3×3. |
| `src/game/powerlevel.ts` | (Codex) Recompensa extra por nível quando não há upgrades elegíveis (+0,8% conforme relatório do Codex); recalibração de atributos até o nível 50 pendente. |
| `src/game/ranking.ts` | Histórico pessoal por mapa e dificuldade (`sb_local_ranking_v1`, até 100 resultados por categoria). |
| `src/game/league.ts` + `src/ui/League.tsx` | Temporada e Top 100 entre os perfis do navegador, clãs, filtros e fichas com builds e missões. [Regras e proposta online](development/RANKING-E-CLAS.md). |
| `src/game/season.ts` + `src/game/account.ts` | Elenco jogável até o episódio 67, iniciais e elegibilidade de desbloqueio. Missão, progresso exibido e gravação de Hiruzen usam a mesma lista de 32 selamentos. O elenco de encontros é independente do desbloqueio. [Elenco e missões](21-ELASTAO-DE-HEROIS.md#kages-da-primeira-temporada--08122026). |
| `src/game/itemTrade.ts` + `src/ui/ItemTradeDialog.tsx` | (Codex) Compra/venda de itens por raridade na run. |
| `src/game/inventoryArt.ts` + `scripts/generate-inventory-icons.mjs` + `public/assets/inventory*` , `pills-v3.png` | (Codex) Atlas de ícones de itens e pílulas, com layout fixo por ID. |
| `public/assets/shinobi-folha-v3.png`, `sakura-genin-v1.png`, `naruto-academia-*-v1.png`, `leaf-landmarks-v1.png`, `map-previews-v1.png` | (Codex) Artes novas: elenco da Folha, Sakura Genin, caminhada/diagonal/arremesso do Naruto Academia, marcos da Folha e prévias dos mapas. Integração parcial (ver docs/13). |
| `src/game/settings.ts` + `src/ui/SettingsScreen.tsx` + `src/settings.css` | Configurações completas (som, gráficos, tela, controles, teclas remapeáveis via `translateKey`, interface, conta) em `sb_settings_v1`; `currentSettings()` lido ao vivo pela simulação e pelo som. Gráficos: qualidade, limite de FPS, ocultar ataques, números de dano, drops, efeitos de coleta e mostrar FPS (a imagem é configurada apenas pelo jogador — sem ajuste automático). |
| `src/game/synergy.ts` | Sinergias de vila e organização: `activeSynergies(heroId, allies)`, `synergyBonuses`, `synergiesOf`. Faixas 2/3/4+ membros. |
| `src/ui/CharacterSelect.tsx` + `src/character-select.css` | Seleção de shinobi em grade de retratos com filtros por vila, elemento, organização/clã e busca; `CharacterTags` para o painel de detalhes. |
| `src/game/pills.ts` | Catálogo de 20 pílulas, seis espaços distintos na run, limite base de dez níveis por tipo e potência por raridade. `grantPill` sempre concede um nível. |
| `src/game/pillPreview.ts` + `src/ui/PillStatPreview.tsx` | Prévia "atributo atual → novo" das pílulas (cartas de level-up, ficha P, plano de build, tooltip da barra), com as regras de `calculateStats`. |
| `src/game/tuning.ts` | 41 parâmetros de balanceamento do debug (`DEFAULT_TUNING` = 1) em 5 grupos: Inimigos, Elites e Mega Elites, Personagem (todos os atributos), Ganhos (EXP, curva de EXP, Ryu, Chakra, saque de elites), Drops e mapa (chances, lamen, kunais no chão, preço da kunai). Valem como base Genin; `MISSION_TIER` multiplica por cima. Inclui limites, persistência, `replaceTuning` (colar JSON), `tuneThreat` e `dropChance`. `activeTuning()` devolve sempre os valores salvos, com ou sem o painel. |
| `src/ui/RunSheet.tsx` | Ficha da run (P), ícones de item/pílula e retrato do herói; exporta os grupos de atributos. |
| `src/ui/RunSummary.tsx` + `src/summary.css` | Tela de resumo pós-run (vitória/derrota), derivada do `WorldSnapshot`, com a faixa de Lamens ganhos. |
| `src/game/allies.ts` | Buff passivo único de cada um dos 22 shinobis como ajudante (`ALLY_BUFFS`), soma escalada pela força de suporte (`alliesBonuses`) e texto do cartão (`allyBuffText`). |
| `src/game/rewards.ts` | `runLamens(result, mission)`: Lamens por desempenho (`LAMEN_RULES`). Em `main.tsx`, um `useEffect` credita o total na carteira uma única vez por `runId` (via `useRef`); `spent` não muda, então o Reset não remove Lamens ganhos. |
| `src/hud-dock.css` | Bloco inferior esquerdo: pílulas acima das habilidades, mais a posição da ajuda de teclas. |
| `src/hud-layout.css` | Alinhamento do HUD em jogo (importado por último, seletores `.game-shell`): barra da missão em blocos, rótulo do minimapa, posição do selo DEBUG, contador dos itens e SINERGIAS recolhível. |
| `src/ui/DebugPanel.tsx` + `src/debug.css` | Painel de debug (F9) e tipos `DebugApi`/`DebugLive`. |
| `src/ui/PillIcon.tsx` | Cápsula colorida com o glifo da pílula, em CSS inline. |
| `src/ui/BuildPlanner.tsx` | Plano pré-run: planejar ou deixar em casa técnicas, pílulas e itens. |
| `src/ui/PoolFilters.tsx` | Filtros de busca, raridade, escola, elemento, forma, atributo e aldeia. |
| `src/ui/SkillIcon.tsx` | Ícone desenhado por técnica. |
| `src/audio/sfx.ts` | Sons procedurais via Web Audio. `playHurt` combina baque grave e estalo curto, com intervalo mínimo de 320 ms próprio e volume geral de efeitos. |
| `src/game/damageFeedback.ts` | Lógica do clarão de dano, vinheta de pouca vida e intervalo mínimo entre sons. O `GameCanvas` usa duas camadas para manter a vinheta independente do clarão. Testes em `tests/vinheta-de-dano.test.mjs`. |
| `src/scene/dropModels.ts` | Geometrias indexadas com cores por vértice e material compartilhado. Drops de abates e projéteis comuns enviam instâncias visíveis em até nove lotes. A posição no mundo e as regras de coleta continuam no `GameCanvas`. |
| `src/style.css`, `src/run-ui.css`, `src/sealing.css` | Hub, HUD/ficha/cartas e ritual de selamento/AUTO. |
| `public/assets/shinobi-roster-v2.png` | Retratos base do elenco (grade 5×5). |
| `public/assets/shinobi-evolutions-v2.png` | Retratos das formas evoluídas (grade 6×5). |
| `public/assets/shinobi-motion/*.png` | Folhas de caminhada dos 20 shinobis adicionados ao lote do Time 7 e Asuma. Quatro colunas por folha e duas fileiras por forma registrada. |
| `public/assets/shinobis/*.svg` | Sprites SVG por shinobi/forma (`<id>-<nível>.svg`). |
| `public/assets/environment-v2.png` | Árvores, rochas, portão, construções e objetos de evento. |
| `public/assets/shinobi-sprites-atlas.png` | Atlas legado. Inimigos comuns usam a folha animada `shinobi-enemy-motion-v1.png`. |
| `public/assets/item-icons-atlas.png` | Ícones de itens (via CSS). |
| `public/assets/orochimaru-sprite.svg`, `icons/kunai.svg`, `icons/shuriken.svg` | Sprite antigo de Orochimaru; ícones de kunai/shuriken no chão. |
| `scripts/verify-rules.mjs` | Asserções de regras puras; grava `artifacts/rules-checks.json`. |
| `scripts/verify-runtime.mjs`, `scripts/smoke-browser.mjs` | Testes no navegador com Playwright + Edge; caminhos fixos deste PC. |
| `scripts/integrate-*.mjs`, `scripts/finalize-integration.mjs`, `scripts/add-runtime-checks.mjs`, `scripts/generate-sprites.mjs`, `update-*.mjs` (raiz) | Scripts de migração já aplicados pelo Codex (edição por substituição de texto). Não reexecutar. |
| `artifacts/` | Screenshots reais da base atual e resultados JSON dos testes. |
| `game/index.html` | Protótipo Canvas 2D legado; não carregado pelo Vite. |

## Fluxo de execução e estado

`movementInput.ts` acompanha as teclas direcionais físicas por código, com ordem de pressão e remapeamento. A entrada é independente das teclas de ação limpas pelas escolhas. O `GameCanvas` suspende a simulação ao abrir diálogos, mas retém as direções até a tecla ser solta ou a janela perder foco. `openLevelReward` resolve cartas de nível e encaminha o pool vazio para Treinamento com a escolha fechada.

1. `index.html` carrega `src/main.tsx`.
2. `App` escolhe a página: `home`, `characters`, `attacks`, `build`, `passives`, `items`, `missions`, `preview` ou `game`.
3. Ao iniciar a missão, `App` cria um `GameCanvas` novo (chave `runId`) com herói, dificuldade, pool de itens e preparação (`permanent`, técnicas e pílulas arquivadas).
4. `GameCanvas` roda a simulação no loop do renderer e envia um `WorldSnapshot` a cada 0,2 s. O React usa esse snapshot para a HUD, mapas, ficha e cartas.
5. As teclas são tratadas em `GameCanvas`. Os botões da UI disparam `KeyboardEvent` sintéticos (por exemplo, F/X/Z, 1–4 e R). O clique no mapa dispara o evento `shinobi-ping`, e o selo AUTO dispara `shinobi-toggle-auto-ult`.
6. A simulação para quando há painel aberto, carta de recompensa, derrota ou vitória. O ritual de selamento congela o relógio e os spawns.
7. Persistência apenas em `localStorage`:
   - `sb_hero`: herói selecionado.
   - `sb_admin_wallet_v1`: saldo e total gasto.
   - `sb_permanent_levels`: níveis da árvore permanente.
   - `sb_unlocked_items`, `sb_archived_items`, `sb_archived_skills`, `sb_archived_pills`, `sb_planned_attacks`: desbloqueios, arquivamentos e plano.
   - `sb_debug_tuning_v1`: parâmetros de balanceamento salvos pelo debug, aplicados em **todas** as runs deste navegador.
   - Não existe mais login nem sessão admin. A chave antiga `sb_admin_session_v1`, se existir, é ignorada.
8. Não há save de run, backend ou conta online.
9. Com `pnpm dev` e `?test` na URL, `window.__shinobiTest` expõe ganchos de teste (dar item, gerar inimigo, ajustar nível/tempo/dinheiro, inspecionar estado).
10. **Modo debug**
    - **Ativação**: `main.tsx` passa `debug={import.meta.env.DEV}` ao `GameCanvas`. Só no servidor de desenvolvimento ele renderiza o `DebugPanel` e entrega a API do painel (separada de `__shinobiTest`). A build de produção não tem painel.
    - F9 ou `Backquote` (a tecla à esquerda do 1) abre e fecha o painel.
    - **Parâmetros**: `activeTuning()` devolve sempre os valores salvos, então os ajustes valem no meio da run e nas runs seguintes, com o painel aberto ou fechado. Onde cada um entra:
      - HP, dano, velocidade, spawn e teto dos inimigos: em `threatNow()` = `tuneThreat(difficultyAt(...))`. Quando o HP muda, o loop reescala também o HP dos inimigos vivos (`appliedEnemyHp`).
      - Dano do personagem: em `hit()`, sem afetar os aliados.
      - EXP e Ryu: na coleta dos drops.
      - Ultimate: no ganho passivo de Chakra.
      - Drops: em `removeEnemy`, via `dropChance(base, mult)`, limitado a 100%. As bases são Ryu 72% (×Maldição de Orochimaru, até 95%), Chakra 28%, pílula 1,5% e item 1,8%.
    - God mode ignora o dano recebido; "congelar" pausa a simulação. "Copiar/Colar JSON" exporta e reaplica os parâmetros.
    - A `difficultyScale` exibida na ficha não inclui os multiplicadores.

## Cena e simulação

**Protótipo de aparência 3D pausado.** `src/ui/AcademyModelTest.tsx` guarda a comparação em Konoha, com `GameCanvas` e os controles da missão. O hub deixou de importar o componente e sua rota foi retirada. `src/scene/academyAppearance.ts` carrega o GLB em `public/assets/experimentos/naruto-academia.glb`, ancora a malha nos pés e sincroniza os clipes com a simulação. [Registro](01-CAMERA-MAPAS-EVENTOS.md#mapa-de-teste-3d--naruto-academia).

- **Cena e câmera**:
  - Câmera ortográfica isométrica.
  - Botão direito: yaw livre e pitch entre 0,18 e 1,48 rad. Scroll: zoom de 10 a 32.
  - Terreno de 100×100 com relevo de senos e três montes gaussianos, colorido por grama, trilha, pedra e lava.
  - Vegetação e construções são sprites de `environment-v2.png`; ficam translúcidos quando o jogador está a menos de 3 m.
  - O jogador fica limitado a ±`WORLD_LIMIT` (76 m). **IMPLEMENTADO (11/11/2026)**: colisão de movimento em `src/scene/collision.ts` (`COLLISION_RULES`). Cada árvore, pinheiro, bambu, rocha e construção vira um círculo na base do sprite; o jogador desliza pela borda (inclusive na diagonal). Inimigos só contornam construções. Eventos e coletáveis nunca nascem dentro de construções. Hits e projéteis não são bloqueados. Na arena da bijū não há colisão.
- **Personagens**: o jogador, os aliados e os mega elites usam o controlador de animação e a folha da versão correspondente. A caminhada e o dash do jogador resolvem frente/costas e espelho pela mesma regra, usando as teclas na caminhada e o vetor fixado pelo Shift no dash. Mega elites e comuns apontam pelo vetor da perseguição, que inclui antecipação da corrida do jogador. Inimigos comuns usam dois atlas instanciados de 13×4 células, um por vista. Em cada fileira há quatro passos, ataque, quatro fases de pulo e quatro de dash. `directionalArt.ts` seleciona caminhada por versão. `acrobaticsArt` aponta para folhas completas `*-acrobatics-v3.png` ou para as fileiras traseiras nas folhas `*-directional-v2.png`. A matriz sem navegador está em `tests/movimento.test.mjs`, `tests/inimigos.test.mjs` e `tests/bijuu.test.mjs`.
- **Tempo e zonas**:
  - `elapsed` vai de 0 a 600 s; o HUD mostra a contagem regressiva.
  - Zona = 1 + ⌊elapsed/200⌋ (máximo 3).
  - Ao trocar de zona: novo clima (Névoa espectral reduz a visão; Tempestade de areia dá −27% de movimento), eventos reativados e guardião rearmado.
  - O guardião (shinobi da lista da zona) é invocado no Selo do guardião (`summonGuardian`, HP × `guardianHpMultiplier`) por interação. `guardianSpawned` garante um por zona.
- **Dificuldade** (`difficultyAt`):
  - Multiplicador por rank: Genin 1, Chunin 1,4, Jonin 1,9, Kage 2,6.
  - Escala pelo tempo total da run com `ENEMY_SCALING` (`src/game/progression.ts`): HP e dano lineares × exponenciais por minuto, resistência crescente e spawn em lote (`SPAWN_RULES` em `GameCanvas.tsx`: 40 por quadro, 120 no swarm).
  - Teto de inimigos vivos: (60 + 90·min + 6,4·min²) × fator da missão, até **1.600** (Genin chega a 1.600 aos 10 min).
  - **Final Swarm** (`FINAL_SWARM`): com o relógio da zona zerado, HP/dano/defesa ×3 +25% por minuto; o teto vira teto normal × fator do swarm, limitado a `FINAL_SWARM.maxEnemies` = **8.000**; o spawn nunca fica abaixo de teto ÷ `refillSeconds` (4 s) e os inimigos do swarm nascem a 14–28 m (`spawnRing`). O debug "Teto de inimigos vivos" multiplica por cima respeitando o mesmo limite.
  - A Maldição de Orochimaru multiplica a dificuldade da zona. O Plano do Shikamaru não altera dificuldade.
- **Inimigos**:
  - Perseguem o jogador. Ao alcançar, marcam um círculo vermelho e atacam após um tempo de preparo; sair do círculo evita o dano.
  - O dano recebido passa por armadura (`100/(100+armadura)`) e evasão (máximo 60%).
  - 8% dos inimigos comuns são elites (contorno laranja).
  - Emboscadas a cada 18–30 s geram 8 + 2×zona inimigos.
- **Técnicas**:
  - Cada técnica aprendida dispara sozinha pela própria recarga (velocidade de ataque e afixo "haste").
  - Projétil, Em V e Onda viram projéteis (o número de projéteis se aplica).
  - Corpo a corpo, Cone, Linha, Área e Órbita acertam por geometria instantânea.
  - Terreno não bloqueia acerto.
- **Dano**: atributo de dano × poder da técnica × afixo × escola (Taijutsu físico / Ninjutsu) × passiva × crítico.
  - Crítico: chance acima de 100% vira chance de mega crítico (+50 pontos de multiplicador).
  - Status por técnica, por Genjutsu ou por item. Veneno e queimadura causam dano contínuo.
- **Passivas especiais no código**:
  - Naruto: até +20% de dano conforme perde HP.
  - Hashirama: +20% em técnicas Sábias ou com Selo de Senjutsu.
  - Gaara: +1% de dano por ponto de armadura.
- **Ultimate**:
  - Chakra 0–100, recarga de 55 s × `ultimateRate`; o orbe azul de chakra dá +9.
  - R lança a Ultimate (área de raio 6 × √área, poder 6).
  - AUTO lança sozinho quando a carga está cheia. A tecla Y alterna o AUTO; o clique no selo faz o mesmo, disparando o evento `shinobi-toggle-auto-ult`. Os dois caminhos chamam `onToggleAuto`.
- **Progressão**:
  - XP para o próximo nível: `ceil(18 + 6(n−1) + 0,08(n−1)²)`.
  - Ao subir de nível: cartas de recompensa e 3 s de invulnerabilidade.
  - Se a forma muda, o sprite troca e o HP base sobe 25%.
- **Aliados**:
  - Seguem o jogador em formação.
  - A cada 1,5 s ÷ velocidade de ataque de aliados, cada um lança a 1ª técnica dele com 65% × dano de aliados.
  - Cada aliado dá um buff passivo único (`ALLY_BUFFS` em `src/game/allies.ts`) × força de suporte (`allyBuff`). Em `refreshStats`, `alliesBonuses(allies, stats.allyBuff)` é somado aos buffs da run, junto com `synergyBonuses(activeSynergies(heroId, allies))`. O snapshot leva `synergies` (lista ativa) para o painel SINERGIAS e os cartões; `synergy` (booleano do trio da Areia) ficou por compatibilidade. A regeneração genérica de +0,3 HP/s por aliado foi removida.
- **Descoberta**:
  - Eventos e kunais/shurikens entram no mapa quando ficam dentro do frustum da câmera a menos de 40 m, e continuam registrados depois.
  - Células exploradas no mapa: grade de 5 m ao redor do caminho percorrido.
  - Não há teste de oclusão.
- **H**: esconde efeitos, projéteis e números; a lógica de dano continua.
- **Desempenho**: cada inimigo, projétil e efeito é um objeto Three.js próprio. Não há instancing, pooling nem spatial hash.

## Mecânicas no código atual

O primeiro Mega Elite da partida usa o teto de 3.000 HP de `enemyTiers.ts`. O `GameCanvas` guarda se o encontro já ocorreu junto ao estado da campanha e conserva a identificação se o primeiro for de clima. O Chute Giratório resolve a arte dedicada em `src/ui/SkillIcon.tsx`.

### Hub pré-run

- **Conta e carteira**:
  - A tela inicial tem "Continuar como convidado" e uma carteira local de teste chamada "Administrador", sem login.
  - O modal de conta explica que o cadastro ainda não existe e que o debug abre com F9 no servidor local. Não há campos de login nem de senha.
  - A carteira começa com 999.999 Lamens (🍜). O Ryu (🪙) é só o dinheiro da run.
- **Elenco**: 22 shinobis em grade de retratos (`CharacterSelect`), com aldeia, passiva, atributos, kit e Ultimate. Filtros por vila, elemento (afinidade) e organização/clã, mais busca.
- **Ataques**: biblioteca do shinobi com nível de desbloqueio de cada técnica e filtros por escola, elemento e forma. Inclui técnicas de colegas da mesma aldeia.
- **Plano de build**: planejar (marca visual) e deixar em casa técnicas, pílulas e itens. Os itens em casa não aparecem na run; a técnica inicial não pode ficar em casa.
- **Árvore permanente** (`PASSIVES`):
  - 10 linhas de atributo com 10 níveis cada; custo = base + 25 × nível comprado.
  - Quarta opção, Atualizar/Pular/Banir (+1 uso por nível, até 10), Suporte adicional e Quarta técnica.
- **Loja**:
  - 95 itens. Itens comuns já vêm liberados; os demais custam 150, 300, 500 ou 900 conforme a raridade.
  - Desbloquear só adiciona ao pool. Há filtros; deixar em casa fica na Bolsa da Missão.
- **Missões**: Genin, Chunin, Jonin e Kage alteram a escala de dificuldade.
- **Reset**: devolve tudo o que foi gasto e limpa árvore, desbloqueios, arquivamentos e plano.

### Run, recompensas e eventos

A Emboscada da Akatsuki preserva o identificador histórico `challenge` para saves. `akatsukiAmbush.ts` determina o elenco e a escala do HP. O `GameCanvas` guarda os membros vivos em `campaign.akatsukiAmbush` e solta três pergaminhos ao acabar.

Na arena final, `bijuuSpawnPoint` posiciona a entrada a partir do yaw da câmera, e `bossCombat.ts` controla a opacidade enquanto espera a folha. O `enemyRenderer` respeita esse controle. `campaign.boss` guarda HP, posição e ID para retomar a luta.

- **Cartas de recompensa** (level-up):
  - Só técnicas e pílulas; itens nunca aparecem no level-up.
  - `skillTarget = max(min(2, técnicas elegíveis), total − pílulas elegíveis)`: entram até 2 técnicas, depois pílulas diferentes (as 18 de `pills.ts`, até 10 cada, via `grantPill`), e técnicas completam se faltarem pílulas.
  - Técnicas elegíveis: desbloqueadas, não deixadas em casa nem banidas, abaixo do nível 9, e nova só se houver espaço (3, ou 4 com "Quarta técnica").
  - Itens só vêm de `rollMegaLoot` (kunai, shuriken, eventos, drop de item, recusa de selamento).
  - Sem opções elegíveis, aparece uma carta de "Powerlevel" com um ganho pequeno de atributo.
- **Proteção contra escolha involuntária.** O teclado físico tem 0,2 s de proteção ao abrir uma oferta. Cliques confirmam a carta exibida pela sua identidade no conjunto vigente. Um segundo clique no mesmo ponto de uma sequência de duplo clique não consome outra carta. O mapa rápido fecha ao abrir uma escolha. Em DEV, `?test` dispensa a espera do teclado e `?test=1&guard=1` a mantém.
- **Atualizar / pular / banir**: F, X e Z (ou botões), com 3 usos base cada. Banir exige escolher a carta em seguida e remove aquela opção pelo resto da run.
- **Sorteio de itens**: pesos 90 / 9,889 / 0,1 / 0,01 / 0,001 (comum → lendário), multiplicados por (1 + Sorte/100)^índice e divididos pela quantidade de itens da raridade. A Sorte é limitada a 500 no cálculo.
- **Pickups no mapa**: 25 entre kunai, shuriken e bolsa de Ryu (+10).
  - Kunai/shuriken custam 20 Ryu, +10 a cada abertura paga, e abrem uma escolha de item.
  - Kunais de recompensa (guardião, desafio, altar, recusa de selamento) são grátis.
- **Drops de inimigo**:
  - XP sempre.
  - Ryu com cerca de 72% de chance.
  - Carga da Ultimate com 28%.
  - Pílula com 1,5%.
  - Recompensa de item com 1,8% (abre uma escolha).
- **Eventos fixos no mapa**:
  - **Plano do Shikamaru** (NPC com sprite do Shikamaru): até 3 vezes por zona; cada uma dá +1 kunai grátis ao derrotar o guardião (1 + planos, máx. 4). Sem penalidade. As kunais caem num círculo de 3,4 m em volta do portal; o E coleta a kunai próxima antes de entrar no portal e o portal avisa enquanto houver kunai grátis no chão (E de novo entra). Correção de 06/11/2026: antes as kunais caíam em cima do portal, o E entrava nele e `clearZone` apagava as restantes (só 1 era coletada).
  - **Selo do guardião**: invoca o guardião da zona na hora; HP cresce com o tempo na zona.
  - Hooks de teste: `summonGuardian`, `shikamaru`, `defeatGuardian`, `guardian`.
  - **Ebisu/Iruka/Naruto Totem**: ver docs/01. Hooks: `ebisu`, `iruka`, `npcState`, `fillAllies`, `totem`, `damageTotem`, `killClones`, `collectDrops`.
  - **Técnicas**: `Technique.setup` (forma 'Buff'), `ultimateBase`, preparo de golpe dividido por `projectileSpeed`, Modo Sábio e linha Senjutsu (`SENJUTSU`, `hasSenjutsu`, `techniqueDetail` em `combat.ts`); snapshot `setups`. Hooks: `castDelayed`, `senjutsu`, `combat`, `setRunBuff`, `setGrowth`; `cast` resolve na hora. Ver docs/04.
  - **Altar de desafio**: 6 inimigos; vencer dá uma kunai grátis.
  - **Maldição de Orochimaru**: +20% de dificuldade, +25% de XP e saque.
  - **Domine o Chakra das Bijū** (`ALTAR_RULES` em `GameCanvas.tsx`, `startAltar`/`tickAltar`, progresso por altar em `altarProgress`): pisar no círculo de 3 m inicia sem E (o E **não reinicia** — Rodada 49); sobe dentro, cai fora com taxa por raridade; a aparição usa `bijuuChakra.ts` e o sorteio de `altarBijuu` é preservado no salvamento. Em 100%, o jogador escolhe uma de três **bênçãos** — 2–3 atributos sorteados (3 em Raro+), magnitude = qualidade do altar × sorte (`ALTAR_BUFF_BASE`/`ALTAR_BUFF_POOL` em `GameCanvas.tsx`, Rodada 51; **PROPOSTO** — o usuário testa e ajusta).
  - **Mercador de armas**: troca cada kunai/shuriken guardada por 5 Ryu.
  - **Caça-Níquel da Tsunade** (evento `slot`, ex-"Roleta da Tsunade"; rodada 37: combos de 3 iguais + emboscada invertida + custo por zona): overlay `TsunadeRoulette` (3 rolos) pedindo giros via `CustomEvent('shinobi-roulette')`; regras puras em `src/game/roulette.ts` (`ROULETTE_RULES`, `SLOT_COMBOS`, `slotKakuzuRyu`, `rouletteWeights`, `rollRoulette`, `rouletteCost`, `spendBonuses`). Estado `roulette` pausa o loop (jogador seguro); ao sair, armadilhas shinobi (8 m) matam os monstros próximos; `ryuSpent` soma kunais, caça-níquel e Ichiraku. Hook `__shinobiTest.roulette`.
  - **Barraca Ichiraku** (sprite 5 de `environment-v2.png`, em x 13, z 21):
    - `openIchiraku` abre uma escolha (`choiceLevel = −2`) com as técnicas aprendidas, só se houver mais de uma, e as pílulas.
    - `forgetAtIchiraku` cobra `10 + 5 × nível` em Ryu. Na pílula, apaga todos os níveis de `knownPills`; na técnica, apaga `skillLevels`, `growth` e `cooldowns`, liberando o espaço. Depois chama `refreshStats()`.
    - A barraca continua aberta para esquecer mais. Sem Ryu suficiente, mostra um aviso e não muda nada. X fecha.
    - O evento nunca é desativado.
  - **Bênção de Tsunade**: virou casa da Caça-Níquel da Tsunade (buff temporário de 90 s).
  - **Arsenal da Tenten** (id `arsenal`, antes Sharingan de Kakashi; sprite da Tenten em x −21, z −1): uma vez por zona.
    - `openKakashi` abre uma escolha (`choiceLevel = −1`) com os itens da bolsa que ainda estão abaixo do limite, do mais raro ao mais comum.
    - Escolher chama `grantItem`, que dá +1 cópia, e desativa o evento.
    - X (`rewardAction('skip')`) fecha sem gastar o evento nem os usos de pular. Atualizar e banir não se aplicam.
    - Sem itens copiáveis, só mostra um aviso.
    - Na UI: título "ARSENAL DA TENTEN", selo "CÓPIA" e grade de até 4 colunas com rolagem para muitas cartas.
    - Clicar numa carta envia seu objeto no evento `shinobi-choose`. O controlador encontra sua posição na oferta vigente. O teclado aceita 1–9.
- **Mega elites**:
  - O primeiro surge entre 30 e 55 s; os seguintes a cada 45–70 s, até 9 por run.
  - São um shinobi aleatório que ainda não é aliado, com HP alto (sprite maior).
  - O guardião da zona aparece numa faixa "Guardião · nome · HP" no HUD.
- **Chefes (`src/scene/bossCombat.ts`)**: mega elites e guardiões.
  - **Barra de vida 3D:** sprite com canvas acima do personagem, roxa para mega elite e laranja para guardião, com o nome. Durante uma técnica mostra "⚠ nome do golpe". Fica visível mesmo com H e sobre o cenário.
  - **Técnicas do personagem:**
    - A cada 3,7 s / 2,9 s / 2,3 s (zonas 1/2/3; guardião ×0,8; ±15%) o chefe escolhe uma técnica do próprio kit. Mega elite usa as primeiras 1 + zona técnicas; guardião usa as 4.
    - Antes do golpe, marca a área em vermelho por 1,1 s, que vai ficando mais forte. O chefe para de andar enquanto conjura.
    - Formas: Área cai na posição do jogador (raio 2,4); Corpo a corpo é um círculo em volta do chefe; Cone de 6 m; Linha/Projétil de 10 m; Em V com duas linhas; Onda/Órbita é um anel em volta do chefe.
  - **Dano:** 18 × poder da técnica × ameaça, menos armadura, com evasão, invulnerabilidade e god mode respeitados. Técnicas com controle (Sombra, Areia, Madeira, Raio, Genjutsu, corpo a corpo) deixam o jogador 45% mais lento por 1,2 s.
  - **Ultimate do guardião:** uma vez, abaixo de 50% de HP, a Ultimate do personagem vira uma área de raio 5,6 em volta dele, com aviso de 1,7 s e poder 2,6.
  - **HP no debug:** a barra acompanha o multiplicador de HP do debug (`rescale`). Barra e avisos são descartados quando o chefe morre ou é removido.
  - Todos os números são provisórios.
- **Selamento**:
  - Ao derrotar um mega elite, a run pausa na decisão. E inicia o ritual de 2,7 s (instantâneo com a Shuriken Selo da Tenten); G recusa e deixa uma kunai grátis.
  - Equipe cheia ou personagem repetido impede selar.
  - Se vários mega elites caem, as decisões entram em fila.
- **Aliados e sinergia**: vagas 3 + Pergaminho de Recrutamento + nó "Suporte adicional" (máximo 5). Combos de vila/organização contando só ajudantes, afinidade por ajudante, substituição com equipe cheia (choiceLevel −7) e configuração de captura (`src/game/settings.ts`, `sb_settings_v1`); ver docs/03.
- **Fim da run**: vitória ao chegar a 0:00; derrota com HP 0.

### UI durante a run

- **Topo** (`game-topbar` em `main.tsx`, layout em `src/hud-layout.css`): grade em três blocos — missão + clima/zona (esquerda), relógio grande ou "FINAL SWARM +m:ss" (centro), Ryu curto e kunai/shuriken (direita) — e uma linha secundária menor com os preços de kunai, shuriken, roletar do mercador e giro da roleta, todos em `compactNumber`. Avisos (`.world-toast`, ex.: emboscada) ficam abaixo da barra, em `top:140px`.
- **Ryu em formato curto**: `compactNumber` (`src/game/format.ts`) no HUD, nos preços da barra, no Caça-Níquel da Tsunade (valor exato no `title`), no diálogo do mercador/prêmio (`ItemTradeDialog`) e nos toasts/interações de `GameCanvas.tsx` que mostram Ryu.
- **Faixas e telas**: faixa do guardião com HP, progresso da defesa do altar, interação próxima ("Aperte E").
- **Ajudantes** (`AllyCards.tsx` e `allies.css`): lista uniforme no bloco da ficha do jogador. Usa `CardPortrait` com enquadramento de corpo inteiro, nome com quebra de linha, afinidade e uma barra baseada em `allyCharge`. `RunSheet.tsx` apresenta os efeitos já calculados em `allies.ts` e `synergy.ts`. A ficha e o `GameCanvas` usam o mesmo intervalo de ataque em `allyAttackInterval`.
- **Resumo pós-run** (`RunSummary`), na vitória ou derrota:
  - resultado, forma final e chefe ativo;
  - 12 indicadores: tempo, nível, zona, abates, dano total, DPS médio, dano dos aliados, Ryu, kunai, shuriken, ameaça e suportes;
  - dano por técnica com barra, % e DPS;
  - build final (itens, pílulas, aliados, sinergia) e atributos finais;
  - "Tentar novamente" e "Preparar outra missão".
  - As regras `.defeat-backdrop`/`.defeat-card` em `run-ui.css` ficaram sem uso.
- **Cartão superior esquerdo**: retrato da forma atual, nível, HP e XP.
- **Canto superior direito**: minimapa com jogador, inimigos, pickups, ping e eventos descobertos.
  - Marcadores ficam num raio de 38% do minimapa (`MinimapMarkers`) e os pontos de inimigo num raio circular de 45%, para não serem cortados pela borda. Abaixo do círculo há o rótulo `.minimap-caption` ("Tab rápido · M mapa").
  - Tab: mapa rápido.
  - M: mapa completo; clicar nele marca um ping.
- **Base** (`src/hud-dock.css`):
  - `.skill-dock` (canto inferior esquerdo, `bottom:96px`) empilha a linha de pílulas (`.vitamin-row`: ícones de 30 px, até 2 linhas, depois rolagem) acima da barra de técnicas (4 espaços + botão R com o selo AUTO), sem sobreposição.
  - Ajuda de teclas em `left:124px; bottom:14px`, à direita do botão "← Preparação".
  - Itens no canto inferior direito: ícones de 25 px, no máximo 3 linhas (`max-height:90px`) com rolagem e contador de quantidade com fundo escuro; FPS e inimigos vivos no centro inferior.
- **Encaixe dos ajudantes**: `hud-layout.css` organiza a ficha do jogador e a lista. Em telas estreitas, o HUD usa uma linha separada para a barra da missão. A área da lista rola conforme a altura. O painel de sinergias abre pelo título e guarda a preferência em `shinobibonk.hud.synergiesCollapsed`.
  - Até 700 px de largura, o bloco fica em `bottom:50px`, com pílulas de 26 px em 1 linha.
- **Ficha (P)**: atributos, escala de dificuldade, técnicas com dano e afixos acumulados, itens, pílulas, aliados e sinergia.
- **Cartas**: cartas de recompensa com botões Atualizar/Pular/Banir; painel de selamento com retrato e animação; telas de vitória e derrota.

## Lacunas e divergências conhecidas

- **Moeda**: a fórmula de Lamens é provisória. Abates de guardião não entram (o snapshot não informa). O debug permite inflar a recompensa.
- **Selamento**: não tem 3 tentativas nem chance de falha; também não existe o selamento permanente com 1 tentativa.
- **Aliados**: atacam só com a 1ª técnica do kit, e os valores dos buffs únicos são provisórios.
- **Sinergias**: só a da Areia existe.
- **Mapa**: quatro mapas (Folha, Areia, Pedra, Névoa) com colisão de movimento, pulo e dash; sem mapa procedural.
- **Descoberta**: sem oclusão.
- **Inimigos**: teto de 1.600 vivos (Final Swarm até 8.000); FPS em GPU real não medido.
- **Animação andar+atacar (12/11)**: `playerMotion.ts` toca os quadros de ataque da folha também andando (passada nas pernas do quadro, `CHAIN_AT` = 75% para encadear).
- **Interface (12/11)**: `src/ninja-theme.css` (tokens + `.pergaminho/.placa/.selo/.pincel`), importado por último em `main.tsx`; fontes OFL locais em `public/assets/fonts/`.
- **Remoção de pílula/item**: Ichiraku permite esquecer técnicas e pílulas. Sapos Sábios oferecem fusão e combinação.
- **Mega elites**: não há rotação de mega elite por zona. O aviso das técnicas é desenhado plano no chão e pode ficar parcialmente escondido em relevo forte. A dificuldade dos chefes não foi balanceada; em níveis baixos, 3 a 4 golpes podem derrubar o personagem.
- **Arte**: As formas usam sprites por quadro. Os efeitos mesclam atlas de pixel art e geometrias estilizadas.
- **Bundle**: o JavaScript tem 899 kB, sem code-splitting.
- **Painel de debug**: fica à direita, abaixo do minimapa e do rótulo dele (em jogo, `hud-layout.css` calcula o `top` a partir do tamanho do minimapa × escala do HUD/minimapa; fora do jogo vale `top:222px` de `debug.css`), sem cobrir o cartão do herói, o minimapa nem a barra superior. Abaixo de 640 px de largura, vira uma gaveta inferior. Botão e painel somem quando o resumo pós-run está aberto. No Edge, F9 também é atalho do Leitor Imersivo; o painel chama `preventDefault`, mas isso não foi verificado numa sessão real.
- **Ausentes**: sem conta real, save, ranking, rede ou multiplayer.

## Verificação

- **05/11/2026, nesta revisão**: `tsc -b` sem erros; `vite build` concluído (aviso de chunk acima de 500 kB); `node scripts/verify-rules.mjs` passou e regravou `artifacts/rules-checks.json` (22 shinobis, 88 técnicas, 36 itens na época; hoje 91).
- **05/11/2026, após a troca para Lamens e a restauração da tecla Y**: `node scripts/verify-runtime.mjs` passou nas 23 verificações no navegador (inclui "Tecla Y alterna a Ultimate automática"), sem exceções JS nem assets 404, e regravou `artifacts/runtime-checks.json`.
- Não houve teste manual de jogabilidade, medição de FPS com carga alta nem validação de balanceamento.

## Integração atual de preparação, combate e arte

- `BuildPlanner` separa lista com rolagem do detalhe. `TechniquePreview` desenha alvos de treino no Three.js usando os efeitos do jogo, o controlador de poses e a sequência de Gamabunta. O detalhe traz status, chance/dano crítico inicial e recarga. `SkillIcon` usa atlas de famílias, retratos Sábios e ícone de Gamabunta.
- `playerMotion` serve jogador, ajudantes, shinobis inimigos, clones e a prévia. No chão, a entrada de movimento mantém a corrida do jogador durante qualquer golpe. O relógio do ataque continua, e a pose aparece se ele parar antes de o golpe terminar. Recebe o id da versão e usa as folhas da família na forma da versão. Sasuke e Sakura da Academia usam as formas 0 e atlas próprios de caminhada, corrida, pulo e dash em cinco vistas, além de ataque e selo. As folhas exclusivas de Naruto Academia, Sasuke Genin, Neji, Sasuke Rinnegan, Itachi Akatsuki e Madara cobrem pulo/dash. Formas ainda sem folhas próprias combinam folhas direcionais com pose procedural onde ainda faltam quadros próprios.
- `directionalArt.handSealArt` registra as novas folhas de conjuração por família e forma. Em `playerMotion`, a direção do alvo escolhe a vista e o progresso da preparação escolhe um dos quatro quadros. Ataques físicos e arremessos mantêm a folha de ação. `GameCanvas` usa a indicação `ultimate` do registro para a Ultimate do jogador, Guardião e Mega Elite.
- `handGestureForTechnique` seleciona a folha de Shino para o enxame e a esfera, a de Dosu para o amplificador, a de Zaku para as ondas cortantes e a de Kin para o genjutsu dos sinos. O arremesso de senbon de Kin usa a animação de ação.
- O sexto lote aplica o gesto de Tenten só na Ultimate, o de Chōji na Expansão e na Ultimate, o de Kiba na Presa sobre Presa e na Ultimate e o de Iruka na Formação de Selamento e na Ultimate. A ativação da Expansão usa o caminho de preparações de `GameCanvas` para exibir o selo. `CASTING_CENTER` guarda os dois pontos de apoio deslocados, de Temari e Kiba.
- As folhas Hyūga usam o mesmo seletor de gesto para ofensas de palma, defesa de Hinata e preparo da rotação de Hiashi. A escolha da animação só controla a apresentação. Essas técnicas mantêm a classificação Taijutsu e o caminho de dano e recarga.
- `CASTING_ALTERNATES` associa as técnicas de um mesmo gesto e sua folha alternativa à forma. Em `playerMotion`, a seleção aponta a textura de Cinzas Ardentes de Asuma, a do selo de uma mão de Haku ou a de impacto de Sakura Byakugō. Cada folha segue as mesmas regras de direção e recorte da folha principal. O controlador do Asuma mantém o atlas anterior para outras ações.
- As novas folhas principais cobrem o soco no chão de Sakura Shippuden, o selo de Sakura Byakugō, a invocação de Tsunade Sannin e a regeneração de Tsunade Byakugō. A ativação de Byakugou usa o fluxo de preparações. As Ultimates e os golpes regulares usam o seletor de gesto da respectiva forma.
- O seletor das formas avançadas de Sasuke e Kakashi distingue Espada Chidori, foco ocular do Rinnegan e Raikiri do Kamui pelas folhas alternativas. As folhas principais servem às respectivas Ultimates e são selecionadas pelo cadastro da forma. O foco ocular do boneco acompanha o preparo do Susanoo, cuja manifestação e arma são desenhadas pela camada de efeitos já usada no combate.
- `handSealArt` registra quatro folhas 4×2 para Madara Armadura, Rinnegan, Seis Caminhos e Hashirama Sábio. `handGestureForTechnique` reserva os gestos às técnicas correspondentes. O retrato e as folhas de Sasuke Rinnegan compartilham o cadastro com a arte de derrota.
- O mesmo seletor usa a folha da kunai de Minato Jōnin no arremesso do kit e na Ultimate. Jiraiya Sábio usa a folha do canto na Ultimate e a alternativa ao ativar Modo Sábio. Orochimaru do Som usa a folha principal no Rashōmon Triplo. Kabuto Sábio usa a principal em Hakugeki e a alternativa em Muki Tensei.
- Neji Jōnin e Shikamaru Estrategista têm folhas alternativas para as palmas e a Costura das Sombras. As novas formas de manipuladores de armas, marionetes, insetos e dōjutsu também usam o seletor de gesto por nome e forma.
- `villageNature.ts` constrói as duas variedades de árvore, os bambus e as rochas. A cena agrupa as instâncias em células de 28 metros após a poda das colisões. A raiz de cenário oculta o conjunto durante a arena da Bijū. A textura vem do atlas do ambiente.
- O seletor de execução cobre as 111 versões com folhas de técnica e preserva o fluxo das seis versões de Lee e Guy. Golpes que não usam um gesto dedicado ainda passam pelo atlas de ação da versão.
- `handGestureForTechnique` seleciona o gesto desenhado para a técnica, inclusive nas preparações. O controlador de Haku carrega a folha de uma mão e a dos Espelhos. `CASTING_TECHNIQUES` delimita o uso pela forma e pelo nome. Jogador, ajudante e adversário usam a mesma seleção. Quando Agulhas de Karasu usa a folha de marionetista, a escola Taijutsu continua no cálculo do dano. A folha do leque tem pivô horizontal próprio, espelhado com a pose e restaurado ao trocar de ação.
- `LevelRewardDetails` separa os dados das recompensas de nível em linhas de efeito, métricas e fusão. Os valores vêm dos atributos atuais e do próximo nível oferecido. `rewardFusionHint` usa as receitas reais e o teto da Oficina. A prévia de dano usa o valor por acerto antes de crítico, passivas situacionais e defesa do alvo.
- `enemyRenderer` mantém corpos, contornos e avisos instanciados. A seleção de quadro é UV por instância. Projéteis inimigos usam sprites compartilhados, limite simultâneo e teste de colisão pelo segmento percorrido por quadro.
- `gamabunta.ts` escolhe as quatro poses, emite óleo pela boca e inicia ignição no ponto-alvo. A animação e o impacto compartilham o mesmo relógio. Referência: [Fire Release: Toad Oil Flame Bullet](https://naruto.fandom.com/wiki/Fire_Release%3A_Toad_Oil_Flame_Bullet).
- `techniqueMerge.ts` produz uma técnica a partir de duas receitas; as fusões e combinações são persistidas com os respectivos estados em `CampaignSave`. Combinação reutiliza as duas resoluções originais. Fusão combina naturezas e afixos.
- O retrato Sábio usa os traços de Naruto, Hashirama, Jiraiya, Minato e Kabuto. Orochimaru tem olhos serpentinos para a representação de senjutsu, seguindo a distinção canônica. [Sage Mode](https://naruto.fandom.com/wiki/Sage_Mode)
- A seleção de herói/bioma não recria o cenário decorativo da preparação. O ponteiro é capturado pelo elemento estável da aplicação. A decisão atual fica em `GameCanvas` quando a ficha se sobrepõe ao pool.

- `atlasEffects.ts` anima quatro quadros de Substituição e quatro da aura de Modo Sábio. A aura segue o jogador enquanto o setup está ativo. A prévia reutiliza as duas sequências.
- `VillageEmblem` resolve nome original, abreviação e símbolo para seleção, suporte, missões e mapas. A chave portuguesa usada por `VILLAGE_COMBOS` permanece estável. [Símbolos da Narutopedia](https://naruto.fandom.com/wiki/Module%3AInfobox/icons)


## Oficina, controles, mercador e eventos · 07/11/2026

**IMPLEMENTADO**

- Oficina dos Sapos Sábios com abas Fundir e Combinar, ícones das duas técnicas e ficha acessível pelo botão P. As duas operações compartilham um único uso por zona. Abrir, fechar ou trocar de aba conserva o uso. O consumo ocorre após a união válida. `sagesMergeCandidates` aplica o teto da progressão aos dois níveis tanto na listagem quanto na confirmação.
- O save guarda `campaign.sagesUsedZone`. Ao retomar, a zona usada continua bloqueada. Ao passar para outra zona, há um novo uso. Saves antigos com uniões e sem esse campo consideram o uso consumido na zona atual.
- WASD responde imediatamente. Em teclas opostas sobrepostas, vence a última pressionada naquele eixo. Soltá-la retoma a outra ainda segurada. Diagonais mantêm velocidade normalizada.
- Tab é reservado ao mapa rápido, com movimento e simulação ativos. P abre e fecha a ficha. Fechar a ficha por uma ação do usuário solicita a captura do ponteiro naquele mesmo evento.
- O estoque atual do mercador conserva os preços ao comprar e ao reabrir. Cada novo estoque considera raridade, compras acumuladas, atualizações acumuladas e tempo. O preço da atualização sobe por uso, com desconto dos itens.
- Cada zona sorteia uma Shuriken Amaldiçoada e um Corpo de Ninja. A shuriken concede +8% de dano total e chama emboscada. O corpo chama emboscada e concede um nível ao concluir, mantendo a escolha normal de level-up. O tamanho da onda cresce com dificuldade e zona. O +8% é calibração provisória do protótipo.
- Afiliações filtram a versão representada. As 96 versões possuem bônus de suporte. Curadores recebem regeneração e coleta. Ofensivos recebem bônus de sua escola, preservando os demais efeitos próprios. Valores são originais do jogo e seguem sujeitos a balanceamento.

**PENDENTE**

A revisão visual individual de caminhada, ataque, pulo e dash de todas as 56 versões continua na fila. Este lote não cria novas folhas de ação.

### Arquivos e estado

`src/ui/SagesWorkshop.tsx` e `sages-workshop.css` renderizam a oficina. O evento `shinobi-sages-tab` solicita os pares da aba ativa. O consumo é protegido em `applyMerge`, e a operação válida salva imediatamente. `merchant.prices` guarda as cotações por posição do estoque. Saves anteriores recebem cotações uma vez ao abrir. `campaign.pendingLevels` preserva níveis ainda não apresentados. O corpo em combate pode reiniciar sua onda ao retomar, pois inimigos comuns não são serializados.

## Integração e atlas · 07/11/2026

`directionalArt.ts` separa as folhas de pulo/dash das folhas de ataque por versão; `playerMotion.ts` seleciona a folha por estado sem substituir as poses de lançamento. Novas ações completas: Sasuke Shippuden e Hashirama base/Sábio. Pulo/dash dedicados: Naruto Clássico/Shippuden/Kyuubi, três Lees e três Guys. O mesmo controlador atende ajudantes. Revisão visual de todas as versões: PENDENTE.

`terrainArt.ts` usa atlas próprios de chão para Areia/Pedra/Névoa e plataformas suaves sob `REGIONAL_PLACES`; `GameCanvas.tsx` posiciona o atlas regional de nove construções/marcos. `scripts/pack-sprite-atlas.ps1` normaliza células por transparência, escala uniforme e alinhamento dos pés. Os assets são arte original gerada via ImageGen, sem download de sprites oficiais.

Ao fechar Esc, a simulação depende de foco e ausência de painel, sem exigir captura imediata do ponteiro. O próximo WASD solicita a captura novamente. O Susanoo usa a família do lançador inclusive em técnicas de ajudantes.

## Lote de animações salvo para continuação · 07/11/2026

IMPLEMENTADO: 24 folhas completas adicionais 4×4 de ataque/selo/pulo/dash: Kakashi 1/25, Itachi 1, Minato 1/15, Tsunade 1/15/30, Jiraiya 1/20, Orochimaru 1/15, Hinata 1/15/30, Pain 1, Shikamaru 1/15/30, Tobirama 1, Temari 1/15 e Tenten 1/15. Todas foram empacotadas em células uniformes e registradas em directionalArt.ts, usado também pelos ajudantes. As três folhas completas de Sasuke 15 e Hashirama 1/20 já foram publicadas no lote anterior. Os prompts e referências estão em docs/arte-atlas-2026-11-07.json, gerados com ImageGen.

IMPLEMENTADO: prévia de Susanoo utiliza o mesmo rig WebGL e partículas do combate, escolhendo o estilo pela família do lançador. TypeScript, build e regras passaram após as mudanças.

PENDENTE: criar folhas completas de Kankuro 1/15/30 e Kushina 1 (quatro versões); revisar/refinar ataques antigos de Neji 1/15, Sasuke Genin e Naruto Clássico/Shippuden. A existência da folha não confirma que todas as poses foram aprovadas visualmente. Conferir consistência com o sprite parado, frente/costas e dash esquerdo em cada versão e como ajudante.

O script scripts/verify-motion-atlases.mjs exercita o controlador em fixture isolada e produz artifacts/motion-review.json e quatro folhas de contato. A primeira execução tinha duas instâncias de Three.js; corrigido o import por scripts/motion-review-entry.ts. Conferir o resultado final antes de considerar a auditoria completa.

Continuam pendentes: inspeção visual dos quatro mapas, prévias/efeitos em combate de todos os lançadores, sons com licença verificada e uma run prolongada de três zonas até bijuu/saída/ranking. Preservar o balanceamento existente conforme instrução do usuário. Não publicar artifacts/sb-swishes-source.zip: é um arquivo preexistente de origem/licença não verificada.

## Rodada 52 · 12/11/2026 — áudio, preparação, selamento e arte

- `src/audio/music.ts`: início no carregamento, tentativa da mesma faixa no primeiro clique se houver bloqueio e token para rejeições antigas.
- `src/ui/BuildPlanner.tsx` e `src/mission-planner.css`: resumo por categoria, prévia de técnicas e editor de táticas. `src/ui/MapSelect.tsx`: tática e Arsenal salvos. As chaves de armazenamento existentes são mantidas.
- `src/scene/GameCanvas.tsx`: tintas de altar, bênçãos de dois grupos, drop compacto e persistência de candidatos caídos no save de campanha. A configuração de captura é lida ao interagir.
- `src/scene/playerMotion.ts` desenha HP numérico no plano dos pés. `directionalArt.ts` seleciona as três folhas 4×4 novas.
- `src/scene/techniqueEffects.ts`, `susanooFx.ts` e `kuroari.ts`: assinaturas visuais e atlas. `TechniquePreview.tsx` e `SkillIcon.tsx` usam as folhas das invocações.


## Elenco expandido e atlas de efeitos (rodada 53)

`rosterExpansion.ts` fornece kits, versões, passivas, missões e atlas. `directionalArt.ts` e `playerMotion.ts` aplicam os quadros em jogador, ajudantes e inimigos de elenco. `techniqueVisualProfiles.ts` liga os motivos ao atlas. `techniqueEffects.ts` usa os mesmos efeitos no campo e na prévia, com detalhes 3D e partículas limitadas. `currentItemName` migra itens de reviver nas runs salvas.

## 15/11/2026 · Ranking online, casting e fusões

O cliente usa src/game/onlineRanking.ts e a função Netlify em netlify/functions/ranking.mjs. PostgreSQL contém registros validados e projeções transitórias. No jogo, src/game/combat.ts centraliza chance por nível, src/game/techniqueMerge.ts define receitas e src/game/dojutsu.ts identifica o olho usado em cada fase. GameCanvas integra gravidade, VFX e acertos. A câmera mantém a inclinação comandada e o relevo pode encobrir o jogador pela profundidade.

### Guia do jogo

A rota de hub guide monta GameGuide com as teclas em uso. A página reaproveita maps.ts para fases do clima, npcs.ts para regras de Iruka, Ebisu e Totem e roulette.ts para as casas da Tsunade. A origem do tempo de espera do clima é WEATHER_WAIT em maps.ts. Na descrição de mecânicas, consulte os pontos de entrada de GameCanvas.

O glossário usa src/game/glossary.ts como catálogo pesquisável. A verificação de regras exige cobertura de todos os campos públicos de Stats. O GameGuide renderiza assuntos e exemplos. A barra superior do hub exibe o saldo de Lamens e a rota de prévia estática saiu de Page.


## Componentes apresentados na branch de validação das vilas

- **Traçado:** `villageLayout.ts` registra portões, praças, vias, pontes e áreas de evento. `villageDistricts.ts` registra lotes e fachadas. `villageTerrain.ts` nivela lotes e preserva a clareira de Hagoromo.
- **Geometria:** `villageArchitecture.ts` agrupa fachadas por região e por material numa textura compartilhada. `villageScenery.ts` acrescenta árvores, marcos e pontes e descarta materiais ao sair. Em Konoha, `leafLandmarkLayout.ts` localiza o pátio e a clareira, `academySwing.ts` anima o assento e as cordas e `memorialStone.ts` monta a pedra e seu apoio. O snapshot publica os marcos para `MapOverlay.tsx` e o GPS.
- **Movimento:** `collision.ts` guarda as fundações. `villageTraversal.ts` usa a direção atual e a altura de apoio para subir, alcançar o beiral, descer e restaurar a posição.
- **Efeitos:** `susanooFx.ts` mantém estilos articulados por portador, com armas, movimento e cores específicos.


A revisão acrescenta `SavedRun.villageSeed`. `createVillageLayout()` calcula os lotes compartilhados pela geometria e pelo terreno, `shuffledVillageSites()` deriva a ordem por zona e `moveVillageActor()` testa apoios e colisões em subpassos do deslocamento.


Na expansão de Konoha, o piso e a colisão das escadas usam o mesmo perfil de degraus. `createVillageGround()` agrupa os lotes em células de 8 m para amostrar a altura. `resolveBig()` consulta uma grade de fundações para os inimigos.


`missionStructures.ts` gera os volumes dos postos de missão e as faces fixas dos NPCs. `landmarkRelief.ts` usa perfis do alfa do atlas para fechar o verso dos monumentos e descreve a rota de saliências do Monte Hokage. `water.ts` usa material padrão com onda, normal e transparência por profundidade. `GameCanvas.tsx` configura o mapa de sombras local conforme a qualidade.

Em Konoha, `villageLayout.ts` fornece as faixas de cobertura das ruas e praças. `villageTerrain.ts` usa as faixas para nivelar suas bordas e `terrainArt.ts` grava pesos de material na máscara, amostra o atlas no shader e guarda a pintura em cache por semente.

`mapBoundary.ts` monta a cerca alinhada a `WORLD_LIMIT` e o bosque exterior de Konoha. `heightField.ts` calcula a folga da câmera contra o terreno amostrado. `landscape.ts` combina o panorama com uma superfície que cobre o entorno do chão quadrado. A base do relevo em `landmarkRelief.ts` é ajustada à encosta por vértice.

`landmarkRelief.ts` projeta a textura `leaf-statue-backs-v1.png` sobre o verso de Hashirama e Madara. `dropSprites.ts` mantém as âncoras das artes e a sombra reutilizada. `fallenShinobi.ts` dobra a malha pelos segmentos da perna e do tronco, e expõe o estado `ready` após o assentamento.

`terrainGeometry.ts` subdivide e costura as células de margem. `water.ts` controla as ondulações e a opacidade de contato, e `terrainArt.ts` pinta o leito contínuo e a cobertura das ruas. `missionNpcs.ts` anima a pixel art dos NPCs e do Totem. Resolve família e forma pelo mesmo ID usado no retrato. O Plano do Shikamaru escolhe a versão Estrategista para todas as vistas. A instância da cena compartilha texturas e normaliza a silhueta de cada recorte. A malha ancorada nos pés usa tempo de renderização, também quando o cronômetro de missão está pausado. A imagem da versão que já está disponível serve de apoio enquanto o ângulo selecionado carrega. O alvo de clique fica fixo no mundo. `public/assets/shinobis/*-perfil-costas-v1.png` fornece os ângulos adicionais para Ebisu, Teuchi e Sapos Sábios. As outras vistas de NPC vêm das folhas do elenco. `missionStructures.ts` cuida das construções de evento. Os bairros e fachadas regionais vêm de `villageDistricts.ts` e `villageArchitecture.ts`.


### Escala dos NPCs e das invocações

`missionNpcs.ts` define a altura dos NPCs por personagem, com multiplicador de vila para os humanos. A malha e o alvo de clique herdam a mesma escala a partir do apoio no solo. `GameCanvas.tsx` usa a altura visual na descoberta dos NPCs e a distância de interação no aviso e no E. `gamabunta.ts` mede o apoio pelo atlas, usa o piso sob a invocação e calcula o jato a partir da boca. A prévia usa o mesmo atlas em escala ajustada ao enquadramento.

`menuPortraitRegion` entrega a imagem individual da forma Academia de Sasuke e Sakura ao `CardPortrait`. `portraitRegion` entrega a região do atlas de ação aos consumidores de sprites em missão.

## Clima, drops e captura · 26/11/2026

A escala visual do arroz e dos pergaminhos fica em `GROUND_LOOT_SCALE` de `dropModels.ts`. O mesmo ajuste vale para as malhas individuais do mapa e os lotes de drops de monstros. O tamanho das sombras de missão usa os mesmos multiplicadores.

`maps.ts` compartilha o sorteio de clima. `GameCanvas.tsx` restaura a marca de origem do Mega, exclui esse ator da captura e expõe cor de areia e segundos restantes a `WeatherOverlay.tsx`. As camadas de partículas de `hud-dock.css` usam pequenas texturas repetidas. `guizos.ts` define a regra de coleta e as cores. `dropModels.ts` monta malhas em cache para guizos, shurikens e onigiri. `RyuCost.tsx` usa os custos das transações. `fallenShinobi.ts` deforma a arte da forma com pivôs de canela, coxa, tronco e cabeça. A captura passa a aceitar E após o assentamento.

A direção de arte para volumes reais de personagens fica em `skills/criar-personagem-3d/SKILL.md`. O estudo de imagem gerada e o teste de OpenGL são prévias externas.


## Cenas e folhas adicionais · 27/11/2026

`src/game/missionArenas.ts` define limites, piso e posição da porta. `src/scene/missionArenas.ts` monta a Floresta da Morte, a sala e o Espaço do Sábio como grupos que só são construídos quando usados. Conserva o fundo e a névoa originais. `GameCanvas.tsx` define o piso da instância ativa, isola elenco, colisões e drops ao cruzar áreas, restaura a origem do C e salva `examRoom` e `examWon`. O começo da sala usa a condição de tempo e abates existente.

`DEFEAT_SHEETS` em `fallenShinobi.ts` resolve a imagem da versão de forma exata. Mantém um cache de fontes, texturas independentes por corpo e oito quadros de duração fixa. O atlas fica em `public/assets/shinobi-defeat/`. O jogo usa a pose final restaurada enquanto aguarda E.

### Arte das técnicas e recompensas · 01/12/2026

`cloneTechniques.ts` centraliza os metadados do Jutsu Sexy e a relação de quantidade de clones com projéteis. `cloneRunSprite.ts` seleciona frente, costas e espelho da mesma folha usada em combate e na prévia. O controlador de combate resolve o hit e o Encanto no contato. `inventoryArt.ts` liga os 21 IDs de pílula aos PNGs aprovados. A carta do Iruka reutiliza o retrato do elenco.


## Missão cooperativa

`src/ui/CoopPage.tsx` conecta o salão e a missão via `src/game/coop.ts`. `src/scene/coopArena.ts` exibe a arena e as posições recebidas. `server/coopBattle.mjs` controla combate, movimento e progressão. `server/coopRooms.mjs` gerencia conexões, lotação, códigos e resultados. `server/coopRanking.mjs` encaminha resultados verificados para a função do banco.


## Retratos da Academia · v4

`menuPortraitRegion` fornece os retratos v4 da Academia para `CardPortrait` e `HeroPortrait`. `portraitRegion` continua fornecendo o atlas de repouso à cena. A opção `-Smooth` do empacotador é usada para preparar a imagem de interface.


## Homologação do cooperativo e do ranking

`netlify/server/index.mjs` exporta o servidor autoritativo com `/coop/*`. `netlify.toml` prepara o build com Node 24. O roteiro `scripts/smoke-coop-hosted.mjs` cobre dupla casual e, com duas contas de teste, o ranking cooperativo.


## Empacotamento do cooperativo no Netlify

A configuração de rota de `netlify/server/index.mjs` é exportada no próprio entrypoint. O build do Netlify inclui a pasta real de `ws` para que a instância Linux carregue o servidor publicado a partir do Windows.
