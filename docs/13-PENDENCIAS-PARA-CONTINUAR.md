# Fila atual do ShinobiBonk · 16/12/2026

## Homologação do ranking e instalador

**Testado localmente.** Migrações em PostgreSQL, permissões do placar, idempotência, perfil e filtros de dupla, trio e quarteto. A interface cooperativa e a abertura da ficha foram conferidas no Chrome for Testing com dados fictícios. O setup Windows x64 interno foi empacotado e o conteúdo de seu arquivo de aplicação foi conferido.

**Pendente.** Acessar os projetos de teste de Supabase e Netlify para migrar, implantar e executar a verificação com conta QA real. Ligar um verificador autoritativo às partidas cooperativas antes de receber resultados públicos. Gerar o setup assinado para o domínio definitivo e testar instalação e partida no Windows com essa origem. [Procedimento](development/RANKING-E-CLAS.md#homologação-do-ranking).

## 19/12/2026 · Campanha, Hagoromo e Exame Chūnin

**Testado em Chrome for Testing.** Três Guardiões, portais, entrada da Bijū, três fases e saída. Hagoromo com C e X, ondas, chefes, relíquia, saque e volta ao campo. Prova Chūnin, entrada bloqueada, retomada na sala de lutas e selamento. Entrada das nove Bijū, quatro pergaminhos com três planos do Shikamaru e migração de recompensa de save anterior. Retomar Guardião em fúria, escolha de saque e treino duplo com um chefe derrotado. WASD durante Tab, rota pelo marcador, consumo do NPC e crédito de recursos no campo. O ensaio acelerou etapas de combate para verificar o fluxo.

**Simulado em Node.** Com Naruto Academia na zona 1, semente 17 e conta no máximo com desvio bom, Genin chegou a 14,4 minutos totais. Chūnin, Jōnin e Kage chegaram a 10,8, 10,7 e 10,1. Com conta nova e desvio médio, os mesmos cenários terminaram em 9,9, 5,3, 6,1 e 3,6. Cada simulação fez escolhas de técnicas e pílulas e comprou recompensas conforme a economia. Nenhuma fórmula foi alterada.

**A seguir.** Verificar a sessão de ranking implantada com Supabase e conta de teste. O teste local de autenticação e submissão usa um provedor simulado. O placar competitivo em equipe depende da validação de resultados pelo servidor. A distribuição do instalador Windows depende da configuração de publicação. Continuar a vistoria visual do elenco, do áudio e dos eventos em partidas completas.

Otimização do oásis de Suna concluída. O comparativo usa o mesmo quadro de água e registra a horda de 1.600 inimigos no Chrome.

Refinamento da água, dos rios, margens e cachoeiras concluído nas quatro vilas com capturas pareadas e ensaio no Chrome.

Vegetação, rochas e estruturas de passagem das quatro vilas refinadas. As cenas pareadas e o teste de horda máxima foram capturados no Chrome.

Refinamento de fachadas e telhados aplicado em Konoha, Suna, Iwa e Kiri. As três vilas regionais foram capturadas e medidas com horda máxima no Chrome.

**Revisão de 17/12.** Os 13 gestos foram conferidos no Chrome e o ensaio com 1.600 inimigos foi feito em Konoha. Falta comparar o custo das fachadas entre as vilas e avaliar folhagens nos limites de zoom. Os 102 usos de Kunai Tática e Shuriken mantêm a pose de arremesso do lançador por decisão da revisão.

**PENDENTE DE VALIDAÇÃO E2E** em 17/12. Conferir na missão a leitura do indicador do Raikage com partículas, a altura de Kiba e Naruto e as trocas de figurino. A triagem dos 215 usos está concluída.

## Primeira temporada · Até o Exame Chūnin

- **Implementado.** O elenco elegível termina no episódio 67. Só Naruto, Sasuke e Sakura da Academia começam jogáveis. Hiruzen é o único Kage que exige todos os 32 outros selamentos. [Missões e elenco](21-ELASTAO-DE-HEROIS.md#kages-da-primeira-temporada--08122026).
- **PENDENTE DE VALIDAÇÃO E2E.** Conferir as telas em contas novas e antigas, abrir a lista de capturas pendentes do Sarutobi, concluir a última captura e selar Hiruzen na missão.

## Codex · Resumo da fila

1. **Cobertura inicial do elenco concluída.** As 117 versões têm folha própria para pelo menos uma técnica ou seus golpes de Taijutsu. Continuar a revisão por técnica, refinando os gestos que ainda usam o atlas de ação. **PENDENTE DE VALIDAÇÃO E2E.** Conferir em missão as vistas do Sasuke da Quarta Guerra e o sincronismo dos gestos dos lotes novos com os efeitos. [Matriz de cobertura](development/COBERTURA-DE-VISTAS.md#selos-de-mão--04122026).
   - **PENDENTE DE VALIDAÇÃO E2E** após a [revisão por técnica](development/COBERTURA-DE-VISTAS.md#revisão-por-técnica). Conferir giro do Kaiten, impactos dos chutes, mãos e esferas com partículas, pivôs no espelho e troca de roupa por evolução. Conferir também olhos, Rasenshuriken, selo do Genin e leitura sob horda nas nove Ultimates.
2. **Elenco, cliques e animação em partida.** Conferir cartas com cursor preso e Tab, NPCs e monstros em rotação de câmera, corrida ao atacar, quedas até o selamento e as versões da Academia.
3. **Combate e arenas em partida.** Conferir entrada e golpes das Bijū, efeitos de jutsus e fusões, Prova Chūnin e Hagoromo com C e X, incluindo a coleta e a saída. [Arenas](01-CAMERA-MAPAS-EVENTOS.md#arenas-de-evento--27112026) · [Efeitos](24-AUDITORIA-DE-EFEITOS.md).
4. **Mapas e desempenho.** Vistoriar água e travessia nas quatro vilas, o mirante, escadas e telhados de Konoha e o FPS de GPU com a horda cheia.

O mapa de teste 3D permanece pausado. A arte do Jūbi espera o evento próprio. O clima já foi confirmado em partida pelo usuário. As verificações com navegador seguem a política de testes.

A revisão offline executou 95 cenários focados de vilas, travessia, controles, elenco da Academia, temporada, quedas, Bijū, fusões, Exame Chūnin, Hagoromo, contagem da horda e ranking com provedor simulado. Todos passaram. A qualidade de renderização e o FPS de GPU ainda exigem a revisão em partida. A validação do ranking hospedado exige ambiente de teste configurado.

**PENDENTE DE VALIDAÇÃO E2E.** Conferir os cards de nível com técnica nova, melhoria, pílula e fusão no plano. Exercitar o clique, as teclas numéricas e o foco em telas largas e estreitas.

### Outros trabalhos

- **Arte.** A cabaça aparece na corrida frontal e traseira dos três Gaaras na inspeção offline. Conferir com a câmera rodando em partida. Árvores, pinheiros, bambus e rochas das vilas novas ganharam volume. Completar as referências específicas da auditoria chibi. Os modelos de Teuchi e Shikamaru continuam como estudos externos.
- **Gameplay e integração.** Medir a curva dos chefes no Final Swarm com builds fortes e no desafio tardio. Estressar persistência e coleta de drops e o fluxo Guardião → portal → Bijū → saída. A divisão entre Claude Code e Qwen está descrita abaixo.
- **Publicação.** Validar a migração e o ranking hospedado com uma conta de teste, preparar verificação de partidas no servidor antes do ranking de equipes e fechar o instalador Windows. [Estado da publicação](development/RANKING-E-CLAS.md#publicação-online).

## Codex · Proporção na cena · 08/12/2026

- **Implementado.** NPCs humanos e Hagoromo +15%, Sapos Sábios +12% e Gamabunta ×2,05. A técnica do Naruto e a Ultimate do Jiraiya usam o mesmo atlas da invocação. [Cenário](01-CAMERA-MAPAS-EVENTOS.md#proporção-dos-npcs-e-gamabunta--08122026).
- **PENDENTE DE VALIDAÇÃO E2E.** Conferir leitura dos NPCs perto de tendas e paredes, clique no Zetsu, E nos Sapos Sábios, enquadramento do Hagoromo e pés e boca do Gamabunta ao invocar em desníveis e com a câmera girando.

## Codex · Academia e itens no chão · 08/12/2026

- **Implementado.** Sasuke e Sakura da Academia usam 13 folhas chibi v2. As poses v1 são a referência da skill de pixel art alternativo.
- **Implementado.** Bolinho e morro de arroz têm redução visual de 25%, pergaminhos de 15%. A sombra dos objetos de missão acompanha a redução.
- **PENDENTE DE VALIDAÇÃO E2E.** Comparar o trio na seleção, ficha e partida. Conferir caminhada, corrida, pulo/dash, selos, arremesso, soco/chute e queda. Verificar leitura dos itens reduzidos com zoom, clima e horda.
- **Implementado.** Os cards de Sasuke e Sakura na seleção usam arquivos individuais exportados da pose de repouso v2. O teste renderiza a grade e o detalhe sem navegador. Falta conferir o enquadramento no jogo aberto.

## Codex · Cliques e animação · 06/12/2026

- **Implementado.** As opções em missão aceitam clique imediato e preservam o clique com o cursor preso. NPCs animam com o relógio visual; a pose de inimigos é liberada em interrupções.
- **PENDENTE DE VALIDAÇÃO E2E.** Conferir cartas com mouse preso, Tab quando abre escolha, NPCs durante diálogos e as transições de ataque de monstros sob controle.

## Codex · Corrida e selos · 04/12/2026

- **Clima confirmado pelo usuário em partida.** Saiu da fila de verificação ativa.
- **Corrida integrada.** Durante a entrada de movimento no chão, ataques, preparações e Ultimates mantêm a corrida visível. **PENDENTE DE VALIDAÇÃO E2E:** conferir a troca ao parar e a pose dos Guardiões e Mega Elites durante a preparação.
- **Selos auditados.** Sete versões têm folhas dedicadas e outras versões usam quadros de ação ou Taijutsu. A produção dos selos específicos que faltam continua registrada na [matriz](development/COBERTURA-DE-VISTAS.md#selos-de-mão--04122026).

## Codex · Água, Monte Hokage, horda e Hagoromo · 02/12/2026

- **Integrado e conferido offline.** Malha e rota do Monte Hokage, água das quatro vilas e contador da horda separado do FPS. Simulação repovoou as zonas 2 e 3 com o ritmo de abertura e os bônus da missão.
- **Integrado e conferido offline.** Hagoromo sorteia a raridade no C, e X com três chaves abre dois chefes e saque de seis itens. Itens ficam fora do banimento. Sorte aumenta a qualidade de técnicas e pílulas.
- **Pendente em partida.** Checar visibilidade em câmera girando, subida física do mirante, FPS em água e horda, números do HUD após ambos os portais, abertura e coleta nos dois modos do Hagoromo.

## Codex · Corrida, ícones e Sapos Sábios · 02/12/2026

- **Integrado e conferido offline.** Corrida com prioridade em oito direções, catálogo visual, aumento de escala dos Sapos Sábios e impactos das nove Bijū. [Auditoria](24-AUDITORIA-DE-EFEITOS.md#corrida-ícones-e-bijū--02122026).
- **Pendente em partida.** Conferir a escala e o E nos Sapos em vilas diferentes, a troca de pose entre corrida e ataque, a leitura dos novos ícones no HUD e os golpes e a entrada das Bijū com câmera girando e horda. Continuam na fila as quedas, o Exame, o Hagoromo, a travessia e o desempenho das quatro vilas.

## Codex · Dash aéreo e revisão dos jutsus · 02/12/2026

- **Integrado.** Shift aciona o dash durante o pulo. Confirmar em partida sobre os beirais, escadas e no retorno ao chão com a câmera girando.
- **Integrado.** Os 13 efeitos da auditoria usam modelos animados na prévia e em combate. Conferir alcance e impacto com horda e com guardiões. Os impactos das nove Bijū foram animados na revisão seguinte. A entrada e a integração dos golpes ficam para conferir em partida. [Auditoria](24-AUDITORIA-DE-EFEITOS.md#revisão-dos-13-jutsus--02122026).

## Codex · Telhados e escadas de Konoha · 02/12/2026

- **Corrigido e testado offline.** Os pés seguem as inclinações e os beirais em Konoha. A subida do jogador e o dash seguem os degraus. A lateral alta permanece sólida e a lateral baixa dá apoio somente ao pisar na escada.
- **Pendente em partida.** Conferir apoios com a câmera em diferentes ângulos, passagem sob o portão e retomada de um salvamento no telhado. A entrada e os impactos das Bijū seguem na fila de validação gráfica. [Travessia da vila](01-CAMERA-MAPAS-EVENTOS.md#telhados-e-escadas-de-konoha--02122026).

## Codex · Teste 3D em Konoha · 01/12/2026

- **Pausado.** Acesso ao **Mapa de teste 3D** retirado do menu inicial. O modelo revisto no ComfyUI será fornecido pelo usuário quando quiser retomar. O rig e a prévia da corrida ficam no estudo local. [Registro](01-CAMERA-MAPAS-EVENTOS.md#mapa-de-teste-3d--naruto-academia).
- **Para a retomada.** Revisar proporção, silhueta e deformação do modelo enviado pelo usuário em repouso, corrida, pulo, dash, selos e queda. Sakura e Sasuke seguem como estudos externos.

## Codex · Arte de combate · 01/12/2026

- **Integrado e conferido offline.** Efeitos acionados em combate para as 34 ferramentas do Hagoromo, animação para as 24 fusões com receita e os seis corpos do Nagato com suas ações. [Auditoria](24-AUDITORIA-DE-EFEITOS.md#arte-de-combate--01122026).
- **02/12 · Caminho Animal.** As oito criaturas estão integradas com duas aparições por ultimate, alternadas entre os usos. Falta conferir a legibilidade e a direção com terreno, câmera e horda em partida. [Caminho Animal](24-AUDITORIA-DE-EFEITOS.md#caminho-animal--02122026).
- **Pendente em partida.** Conferir legibilidade com horda, áreas de acerto, poses, H e encerramento dos efeitos nas transições de zona. A conferência do Exame, Hagoromo, Bijū e quedas continua na fila.

## Retomada de Codex e Claude · 30/11/2026

- **Codex · Time 7 em pixel art 3D.** Naruto Academia, Sakura Genin e Sasuke Genin têm pranchas de volume e pranchas com o acabamento pixel art. As malhas de teste em repouso foram renderizadas numa composição offline de Konoha na escala do jogador. Faltam UVs contínuas nas laterais, rig e animação de queda no acabamento aprovado. [Receita de criação](../skills/criar-personagem-3d/SKILL.md#acabamento-pixel-art-do-time-7).

- **Codex · arte dos consumíveis.** A base conferida (`77b8ec4`) tem 21 IDs no catálogo de pílulas. O estudo externo traz uma silhueta em PNG por efeito, com controle de leitura em 30 px. Os 21 PNGs foram conectados aos IDs do catálogo. Falta a revisão de leitura no HUD em partida.
- **Codex · animação e cenário.** Jutsu Sexy tem nova arte, prévia e Encanto. Tajū Kage Bunshin mantém a sequência aprovada. Falta conferir em partida o Encanto, o áudio do Kage Bunshin e os círculos. O Jūbi tem arte para evento futuro. Refinamento de Teuchi e Shikamaru no Blender continua como estudo externo. A cabaça do Gaara e conferência visual das quedas, Exame Chūnin, Hagoromo e Bijū continuam na fila.
- **Claude Code · gameplay.** Último lote publicado em `77b8ec4`. Ficaram implementados a temporada e seus desbloqueios, desvio de obstáculos, as 25 passivas de ferramentas, 10 clones na ultimate do Naruto Academia, a lista de banidos, o pool inicial de 9 a 12 técnicas, uma união por zona e a exibição de quem ensina, nível e escala. Os próximos passos registrados são revisão da curva de Guardião e Final Swarm e validação em partida de combate, progressão e desbloqueios. A prioridade aguarda a decisão do usuário.
- **Elenco conferido.** Existem 115 IDs e 115 folhas de queda. A nota de 26/11 menciona 118 referências de arte. A temporada contém 45 IDs, com 70 versões restantes em “Em breve”. A auditoria de retomada executou 18 testes de elenco, arenas e arte offline.


## Divisão entre os agentes · 25/11/2026

**Claude Code · Balanceamento**

> Fila combinada com o usuário em 25/11: (1) avanço da arena por dificuldade e planos; (2) dano de nível alto × Final Swarm; (3) calibrar o pacote de status; (4) fusões (**receitas, cartão novo e ficha aplicados em 25/11**; Codex: ícones e efeitos próprios); (5) selos de mão (**lógica feita em 25/11**, sem arte nova; Codex: folhas de selo dos outros personagens); (6) **feito em 25/11 (Prova Chūnin, ver "Eventos do anime" abaixo):** missões de evento inspiradas no anime que liberam personagens — ex.: aba Eventos com o mapa da Prova Chūnin; completar todos os objetivos com determinados personagens libera os Chūnin na conta. O usuário descartou árvores bloqueando, velocidade de elites, Orochimaru Sannin e desempenho de menus.

1. **MEDIDO em 25/11** (`scripts/simulate-bosses.mjs`, [docs/20](20-SCALING-EREGULAS.md#medição-de-guardiões-e-bijū--25112026-claude-code)). Números finitos garantidos por `BOSS_HP_LIMIT`. **DECIDIDO e implementado:** Bijū com 3× a armadura e só os planos da zona 3. Falta sentir a luta em partida. Pedido original: calibrar Guardiões e Bijū com invocações normais e aos +1, +7, +15 minutos e além do Final Swarm. HP da zona pode alcançar trilhões e quadrilhões sem teto de gameplay. Manter os valores numéricos finitos dentro do intervalo suportado e testar precisão de dano e passagem de fase em lutas muito longas.
2. Tomar cerca de **20× a armadura bruta** do Guardião equivalente como alvo inicial para a Bijū. Calibrar o efeito de armadura real no tempo de combate, com janela para desvio e dano sempre possível. Comparar defesa efetiva e dano por golpe para builds novas e fortes.
3. **MEDIDO em 25/11** (cenário C de `scripts/simulate-bosses.mjs`, [docs/20](20-SCALING-EREGULAS.md#missão-até-a-arena-por-dificuldade-e-planos--25112026-claude-code)): pergaminhos preservados (4 com 3 planos); Guardiões caem em segundos; a Bijū varia de segundos a 25 min conforme o ritmo de invocação. Pedido original: simular Genin, Chunin, Jonin e Kage com zero a três planos do Shikamaru. Registrar HP, defesa, dano, tempo até derrotar e progressão da arena. Preservar os quatro pergaminhos grátis com três planos e a invocação voluntária.
4. **MEDIDO em 25/11** (`scripts/simulate-damage.mjs`, [docs/20](20-SCALING-EREGULAS.md#dano-de-nível-alto--final-swarm--25112026-claude-code)). **APLICADO** (afixos de dano ½ + Final Swarm ×2). Falta sentir em partida. Pedido original: revisar a relação entre dano de nível alto, excesso de proteção e pressão do Final Swarm somente após isolar cada variável da curva do chefe.

**Qwen · Regressões e integração**

1. Conferir a integração de Guardião → portal → próxima zona → Bijū → saída. Incluir entrada de chefe com build de dano alto, pausa, retomar partida, saves antigos e recompensa do Shikamaru.
2. Estressar a coleta por zona com XP, moedas, chakra e cura largados em regiões diferentes. Voltar a uma região deve recuperar os mesmos drops, e novos monstros continuam recompensando. Conferir o ímã global e o retorno à clareira do Hagoromo.
3. Conferir Tab com WASD segurado, clique de rota, retorno do cursor e exclusão de marcadores após o primeiro uso do NPC. Registrar as verificações que ainda dependem de partida visual.
4. Depois de fechar as regressões de missão, retomar verificação do ranking hospedado, validação de resultados em equipe e formatos de coop. Consultar a documentação do ranking.

**Codex · Arte, animação e apresentação**

1. Conferir em partida retrato, selo animado, contador e avisos de onda, chefe e saída no Hagoromo.
2. Conferir em partida as folhas de derrota e as transições do Exame e do Hagoromo. O teste offline confere o cadastro do elenco, 16 rumos de câmera e a liberação do E. [Cobertura](development/COBERTURA-DE-VISTAS.md#derrota-antes-do-selamento--27112026).
3. Revisar os modelos externos de Teuchi e Shikamaru refeitos no Blender. A comparação com os sprites inclui repouso, interação, perfil e costas. Os arquivos editáveis ficam na pasta externa. [Skill de personagens 3D](../skills/criar-personagem-3d/SKILL.md).
4. Conferir em partida os 13 jutsus da auditoria. Conferir a transição da área de acerto para os novos impactos e avaliar a entrada das nove Bijū. Continuar a revisão das transições do elenco e do material 3D dos mapas.
5. Conferir desempenho visual com horda máxima, água, vegetação, sombras, efeitos e zoom. A validação gráfica em navegador segue a política vigente.

## Próximas prioridades sugeridas

1. Conferir o elenco em partida, com foco nas 17 versões ajustadas e no Jūzō como jogador e ajudante. Conferir também a missão e as ações do novo Kakashi dos Dois Mangekyō. O controlador passou pelos oito rumos, ações e retorno ao repouso nas 115 versões. Completar as referências específicas das 97 versões restantes. [Auditoria chibi](development/AUDITORIA-CHIBI-ELENCO.md).
2. Conferir em partida o Susanoo das nove versões que podem usar a técnica, incluindo os novos efeitos de Sasuke e Itachi, a conjuração dos chefes e os Espelhos Demoníacos de Gelo de Haku. Passar pelos 13 nomes levantados na auditoria de efeitos e revisar também ultimates e fusões, que ficam fora do inventário do pool. O registro tem a área de acerto, as chances atuais e 60 simulações. [Auditoria de efeitos](24-AUDITORIA-DE-EFEITOS.md).
3. Percorrer Konoha, Suna, Iwa e Kiri em partida. Escadas, escalada, água, NPCs, Balanço da Academia, Pedra Memorial e rotas já têm testes em Node. A vistoria no jogo e os FPS de GPU com horda seguem pendentes.
4. Validar a hospedagem e a migração do ranking com conta de teste. Implementar o verificador de resultados do servidor antes de classificar partidas em equipe. A função Netlify foi testada com um provedor simulado. [Ranking e clãs](development/RANKING-E-CLAS.md).

Os blocos abaixo registram o que foi entregue e preservam a fila das rodadas anteriores.

## Bijū incontrolável e fúria · 25/11/2026

- Bijū não é empurrada nem desacelerada; toma dano e status. Ao chegar a 2/3 e 1/3 da vida, fica 3 s atordoada (sem andar nem atacar) e entra em fúria (+25% de dano por fase e 30% a mais de armadura sobre o dano que passa). **PENDENTE DE VALIDAÇÃO E2E:** ver o atordoamento, o aviso e a luta ficar mais dura nas fases 2 e 3.
- **Codex:** revisar a cabaça do Gaara andando para a frente (docs/01).
- **Resolvido (26/11):** teto de 10% da vida máxima por segundo na cura por roubo de vida e por abate (src/game/healCap.ts).
- **Resolvido (26/11):** roleta da Tsunade e kunais/pergaminhos agora sobem só +20% por uso.
- **Elenco da temporada (27/11) · feito:** 45 versões, só Naruto Academia inicial, "Em breve" para o resto, selamento com 3 tentativas e faixa de fuga, evento rotativo da Akatsuki, lista por time e mapas pelo progresso (src/game/season.ts). **PENDENTE DE VALIDAÇÃO E2E.** Codex pode refazer o visual dos cards "Em breve", dos títulos de time, da faixa de fuga e do painel do evento. Guy jovem: evento futuro.
- **Codex (27/11 → 01/12):** ferramentas com efeitos animados, Jutsu Sexy com corrida e Encanto e Tajū Kage Bunshin com a sequência de dez clones. Falta a conferência visual em partida.
- **Codex (02/12) · IMPLEMENTADO:** Sasuke e Sakura Academia entram como iniciais com arte e folhas próprias. **PENDENTE DE VALIDAÇÃO E2E:** transições nas oito direções, zoom e ultimates na partida; conferir a seleção e a ficha. [Elenco da Academia](21-ELASTAO-DE-HEROIS.md#trio-da-academia--02122026).
- **Fila do Claude Code (27/11):** (1) ~~todos os personagens com pelo menos 8 habilidades iniciais~~ feito em 27/11; (2) ~~combinação/fusão 1 por zona no planejador~~ feito em 27/11; (3) ~~habilidade compartilhada mostra de quem é~~ feito em 27/11; (4) ~~ao passar o mouse, nível e ataque base por nível~~ feito em 27/11; (6) ~~mostrar na ficha o que foi banido na run~~ feito em 27/11; (5) ~~chefes e totem do Naruto nascendo dentro das casas~~ feito em 27/11 (PENDENTE DE VALIDAÇÃO E2E).
- **Hagoromo e barras de chefe (27/11) · feito:** barra do Mega no Hagoromo, fúria em destaque, carga da próxima técnica, aviso abaixo da faixa do treino e Incenso Repelente com +Ryu/+XP e onda a 30% de HP. **PENDENTE DE VALIDAÇÃO E2E:** ver tudo em partida. Codex pode refinar o visual das barras.
- **Armadilhas sem ninjas (27/11) · resolvido:** a Shuriken Amaldiçoada sempre invoca os seus ninjas e os das duas armadilhas não somem no corte de 1.600 nem nascem dentro de casas. **PENDENTE DE VALIDAÇÃO E2E:** pegar a shuriken e investigar um corpo com a horda cheia.
- **Codex (26/11) · URGENTE antes de publicar no main:** (27/11: o trabalho do `f49e469` entrou no main pelo ramo `codex/arenas-e-arte-27-11`, com as regras do main preservadas e a suíte passando; falta só encerrar a mesclagem parada na pasta antiga, com `git merge --abort`, se não houver nada nela que ainda não esteja no main) a pasta de trabalho do ramo `vilas-refinadas` está no meio de uma mesclagem com o main, com conflitos não resolvidos em `src/scene/GameCanvas.tsx` e `tests/minimo.json` (cerca de 46 arquivos alterados). O commit `f49e469` ("Prepara efeitos climáticos, arte dos drops e preços em Ryu") mexe em partes que o Claude Code mudou no mesmo dia; ao resolver, manter as regras novas do main: junção de drops e XP que some em 20 s (`drops.ts`), preço +20% por uso da roleta e das kunais (`roulette.ts`, `preparation.ts`), guizos (`guizos.ts`: Raio 20 s, sem acumular, modelo compartilhado), fila de explosões com teto (`enqueueDeathBurst`), barras de vida (`BossBars`), `minimoDeTestes` igual ao maior dos dois lados mais os testes novos. Depois: `tsc -b`, `node scripts/run-tests.mjs` (suíte completa) e build, e só então publicar.
- **Codex (26/11 → 02/12):** o apoio do jogador segue o telhado de Konoha até o beiral. Validação visual em partida pendente (docs/01).
- **Codex (26/11):** arte dos 6 guizos (referência do usuário: guizos prateados com cordão), prévia antes de aplicar (docs/01).
- **Clima (26/11):** registro inicial em [docs/01](01-CAMERA-MAPAS-EVENTOS.md). Os efeitos já estão funcionando, conforme confirmado pelo usuário em 04/12.
- **Codex (26/11):** arte e animação dos Seis Caminhos de Pain na ultimate do Nagato (Kuchiyose: Pein Rikudō) integradas em 01/12, com referências em docs/01. **PENDENTE DE VALIDAÇÃO E2E:** jogar com o Nagato e usar a ultimate.
- **Codex (26/11):** escadaria de pedra da Vila da Folha sem sólido: jogador atravessa e monstros se escondem dentro dela (docs/01). **27/11 · monstros resolvidos pelo Claude Code** (degraus sólidos para a horda, sobem um degrau por vez); **02/12 · jogador testado offline** na subida, no dash e no contato lateral. Falta a conferência visual em partida.
- **Bijū que não apareceu depois do portal da arena (26/11):** o usuário está investigando; o código do caminho portal → arena → Bijū foi conferido pelo Claude Code e não mostrou falha.

## Jogador grudado na cerca · 25/11/2026

- **Resolvido pelo usuário (25/11):** "era o range das habilidades" — o alcance das técnicas matava a horda antes de ela chegar; não era bug. A regra `stuckReach` (inimigo preso perto ataca de onde está) ficou como proteção extra.
- **Aguardando decisão do usuário:** regra de scale do Guardião (segundos de luta por dificuldade e crescimento por minuto de Final Swarm) e siglas da vida do chefe acima de quintilhões.

## Planos do Shikamaru · 25/11/2026

- Planos agora só fortalecem o Guardião da zona (e a Bijū). **PENDENTE DE VALIDAÇÃO E2E:** usar 3 planos e ver a horda igual e o Guardião mais forte.

## Tab e NPCs · 25/11/2026

- Tab: mouse gira a câmera; botão direito segurado mostra a kunai para marcar rota. NPCs dos eventos e Teuchi sempre virados para o jogador. **PENDENTE DE VALIDAÇÃO E2E:** girar a câmera com o Tab aberto, marcar rota num NPC e andar em volta dos NPCs.

## Revisão do scale de todos os personagens · 25/11/2026

- Simulador corrigido (geometria dos golpes e preparo) e novo `scripts/simulate-early.mjs`. Medição em docs/20.
- Raio da Área 1,2 → 1,8 **aplicado em 25/11**. **PENDENTE DE VALIDAÇÃO E2E:** ver o círculo maior do Rasengan, da Bola de Fogo e do Caixão de Areia em partida. Os 6 que pareciam abaixo da média eram efeito do simulador (só o kit, sem as básicas); com o pool real ficam perto da mediana. Próximo possível: começo do Kage com Naruto Academia e Itachi, e o topo (Quarto Raikage, Kushina, Chōji, Sai) com mais sementes.
- **Prêmio da Prova Chūnin: feito em 25/11** (Escolha do usuário: "Lamens", "Título Chūnin", "Moldura de perfil" e "Lamens por fase"). Floresta 300, Preliminares 600 e Final 600 Lamens; prova completa 2.000 Lamens, título "Chūnin" no topo e no ranking local e moldura Jade. **PENDENTE DE VALIDAÇÃO E2E:** ver o crédito de Lamens, o título e a moldura travada no seletor. O título não vai para o ranking online (precisa do servidor).

## Eventos do anime · Prova Chūnin · 25/11/2026

**Pedidos do usuário:** "A parte da aba de eventos e tudo mais, você pode fazer, se ficar ruim a gente mexe com o Codex... Faz o que tu quer fazer, pode seguir com o plano." e "A principio a primeira season só vai ter personagens da academia e genins, então se baseie nisso para a gente ir liberando personagens, os chunnins e tudo mais..."

- **Regra** (`src/game/events.ts`): cada evento é uma lista de duelos da obra. O jogador joga com um dos lados (ou outra versão da mesma família, como Naruto Genin no lado do Naruto). O outro lado aparece na partida como "Shinobi para selar" depois do minuto e dos abates do duelo. Derrotar e selar libera o oponente na conta (como nas missões de desbloqueio) e marca o duelo (`completeEventDuel`, chave `sb_event_duels_v1`).
- O duelo abre quando um dos lados já é jogável. Partindo de Naruto, Sasuke e Sakura, a corrente libera os 16 genin do evento (Trio do Som incluído).
- **Elenco da temporada 1** (`SEASON_ONE_ROSTER`): Academia e Genin. Os chūnin entram numa próxima temporada.
- Na run de evento, as missões de desbloqueio comuns ficam desligadas; o oponente volta a cada 30 s se sumir antes de ser selado. A run de evento é salva com o duelo (`SavedRun.eventDuel`) e "Tentar de novo" repete o mesmo duelo.
- **Interface:** botão "Eventos" no topo do menu e na tela "Escolha o mapa"; a aba mostra o progresso, as fases e cada duelo com os retratos, a condição e "Jogar com…". Visual simples, sem arte nova; o Codex pode refazer.

| Fase | Duelos (lado A × lado B) | Condição |
|---|---|---|
| Floresta da Morte | Sasuke × Zaku · Sakura × Kin · Lee × Dosu | Folha · Genin · 2 min e 150 abates |
| Preliminares | Shino × Zaku · Sakura × Ino · Temari × Tenten · Shikamaru × Kin · Naruto × Kiba · Neji × Hinata · Gaara × Lee · Chōji × Dosu | Folha · Genin · 3 min e 250 abates |
| Final | Naruto × Neji · Sasuke × Gaara · Shikamaru × Temari · Shino × Kankurō | Folha · Chunin · 4 min e 400 abates |

- **PENDENTE DE VALIDAÇÃO E2E:** jogar um duelo até selar o oponente, ver o aviso e a marca ✓ na aba; checar a aba no celular.
- **Antes de publicar:** com `TEST_UNLOCK_ALL` ligado, todos os duelos aparecem abertos.
- **Próximos passos possíveis:** recompensa por completar o evento; versões Chūnin (próxima temporada, arte com o Codex); mapa próprio da Floresta da Morte e da arena (Codex).

## Selos de mão · 25/11/2026

- Os selos são animações do corpo. A [auditoria do elenco](development/COBERTURA-DE-VISTAS.md#selos-de-mão--04122026) lista quem tem folhas dedicadas, os usos dos quadros de ação e as lacunas de arte.
- Regra do usuário (25/11): o Claude Code não faz mais gráficos nem animações; a parte visual fica para o Codex.

## Fusões por receita · 25/11/2026

- 24 receitas no jogo; par sem receita só combina. **PENDENTE DE VALIDAÇÃO E2E:** abrir a aba Fusões do planejamento e a Oficina dos Sapos e ver nomes, ícones e a mensagem de par sem receita.
- Cartão novo e ficha ao passar o mouse feitos em 25/11. **PENDENTE DE VALIDAÇÃO E2E:** ver o cartão (largura, leitura no celular) e a ficha no catálogo e nos espaços do plano. Codex: ícones e efeitos próprios das receitas novas.

## Espinhos e pacote de status · 25/11/2026

- Validar em partida o contragolpe dos Espinhos (armadura × dano do personagem) em níveis baixos e altos.
- Gelo: validar o Haku em partida e pedir ao Codex o visual próprio de Gelo (hoje usa o de Água).
- Pacote de status: **aplicado em 25/11** (Katon sem cadeia, congelar com 2 acúmulos, chances de Fio, Incenso, Hyoton e Anel ×2). **PENDENTE DE VALIDAÇÃO E2E:** ver a Esfera Katon sem explosões em sequência, o Haku e o Pergaminho Hyoton congelando com 2 acúmulos e se o controle não ficou forte demais.

## Tab, drops, Hagoromo e chefes · 25/11/2026

- Validar em partida o clique de rota com Tab segurado enquanto se mantém WASD, o retorno do mouse à câmera e o desaparecimento dos marcadores de NPC após o uso.
- Conferir a coleta de XP, Ryu e chakra com várias centenas de inimigos e em uma sequência longa de Final Swarm. Conferir a coleta e o surgimento do chefe em todas as raridades do Hagoromo.
- Verificar a entrada dos Guardiões e da Bijū em builds de nível alto e invocações nos marcos +1, +7 e +15 minutos do Final Swarm. Conferir os quatro pergaminhos grátis com três planos e os portais das zonas, da arena e de saída. A validação visual aguarda autorização para navegador.

## HUD dos ajudantes · 25/11/2026

- **Atualizado pelo Claude Code:** corações de afinidade, passiva, ataque e combo voltaram ao cartão, a pedido do usuário. Conferir a altura com a equipe cheia.

- Conferir retratos, quebra dos nomes longos e abertura de sinergias em partida, com equipe cheia, telas estreitas e escala do HUD entre 60% e 140%. Os testes em Node conferem os atlas e o texto renderizado da lista e da ficha. [HUD e ficha](02-FICHA-HUD-RANKING.md#hud-em-partida).

## Dano recebido e itens 3D · 25/11/2026

- Conferir em partida o som de dano na horda, o clarão e a vinheta com pouca vida, inclusive com gráficos reduzidos.
- Verificar a pressão do Genin do minuto 1 ao 5 e o tempo de desvio de kunais e shurikens nos quatro ranks.
- Conferir os pergaminhos, a shuriken amaldiçoada e as moedas ao girar a câmera. Medir FPS da partida completa no navegador e no executável Windows quando houver empacotamento. O teste em Node mediu a preparação dos lotes, com horda máxima simulada. A conversão deste lote cobre os itens do chão e as armas comuns. A vegetação que usa sprites nos mapas ainda precisa de volume para concluir a conversão do cenário. [Modelos e medição](development/CRIAR-MAPAS-JOGAVEIS.md#itens-da-missão-em-3d).

## Foco e Final Swarm · 24/11/2026

- Conferir em partida o foco em Mega Elite com inimigos comuns na trajetória. Incluir ataques em V, projéteis extras e arremessos com preparo.
- Conferir sobrevivência e pressão da horda entre 8 e 13 minutos no Kage, sem invocar o Guardião. [Simulação e limites](20-SCALING-EREGULAS.md#sobrevivência-na-zona-1--24112026).

## Shikamaru e progressão do dano · 24/11/2026

- O NPC mantém as vistas do Estrategista. O teste em Node gira as câmeras perspectiva e ortográfica e verifica as fileiras de cada ângulo. Falta conferir o acabamento em partida.
- A ficha e o combate usam os mesmos multiplicadores de dano direto. A auditoria indica que a curva do personagem e seus afixos superam rapidamente o HP da horda, com novo salto na zona 2. Falta decidir e testar uma curva de balanceamento. [Medições](20-SCALING-EREGULAS.md#comparação-com-a-vida-dos-monstros--24112026).

## Nível máximo na Oficina dos Sapos · 24/11/2026

- As duas técnicas precisam atingir o teto vigente antes de fundir ou combinar. Falta conferir em partida a mensagem de requisito e as duas abas antes e depois de atingir o teto. [Regra da oficina](10-PLANEJAMENTO-FUSAO-PROGRESSAO-V05.md#oficina-dos-sapos-sábios).

## Balanço da Academia e Pedra Memorial · 24/11/2026

- **IMPLEMENTADO.** O pátio da Academia abriga o balanço em todas as sementes. A Pedra Memorial foi refeita em volume e ganhou uma clareira arborizada. Os dois marcos têm GPS por M/Tab na vila de Konoha.
- **PENDENTE DE VALIDAÇÃO E2E.** Traçar a rota pelo mapa, seguir da rua até o balanço, girar a câmera rente à árvore e circular a Pedra Memorial com os inimigos na missão.

## NPCs em pixel art e revisão chibi do elenco · 24/11/2026

- **IMPLEMENTADO:** NPCs animados com a arte original e vistas próprias, incluindo as folhas suplementares de Ebisu, Teuchi e Sapos Sábios. Zetsu conserva a subida do solo. Naruto Totem usa o selo do Genin. Atores e construções ficam no ponto do evento.
- **PENDENTE DE VALIDAÇÃO E2E:** olhar os NPCs em partida, girar a câmera, conferir os cliques e a transição de vistas.
- **REVISÃO CHIBI:** as 114 versões foram comparadas em seleção, repouso, corrida e ação. Haku, Hanzō, Nagato, Sasori e Jūzō foram redesenhados. **PENDENTE DE VALIDAÇÃO E2E:** conferir as cinco versões em partida.
- **IMPLEMENTADO:** Gengetsu, Sakumo e Orochimaru Akatsuki foram refeitos com referências do anime e integrados aos mesmos pontos do jogo. **PENDENTE DE VALIDAÇÃO E2E:** conferir cor, silhueta, ação e transições em partida.

## Teste das quatro vilas no Live · 23/11/2026

- **CONFIRMADO:** teste da revisão das vilas autorizado. O ponto de retorno do código anterior é `backup/live-antes-vilas-2026-11-23` (`5955bb0`), além de `mapas_basicos` (`c7581be`).
- **IMPLEMENTADO:** as novas missões das quatro vilas usam o mapa refinado na cópia principal. O `dist` foi recompilado a partir da `main`.
- **PENDENTE:** o usuário fará a publicação manual no site e testará as partidas.

## Água, NPCs 3D e revisão regional · 23/11/2026

- **IMPLEMENTADO:** terreno detalhado junto às margens, NPCs animados em malhas e expansão de Suna, Iwa e Kiri com ruas e fachadas próprias.
- **PENDENTE DE VALIDAÇÃO E2E:** verificar a água com vários zooms em movimento, clicar em Teuchi e Zetsu em ângulos diferentes e percorrer os novos bairros. Medir FPS em partida com horda e sombras nas quatro vilas.

## Verso do Vale do Fim, drops e selamento · 23/11/2026

- **IMPLEMENTADO:** arte distinta nas costas dos dois monumentos, itens apoiados, sombra de contato e fase de joelho na queda dos shinobis capturáveis.
- **PENDENTE DE VALIDAÇÃO E2E:** comparar as laterais das estátuas durante a rotação, ver o apoio dos pergaminhos perto de pontes e morros, e selar um Mega Elite depois do tombo em partida.

## Base do Monte Hokage, limite e horizonte · 23/11/2026

- **IMPLEMENTADO:** a base do monte acompanha o chão, o perímetro sinaliza os quatro lados, Konoha tem bosque exterior e a câmera fica acima do relevo.
- **PENDENTE DE VALIDAÇÃO E2E:** girar a câmera com zoom mínimo e máximo junto à base do monte e nos cantos do mapa. Conferir o limite em corrida e dash e a leitura do horizonte nos modos perspectiva e ortográfico.

## Piso de Konoha · 23/11/2026

- **IMPLEMENTADO:** as bordas de ruas e praças misturam materiais e altura. O atlas das superfícies preserva sua resolução na prévia nativa.
- **PENDENTE DE VALIDAÇÃO E2E:** conferir o piso e os acostamentos em movimento, incluindo ângulos baixos e zoom afastado.

## Eventos, água e direção visual de Konoha · 23/11/2026

- **IMPLEMENTADO:** orientação fixa de estruturas e NPCs, relevo das estátuas e do Monte Hokage, rota de subida até o mirante, casas diferenciadas, Academia, portão com folhas verdes e água com reflexo aproximado.
- **PENDENTE DE VALIDAÇÃO E2E:** percorrer os marcos e interagir com os eventos ao girar a câmera. Medir FPS em Alta, Média e Baixa, perto da água e do topo do monte. Revisar composição, marcos do horizonte e densidade de fachadas nos bairros secundários com base no teste jogável.

## Expansão de Konoha e acabamento das escadas · 23/11/2026

- **IMPLEMENTADO:** degraus de superfície única, pátio conectado à rua pelos dois lados, praça de treino, praças de bairro e pontes. A vila ocupa aproximadamente 81% do chão jogável, com 161 lotes na semente usada para a prévia.
- **PENDENTE DE VALIDAÇÃO E2E:** caminhar e dar dash pelos degraus com rotação de câmera. Conferir o visual do pátio, a densidade dos quarteirões e a distribuição de eventos nos bairros novos.

## Circulação e refinamento de Konoha · 23/11/2026

- **IMPLEMENTADO:** apoio por degrau com teste de dash, NPCs maiores, casas e pontos de evento sorteados, bairros laterais de Konoha, árvores e patamar rochoso no Monte Hokage. O save repõe a semente e as posições dos eventos.
- **PENDENTE DE VALIDAÇÃO E2E:** testar a escada nos dois sentidos, conferir o dash e o monumento com a câmera em movimento e comparar partidas novas com sementes diferentes.

## Vilas refinadas e Susanoo · 23/11/2026

1. **PENDENTE DE VALIDAÇÃO E2E.** Revisar os quatro mapas na seleção normal do jogo e comparar a entrada, escala, densidade, ruas, paisagem, eventos, clima e leitura em giros de câmera com as respectivas referências. Verificar em partida os apoios das escadas, paredes e telhados.
2. **PENDENTE DE VALIDAÇÃO E2E.** Conferir os Susanoo por usuário em partida, incluindo a silhueta contra fundos claros e a arma no quadro de impacto. A arte pintada dedicada de Sasuke e Itachi continua na fila. [Referências e escopo](24-AUDITORIA-DE-EFEITOS.md#susanoo-por-portador--23112026).
3. **PENDENTE DE DECISÃO.** Entregar a revisão de jutsus e status após os mapas. Tabela por técnica com versão, referência, forma, alcance, acertos, potência, recarga, status, chance inicial e efetiva, duração, acúmulos, resistências e reações. Mostrar interações com itens e builds, simular de início e fim da missão e apresentar mudanças como propostas.
4. Continuam na fila o refinamento da queda ajoelhada, a validação em partida da nova corrida do Jūzō, a revisão dos jutsus e o acabamento das fusões.

## Retomada conferida em 23/11/2026 (registro anterior)

A prioridade do Codex é concluir a revisão visual e jogável das quatro vilas. A `main` recebeu as rodadas 97–103 do Claude. A branch `vilas-em-validacao` ainda parte de `c7581be` e tem parcial local posterior a `d0656ea`. Integrar esse avanço da base antes de concluir os mapas. O low poly está arquivado externamente e sua remoção local ainda precisa ser registrada em commit. A arquitetura fixa de casas e quarteirões está escrita, mas falta ligá-la a `villageScenery.ts`. [Estado dos arquivos e ordem de continuação](27-RETOMADA-MAPAS-23-11.md).

## Retomada do Codex · 15/11/2026

| Frente | Estado |
|---|---|
| Primeiro Mega Elite e Chute Giratório | **IMPLEMENTADO E TESTADO POR CÓDIGO.** Teto de 3.000 HP no primeiro natural ou de clima, e PNG dedicado do Chute Giratório nas interfaces. Validação em partida pendente. |
| WASD, Treinamento e dano recebido | **IMPLEMENTADO.** Confirmar movimento segurado no nível alto com 300+ inimigos, treinamento sem cartas e shurikens fora da invulnerabilidade. |
| Mapas e obstáculos | **PRÉVIAS ENTREGUES PARA REVISÃO.** Konoha, Suna, Iwa e Kiri em renders externos com comparação à seleção. Pendente transformar as composições aprovadas em mapas jogáveis, com colisões, escalada, água animada e eventos nas ruas. Preservar câmera e movimento atuais. [docs/01](01-CAMERA-MAPAS-EVENTOS.md). |
| Água | **Rodada 99:** respingos, ondas de inimigos e aliados, chakra no ritmo dos passos e margem molhada. Validação na tela pendente. Arte própria do brilho de chakra continua pendente. |
| Jutsus | **Rodada 99:** Susanoo do Madara com quadros fundidos, subida, avanço e dissolução. **Rodada 100:** 16 técnicas genéricas ganharam efeito próprio do atlas (lista em docs/24). Faltam folhas pintadas do Susanoo de Sasuke e Itachi (pedido de arte) e arte dedicada para as que seguem no efeito do elemento. [Auditoria](24-AUDITORIA-DE-EFEITOS.md). |
| Eventos | **Treinamento do Hagoromo (#48) IMPLEMENTADO** (rodada 97, Claude Code; validação na tela pendente; arte própria das 9 ferramentas pendente). **Treinamento da Juventude (#47) IMPLEMENTADO** (rodada 98; validação na tela pendente). Próximos: água e jutsus (Susanoo). |
| Queda de Mega Elites (depois) | Para todos os shinobis que podem aparecer como Mega Elite: cambalear, ajoelhar, perder o apoio e cair até ficar deitado para selamento. Preservar o traje da versão, ponto de contato com o chão e interação com E. A queda atual em `fallenShinobi.ts` continua até este item ser executado. |
| Arena final | **IMPLEMENTADO.** A bijū carrega o atlas antes da entrada e conserva sua própria opacidade. Conferir as nove no jogo e retomar a arena salva. |
| Roleta e emboscada da Akatsuki | **IMPLEMENTADO.** Cinco personagens na roleta. Zetsu substitui o Altar do Desafio. Validar em partida o surgimento, acionamento, combate, três pergaminhos, rolos e chances. |
| Status | **Rodada 103:** Resfriado em acúmulos, reações (molhado, eletrocutar, espalhar queimadura), resistência a controle, sono com golpe extra, veneno em acúmulos, item Quebra-Gelo e explosões na morte. Valores propostos: calibrar no simulador. Validação na tela pendente. |
| Desempenho | Em andamento com o Claude Code. |
| Divisão (16/11) | O Claude Code faz o resto desta fila: eventos, água e jutsus. Os **mapas jogáveis das vilas ficam com o Codex** ("deixa aquilo pro codex"). |

## Prioridades anteriores · 15/11/2026

1. Validação visual em partida das 114 poses (inclusive a proporção da cabeça ao começar a andar, corrigida na rodada 69) e dos retratos em três quartos, HUD invertido, câmera e oclusão do terreno, som e flash ao perder HP, cursor nos menus, planejador e oficina. Política E2E vigente.
2. Fechar revisão de jutsus um a um por referência da obra. Cobrir Ultimates e efeitos de inimigos, ajudantes e eventos. Confirmar a folha de selos de cada versão e os dōjutsu no jogo.
3. Conferir em partida o GPS atualizado e verificar a curva de XP das zonas posteriores após o ajuste.
4. Provisionar ranking público, conferir e-mail e deploy real, integração dos modos e placar co-op. Validar replay ou simulação autoritativa antes de competição.
5. Preparar a distribuição instalada quando a estratégia de servidor do combate e os assets públicos estiverem definidos.

Validação por código concluída com 104 testes, TypeScript e builds. PostgreSQL local e gateway com servidor simulado também passaram. Pendente de validação E2E conforme a política do projeto.

Guia na inicial entregue em 15/11. Pendente de validação visual: abertura, navegação entre as quatro seções, busca e leitura em tela pequena.

## Registro anterior · 14/11/2026

1. Validar em partida as cinco vistas integradas das 114 versões, o enquadramento em perfil e as transições. Completar artes dedicadas de dash e pulo nos ângulos ainda cobertos pelas duas vistas. Conferir os quatro inimigos comuns, ajudantes e bijū. [Matriz por versão](development/COBERTURA-DE-VISTAS.md).
2. Revisar em partida o tamanho real do elenco, o foco, a câmera e o terreno. Conferir Hanzō, Haku, selos do Zabuza e as correções de XP, colisão, altar e feedback de dano.
3. Definir com o usuário um ajuste de XP por minuto ao trocar de zona. A [medição da curva](development/DIAGNOSTICO-XP-ZONA.md) registra as hipóteses e a correção de perda dos orbes no portal.
4. Aplicar a [skill de jutsus WebGL](../skills/animar-jutsu-webgl/SKILL.md) às técnicas que ainda usam efeitos genéricos. [Auditoria](24-AUDITORIA-DE-EFEITOS.md).
5. Validar em partida também os itens históricos pendentes e consultar as decisões abertas de projéteis da fila.

**Rodada 66.** Corrida com os braços para trás integrada às 114 versões. Pendente de validação E2E: conferir em partida os ângulos, a transição de repouso, corrida, ataque, pulo e dash, e a mesma pose em aliados e Mega Elites.

**Próximos pedidos do usuário, em fila**

1. Limitar técnicas fundidas ao Nv. 7. Aplicar o teto nas ofertas, escolha, ficha e restauração de saves.
2. Mover ícones de itens para o canto inferior esquerdo. Colocar habilidades e pílulas no canto inferior direito.
3. Ranking na inicial, Top 100, clãs e fichas já integrados localmente. Faltam o cartão de temporada dentro da missão, o contador de sequência em tempo real e a publicação da classificação em servidor. A barra já mostra o total de abates da missão. [Proposta online](development/RANKING-E-CLAS.md).
4. Aprimorar a indicação de direção e distância do ponto fixado no mapa.

## Fila do usuário · 14/11/2026 (uma tarefa por vez, nesta ordem)

Lista reenviada pelo usuário em 14/11, com os itens 1–12 (lote de 13/11) e dois novos, o 13 e o 14. Pedido integral em docs/14. "E2E" = ver na tela; o navegador está suspenso para Claude Code, Qwen e Codex (docs/development/TESTING_POLICY.md §A).

| # | Pedido | Estado |
|---|---|---|
| 1 | Continuar de onde parou e atualizar o GitHub | FEITO (rodadas 54–57) |
| 2 | Caminhada WASD e direção do dash | Caminhada de cinco vistas e direção/espelho validados no controlador das 114 versões. Ajudantes e Mega Elites compartilham o controlador. Quatro modelos comuns têm três vistas. Arte de pulo/dash em outros ângulos e validação em partida pendentes. |
| 3 | Mega Elite caindo, deitado no chão, E para capturar | FEITO · E2E pendente |
| 4 | Áreas/hitbox das técnicas mais evidentes | FEITO · E2E pendente |
| 5 | Fontes maiores com a HUD organizada | FEITO (rodada 57) · E2E pendente |
| 6 | Música padrão em ~10% | FEITO e TESTADO |
| 7 | Ímã do morro de bolinhos no mapa inteiro | FEITO e TESTADO |
| 8 | Deitar mais a câmera | FEITO · E2E pendente |
| 9 | Scale de HP menor (Nv. 415 com 1.613 de HP) | FEITO e TESTADO; curva PROPOSTA para o usuário testar |
| 10 | Projétil extra por raridade nas recompensas | FEITO e TESTADO. Decisões abertas: golpe extra dos itens de +1 projétil; chance da Konan/Tenten |
| 11 | Invocações deitadas com luz suave | FEITO · E2E pendente |
| 12 | Progressão dos monstros reinicia a cada zona (+% inimigos por cima) | FEITO e TESTADO |
| 13 | **NOVO:** mouse preso no jogo como foco principal; sair só com Alt+Tab ou tecla Windows, e aí pausa | FEITO (rodada 58: cursor virtual) e TESTADO por código · E2E pendente · Esc sempre solta (regra do navegador) |
| 14 | **NOVO:** corrigir o aparecimento e a animação das bijū | FEITO (rodada 59) e TESTADO por código · E2E pendente |
| 15 | Bijū andando de frente e de costas | **INTEGRADO E TESTADO POR CÓDIGO** nas nove. Conferir escala, transição e contagem visual de caudas em todas as poses. |
| 15b | Revisar todas as folhas e igualar a cobertura por ação e direção | **INTEGRADO E TESTADO POR CÓDIGO** nas 114 versões e nos quatro modelos comuns. Quatro quadros por vista em caminhada, pulo e dash e seleção pelas oito direções. Ajudantes e mega-elites reaproveitam os atlas. Conferir fluidez na partida, enquadramento dos retratos e o acabamento individual dos companheiros. |
| 17 | **NOVO:** névoa do Zabuza com quadrados brancos (print) | FEITO (rodada 62) e TESTADO por código · E2E pendente |
| 18 | **NOVO:** Zabuza fazendo os selos antes da Névoa Oculta | FEITO (rodada 63), TESTADO por código; E2E pendente; arte pendente (Codex) |
| 19 | **NOVO (tester):** XP parou na zona 2 (nível 582) e barra de XP não sobe em late game | PENDENTE — próximo · passagem completa em docs/26 |
| 20 | **NOVO (tester):** paredes invisíveis / colisão travando onde não há nada | FEITO (rodada 70): corpo na escala do desenho, cenário escondido removido, dash atravessa · TESTADO por código · E2E pendente |
| 21 | **NOVO (tester):** borda do círculo do altar mais grossa (sem aumentar o raio) | PENDENTE |
| 22 | Feedback visual/sonoro ao levar dano: **FEITO na rodada 83** (bordas da tela piscam em vermelho, vinheta fraca com vida baixa, som de hit recebido, opção "Tela vermelha ao levar dano"). Ver item 33 | PENDENTE DE VALIDAÇÃO E2E |
| 23 | **DECISÃO PENDENTE:** liberar no pool as naturezas da obra (hoje 18/72 famílias têm 2+). Natureza fora da obra nunca entra. Opções e dados que faltam em [DECISAO-KEKKEI-GENKAI.md](development/DECISAO-KEKKEI-GENKAI.md) | AGUARDA O USUÁRIO |
| 24 | **NOVO:** Jūzō "travado" ao andar (jogador e ajudante). A arte da corrida de frente e de costas tem as pernas paradas em `corrida-23.png`. **Pedido de arte ao Codex** em [PEDIDO-ARTE-JUZO-CORRIDA.md](development/PEDIDO-ARTE-JUZO-CORRIDA.md) | PENDENTE (arte) |
| 25 | **NOVO (rodada 73):** área de captura (10 m) e facho de luz no Mega Elite caído; farol verde de 30 m e marcação no minimapa, Tab e M para todo pergaminho grátis (G, Guardião, desafio). Feito e testado sem navegador | PENDENTE DE VALIDAÇÃO E2E |
| 26 | **NOVO (rodada 74):** retratos de Tsunade, Jiraiya, Hiruzen, Hidan e Kakuzu nas casas de combo do Caça-Níquel (antes 3 eram emoji). Feito e testado sem navegador | PENDENTE DE VALIDAÇÃO E2E |
| 27 | Balanceamento de recarga (CD): **FEITO na rodada 76** (recarga e poder por forma, vida do comum e por dificuldade, abertura calma, curva de XP, Final Swarm por dificuldade, simulador `scripts/simulate-run.mjs`) | PENDENTE DE VALIDAÇÃO E2E |
| 28 | **NOVO (rodada 77):** ninja do jogador do tamanho do monstro comum (PLAYER_SIZE .4 → .72) e câmera inicial mais perto (zoom 19 → 12, faixa 8–22). Feito e testado sem navegador | PENDENTE DE VALIDAÇÃO E2E |
| 29 | ~~Ordem entre dificuldades no fim da partida~~ **ENCERRADO (rodada 80):** decisão do usuário — mais monstros dando mais XP/nível no Kage é intencional; os erros do jogador decidem a partida. Protegido por teste: cada degrau de dificuldade pesa (vida ≥1,2×, dano ≥1,3×) e os degraus são proporcionais. Segue aberto só o muro da conta nova na entrada do Final Swarm (~30 min) | FEITO |
| 30 | **NOVO (rodada 78):** técnicas em Órbita e corpo a corpo acertam no alvo, nunca no pé do jogador (Susanoo, Limbo, Esferas, Kaiten…); Órbitas lançadas alcançam 4,5 m. Feito e testado sem navegador | PENDENTE DE VALIDAÇÃO E2E |
| 31 | **NOVO (rodada 81):** aba Fusões abre com as fusões que o shinobi pode aprender (cresce ao selar); a aba Habilidades mostra a receita "A + B = Fusão" das fusões planejadas. Feito e testado sem navegador | PENDENTE DE VALIDAÇÃO E2E |
| 32 | **NOVO (rodada 82):** seletor de modelo salvo de itens no Plano de missão, acima de Táticas salvas (saiu da escolha do shinobi); um clique no catálogo de fusões já planeja. Feito e testado sem navegador | PENDENTE DE VALIDAÇÃO E2E |
| 33 | **NOVO (rodada 84):** com itens na bolsa ninja, a missão só sorteia os itens da bolsa; bolsa vazia = pool completo. Feito e testado sem navegador | PENDENTE DE VALIDAÇÃO E2E |
| 34 | **NOVO (rodada 85):** terreno em terraços baixos (degraus ~1,2 m, máx. ~3,5 m), montanhas só no horizonte e câmera em perspectiva (a ortográfica fica nas Configurações). Próximos: Fenda com portal, ondas, chefe com tempo e relíquias (3 vagas, atributo + subpassiva) | PENDENTE DE VALIDAÇÃO E2E |
| 35 | **NOVO (rodada 86):** skill `criar-mapa-shinobibonk` e chão plano sob as construções da Folha. Próximos mapas: nomes canônicos (Konohagakure, Sunagakure, Iwagakure, Kirigakure), fundos de Iwa e Kiri pelas referências de anime, Folha e Suna aguardando vídeos locais | PENDENTE DE VALIDAÇÃO E2E |
| 36 | **NOVO (rodada 87):** nomes da obra nos mapas, zonas fora da vila trocadas e horizonte de cada vila. Falta: arte das construções de cada vila (ver skill `criar-mapa-shinobibonk` §5) | PENDENTE DE VALIDAÇÃO E2E |
| 37 | **NOVO (rodada 88):** Ultimate automática lembrada entre partidas; pés sempre sobre o chão. **Fusões:** plano para continuar em `docs/10` (lista de receitas aguardando aprovação). **Mapas:** fila em `docs/01`. **Selos de mão** (pedido de 15/11): todos os personagens fazem selos aleatórios (Rato, Boi, Tigre, Coelho, Dragão, Cobra, Cavalo, Carneiro, Macaco, Pássaro, Cachorro, Javali) ao soltar técnicas — a fazer | PENDENTE DE VALIDAÇÃO E2E |
| 38 | **NOVO (rodada 89):** água cavada e animada em todos os mapas (os ninjas andam sobre ela), paisagem de fundo pintada de cada vila e câmera 60°. Arte nova das construções listada em `docs/01` para o gerador do usuário | PENDENTE DE VALIDAÇÃO E2E |
| 39 | **NOVO (rodada 90):** dano bem visível e audível: vinheta mais forte (não some com animações reduzidas), personagem pisca vermelho vivo e baque dissonante | PENDENTE DE VALIDAÇÃO E2E |
| 40 | **NOVO (pedido de 15/11, fazer depois da fila atual):** desempenho sem perder qualidade — "melhorar a performance sem perder nada, desempenho para carregar os mapas, personagens, clicar nos botões… demora alguns segundos algumas coisas… tirar engasgos para ficar fluído o jogo, menus, cliques, totalmente responsivo". Revisar carregamento (texturas, atlas, `groundArt` 1024² com 3 alturas por pixel, malha 340², paisagem), troca de telas, cliques e menus; medir antes e depois sem navegador onde der. **Rodada 95:** pintura do chão ~1,0 s → ~0,3 s (grade de alturas + cache do último mapa). Falta: menus, cliques, troca de telas, texturas | EM ANDAMENTO (Claude Code) |
| 41 | **NOVO (rodada 91):** ondas na água onde o ninja pisa e brilho de chakra azul nos pés. **Para o Codex aprimorar:** respingos, ondas de aliados/inimigos, anel no ritmo dos passos, arte do brilho (ver `water.ts`) | PENDENTE DE VALIDAÇÃO E2E |
| 42 | **NOVO (rodada 92):** 8 desenhos de pergaminho no chão e a Pedra Memorial de Konoha (clareira em −38, −26) | PENDENTE DE VALIDAÇÃO E2E |
| 43 | **NOVO (rodada 93):** Shinra Tensei do Pain: levita e solta 4 ondas que ferem, empurram e atordoam. Conferir o balanceamento no simulador | PENDENTE DE VALIDAÇÃO E2E |
| 44 | **DIVISÃO (15/11):** Claude Code fica com **desempenho** (item 40). O Codex fica com mapas, cenário, itens, selos de mão, fusões e o resto. Passagem completa em `docs/01` → "Passagem para o Codex · 15/11/2026" (inclui o plano dos selos de mão) | EM ANDAMENTO |
| 45 | **NOVO (rodada 96):** Zabuza do tamanho dos outros (Genin/Academia ~10% menores), névoa branca com todos visíveis só a 3 m e sem alvo fixado, eventos de clima sorteados por zona, armadilha do ninja caído (+5% inimigos, 10 a 10 m), itens renomeados (Esfera de Fumaça, Correntes de Contenção), mapas e dificuldades liberados para testers. **TEST_UNLOCK_ALL volta a false antes de publicar** | PENDENTE DE VALIDAÇÃO E2E |
| 46 | **PARA O CODEX (pedido de 15/11):** foto de cada mapa da seleção virar o mapa jogável; casas, árvores, pedras e construções como obstáculos com escalada na parede (Pulo gruda e solta). Detalhes em `docs/01` → "Anotações do usuário para o Codex" | PENDENTE (Codex) |
| 47 | **NOVO EVENTO (pedido de 15/11): Treinamento da Juventude.** Might Guy como NPC no mapa. Ao falar: texto "DEIXE A JUVENTUDE EXPLODIR EM SEU CORAÇÃO"; tabela com seletor de dificuldade à esquerda (Fácil · Normal · Difícil) e, à direita, TODOS os atributos do jogo com o % do buff escalando pela dificuldade. Desafio sorteado: chegar a 10 locais marcados no mapa em 60 s; derrotar X monstros (ex.: 100 / 200 / 400); não ser acertado por nenhum monstro; derrotar o Might Guy numa luta; derrotar o Lee numa luta. **Decisão do usuário: fica para o Codex** | PENDENTE (Codex) |
| 48 | **PARA O CODEX (pedido de 15/11): evento Treinamento do Hagoromo** (a "fenda"): chave a cada 500 abates (até 3, hordas do evento não contam), tecla C, raridade Comum→Lendário (3×50 … 7×400), arena de treino, Mega Elite no fim, dificuldade da zona + buffs + Final Swarm, recompensa 1 de 3 entre as 9 ferramentas do Sábio dos Seis Caminhos (atributo + subefeito). Botão na HUD com o retrato do Hagoromo, a tecla pequena embaixo e 3 bolinhas de chave em cima. Máximo de 3 ferramentas, com troca ("Manter?": clicar na nova dispensa, clicar numa que já tem troca). No Clássico a chave para de recarregar depois do chefe da zona; na Sobrevivência sempre recarrega. Ferramentas em 3 quadradinhos abaixo do nível e do XP no cartão do personagem. Especificação completa em `docs/01` → "Evento Treinamento do Hagoromo" | PENDENTE (Codex) |
| 33 | **NOVO (rodada 83):** tela pisca vermelho nas bordas ao levar dano + som de hit recebido. Ver em partida: o vermelho fica só nas bordas e cantos (centro limpo); golpe forte pisca mais que golpe leve; some em ~0,4 s; com muitos monstros batendo não vira estroboscópio; abaixo de 30% de vida fica uma vinheta fraca pulsando devagar; o som respeita o volume de efeitos e não empilha; desligar a opção em Gráficos tira a vinheta (o som continua). Feito e testado sem navegador | PENDENTE DE VALIDAÇÃO E2E |
| 16 | Skill de jutsus em WebGL a partir dos 3 links do usuário (pedido de 11/11, interrompido pelo limite) | PENDENTE |

## Rodada 53 · Estado e próximos passos

- Entregue: expansão para **96 versões de 56 famílias**, missões novas, Akamaru, expansão visual do Chōji, Zabuza na névoa, Fase 4 e contador de abates. Veja [elenco](21-ELASTAO-DE-HEROIS.md) e [efeitos](24-AUDITORIA-DE-EFEITOS.md).
- Pendente: comparar todos os jutsus com a obra e fazer efeitos próprios onde ainda há arte compartilhada. Nagato e Sasori já têm arte temática, com entidades completas ainda pendentes. Priorizar técnicas médicas, kits de pouco material canônico e Ultimates especiais.
- Pendente: inspeção em gameplay das versões novas como jogador, ajudante e Mega Elite, incluindo orientação em câmera girada, identidade de traje, pés e transições. A suíte de atlas verifica quadros e espelhamento.
- Fase 5 restante: sequência em tempo real, card de temporada, glossário e layout dos blocos de combate. Continuam pendentes a run completa com GPU real, a publicação externa e as propostas de escala de mapas.


## Confirmado e entregue

- 56 versões jogáveis de 24 famílias, com versões independentes; não há evolução de traje durante a run.
- Caminhada direcional nas 56 versões. As folhas registradas são usadas pelo controlador compartilhado do jogador, ajudantes e clones.
- Integração dos rascunhos do Claude com a main do Codex concluída em 11e0d18.
- Nove folhas novas de pulo/dash para Naruto 10/25/50, Lee 1/15/30 e Guy 1/15/30.
- 27 folhas completas action-v3: Sasuke 15; Hashirama 1/20; Kakashi 1/25; Itachi 1; Minato 1/15; Tsunade 1/15/30; Jiraiya 1/20; Orochimaru 1/15; Hinata 1/15/30; Pain 1; Shikamaru 1/15/30; Tobirama 1; Temari 1/15; Tenten 1/15.
- **Rodada 48 (12/11/2026):** **20 pedidos** (pedido integral em docs/14; resumo em docs/18) — (1) **"Não aprender" → "Deixar em casa"** no planner (`BuildPlanner.tsx`) · (2) **M/ESC/Tab**: fechar o mapa volta ao jogo sem abrir a ficha (`mapPanel` + `suppressUnlockPause`) · (3) **HUD de métricas** (RunSheet): Dano causado + Dano por segundo (formato 1,1M), sem "Dano por aliados", sem tabela de porcentagens, ganhos no topo · (4) **Zabuza Momochi** como Mega Elite no evento de névoa intermitente — **PENDENTE** (não existe no roster; anotação docs/23) · (5) **preço em verde/vermelho** — **OPCIONAL, não feito** · (6) **Isca Shinobi CONFIRMADA como PÍLULA** (rodada 47) · (7) **Treinamento esgotado**: atributo aleatório +0,6%/nível + HUD flutuante "Treinamento — <atributo> +0,6%" — cláusula "somente sorte na utilidade" **EM ABERTO** · (8) **Final Swarm 1.600** (era 8.000) + rampa progressiva até +7 min + monstros evoluem (pedido explícito) · (9) **XP por mob 8→5** (XP por abate sempre dropado — regra existente) · (10) **ficha mais escura** (papel2→papel3) · (11) **engasgada E/1-4**: `armSeconds` 0,5→0,2 s · (12) **raridade — JÁ ESTAVA ASSIM** (`rarity.css`) · (13) **HP com número — JÁ EXISTE** (RunSheet + HUD de combate) · (14) **Claude contribuinte no GitHub** — explicado (Co-Authored-By no commit da Rodada 38). **Travamentos atacar+andar + minionblock** persistem (anotação docs/23). Validado: tsc · vite build · verify-rules 56/97/94 · verify-motion-atlases 56/560/0 · verify-runtime 0 erros/0 404 (stress 1.600 inimigos). **Teste do usuário pendente.**
- **Rodada 47 (12/11/2026):** **13 pedidos** (pedido integral em docs/14; resumo em docs/18) — (1) **CONFIRMADO**: dano crítico **250%** / mega crítico **300%** (já estava no código — `rollCritical` em `progression.ts`) · (2) **YOOOO rápido**: `preloadYooo()` no boot (`sfx.ts` + `main.tsx`) — o 1º clique não espera mais o download · (3) **Isca Shinobi → Pílula** (a fase 4 da rodada 37 a transformou em item por engano — revertida): `pills.ts` (valores `enemyCount +15% · gold +12% · exp +8%` por nível) + item `shinobi-bait` **removido** do `catalog.ts` (saves antigos degradam graciosamente) · (4) **Treinar para todas as técnicas + auto-planeja** (`BuildPlanner.tsx` — antes era no-op nas não planejadas) · (5) **early game +200% (PROPOSTO — o usuário testa e ajusta)**: `ENEMY_SCALING` (hpBase 1,6→**3,2** · armorPerMinute .015→**.03** · maxArmor .6→**.72**) + `HERO_DAMAGE_FACTOR` **.41** (`heroes.ts`, era .55 hardcoded) — dificuldade total ≈ ×2,8–3,1 no minuto 0, em todas as dificuldades em suas devidas proporções; **BUG CORRIGIDO**: `version()` dividia pelo .55 antigo e fazia versões avançadas mais fracas que a base (naruto-genin 6,16 < naruto 7,38) · (6) **raridade visual**: ícone da carta no pool **preenchido** com gradiente da raridade + contorno interno 2 px (`ninja-theme.css`) · (7) **bordas temáticas** na ficha (`.sheet-banner`/`.sheet-column`/`.stripe.blue/.gold/.purple`/`.sheet-tile`) · (8) **botões do planner** (placa de pergaminho + selo hanko vermelho; "Permitir aprender" verde) · (9) **badge "★ Treinada · +15% de dano"** na RunSheet (o buff +15% já aplicava desde a rodada 39 — `hit()` em `GameCanvas.tsx`; agora visível na ficha) · (10) **selamento sem substituto continua a missão na hora** — sem tela/botão "continuar missão" (`nextSeal(); recaptureAfterChoice()`) · (11) **pool adapta a largura** ao nº de cartas: `cards-{1..4}` (430/690/930/1060 px) · (12) **auto-coleta ao pisar** (raio 1,8 m) para pickups comuns (Ryu · kunai/shuriken · drop do mega elite) — **sem "E"** e sem prompt; "E" agora cobre **só as emboscadas** (`cursedShuriken`/`ninjaBody`); altar **já** iniciava ao pisar (sem mudança); sem Ryu suficiente o item fica no chão (toast) · (13) **passada sem distorção**: `strideTarget = proceduralMotion ? stride : 0` (`playerMotion.ts`) — a passada procedural **nunca** sobrepõe folha desenhada; quadro de ataque 100% íntegro e o andar-livre vem do deslocamento da simulação. Validado: tsc · vite build · verify-rules 56/97/94 · verify-motion-atlases 56/560/0 · verify-runtime 0 erros/0 404 (testes de kunai reescritos para o fluxo de auto-coleta). **Aprovação do usuário dos 13 itens pendente (item 5 = PROPOSTO)**.
- **Rodada 46 (12/11/2026):** **caminhada dos Ninjas Selados (aliados) CORRIGIDA** (pedido do usuário: “a caminhada deles está bugada, devem caminhar/atacar/normalmente conforme seguem o jogador”) — causa raiz: **follow stop-and-go** do loop de aliados em `GameCanvas.tsx` (parava seco a cada 0,25 m do slot e saía “correndo” em `speed+2` → alternava idle↔andar a ~10 Hz, trocando de folha a cada ~0,05 s) + **orientação sem dead zone** (flip de fileira frente/costas ao andar de lado). Correção: **follow amortecido** `lerp(goal, 1−e^(−dt·R))` (R=8; R=16 no dash do jogador; band de assentamento `gap>0,18`; snap `gap>12` preservado) + **dead zone ±0,18 idêntico ao jogador** (`backwardView`/`leftward`); **Kuri** recebeu a mesma correção; ataque/repouso/cadência dos aliados **sem mudança** (já funcionavam — o bug era só a caminhada). Alterado: `src/scene/GameCanvas.tsx` (loop de aliados + bloco da Kuri). Validado: tsc · vite build · verify-rules (56/97/95) · verify-motion-atlases (56/560/0 erros) · verify-runtime (0 erros · 0 404) + **teste visual dedicado** (Playwright: Gaara + Kankuro recrutados, W/A, 7 frames — formação contínua, ataque visível, assentam em repouso, sem flicker/stop-and-go). **Teste do usuário pendente**.
- **Rodada 45 (12/11/2026):** **fluidez da caminhada “livre” + proporção ao atacar** (pedido do usuário: “a mudança de sheet's/imagem entre animada e não animada deve ser sincrono, tem que ser totalmente fluído… TAMBÉM revise os personagens mudando de tamanho perdendo proporção ao atacar”) — corrigidas **3 descontinuidades** na troca de folha em `playerMotion.ts`: **(a)** `propFactor` (bbox alfa da rodada 39, clamp 0,85–1,35) agora **suavizado** (lerp exponencial `propCur`, ≈0,15 s) — o personagem **não mais salta de tamanho/altura** a cada troca (âncora nos pés + exceções Choji/Gaara/Pain preservadas); **(b)** passada `strideShown` agora **sobe/desce** (lerp exponencial ≈0,1 s) no início/fim do golpe em vez de **ligar/desligar** de uma vez; **(c)** `stepTime` **contínuo** (não zera a cada parada) — a caminhada continua de onde parou em vez de reiniciar do quadro 0. **Estado estacionário inalterado** (só as transições suavizam). Alterado: `src/scene/playerMotion.ts` (3 pontos). Validado: tsc · vite build · verify-rules (56/97/95) · verify-motion-atlases (56/560/0 erros) · verify-runtime (0 erros · 0 404) + inspeção visual `combat.png`/`camera-horizonte.png` (sem bug gráfico). **Teste do usuário pendente.** Se aprovado, a regra 39 (proporção idêntica em movimento) volta a valer **sem** a regressão de fluidez; se ainda notar tamanho mudando no golpe, próximo passo é reduzir a diferença de bbox entre folhas de ação e repouso (arte).
- **Rodada 44 (12/11/2026):** **câmera e mouse** — câmera **mais deitada** (início pitch 0,74 → **0,55 rad**; piso deitado **0,05 rad (~3°)**, era 0,12), como no jogo de referência; sensibilidade do mouse em **taxa única e simétrica 0,0025 rad/px** em yaw e pitch (era 0,006/0,004 — a assimetria 1,5:1 era o “esquisito”), **1:1 sem aceleração** (rodada 29); **câmera centraliza o JOGADOR** (verificado: já era assim); hint do slider com **dica do Windows: velocidade do ponteiro 6/11** (o multiplicador do sistema pode somar ao raw input). Alterado: `GameCanvas.tsx` (pitch inicial + `turnCamera`) + `SettingsScreen.tsx` (hint do slider). Validado: tsc · vite build · verify-rules (56/97/95) · verify-motion-atlases (56/560) · verify-runtime (58 checks · 0 erros · 0 404) + inspeção visual do screenshot do piso (sem bug gráfico). Teste do usuário pendente. Decisões de interpretação aguardando aprovação do usuário (taxa 0,0025 · piso 0,05 · início 0,55 · dica Windows 6/11).
- **Rodada 41 (12/11/2026):** **marionetes únicas do Kankuro e do Sasori** — **Kuri** (máscara de raposa) como **companheira PERMANENTE** da família Kankuro (estilo Kiba+Akamaru: segue em formação, ataca com “Agulhas de Kuri”, **não** ocupa slot de ajudante, **não** entra em `allies`) + **Kuroari** (escorpião vermelho) como **entidade visual** da técnica “Kuroari” (dano **idêntico** ao golpe em área atual — zero mudança de balanceamento) · 4 folhas programáticas (Pillow, `scripts/generate-puppets.py`) · +10 asserções no `verify-rules`. Validado: tsc · build · verify-rules (56/97/95) · verify-motion-atlases (56/560) · verify-runtime (58 · 0 · 0). Pendente de aprovação do usuário: design da Kuri, visual da Kuroari, adiantar o herói Sasori (Onda 2), arte Pillow interina.
- **Rodada 40 (12/11/2026):** passiva **“Couraça” → “Colete Shinobi”** (pedido do usuário: “Deveria ser um colete Shinobi”) — buff inalterado (+2 armadura por nível), ícone do **colete** (sprite `jonin-vest` do atlas, mesma arte do item Colete Jonin) e **migração não destrutiva** do save `sb_permanent_levels` (a chave antiga é copiada para a nova e nunca apagada — quem já comprou os níveis mantém o buff; a conversão armadura→dano do Gaara também foi atualizada). Validado: tsc · build · verify-rules (56/97/95) · verify-runtime (58 checks · 0 erros · 0 404).
- Folhas anteriores: Naruto Academia, Sasuke Genin/Rinnegan, Neji Genin/Jonin, Asuma, três Sakuras, três Gaaras, três Madaras e Itachi Akatsuki. A existência da folha não equivale a aprovação visual.
- Retomada após Esc sem clique extra, Tab rápido sem pausa e ficha por P; mercador mantém preços do estoque atual; oficina tem Fundir/Combinar e um uso compartilhado por zona.
- Afiliações por versão e bônus de suporte; shuriken amaldiçoada e corpo de ninja com emboscadas.
- Chão de Areia/Pedra/Névoa e atlas de nove construções/marcos regionais conectados à cena.
- Susanoo por lançador no combate e prévia ligada ao mesmo rig WebGL.
- Reordenação das listas na Bolsa, prévia ao esquecer pílula no Ichiraku e botão de expandir inventário estão implementados. Conferir acabamento visual.

## Validação já executada

| Evidência | Cobertura | Limite |
|---|---|---|
| TypeScript, build e regras | Aprovados no lote bee4bba | Não aprovam aparência ou balanceamento |
| artifacts/runtime-checks.json | 58 verificações, sem exceções JS/404; lote integrado | Anterior às 24 folhas adicionais e à última integração da prévia Susanoo |
| artifacts/motion-review.json | 56 versões × 10 estados = 560 amostras; sem erros/404 | Fixture isolada; fallback também passa pelo estado. Não comprova que todas têm folhas próprias ou ataque correto em combate |
| artifacts/motion-review-1.png até -4.png | Folhas de contato reais do controlador | Inspeção visual completa ainda pendente |
| Performance headless | Última amostra: 3.029 inimigos, ~4,71 FPS em SwiftShader | Renderização por software; não é medição de GPU real |

## Prioridades em ordem

> **Rodada 56 (14/11/2026) — testes:**
> - **Feito:** política central em [development/TESTING_POLICY.md](development/TESTING_POLICY.md); 42 testes por código; prova por mutação 13/13; perfis no `TESTAR_JOGO.bat`.
> - **Feito (rodada 57):** fontes da HUD aumentadas, com teste de piso de 10 px. **PENDENTE DE VALIDAÇÃO E2E:** ver a HUD na tela.
> - **Depois, aguardando decisão do usuário:** núcleo de simulação headless para stress de 1.600 monstros (teto do jogo) e p95/p99; invariantes de recompensa e recálculo de atributos; baseline de resultados; ESLint.
> - **CONFIRMADO pelo usuário (14/11):** a restrição de navegador fica **só no Claude Code**. Codex e Qwen continuam como estão; o usuário vai testá-los e, se precisar, manda eles adicionarem a restrição.

> **Rodada 38 (12/11/2026):** animação andar+atacar **IMPLEMENTADA e TESTADA** (headless); HUD ninja **aplicada** (ficha P, Bolsa, Plano, Ataques, Passivas, configurações e resumo ainda só com os tokens — redesenho próprio PENDENTE); ABRIR_JOGO robusto; proposta de novos shinobis em [docs/22](22-PROPOSTA-NOVOS-SHINOBIS.md) com **15 perguntas e divergências canônicas** na lista aprovada da rodada 37 — **não implementar personagens novos antes da resposta do usuário**. Prioridade 5 (mapas): colisão e bordas IMPLEMENTADAS em 11/11; falta inspeção visual dos 4 mapas e da prévia da seleção. `TEST_UNLOCK_ALL = true` (elenco liberado para teste) — voltar a `false` antes da versão pública. Skill `animar-jutsu-webgl` (jutsus em WebGL, 3 links do usuário) PENDENTE: o subagente foi cortado pelo limite em 11/11.

1. **Kankuro RESOLVIDO** (usuário confirmou em 11/11/2026: "kankuro já foi corrigido" — arte das folhas 1/15/30 + walk/action v3 está no repositório). Restam deste item: **Kushina (1)** (quarta versão ainda sem folha completa) + conferida rápida do ataque automático em combate/como ajudante nas novas folhas.
2. **Revisar as 56 versões visualmente.** Prioridade a Neji 1/15, Sasuke Genin e Naruto Clássico/Shippuden. Conferir repouso → andar → ataque, frente/costas, pulo, dash direito/esquerdo e recuperação. Naruto Academia é o padrão; Lee/Guy/Gaara preservam exceções. Repetir como ajudantes e em contexto de horda.
3. **Estudar e medir balanceamento.** Preservar o sistema existente. Comparar versões datadas da referência, vídeo fornecido e runs equivalentes. Registrar dano por alvo, tempo para matar, XP/minuto, abates/minuto, economia e Sorte. Diagnóstico inicial: a fórmula do mega cresce muito mais que a do guardião na mesma abertura. Ver o arquivo de contexto arquivado, fora do projeto. Não copiar propostas antigas como se fossem parâmetros aprovados.
4. **Efeitos e prévias.** Validar Susanoo de Madara/Sasuke/Itachi no jogador, ajudante, Ultimate e prévia; Kakashi tem estilo preparado, mas não possui versão Susanoo no elenco. Refinar efeitos por nome/natureza, origem nas mãos/boca, trajetórias, impacto e H. Conferir clones correndo e óleo/fogo de Gamabunta.
5. **Mapas e física.** Conferir os quatro mapas, chão/construções regionais, bases apoiadas, bordas sem vazio, câmera/zoom, climas, colisões e diagonais. Melhorar prévia da seleção caso ainda use representação antiga.
6. **Run completa e regressões.** Três zonas → bijuu em três fases → saída → Lamens/ranking/save. Exercitar desbloqueio por selamento em run normal; roleta E/V, banimento por identidade, pílulas somente no level-up, seis tipos de pílula por run, oficina e mercador.
7. **Desempenho.** Medir 1.600 inimigos e Final Swarm com GPU real, em diferentes climas e com efeitos. Teto configurado do Final Swarm é **1.600** (rodada 48; rampa progressiva até +7 min); desempenho jogável ainda não está validado. Reduzir trabalho visual somente a partir de medidas.
8. **Sonoplastia.** Selecionar sons com licença verificada, integrar e validar volume/frequência. O pacote sb-swishes-source.zip foi reprovado e continua fora do Git.

## Lote do usuário · 12/11/2026 (rodada 35 — **AUTORIZADO na rodada 37** · implementação em andamento)

Mega-lote de ~28 itens (pedido integral + resposta em docs/14; resumo em docs/18 §2 e linha 35 de §4; evidências do código em `<pasta arquivada>/CONTEXTO-COMPLETO.md` §9 — FORA do repositório). **Nenhum código alterado nesta rodada** — o usuário pediu o retorno do que consigo/não consigo **antes** de autorizar a implementação. **Autorizado em 12/11 (rodada 37)** — ver a seção da rodada 37 abaixo.

### Fase 1 — Fundações e regressão (ordem sugerida)

1. **[FEITO na rodada 38 — ver CHANGELOG]** **Corrigir a animação de ataque durante a caminhada** (regressão da rodada 33): o ataque normal deve **mostrar os quadros de folha de ataque** mesmo com o personagem andando (hoje `playerMotion.ts` suprime `showAttack` quando há input de movimento — sobra só o balanço procedural dos braços). Se não for possível manter as duas coisas, o usuário prefere **voltar ao estado anterior** (decisão em docs/18 §3).
2. **Infra de som + arquivos do usuário**: (a) "YOOOO" no botão Jogar/Jogar-como-convidado — o **sintetizado já existe** (`playYooo`), integrar o **arquivo real** quando o usuário baixar (link: https://www.youtube.com/shorts/weeVe4Kpsek); (b) efeitos de jutsu: som por técnica quando existir arquivo, senão o **padrão** (link: https://www.youtube.com/watch?v=xPgMmsJfrgY; exemplo Kage Bunshin: https://www.youtube.com/watch?v=aEQIi0drDhY); (c) **anti-spam: o próximo som só toca quando o anterior TERMINAR — NÃO É FILA** (regra permanente em docs/18 §3). O agente **não consegue** baixar do YouTube nesta sessão; o usuário baixa e entrega a pasta (proposta: `assets/sons/` no projeto).
3. **[FEITO na rodada 37 fase 3 — commit `ec7c42a` — ver CHANGELOG]** **Caça-Níquel da Tsunade**: renomear a Roleta da Tsunade; arte com a Tsunade + caça-níquel, expressão **feliz/triste/nervosa** conforme a recompensa (implementada com retrato do roster + badge/glow; **arte das 3 expressões = PENDENTE**); custo por giro subindo **gradual e considerável** (×1,35 → **×1,70 por giro** + **+25%/zona** + inflação por minuto; validar no teste do usuário). O **desconto de custo JÁ EXISTE** (Dente de Ouro −8% · Carteira Gama-chan −6% · teto −40%) — mantido na nova fórmula. Combos de 3 iguais + emboscada invertida implementados (specs em §specs 5).
4. **Treinamento esgotado → atributo ALEATÓRIO +0,6%/nível** (NOVA decisão 12/11 — substitui "somente Sorte +0,8%" de 11/11; `grantTraining()` em `GameCanvas.tsx`). ⚠ O lote traz as duas frases; tratada a de 12/11 como válida — **confirmação pendente** com o usuário.
5. **Pílulas 9 / 13 / 15**: teto **padrão 9** (hoje `PILL_MAX=10` + Cabaça +2 = 12), "buff de conta" → **13** (**resolvido na rodada 37: = Passivas Shinobi, desbloqueadas por Lamens no menu Passivas Shinobi — devem aplicar no INÍCIO da run**), "buff de item" → **15** (Cabaça +2 por cima). **Isca Shinobi vira vitamina** — **RESOLVIDO (Rodada 47)**: Isca Shinobi agora é **pílula** (`pills.ts`, mesmos valores do item antigo) e o item `shinobi-bait` foi **removido** do catálogo (saves antigos degradam graciosamente). White Flute: **APROVADO COMO ITEM NOVO na rodada 37** (horda maior + mais Ryu/leveling) — a **Pílula de Incenso SE MANTÉM** (+10% horda · +5% ameaça · +12% Ryu).
6. **Pool com prévia informativa** dos upgrades que itens/pílulas dão nas habilidades (hoje há `PillStatPreview`/`affectedTechniquesText` na RunSheet — estender para os **cards do pool**; verificar vitaminas). Seleção por teclas 1–N **JÁ EXISTE**.

### Fase 2 — HUD e menus (padrão das 7 telas de referência arquivadas FORA do projeto)

7. **HUD**: **contador de abates totais** no HUD (hoje só pós-run); **contador de sequência (streak) em tempo real** (não existe); **card de temporada** (ranking/colocação — hoje só ranking local pós-run); botão **Glossário** (guia do que cada coisa faz e como buffar — não existe); **itens com ícones à esquerda** e **habilidades + pílulas à direita** (reorganizar o layout). **HP com números JÁ EXISTE**.
8. **Menus** conforme as telas de referência (prints `r35-naruto-ui-01..07` fora do projeto): ficha com **status numéricos + nível de habilidade**, loja em grade, roster com **versões bloqueadas**, etc.
9. **Planejador de fusões/builds** espelhando o planejador da referência (frames `frames-6-videos/` v5/v6): passes ativos, slots compartilhados, plano de batalha, **salvar builds**, progresso.

### Fase 3 — Conteúdo e balanceamento

10. **Balanceamento em iteração com o usuário**: jogador inicial **menos forte/mais gradual** (escala por dificuldade); monstros **mais fortes aos 6 min** (usuário: "estou com 6m de jogo e limpando o mapa sem dificuldade"); o usuário testa a gameplay e ajustamos.
11. **Mapa maior + spawns alcançáveis** (proposta: **+30% do raio jogável**; todos os spawns dentro da área alcançável — hoje os monstros nascem em lugares onde o jogador não chega).
12. **Pergaminhos no chão** no lugar das kunai/shurikens (hoje 60% ryu/20% kunai/20% shuriken em `scatterPickups`): pergaminho dá **Ryu por zona + sorte**.
13. **Personagens novos** (obra NARUTO/Naruto Shippuden; liberdade de copiar os ataques; respeitar características únicas):
    - **Kages ausentes — APROVADOS na rodada 37**, incluindo os **primeiros Kages de cada vila até o Shippuden** (Hanzo 1º Tsuchikage · Mei Terumi 1ª Mizukage; 1º/2º Kazekage e 1º/2º Raikage sem nome canônico = fora) com pesquisa na **NarutoWiki**: Hiruzen Sarutobi (3º Hokage) · **Killer B (4º Raikage — correção de canon; a lista da 35 tinha 6º)** · **A (3º Raikage — correção; tinha 5º)** · Onoki (2º Tsuchikage) · Ao (2º Mizukage) · Rasa (3º Kazekage) · Naruto (7º Hokage). **Tobi ×2** (Akatsuki + outra versão), **Nagato** (separado do Pain) e **Yahiko = PAIN** entram na fila (rodada 37).
    - **Elenco clássico/Shippuden (Tier A, com evolução por era — Academia → Shippuden → 4ª Guerra quando houver histórico):** Choji · Kiba (+Akamaru) · Shino · Ino · Kurenai · Iruka · Sai · Yamato · Shisui · Obito · Hiashi · Hanabi · Kisame · Zabuza · Suigetsu · Mangetsu · Karin. (Nagato = nuance — Pain já existe; Ebisu, espadas menores e Kages sem nome = referência fraca, fora.)
14. **Análise dos 6 vídeos de referência** (frames já extraídos em `frames-6-videos/`: v1×3 + v2–v6 em 30/60/90/115 s) → propor números de scale. O frame **v4** é a melhor leitura de late game recebida (Gengar Lv.1252, zona 3/3, 47 min, dano 1,7M–2,2M, streak ×57.868, 2,43M abates).

### Descartado (JÁ EXISTE no jogo — regra do usuário 12/11: "o que já estiver no jogo você desconsidera")

- HP com números na barra (já existe no HUD).
- Seleção do pool por teclas 1–N (já existe — "use as teclas 1–{n}").
- Desconto de custo da Roleta (Dente de Ouro −8% · Carteira Gama-chan −6% · teto −40%).
- White Flute → já existe como **Pílula de Incenso**.
- "YOOOO" no Jogar → o **sintetizado** já existe (o arquivo real será integrado quando chegar).
- Caminhada vertical frente/costas → as folhas direcionais já têm as duas fileiras (**validar visualmente** antes de descartar 100%).

### Não consigo (limitações declaradas)

- **Baixar áudio do YouTube** nesta sessão — o usuário baixa e entrega a pasta; eu distribuo/integro. **(Atualizado na rodada 37: o usuário já baixou o YOO MP3 e me enviou — integrar no Jogar com corte a partir do 1 s; `ytmp3.yt` foi autorizado para eu tentar os demais sons de jutsu.)**
- **Ver a foto do late game** que o usuário mencionou ("foto do whatsapp") — **RESOLVIDO NA RODADA 37:** o usuário criou `<pasta arquivada>/fotos lategame/` (referências WhatsApp, **consumíveis**, fora do projeto); o frame v4 dos vídeos continua como referência de números.

### Perguntas em aberto (9) — **resolvidas na rodada 37 (12/11)**

**Respostas do usuário:** (1) foto do late game → criada a pasta `<pasta arquivada>/fotos lategame/` (WhatsApp, **consumível**, fora do projeto); (2) buff de conta = **Passivas Shinobi** (Lamens; aplicam no **início da run**); (3) treinamento esgotado → **aleatório +0,6%** (mantido do plano); (4) **Kages APROVADOS** (+ primeiros Kages de cada vila, via NarutoWiki); (5) **Tier A APROVADO**; (6) pasta de áudio OK → **YOO MP3 já recebido do usuário** (integrar no Jogar, corte a partir do 1 s); (7) Caça-Níquel: custo **subindo gradual e considerável, como o Ryu por zona** + **emboscada invertida** (armadilhas/papéis bomba matam monstros ao redor do jogador; jogador seguro durante a interação) + **combos de 3 iguais** (Tsunade/Jiraiya/Hiruzen/Hidan/Kakuzu); (8) mapa: **abrir mais + spawns alcançáveis** (pedido explícito); (9) balance = **iteração com o teste do usuário**. Demais specs aprovadas: White Flute = **ITEM** (Incenso mantido); Isca Shinobi → vitamina; HP com números **no pé do personagem**; folhas de caminhada **frente (baixo) e costas (cima)**; HUDs no **tema Naruto/ninja/japonês**; glossário (atributos no estágio, efeito de cada pílula, **% de mega crítico após 100% de crítico**, alfas com buffs + combos de facção/aldeia/família); **Tobi ×2 · Nagato · Yahiko=PAIN**; **ytmp3.yt autorizado** para os demais sons.

1. Reenviar a foto do late game?
2. Pílulas 9/13/15: o que é o "buff de conta" (mecanismo)?
3. Confirmar: treinamento esgotado = **atributo aleatório +0,6%** (substitui "somente Sorte +0,8%")?
4. Aprovar os **conceitos dos Kages** antes da criação?
5. Aprovar o **elenco Tier A**?
6. Pasta de áudio: `assets/sons/` no projeto, OK?
7. Fator de crescimento do Caça-Níquel (proposta **×1,70 por giro**)?
8. Expansão do mapa (proposta **+30%**)?
9. Balanceamento por **teste do usuário** (iteração), OK?

## Lote de feedback da comunidade · 11/11/2026 (PROPOSTO, aguardando definições do usuário)

Lista colada pelo usuário em 11/11/2026. Estado por item:

1. **FEITO (rodada 71):** +15% na mesma natureza ou na Kekkei Genkai da linhagem; Jiton = Vento + Terra e Bakuton = Terra + Raio (divergência resolvida). Texto original: **Kekkei Genkai +15% de dano** combinando 2 habilidades do mesmo elemento (não Neutro) ou par de KG que o personagem tem (PROPOSTO). Pares (CONFIRMADO via Narutopedia, https://naruto.fandom.com/wiki/Kekkei_Genkai): Ranton = Vento+Água; Madeira = Terra+Água; Ímã = Terra+Raio (a naruto-wiki diz Vento+Terra — divergência a revisar com o usuário); Vapor = Fogo+Água; Lava = Fogo+Terra. Implementar em `src/game/techniqueMerge.ts`.
2. **FEITO (rodada 71):** **Combinar: 1,5× + atributo aleatório relacionado às técnicas** — sorteado por par (dano, alcance, recarga ou status). O ×1,5 já existe em `combine`; falta o bônus aleatório.
3. **Fundir: soma afixos + 2× dano** (CONFIRMADO já existir em `fuse` — validar o texto da descrição).
4. **Preparador/plano: mostrar quais habilidades são necessárias para a fusão** (PROPOSTO; `src/main.tsx` página de build).
5. **Pool: badge “Habilidade de fusão”** (PROPOSTO; o badge “★ Planejado para Missão” já existe).
6. **Inimigos comuns atiram kunai vermelho pequeno** em vez da marca no chão; bosses/elites mantêm a área de acerto (PROPOSTO; usar o mecanismo `enemyShots` existente, dano `10*(dmgMult??1)*threat.damage`, `makeDropSprite('kunai')`).
7. **Som dos hits “estourado”** (PROPOSTO): `playSfx('impact')` dispara por abate — limitar taxa em `src/audio/sfx.ts` e reduzir o ganho do impact (≈0,055×vol).
8. **Melhor visualização do inimigo focado/tomando dano** (PROPOSTO): `lockedTarget` + `targetMarker` já existem; plano é tingir o sprite do alvo travado de vermelho.
9. **Textura da água** (PROPOSTO; `src/scene/terrainArt.ts` linha ≈90).
10. **Horizonte mais bonito / perspectiva dos morros “esquisita”** (PROPOSTO; `groundHeight` em `terrainArt.ts` — item grande, precisa de revisão visual).
11. **Câmera do jogo de referência: “quem tem que andar é o personagem e não a câmera”** (AGUARDANDO CLAREZA — a câmera já segue o jogador com damping; pedir referência do que exatamente mudar; conferir os prints arquivados, fora do projeto).
12. **RawInput do mouse “fixo”** (RESOLVIDO em 11/11/2026 — pedido claro do usuário: sem aceleração, velocidade constante, sensibilidade como configurada): pointer lock com `{unadjustedMovement:true}` (raw input do navegador, Pointer Lock 2.0) + giro direto/linear da câmera (sem `damp`); `movementX/Y` 1:1 com o mouse.
13. **Andar livre enquanto ataca** (RESOLVIDO em 11/11/2026 — pedido do usuário: o ataque normal não interrompe a caminhada; o corpo continua andando e o golpe sai dos braços; a Ultimate mantém a pose especial): `playerMotion.ts` — estado `walk` preservado com ataque ativo + balanço `swing` aplicado em `pose.apply`; validado em `tsc -b`, build, `verify-rules` e `verify-runtime`.

### Desempenho e deploy · 11/11/2026

- **REMOVIDO (pedido do usuário, 11/11/2026)**: ajuste automático de desempenho (governor) — `adaptiveGovernor.ts` apagado, opção em Gráficos e campo `autoPerformance` removidos. A imagem é configurada apenas pelo jogador (Qualidade, Limite de FPS, Resolução).
- **PENDENTE**: validar FPS em GPU real no deploy Netlify (máquina do usuário). Se estiver baixo, o jogador ajusta em Gráficos: Qualidade `Média`/`Baixa` ou Resolução `900p`/`720p`.
- **CONFIRMADO**: deploy manual no Netlify funcionando (upload da pasta `dist`/zip). `netlify.toml` pronto para deploy via Git/CLI no futuro.

## Backlog posterior e propostas

- Contas atuais são locais ao navegador. Backend, login online, hospedagem da alpha, multiplayer e modo Sobrevivência são etapas posteriores.
- Revisar apresentação da ficha (fontes base/passivas/nível/itens) e HUD abaixo de 1050 px.
- Conferir arte de Iruka/Ebisu/Kushina e drops nos locais realmente usados; a presença de um SVG antigo não prova que ele esteja em uso.
- Minigame/probabilidade de selamento e aviso de sinergia são propostas antigas, ainda exigem definição final.
- O arquivo de contexto arquivado (fora do projeto) contém propostas históricas sobre preços permanentes, venda proporcional, ferramentas 2/2/1 e HP adaptado ao DPS. Elas não substituem as decisões já dadas pelo usuário (inclusive 3 usos iniciais e até 10).
- Bônus extra de +0,8% quando não restam upgrades (técnicas/pílulas): agora sobe **somente a Sorte** (regra do usuário, 11/11/2026: "aumentar só a Sorte"); antes era atributo aleatório. Regra separada do crescimento normal por nível.
- Análise dos arquivos externos do jogo de referência é local e não publica instalador, diretório, código, assets ou extrações no GitHub.
- **11/11/2026 (rodada 34):** early game mais difícil em todas as dificuldades (sem desconto inicial), dificuldade individual por zona (Z2 ×1,18 · Z3 ×1,38), scale de habilidades elevado (base do crescimento ×1,5 + escala global de dano das técnicas ×1,2), números de dano spamming (teto 300), ficha com utilidades + gráfico de crescimento por nível — **medir o impacto em run real** (prioridade 3).

## Rodada 36 · 12/11/2026 (segmentação de contexto — CONCLUÍDA)

- Backup de segurança: `backup-ShinobiBonk-2026-11-12.zip` na **raiz do workspace** (fora da pasta do projeto) — usar para restaurar se necessário.
- Novos documentos de contexto: `docs/19` (índice + manifesto), `docs/20` (fórmulas/valores), `docs/21` (elenco + fila de personagens).
- Skills `contexto-e-decisao`/`documentar-projeto` atualizadas para o fluxo de índice + docs de domínio.
- A fila da **rodada 35** foi **AUTORIZADA na rodada 37** (12/11/2026) — implementação em andamento (ver seção da rodada 37 abaixo).

## Rodada 37 · 12/11/2026 (autorização da rodada 35 + novos specs — IMPLEMENTAÇÃO EM ANDAMENTO)

**Status das fases (sincronizado em 12/11 após o commit `fd79ced` da sessão paralela do usuário):**

1. **Áudio YOO + gate anti-spam** — **CONCLUÍDA** (commits `d05f168` + `7f8e564`).
2. **Animação de ataque + caminhada** — **CONCLUÍDA** na rodada 38 (commit `fd79ced`): o golpe toca a animação completa também andando (passada nas pernas do quadro de ataque) + **encadeamento** a partir de 75% (`CHAIN_AT`) + `verify-motion-atlases` (56 versões/560 estados/0 erros). A implementação alternativa criada em paralelo no Bionic (camada sobreposta, commit `841f5bd`) foi **descartada por ser menos completa** — preservada na branch `backup-r37-fase2-overlay` para comparação.
3. **Caça-Níquel da Tsunade** — **CONCLUÍDA** (Bionic, 12/11; código no commit `ec7c42a`; registro em docs/14 + CHANGELOG) — renome + 5 combos de 3 iguais (Tsunade/Jiraiya/Hiruzen/Hidan/Kakuzu) + 3 rolos verticais + emboscada invertida (armadilhas shinobi 8 m que matam monstros; jogador seguro durante a interação; totem/bijuu/guardião excluídos) + custo em escala (×1,70/giro + +25%/zona + tempo) + face da Tsunade (retrato do roster + humor feliz/triste/nervosa; **arte de 3 expressões = PENDENTE** na fase de arte). **Validada:** `tsc -b --force` · `vite build` · `verify-rules` (boa chance 30,88% · giro 4 = 251 · zona 2 = 38 · zona 3 = 45) · `verify-runtime` (0 erros JS/404). Pendente: teste do usuário com GPU real (calibração em iteração).

**Decisões de implementação da fase 3 (Bionic, documentar ao concluir):**
- **Visual = 3 rolos de caça-níquel** (pega o lugar da roda): cada giro resolve UMA casa existente; os 3 rolos param no mesmo símbolo (aparência clássica de "3 iguais"). Mantém o motor de 1 casa (pesos, sorte, pressão, verificação) — adaptação registrada.
- **5 novas casas** (`roulette.ts`): `tsunade` (bom, premium, peso 0,9) · `jiraiya` (bom, premium, 0,9) · `hiruzen` (bom, premium, 1,2) · `hidan` (ruim, 6) · `kakuzu` (bom, premium, 0,7). Sorteadas como as demais (Sorte favorece as premium; pressão de maldição/zona/missão pesa as ruins).
- **Combos (constantes `SLOT_COMBOS`):** 3 Tsunades = `runBuffs` threat +0,10 e enemyCount +0,10 (até o fim da run, como as trocas do Ebisu) · 3 Jirayas = 1 item Raro/Épico/Lendário · 3 Hiruzens = 4 escolhas de item (pega com E / vende com V) · 3 Hidan = −5% do HP total (piso 1 HP — **não mata**, decisão do Bionic) + threat +0,05 + enemyCount +0,05 · 3 Kakuzus = `round(120 × luckFactor × (1 + pressão))` Ryu.
- **Segurança durante a interação: JÁ EXISTE** — o loop de simulação é pausado enquanto o overlay está aberto (`!roulette` no gate do frame, GameCanvas); horda congelada, zero dano. Ao sair: **armadilhas shinobi explodem** (raio 8 m; `takeDamage` ×3 HP dos alvos → matam; totem/bijuu/guardião **excluídos** do alcance da armadilha; som novo `explosion` em `sfx.ts`). A casa antiga "Credores" (emboscada que **spawna** inimigos) **se mantém** — agora com os dois sabores.
- **Custo (docs/20):** `round(30 × 1,70^giros × 1,15^minutos × (1 + (zona−1)×0,25) × (1 − desconto))` — crescimento 1,35 → **1,70** (proposta ×1,70 do docs/13) + **fator de zona 0,25** (novo, escala como o Ryu por zona). Descontos existentes (Dente de Ouro/Gama-chan, teto −40%) continuam.
- **verify-rules atualizado:** boa chance sorte 0 = **30,88%** (antes 30%) · `rouletteCost(4,0)` = **251** (antes 100) · novas asserções do fator zona.
- **Ícones:** Tsunade/Jiraiya = recorte do `shinobi-roster-v2.png` (índices 9/10, grade 5×5); Hiruzen 🏮 · Hidan 🦇 · Kakuzu 💰 (emoji — não estão no roster; arte dedicada = PENDENTE com a fase 7 de personagens).
4. **Itens/pílulas** — pendente (Células de Hashirama / Chakra de Hagoromo + ícones · White Flute novo · teto 9/13/15 · Isca → vitamina · pool informativo).
5. **HUD** — **PARCIALMENTE CONCLUÍDA** (`fd79ced`: tema ninja em hub/seleção/mapa + menu com as 4 vilas + fontes OFL locais; **restante**: streak/abates, card de temporada, glossário, alfas com buffs + combos facção/aldeia/família, buffs somados por itens/pílulas visíveis no pool).
6. **Balance** — pendente (início fraco/gradual · monstros fortes aos 6 min · treinamento +0,6% aleatório · pergaminhos no chão · mapa maior + spawns alcançáveis).
7. **Personagens novos** — **PROPOSTA em `docs/22`** (PROPOSTO, aguardando o usuário): 11 Kages/líderes + 3 ondas + NPCs; **divergências canônicas apontadas** (Killer B não foi Raikage · Hanzō não foi Tsuchikage · Mei = 5ª Mizukage · Ōnoki = 3º Tsuchikage · Ao não foi Mizukage).
8. **Folhas de caminhada frente/costas** — pendente (atlas: hoje só diagonal).
9. **Arte dos menus** — **PARCIALMENTE CONCLUÍDA** (`fd79ced`: fundos ilustrados do menu inicial + marcos em camadas).

O usuário **autorizou** a fila inteira da rodada 35 ("Aprovo os Kages · Aprovo o Elenco Tier A · Ok pasta com áudio, já inclua este que enviei no 'Jogar' · Pode colocar esse caça níquel") e respondeu às 9 perguntas em aberto (docs/18 §4, linha 37).

### Specs aprovadas (novas, 12/11)

1. **Kages — APROVADOS**, incluindo **primeiros Kages de cada vila até o Shippuden** (pesquisa na **NarutoWiki** para stats/visuais): **Hanzo (1º Tsuchikage)** e **Mei Terumi (1ª Mizukage)** entram na fila; 1º/2º Kazekage e 1º/2º Raikage sem nome canônico = fora. **Correção de canon: A = 3º Raikage · Killer B = 4º Raikage** (a lista da 35 tinha 5º/6º).
2. **Elenco Tier A — APROVADO** (17): Choji · Kiba(+Akamaru) · Shino · Ino · Kurenai · Iruka · Sai · Yamato · Shisui · Obito · Hiashi · Hanabi · Kisame · Zabuza · Suigetsu · Mangetsu · Karin — cada um com **evolução por era** quando houver histórico (Academia → Shippuden → 4ª Guerra).
3. **Tobi ×2 — APROVADO**: a versão da Akatsuki + a outra versão (pesquisar na NarutoWiki).
4. **Nagato — APROVADO, personagem SEPARADO do Pain** (correção do usuário: "O Yahiko é o PAIN, o Nagato é outro personagem"): kit com **Tensei + Invocação dos Pain's (os caminhos) + caminhos de Pain**. O **Pain** já no roster = corpo de **Yahiko** → kit com **barras de chakra + Tensei** (as habilidades que ele mostra na obra).
5. **Caça-Níquel da Tsunade — specs APROVADAS:**
   - **Combos de 3 iguais** na roleta: **3 Tsunades = "Sorte da Tsunade"** (dificuldade +10% + monstros +10%) · **3 Jirayas = item raro ou superior** · **3 Hiruzens = 4 escolhas de itens aleatórios** · **3 Hidan = −5% do HP total + 5% dificuldade + 5% monstros** · **3 Kakuzus = bônus de Ryu condicionado à sorte + dificuldade do jogo**.
   - **Emboscada invertida** (usuário: "armadilhas shinobi, papéis bomba... explodiram ao redor do personagem matando os monstros ao redor; quando estiver em interação você não toma dano dos monstros, mas selecionando ao sair, os monstros já começam a hitar"): durante a interação o jogador é **seguro** (a horda não atinge); ao sair, armadilhas/papéis bomba explodem **ao redor do jogador matando os monstros próximos**; a horda retoma o ataque.
   - **Custo por giro subindo gradual e considerável, escalando como o Ryu por zona** (usuário: "ele deve escalar cada vez mais, assim como o ryu dropado pela dificuldade do mapa/zonas").
   - Renomear "Roleta da Tsunade" → **"Caça-Níquel da Tsunade"** (UI, toasts, textos).
   - **Arte da Tsunade** feliz/triste/nervosa conforme a recompensa (rodada 35).
6. **Itens/pílulas — APROVADO:**
   - **Células de Hashirama** (era "Pergaminho de Ressurreição", revive 35%) e **Chakra de Hagoromo** (era "Rinne Tensei", revive 60%) — **arte/ícone exclusivos** para cada um.
   - **White Flute = ITEM novo** (invoca horda maior + mais Ryu/leveling) — **a Pílula de Incenso SE MANTÉM** (%dificuldade/%Ryu/%horda).
   - **Teto de pílulas: base 9 · 13 com buff de conta · 15 com buff de item** — "buff de conta" = **Passivas Shinobi** (desbloqueadas por Lamens no menu Passivas Shinobi; **devem aplicar no início da run**); "buff de item" = Cabaça (+2 por cima). Hoje: `PILL_MAX=10` + Cabaça +2 = 12.
   - **Isca Shinobi → vitamina** (não item).
7. **HUD/tema — APROVADO:** **barra de HP com números no PÉ DO PERSONAGEM** (fácil visualização); **todas as HUDs recriadas no tema Naruto/ninja/japonês** (identidade visual própria); **glossário** (atributos no estágio, efeito de cada pílula, **% de mega crítico após o crítico 100%** com a regra do mega-crítico, **alfas/ajudantes com seus buffs** + combos de facção/aldeia/família); layout itens à esquerda / habilidades+pílulas à direita; **streak em tempo real**; **abates totais**; **card de temporada** (ranking/colocação).
8. **Folhas de caminhada — frente e costas** (usuário: "não tem as folhas andando pra cima/baixo, só na diagonal, quero que você faça frente e costas, siga os modelos de criação do projeto, não vá arruinar o trabalho até aqui"): andar para **cima = costas** · andar para **baixo = frente**.
9. **Áudio — APROVADO:** **YOO MP3** (baixado pelo usuário, 86 KB) no botão **Jogar/Jogar-como-convidado**, **corte a partir do 1 s** + integração; **ytmp3.yt autorizado** para os demais sons de jutsu (desviar das armadilhas do site: rolar até o "Download MP3" abaixo do nome do vídeo; se não conseguir, o usuário baixa e entrega a pasta); **anti-spam mantido**: o próximo som de jutsu só toca quando o anterior **termina** (não é fila); quando não houver som específico do jutsu, usar o **padrão** (arquivo a ser fornecido pelo usuário).
10. **Late game (espelho)**: fotos do WhatsApp em `<pasta arquivada>/fotos lategame/` (fora do projeto, **consumíveis**) — aplicar o modelo no nosso (buffs somados visíveis, card de temporada, streak/abates, itens/ícones à esquerda, habilidades/pílulas à direita).

### Fases de implementação (ordem aprovada)

1. **Áudio YOO + gate anti-spam de jutsu** (MP3 → `public/assets/audio/`; `sfx.ts`).
2. **Animação de ataque + caminhada** (regressão da rodada 33 — `playerMotion.ts`).
3. **Caça-Níquel da Tsunade** (renome + combos + emboscada invertida + custo em escala + arte).
4. **Itens/pílulas** (renames + ícones · White Flute · teto 9/13/15 · Isca → vitamina · pool informativo).
5. **HUD** (tema Naruto · HP no pé · streak/abates · card de temporada · glossário · alfas com buffs).
6. **Balance** (início mais fraco/gradual · monstros fortes aos 6 min · treinamento +0,6% aleatório · pergaminhos no chão · mapa maior + spawns alcançáveis).
7. **Personagens novos** (Kages + primeiros de cada vila + Tier A + Tobi ×2 + Nagato + Yahiko/Pain — kits fiéis à obra, evolução por era).
8. **Folhas de caminhada frente/costas** (novas versões; padrão do projeto).
9. **Arte dos menus** (identidade Naruto).

Cada fase: implementar → `tsc -b` + `vite build` + `verify-rules` (+`verify-runtime` quando gameplay/HUD) → documentar (docs/14/18/20/21 + CHANGELOG) → commit + push.

## Rodada 39 · 12/11/2026 (Planner individual por personagem · tabela · Fusões · Táticas · buff verde/vermelho · badges do pool · proporção do personagem)

**Status (sincronizado nesta rodada — evidências no CHANGELOG):**

1. **Plano individual por personagem + salvo na conta (TESTADO com o login local)** — IMPLEMENTADO: `planned` (era global `sb_planned_attacks`) · itens em casa (era global `sb_archived_items`) · prioridade (era global `sb_priority_items`) · listas da bolsa (era global `sb_bag_presets_v1`) passam a ser **por herói** (`sb_planned_by_hero_v1` / `sb_home_by_hero_v1` / `sb_priority_by_hero_v1` / `sb_bag_presets_by_hero_v1`) com **migração de fallback** (a chave antiga é lida como seed do herói atual e **nunca é apagada**). `trained` e "Não aprender" **já eram** por herói. A conta segue **local ao navegador**; quando o login online existir, o mesmo formato viaja com o save.
2. **Buff verde / debuff vermelho na linha de efeito dos cards** — IMPLEMENTADO (`BuffText.tsx` agora divide também por " e "; cada cláusula ganha o próprio tom — as cores já existiam).
3. **Planner em TABELA** (Habilidades · Pílulas · Itens) — IMPLEMENTADO (colunas: opção · origem/efeito · raridade/estado · ações; **todos os comportamentos preservados**). Textos "pra" → **"para"**.
4. **Aba FUSÕES no planejamento** — IMPLEMENTADO (pares do pool do herói com preview das duas regras que criamos — **Fundir** (dano = soma, forma Área) · **Combinar** (×1,5) —; par planejado até 4 por herói em `sb_fusion_plan_by_hero_v1`; badge **"⚗ Requisito de Fusão"** no pool do jogo; o **workshop dos sapos segue 1 uso por zona**).
5. **Tática de Missão (1 por personagem)** — IMPLEMENTADO (botão **"Salvar Tática de Missão"** no planner; snapshot {planejado · treinadas · em casa · prioridade · fusões} até 4 por herói em `sb_tactics_by_hero_v1`; Aplicar/Excluir).
6. **Badges no pool** — IMPLEMENTADO ("★ Planejado para Missão" + "· Treinada" **já existiam**; o **novo** é o "⚗ Requisito de Fusão").
7. **Novos ninjas → habilidades elementais para TODOS** — REGRA CONFIRMADA (a mecânica **já existe** — `techniquePool` compartilhada por vila/elemento; únicas de outros só após selar): os kits da fase 7 devem criar habilidades elementais para que entrem no pool de todos do mesmo elemento **automaticamente**.
8. **Proporção do personagem idêntica em qualquer movimento** — IMPLEMENTADO (`playerMotion.ts` normaliza por bbox alfa do quadro em uso × repouso, clamp **0,85–1,35**; Gaara/Asumo **autoconsistentes** — sem mudança). **Exceção futura registrada: Choji cresce com o Jutsu de Expansão** (quando for criado — fase 7).
9. **Pergunta do usuário — acesso total?** — RESPOSTA: **NÃO PRECISA** (o escopo já é somente `C:\Shinobibonk projeto - Copia`; o único item fora do alcance é o download de áudio do YouTube — o usuário baixa e entrega a pasta).
10. **Incenso vs Pílula (referência)** — Pílula de Incenso **se mantém**; White Flute = **ITEM novo "Flauta Provocadora"** (fila da **fase 4**, ainda não implementado); teto 9/13/15 segue na fase 4.

**Pendências desta rodada:** (a) **PERGUNTA EM ABERTA** — "buff de conta que aumenta a % de dano de habilidades, isso é por NINJA!": implementado como **consequência** do plano individual (cada herói tem o +15% do próprio treino); se for um **buff NOVO** de conta (Passiva Shinobi por Lamens, por ninja), aguarda a resposta do usuário (PROPOSTO); (b) teste do usuário do planner em tabela + Fusões + Táticas.

**Descartado nesta rodada (JÁ EXISTE — regra do usuário 12/11):** teclas 1–N no pool · buffs de itens/pílulas visíveis na RunSheet (`PillStatPreview`/`affectedTechniquesText`) · badges "★ Planejado para Missão"/"· Treinada" no pool (o novo é o de fusão) · Treinamento com Jiraiya +15% (agora individual por herói) · limite de "Não aprender" por herói · Kankuro (resolvido — não tocar).

## Rodada 41 · 12/11/2026 (marionetes únicas — Kuri + Kuroari)

**Status (evidências no CHANGELOG):**

1. **Kuri (companheira do Kankuro)** — IMPLEMENTADO: spawn para qualquer versão da família Kankuro, segue em formação (ângulo 2,4 rad · raio 2,1), timer de ataque próprio (independente do `allyTimer`), técnica “Agulhas de Kuri” (Projétil · alcance 8 · recarga 1,5 s) com o veneno do Kankuro via `hit()`. **Fora de `allies`/slots/afinidade/sinergia** (decisão registrada; aguarda aprovação do usuário).
2. **Kuroari (entidade da técnica)** — IMPLEMENTADO: `src/scene/kuroari.ts` (receita do Gamabunta), 4 quadros + avanço + fades, respeita a tecla H; **dano idêntico** (mesma fórmula de área), acerto em 0,55 s via `pendingHits`.
3. **Arte** — 4 folhas Pillow (1280×640 walk / 1280×1280 action), âncora de pés pela convenção do pack; `scripts/generate-puppets.py` versionado no repositório. **Limitação declarada:** sem gerador de imagem na sessão — qualidade abaixo das folhas IA (swap trivial mantendo os nomes).
4. **Registros** — `directionalArt.ts` (`kuri-1` + `kuri:[1]`) · `evolution.ts` (`portraitRegion('kuri')`) · `npcs.ts` (`NPC_ALLIES.kuri` + `NPC_NAMES`) · `verify-rules.mjs` (10 asserções).
5. **Sasori (herói)** — NÃO criado nesta rodada (fila **Onda 2**); a Kuroari já fica pronta para o kit dele.

**Pendências desta rodada:** (a) aprovação do usuário dos 4 pontos do “Estado desta rodada” em docs/14 (Kuri, Kuroari, adiantar Sasori, arte Pillow); (b) conferência visual das 4 folhas pelo usuário (ou geração IA e swap dos PNGs).

## Rodada 42 · 12/11/2026 (trilha sonora do jogo — OST de Naruto, 15 faixas)

**Status (evidências no CHANGELOG):**

1. **15 MP3s no projeto** — IMPLEMENTADO: `public/assets/music/` com nomes limpos (copiados do scratchpad — **áudios originais que o usuário baixou e entregou para o jogo**, não material do jogo de referência): `ill-do-it-right` (BOOT) · `grief-and-sorrow` (DEFEAT) · `konohamarus-theme`/`afternoon-of-konoha`/`loneliness`/`swaying-necklace` (MENU) · `raising-fighting-spirit`/`heavy-violence`/`ultimate-secrets`/`sarutobi`/`bunta`/`beautiful-green-wild-beast`/`dance` (RUN) · `hinata-vs-neji`/`sasukes-theme` (overrides por família).
2. **`src/audio/music.ts` (novo)** — IMPLEMENTADO: manager singleton com máquina de estados `idle→boot→menu/run/bijuu/defeat`; **uma faixa por vez, sem fila** (ao terminar, sorteia a próxima do pool **sem repetir a anterior**); `playMenu()` idempotente (navegar no hub não troca a faixa no meio); retry de autoplay na primeira interação (padrão `playYooo` do `sfx.ts`, catch silencioso — zero `unhandledrejection`); fade-in ~0,9 s via rAF; volume = `settings.volume × settings.musicVolume` (ao vivo) + mudo em segundo plano.
3. **Configurações** — IMPLEMENTADO: `musicVolume` (default **0,7**, retrocompatível — `load()` espalha os defaults) em `settings.ts` + card/slider “Música” na tela de configurações + “↺ Restaurar” da categoria som.
4. **Gatilhos** — IMPLEMENTADO: boot na 1ª renderização (`main.tsx`) · pool de MENUS nas trocas de página fora do jogo · `startRun(familyOf(hero.id))` em `beginMission` **e** no botão “continuar missão” (override: família Hinata/Neji → `hinata-vs-neji`; qualquer Sasuke → `sasukes-theme`) · `playBijuu()` no `spawnBijuu` (`GameCanvas.tsx` — ponto único: arena, retomada de run com arena, debug) · fim de run via efeito `runEnded` (uma vez por run): `world.defeated → playDefeat()` (loop) · `world.victory → playMenu()`.

**Validações (todas passaram):** `tsc -b` limpo · `vite build` OK (15 MP3s no `dist`) · `verify-rules.mjs` (roster 56 · técnicas 97 · itens 95 — sem regressão) · `verify-motion-atlases.mjs` (56 versões · 560 estados · 0 erros) · `verify-runtime.mjs` (Edge headless — 58 checks · 0 erros JS · 0 assets 404) · **probe dedicado da trilha** (Playwright + Edge com autoplay liberado): **5/5 PASS** (boot `ill-do-it-right` → pool de menu → run com **Sasuke Genin** inicia em `sasukes-theme` → evento de desistência → `grief-and-sorrow` → zero pageerror/404).

**Pendências desta rodada:** (a) **aprovação do usuário das 6 decisões de interpretação** (registradas em docs/14 e CHANGELOG): 1. **Raising Fighting Spirit** = pool RUN **e** trilha da luta bijū; 2. **Hinata e Neji na mesma** faixa (`hinata-vs-neji`); 3. após a luta bijū terminar, volta ao **pool RUN** aleatório; 4. **vitória** volta ao pool de **MENUS** (a faixa de derrota é exclusiva de perder a run); 5. `musicVolume` default **0,7**; 6. **sem crossfade** (só fade-in ~0,9 s); (b) as **4 pendências da rodada 41 seguem em aberto** (Kuri · Kuroari · adiantar o herói Sasori · arte Pillow + conferência visual das folhas).

## Rodada 43 · 12/11/2026 (sons reais de jutsu + pose ultimate do Pain + controle de revisão p/ Claude-Codex)

**Status (evidências no CHANGELOG):**

1. **Sons reais de jutsu (2 MP3 do usuário)** — IMPLEMENTADO: `public/assets/audio/kage-bunshin.mp3` ("Kage Bunshin no Jutsu" — **apenas quando a família do lançador é `naruto`**) + `public/assets/audio/shinra-tensei.mp3` ("Shinra Tensei" — **na Ultimate do Pain**). `src/audio/sfx.ts`: `JUTSU_CLIP_RULES` (regras técnica+família→MP3) · `jutsuClipFor(t,ultimate,casterId)` · `playJutsuClip(src)` (novo `Audio`, `play()` em promise + catch silencioso, `release` em `ended`/`error`/catch — **zero unhandledrejection**; **bloqueado enquanto `activeJutsuClip` existir** = regra anti-spam "só quando o anterior termina", **não é fila**). `playTechniqueSound(t,ultimate,casterId?)` — se há clip: toca o MP3 e **retorna sem o sweep sintetizado e sem a fala TTS** (anti-spam); se não há clip mas `activeJutsuClip` ativo → retorna sem som nenhum. `src/scene/GameCanvas.tsx` — os 3 call sites passam o `heroId` (`activateSetup` · fim de `castTechnique` `if(!ally)` · `castUltimate`). **Verificado:** clones de Kage Bunshin atacam via `hit()` direto — **não** chamam `playTechniqueSound` → sem som duplicado dos clones.
2. **Pose/levitação da Ultimate do Pain** — IMPLEMENTADO (`src/scene/playerMotion.ts`): `painUltimate = family==='pain' && ultimate && state==='ultimate'` → segura o **quadro 0** da folha `pain-1-action-v3.png` (fileira **2** frente / **3** costas — pose de **braços levantados em V** já existe na folha) durante o cast todo (receita do Gaara) + arco de elevação `sin(π·attackProgress) × 0,38` m (0→pico→0). **Sem nova arte** — quadro existente da folha (a folha é `kind:'full'` via `revisedActionForms.pain:[1]`).
3. **Controle de revisão para Claude/Codex** — IMPLEMENTADO: `docs/23-REVISAO-OUTROS-AGENTES.md` (novo) — inventário por rodada (git log), áreas de revisão com caminhos, notas do que ficou para eles (arte da Tsunade · Kuri/Kuroari · download de áudio · pose dedicada da ultimate do Pain · pendências 41/42), regras permanentes resumidas, validações e push seguro.
4. **`verify-rules.mjs`** — +9 asserções (regra Kage Bunshin Naruto · regra ultimate do Pain · `activeJutsuClip` presente · os 2 MP3 existem >10 KB · `painUltimate` no playerMotion · call sites com `heroId` · kit do Pain: Shinra Tensei + ultimate Chibaku Tensei).

**Validações (todas passaram):** `tsc -b` limpo · `vite build` OK (aviso de chunk >500 kB já existia antes — inofensivo) · `verify-rules.mjs` (roster **56** · técnicas **97** · itens **95** — sem regressão + asserções da 43) · `verify-motion-atlases.mjs` (56 versões · 560 estados · 0 erros) · `verify-runtime.mjs` (Edge headless) **PASSOU** — **58 checks · 0 erros JS · 0 assets 404** (a 1ª execução da rodada falhou num check flaky sem relação com os edits — "Rendan Uzumaki exibe impacto" — e a 2ª no "Teuchi/barraca Ichiraku" (timeout 30 s); a 3ª passou 58/0/0. Padrão documentado nas rodadas 41/42: **reexecutar antes de investigar**).

**Pendências desta rodada:** (a) **aprovação do usuário das 4 decisões de interpretação** — (1) som de Shinra Tensei na Ultimate `Chibaku Tensei` do Pain (a técnica comum Shinra Tensei do kit **não** toca o som); (2) Kage Bunshin → som apenas para a família `naruto` (outras famílias com a técnica no pool compartilhado não tocam o som); (3) enquanto um MP3 de jutsu toca, nenhum outro som de técnica (sweep/TTS) entra e a fala TTS da técnica é suprimida; (4) levitação do Pain: arco 0,38 m + pose de braços levantados segura durante o cast; (b) **as 4 pendências da rodada 41 seguem em aberto** (Kuri · Kuroari · adiantar Sasori · arte Pillow + conferência visual); (c) **as 6 pendências da rodada 42 seguem em aberto** (decisões de trilha sonora).

## Rodada 47 · 12/11/2026 (13 pedidos)

**Status por item (registro integral em docs/14; evidências no CHANGELOG):**

1. **Crítico 250% / mega crítico 300%** — **CONFIRMADO** (já no código: `rollCritical(chance, 2.5)` + tier 2 `+.5` em `progression.ts`).
2. **YOOOO rápido** — IMPLEMENTADO: `preloadYooo()` no boot (`sfx.ts` · `main.tsx`); corte de 1 s mantido.
3. **Isca Shinobi → Pílula** — IMPLEMENTADO (item `shinobi-bait` removido do catálogo; pílula com os mesmos valores; migração de saves antigos graciosa).
4. **Treinar auto-planeja** — IMPLEMENTADO (botão para todas as técnicas em `BuildPlanner.tsx` + auto-planejamento).
5. **Early game +200%** — **PROPOSTO (o usuário testa e ajusta)**: `ENEMY_SCALING` hpBase 3,2 · armor `.03` · teto `.72` + `HERO_DAMAGE_FACTOR` .41 (bug `.55` da `version()` corrigido).
6. **Raridade visual no pool** — IMPLEMENTADO (ícone preenchido com gradiente da raridade + contorno 2 px).
7. **Bordas temáticas na HUD/ficha** — IMPLEMENTADO (`.sheet-*` em `ninja-theme.css`).
8. **Botões do planner** — IMPLEMENTADO (`.build-cell-actions button` — pergaminho + selo hanko).
9. **Buff treinado visível + correto** — IMPLEMENTADO (badge "★ Treinada · +15%" na RunSheet; o buff já aplicava desde a rodada 39).
10. **Selamento instantâneo** — IMPLEMENTADO (sem tela "continuar missão" quando não há substituto).
11. **Pool adapta a 1–4 cartas** — IMPLEMENTADO (`cards-{1..4}`).
12. **Auto-coleta ao pisar** — IMPLEMENTADO (pickups comuns, raio 1,8 m; "E" só para emboscadas; altar já iniciava ao pisar).
13. **Passada sem distorção** — IMPLEMENTADO (`strideTarget = proceduralMotion ? stride : 0` em `playerMotion.ts`).

**Validações:** tsc · vite build · verify-rules (56/97/94 — `shinobi-bait` saiu do catálogo) · verify-motion-atlases (56/560/0) · verify-runtime (0 erros/0 404; testes de kunai reescritos para auto-coleta + hardening do guardião).

**Pendente:** aprovação do usuário dos 13 itens no navegador — o **item 5 (early game) é PROPOSTO**: o usuário testa a gameplay e ajustamos os valores em iteração (regra: nunca calibrar sem ele).

## Rodada 49 · 12/11/2026 (4 pedidos)

**Status por item (registro integral em docs/14; evidências no CHANGELOG):**

1. **Altar sem “E” (não reinicia)** — IMPLEMENTADO: branch do altar em `interact()` com toast “…fique dentro do círculo para ativar o altar (sem E)” + guard idempotente `if(defenseAltar===e)return;` no `startAltar` + `WorldSnapshot.interaction.key?` opcional (ausente no altar) + HUD só renderiza o `<kbd>` quando `key` existe. O altar continua ativando **ao pisar** (Rodada 47).
2. **Kunai/shuriken → PERGAMINHOS coletados com E (sem auto-coleta)** — IMPLEMENTADO: auto-coleta exclui `kunai`/`shuriken` (ryu/sealDrop seguem com auto-coleta); `interact()` aceita E para kunai/shuriken → `collectPickup` (custo Ryu + `rollMegaLoot`); visual de pergaminho (`drawScrollShape` em `dropSprites.ts`), ícone `public/assets/icons/scroll.svg` (novo), labels “Pergaminho”/“Morro de bolinhos de arroz”/“Pergaminho de recompensa grátis” em `spawnPickup`; `MapOverlay.tsx` (PickupIcon + labels).
3. **Final Swarm 1.600 + rampa 800@+4min → 1.600@+7min** — IMPLEMENTADO: `FINAL_SWARM={maxEnemies:1600, ramp800Cap:800, ramp800Seconds:240, rampSeconds:420, …}` + rampa linear em `difficultyAt` + **clamp por quadro** em `GameCanvas.tsx` (remove excedentes comuns, nunca bosses/guardiões/mega) + cap na emboscada (`startFieldAmbush` por `threatNow().cap - enemyList.length`).
4. **Moedas → MORROS DE BOLINHOS DE ARROZ** — IMPLEMENTADO: `drawOnigiri` em `dropSprites.ts` (scale ryu .8→1.05); ao coletar: **ímã global 10 s** (puxa xp/lamen/chakra de todo o mapa — `globalMagnetUntil`) + **lamen de cura** (`RAMEN_DROP.heal`) + Ryu `(14+zona×6)×MISSION_TIER[mission]×(1+min(1,sorte×0.01))` (fórmula do agente, não aprovada pelo usuário) + toast descritivo.

**Regressão detectada e corrigida nesta rodada:** a suíte `verify-runtime` falhava porque o aviso do portal contava **todos** os pergaminhos do mapa (o portal se recusava a abrir até E-coletar ~18 pergaminhos espalhados). Correção: aviso só com pergaminho **a ≤6 m** do portal + debug `clearPickups` no API de teste + nova checagem na suíte (pergaminho perto do portal avisa · coleta exige E · zona avança).

**Validações (5/5):** tsc -b · vite build · verify-rules (56/97/94) · verify-motion-atlases (56/560/0) · verify-runtime (0 erros/0 404, 2 execuções completas — a 1ª reexecução falhou flaky em 32 s, a 2ª passou).

**Pendente:** aprovação do usuário dos 4 itens + **re-upload do zip no Netlify** — o `Shinobibonk-netlify.zip` na raiz do workspace (11/11 20:15) é **STALE** (anterior à Rodada 48): o print de 5.468 monstros do usuário vem daquela build (o cap era 8.000 antes da 48). Teste em GPU real pendente.

## Rodada 50 · 12/11/2026 (4 pedidos)

**Status por item (registro integral em docs/14; evidências no CHANGELOG):**

1. **Morros de arroz (Ryu) — sem auto-coleta, coletados com E** — IMPLEMENTADO (pedido do usuário; **substitui** a auto-coleta da Rodada 49 — a mais recente prevalece): o filtro de auto-coleta ao pisar **exclui `ryu`** (o único pickup que segue auto-coletado é o `sealDrop` do mega elite derrotado) + `interact()` agora **inclui `ryu`** no `bestPickup` (→ `collectPickup`: Ryu + ímã global 10 s + lamen de cura) + hint **“E · colher morro de arroz · Ryu por zona/missão/sorte + ímã 10 s + lamen de cura”** (o `pickups.find` do snapshot inclui `ryu`). **Resposta à pergunta do usuário:** o morro **NÃO cura diretamente** — dá Ryu `(14+zona×6)×MISSION_TIER[missão]×(1+min(1,sorte×0,01))` + ímã 10 s + **lamen de cura 35% do HP** (`RAMEN_DROP.heal`).
2. **Escada de monstros vivos — reduzida ~40% no early game, progressiva + %inimigos de itens/debuffs** — IMPLEMENTADO (**PROPOSTO — o usuário testa e ajusta**): `ENEMY_SCALING` em `progression.ts`: **capBase 60→36 · capLinear 90→52 · capQuad 6,4→3,8** → Genin **1 min = 91 vivos (era 156) · 5 min = 391 (era 670) · 8 min = 695 (era 1.189) · 10 min = 936 (era 1.600) · teto 1.600 aos ~15 min (era ~10 min)**. O **%inimigos de itens/pílulas/debuffs** (`enemyCount`: Incenso Repelente −8% · Flauta Provocadora +12% · Pílula de Incenso +10% · Isca Shinobi +15%) **JÁ multiplica o cap** via densidade em `GameCanvas.tsx` (`threatNow`) — a progressão por buffs **se mantém**; só a escada-base ficou mais suave. Asserções ajustadas em `verify-rules.mjs` (695@8 min · 936@10 min · 1.600@15 min).
3. **1º mega elite — 20 mil → 9,5 mil HP com variação aleatória ±5% por nascimento** — IMPLEMENTADO (**PROPOSTO** — “cerca de 9 a 10 meio aleatório”): `megaEliteHp` em `enemyTiers.ts` — base **9.500** × (0,95–1,05 aleatório por spawn) + rampa `2^((seconds−55)/80)` × ameaça da missão (rampa e multiplicador se mantêm) + 3º parâmetro `rng` para testes determinísticos. Asserção: `megaEliteHp(55,1,()=>.5)=9500`.
4. **Ficha de status do personagem — de volta, como 1ª coluna da pausa** — IMPLEMENTADO: nova coluna **“Ficha do personagem · Status da run”** em `RunSheet.tsx` (faixa roxa `.stripe.purple`) — status em **TOTAIS** (base + nível + itens + pílulas + passivas + sinergias + bônus por nível) agrupados **ATAQUE/DEFESA/UTILIDADE** (export `groups`) + nota (crítico 250% · mega crítico 300%) + tile **“Ameaça da missão ×{difficultyScale}”**; `run-ui.css` — `.stat-line.total` (2 colunas). **Conflito Rodada 48 × 50 resolvido:** o usuário quer os **STATUS do personagem** (sim — totais); a **tabela de % de itens** (removida na Rodada 48) **continua fora**.
5. **Regressão na suíte (corrigida na validação)** — `verify-runtime.mjs` assumia que a **1ª** `.sheet-column` era “Técnicas” (a que tem o `<details>` do pool) — com a nova coluna “Ficha” à frente, o teste dava timeout. Correção: seletor **`.run-sheet details`** (independente da ordem das colunas) + comentário de Rodada 50.

**Validações (5/5):** `tsc -b` · `vite build` · `verify-rules.mjs` (roster 56 · técnicas 97 · itens 94 + asserções da Rodada 50) · `verify-motion-atlases.mjs` (56 versões · 560 estados · 0 erros) · `verify-runtime.mjs` (completa após a correção do seletor: 183 drawCalls · 1.600 bodies · 138 outlines · 65 markers).

**Pendente:** (a) **aprovação do usuário** dos itens 2/3 (PROPOSTOS — “o usuário testa a gameplay e ajustamos em iteração — nunca calibrar sem ele”) + leitura da ficha na pausa; (b) **re-upload do zip no Netlify** — o `Shinobibonk-netlify.zip` (11/11) é **STALE** (anterior à Rodada 48); (c) teste em GPU real.

## Rodada 51 · 12/11/2026 (7 pedidos)

**Status por item (registro integral em docs/14; evidências no CHANGELOG):**

1. **Ataques inimigos voltam a Kunai/Shuriken** — IMPLEMENTADO (pedido do usuário): tipos `enemyKunai`/`enemyShuriken`/`enemyShurikenFuma` em `dropSprites.ts` (kunai de aço em pé · shuriken reaproveita a forma) + projétil em `GameCanvas.tsx`; **os pergaminhos do chão PERMANECEM** como recompensa (rodada 49 — o usuário só reclamou dos ataques); bônus: `userData.shared=true` impede o `disposeObject` de descartar o material compartilhado do cache na limpeza dos projéteis.
2. **Ficha de personagem no P/ESC** — **JÁ EXISTE** no código (rodada 50, `RunSheet.tsx`); o print do usuário é da build STALE do Netlify (zip de 11/11).
3. **PARSE_ERROR `RunSheet.tsx:5308`** — não existe no código atual (tsc ✓ · vite build ✓); artefato do bundle antigo.
4. **Index para o Netlify** — VERIFICADO: `index.html` na raiz do projeto e do `dist/` + `netlify.toml` válido; o zip do workspace foi **rebuildado e reempacotado** (`index.html` + `assets/` na raiz, 371 arquivos, 235 MB).
5. **.exe seguro** — PROPOSTO (Electron/electron-builder → .exe, ou Tauri); **não implementar sem aprovação do usuário** (o jogo é 100% web; o wrapper embute o `dist/`).
6. **Tiles da ficha em marrom** — IMPLEMENTADO (`.sheet-tile` em `ninja-theme.css`: gradiente marrom-tan + borda de madeira + texto escuro; `.positive` verde sobrevive).
7. **Altares = bênção (buffs aleatórios por sorte/qualidade)** — IMPLEMENTADO (mecânica) — `ALTAR_BUFF_BASE` (Comum 5% → Lendário 25%) + `ALTAR_BUFF_POOL` (14 atributos), 2 atributos sorteados (3 no Raro+), magnitude × sorte, direto em `runBuffs`, **sem tela de escolha**, toast com a bênção — **valores PROPOSTOS (o usuário testa e ajusta)**; **substitui** a regra da Rodada 12 “altar 100% abre escolha de itens”.

**Redação (regra zero rastro do jogo de referência):** o nome do jogo de referência aparecia em `docs/14` (pedido da rodada 51) e em `docs/23` (regras de git) — substituído por “jogo de referência”.

**Validações (5/5):** `tsc -b` (exit 0) · `vite build` (exit 0) · `verify-rules.mjs` (roster 56 · técnicas 97 · itens 94) · `verify-motion-atlases.mjs` (56 versões · 560 estados · 0 erros) · `verify-runtime.mjs` (0 erros · 0 assets faltando · 1.600 inimigos instanciados).

**Pendente:** (a) **aprovação do usuário** da bênção dos altares (PROPOSTO) e conferência do marrom das tiles; (b) **RE-UPAR o zip novo `Shinobibonk-netlify.zip` no Netlify** (o anterior era STALE — causa do PARSE_ERROR e do print da pausa sem a ficha); (c) .exe — Electron/Tauri aguardando aprovação; (d) teste em GPU real.

## Retomar

1. Ler AGENTS.md, **docs/19 (índice do conhecimento)**, README, docs/00, docs/12 e esta fila. Conferir git status e remoto antes de editar.
2. Consultar skills/criar-arte-shinobibonk e skills/movimentar-shinobi. Prompts anteriores: docs/arte-atlas-2026-11-07.json. Empacotador: scripts/pack-sprite-atlas.ps1.
3. Verificações: node node_modules/typescript/bin/tsc -b; node node_modules/vite/bin/vite.js build; node scripts/verify-rules.mjs; node scripts/verify-runtime.mjs para gameplay/HUD; node scripts/verify-motion-atlases.mjs para atlas.
4. Atualizar contexto, documentos temáticos e changelog na mesma entrega. Publicar somente os arquivos do projeto autorizados, sem incluir executáveis ou pesquisa privada.

## Rodada 52 · 12/11/2026 — áudio, preparação, selamento e arte

1. Conferir as técnicas restantes e as Ultimates por shinobi usando a [auditoria de efeitos](24-AUDITORIA-DE-EFEITOS.md). Parte do catálogo usa efeitos por natureza e forma. Revisar em partida e na prévia, preservando as assinaturas já boas. Priorizar técnicas dos Nara, jutsus médicos, projéteis específicos da Tenten e invocações que ainda usam geometria compartilhada.
2. Revisar os 56 shinobis e seus ajudantes em jogo para verificar qualidade de poses, ícones, transições e proporções. O teste de atlas cobre estados e folhas, e a aprovação visual é uma etapa separada.
3. Comparar as formas roxa do Sasuke e vermelha do Itachi com o novo Susano’o do Madara e criar seus próprios quadros se a direção visual for aprovada. Os rigs atuais já têm as armas por personagem.
4. Validar a jogabilidade no PC do usuário, inclusive a política de áudio do navegador, a legibilidade do HP, as cores dos altares e a escala dos drops. Deploy externo segue a fila existente.

**15/11 · Glossário e topo do hub.** Pendente de validação visual do filtro, dos exemplos e da posição do saldo em telas estreitas.


## Próximos passos do cooperativo

Vincular os projetos de teste Netlify e Supabase, validar a criação de conta por e-mail, executar partidas com contas de teste e confirmar a classificação das equipes no ambiente hospedado. Usar a origem homologada para validar o instalador Windows. A primeira missão está restrita à Defesa da Vila da Folha em Genin. Expansão para a campanha, reconexão, persistência de salas e projeção de posição em tempo real permanecem futuras.


## Retratos da Academia · v4

Para a homologação online, a prévia do Netlify precisa estar pública. A confirmação de conta e o placar hospedado ainda dependem do projeto Supabase de teste.


## Homologação do cooperativo e do ranking

Liberar a visibilidade da prévia no painel do Netlify para completar o teste hospedado em dupla. Identificar o projeto Supabase de teste, aplicar as migrações e validar e-mail, login e ranking nas contas de teste. A publicação permanece manual.


## Supabase de homologação configurado

Supabase de teste com as duas migrações aplicadas e ranking validado. Restam a publicação manual da prévia com o publicador de homologação, a liberação da visibilidade no painel e o teste via URL pública. Para cadastro de jogadores externos com e-mail, configure SMTP próprio.


## Homologação online da dupla

A prévia pública passou no teste de dupla no Edge e na partida completa com 37 abates sincronizados. O ranking no Supabase passou em teste direto. A função da prévia devolveu HTTP 503 após o deploy e a entrega das variáveis reservadas ao runtime ainda precisa ser verificada.
