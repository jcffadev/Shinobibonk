# Shinobis de apoio, selamento e sinergias

Durante a missão, a lista mostra a afinidade individual e a recarga compartilhada. A ficha (P) mostra o efeito atual da passiva, o valor com afinidade máxima, a técnica, a frequência de ataque e os bônus de sinergia. [HUD dos ajudantes](02-FICHA-HUD-RANKING.md#hud-em-partida).

## Queda para selamento · 25/11/2026

O Mega Elite capturável e o shinobi de desbloqueio cambaleiam, descem gradualmente aos joelhos e ficam ajoelhados, com leve respiração. O ponto do abate ancora o círculo de 10 m, e o selamento só é liberado quando a pose estabiliza. Um encontro restaurado do save começa ajoelhado no ponto salvo. O controlador atende todas as versões capturáveis. O refinamento da mão no peito e a conferência de silhueta em partida ficam para as referências da próxima entrega visual.

## Capacidade CONFIRMADA
3 aliados base; +1 vaga por **um item da run**; +1 por **uma passiva permanente** adquirida com Lamens; máximo 5. Jogador não conta.

## Itens específicos de aliados (IMPLEMENTADO, valores provisórios)
- **Chá Verde de Konoha (incomum, até 3)**: ajudantes causam +25% de dano e atacam 15% mais rápido.
- **Estandarte da Aliança (raro, até 2)**: +40% de força dos buffs dos ajudantes.
- **Pergaminho de Recrutamento (épico, 1 cópia)**: +1 vaga de ajudante na run.
- Insígnia do Comandante, Tambor de Guerra e Selo de Cooperação saíram do catálogo na troca para o formato da referência (05/11/2026).

## Selamentos
**Regra vigente (IMPLEMENTADA em 06/11/2026, pedido do usuário; substitui o desenho abaixo onde divergir)** — `src/game/enemyTiers.ts`, `src/game/account.ts`:

| Tipo | Contorno | Captura | Força (base Genin, provisória) | Recompensa |
|---|---|---|---|---|
| Monstro normal | — | não | HP 22 | EXP 8, Ryu 3 (72%), Chakra 9 (28%), lamen até 5% |
| Elite amarelo (8% dos spawns) | amarelo | não | HP 95, dano ×1,6, bloqueia 30% do dano, sem técnicas | Ryu e Chakra garantidos; EXP/Ryu/Chakra ×3 × peso do HP × √tier da missão |
| Mega Elite (4–6 horários sorteados por zona) | vermelho | sim, como ajudante da run (NÃO desbloqueia na conta) | HP inicial ~20 mil no Genin, dobra após intervalos de 80 s, dano ×2,6 e defesa progressiva | saque ×9 × peso do HP × √tier; 3 moedas e 2 orbes de chakra |
| Shinobi para selar (1º encontro especial da run, se houver shinobi bloqueado) | ciano | sim, 1 tentativa: E sela, G deixa escapar | HP 180, dano ×1,5, bloqueia 25% | só DESBLOQUEIA na conta (sem buff, EXP ou drops) |
| Guardião / Naruto Totem | — | regras próprias | guardião mantém técnicas de chefe | ver docs/01 |

- Missões de desbloqueio (src/game/unlockMissions.ts): cada shinobi bloqueado exige mapa + dificuldade, abates e minuto na run e, em cadeias de história, ter selado outros antes (Hinata → Neji → Tenten → Lee → Guy; Temari → Kankuro → Gaara; Kakashi → Jiraiya → Tsunade/Orochimaru/Minato/Pain; Minato → Kushina; Kakashi → Itachi; Tsunade → Hashirama → Tobirama; Hashirama + Itachi → Madara). O card de missão mostra o checklist.
- **Cadeia das versões (IMPLEMENTADO e TESTADO no `verify-runtime`, 06/11/2026)**: cada versão nova (`VERSION_MISSIONS`) tem `playWith` = versão anterior da família. O Shinobi para selar da versão só surge numa run **jogando com a versão anterior**, no mapa e dificuldade da missão, depois dos abates e minutos pedidos; selar libera na conta. Cada passo é igual ou mais difícil que o anterior (dificuldade, abates e minutos). Ex.: Naruto Academia → Naruto Genin (Folha · Chunin · 3 min · 300 abates) → Naruto Shippuden (Pedra · Jonin · 5 min · 600) → Naruto Kyuubi (Névoa · Kage · 7 min · 1000). Madara e Hashirama mantêm o selo Lendário nas versões. `missingRequirements` também acusa a versão anterior ainda bloqueada. O card mostra "MISSÃO DE VERSÃO" e o passo "Jogar com …".
- **Saves antigos**: os registros de seleção, desbloqueio, selamento e partida são preservados. A seleção e o botão de continuar consultam a elegibilidade do shinobi na temporada vigente.
- **Mega Elites e ajudantes como versões (IMPLEMENTADO e TESTADO, 06/11/2026)**: o Mega Elite sorteia uma família que não está na equipe nem na arena e aparece como a versão coerente com a zona e a dificuldade (`versionForEncounter`: escala 0–5 = dificuldade Genin 0 … Kage 3 + zona − 1, distribuída pelas versões; Genin/zona 1 = versão inicial, Kage/zona 3 = mais avançada). Selado, entra como ajudante com retrato, folhas e kit de ataque da versão. O buff de ajudante é o da família, +25% por passo de versão (`ALLY_VERSION_SCALE`; projétil inteiro da Tenten não escala) e o título ganha a fase. Sinergias e organizações contam por família. A equipe não aceita duas versões da mesma família (`hasAllyFamily`); o ajudante da mesma família do jogador continua permitido. Guardiões e o Shinobi para selar não mudaram (o Shinobi para selar segue a cadeia `playWith`). Saves e runs salvas com ids base continuam válidos.
- Iniciais jogáveis: Naruto Academia, Sasuke Genin, Sakura Genin e Asuma (PROPOSTO, ajustável em `STARTER_HEROES`). Os demais aparecem 🔒 na seleção até serem selados. Em testes automáticos (`?test`) todos ficam jogáveis e o Shinobi para selar não surge sozinho.
- Selar um shinobi na conta também libera as técnicas ÚNICAS dele para o pool dos outros (respeitando elemento).
1. **Apoio temporário**: mega-elite Edo Tensei, até 3 tentativas; se todas falham, foge, sem bônus de aliado. Ao derrotar o shinobi, mostrar o próprio personagem e a animação do selo antes de confirmar a entrada dele na equipe. Se o jogador recusar com G, o elite deixa uma kunai/shuriken; coletar o drop abre uma escolha de item cuja qualidade considera Sorte. O abate não pode duplicar a recompensa.
2. **Desbloqueio permanente**: mega-elite com menos HP, 1 tentativa; sucesso libera personagem jogável na conta.

Chance depende de Sorte, itens específicos e árvore permanente. **Recompensa de abate somente uma vez**, sem duplicar por selamento. Shuriken Selo da Tenten: lendário +30% dano total e efeito especial de selamento instantâneo, gatilho exato pendente.

## Estado do protótipo (05/11/2026)
- **IMPLEMENTADO: mega elites**
  - São um shinobi aleatório do elenco de 22 (exceto quem já é aliado) e surgem naturalmente, até 9 por run.
  - Ao derrotar um, a run para na decisão e mostra o retrato do alvo.
  - Se vários caem juntos, as decisões entram em fila.
- **IMPLEMENTADO: selar ou recusar**
  - E inicia o ritual de 2,7 s (selo, pergaminho, anéis). Com a Shuriken Selo da Tenten, o selamento é instantâneo. Ao concluir, o shinobi entra na equipe da run.
  - G recusa e deixa uma kunai grátis. Coletá-la abre uma escolha de 3 itens (4 com "Quarta opção"), com raridade influenciada pela Sorte.
  - Equipe cheia ou personagem repetido impede selar.
- **IMPLEMENTADO: aliados em combate**
  - Aparecem como sprite, seguem o jogador em formação e atacam sozinhos com a 1ª técnica deles.
  - Dano: 65% do dano do jogador × dano de aliados. Velocidade de ataque: 1,5 s ÷ velocidade de ataque de aliados.
  - Cada aliado dá um **buff passivo único** (`src/game/allies.ts`), multiplicado pela força de suporte (Estandarte da Aliança +40% por cópia). Os buffs entram em `calculateStats` como buffs da run e são recalculados das fontes a cada quadro. Projéteis não ficam fracionados. Valores provisórios:

| Ajudante | Buff | Ajudante | Buff |
|---|---|---|---|
| Naruto | +12% dano total | Jiraiya | +15% XP |
| Gaara | +10 armadura | Orochimaru | +25% duração de status |
| Madara | +6% chance crítica | Rock Lee | +15% dano de taijutsu |
| Hashirama | +1,2 HP/s de cura | Neji | +30% dano crítico |
| Sasuke | +15% dano de ninjutsu | Hinata | +6% evasão |
| Sakura | +1 HP/s de cura | Shikamaru | +15% recarga da Ultimate |
| Kakashi | +12% velocidade de ataque | Temari | +12% área |
| Itachi | +12% chance de status | Tenten | +1 projétil |
| Minato | +12% movimento | Pain | +40 HP máximo |
| Tsunade | +1,5 HP/s de cura | Tobirama | +1,5 m de coleta |
| Kankuro | +20% veneno | Might Guy | +10% taijutsu, +6% movimento |
  - Iruka (NPC, não jogável): entra como ajudante pelo evento do Iruka, já com afinidade máxima (+25% de XP); ataque "Kunai da Academia". Dados em `src/game/npcs.ts` (`NPC_ALLIES`).
  - Itens que afetam aliados: Chá Verde de Konoha, Estandarte da Aliança e Pergaminho de Recrutamento.
- **IMPLEMENTADO: afinidade do ajudante** (pedido do usuário em 06/11/2026, valores provisórios)
  - Níveis 1–5 (mínimo de 0 / 40 / 100 / 180 / 280 pontos). Ganha +1 ponto por segundo na equipe (fora do selamento) e +0,2 por abate da equipe.
  - A passiva individual vale 40% / 55% / 70% / 85% / 100% conforme o nível (× força de suporte). Quem entra por selamento ou substituição começa no Nv. 1; o Iruka entra no máximo. Aviso na tela ao subir de nível.
  - Cartões mostram passiva atual e máxima e "AFINIDADE n/5" com barra.
  - Projétil fracionário: a parte inteira é garantida e a fração vira chance por disparo (`projectileChance`); ex.: 1,5 = +1 projétil e 50% de chance de mais um.
- **IMPLEMENTADO: vagas, substituição e configuração de captura**
  - Vagas: 3 + 1 pelo Pergaminho de Recrutamento + 1 pelo nó permanente "Suporte adicional", máximo 5.
  - Equipe cheia → tela de substituição (choiceLevel −7): cards dos ajudantes atuais (atributo, afinidade, passiva atual/máx., sinergias após a troca) e o card do novo destacado. Clicar no novo (ou X) dispensa sem recompensa; clicar num atual (ou teclas 1–9) substitui, e o novo entra no Nv. 1 de afinidade. Mega elites simultâneos entram em fila. O abate é contado uma vez só.
  - Configurações (botão "⚙ Configurações" no hub ou caixa no card de selamento, `src/game/settings.ts`): desligar o card/animação de captura sela direto com um aviso; com equipe cheia, abre a tela de substituição. Com a opção desligada não há recusa com G (kunai grátis).
- **IMPLEMENTADO: combos de aldeia e organização** (`src/game/synergy.ts`, pedido do usuário em 06/11/2026)
  - Contam **só ajudantes** (o herói não conta). Cada faixa é o valor total, não soma com as anteriores.
  - Cada aldeia tem uma família de atributo tirada do tema na Narutopedia. **Nenhum combo dá dano % e projétil juntos.** Misturar vilas (ex.: 3 Nuvem + 2 Folha) ativa os dois combos.
  - Organizações ativam com 2+ ajudantes e acumulam com a vila: base com 2, ×1,6 com 3, ×2,2 com 4, ×3 com 5.
  - Listas já incluem ids do elenco futuro (Kisame, Deidara, Ino, Zabuza…), que contam quando existirem.
  - HUD: painel "SINERGIAS" abaixo do card do herói com membros/próxima faixa; cartões mostram as tags das sinergias.

| Aldeia (tema) | 2 | 3 | 4 | 5 |
|---|---|---|---|---|
| Folha (projétil/XP/coleta) | +3% XP, +0,5 m coleta | +1 projétil, +5% XP, +2 m | +1,5 projétil, +5% XP, +2 m | +2 projéteis, +10% XP, +3 m |
| Nuvem (dano) | +4% dano | +8% | +12% | +20% dano, +5% velocidade de ataque |
| Névoa (crítico) | +3% crítico | +4% crít., +15% dano crít. | +6%, +25% | +9%, +45% |
| Pedra (armadura/HP) | +3 armadura | +5 armadura, +25 HP | +8, +40 | +12, +70 |
| Areia (área/armadura) | +5% área | +10% área, +3 armadura | +14%, +5 | +22%, +8 |
| Som (velocidade de ataque/vel. projétil) | +4% velocidade de ataque | +7% cad., +10% vel. proj. | +10%, +15% | +15%, +25% |
| Chuva (status) | +5% chance de status | +8%, +15% duração | +11%, +20% | +15%, +35% |
| Cachoeira (cura) | +0,4 HP/s | +0,7 HP/s, +20 HP | +1, +35 | +1,6, +60 |
| Grama (Ultimate/evasão) | +6% recarga Ultimate | +10%, +3% evasão | +14%, +4% | +22%, +6% |

| Organização | Base (2 ajudantes) |
|---|---|
| Akatsuki | +3% crítico, +10% dano crítico |
| Sannin | +30 HP, +0,6 HP/s |
| Hokages | +6% XP, +5% área |
| Time 7 | +5% dano |
| Time Guy | +10% taijutsu, +5% velocidade de ataque |
| Uchiha | +3% crítico, +15% dano crítico |
| Hyuga | +12% dano crítico, +3% evasão |
| Senju | +0,6 HP/s, +20 HP |
| Ino-Shika-Chō | +6% área, +10% duração |
| Time 8 | +0,8 m coleta, +5% movimento |
| Sete Espadachins | +20% dano crítico, +5% velocidade de ataque |
| Irmãos da Areia | faixas fixas: 2 → +6 armadura/+7% dano; 3 → +12/+15% |

- **Elementos pela Narutopedia (CORRIGIDO em 06/11/2026, pedido do usuário)**: `HERO_NATURES` em `src/game/heroes.ts` guarda as naturezas canônicas ("Nature Type") dos 22 shinobis (Yin → Sombra; Magnet Release do Gaara → Areia). A afinidade usada no filtro é a marcada como "(Affinity)" na wiki (Naruto Vento, Kakashi e Sasuke Raio); senão, a primeira natureza canônica presente no kit; senão, a primeira natureza canônica; sem natureza = Neutro (Lee, Tenten). Técnicas sem natureza canônica viraram Neutro: Furacão da Folha (Lee), Palma de Ar (Neji), Palma do Vazio (Hinata), Kunai Explosiva (Tenten, perdeu a queimadura), Tigre do Meio-Dia (Guy), Bansho Tenin (Pain), Kuroari e Chuva Venenosa (Kankuro). Afinidades resultantes que mudaram: Itachi Fogo, Neji/Hinata/Guy Fogo, Lee/Tenten Neutro, Pain Fogo, Kankuro Terra. Pain ganhou Clã Uzumaki: no jogo, "Pain" é o Nagato (Clã Uzumaki), que controla o corpo do Yahiko no Caminho Deva. O Yahiko não tem clã na Narutopedia (páginas Nagato, Yahiko, Six Paths of Pain e Deva Path); a passiva do Pain explica isso. Ainda divergem do cânone (não alterados): Orochimaru só como Vila do Som (canonicamente também Konoha/Akatsuki; já está na Akatsuki) e Temari só como Areia (também ligada a Konoha).
- **PENDENTE**:
  - Até 3 tentativas com chance de falha e fuga; minigame.
  - Selamento permanente (1 tentativa) para desbloquear personagem jogável.
  - Aviso na tela ao ativar sinergia; configuração de captura também no HUD da run.
  - Balanceamento dos combos e da afinidade.
- Sprites e animação são provisórios. As capturas em `assets/referencia/prints` servem como norte visual.

## Aliados e sinergias
Cada aliado oferece buff exclusivo e habilidade ofensiva de dano moderado escalado com nível do jogador. Afinidade do protagonista; bônus ocultos para 3/4/5 aliados da mesma vila e equipes canônicas (ex.: Time 7); composições mistas recebem bônus reduzido; notificação na tela. Percentuais finais pendentes. Barras de HP para mega-elites e chefes, não para elites comuns. Futuras skins raras sem vantagem obrigatória.

### Estado atual dos encontros e suportes

Cada zona sorteia 4–6 horários de Mega Elite ao longo de seus 10 minutos. Avançar antes, alcançar o teto ou terminar a missão pode reduzir os encontros vistos. Há até dois encontros de conta por zona quando existem candidatos elegíveis. As exigências continuam em `unlockMissions.ts`. Mega elites usam técnicas, têm barra de HP numérica e, quando selados, ocupam uma vaga de suporte. Ajudantes usam o mesmo controlador de animação do jogador, acompanham movimento, salto e dash e alternam técnicas de ataque liberadas no nível atual. Quadros dedicados são usados quando existem. A revisão artística individual das demais formas está pendente.


## Ajudantes por versão · 07/11/2026

As 56 versões têm bônus próprios derivados da família, com escala de 25% por etapa representada. Sakura Genin tem +10% de dano de Taijutsu. As versões médicas da Sakura e todas as Tsunades incluem regeneração e coleta (+1 m antes da escala da etapa). Asuma inclui +10% Taijutsu e +6% área. Ofensivos incluem pelo menos +8% na escola principal quando ainda não tinham esse bônus. Itachi e Shikamaru priorizam Genjutsu. São valores provisórios originais do jogo.

Mega elites naturais escolhem uma versão da família conforme zona e rank da missão. Uma família já recrutada fica excluída de novos recrutamentos. As sinergias eliminam duplicações de família e consultam as organizações da versão efetivamente presente. As sinergias contam os ajudantes recrutados, independentemente da versão do herói. A sinergia dos três irmãos da Areia continua exigindo os três ajudantes. A auditoria visual de todos os ajudantes permanece na fila.

## Rodada 52 · 12/11/2026 — áudio, preparação, selamento e arte

A derrota de um Mega Elite deixa seu corpo no terreno. Até 10 m, E inicia o selamento. Uma interação mais próxima tem prioridade. Com animação habilitada, E/G no ritual confirmam ou recusam. Com a opção desabilitada, E sela diretamente, com escolha de troca caso a equipe esteja cheia. Os candidatos no terreno são preservados na missão salva. A armadilha de corpo caído usa `fallen-scout-v1.png`.


## Animação de derrota · 26/11/2026

As versões capturáveis passam pelo mesmo controlador com textura da forma atual. O tronco recua no impacto, a manga externa se aproxima do peito durante a perda de apoio e a canela chega ao chão. A cabeça baixa com o peso do corpo. O personagem permanece ajoelhado no ponto da derrota após o assentamento a 1,42 s. O E usa o raio existente de 10 m. Saves restauram a pose assentada. Halo, região de captura e facho mantêm a regra do modo H.

Cada folha desenhada tem oito poses e é cadastrada pelo ID exato da versão. O controlador orienta o plano pela câmera e conserva o ponto de apoio e a fase da queda durante a rotação. As versões pendentes ainda usam a transição compartilhada. [Cobertura atual](development/COBERTURA-DE-VISTAS.md#derrota-antes-do-selamento--27112026). Megas gerados pelo clima ficam fora da captura.
## Selamento por temporada · 08/12/2026

A primeira temporada vai até o episódio 67 de Naruto. Hiruzen exige todos os 32 selamentos da temporada que antecedem o dele. Os três iniciantes da Academia entram direto. Iruka conta após completar a Prova Chūnin e receber seu desbloqueio. As versões fora da temporada que apareciam em encontros mantêm o selamento temporário como ajudantes. [Elenco e missões](21-ELASTAO-DE-HEROIS.md#kages-da-primeira-temporada--08122026).
