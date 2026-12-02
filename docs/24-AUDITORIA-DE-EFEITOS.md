# Auditoria de efeitos e ícones · 12/11/2026

## Corrida, ícones e Bijū · 02/12/2026

- A auditoria percorreu 224 técnicas do elenco e da Academia, 115 entradas de ultimate, 24 fusões e 19 golpes das Bijū. Também conferiu 96 itens, 21 pílulas e os 34 ícones das ferramentas do Hagoromo. As texturas de catálogo existem e seus recortes têm conteúdo visível. Técnicas sem arte exclusiva podem usar o atlas do elemento ou da forma.
- O atlas `public/assets/inventory/tecnicas-revisadas-v1.png` tem 16 células de 192 px com margem transparente. Inclui os 13 jutsus revisados, Armadilha de Fios, Canto dos Sapos e Quebra-Gelo.
- Efeitos gerais usam malhas animadas ou partículas. Atlas figura em combate quando compõe uma invocação ou efeito com quadros próprios. A prévia obtém a âncora pela mesma função do combate. Os golpes das Bijū têm efeitos na área anunciada, com espigões, garras, investidas, nuvem, caudas, vento ou explosão conforme o golpe.
- Validação de catálogo, alteração por quadro e dissipação executada por código. Conferência em partida com terreno, câmera, horda e efeitos reduzidos pendente.

A tabela abaixo registra a auditoria anterior das 56 versões. A tabela indica o caminho implementado e orienta a revisão visual em partida. A coluna de técnica inclui o kit de cada shinobi e as básicas do pool. A arte de cada ícone vem de SkillIcon.tsx, que usa atlas por técnica quando há uma célula registrada e ícone por elemento ou forma para o restante.

## Arte de combate · 01/12/2026

- **Ferramentas do Hagoromo.** Perfis das 34 ferramentas em `src/scene/sageToolFx.ts`. O efeito aparece quando a ferramenta dispara, por exemplo ao bloquear, curar, gerar Ryu, acertar um crítico ou ativar uma explosão. Yata mostra o escudo, Kiba desenha o raio no alvo e Totsuka marca o selamento. [Itachi e Totsuka](https://naruto-official.com/en/news/01_1316).
- **Fusões.** As 24 receitas usam perfis em `src/scene/fusionVisual.ts`. Animação compartilhada entre prévia e jogo, com geometria por família e variações por receita. O combate determina a origem, a direção e a área. As Combinações seguem os efeitos de origem.
- **Seis Caminhos.** Os seis corpos usam duas poses em atlas, com invocações para Animal e Naraka. Deva repele, Asura lança mísseis, Humano puxa a alma, Animal invoca uma criatura (inicialmente o rinoceronte), Preta atrai projéteis absorvidos e Naraka evoca o Rei do Inferno. O visual dos corpos segue a câmera. [Ataque de Pain](https://naruto-official.com/en/news/01_1321).

Testes por código verificam o cadastro de todos os efeitos e os ciclos de animação, visibilidade e limpeza. As prévias mostram os efeitos isolados em render offline. A leitura em combate, incluindo terreno irregular, câmera e horda, segue pendente.

## Caminho Animal · 02/12/2026

A ultimate do Nagato faz duas invocações com alvo por uso, aos 1,5 e 6,5 s. Elas percorrem a ordem do atlas e a rotação continua no próximo uso. As oito criaturas são rinoceronte, cão de três cabeças, ave de bico-broca, boi, camaleão com cauda de serpente, centopeia, crustáceo e panda. O giro é apresentação do ShinobiBonk. Os dois acertos em área, o atordoamento e o dano continuam a seguir a tabela existente. [Luta de Pain e Jiraiya](https://naruto-official.com/en/news/01_1316) · [Catálogo do Caminho Animal](https://naruto-wiki.com/wiki/animal-path/).

O atlas `public/assets/shinobi-motion/pein-chikushodo-criaturas-v1.png` usa oito colunas e duas fileiras de 256 px. A ordem é a da rotação. As sete criaturas novas alternam o desenho de chegada com o de ação. O rinoceronte reutiliza a arte existente com movimento no mundo. A ave baixa em mergulho, o boi avança com os chifres e o panda se firma. Todos seguem o ponto do ataque e espelham a pose conforme a câmera. Testes por código conferem os oito recortes, a troca de pose, o espelho, o avanço e a dissipação. Falta conferir a leitura em partida.

## Revisão dos 13 jutsus · 02/12/2026

`reviewedJutsuFx.ts` reúne as malhas integradas para o lote identificado abaixo. Os projéteis seguem seu trajeto. A linha e o cone partem do conjurador, e a área mantém o centro calculado do golpe. A prévia usa o mesmo controlador de animação. O impacto sobre o inimigo segue o circuito de acertos existente.

| Jutsu | Visual |
| --- | --- |
| Doton: Pedregulho | Bloco giratório de pedra com cascalho no rastro |
| Parede de Terra | Placas de rocha sobem na linha da técnica |
| Ruptura do Solo | Cristas e detritos percorrem o solo na onda |
| Shannaro! | Pancada curta com fissuras e lascas |
| Chute Celestial | Traços de descida, pose de chute e impacto no solo |
| Agulhas de Cabelo | Leque de agulhas claras e alongadas |
| Barras de Chakra | Receptor escuro com ponta facetada e trilha curta |
| Agulhas de Karasu | Agulha escura em cada ramo do V, com ponta esverdeada |
| Flecha de Indra | Flecha de chakra violeta e azul na linha do golpe |
| Impacto de Sakura | Solo rachado e placas erguidas até a borda do impacto |
| Golpe dos Cem Selos | Dois arcos de chakra concêntricos e marca sobre a rachadura |
| Púrpura Elétrica | Descarga violeta ramificada ao longo do raio |
| Criação do Renascimento | Fluxos de chakra médico no acerto em área existente |

Criação do Renascimento é regeneração na obra. Seu ataque em área é uma adaptação já presente no jogo. Este lote preserva as regras e sinaliza a diferença para revisão de design. [Sakura](https://naruto-official.com/en/news/01_1743) · [Tsunade](https://naruto-official.com/en/news/01_1868?nolangsuggestion=1) · [Agulhas de Cabelo](https://naruto.fandom.com/wiki/Hair_Needle_Senbon) · [Flecha de Indra](https://naruto.fandom.com/wiki/Indra%27s_Arrow).

As formas, as fases e a direção passaram em verificações por código. Os efeitos foram renderizados isoladamente. Falta ver em partida os contatos no relevo e na horda, incluindo a leitura do efeito durante os avisos de Guardiões.

## Registro anterior · 105 técnicas

| Técnica | Elemento e forma | Caminho visual |
| --- | --- | --- |
| Agulhas da Sombra | Sombra · Em V | Partículas ou paleta com variante |
| Agulhas de Água | Água · Em V | Partículas ou paleta com variante |
| Agulhas de Areia | Areia · Cone | Partículas ou paleta com variante |
| Agulhas de Cabelo | Neutro · Cone | Partículas ou paleta com variante |
| Agulhas de Karasu | Neutro · Em V | Partículas ou paleta com variante |
| Amaterasu | Fogo · Área | Partículas ou paleta com variante |
| Bansho Tenin | Neutro · Cone | Partículas ou paleta com variante |
| Barreira Espaço-Tempo | Neutro · Onda | Base por elemento e forma |
| Bijūdama | Neutro · Área | Geometria por nome |
| Bola de Fogo | Fogo · Área | Base por elemento e forma |
| Bomba de Fumaça | Neutro · Área | Partículas ou paleta com variante |
| Byakugou | Neutro · Buff | Aura de preparação |
| Caixão de Areia | Areia · Área | Geometria por nome |
| Cento e Vinte e Oito Palmas | Neutro · Linha | Base por elemento e forma |
| Chamas Majestosas | Fogo · Cone | Base por elemento e forma |
| Chibaku Tensei | Neutro · Área | Geometria por nome |
| Chidori | Raio · Linha | Partículas ou paleta com variante |
| Chute Ascendente | Neutro · Cone | Base por elemento e forma |
| Chute Celestial | Terra · Área | Base por elemento e forma |
| Chute Giratório | Neutro · Cone | Base por elemento e forma |
| Chuva de Senbon | Neutro · Cone | Partículas ou paleta com variante |
| Cinzas Ardentes | Fogo · Área | Partículas ou paleta com variante |
| Combo do Leão | Neutro · Cone | Base por elemento e forma |
| Corrente de Armas | Neutro · Linha | Partículas ou paleta com variante |
| Correntes de Selamento | Neutro · Linha | Partículas ou paleta com variante |
| Corte de Água | Água · Linha | Base por elemento e forma |
| Corte do Leque | Vento · Cone | Base por elemento e forma |
| Corte Relâmpago | Raio · Linha | Base por elemento e forma |
| Corvos Ilusórios | Sombra · Órbita | Partículas ou paleta com variante |
| Costura das Sombras | Sombra · Linha | Base por elemento e forma |
| Criação do Renascimento | Terra · Área | Base por elemento e forma |
| Dança da Foice | Vento · Onda | Base por elemento e forma |
| Doton: Pedregulho | Terra · Projétil | Base por elemento e forma |
| Dragão de Água | Água · Onda | Geometria por nome |
| Entrada Dinâmica | Neutro · Linha | Base por elemento e forma |
| Esferas da Busca da Verdade | Neutro · Órbita | Partículas ou paleta com variante |
| Espada Chidori | Raio · Linha | Partículas ou paleta com variante |
| Espada Kusanagi | Neutro · Cone | Base por elemento e forma |
| Estacas Mokuton | Madeira · Linha | Base por elemento e forma |
| Fênix de Fogo | Fogo · Cone | Base por elemento e forma |
| Flecha de Indra | Raio · Linha | Partículas ou paleta com variante |
| Floresta Profunda | Sábio · Área | Base por elemento e forma |
| Furacão da Folha | Neutro · Cone | Base por elemento e forma |
| Furacão Dinâmico da Folha | Neutro · Onda | Base por elemento e forma |
| Fuuton: Rajada | Vento · Cone | Base por elemento e forma |
| Garra de Areia | Areia · Cone | Partículas ou paleta com variante |
| Goemon Sábio | Fogo · Onda | Base por elemento e forma |
| Golpe dos Cem Selos | Terra · Área | Base por elemento e forma |
| Grande Sepultamento Imperial | Areia · Área | Geometria por nome |
| Grande Vendaval | Vento · Onda | Base por elemento e forma |
| Habanero Sangrento | Neutro · Buff | Aura de preparação |
| Impacto de Sakura | Terra · Área | Base por elemento e forma |
| Invocação do Sapo | Neutro · Área | Gamabunta com óleo e fogo no Naruto Genin |
| Kage Bunshin | Neutro · Projétil | Entidade, atlas ou efeito dedicado |
| Kaiten | Neutro · Órbita | Geometria por nome |
| Katon: Fagulha | Fogo · Projétil | Base por elemento e forma |
| Kunai Explosiva | Neutro · Área | Partículas ou paleta com variante |
| Kunai Hiraishin | Neutro · Em V | Geometria por nome |
| Kunai Tática | Neutro · Em V | Geometria por nome |
| Kuroari | Neutro · Área | Entidade, atlas ou efeito dedicado |
| Lâminas Cruzadas | Vento · Em V | Base por elemento e forma |
| Lâminas de Chakra | Vento · Cone | Base por elemento e forma |
| Leque Bashōsen | Neutro · Onda | Base por elemento e forma |
| Leque de Guerra | Neutro · Cone | Base por elemento e forma |
| Limbo | Sombra · Órbita | Partículas ou paleta com variante |
| Lótus Oculta | Neutro · Área | Base por elemento e forma |
| Lótus Primária | Neutro · Área | Base por elemento e forma |
| Mil Braços do Escorpião | Neutro · Cone | Entidade, atlas ou efeito dedicado |
| Modo Sábio | Sábio · Buff | Aura de Sábio e atlas na prévia |
| Névoa Venenosa | Sombra · Área | Partículas ou paleta com variante |
| Óleo Flamejante | Fogo · Onda | Base por elemento e forma |
| Onda de Areia | Areia · Onda | Base por elemento e forma |
| Onda Explosiva | Água · Área | Partículas ou paleta com variante |
| Palma de Ar | Neutro · Onda | Base por elemento e forma |
| Palma Mística | Neutro · Órbita | Partículas ou paleta com variante |
| Palmas Protetoras | Neutro · Órbita | Geometria por nome |
| Parede de Terra | Terra · Linha | Base por elemento e forma |
| Pavão da Manhã | Fogo · Em V | Base por elemento e forma |
| Portões do Inferno | Neutro · Buff | Aura de preparação |
| Possessão das Sombras | Sombra · Cone | Base por elemento e forma |
| Possessão em Massa | Sombra · Área | Base por elemento e forma |
| Prisão das Sombras | Sombra · Área | Base por elemento e forma |
| Punho da Folha | Neutro · Corpo a corpo | Base por elemento e forma |
| Punho Gentil | Neutro · Corpo a corpo | Base por elemento e forma |
| Punhos dos Leões Gêmeos | Neutro · Cone | Geometria por nome |
| Púrpura Elétrica | Raio · Linha | Base por elemento e forma |
| Raikiri | Raio · Linha | Partículas ou paleta com variante |
| Raiton: Faísca | Raio · Linha | Base por elemento e forma |
| Raízes | Madeira · Área | Base por elemento e forma |
| Rasengan | Vento · Área | Geometria por nome |
| Rasenshuriken | Vento · Projétil | Geometria por nome |
| Rendan Uzumaki | Neutro · Cone | Base por elemento e forma |
| Ruptura do Solo | Terra · Onda | Base por elemento e forma |
| Sepultamento | Areia · Área | Geometria por nome |
| Serpentes Ocultas | Neutro · Linha | Partículas ou paleta com variante |
| Sessenta e Quatro Palmas | Neutro · Linha | Base por elemento e forma |
| Shannaro! | Terra · Corpo a corpo | Base por elemento e forma |
| Shuriken | Neutro · Projétil | Geometria por nome |
| Suiton: Jato d'Água | Água · Linha | Base por elemento e forma |
| Susanoo | Neutro · Órbita | Entidade, atlas ou efeito dedicado |
| Técnica de Substituição | Neutro · Órbita | Entidade, atlas ou efeito dedicado |
| Tigre do Meio-Dia | Neutro · Onda | Base por elemento e forma |
| Tornado Cortante | Vento · Órbita | Base por elemento e forma |
| Tsukuyomi | Sombra · Área | Partículas ou paleta com variante |
| Yamata no Jutsu | Neutro · Área | Base por elemento e forma |

## Ultimates · 54

| Ultimate | Forma | Caminho visual |
| --- | --- | --- |
| Bijūdama Rasenshuriken | Projétil | Geometria por nome |
| Byakugan Desperto | Área | Base por elemento e forma |
| Canto dos Sapos | Área | Base por elemento e forma |
| Chakra da Raposa | Projétil | Base por elemento e forma |
| Chidori de Indra | Área | Partículas ou paleta com variante |
| Deserto Imperial | Área | Base por elemento e forma |
| Dragões Gêmeos | Projétil | Base por elemento e forma |
| Dragões Gêmeos Ascendentes | Projétil | Base por elemento e forma |
| Espada de Totsuka | Área | Entidade, atlas ou efeito dedicado |
| Estrangulamento das Sombras | Área | Base por elemento e forma |
| Fera Relâmpago | Área | Base por elemento e forma |
| Força dos Cem | Área | Base por elemento e forma |
| Força dos Cem Sannin | Área | Base por elemento e forma |
| Funeral do Deserto | Área | Base por elemento e forma |
| Funeral Imperial do Deserto | Área | Base por elemento e forma |
| Fúria do Rei Macaco | Área | Base por elemento e forma |
| Genjutsu Sharingan | Área | Base por elemento e forma |
| Hiraishin em Cadeia | Projétil | Base por elemento e forma |
| Invocação de Gamabunta | Área | Geometria por nome |
| Invocação de Kamatari | Área | Base por elemento e forma |
| Invocação de Katsuyu | Área | Geometria por nome |
| Invocação de Manda | Área | Geometria por nome |
| Jutsu Sexy | Área | Base por elemento e forma |
| Kaiten Supremo | Área | Geometria por nome |
| Kamatari Supremo | Área | Base por elemento e forma |
| Kamui | Área | Geometria por nome |
| Katsuyu Gigante | Área | Geometria por nome |
| Kirin | Área | Geometria por nome |
| Leões Gêmeos | Área | Base por elemento e forma |
| Lótus Oculta Suprema | Área | Base por elemento e forma |
| Mar do Segundo Hokage | Área | Base por elemento e forma |
| Mil Mãos de Madeira | Área | Base por elemento e forma |
| Nascimento das Árvores | Área | Base por elemento e forma |
| Oito Trigramas | Área | Geometria por nome |
| Ōkashō | Área | Base por elemento e forma |
| Passo dos Leões Gêmeos | Área | Base por elemento e forma |
| Pavão da Manhã Supremo | Área | Base por elemento e forma |
| Plano Mestre Nara | Área | Base por elemento e forma |
| Portões Internos | Área | Base por elemento e forma |
| Prisão de Correntes da Kurama | Área | Partículas ou paleta com variante |
| Prisão de Kuroari | Área | Entidade, atlas ou efeito dedicado |
| Rasenshuriken Supremo | Projétil | Geometria por nome |
| Rashōmon Triplo | Área | Base por elemento e forma |
| Sakura Interior | Área | Base por elemento e forma |
| Selo Amaldiçoado do Céu | Área | Base por elemento e forma |
| Selo do Ceifador | Projétil | Base por elemento e forma |
| Sexto Portão | Área | Base por elemento e forma |
| Shinra Tensei | Área | Entidade, atlas ou efeito dedicado |
| Susanoo Perfeito | Área | Entidade, atlas ou efeito dedicado |
| Teatro das Marionetes | Área | Base por elemento e forma |
| Teatro das Três Marionetes | Área | Base por elemento e forma |
| Tengai Shinsei | Área | Base por elemento e forma |
| Tigre do Meio-Dia Supremo | Área | Base por elemento e forma |
| Tsukuyomi Infinito | Área | Partículas ou paleta com variante |

## Próximas passagens

1. Começar pelas linhas com base por elemento e forma. Conferir trajetória, impacto, leitura com a câmera aberta e forma do elenco.
2. Nas linhas com variante, conferir se a diferença é visível em partida. Priorizar os jutsus dos Nara, o kit médico, as armas de Tenten e as invocações.
3. Conferir o mesmo efeito na prévia, no jogador, no ajudante quando aplicável e com H ligado. Só marcar revisão visual concluída depois de jogar.
4. Os ícones de Kuroari e Mil Braços foram ligados às folhas desta rodada. Fazer o inventário de células compartilhadas durante a revisão de cada família.


## Rodada 53 · Integração em 96 versões

O pool inclui 185 técnicas distintas, 177 nos kits. O atlas `technique-effects-roster-v1.png` tem 24 motivos, entre eles relâmpago, Amaterasu, bola de fogo, dragão de água, sombras, insetos, palmas, correntes, tigre, pavão, gelo e tinta. A resolução usa nome, assinatura do kit e elemento, nessa ordem. Parte das técnicas ainda compartilha motivo e geometria. A prévia e o combate leem o mesmo perfil. Ataques com entidades dedicadas continuam usando suas folhas e regras.

A arte do anime ainda precisa de comparação individual por técnica e Ultimate. A validação técnica de atlas não certifica fidelidade ao episódio.

O atlas `technique-summons-v1.png` acrescenta oito motivos próprios: leão e ave de tinta, tubarão de chakra, Hiruko, marionetes, Ibuse, molusco de Gengetsu e Rinnegan. São sprites animados por deslocamento e escala. As invocações completas com entidades separadas continuam na fila onde aplicável.

## Referências para os próximos jutsus · 14/11/2026

A coluna de implementação descreve o caminho verificado no código. As notas de arte orientam a próxima revisão em partida.

| Técnica | Usuário e natureza na obra | Trajetória, silhueta e impacto | Implementação |
| --- | --- | --- | --- |
| Rasengan | Naruto, Minato e Jiraiya · chakra rotativo | Esfera comprimida na palma, contato direto, espiral transborda no impacto. [Fonte oficial](https://naruto-official.com/en/news/01_1802) | Geometria em `techniqueEffects.ts`, espiral em `particleFx.ts`. |
| Rasenshuriken | Naruto · Vento | Quatro lâminas em torno do núcleo, giro rápido, área se expande no impacto. [Narutopedia](https://naruto.fandom.com/wiki/Wind_Release%3A_Rasenshuriken) | Malha e trajetória próprias. Conferir a leitura entre formas. |
| Kage Bunshin | Naruto · Ninjutsu | Fumaça revela clones com a roupa da forma. Em jogo correm ao alvo e somem após o golpe. [Narutopedia](https://naruto.fandom.com/wiki/Shadow_Clone_Technique) | Ator e movimento em `GameCanvas.tsx`. |
| Amaterasu | Itachi e Sasuke · Fogo | Chamas negras surgem no ponto focado e aderem ao espaço atingido. [Narutopedia](https://naruto.fandom.com/wiki/Amaterasu) | Paleta negra, partículas e combustão no local; rever leitura a grande distância. |
| Susanoo e Espada de Totsuka | Itachi, Sasuke e Madara · dōjutsu | Costelas e torso se armam até o golpe; cor, arma e silhueta por usuário. [Narutopedia](https://naruto.fandom.com/wiki/Susanoo) | Rig procedural em `susanooFx.ts`, com estilo separado por família. |
| Shinra Tensei | Pain, Caminho Deva · Rinnegan | Onda circular de repulsão a partir do usuário, poeira e destroços se afastam. [Narutopedia](https://naruto.fandom.com/wiki/Shinra_Tensei) | Anéis dedicados e detritos em `techniqueEffects.ts`, pose elevada em `playerMotion.ts`. |
| Chibaku Tensei | Nagato pelo Caminho Deva · Rinnegan | Núcleo escuro acima do ponto, fragmentos convergem até formar satélite. [Narutopedia](https://naruto.fandom.com/wiki/Chibaku_Tensei) | Núcleo e pedras animados; revisar fase de formação. |
| Jinton | Ōnoki e Mū · Terra, Vento e Fogo | Volume translúcido lançado após preparo com as mãos; expansão delimita o impacto. [Narutopedia](https://naruto.fandom.com/wiki/Dust_Release) | O refinamento pede volume dedicado quando o cadastro usa a base de natureza/forma. |
| Mil Mãos de Madeira | Hashirama Sábio · Madeira e senjutsu | Estátua com leque de braços. Os socos sucessivos partem do mesmo centro. [Narutopedia](https://naruto.fandom.com/wiki/Sage_Art_Wood_Release%3A_True_Several_Thousand_Hands) | A auditoria registra base por elemento e forma, com modelo dedicado pendente. |
| Tsukuyomi | Itachi · Genjutsu do Mangekyō | Contraste deslocado e lua vermelha localizada. [Narutopedia](https://naruto.fandom.com/wiki/Tsukuyomi) | Variante de partículas. Rever o foco no alvo e as sobreposições da HUD. |
| Kamui | Obito e Kakashi · Ninjutsu de espaço-tempo | Torção converge para um ponto, ativo no alvo ou no usuário conforme a versão. [Narutopedia](https://naruto.fandom.com/wiki/Kamui) | Registro de geometria própria. A assinatura do efeito deve seguir o usuário cadastrado. |
| Hiraishin | Tobirama e Minato · Ninjutsu de espaço-tempo | Selo marca o destino; salto instantâneo entre pontos. [Narutopedia](https://naruto.fandom.com/wiki/Flying_Thunder_God_Technique) | Kunai tem efeito de projétil. Verificar cada ataque derivado antes de atribuir teletransporte. |
| Oito Portões | Guy e Lee · Taijutsu | Aura e respiração intensificam por estágio. Golpe acompanha chute ou soco. [Narutopedia](https://naruto.fandom.com/wiki/Eight_Gates) | Emissor de aura por nome; poses próprias de Taijutsu. |
| Bijūdama | Bijū e jinchūriki · chakra | Esfera densa se acumula, viaja e amplia área na explosão. [Narutopedia](https://naruto.fandom.com/wiki/Tailed_Beast_Ball) | Malha própria e fase de impacto. Usar junto à arte e à trajetória do chefe. |

O guia de trabalho fica em [animar-jutsu-webgl](../skills/animar-jutsu-webgl/SKILL.md).

## Rodada 68 · Auditoria mecânica e de arte · 15/11/2026

O catálogo inspecionado contém 221 técnicas de pool distintas e 112 nomes de ultimates. O limite de chance inicial e a curva de crítico são transversais. A revisão de fidelidade por técnica continua em lotes. Estado das referências consultadas nesta rodada:

| Caso | Obra e referência | Aplicação |
| --- | --- | --- |
| Banshō Ten’in | [Pain contra Kakashi](https://naruto-official.com/anime/naruto2/list/01_603) e [cap. 435](https://www.viz.com/shonenjump/naruto-chapter-435/chapter/4924) | Onda circular com atração, sem bônus próprio de crítico. |
| Chibaku Tensei / Shinra Tensei | [Coluna oficial da invasão de Pain](https://naruto-official.com/en/news/01_1321) | Campo puxa para o núcleo; Shinra repele a partir do conjurador. |
| Nara e Yamanaka | [Shikamaru](https://naruto-official.com/en/news/01_1910) e [Guerra Shinobi](https://naruto-official.com/en/news/01_1327) | Técnicas de sombra e transferência mental classificadas como Ninjutsu nas entradas corrigidas. |
| Mei | [Yōton corrosivo](https://naruto.fandom.com/wiki/Lava_Release%3A_Melting_Apparition_Technique) e [Futton corrosivo](https://naruto.fandom.com/wiki/Boil_Release%3A_Skilled_Mist_Technique) | Torrente direcional e dano contínuo da névoa. Queimadura segue progressão. |
| Hyōton / Mokuton | [Gelo](https://naruto.fandom.com/wiki/Ice_Release) e [Madeira](https://naruto.fandom.com/wiki/Wood_Release) | Água + Vento congela em área; Terra + Água imobiliza no bosque. |
| Ranton / Shakuton | [Circo Laser](https://naruto.fandom.com/wiki/Storm_Release%3A_Laser_Circus) e [Shakuton](https://naruto.fandom.com/wiki/Scorch_Release) | Raio + Água dá feixes; Fogo + Vento dá esferas de calor. O par do Shakuton se apoia na fusão mostrada no mangá. |
| Dōjutsu | [Mangekyō](https://naruto.fandom.com/wiki/Mangeky%C5%8D_Sharingan) e [Shisui](https://naruto-official.com/en/news/01_1625) | Tomoe e lâminas próprios de cada usuário. Arte vetorial original no padrão dos ícones. |

Receitas de linhagem não elemental e pares apenas propostos pela wiki ficam para revisão; não surgem automaticamente pelo nome do elemento. A arte da execução usa fases de malha e partículas. Cada animação autoral e folha de selos ainda precisa de conferência visual em missão.

## Revisão de 16/11/2026 (rodada 100)

Medido no código: 221 técnicas no pool, 39 sem efeito com nome (só o genérico do elemento).
- **Ligadas a um efeito do atlas** (`techniqueVisualProfiles.ts`):
  - Agulhas, Garra e Onda de Areia: efeito de areia (antes, pó de ouro).
  - Esferas da Busca da Verdade e Barreira Espaço-Tempo: vazio.
  - Yamata no Jutsu e Serpentes Ocultas: veneno.
  - Possessão em Massa e Agulhas da Sombra: sombras.
  - Punho Gentil e Punhos dos Leões Gêmeos: palmas.
  - Chuva de Senbon: lâminas.
  - Chutes, Combo do Leão e Punho da Folha: impacto de Taijutsu.
- **Já têm código próprio** fora do atlas: Rasengan, Rasenshuriken, Shuriken, Kunai, Kage Bunshin, Substituição, Susanoo, Kuroari e Invocação do Sapo.
- **Seguem no efeito do elemento:** técnicas de Terra (impacto) e de Raio (relâmpago), cujo efeito do elemento já é o certo, e Agulhas de Cabelo, Agulhas de Karasu e Barras de Chakra.
- **Arte entregue em 24/11:** Susanoo de Sasuke e Itachi (folhas de quatro fases).


## Susanoo por portador · 23/11/2026

| Portador | Forma e acabamento da referência | Implementação da cena |
|---|---|---|
| Madara | Azul profundo e duas lâminas onduladas | Folha original de quatro fases com mistura de quadros e malha de apoio |
| Sasuke | Violeta, arco de chakra e flecha | Braço com arco e corda, puxada, disparo e rastro orientado ao acerto |
| Itachi | Vermelho alaranjado, Espelho de Yata e Espada de Totsuka | Escudo modelado no braço esquerdo e lâmina que sai da cabaça, com estocada e redemoinho |
| Kakashi | Azul-claro, forma alada dos dois Mangekyō e shuriken do Kamui | Malha alada, cicatriz na máscara e shuriken rotativo em trajeto até o alvo. Estilo usado pelo Kakashi dos Dois Mangekyō |
| Shisui | Verde e agulhas de chakra na animação Ninja Escapades | Peitoral marcado e rajada verde, usada quando o pool existente concede Susanoo ao Shisui |

A forma verde de Shisui vem da animação especializada. A forma perfeita com armas exclusivas de jogos licenciados fica para uma decisão própria. Os caminhos da técnica comum, a Espada de Totsuka e o Susanoo Perfeito continuam usando as regras existentes. O efeito comum acompanha a espera do acerto já calculada pelo disparo.

Fontes: [Narutopedia — formas e armamento](https://naruto.fandom.com/wiki/Susanoo), [Naruto oficial — Itachi contra Sasuke](https://naruto-official.com/en/news/01_1316), [Naruto oficial — Madara e a luta dos irmãos Uchiha](https://naruto-official.com/en/news/01_1333), [Naruto oficial — Kakashi, capítulo 689](https://naruto-official.com/en/news/01_1904), [Bandai Namco — diferenças de mídia e agulhas de chakra de Shisui](https://naruto-official.com/en/news/01_1871).

Pendente conferir silhueta e transições em partida. As malhas articuladas continuam como apoio das folhas.

## Arte e checagem de status · 24/11/2026

Os Susanoo de Sasuke e Itachi receberam folhas próprias de quatro fases. O efeito usa costelas, armadura, preparo e golpe, com transição suave. O arco de Sasuke e Totsuka seguem o lado do alvo projetado na câmera. A Espada de Totsuka usa a mesma família visual no planejador. A ultimate de Itachi conserva o cálculo imediato de dano do jogo e a apresentação animada vem na sequência. [Itachi contra Sasuke](https://naruto-official.com/en/news/01_1316).

Os Espelhos Demoníacos de Gelo se formam em oito painéis no perímetro do acerto. A técnica normal envolve o alvo. A ultimate usa o raio ao redor de Haku. Os painéis sobem em sequência e baixam após o impacto. [Episódio dos Espelhos de Gelo](https://naruto-official.com/en/anime/naruto1/list/01_237).

A consulta de 221 técnicas do pool, com os shinobis selados, retornou 13 nomes sem perfil nominal no atlas e sem um dos caminhos dedicados já inventariados. Alguns já tinham geometria própria, como Barras de Chakra. O lote de 02/12 integrou efeitos dedicados para os 13. Os 13 são Doton: Pedregulho, Parede de Terra, Ruptura do Solo, Shannaro!, Chute Celestial, Agulhas de Cabelo, Barras de Chakra, Agulhas de Karasu, Flecha de Indra, Impacto de Sakura, Golpe dos Cem Selos, Púrpura Elétrica e Criação do Renascimento.

| Técnica | Acerto | Nv. 1 | Nv. 5 | Nv. 9 | Nv. 9 com +12 p.p. de status |
| --- | --- | --- | --- | --- | --- |
| Senbon de Gelo | Projétil no trajeto | Congelar 10% | 16% | 22% | 34% |
| Espelhos Demoníacos de Gelo | Órbita centrada no alvo | Congelar 10% | 20% | 30% | 42% |
| Yōton: Torrente de Lava | Onda no trajeto | Lentidão 10%, queimadura 10% | 17%, 35% | 24%, 60% | 36%, 72% |
| Futton: Névoa Corrosiva | Área centrada no alvo | Lentidão 10%, dano contínuo 10% | 17%, 30% | 24%, 50% | 36%, 62% |
| Kunai Tática | Trajetórias em V | +2 p.p. crítico, +5% dano crítico | +5 p.p., +15% | +8 p.p., +25% | +8 p.p., +25% |

O Banshō Ten’in continua puxando ao redor do usuário. O Chibaku Tensei concentra a atração no ponto do alvo. Ambos usam gravidade própria. No caso de Haku, o resultado de Congelar alimenta a regra de acúmulo de frio, com resistência dos chefes.

### Versões jogáveis e caminhos de execução

O teste percorre o pool das 115 versões com todos os shinobis selados. Nove têm acesso ao Susanoo. `src/game/susanoo.ts` vincula o efeito ao ID da versão do conjurador. A origem da técnica aprendida aparece no planejador. A arte segue a versão que executa o golpe.

| Versão | Acesso no jogo | Apresentação |
| --- | --- | --- |
| Madara Armadura | Kit e ultimate Susanoo Perfeito | Folha azul com lâminas. A ultimate amplia o mesmo efeito. |
| Madara Rinnegan e Madara Seis Caminhos | Kit de cada fase | Folha azul de Madara. As ultimates das duas fases são próprias. |
| Itachi Akatsuki | Kit e ultimate Espada de Totsuka | Folha vermelha com Totsuka e Yata, também na prévia. |
| Itachi ANBU | Desbloqueio pelo pool, como adaptação já existente do jogo | Folha vermelha de Itachi. |
| Sasuke Rinnegan | Kit | Folha violeta com arco e flecha de chakra. |
| Sasuke Shippuden | Desbloqueio pelo pool | Folha violeta de Sasuke. |
| Shisui | Desbloqueio pelo pool | Forma verde animada em WebGL, com rajada de agulhas. |
| Kakashi dos Dois Mangekyō | Kit e ultimate Shuriken do Kamui | Forma azul alada em WebGL. O shuriken gira no trajeto e se desfaz no ponto de acerto. |

Sasuke Genin, Kakashi Jōnin e Kakashi Hokage ficam sem Susanoo. O jogador e o Guardião Kakashi dos Dois Mangekyō executam a ultimate no ponto marcado, com o shuriken chegando na janela de acerto. [Kakashi contra Kaguya](https://naruto-official.com/en/news/01_1904).

Jogador, ajudantes equipados, Mega Elites e guardiões resolvem o estilo por versão. A prévia usa a mesma regra. Ao enfrentar um portador, o Susanoo nasce junto dele durante o preparo e golpeia no momento do acerto. A área de perigo desenhada para o chefe continua sendo a referência do dano. Dois conjuradores com o mesmo estilo têm animações independentes. Os testes verificam as ligações e a janela de impacto. A apresentação em partida continua pendente.

### Simulação da progressão

Sessenta rodadas, cinco shinobis (Haku, Mei, Itachi Akatsuki, Sasuke Rinnegan e Naruto Academia), dificuldades Genin e Kage, contas nova e no máximo, três sementes (17, 101 e 252) e duração máxima de 12 minutos com habilidade média. Exemplo reproduzível: `node scripts/simulate-run.mjs sasuke-rinnegan Kage 12 17 novo medio`.

As 30 simulações de Genin chegaram à zona 2. No Kage, 27 de 30 chegaram à zona 2. Com conta nova, Naruto caiu em duas sementes a 1,1 minuto e Sasuke caiu em uma aos 6,8 minutos. O modelo aproxima a pressão da horda e o dano médio de críticos. Controle de grupo, movimentação, efeitos de terreno e ultimates ficam fora dele. As chances por golpe acima foram calculadas pelas mesmas funções usadas na partida. Nenhum valor de balanceamento foi alterado.
