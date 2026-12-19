# Ficha, HUD, estatísticas e ranking

## HUD em partida

O painel dos ajudantes fica abaixo da ficha do jogador. Em espaços baixos, a lista rola entre a ficha e o inventário. Cada cartão mostra (25/11/2026, pedido do usuário: "o jogador tem que saber o que cada um faz e o combo faz, também mostrar como está os ataques deles, afinidade coloque coraçãozinhos"):

- retrato de corpo inteiro, nome completo e a **afinidade em corações** (cheios até o nível atual, vazios até 5);
- a **passiva** com o valor de agora e, enquanto a afinidade não chega ao máximo, o valor máximo;
- o **ataque**: nome da técnica, % do seu dano, recarga em segundos e uma barra da recarga comum, na cor da técnica;
- as etiquetas das **sinergias** de que ele participa.

O painel de sinergias abaixo da lista começa aberto e explica o que cada combo faz. Recolher continua salvo entre partidas. Passar o mouse mostra os detalhes completos. Em telas estreitas, a barra da missão ocupa a linha acima da lista. As sinergias aparecem num painel recolhível, fechado na configuração inicial. Passivas e técnicas de apoio podem ser lidas na ficha (P).

O botão do Hagoromo indica de **0/3** a **3/3** portais ao lado do atalho. O contador continua legível sem carga e durante o treinamento. O tooltip mostra os abates que faltam para a próxima chave. Dentro da clareira, o retrato acompanha um painel de raridade, ondas, inimigos restantes e fase do chefe. Ao finalizar a luta, o mesmo painel indica que é possível recolher os drops antes de apertar E para sair. A vida de chefes usa T para trilhões e Q para quadrilhões.

O cartão de HP indica **Protegido** durante a invulnerabilidade temporária e **Debug** durante o God mode. Golpes que tiram vida mostram um número vermelho com sinal de menos, além do flash do personagem e do som de dano, mesmo se uma cura repuser o HP no quadro. O número respeita a configuração de números de dano e a tecla H.
HP, XP, nível, Chakra/recarga da Ultimate, tempo, abates individuais, inimigos vivos, mapa/bioma, dificuldade, dinheiro da partida, slots 1–4, R, aliados 3/5, minimapa, evento ativo, meta Top 1 e colocação dinâmica. A meta deve comparar a run atual inclusive com recordes **do próprio jogador** salvos localmente. Ranking global entre jogadores exige servidor e validação antitrapaça; não alegar online quando apenas local.

- **Cores de ganho e perda (IMPLEMENTADO em 06/11/2026, pedido do usuário)**: `src/ui/BuffText.tsx` pinta os textos de efeito dos cards em **verde** (+%, ×1,x, ganho, cura, ressurreição, descontos/"custa menos") e **vermelho** (−%, perda, custo, dívida, emboscada). Vale para cartas de level-up, recompensa e NPC, troca de ajudante, passivas dos ajudantes, prêmios da roleta, ficha, Bolsa da Missão e Plano de build.
- **Rota no mapa**: cartão com nome e metros abaixo do minimapa, seta ou pino na tela e "Chegou!" (ver docs/01).

## Configurações (IMPLEMENTADO em 06/11/2026, referência do usuário)
- `src/ui/SettingsScreen.tsx` + `src/settings.css` + `src/game/settings.ts` (`sb_settings_v1`): menu de categorias e painel colorido; salvas na hora e aplicadas ao vivo na partida (evento `shinobi-settings`). Abre pelo hub (⚙) e pela pausa (Esc → Configurações).
- **Som**: volume geral, efeitos, vozes, silenciar em segundo plano (música: em breve).
- **Gráficos**: qualidade (pixel ratio), limite de FPS (30–144), V-Sync (ligado = um quadro por quadro do monitor; desligado = renderiza acima da taxa do monitor quando o sistema aguentar — no navegador é o melhor esforço, no .exe desliga direto do motor), placa de vídeo (automática/alto desempenho/integrada → `powerPreference` do contexto WebGL; a troca recria o contexto na hora), ocultar meus ataques, números de dano, drops discretos, efeitos de coleta, mostrar FPS.
- **Tela**: tela cheia/janela, resolução (automática, nativa, 900p, 720p); monitor escolhido pelo navegador (no .exe: renderizador OpenGL/DirectX também por escolha do jogador).
- **Controles**: sensibilidade do mouse (1:1, sem aceleração — raw input via `unadjustedMovement` no pointer lock), inverter Y, distância da câmera, Ultimate automática ao começar, card de captura.
- **Teclas**: 15 ações remapeáveis (troca automática se a tecla já era usada; Esc fixo). Pulo/deslize: em breve.
- **Interface**: tamanho e opacidade do HUD, minimapa on/off e tamanho, avisos on/off.
- **Idioma**: português (outros em breve). **Conta**: nome do jogador, começar do zero, apagar dados locais.

## Tela de pausa
1. **Progressão por nível**: melhorias permanentes à ficha obtidas ao esgotar o pool, excluindo XP%.
2. **Ataque**: dano total, Taijutsu, Ninjutsu, Genjutsu/status, velocidade de ataque, área, projéteis, duração, crítico, dano crítico, dano por status, chance de status, penetração.
3. **Defesa**: HP, armadura, redução, evasão, regeneração, resistências.
4. **Utilidade**: velocidade, sorte, coleta, XP%, Lamens, recarga da Ultimate.
5. **Itens**: nome, raridade, pilhas, origem e contribuição por atributo.
6. **Buffs dos eventos**: origem, valor, duração restante, penalidades e efeitos cumulativos.
7. **Resumo de contribuições**: base do personagem + nível + árvore + itens + pílulas + habilidades + aliados + eventos, respeitando bônus aditivos e multiplicativos [x].

### Cálculo seguro
A ficha derivada deve ser recalculada de fontes imutáveis/ativas sempre que um item/pílula for vendido ou esquecido com Shisui. Não subtrair diretamente de valores já multiplicados. Raio de coleta limitado à tela visível conforme viewport/zoom em pixels.

## Ranking
Atualizar a posição e distância até o Top 1 após cada abate. Guardar partidas com personagem, dificuldade, mapa, abates, duração, dano e data. O protótipo Canvas v0.5 tinha um ranking local simplificado. **A base React/Three.js atual não tem ranking**, nem local nem online (**PENDENTE**).

## Estado do código (05/11/2026)
- **IMPLEMENTADO na HUD**:
  - Retrato, nível, HP e XP no canto superior esquerdo.
  - No topo, em blocos: missão + clima/zona; contagem regressiva grande de 10:00 (ou "FINAL SWARM +m:ss"); Ryu em formato curto e kunai/shuriken. Linha secundária menor com os preços de kunai, shuriken, mercador (roletar) e roleta. Avisos ficam abaixo da barra.
  - Minimapa no canto superior direito, com ícones contidos no círculo e rótulo "Tab rápido · M mapa"; o selo DEBUG fica abaixo do rótulo.
  - Painel SINERGIAS recolhível pelo título (estado salvo no navegador). Itens: até 3 linhas com rolagem.
  - Barra de 4 técnicas automáticas com as pílulas acima e o botão R com o selo AUTO.
  - Itens no canto inferior direito.
  - FPS e inimigos vivos no centro inferior.
  - Faixa do guardião com HP e progresso da defesa do altar.
  - **Ajudantes** à esquerda, abaixo do herói, com retrato, nome e afinidade. A ficha (P) mostra as passivas, ataques e sinergias de cada ajudante.
- **IMPLEMENTADO na ficha (P)**, em `src/ui/RunSheet.tsx`:
  - Atributos finais derivados de `calculateStats`.
  - Escala de dificuldade.
  - Técnicas com dano causado e afixos acumulados.
  - Itens e pílulas com quantidades.
  - Aliados e sinergia.
  - Os atributos são recalculados das fontes a cada quadro, sem subtrair de valores já multiplicados.
- **PENDENTE**:
  - Subtotais por origem (base, nível, árvore, itens, pílulas, aliados, eventos) com distinção visual entre aditivo e [x].
  - Contador de abates na HUD principal. Hoje os abates só aparecem na ficha (tempo, abates, Ryu, dano dos aliados) e na tela final.
  - Ranking e gráficos ao longo do tempo (DPS por janela, dano acumulado).
- **IMPLEMENTADO (tela final)**: `src/ui/RunSummary.tsx` mostra o resumo da run, no estilo da ficha P:
  - resultado, tempo, zona, abates, dano total, DPS médio, dano dos aliados, moedas e armas;
  - dano por técnica com % e DPS;
  - build final e atributos finais.
  - Ainda não mostra dano por item ou DoT, dano recebido nem curas.
  - Menu de configurações gráficas.

## Rodada 52 · 12/11/2026 — áudio, preparação, selamento e arte

O HUD exibe o HP inteiro atual e máximo. Os mesmos valores aparecem no sprite da barra sob o jogador. A cor da raridade cobre toda a área do ícone nos cartões de escolha.


## Cronômetro de clima e preço em Ryu · 26/11/2026

O tempo de clima aparece junto ao nome do clima na barra da missão. As partículas ficam atrás do HUD e deixam passar cliques. O Mercador e a Tsunade mostram o mesmo custo usado pela transação, com selo de moeda e destaque quando falta saldo. O preço na cena aparece perto do item ou ponto de interação elegível, com o mesmo realce.

## HUD da horda · 02/12/2026

A barra ao pé da tela distingue a zona, a quantidade no enquadramento da câmera e o total vivo da área atual. O primeiro número considera enquadramento e alcance da névoa, inclusive sprites parcialmente dentro da câmera. A oclusão por paredes e terreno é resolvida na imagem. A preferência Mostrar FPS controla apenas o FPS. As cartas de saque de itens ficam sem a ação Banir.

## Equipes verificadas

O filtro cooperativo usa dupla, trio ou quarteto. A linha mostra a posição, os avatares e nomes dos integrantes, e a pontuação. Cada nome abre a sua ficha. A posição pessoal usa a equipe mais bem colocada do jogador no filtro atual, inclusive fora do Top 100. [Regras de pontuação e publicação](development/RANKING-E-CLAS.md#placar-cooperativo).


## Títulos das recompensas de nível

Os títulos de técnicas e pílulas são centralizados nos cards. Os detalhes de efeito, progressão e fusão conservam a leitura alinhada à esquerda.
