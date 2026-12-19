# Política de testes — ShinobiBonk

> **Documento central** de testes para todos os agentes (Claude Code, Codex, Qwen e outros) e para o usuário.
> Criado em 14/11/2026 a pedido do usuário. `AGENTS.md` e `CLAUDE.md` apontam para cá; as regras não são repetidas lá.
> Pasta do projeto: `C:\Shinobibonk projeto - Copia\ShinobiBonk_Codex_Projeto_Completo`.
> Node: `%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe`.

## Comandos disponíveis (estado real em 14/11/2026)

| Comando | O que faz | Navegador? | Perfil |
|---|---|---|---|
| `TESTAR_JOGO.bat leve` · `npm run test:leve` | Testes por código (`tests/`) sem cobertura | Não | LEVE |
| `TESTAR_JOGO.bat` · `TESTAR_JOGO.bat equilibrado` | Tipos (`tsc -b`) + testes por código com cobertura + build | Não | EQUILIBRADO (padrão) |
| `TESTAR_JOGO.bat profundo` | Equilibrado + prova dos testes (`scripts/mutation-check.mjs`) | Não | PROFUNDO |
| `npm test` · `node scripts/run-tests.mjs` | Executor dos testes por código com as garantias abaixo | Não | — |
| `npm run test:mutacao` · `node scripts/mutation-check.mjs` | Estraga 13 regras de propósito e exige que os testes acusem cada uma | Não | PROFUNDO |
| `node node_modules/typescript/bin/tsc -b` | Verificação de tipos | Não | todos |
| `node node_modules/vite/bin/vite.js build` | Build de produção | Não | EQUILIBRADO+ |
| `node scripts/verify-rules.mjs` | Regras do elenco, catálogo, técnicas e sorteios (também roda dentro de `tests/`) | Não | todos |
| `node scripts/verify-runtime.mjs` | Fluxo completo do jogo (~63 verificações) | **Sim (Edge headless)** | E2E — ver §A |
| `node scripts/verify-motion-atlases.mjs` | Animação das versões (fixture no navegador) | **Sim (Edge headless)** | E2E — ver §A |
| `node scripts/smoke-browser.mjs` | Fumaça no navegador | **Sim** | E2E — ver §A |

ESLint não está configurado no projeto.

## A. Política temporária de navegadores

**Decisão do usuário (14/11/2026): testes de navegador ficam suspensos para Claude Code, Qwen e Codex até nova autorização explícita.** **CONFIRMADO pelo usuário em 15/11/2026:** "Está para todas as IAs" (substitui a decisão de 14/11 que limitava a restrição ao Claude Code).

A restrição inclui:

- Não abrir Edge, Chrome, Chromium ou Firefox para testes automatizados.
- Não executar Playwright, Puppeteer ou Selenium com navegador, inclusive headless.
- Não executar testes E2E visuais automaticamente (`verify-runtime`, `verify-motion-atlases`, `smoke-browser` e scripts temporários com navegador).
- Não iniciar navegadores por comandos indiretos, scripts ou ferramentas auxiliares.
- Não remover nem modificar testes existentes para contornar a restrição.
- Registrar validações visuais como **PENDENTE DE VALIDAÇÃO E2E** (CHANGELOG e `docs/13`), dizendo o que precisa ser visto.

A restrição é temporária: os testes de navegador continuam no repositório e voltam a ser usados quando o usuário autorizar. `scripts/run-tests.mjs` recusa qualquer arquivo de `tests/` que use navegador, então os testes por código nunca abrem um.

## B. Arquitetura de testes (camadas)

### Campanha e retomada · 19/12/2026

O pedido de testar a campanha, Hagoromo e a Prova Chūnin foi executado localmente no Chrome for Testing, sem Edge. O ensaio criou uma missão pela interface, usou teclas e escolhas reais e acelerou requisitos e dano no fixture de desenvolvimento. Conferiu portais, fases da Bijū, saída, treinos C/X, retomada de batalha e de recompensa, Exame Chūnin com retomada na sala, saves anteriores, quatro pergaminhos com três planos do Shikamaru, entrada das nove Bijū, WASD com Tab, ímã, coleta e clique no marcador. A suíte por código passou com 483 testes. A simulação de Final Swarm rodou em Node, com escolhas de build e sem navegador. Os resultados e limites estão na [fila de validação](../13-PENDENCIAS-PARA-CONTINUAR.md#19122026--campanha-hagoromo-e-exame-chūnin).

### Ensaio autorizado em 17/12 · Horda máxima e efeitos

Chrome for Testing com ANGLE/D3D11 na RTX 5090 a 1440 × 900, V-Sync desligado. Em Konoha, o gancho de teste montou 1.600 inimigos resistentes e manteve o jogador invulnerável. Houve quatro janelas de 10 s na mesma missão, com efeitos ligados, ocultos, ocultos e ligados. Os ataques vieram em cadência fixa pela rotina de combate. Foram executados 51–52 lançamentos por janela.

| Efeitos próprios | Janela 1 | Janela 2 | Média |
|---|---:|---:|---:|
| Ligados | 122,1 FPS | 130,4 FPS | 126,3 FPS |
| Ocultos com H | 155,9 FPS | 159,1 FPS | 157,5 FPS |

O atalho H oculta os efeitos próprios e os números de dano. A horda continuou ativa. O resultado mede este cenário e esta GPU. Na revisão visual, cada uma das 13 folhas apareceu nos dois ângulos, com quatro fases em cada vista e retorno à corrida.

### Comparação após o refinamento das casas de Konoha

Mesmo Chrome, GPU, resolução e sequência de janelas. Semente da vila e posições iniciais da horda fixadas em 6308. Houve 1.600 inimigos e 51–53 lançamentos por janela.

| Efeitos próprios | Antes | Depois |
|---|---:|---:|
| Ligados | 130,4 FPS | 128,3 FPS |
| Ocultos com H | 160,7 FPS | 160,0 FPS |

As capturas usam a mesma cena e câmera por ângulo, tanto da rua quanto acima dos telhados.

### Comparação após o refinamento de Suna, Iwa e Kiri

Chrome for Testing, ANGLE/D3D11 e RTX 5090, a 1440 × 900 e sem V-Sync. Semente 6308 e posições iniciais dos 1.600 inimigos iguais em cada par. Quatro janelas de 7 s por versão, na ordem efeitos ligados, ocultos, ocultos e ligados. A horda permaneceu em 1.600 durante a amostragem.

| Vila | Efeitos ligados antes → depois | Efeitos ocultos antes → depois |
|---|---:|---:|
| Suna | 133,36 → 133,37 FPS | 164,68 → 162,88 FPS |
| Iwa | 126,85 → 128,61 FPS | 155,91 → 160,22 FPS |
| Kiri | 121,32 → 125,21 FPS | 149,91 → 149,11 FPS |

As variações entre execuções também incluem diferenças no tempo de quadro e na quantidade de partículas vivas. O ensaio mede essas missões na máquina de teste.

### Vegetação, pedras e objetos de cenário · quatro vilas

Chrome for Testing, RTX 5090 com ANGLE/D3D11, 1440 × 900 e V-Sync desligado. A mesma semente 6308 e o mesmo posicionamento inicial da horda foram usados por vila. Cada versão foi medida em quatro janelas de 7 s, duas com efeitos próprios ligados e duas com esses efeitos ocultos pelo atalho H. Todas as amostras mantiveram 1.600 inimigos.

| Vila | Ligados antes → depois | Ocultos antes → depois |
|---|---:|---:|
| Konoha | 127,39 → 130,78 FPS | 158,14 → 161,14 FPS |
| Suna | 133,39 → 133,15 FPS | 162,78 → 168,14 FPS |
| Iwa | 129,21 → 134,94 FPS | 154,30 → 166,58 FPS |
| Kiri | 124,80 → 137,43 FPS | 150,17 → 167,85 FPS |

Em Kiri, as chamadas de desenho ao fim das duas janelas com efeitos próprios ocultos passaram de 345 para 117. As capturas usam câmeras pareadas para árvores, rochas, pontes ou arcos e panorama.

### Refinamento da água das quatro vilas

Chrome for Testing com ANGLE/D3D11 na RTX 5090, 1440 × 900 e V-Sync desligado. Semente 6308 e posicionamento inicial da horda fixados. No comparativo final junto à água foram duas janelas de 5,5 s, uma por estado dos efeitos próprios, com 1.600 inimigos e 29 lançamentos por janela.

| Vila | Efeitos ligados antes → depois | Efeitos ocultos antes → depois |
|---|---:|---:|
| Konoha | 135,0 → 133,2 FPS | 161,8 → 162,6 FPS |
| Suna | 133,2 → 127,6 FPS | 163,4 → 155,6 FPS |
| Iwa | 131,8 → 137,7 FPS | 166,2 → 167,5 FPS |
| Kiri | 140,9 → 142,5 FPS | 172,8 → 170,3 FPS |

Uma rodada preliminar no ponto inicial da missão apresentou variação entre janelas. A tabela fixa a cena junto à água e registra o resultado observado nesse equipamento. Em Suna, a amostra junto ao oásis ficou aproximadamente 4% abaixo com efeitos ligados após o refinamento.

### Otimização do oásis de Suna

Comparação com a versão que já incluía o refinamento da água. Chrome for Testing com ANGLE/D3D11 na RTX 5090 a 1440 × 900. Semente 6308, mesma câmera junto ao oásis e 1.600 inimigos em todas as janelas. Quatro janelas de 8 s por versão, na ordem ligado, oculto, oculto e ligado.

| Efeitos próprios | Antes | Depois |
|---|---:|---:|
| Ligados | 134,6 FPS | 139,8 FPS |
| Ocultos com H | 165,2 FPS | 169,3 FPS |

Nas janelas com efeitos ocultos, as chamadas de desenho nas amostras passaram de 132 para 113. As comparações visuais usaram o mesmo instante do relógio da água, com a margem, a superfície e a espuma da cascata no enquadramento.

| Camada | Situação em 14/11/2026 | Onde |
|---|---|---|
| 1. Unitários | **IMPLEMENTADO** — HP, ameaça por zona, bênção do altar, golpes extras, ímã, orientação WASD, configurações | `tests/progressao`, `recompensas`, `movimento`, `configuracoes` |
| 2. Integração | **IMPLEMENTADO (parcial)** — Three.js no Node: corpo caído, áreas das técnicas; regras do elenco/catálogo; ligação do GameCanvas às funções testadas | `tests/cena`, `tests/regras-do-jogo` |
| 3. Simulação headless sem navegador | **PENDENTE** — o laço do jogo vive dentro de `src/scene/GameCanvas.tsx` (React + WebGL). Exige extrair um núcleo de simulação; avaliar impacto antes (ver §Propostas) | — |
| 4. Stress | **PENDENTE** — depende da camada 3 | — |
| 5. Regressão | **IMPLEMENTADO (parcial)** — piso de testes, cobertura mínima e prova por mutação | `tests/minimo.json`, `scripts/mutation-check.mjs` |
| 6. E2E visuais | **EXISTEM, suspensos para Claude Code, Qwen e Codex** (§A) | `scripts/verify-runtime.mjs`, `verify-motion-atlases.mjs` |

Princípios:
- Sempre que possível, testar a lógica de gameplay sem renderização. Regra nova importante vai para um módulo puro em `src/game/` (sem DOM nem Three.js) e o `GameCanvas` só chama esse módulo; os testes provam que o `GameCanvas` usa a função testada, e não uma cópia da lógica.
- Usar as regras reais do projeto (código + `docs/20-SCALING-EREGULAS.md`) como fonte de verdade. Não inventar fórmulas, atributos ou mecânicas.
- Não fazer grandes refatorações só para testar sem antes avaliar o impacto e propor ao usuário.

## C. Cenários de stress (planejados)

Reproduzíveis por seed, rodando no núcleo de simulação headless quando ele existir. Ainda **não implementados** (dependem da camada 3):

- **Monstros:** 1.600 vivos ao mesmo tempo (teto do jogo, `ENEMY_SCALING.maxEnemies` = `FINAL_SWARM.maxEnemies`; correção do usuário em 14/11); movimentação e IA em alta densidade; ataques simultâneos.
- **Combate:** projéteis e habilidades em área; efeitos de status simultâneos; críticos e multiplicadores de dano.
- **Buffs:** temporários e permanentes.
- **Abates e recompensas:** abates simultâneos; drops e coleta de XP; reposição de inimigos.
- **Progressão:** progressão prolongada; inventário e modificadores acumulados; recálculo de atributos após remover item/pílula/buff (sem resíduo).
- **Equipe:** selamento de shinobi e gerenciamento de suportes (máximo 5, recompensa sem duplicação); sinergias de equipe e vila.
- **Chefes:** Mega Elites, guardiões e bijū.

Hoje já há cenários de volume no nível unitário: 4.000 bênçãos por raridade, 500 áreas de técnica seguidas sem crescer a geometria, todas as 114 versões em 5 níveis.

## D. Confiabilidade

- Seeds determinísticas para reproduzir erros (`seeded(n)` em `tests/helpers/load.mjs`) e seeds variadas nos laços de volume.
- Isolamento: cada arquivo de teste roda em processo próprio; módulos que leem o ambiente ao carregar usam `loadFresh`. Nenhum teste depende da ordem de outro.
- Repetir medições de performance (quando existirem) e marcar como **INSTÁVEL** o resultado que oscila entre execuções.
- Validar invariantes: sem recompensa duplicada, sem buff residual após remover item, HP nunca diminui ao subir de nível, tetos respeitados.
- `scripts/run-tests.mjs` **falha** se algum teste falhar, for cancelado, pulado (`skip`) ou marcado `todo`; se um arquivo não executar teste; se o total cair abaixo de `tests/minimo.json`; ou se a cobertura da lógica pura cair abaixo do mínimo.
- `scripts/mutation-check.mjs` prova que os testes detectam defeitos: estraga regras de propósito e exige que cada mutação seja acusada. Os arquivos são restaurados em seguida.
- **Nunca declarar aprovado um teste que não foi executado.** Validação pendente não é aprovação.

## E. Performance e métricas

Quando houver simulação headless (camada 3), coletar: tempo médio por atualização, latência p95 e p99, memória e crescimento ao longo do tempo, entidades e projéteis ativos, tempo total dos testes, erros e exceções.

- Meta de renderização: **240 FPS ≈ 4,17 ms por quadro**.
- Desempenho de simulação sem navegador **não é FPS real**: mede só a lógica. FPS só se mede no jogo com a GPU do usuário.
- O `verify-runtime` (navegador) mede FPS em SwiftShader (renderização por software): também não é FPS de GPU real.
- Hoje o executor registra o tempo total e o tempo por teste. Latência e memória: **NÃO MENSURÁVEL** até existir o núcleo de simulação.

## F. Perfis de execução

| Perfil | Conteúdo | Paralelismo | Meta operacional de CPU* |
|---|---|---|---|
| **LEVE** | Testes por código sem cobertura (`TESTAR_JOGO.bat leve`) | Sequencial | ~40% |
| **EQUILIBRADO** (padrão de desenvolvimento) | Tipos + testes com cobertura + build (`TESTAR_JOGO.bat`) | Sequencial (limitado) | ~65% |
| **PROFUNDO** | Equilibrado + prova por mutação; stress prolongado e repetição quando existirem; navegador **só com autorização** | Limitado | ~85% |

\*Metas operacionais iniciais, não limites técnicos garantidos: monitorar o consumo real e reduzir o paralelismo se a máquina pesar. Hoje todos os perfis rodam os arquivos em sequência (`--test-concurrency=1` / `concurrency: 1`).

## G. Controle de execução

- Uma suíte por vez: não iniciar duas suítes ao mesmo tempo.
- Ler o comando antes de executar e confirmar que não abre navegador (para o agente restrito) nem pesa a máquina sem necessidade.
- Timeouts: `scripts/run-tests.mjs` encerra arquivo de teste travado após 120 s (conta como falha). Comandos longos de agentes devem ter timeout.
- Encerrar subprocessos ao terminar e não deixar servidores de teste ou processos órfãos (Vite, Node, navegador).
- Não rodar stress prolongado sem necessidade, nem iniciar tarefas pesadas automaticamente durante a edição de código.

## H. Relatórios

Todo resultado de teste reportado ao usuário ou registrado em docs usa um destes status:

| Status | Quando usar |
|---|---|
| **PASSOU** | Executado de verdade e aprovado |
| **FALHOU** | Executado e reprovado (com a mensagem) |
| **INSTÁVEL** | Resultado muda entre execuções com o mesmo código |
| **NÃO EXECUTADO** | Não rodou (por política, tempo ou erro de ambiente) |
| **NÃO MENSURÁVEL** | Não há como medir no ambiente atual (ex.: FPS real sem GPU) |

Registrar sempre: versão do código (commit), cenário, seed, configuração/perfil, métricas e limitações. O `run-tests.mjs` imprime data, commit, Node, sistema, núcleos, perfil e tempo total.

## Como acrescentar testes

1. Criar ou estender `tests/<area>.test.mjs` com `node:test` e `node:assert/strict`.
2. Lógica pura de `src/game/` com imports `.ts`: importar direto (entra na cobertura). Módulos de `src/scene/` ou com imports sem extensão: `load()` de `tests/helpers/load.mjs` (Vite dentro do Node, sem navegador).
3. Sorteios com `seeded(n)`; canvas 2D com `installCanvasStub()`; `localStorage` com `memoryStorage()`.
4. Subir `minimoDeTestes` em `tests/minimo.json` para o novo total (nunca abaixar para passar).
5. Regra importante nova: acrescentar uma mutação em `scripts/mutation-check.mjs` que a quebre.
6. Rodar `TESTAR_JOGO.bat` (equilibrado) e registrar o resultado com os status da §H.

## Propostas (aguardando decisão do usuário)

1. **Núcleo de simulação headless** (camadas 3 e 4): extrair de `GameCanvas.tsx` um módulo de simulação sem Three.js/DOM (inimigos, spawn, dano, status, drops, recompensas, selamento) para rodar 1.600 monstros e medir p95/p99 e memória. É uma refatoração grande e arriscada, porque o `GameCanvas` tem ~1.800 linhas com simulação e renderização misturadas. Sugestão: fazer em etapas, uma regra por vez, como já foi feito com altar, ímã e ameaça por zona.
2. **Invariantes de recompensa e atributos** já testáveis hoje sem refatoração grande: recálculo de `calculateStats` ao remover item/pílula, teto de suportes, `lootScale`/`megaEliteHp` por tier.
3. **Baseline de resultados**: salvar o relatório do `run-tests` (contagem, cobertura, tempo) em `artifacts/` e comparar com a execução anterior para acusar regressão de tempo ou cobertura.
4. **ESLint** com regras mínimas (`no-unused-vars`, `no-undef`) para análise estática.
