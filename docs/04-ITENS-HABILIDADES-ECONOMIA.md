# Pool, habilidades, itens, economia

## Dano por acerto e itens · 24/11/2026

`techniqueHitDamage` calcula o valor comum ao impacto, à ficha e ao simulador. Parte do dano-base atual do personagem, que já inclui dano total, e aplica o poder da técnica, a escala das técnicas de 1,2×, os afixos acumulados, a escola, o bônus do elemento e a afinidade principal. Técnica treinada recebe 1,15×. O jogador também pode ter bônus de armadura por item no Taijutsu. A Ultimate usa os multiplicadores das três escolas e a soma dos bônus elementais, como definido nas regras do jogo.

Bônus da mesma linha somam. Exemplo com um acerto de 100 sem os itens. O Selo de Ninjutsu leva o acerto a 115. Um Pergaminho Katon soma uma etapa de Fogo de 28% e outra de dano total de 3%. Com os dois itens, o mesmo golpe Katon chega a 151,616 antes das defesas. Se o personagem já tiver +20% de Ninjutsu, o selo leva a ficha de 120% para 135% de Ninjutsu, ou +12,5% sobre o dano anterior dessa etapa.

Fusões contam cada natureza presente uma vez. A combinação aplica o cálculo a cada técnica original e exibe os dois valores. Infusão Sábia acrescenta Sábio às técnicas e permite o acerto adicional de Senjutsu no Ninjutsu. O Selo dos Cinco Elementos conta lentidão uma vez, mesmo quando os dois campos internos indicam o mesmo status. Crítico, condição do alvo, dano contra elites, dano periódico e defesa são calculados no acerto ou no efeito correspondente. A ficha mostra o dano por acerto antes desses efeitos e da defesa.

A revisão por código cobriu 218 técnicas ofensivas de todos os pools, as 115 ultimates e os 25 itens com bônus direto de dano total, escola, elemento ou armadura convertida em dano. No comparativo de 690 simulações por lado (Genin e Kage), atualizar o cálculo do simulador elevou a mediana do primeiro acerto no minuto 1 de 213 para 242 no Genin e de 326 para 366 no Kage, em parte por incluir afinidade. Isso corrige a estimativa, já que a afinidade já era aplicada em combate. [Curva por nível e comparação com a horda](20-SCALING-EREGULAS.md#comparação-com-a-vida-dos-monstros--24112026).

## Técnicas únicas, compartilhadas e pesquisa (IMPLEMENTADO em 06/11/2026, pedido do usuário)
- Cada shinobi tem **1–2 técnicas únicas**; o resto do kit (4 técnicas) vem de uma biblioteca de **26 técnicas compartilhadas** (`L` em `src/game/heroes.ts`). Duplicatas foram removidas (Shuriken Uchiha/do Corvo/Gêmeas, Punho Senju/Demolidor/da Hokage, Palma Gentil/do Vazio, Rasengan de Minato/do Sábio, Modo Sábio dos Sapos, Portão da Dor, Katon, Mar de Serpentes, Receptor de Chakra, Mísseis Asura, Dragão Aquático, Impacto Sísmico, Escudo de Sansho, Chuva Venenosa, Chute da Juventude). Total: 67 técnicas.
- **Elemento** (revisado em 06/11/2026): o shinobi só aprende Neutro + o **elemento base** (afinidade; Naruto = Vento) + os elementos do próprio kit + Sábio se for usuário do Modo Sábio. As outras naturezas canônicas não contam (o Naruto só teria todas no Modo Sábio dos Seis Caminhos, que o jogo não tem). **Técnicas do elemento base causam ×1,5 de dano** (`NATURE_BONUS`), indicado no Plano de build. Lee e Tenten só Neutro. **Gelo (Hyōton)** é elemento próprio desde 25/11/2026 (Haku e a fusão Água + Vento); o Pergaminho Hyoton dá +28% de dano de Gelo. Queimadura, explosões e ajudantes também usam o bônus do elemento.
- **Pool da run** (`techniquePool`/`skillPool`): kit; compartilhadas de colegas da **mesma vila** com elemento compatível (Nv. 8+); compartilhadas de **outras vilas só com o mesmo elemento** não Neutro (Nv. 8+); **únicas de outros** com elemento compatível (Nv. 12+) somente depois de **selar aquele shinobi pela 1ª vez**.
- **Básicas da Academia** (`ACADEMY`): sempre no pool desde o início, Nv. 2–4, dano baixo; neutras para todos (Substituição ao redor com atordoamento, Chute Giratório, Bomba de Fumaça com lentidão) e uma por elemento para quem tem a natureza. Evitam ficar sem opção nos níveis baixos.
- **Plano de build**: mostra a origem de cada técnica (kit, mesma vila, mesmo elemento, única de X, 🔒 bloqueada). Técnicas de outros shinobis precisam de **100% de pesquisa** para poder ser planejadas: +25% ao aprender e +25% ao melhorar na run, × (1 + 25% por nível da passiva **Pesquisa**, 4 níveis). Salvo em `sb_research_v1`.

## Drops: ímã, teto e performance (IMPLEMENTADO em 06/11/2026)
- O drop fica 0,35 s no chão; dentro da área de coleta voa até o personagem e só é coletado ao encostar (0,75 m).
- Teto de 260 drops vivos: acima disso, EXP/Ryu/Chakra novos se fundem ao drop do mesmo tipo mais próximo. Materiais de sprite compartilhados por tipo; som de coleta limitado. Chakra e Ryu ficam pequenos de propósito (hordas grandes).
- Kunai, shuriken e kunai grátis no chão agora são sprites desenhados (antes ícones SVG).

## Velocidade de ataque, velocidade de projétil, setups e Senjutsu (IMPLEMENTADO em 06/11/2026, valores provisórios)
Pedido do usuário: velocidade de ataque é um dos atributos mais importantes; velocidade de projétil deve existir e influenciar praticamente todas as técnicas de golpe, projétil e lançamento, exceto as de buff ("setup").

- **Velocidade de ataque (`attackSpeed`)**:
  - Divide a recarga de todas as técnicas de ataque do jogador.
  - Ajudantes usam metade do bônus: `1,5 / (allySpeed × (1 + (velocidade de ataque − 1) × 0,5))`.
  - Raios do Chidori Nagashi e chamas da Amaterasu (itens) também são divididos pela velocidade de ataque.
  - Não afeta a Ultimate nem os setups; os setups ficam de fora para evitar o laço "Portões dão velocidade de ataque → mais Portões".
- **Velocidade de projétil (`projectileSpeed`, mínimo 0,3)**:
  - Projétil, Em V e Onda: a velocidade de viagem é multiplicada pelo atributo (base 10 m/s; Kage Bunshin 6 m/s).
  - Corpo a corpo, Cone, Linha, Área e Órbita: ganharam um preparo até o acerto, dividido pelo atributo (Taijutsu 0,14 s; Ninjutsu/Genjutsu 0,24 s).
  - Não afeta setups, Ultimate nem procs de item; ajudantes também usam o atributo.
  - Fontes:
    - Lente do Atirador (Comum, sem limite): +14% e +3 pontos de crítico.
    - Seixo Polido do Rio (Incomum, até 3): +1 ricochete em Projétil/Em V e +9%. O projétil que já acertou salta para o inimigo mais próximo ainda não atingido, até 6 m.
    - Pílula do Arremesso: +10% por nível.
- **Itens de pulo e deslize (PENDENTE até as mecânicas existirem)**:
  - Pulo:
    - +1 pulo e altura;
    - +1 pulo, velocidade e rajada periódica;
    - armadura, −velocidade e onda sísmica ao aterrissar.
  - Deslize:
    - onda ao deslizar;
    - invulnerável no início do deslize e recarga mais rápida.
  - Pesca não terá itens (decisão do usuário).
- **Técnicas de setup (buff puro)**:
  - Ativação automática com inimigo a até 9 m; não causam dano. Não acumulam: reativar renova a duração.
  - Card e tooltip mostram Recarga, Duração, cada bônus, "Ativo X% do tempo" e Acumulável.
  - No level-up, os afixos de setup são força, recarga e duração. Chefes não usam setups.
  - A Ultimate passou a usar a última técnica de ataque do kit (`ultimateBase`).

| Técnica | Shinobi / slot (substitui) | Recarga | Duração | Bônus | Ativo |
|---|---|---|---|---|---|
| Portões do Inferno | Rock Lee / 4 (Vendaval da Folha) | 11 s | 6 s | +22% dano, +20% velocidade de ataque, +15% movimento | 55% |
| Portão da Dor | Might Guy / 2 (Furacão Poderoso) | 14 s | 7 s | +35% taijutsu, +15% velocidade de ataque, +8 pts crítico | 50% |
| Byakugou | Tsunade / 3 (Quebra de Rocha) | 18 s | 8 s | +3 HP/s, +12 armadura, +20% taijutsu | 44% |
| Modo Sábio | Naruto / 4 (Rajada de Chakra) | 16 s | 7 s | +15% dano, +20% área + efeitos de sábio | 44% |
| Modo Sábio dos Sapos | Jiraiya / 4 (Canto dos Sapos) | igual ao Modo Sábio | | | |

  - A Ultimate da Tsunade virou "Invocação de Katsuyu", para não repetir o nome Byakugou.
- **Modo Sábio, enquanto ativo**:
  - As técnicas contam como elemento Sábio (valem o Pergaminho do Monte Myoboku e o +20% do Hashirama).
  - O Ninjutsu ganha a linha Senjutsu.
  - O taijutsu corpo a corpo vira golpe em área ao redor, com raio ×1,8 escalando com Área.
- **Linha Senjutsu ("Senjutsu (modo sábio)")**:
  - É uma linha de dano adicional, como queimadura e veneno: 25% de chance por acerto de um golpe extra de 1,5× o dano daquele acerto. As constantes ficam em `SENJUTSU` (`combat.ts`).
  - Têm a linha as técnicas de Ninjutsu do elemento Sábio, as técnicas com Selo de Senjutsu e as técnicas usadas durante o Modo Sábio. Taijutsu não tem.
  - "Por chance" foi decisão do agente; o usuário não especificou entre chance e sempre (PENDENTE confirmação).
- **Narutopedia (fonte canônica)**, páginas Eight Gates, Strength of a Hundred Seal, Sage Mode e Senjutsu:
  - "Portões do Inferno" é nome sugerido pelo usuário; o canônico é Oito Portões/Portões Internos.
  - Byakugou é Fūinjutsu, mas no jogo ficou como Taijutsu (o jogo só tem 3 escolas).
  - Sakura também usa o Byakugou, e Hashirama e Minato também usam Modo Sábio; eles ainda não têm setup. Decisão do usuário PENDENTE.

## Economia
Lamens = moeda permanente, ganha por partidas/conquistas; compra árvore, seus níveis, e desbloqueia itens não comuns para entrar no pool aleatório. Comuns entram sem compra. Desbloquear não concede item imediatamente. Chakra não é concedido diretamente por itens; efeitos podem acelerar recarga da Ultimate. Drops de normais/épicos/lendários escalam por dificuldade para XP, dinheiro e carga da Ultimate.

**Separação financeira confirmada em 05/11/2026:** o Ryu coletado durante a run é temporário (kunais, Caça-Níquel da Tsunade); Lamens continuam sendo a moeda permanente da conta para desbloqueios e passivas. Kunais e shurikens são as recompensas de mapa que abrem escolhas de item.

**Estado do código**:
- **IMPLEMENTADO**:
  - Ryu da run vem de moedas douradas (両) dos abates e bolsas no mapa. A tigela de lamen (até 5% por abate) cura 35% do HP e não dá Lamens.
  - Kunai/shuriken no chão custam 20 Ryu, +10 por abertura paga; as kunais de recompensa são grátis.
  - Mercador paga 5 Ryu por arma; Caça-Níquel da Tsunade custa 30 Ryu × 1,70 por giro, subindo com o tempo de run e a zona (desconto teto 40%) (ver docs/01 e docs/20).
  - Carteira permanente local de administrador com 999.999 de crédito e Reset que devolve o gasto.
- **IMPLEMENTADO**: o hub mostra a moeda permanente como Lamens (🍜); o Ryu (🪙) aparece só na run.
- **IMPLEMENTADO (PROPOSTO nos valores): Lamens por desempenho**, em `src/game/rewards.ts`, creditados uma vez por run em `main.tsx` e mostrados no resumo pós-run.
  - Tempo: 20 por minuto, máximo 200.
  - Abates: 1 a cada 15, máximo 200.
  - Nível: 4 por nível acima do 1.
  - Zona: 30 por zona além da 1ª, máximo 60.
  - Mega elites selados: 20 cada.
  - Vitória: +100.
  - Multiplicador: Genin ×1, Chunin ×1,3, Jonin ×1,7, Kage ×2,2.
  - Exemplos: vitória Genin forte ≈ 650; Kage com os mesmos números ≈ 1.430.
  - Ryu, itens e pílulas não afetam Lamens. A Pílula do Mercador e os itens de `gold` aumentam só o Ryu.
- **PENDENTE**: tabela final da roleta e limites de compra; balanceamento da fórmula de Lamens.

## Habilidades
Slots 1–4: **somente automáticos**, cada um com recarga própria; o quarto é desbloqueável permanentemente. R: Ultimate manual; a tecla Y (ou o clique no selo AUTO do botão R) alterna o uso automático. A Ultimate recarrega passivamente e os drops roxos aceleram. Level-up concede 3 s de invulnerabilidade. Geometrias: círculo, cone, onda, linha penetrante, V, bumerangue, projéteis, persistente. Cenário não bloqueia dano em área válida.

**Estado do código**:
- **Técnicas**: cada shinobi tem 4 técnicas (88 no total), com escola (Taijutsu, Ninjutsu, Genjutsu), elemento, forma (Projétil, Corpo a corpo, Cone, Onda, Em V, Linha, Área, Órbita) e status. Bumerangue e persistente não existem.
- **Desbloqueio**:
  - A técnica inicial é aprendida no nível 1. As outras ficam elegíveis nos níveis 5/12/20 (Naruto: 5/10/15; algumas exceções em Hinata e Guy).
  - A 1ª técnica de colegas da mesma aldeia entra no pool a partir do nível 8.
- **Limites**: máximo 3 técnicas aprendidas (4 com o nó "Quarta técnica"); nível máximo base 9 por técnica, ou 11 com o Pergaminho Proibido. A [Oficina dos Sapos Sábios](10-PLANEJAMENTO-FUSAO-PROGRESSAO-V05.md#oficina-dos-sapos-sábios) exige esse teto nos dois ataques. A técnica resultante de uma fusão tem teto próprio de nível 7.
- **Ultimate**: recarga base de 55 s; orbe azul de chakra +9% de carga.

## Recompensas de level-up (IMPLEMENTADO)
- **Cartas**: 3 por nível (4 com o nó "Quarta opção").
  - **Só técnicas e pílulas, nunca itens** (decisão do usuário).
  - Até 2 técnicas (com raridade e afixos sorteados) e o resto pílulas diferentes. Se faltar um tipo, o outro completa as cartas.
  - Técnicas todas preenchidas e no nível 9: só pílulas. Pílulas todas no limite (ou em casa/banidas): só técnicas.
  - Itens vêm só de recompensas: kunai, shuriken, eventos, drop de item e recusa de selamento.
  - Sem nada elegível, aparece uma carta de "Powerlevel" (+6 HP, +2% dano, +0,5 crítico, +1% movimento, +1 armadura ou +1% velocidade de ataque).
- **Atualizar, pular e banir**: teclas F/X/Z ou botões, com 3 usos base cada e até 10 com a árvore. Banir remove a opção pelo resto da run.
- **Pílulas**: 21 entradas em `src/game/pills.ts`, com limite base de 9 níveis e 5 tipos por missão. Aparecem como carta de level-up, como drop rosa raro e como resultado da Caça-Níquel da Tsunade, sempre pela função `grantPill`, que respeita o limite. Detalhes na seção abaixo.
- **Prévia das pílulas**: cartas, ficha (P), plano de build e barra mostram o atributo do personagem com o valor atual e o novo (`src/game/pillPreview.ts`). **Pergaminhos de elemento**: "Melhora:" lista só técnicas do mesmo elemento; o +3% de dano total vale para todas, mas não é listado por técnica.

## Pílulas (IMPLEMENTADO, valores provisórios)
O formato segue a página de vitaminas da wiki de referência: cada pílula aumenta **um atributo por nível**. Os nomes foram adaptados ao mundo ninja, sem nomes do jogo de referência.

| Pílula | Por nível | Pílula | Por nível |
|---|---|---|---|
| do Soldado | +10% dano de Taijutsu | de Cura | +0,6 HP/s |
| Elemental | +10% dano de Ninjutsu | do Mercador | +12% Ryu |
| de Ferro | +4 armadura | do Pergaminho | +10% XP |
| do Vento | +6% movimento | da Fortuna | +5 Sorte |
| Akimichi | +18 HP máximo | Magnética | +1 m de coleta |
| do Clone | +0,5 projétil (arredonda para baixo) | Hiden | +8% recarga da Ultimate (não dá Chakra) |

A Pílula do Mercador afeta só o Ryu recebido na run, nunca os Lamens.
| do Relâmpago | +8% velocidade de ataque | da Névoa | +3% evasão (teto 60%) |
| Olho de Falcão | +4% chance crítica | Genjutsu | +12% chance de status (teto 90%) |
| da Expansão | +10% área | da Persistência | +10% duração |

- **Pílulas antigas**: substituídas. A Rubra virou Soldado + Elemental, a Verde virou Akimichi e a Azul virou Hiden. Arquivamentos salvos com os nomes antigos passam a ser ignorados.
- **Cálculo**: `calculateStats` soma `pillBonuses` a cada recálculo, a partir das fontes, sem buff residual.
- Cada escolha de pílula avança **um nível**. Os multiplicadores de potência são 1×, 1,25×, 1,5×, 1,75× e 2×, da Comum à Lendária. O bônus extra fica salvo separadamente. A Barraca Ichiraku remove ambos ao esquecer a pílula.
- **Pílula do Pergaminho** concede +10% de XP por nível base. **Pílula de Incenso** concede +10% à densidade da horda, +5% à dificuldade dos inimigos e +12% ao Ryu recebido por nível base. O limite da horda é 1.600 inimigos no tempo normal; no Final Swarm o teto vira 1.600 × fator do swarm (×3, +25%/min) até `FINAL_SWARM.maxEnemies` = 8.000.
- O banimento usa o nome da técnica ou pílula, independente da raridade e do nível. O que já foi aprendido continua ativo até que o jogador o remova na Barraca Ichiraku.
- **PENDENTE**:
  - pílulas de sistemas que o jogo ainda não tem (escudo, roubo de vida, espinhos, sobrecura, maldição, elites, power-ups, atributo aleatório);
  - balanceamento.

## RNG por raridade
**IMPLEMENTADO** (`rollGrowth` em `src/game/combat.ts`): cada carta de técnica sorteia a raridade com pesos 90 / 9,889 / 0,1 / 0,01 / 0,001, ajustados por Sorte.
- Rola 2 afixos, ou 3 em épico/lendário, entre dano, raio, velocidade de ataque e duração (duração só em técnicas com status ou queimadura).
- Faixas por raridade: 10–18%, 18–28%, 25–35%, 30–45%, 40–55%.

## Efeitos das técnicas

Os 13 jutsus que estavam na auditoria de efeitos receberam animações 3D ligadas à forma do golpe, ao ponto de acerto e à prévia. [Lista e referências](24-AUDITORIA-DE-EFEITOS.md#revisão-dos-13-jutsus--02122026).

As 24 fusões com receita usam animações próprias de `fusionVisual.ts` na prévia e em combate. A geometria segue a forma, a direção e a área da técnica conforme o cálculo da partida. [Auditoria de efeitos](24-AUDITORIA-DE-EFEITOS.md#arte-de-combate--01122026).

`techniqueEffects.ts` desenha os golpes no espaço 3D, com famílias visuais por elemento e efeitos próprios para Rasengan, Rasenshuriken, Chidori/Raikiri, Kirin, Dragão de Água, Mokuton, técnicas de areia, Amaterasu, invocações e ataques das bijū. A tecla H oculta os efeitos. O visual acompanha a direção do disparo e o impacto nasce na posição do inimigo. Dano, alcance, acerto e status continuam na simulação. [Referência de Rasengan e Chidori em STORM Connections](https://www.bandainamcoent.com/news/naruto-x-boruto-ultimate-ninja-storm-connections-join-the-new-in-game-ninja-battle), [Técnicas no material oficial de STORM Connections](https://www.bandainamcoent.com/news/naruto-x-boruto-ultimate-ninja-storm-connections-patch-notes-version-1-30).

Proposta original:

Afixos compatíveis com cada habilidade. Setup prioriza duração e recarga, podendo rolar potência dos buffs de dano, movimento e velocidade de ataque. Duração: comum até +10%, incomum >10–15%, raro até 25%, épico até 35%, lendário até 45% (faixas provisórias). Ofensivas: área, projéteis, crítico, dano, chance de status, duração etc. Raridades altas podem ter mais linhas. Ao esgotar pool, subir de nível aumenta ficha aleatoriamente, **exceto XP%**.

## Itens marcantes
- **Remédio do Rock Lee** (lendário): Punho Bêbado, bônus de combate/movimento/esquiva; **sem debuff nem emboscada obrigatória**.
- **Shuriken Selo da Tenten** (lendário): +30% dano total e selamento instantâneo de shinobis quando acionado, regras de proc pendentes.
- Lendários distintos para expandir máximo de habilidades de nível 9 para 12.
- Outro sistema de aumento de 7 para 13 pilhas: distinto de nível de habilidade, escopo ainda pendente.
- Lendários individuais: 1 ou 2 cópias conforme item; outros itens podem ter até 10, incluindo dano crítico comum +10%, incomum +20%, épico +40%.
- Itens de dano total, crítico, Taijutsu, Ninjutsu, Genjutsu (chance de status), dano por status, projéteis, área, coleta, buffs por abates e aliados.

## Catálogo
O catálogo de ~80 itens apresentado na conversa é uma **proposta de design**.

**IMPLEMENTADO** em `src/game/catalog.ts`: **94 itens** no formato da página de itens da wiki de referência (raridade · efeito · gatilho · limite de cópias). Os nomes foram adaptados ao mundo ninja, os valores levemente alterados e nada lembra o jogo de referência.
- **Raridades**: 25 comuns, 27 incomuns, 15 raros, 14 épicos e 10 lendários.
- **Custo de desbloqueio**: comum 0, incomum 150, raro 300, épico 500, lendário 900.
- **Limites**: "sem limite" da referência vira 10 cópias; itens únicos têm 1.
- **Pergaminhos de elemento** (comuns, molde dos itens de tipo): +28% de dano no elemento e +3% de dano total. Existem para Fogo (Katon), Água (Suiton), Vento (Fuuton), Terra (Doton), Raio (Raiton), Madeira (Mokuton), Areia, Sombra e Neutro.
- **Específicos pedidos pelo usuário, no mesmo molde**:
  - **Pergaminho do Monte Myoboku**: +28% de dano de técnicas Sábias (Senjutsu) e +3% de dano total.
  - **Pergaminho Genjutsu**: +28% de dano de técnicas de Genjutsu e +3% de dano total. Antes o Genjutsu não tinha multiplicador de escola; agora tem `stats.genjutsu`.
- **Mecânicas implementadas** (lidas de `Stats.extra` em `GameCanvas.tsx`):
  - **Dano condicional**:
    - contra elites e chefes (Etiqueta Exorcista);
    - contra inimigos controlados (Correntes de Contenção — antes "Correntes de Selamento", nome da técnica da Kushina; rodada 96);
    - por status diferente no alvo, até +30% (Selo dos Cinco Elementos);
    - com HP baixo (Fúria da Kyuubi);
    - sem levar golpes, até +40% (Ritmo Ininterrupto);
    - por abates, até +30% (Manto do Shinigami);
    - armadura vira dano de Taijutsu (Clava de Ferro);
    - 3% de ×8 (Lâmina Kubikiribocho);
    - execução abaixo de 8% (Lâmina do Carrasco).
  - **Gatilhos por acerto**: queimar, envenenar, dormir, prender (paralisar) e congelar parcialmente. Há também +% de dano de queimadura/veneno.
  - **Defesa**:
    - roubo de vida (Raiz Vampira, Concha Sanguinária);
    - espinhos (Armadura de Espinhos, Armadura Samurai): desde 25/11/2026 o contragolpe é armadura × dano do personagem (nível e dano% inclusos), 100% por cópia na de Espinhos e 150% na Samurai (`thornsDamage` em `src/game/combat.ts`);
    - escudo a cada 14 s (Escudo de Chakra);
    - invisibilidade ao ser atingido (Fumaça Densa);
    - gelo ao ser atingido (Espelho de Gelo de Haku);
    - cura de emergência (Fruta Medicinal);
    - cura periódica (Chá de Ervas);
    - cura por abate (Chá Medicinal);
    - ressurreição com 35% ou 60% de HP;
    - HP % e redução de regeneração.
  - **Ritmo**:
    - +movimento e +velocidade de ataque ao ser atingido (Selo de Adrenalina);
    - +armadura e +velocidade de ataque parado (Postura de Pedra);
    - Ultimate que recarrega as técnicas (Pergaminho do Hokage).
  - **Ataques automáticos**:
    - raios a cada 2,5 s (Pergaminho Chidori Nagashi);
    - chamas negras no inimigo mais forte a cada 6 s (Chamas de Amaterasu).
  - **Economia e mapa**: desconto nas kunais (até −40%) e na roleta (Dente de Ouro até −24%; com a Carteira Gama-chan, limite total −40%); Carteira Gama-chan (Raro, 1 cópia): +12% de Ryu, −6% no custo da roleta e +1% de dano a cada 250 Ryu gastos na run, até +30% (`spendDamage`); ±% de inimigos no mapa.
  - **Limites**: Cabaça de Pílulas (+2 níveis, até 15 com Farmacologia Ninja) e Pergaminho Proibido (técnicas até nível 11).
- **Mantidos por regra do projeto**: Remédio do Rock Lee (lendário, sem penalidade), Shuriken Selo da Tenten (+25% de dano e selamento instantâneo), Selo de Senjutsu (infusão Sábia de Hashirama), Pergaminho de Recrutamento e Colar do Primeiro Hokage.
- **Sorteio**: pesos fortemente concentrados em comum (90 / 9,889 / 0,1 / 0,01 / 0,001) e corrigidos pela quantidade de itens de cada raridade.

**Fora do catálogo** (dependem de sistemas que o jogo não tem):
- pulo e deslize;
- pesca;
- velocidade e ricochete de projétil;
- recuo (flinch);
- vantagem de tipo;
- pontos que crescem com o dinheiro gasto;
- altares de símbolos.

**PENDENTE**: balanceamento dos 94 itens; os efeitos visuais de raios e chamas são simples (anéis no chão).

### Curvas e calibração

- Multiplicador do dano-base do herói: `(1 + 0,03n) × (1 + n/75)³`, com `n = nível − 1`. É 1× no nível 1, ~11× no 50, ~340× no 200 e ~7.159× no 500. O dano efetivo também depende de poder, afixos, escola, crítico, bônus condicionais e defesa do alvo. A exigência de XP começa em 30 e passa a `18 + 6n + 0,08n²/(1+n/250)`.
- Mega Elite Genin: ~20 mil HP por volta de 55 s, dobrando a cada 80 s depois disso. Passa de 2 milhões no final da primeira zona. Dificuldade, ameaça, Shikamaru e debug multiplicam o resultado.
- Guardião: `260 × ameaçaHP × (0,6 + 0,0025×segundosDaZona) × (1 + 0,32×minutosDaMissão) × 2^(segundosNoFinalSwarm/405) × (1 + 0,35×(zona−1))`. Na primeira zona Genin, 18 min de Final Swarm produzem ~990 milhões de HP no padrão. A defesa começa em 65%, se aproxima de 90% e tem +4 pontos na bijū.
- Meta de 5 milhões de abates: ~2.778/s em 30 min ou ~1.389/s em 60 min. Com teto de 1.600 vivos, seria uma reposição total a cada 0,58 s ou 1,15 s. Falta medição sustentada. O contador soma abates reais.
- Clipe fornecido pelo usuário (2:00 de arquivo): o personagem da referência Nv. 1 e 33 de Sorte no início; ~0:27 Nv. 2 / 10 abates; ~0:59 Nv. 4 / 33; 1:26 Nv. 6 / 63 / 4.122 de dano total. O golpe inicial fica perto de 38. Isso orientou menor pressão no começo do Genin e ganho progressivo pelo kit. O trecho cobre a abertura.
- Nas ofertas, o peso da Sorte vai de 20% a 100% em 150 s. Bloqueio pré-missão de técnicas usa `floor(pool aprendível × 0,6)` por shinobi e protege o ataque inicial. Pílulas ficam disponíveis. O Treinamento com Jiraiya exige planejar antes de marcar a estrela e concede ×1,15 a até quatro técnicas.
- Fusão consome dois ataques e cria uma técnica de área nível 1 com o dobro da média de poder, afixos somados e as duas naturezas quando distintas. Combinação ocupa um espaço e mantém os dois ataques, com ×1,5 para cada. As receitas ficam no save da missão.


## Cotação do mercador · 07/11/2026

O estoque de quatro ofertas guarda seus preços. Comprar remove somente a oferta comprada. Reabrir conserva estoque e preços.

A cotação de um novo estoque usa base por raridade (45/65/95/145/220 Ryu) × 1,35^compras × 1,12^atualizações × 1,15^minutos inteiros. O preço final de cada oferta fica salvo. Atualizar custa arredondado(20 × 1,5^atualizações × (1 − desconto)), com desconto máximo de 40%. O custo da atualização cresce ao usá-la. Novas ofertas são sorteadas apenas nessa atualização. Essas regras substituem a descrição antiga de venda de armas neste documento.

## Rodada 52 · 12/11/2026 — áudio, preparação, selamento e arte

Abates podem largar moedas douradas de Ryu e bolinhos de arroz. O bolinho usa o antigo valor de cura de 35% do HP máximo, até 5% de chance de drop por abate. O núcleo da Ultimate de Pain usa ondas radiais de pressão. As folhas de Kuroari e Mil Braços do Escorpião servem para ícone, prévia e combate. Consulte [a fila de efeitos](13-PENDENCIAS-PARA-CONTINUAR.md).


**Rodada 53.** O teto por pílula é 9, ou 13 com quatro níveis de Farmacologia Ninja. A Cabaça soma mais dois, chegando a 15. Células de Hashirama ressuscitam com 35% do HP, e Chakra de Hagoromo com 60%. Os IDs de catálogo preservam compras e arsenais.

## Ichiraku · "Tente lembrar o planejado" · 26/11/2026

Além de esquecer técnica ou pílula por Ryu, o Ichiraku tem a carta "Tente lembrar o planejado": com espaço de técnica livre, mostra de 1 a 3 técnicas novas (as planejadas pesam ×1,5) para aprender de graça, uma vez por zona. Regras em `src/game/ichirakuRecall.ts`.


## Malhas de guizo, onigiri e shuriken · 26/11/2026

Os seis guizos usam a cor declarada em `src/game/guizos.ts`, corpo metálico com volume, badalo, aro próprio e sombra de contato. As geometrias ficam em cache. Chance, duração e efeitos seguem a tabela de Claude. O onigiri recebe grãos em relevo e nori. A Shuriken Amaldiçoada tem recorte vazado, lâminas e detalhes roxos. Na interface, dezenove pílulas ganharam pictogramas próprios de acordo com o efeito. Máscara ANBU e incenso conservam a arte dedicada. Custos em Ryu no chão e nos dois comerciantes usam os valores atuais da missão.

### Clones, pílulas e recompensas · 01/12/2026

- **Jutsu Sexy.** Um clone da forma feminina com roupa laranja corre ao alvo e causa dano em área. Os inimigos atingidos podem ficar encantados. Enquanto dura o efeito, seguem o jogador e suspendem ataques. Bijū e totens mantêm a imunidade ao Encanto. O nível, a chance de status e a duração usam as regras compartilhadas.
- **Projéteis e clones.** Jutsu Sexy, Kage Bunshin, Bunshin no Jutsu e Rendan Uzumaki usam a quantidade base, os adicionais e a chance fracionária de projétil. A ultimate Tajū Kage Bunshin mantém o anel de 10 clones. Bunshin da Academia exibe a ilusão correndo e mantém o dano em área. Kage Bunshin comum toca o clipe gravado do jutsu.
- **Cartas.** A recompensa de técnica exibe o ganho efetivo. A escala por raridade pode ser consultada na ficha e ao passar o mouse na barra de habilidades. O card **Iruka entra na equipe** usa a arte do personagem. As 21 pílulas têm PNGs próprios associados aos IDs do catálogo.
