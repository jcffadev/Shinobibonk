# Instruções para Codex — ShinobiBonk

Leia primeiro README.md, docs/00-LEIA-PRIMEIRO.md, **docs/19-INDICE-DO-CONHECIMENTO.md** (índice agregador: mapa de cada domínio → onde vive o conhecimento + 6 regras permanentes + manifesto) e docs/18-CONTEXTO-PERGUNTAS-RESPOSTAS.md (direção permanente e registro resumido de perguntas/respostas); consulte os demais docs conforme a tarefa (docs/20 fórmulas/valores e docs/21 elenco são os domínios criados na rodada 36). A base atual executável é React + Three.js em src/; game/index.html é a versão Canvas 2D legada. Histórico em history/ não é fonte de verdade do código atual.

## Antes de qualquer tarefa
Siga `skills/contexto-e-decisao/SKILL.md`: leia o contexto (este AGENTS.md, docs/19 (índice do conhecimento), docs/18, docs/14, docs/13, CHANGELOG e o doc temático da tarefa) e as skills do projeto; use os procedimentos existentes em vez de inventar outros; decida pela ordem decisão do usuário > código (fonte da verdade do que existe) > documentação; feche a rodada com registro completo (TUDO) + commit/push no GitHub. Vale sempre — principalmente após reset de contexto ou troca de agente.

## Documentação contínua
- **Documentar TUDO (regra do usuário, 11/11/2026):** toda alteração — código, configuração, controles, assets, sistemas, skills, textos, decisões, testes — entra no registro na mesma tarefa, sem exceção: `CHANGELOG.md` atualizado em toda mudança, `docs/14` com o pedido integral + resposta, `docs/18` com resumo/direção e `docs/13` com o que falta.
- Sempre que alterar código, configuração, controles, assets ou sistemas, siga `skills/documentar-projeto/SKILL.md` e sincronize os Markdown afetados na mesma tarefa.
- Mantenha README.md, docs/00-LEIA-PRIMEIRO.md, docs/12-ARQUITETURA-E-ESTADO-DO-CODIGO.md, o documento temático e CHANGELOG.md alinhados ao estado real.
- Para toda nova solicitação do usuário, registre o pedido e a resposta em `docs/14-CONTEXTO-DO-CHAT.md`. Inclua mensagens complementares da mesma rodada e preserve dados sensíveis fora do arquivo versionado.
- Na mesma tarefa, atualize o resumo da rodada (§4) e a direção/estado (§2/§5) em `docs/18-CONTEXTO-PERGUNTAS-RESPOSTAS.md`. O texto integral fica no docs/14; nunca apague entradas passadas do docs/18 — decisão nova substitui a antiga com data, sem remover.

## Skills de arte e movimento
- Para protótipos e produção de personagens em 3D, siga `skills/criar-personagem-3d/SKILL.md`.
- Para criar ou integrar arte, siga `skills/criar-arte-shinobibonk/SKILL.md`; para movimento, pulo, dash e animação dos shinobis, siga `skills/movimentar-shinobi/SKILL.md`.
- Para criar ou reformar um mapa (terreno, horizonte, câmera, construções, vila canônica), siga `skills/criar-mapa-shinobibonk/SKILL.md`.
- Para medir ou calibrar balanceamento (vida, dano, nascimentos, XP, recargas, itens, Final Swarm), siga `skills/simular-partida/SKILL.md`: simule partidas sem navegador (`scripts/simulate-run.mjs`, `scripts/simulate-batch.mjs`) antes e depois da mudança.
- Todo novo shinobi jogável entra com repouso, caminhada direcional, ataque, pulo e dash/esquiva testados em cada versão. O deslocamento em WASD usa a corrida com braços para trás, em cinco vistas com quatro quadros cada. Seleção, ficha e ranking compartilham o retrato em três quartos da versão. Ajuste o centro pela silhueta do quadro. Para efeitos siga `skills/animar-jutsu-webgl/SKILL.md`. Use a arte estática da forma e as técnicas do personagem como referências. Na revisão do elenco existente, preserve Naruto Academia e Manto da Kurama conforme pedido do usuário.
- Claude Code e Codex trabalham no mesmo repositório: antes de começar, rode `git status`/`git pull` e leia `docs/13-PENDENCIAS-PARA-CONTINUAR.md` (fila em andamento). Ao terminar, documente e faça commit + push para o outro agente continuar na mesma página.

## Política de testes

**Mesmo programa para todas as IAs (Claude Code, Codex, Qwen):** `TESTAR_JOGO.bat` (leve · equilibrado · profundo), que roda `scripts/run-tests.mjs` e `scripts/mutation-check.mjs`, sem navegador. Onde ler as instruções:

- **Codex:** lê este `AGENTS.md` sozinho.
- **Claude Code:** lê o `CLAUDE.md`, que aponta para cá.
- **Qwen Code:** por padrão só carrega o `QWEN.md`. O `QWEN.md` aponta para cá, e `.qwen/settings.json` (`context.fileName`) faz o Qwen carregar também este `AGENTS.md`. Se o Qwen não achar as regras, rode `/memory refresh` ou abra-o na pasta do projeto.

Antes de executar testes, consulte:
`docs/development/TESTING_POLICY.md`

Respeite as restrições temporárias de execução de navegadores.
Não execute testes E2E com navegador sem autorização explícita.

- **Restrição de navegador (14/11/2026):** vale para Claude Code, Qwen e Codex. Consulte a §A da política central.
- Use o perfil **EQUILIBRADO** como padrão (`TESTAR_JOGO.bat`): tipos, testes por código com cobertura e build, sem navegador. Registre a validação visual/de fluxo pendente conforme a política.
- Toda mudança de regra de jogo vem com teste em `tests/` (ver "Como acrescentar testes" na política). Suba o mínimo em `tests/minimo.json` e, para regra importante, acrescente uma mutação em `scripts/mutation-check.mjs`.
- Não execute testes pesados sem necessidade, nem duas suítes ao mesmo tempo. Não deixe processos órfãos.
- Validação pendente não é aprovação: reporte com os status PASSOU / FALHOU / INSTÁVEL / NÃO EXECUTADO / NÃO MENSURÁVEL.
- A política central é a referência: não copie as regras dela para outros documentos.

## Publicação no GitHub

- Claude Code, Codex e Qwen seguem skills/proteger-publicacao/SKILL.md em mudanças de contas, ranking, credenciais, banco, hospedagem e instalador.
- Ao fim de **toda** tarefa que alterou arquivos, depois de documentar e verificar, siga `skills/publicar-github/SKILL.md`: commit em português e push para `origin main` (`https://github.com/jcffadev/Shinobibonk.git`). Nunca use force push. Nunca publique credenciais (ex.: `Feedback da versão.txt`, que está no `.gitignore`).

## Publicação no Netlify

- O usuário publica manualmente no Netlify quando quiser. Valide as alterações na pasta principal e siga o fluxo de GitHub do projeto. Só faça deploy ou atualize uma prévia no Netlify quando o usuário solicitar isso explicitamente para a rodada.

## Material do jogo de referência (zero rastro)
- **Decisão permanente (11/11/2026):** nada referente ao jogo de referência no projeto nem na publicação — nenhum arquivo, nome ou valor copiado em `src/`, `docs/`, `README.md`, `CHANGELOG.md`, `skills/` ou em commits.
- Ao receber material sobre o jogo (prints, vídeos, tabelas, textos, ou o nome em conversa): siga `skills/referencia-externa/SKILL.md` — consumir o conteúdo, anotar tudo que for aprendido no contexto arquivado **fora** do projeto e nunca manter o arquivo no projeto.
- Propostas extraídas do material são PROPOSTAS (aguardando o usuário), nunca parâmetros aprovados.

## Regras de colaboração

- Direção de 25/11/2026: Codex cuida de arte, imagem, efeitos, animação e apresentação 3D. Claude Code e Qwen cuidam da calibração de balanceamento e regressões de sistemas. Consulte a divisão vigente em [docs/13](docs/13-PENDENCIAS-PARA-CONTINUAR.md#divisão-entre-os-agentes--25112026).
- Pasta principal do projeto confirmada em 12/11/2026: `C:\Shinobibonk projeto - Copia\ShinobiBonk_Codex_Projeto_Completo`.
- Fale em português do Brasil. Seja objetivo, técnico e explícito.
- Classifique fatos como CONFIRMADO, IMPLEMENTADO, TESTADO, PROPOSTO ou PENDENTE. Não declare funcionalidade testada sem execução real.
- Não confunda imagens em references/concept_art com screenshots reais.
- Preserve decisões de gameplay do usuário; quando houver divergência entre código e requisitos, documente e corrija com cuidado.
- Faça mudanças incrementais e registre mudanças no CHANGELOG.md; não declare teste de sintaxe ou jogabilidade sem executá-lo.
- Fonte de conhecimento canônico (vilas, clãs, organizações, técnicas, natureza de chakra/elemento): **Naruto Wiki/Narutopedia** (https://naruto.fandom.com/). Cite a página consultada. Se encontrar fonte mais atualizada ou divergente, avise o usuário para revisar antes de alterar o personagem. Percentuais e atributos de gameplay continuam regras originais do protótipo.
- Terminologia: o atributo `attackSpeed` chama-se **velocidade de ataque** em todo texto (nunca "cadência"). Velocidade de projétil (`projectileSpeed`) é outro atributo.
- Direção de arte (receita do usuário, 06/11/2026): personagens em pixel art chibi (cabeça grande, corpo compacto, silhueta e cores reconhecíveis de Naruto clássico/Shippuden), vistos de câmera elevada; cenário 3D estilizado em visão isométrica (2.5D); resolução-base, proporções e paleta únicas para todo o elenco; animações de caminhada, ataque, dano e Ultimate. Como a câmera gira 360°, a direção preferida a longo prazo é personagem 3D de baixa complexidade com aparência pixelada (alternativa: sprites direcionais de 4/8 direções). Nunca usar sprites ou modelos oficiais. Iruka, Ebisu e Kushina (SVG gerados em scripts/generate-sprites.mjs) devem ser revisados nessa receita.
- Não inclua bibliotecas externas ou ativos de terceiros sem verificar licença e necessidade.

## Invariantes de design
- 4 habilidades comuns em slots 1–4, ativadas **somente automaticamente**, slot 4 desbloqueável na progressão permanente.
- Ultimate natural disponível desde nível 1: R manual; a **tecla Y é obrigatória** e alterna o uso automático (o selo AUTO embutido no botão R faz o mesmo por clique). Não remover Y. A recarga é passiva por tempo e pode receber aceleradores por drop azul (orbe de chakra); Chakra também é usado por ninjas Taijutsu. Itens não concedem Chakra diretamente.
- Drops de novos abates permanecem onde caíram, independentemente de quantos já estão no chão. A atração local e o ímã global acionado pelo jogador iniciam o movimento do drop.
- Drops no chão devem ser distinguíveis (decisão do usuário em 06/11/2026): Chakra/carga da Ultimate = orbe azul; XP = essência roxa (maior para elite/mega elite/guardião); Ryu = moeda dourada com 両; bolinho de arroz = cura 35% do HP máximo (até 2,5% por abate); pílula rosa; item laranja.
- M abre mapa completo; minimapa permanente superior direito. Eventos ficam visíveis após entrar em tela. Guardião, seu selo, portais de progressão, Bijū e chefe do Hagoromo são objetivos registrados ao surgir. NPCs usados deixam os mapas da zona. Tab abre o mapa rápido com clique para traçar rota e mantém a movimentação. P abre ficha/build/itens/pool.
- HUD: nível superior esquerdo, pílulas acima das habilidades, inventário com ícones/quantidades inferior esquerdo; habilidades e pílulas no canto inferior direito.
- 3 shinobi de suporte base +1 por item da run +1 passiva permanente comprada com Lamens = máximo atual 5, sem contar herói.
- Lamens compra desbloqueios pré-run de itens não comuns e níveis da árvore permanente; desbloquear item só o adiciona ao pool. Lamens são ganhos **só pelo desempenho da run**; Ryu da run, itens e pílulas (inclusive a Pílula do Mercador) não geram Lamens.
- Level-up oferece **somente técnicas e pílulas**, nunca itens. Técnicas todas no máximo → só pílulas; pílulas todas no limite → só técnicas. Itens só por recompensas (kunai, shuriken, eventos).
- Remédio do Rock Lee lendário **sem penalidade nem emboscada obrigatória**; Orochimaru é NPC.
- H reduz renderização de efeitos/números sem desabilitar hits; o teto é **1.600 inimigos vivos** (`ENEMY_SCALING.maxEnemies` e `FINAL_SWARM.maxEnemies`; correção do usuário em 14/11/2026: "nosso cap máximo de monstros é 1600"); sustentá-lo com fluidez é meta de performance, não fato validado.
- Geometria de terreno/obstáculos não impede hits dentro da área válida da habilidade.
- Selamento (06/11/2026): até dois encontros de conta por zona, se houver candidatos elegíveis. O **Shinobi para selar** (contorno ciano): selar o DESBLOQUEIA na conta, sem buff, EXP ou drops. Os demais são **Mega Elites** (contorno vermelho): selados viram ajudantes da run e NÃO desbloqueiam na conta. **Elite amarelo** (contorno amarelo) não é capturável: mais forte, mais defesa, sem habilidades, mais Ryu/Chakra/EXP conforme HP e dificuldade. Mega Elites, guardiões e bijū usam técnicas. Elites amarelos usam ataques comuns. Kill reward não duplica.
- Técnicas: cada shinobi tem 1–2 técnicas ÚNICAS; o resto do kit vem da biblioteca compartilhada. Só aprende Neutro + o elemento BASE (afinidade; ex.: Naruto = Vento, pois todas as naturezas só viriam com o Modo Sábio dos Seis Caminhos) + os elementos do próprio kit (+ Sábio para usuários do Modo Sábio). Técnicas do elemento base causam ×1,5 de dano (`NATURE_BONUS`). Compartilhadas entram pelo pool da mesma vila (elemento compatível) ou de outra vila com o mesmo elemento. Únicas de outro shinobi só entram depois de selá-lo pela 1ª vez. Técnicas de outros precisam de 100% de pesquisa para entrar no Plano de build.
- Debug: os parâmetros salvos são a base Genin; Chunin/Jonin/Kage multiplicam por cima.
- Ao remover pílula, recalcular atributos desde as fontes, sem buffs residuais.

## Arquitetura
A aplicação atual está modularizada em React/TypeScript e Three.js; `game/index.html` mantém o protótipo Canvas legado. Consulte `docs/12-ARQUITETURA-E-ESTADO-DO-CODIGO.md` para a estrutura atual. Sprites em atlas são provisórios, não assets finais.
