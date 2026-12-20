# 21 · Elenco de heróis — roster, versões por era e fila de novos

> Criado em **12/11/2026** (rodada 36 — consolidação de contexto). Fonte da verdade: `src/game/heroes.ts` (+ `evolution.ts` para formas). O detalhe completo de cada kit (técnicas, passivas, bônus exatos) está no código; este documento é o **índice do elenco** + fila de personagens novos.

## Revisão chibi das 114 versões · 24/11/2026

A comparação em folhas de contato usou o Naruto Academia como referência para cabeça, torso e pernas compactos, preservando o traje e as diferenças de cada versão. Haku, Hanzō Salamandra, Nagato, Sasori e Jūzō receberam novos atlas nesta entrega. A revisão seguinte redesenhou e integrou Gengetsu, Sakumo e Orochimaru Akatsuki com as referências abaixo. O registro liga a mesma versão à seleção, ficha, jogo, aliados e encontros. A comparação verifica proporção e coerência das folhas. Ainda falta registrar a referência canônica da fase para cada versão e conferir o resultado na partida. Veja os recortes na [matriz de vistas](development/COBERTURA-DE-VISTAS.md).

A [auditoria visual dos recortes em uso](development/AUDITORIA-CHIBI-ELENCO.md) listou 105 versões consistentes nas poses amostradas, três para redesenho de proporção e seis para ajuste entre poses. As nove versões receberam seus ajustes em `e013be4`. Foram nove versões de seis personagens, pois três são da Sakura e duas são do Obito. As duas entregas somam 17 versões revisadas com arte integrada. A conferência das transições em partida continua pendente.

A [auditoria chibi](development/AUDITORIA-CHIBI-ELENCO.md#transições-e-referências-da-primeira-entrega--24112026) registra as referências de Haku, Hanzō, Nagato, Sasori e Jūzō e o teste de movimento de Jūzō como jogador e ajudante.

O [quadro de portadores do Susanoo](24-AUDITORIA-DE-EFEITOS.md#versões-jogáveis-e-caminhos-de-execução) identifica as nove versões jogáveis que têm acesso, incluindo as formas que dependem de desbloqueio no pool.

## Trio da Academia · 02/12/2026

Sasuke e Sakura da Academia são formas 0, com IDs próprios. Naruto Academia mantém seu ID. Os três ficam disponíveis para contas novas e existentes. Os Genin são desbloqueados pela missão da versão Academia da mesma família. Sasuke e Sakura pedem Konoha Genin, três minutos e 300 abates.

Sasuke tem gola alta azul-escura, símbolo Uchiha nas costas e testa descoberta. As poses do Sasuke usam arremesso e selos. O efeito de Gōkakyū usa uma bola de fogo lançada após os selos, e o Shuriken Uchiha tem lâminas giratórias com brilho metálico. A Sakura usa cabelo rosa com laço vermelho e roupa rosa-escura, com poses próprias de chute e soco. Sakura Interior: Shannaro! adapta a Sakura Interior para um golpe de área em jogo. [Sakura e Sasuke na infância](https://naruto-official.com/en/anime/naruto2/list/01_925), [Sasuke aprende Katon com Fugaku](https://naruto-official.com/en/news/01_1856), [Treino de shuriken com Itachi](https://naruto-official.com/en/news/01_1814), [Sakura e Ino na Academia](https://naruto-official.com/en/news/01_1743).

A caminhada e a corrida têm quatro quadros em cada uma das cinco vistas. Pulo e dash têm a mesma distribuição. Há duas vistas de arremesso, selo e ataque, além de oito quadros de queda até ajoelhar. A arte de repouso em três quartos é compartilhada entre seleção, ficha e ranking. [Matriz das vistas](development/COBERTURA-DE-VISTAS.md).

### Revisão de proporção · 08/12/2026

Os atlas v2 de Sasuke e Sakura usam cabeça larga, corpo curto, mãos e pés destacados e contorno escuro, seguindo o Naruto Academia do jogo. O ImageGen integrado usou as primeiras folhas como referência de identidade, postura e ordem das vistas. As imagens foram recortadas pelo alfa, reduzidas em escala uniforme por sequência com filtro de vizinho mais próximo e alinhadas pelo apoio no chão. As 13 folhas cobrem repouso/arremesso, caminhada, corrida, selos, pulo/dash e derrota para os dois, mais soco/chute para a Sakura. As primeiras poses e o processo foram guardados na [skill alternativa](../skills/criar-pixel-art-chibi-alternativo/SKILL.md).

**Prompts de produção.** A folha-base pede o contorno espesso e as proporções do Naruto Academia, com quatro quadros de repouso e arremesso em três quartos de frente e de costas. Preserve gola azul e brasão dorsal de Sasuke, laço vermelho e cabelo rosa longo de Sakura e as sandálias dos dois. Use a folha-base nova para desenho e cor e a folha anterior de cada ação como guia de pose, vista e ordem. Na corrida, coloque os braços para trás nas cinco vistas. Em selos, mostre preparo, união das mãos, selo e soltura. Na derrota, preserve a escala da cabeça enquanto o personagem leva a mão ao peito, apoia os joelhos e baixa a cabeça. Exija células separadas por margens transparentes.

A grade e o detalhe da seleção usam os PNGs `public/assets/shinobis/*-academia-retrato-v2.png`, exportados da célula de repouso em três quartos. A ficha e o ranking compartilham essa imagem pelo `CardPortrait`. A posição inicial das animações em missão vem das folhas de ação.

## Kages da primeira temporada · 08/12/2026

Naruto, Sasuke e Sakura da Academia são os únicos iniciais. A primeira temporada usa as versões que aparecem do prólogo até o fim do Exame Chūnin, no episódio 67. Os Kages desbloqueáveis são Hiruzen, Minato Hokage e Rasa. Minato aparece no prólogo como Quarto Hokage. Rasa aparece antes da final do exame. [Guia oficial dos arcos](https://naruto-official.com/en/news/01_1282) · [Estreia de Minato](https://naruto.fandom.com/wiki/Enter%3A_Naruto_Uzumaki%21) · [Estreia de Rasa](https://naruto.fandom.com/wiki/Rasa).

**Gestos de conjuração.** Os seis Kages têm oito quadros próprios cada. Hashirama aproxima e junta as mãos no Mokuton. Tobirama e Hiruzen têm preparo próprio para Suiton e a formação elemental. Minato junta as palmas no Selo do Ceifador. Tsunade estende a palma até o chão para Katsuyu. Rasa conduz o pó de ouro com as palmas abertas. Sasuke Genin usa uma folha própria inspirada no Katon. Os desenhos condensam os gestos em quatro quadros por vista. [Mokuton](https://naruto.fandom.com/wiki/Wood_Release_Secret_Technique%3A_Nativity_of_a_World_of_Trees) · [Selo do Ceifador](https://naruto.fandom.com/wiki/Dead_Demon_Consuming_Seal) · [Técnica de Invocação](https://naruto.fandom.com/wiki/Summoning_Technique) · [Rasa](https://naruto.fandom.com/wiki/Rasa) · [Sasuke aprende Katon com Fugaku](https://naruto-official.com/en/news/01_1856).

| Kage | Mapa e dificuldade | Meta da missão | Requisito |
| --- | --- | --- | --- |
| Hiruzen, Terceiro Hokage | Konoha · Kage | 6 min · 800 abates | Ter os 32 outros selamentos da temporada |
| Minato, Quarto Hokage | Konoha · Kage | 6 min · 750 abates | Ter selado Jiraiya e Kakashi |
| Rasa, Quarto Kazekage | Suna · Kage | 5 min · 710 abates | Ter selado Gaara Genin |

As 33 versões desbloqueáveis incluem:

- **Time 7.** Naruto Genin, Sasuke Genin, Sakura Genin e Kakashi Jōnin.
- **Times 8, 10 e Guy.** Kiba, Hinata, Shino, Kurenai, Ino, Shikamaru, Chōji, Asuma, Lee, Neji, Tenten e Guy.
- **Areia, Som e Névoa.** Gaara Genin, Temari, Kankurō, Rasa, Dosu, Zaku, Kin, Kabuto Clássico, Zabuza e Haku.
- **Clã Hyūga, Academia, Hokages e Sannin.** Hanabi Clássico, Hiashi, Iruka, Minato Hokage, Hiruzen, Jiraiya e Orochimaru.

Kabuto sai pela missão O Espião Médico, em Konoha Chūnin, após selar Orochimaru. Iruka conta para Hiruzen quando a Prova Chūnin concede o desbloqueio. Os três iniciais entram sem captura. O painel de missão mostra quantos selamentos faltam e lista os nomes. [Kabuto no episódio 23](https://naruto-official.com/en/anime/naruto1/list/01_247) · [Iruka no episódio 37](https://naruto-official.com/en/anime/naruto1/list/01_261).

Hashirama e Tobirama estreiam no episódio 69, na invasão que segue a prova. Obito Genin e Minato Jōnin pertencem ao arco do Time Minato. Tsunade, Yamato, Itachi e Kisame ficam em **Em breve**, assim como Ōnoki e os Kages de arcos posteriores. Os encontros existentes e os históricos de conta são preservados. A rotação de Itachi e Kisame fica fora dos desbloqueios desta temporada. [Invasão de Konoha](https://naruto.fandom.com/wiki/Konoha_Crush_%28Arc%29) · [Time Minato](https://naruto.fandom.com/wiki/Team_Minato) · [Resumo oficial da invasão e da busca por Tsunade](https://naruto-official.com/en/news/01_1287).

### Conjuração de quatro shinobis do Clássico

Jiraiya Sannin tem selos e mão no chão para Invocação do Sapo e Invocação de Gamabunta. Orochimaru Sannin leva a mão ao antebraço e se abaixa para invocar Manda. Kabuto Clássico conclui o Templo do Nirvana com o selo do Tigre. Shikamaru Genin prepara o selo do Rato nas técnicas de prender pela sombra. As folhas usam a aparência das versões atuais do jogo, inclusive o colete do Shikamaru, e representam a conjuração em quatro poses por vista. [Técnica de Invocação](https://naruto.fandom.com/wiki/Summoning_Technique) · [Templo do Nirvana](https://naruto.fandom.com/wiki/Temple_of_Nirvana_Technique) · [Imitação das Sombras](https://naruto.fandom.com/wiki/Shadow_Imitation_Technique).

### Ino, Kurenai e irmãos da Areia

Ino Genin aproxima as mãos e forma a abertura usada na Transferência de Mente. Kurenai Jōnin condensa os selos da Árvore da Morte em quatro quadros, terminando no Tigre. Temari Genin abre o leque com as três marcas roxas e o gira para lançar suas técnicas. Kankurō Genin prepara as mãos e move os dedos para comandar as marionetes. As quatro Ultimates também usam a folha da própria versão. [Transferência de Mente](https://naruto.fandom.com/wiki/Mind_Body_Switch_Technique) · [Árvore da Morte](https://naruto.fandom.com/wiki/Demonic_Illusion%3A_Tree_Binding_Death) · [Leque de Temari](https://naruto.fandom.com/wiki/Temari) · [Técnica de Marionetes](https://naruto.fandom.com/wiki/Puppet_Technique).

### Shino e o Trio do Som

- **Shino Genin.** Abre a mão junto à manga para liberar os kikaichū. A pose é compartilhada pelo enxame, pela esfera e pela Ultimate na adaptação do jogo. [Técnica de insetos do clã Aburame](https://naruto.fandom.com/wiki/Parasitic_Destruction_Insect_Technique) · [Duelo com Zaku no Exame](https://naruto.fandom.com/wiki/A_Dreadful_Visitor%21%21).
- **Dosu.** Ergue, projeta e recolhe o amplificador perfurado do antebraço direito. A folha serve às técnicas de ressonância. [Dosu Kinuta](https://naruto.fandom.com/wiki/Dosu_Kinuta).
- **Zaku.** Junta os braços para preparar e abre as palmas à frente para emitir a rajada. A folha compartilha a soltura pelas duas palmas entre as variantes e a Ultimate. [Ondas Cortantes](https://naruto.fandom.com/wiki/Decapitating_Airwaves) · [Ondas Cortantes Extremas](https://naruto.fandom.com/wiki/Extreme_Decapitating_Airwaves).
- **Kin.** Tensiona o fio e move o pulso para tocar os sinos na ilusão e na Ultimate. O arremesso de senbon usa os quadros de ação. [Kin Tsuchi](https://naruto.fandom.com/wiki/Kin_Tsuchi).

### Tenten, Chōji, Kiba e Iruka

- **Tenten Genin.** Junta as mãos, cruza os braços e os abre para liberar Dragões Gêmeos. O gesto condensa a sequência do anime em quatro quadros. Os dois pergaminhos ficam presos às costas durante o preparo. Arremessos e Corrente de Armas mantêm suas poses. [Dragões Gêmeos](https://naruto.fandom.com/wiki/Twin_Rising_Dragons).
- **Chōji Genin.** Usa o selo de Carneiro e o gesto do clã para preparar a Expansão e a Ultimate Tanque Humano Espinhoso. O tamanho na cena segue a Expansão que o jogo já aplica. [Expansão](https://naruto.fandom.com/wiki/Multi-Size_Technique) · [Tanque Humano](https://naruto.fandom.com/wiki/Human_Bullet_Tank).
- **Kiba Genin.** Junta as mãos, baixa o tronco e estende o braço na preparação de Presa sobre Presa e na Ultimate em dupla. O sprite de Akamaru mantém seu ciclo separado. [Técnica das Quatro Patas](https://naruto.fandom.com/wiki/Four_Legs_Technique) · [Combinação da dupla no Exame](https://naruto.fandom.com/wiki/Akamaru_Unleashed%21_Who%27s_Top_Dog_Now%3F).
- **Iruka Chūnin.** Faz um selo compacto e aponta a palma para o piso na Formação de Selamento e na Ultimate Disciplina da Academia. A animação adapta a ativação da barreira sob os pés. O capítulo de referência da barreira é posterior ao Exame. [Formação de Luz](https://naruto.fandom.com/wiki/String_Light_Formation).

### Clã Hyūga

- **Neji Genin.** Alterna as palmas a partir da base do Punho Gentil. A pose dedicada aparece no Punho Gentil, em Sessenta e Quatro Palmas e na Ultimate Oito Trigramas. [Sessenta e Quatro Palmas](https://naruto.fandom.com/wiki/Eight_Trigrams_Sixty-Four_Palms).
- **Hinata Genin.** Aproxima as mãos para focar o Byakugan e abre as palmas para a guarda. A folha serve a Byakugan Desperto e às Palmas Protetoras do kit atual. O duelo do Exame orienta a pose do Byakugan. As Palmas Protetoras aparecem mais tarde no anime. [Duelo do Exame](https://naruto-official.com/en/anime/naruto1/list/01_270) · [Palmas Protetoras](https://naruto.fandom.com/wiki/Protecting_Eight_Trigrams_Sixty-Four_Palms).
- **Hanabi Clássico.** Usa uma base curta e duas palmas abertas, com as proporções infantis da própria versão. A folha serve à Palma dos Oito Trigramas e à Ultimate. [Hanabi e o Punho Gentil](https://naruto.fandom.com/wiki/Hanabi_Hy%C5%ABga).
- **Hiashi.** Flexiona os joelhos e abre os braços para preparar a rotação no Kaiten do Chefe Hyūga e na Ultimate Rotação Celestial. O efeito de área mantém a execução em combate. [Kaiten](https://naruto.fandom.com/wiki/Eight_Trigrams_Palms_Revolving_Heaven).

### Sakura Genin e Asuma

- **Sakura Genin.** Fecha os punhos, recua o ombro, dá um soco curto e volta à guarda no Punho da Folha, em Shannaro e na Ultimate. A adaptação ofensiva de Sakura Interior se inspira no duelo contra Ino e nas interpretações da técnica nos jogos. [Duelo do Exame](https://naruto-official.com/en/anime/naruto1/list/01_266) · [Sakura Interior](https://naruto.fandom.com/wiki/Inner_Sakura).
- **Asuma.** Cruza as lâminas curtas, corta e volta à guarda em Lâminas de Chakra e na Ultimate Fúria do Rei Macaco do kit atual. Cinzas Ardentes usa outra folha, de mãos vazias, com selos e a exalação que inicia a técnica. A arte de cinzas adapta a demonstração posterior de Asuma na obra. [Lâminas de chakra](https://naruto.fandom.com/wiki/Chakra_Blade) · [Asuma e Cinzas Ardentes](https://naruto.fandom.com/wiki/Asuma_Sarutobi).

### Sakura e Tsunade

- **Sakura Shippuden.** Recua o punho, flexiona os joelhos e golpeia o chão em Ōkashō, Impacto de Sakura e Ruptura do Solo. [Ōkashō](https://naruto.fandom.com/wiki/Cherry_Blossom_Impact).
- **Sakura Byakugō.** Faz o selo de Tigre na ativação de Byakugou e na Ultimate Força dos Cem. Impacto de Sakura, Ruptura do Solo e Golpe dos Cem Selos usam a sequência do soco no piso, com o figurino e as marcas da forma. [Força dos Cem](https://naruto.fandom.com/wiki/Ninja_Art_Creation_Rebirth_%E2%80%94_Strength_of_a_Hundred_Technique).
- **Tsunade Sannin.** Junta as mãos e apoia uma palma no chão para invocar Katsuyu. A arte dessa forma acompanha a Ultimate Invocação de Katsuyu. [Técnica de Invocação](https://naruto.fandom.com/wiki/Summoning_Technique).
- **Tsunade Byakugō.** Faz o selo de Tigre para Byakugou, Criação do Renascimento e a Ultimate Força dos Cem Sannin. [Criação do Renascimento](https://naruto.fandom.com/wiki/Creation_Rebirth).

### Sasuke e Kakashi

- **Sasuke Shippuden.** Ergue o braço e guia para frente a descarga de Kirin. Em Espada Chidori, saca e projeta o chokutō para conduzir a descarga pela lâmina. [Kirin](https://naruto.fandom.com/wiki/Kirin) · [Chidori Katana](https://naruto.fandom.com/wiki/Sword_of_Kusanagi%3A_Chidori_Katana).
- **Sasuke Rinnegan.** Usa o visual da Quarta Guerra, antes do desfecho no Vale do Fim, com os dois braços, a camisa cinza de gola alta e a faixa roxa. O Rinnegan de seis tomoe está no olho esquerdo. O direito mantém o Sharingan vermelho. Seleção e ficha usam o retrato de três quartos. Avança a mão aberta para Chidori de Indra. Amaterasu e a abertura do Susanoo usam outra folha, com foco pelo olhar. Corrida, ataques e conjuração têm quadros desenhados para os lados direito e esquerdo. [Confronto final de Shippuden](https://naruto-official.com/en/anime/naruto2/list/01_919) · [Sasuke Uchiha](https://naruto.fandom.com/wiki/Sasuke_Uchiha) · [Rinnegan](https://naruto.fandom.com/wiki/Rinnegan).
- **Kakashi Hokage.** Estende a palma para Púrpura Elétrica e para o preparo da Ultimate Fera Relâmpago. A versão tem os olhos escuros e a capa do Hokage. O Raikiri ainda faz parte do kit atual. Na obra, Kakashi criou a Púrpura Elétrica depois de perder o Sharingan para substituir essa técnica. [Púrpura Elétrica](https://naruto.fandom.com/wiki/Lightning_Release%3A_Purple_Electricity).
- **Kakashi Dois Mangekyō.** Usa foco pelo olhar em Kamui e no preparo do Susanoo e do Kamui Shuriken. Raikiri do Kamui usa a folha de avanço com a mão à frente. [Kamui](https://naruto.fandom.com/wiki/Kamui) · [Raikiri do Kamui contra Kaguya](https://naruto.fandom.com/wiki/I_Love_You_%28volume%29).

### Madara e Hashirama Sábio

- **Madara Armadura.** Aproxima as mãos no preparo de Katon. A animação também inicia a Ultimate Susanoo Perfeito do jogo. [Chamas Majestosas](https://naruto.fandom.com/wiki/Fire_Release%3A_Great_Fire_Destruction).
- **Madara Rinnegan.** Junta as mãos em Tengai Shinsei, com os olhos lavanda na vista frontal. [Tengai Shinsei](https://naruto.fandom.com/wiki/Tengai_Shinsei).
- **Madara Seis Caminhos.** Eleva o rosto e expõe o olho da testa para preparar Tsukuyomi Infinito. O bastão permanece na mão. [Madara Uchiha](https://naruto.fandom.com/wiki/Madara_Uchiha).
- **Hashirama Sábio.** Prepara a técnica com as palmas juntas, mantendo as marcas do Modo Sábio. O gesto é usado para Mil Mãos de Madeira e o Mokuton do kit. [Mil Mãos de Madeira](https://naruto.fandom.com/wiki/Sage_Art_Wood_Release%3A_True_Several_Thousand_Hands).

### Minato Jōnin, Jiraiya Sábio, Orochimaru do Som e Kabuto Sábio

- **Minato Jōnin.** Usa uniforme e colete da Folha e saca a kunai marcada de três pontas. A sequência prepara o arremesso, solta a kunai e recolhe o braço. O jogo usa esse gesto também na abertura de Hiraishin em Cadeia. [Kunai Hiraishin](https://naruto.fandom.com/wiki/Flying_Thunder_God_Kunai) · [Hiraishin, segundo passo](https://naruto.fandom.com/wiki/Flying_Thunder_God_%E2%80%94_Second_Step).
- **Jiraiya Sábio.** Junta as mãos para concentrar energia natural. No Canto dos Sapos, abre a guarda enquanto Fukasaku e Shima cantam dos ombros. [Modo Sábio de Jiraiya](https://naruto-official.com/en/news/01_1643) · [Canto dos Sapos](https://naruto.fandom.com/wiki/Demonic_Illusion%3A_Toad_Confrontation_Chant).
- **Orochimaru do Som.** Preserva a túnica clara e a faixa roxa. Flexiona os joelhos e coloca as duas palmas no chão para invocar o Rashōmon Triplo. [Batalha na Ponte Tenchi](https://narutowiki.org/arcs/tenchi-bridge-reconnaissance-mission) · [Rashōmon Triplo](https://narutowiki.org/jutsu/summoning-triple-rashomon).
- **Kabuto Sábio do Dragão.** Preserva os chifres, os óculos e a cauda. A folha de Hakugeki destaca a soltura pela boca. Muki Tensei usa a folha alternativa com o selo do Boi. [Hakugeki](https://naruto.fandom.com/wiki/Sage_Art%3A_White_Rage_Technique) · [Muki Tensei](https://narutowiki.org/jutsu/sage-art-inorganic-reincarnation).

### Evoluções dos times da Folha e da Areia

- Neji Jōnin tem folhas separadas para Kaiten e golpes de palma. Hinata Shippuden usa a guarda dos Leões Gêmeos, enquanto a forma Leões avança no golpe. Hanabi evoluída alterna a postura e o golpe de palma. [Kaiten](https://naruto.fandom.com/wiki/Eight_Trigrams_Palms_Revolving_Heaven) · [Hinata](https://naruto.fandom.com/wiki/Hinata_Hy%C5%ABga).
- Shikamaru Estrategista usa uma folha alternativa para a Costura das Sombras. A versão Conselheiro direciona a sombra com a mão. Ino da Quarta Guerra reúne as mãos no gesto Yamanaka e Chōji firma o corpo antes do soco da borboleta. [Costura das Sombras](https://naruto.fandom.com/wiki/Shadow_Sewing_Technique) · [Ino](https://narutowiki.org/characters/ino-yamanaka) · [Chōji](https://naruto.fandom.com/wiki/Ch%C5%8Dji_Akimichi).
- Tenten aciona os pergaminhos. Temari abre o leque e completa a varredura. Os Kankurō de Shippuden e da Aliança têm gestos de marionetista, com figurinos e pergaminhos próprios. [Dragões Gêmeos](https://naruto.fandom.com/wiki/Twin_Rising_Dragons) · [Kamatari](https://naruto.fandom.com/wiki/Kamatari) · [Kankurō](https://naruto.fandom.com/wiki/Kankur%C5%8D).
- Kiba prepara o clone antes do Lobo de Três Cabeças. Shino guia o enxame, Sai desenha e Yamato firma o selo de Mokuton. Kushina prepara as correntes e Shisui usa foco ocular no Kotoamatsukami. [Kiba](https://naruto.fandom.com/wiki/Kiba_Inuzuka) · [Chōjū Giga](https://naruto.fandom.com/wiki/Super_Beast_Imitating_Drawing) · [Correntes Adamantinas](https://naruto.fandom.com/wiki/Adamantine_Sealing_Chains) · [Kotoamatsukami](https://naruto.fandom.com/wiki/Kotoamatsukami).

### Akatsuki, Kages e demais shinobis

- Pain abre as mãos para a repulsão e Nagato se concentra ao comandar os Caminhos. Tobi e Obito da Guerra têm preparos próprios para as máscaras de cada fase. [Nagato](https://naruto.fandom.com/wiki/Nagato) · [Obito](https://naruto.fandom.com/wiki/Obito_Uchiha).
- Kisame faz o gesto do Tubarão-Bala. Sasori manuseia o pergaminho da apresentação das marionetes. Deidara prepara a argila nas mãos. Hidan, Kakuzu, Konan e Zetsu também receberam gestos separados da folha genérica de ataque. [Selos](https://naruto.fandom.com/wiki/Hand_Seal) · [Performance das Cem Marionetes](https://naruto.fandom.com/wiki/Red_Secret_Technique%3A_Performance_of_a_Hundred_Puppets) · [Argila](https://naruto.fandom.com/wiki/Explosive_Clay).
- O Terceiro Raikage avança com o indicador, o Quarto eleva a perna para a Guilhotina, e Ōnoki abre o espaço do Jinton entre as palmas. Mei prepara a emissão pela boca. Hanzō abaixa a mão para invocar Ibuse. Gengetsu usa o preparo de invocação. [Estocada Infernal](https://naruto.fandom.com/wiki/Hell_Stab) · [Quarto Raikage](https://naruto.fandom.com/wiki/A_%28Fourth_Raikage%29) · [Jinton](https://naruto.fandom.com/wiki/Dust_Release%3A_Detachment_of_the_Primitive_World_Technique).
- Sakumo, Suigetsu e Jūzō usam poses de manejo das respectivas lâminas. Mangetsu usa o pergaminho, Karin prepara as correntes, Jūgo estende o braço transformado e Kimimaro prepara a Dança das Clematites. [Suigetsu](https://naruto.fandom.com/wiki/Suigetsu_H%C5%8Dzuki) · [Mangetsu](https://naruto.fandom.com/wiki/Mangetsu_H%C5%8Dzuki) · [Dança das Clematites](https://naruto.fandom.com/wiki/Dance_of_the_Clematis%3A_Flower).
- Tayuya leva a flauta aos lábios, Kidōmaru prepara o arco, Jirōbō pressiona as mãos no chão e Sakon e Ukon deslocam a guarda juntos. Naruto Sétimo Hokage reúne chakra na palma. Orochimaru da Akatsuki estende a manga no preparo das serpentes. [Tayuya](https://naruto.fandom.com/wiki/Tayuya) · [Orochimaru](https://naruto.fandom.com/wiki/Orochimaru).

## Kakashi dos Dois Mangekyō · 24/11/2026

A versão `kakashi-dms` usa o colete da guerra, máscara escura, bandana acima dos dois olhos e Mangekyō vermelhos. O retrato de três quartos é o primeiro quadro da folha de repouso e ação. As folhas da versão têm 20 quadros de corrida, oito de repouso e ação (com selos) e 16 de pulo e dash. As cinco vistas da corrida e os quatro quadros de cada acrobacia passam pelo controlador comum.

A missão **O Último Presente de Obito** usa Kakashi Hokage em Iwa, dificuldade Kage, a partir de 7 minutos e 950 abates. Derrote e sele a forma do encontro para adicioná-la à conta. A rota é uma revisitação do combate da guerra dentro da progressão do jogo. O kit traz Raikiri do Kamui, Shuriken, Susanoo e Kamui. A ultimate **Shuriken do Kamui** usa o Susanoo azul alado e marca a área junto do alvo. [Kakashi contra Kaguya](https://naruto-official.com/en/news/01_1904).

### Referências de Gengetsu, Sakumo e Orochimaru Akatsuki

| Versão | Características que as folhas precisam manter | Referência |
| --- | --- | --- |
| Gengetsu Hōzuki, Segundo Mizukage | Cabelo claro penteado para trás, sem sobrancelhas, bigode fino dividido, cavanhaque triangular, gola alta rosada por dentro, quimono cinza riscado e camada interna verde-escura. | [Confronto de Gengetsu em Naruto Shippuden](https://naruto-official.com/en/anime/naruto2/list/01_746), [quadro do anime](https://www.animecharactersdatabase.com/image.php?imgid=89805&type_id=1), [descrição do traje](https://naruto.fandom.com/wiki/Gengetsu_H%C5%8Dzuki) |
| Sakumo Hatake, Canino Branco | Rosto adulto descoberto, cabelo prateado preso até o meio das costas, colete verde, manga esquerda branca com dentes vermelhos e espiral, braço direito enfaixado, tira diagonal marrom e bainha do tantō nas costas. | [Coluna oficial](https://naruto-official.com/en/news/01_1875), [quadro com o traje](https://gamek.vn/naruto-nhung-dieu-bi-mat-ve-nhan-vat-sakumo-hatake-huyen-thoai-nanh-trang-cua-konoha-20180918155158499.chn) |
| Orochimaru Akatsuki | Rosto muito pálido, mechas pretas compridas cruzando o rosto, pupilas verticais amarelas e marcas roxas alongadas. A capa fechada de gola alta tem forro vermelho e nuvens vermelhas. Usa o anel azul-acinzentado da Akatsuki no dedo mínimo esquerdo. | [Episódio da Akatsuki](https://naruto-official.com/en/anime/naruto2/list/01_900), [coluna oficial](https://naruto-official.com/en/news/01_1629), [quadro do rosto](https://alfabetajuega.com/naruto/naruto-estas-son-algunas-de-las-veces-en-las-que-el-intelecto-de-orochimaru-supero-al-resto) |

## Auditoria das 114 versões · 14/11/2026

- Cinco atlas da seleção registram retratos para as 58 versões da expansão. Conferência de enquadramento na tela de seleção pendente.
- As 114 versões têm quatro quadros por vista em caminhada, pulo e dash. As 58 novas folhas `*-directional-v2.png` padronizam a caminhada em três quartos e trazem quadros próprios de pulo e dash de costas.
- As versões clássicas usam `*-acrobatics-v3.png` para pulo e dash. Naruto Academia e Manto da Kurama mantêm as poses principais da folha anterior nas novas sequências.
- Ajudantes e Mega Elites usam as folhas das versões jogáveis. Akamaru recebe atlas direcional e Kuri recebe quatro fases de pulo e dash nas duas vistas. Os quatro modelos comuns têm folhas em lote com quatro quadros de caminhada, quatro de pulo e quatro de dash, além do ataque, em ambas as vistas. As nove bijū têm folhas traseiras com o mesmo layout da frente.

## Rodada 53 · Expansão do elenco

**96 versões jogáveis de 56 famílias.** São 40 versões novas, 32 famílias a mais e Akamaru como companheiro do Kiba sem ocupar vaga de ajudante. As versões por era têm retrato, kit, passiva e missão próprios. O nível durante uma missão evolui os atributos da versão escolhida.

- **Kages e veteranos:** Hiruzen, A (Terceiro Raikage), A (Quarto Raikage), Killer B, Ōnoki, Ao, Rasa, Hanzō, Mei, Gengetsu e Naruto Sétimo Hokage. Killer B é jinchūriki, Ao é sensor de Kirigakure e Hanzō lidera Amegakure. Rasa é o Quarto Kazekage. A marionete do Terceiro Kazekage aparece no kit do Sasori.
- **Tier A:** Chōji, Kiba, Shino, Ino, Kurenai, Iruka, Sai, Yamato, Shisui, Obito, Hiashi, Hanabi, Kisame, Zabuza, Suigetsu, Mangetsu e Karin.
- **Outras versões e extras:** Tobi Akatsuki e Obito Máscara Branca compartilham a família Obito. Nagato Edo é separado de Pain (corpo de Yahiko). Entraram Sasori, Haku, Chiriku e Sakumo, além de Chōji e Ino da Guerra, Kiba e Shino Shippuden e Hanabi adulta.
- Ishikawa, Byakuren e Reto aparecem na obra. Suas propostas de kits foram retiradas por dependerem de golpes inventados para esta rodada. Os kits restantes ainda contêm adaptações de gameplay, sobretudo onde a obra mostra poucas técnicas. O mapa da Pedra recebe as missões da Nuvem enquanto Kumogakure não tiver mapa próprio.
- A fonte dos kits, passivas e missões é `src/game/rosterExpansion.ts`. As técnicas elementais compartilhadas do lote passam ao pool compatível a partir do nível 8. As técnicas exclusivas continuam sujeitas às regras de kit, afinidade e selamento. Iruka continua no evento da Academia, onde entra com afinidade máxima. Karin dá regeneração e coleta como ajudante.
- Folhas novas em `public/assets/shinobi-motion/*-roster-v1.png`. Fileiras 1–6: andar de frente, andar de costas, ataque de frente, ataque de costas, pulo e dash lateral espelhável. Repouso na primeira célula de ataque. Os demais shinobis mantêm as duplas direcionais registradas. [Prompts da arte](arte-elenco-rodada-53.json).

Referências: [Obito no site oficial](https://naruto-official.com/en/news/01_1706), [Espelhos de Gelo no episódio oficial](https://naruto-official.com/en/anime/naruto1/list/01_237), [Sasori e a marionete do Terceiro Kazekage](https://naruto-official.com/en/news/01_1308), [Gengetsu](https://naruto.fandom.com/wiki/Gengetsu_H%C5%8Dzuki) e [Rasa](https://naruto.fandom.com/wiki/Rasa).

## Elenco anterior à expansão — 56 versões jogáveis

| Família (base) | Título da base | Versões da era seguinte (passo · forma) |
|---|---|---|
| **Naruto** (Folha) | Academia | Genin (1·10) · Shippuden (2·25) · Kyuubi (3·50) |
| **Sasuke** (Uchiha) | Genin | Shippuden (1·15) · Rinnegan (2·30) |
| **Sakura** (Folha) | Genin | Shippuden (1·15) · Byakugou (2·30) |
| **Gaara** (Areia) | Genin | Kazekage (1·15) · Aliança (2·30) |
| **Madara** (Uchiha) | Armadura | Rinnegan (1·15) · Seis Caminhos (2·30) |
| **Hashirama** (Folha) | Hokage | Sábio (1·20) |
| **Kakashi** (Folha) | Jonin | Hokage (1·25) · Dois Mangekyō (2·30) |
| **Itachi** (Uchiha) | ANBU | Akatsuki (1·15) |
| **Minato** (Folha) | Jonin | Hokage (1·15) |
| **Tsunade** (Folha) | Sannin | Hokage (1·15) · Byakugou (2·30) |
| **Jiraiya** (Folha) | Sannin | Sábio (1·20) |
| **Orochimaru** (Folha) | Sannin | Som (1·15) |
| **Rock Lee** (Folha) | Genin | Shippuden (1·15) · Portões (2·30) |
| **Neji** (Hyuga) | Genin | Jonin (1·15) |
| **Hinata** (Hyuga) | Genin | Shippuden (1·15) · Leões (2·30) |
| **Shikamaru** (Nara) | Genin | Estrategista (1·15) · Conselheiro (2·30) |
| **Temari** (Areia) | Genin | Shippuden (1·15) |
| **Tenten** (Folha) | Genin | Shippuden (1·15) |
| **Pain** (Chuva) | — (Nagato/Yahiko) | — |
| **Tobirama** (Folha) | — | — |
| **Kankuro** (Areia) | Genin | Shippuden (1·15) · Aliança (2·30) |
| **Might Guy** (Folha) | Jonin | Sexto Portão (1·15) · Sétimo Portão (2·30) |
| **Kushina** (Folha) | — (Uzumaki) | — |
| **Asuma** (Folha) | — | — |

Regras do elenco (CONFIRMADO, 06/11): cada shinobi tem **1–2 técnicas únicas**; o resto do kit vem da biblioteca compartilhada (`L`); versões só usam técnicas da **própria fase** (Narutopedia conferida); a versão seguinte se libera pela missão de selamento jogando com a anterior; Mega Elite/ajudante usa a versão do rank (Genin→inicial … Kage→última).

## Fila histórica de personagens novos

> **Rodada 38 (12/11):** fichas completas (versões, técnicas únicas, passivas, arte, efeitos) e a **revisão canônica** desta lista pela Narutopedia estão em [22-PROPOSTA-NOVOS-SHINOBIS.md](22-PROPOSTA-NOVOS-SHINOBIS.md) — divergências aguardando o usuário.
 (rodada 35, 12/11 — **APROVADO na rodada 37, 12/11/2026**)

### Kages ausentes até o Shippuden — **APROVADOS na rodada 37** (incluindo os primeiros Kages de cada vila)

| Kage | Conceito-base (fiel à obra — a aprovar) |
|---|---|
| **Hiruzen Sarutobi** (3º Hokage) | Fogo: Katon: Goukakyu (projétil), Muro de Chamas (linha), Ultimate em área de fogo; passiva de líder |
| **Killer B** (4º Raikage — correção de canon) | Raio: Modos Super Mortais, Edokoro (investida), Ultimate em área; passiva de ritmo |
| **A** (3º Raikage — correção de canon) | Raio: Lightning Sheath (armadura que amplifica dano), Yellow Flash (dash-ataque), Ultimate: Lightning Beast |
| **Onoki** (2º Tsuchikage) | Pedra/Poeira: Pedra Voadora, Muro de Pedra, Ultimate: Tempestade de Poeira em área |
| **Hanzo** (1º Tsuchikage — rodada 37) | Pedra/Chama: invocação de pedras, explosões; Ultimate em área; passiva de montanha (pesquisa NarutoWiki) |
| **Ao** (2º Mizukage) | Água: projéteis, Muro de Água, Ultimate: Grande Dragão Aquático |
| **Mei Terumi** (1ª Mizukage — rodada 37) | Água: projéteis, Muro de Água, Ultimate: Grande Dragão Aquático; passiva de líder da Névoa (pesquisa NarutoWiki) |
| **Rasa** (3º Kazekage) | Areia: Sand Coffin (prende), Muro de Areia, Ultimate: Coffin em área |
| **Naruto** (7º Hokage) | Rasengan, Modo Sábio, Ultimate: Rasenshuriken; passiva Kurama |

### Elenco clássico/Shippuden (Tier A) — **APROVADO na rodada 37** — com evolução por era (Academia → Shippuden → 4ª Guerra quando houver histórico)

**Choji · Kiba (+Akamaru) · Shino · Ino · Kurenai · Iruka · Sai · Yamato · Shisui · Obito · Hiashi · Hanabi · Kisame · Zabuza · Suigetsu · Mangetsu · Karin** (17).

**Rodada 37 — novos APROVADOS:** **Tobi ×2** (versão da Akatsuki + a outra versão — pesquisa NarutoWiki); **Nagato** (personagem **separado do Pain**: kit com **Tensei + Invocação dos Pain's + caminhos de Pain**); **Yahiko = o PAIN** (correção do usuário: "O Yahiko é o PAIN, o Nagato é outro personagem" — o Pain do roster é o corpo de Yahiko; kit com **barras de chakra + Tensei**, as habilidades que ele mostra na obra).

Fora do Tier A: **Ebisu** e espadas menores (referência fraca na obra); Kages sem nome (sem identidade para kit — 1º/2º Kazekage, 1º/2º Raikage).

### Impacto da implementação (fila APROVADA na rodada 37)

**≈ 29 novas versões** (7 Kages + Hanzo + Mei Terumi + 17 Tier A + 2 Tobi + 1 Nagato; Yahiko/Pain reusa o Pain existente no roster com kit atualizado — barras de chakra + Tensei) + evoluções por era quando houver histórico. `verify-rules` hoje espera **56 versões · 97 técnicas · 95 itens** — novos personagens mudam essas contagens (ajustar `scripts/verify-rules.mjs` a cada entrega). Arte: skill `criar-arte-shinobibonk` (identidade chibi 2.5D) + folhas de caminhada frente/costas via `movimentar-shinobi`.

## Rodada 52 · 12/11/2026 — áudio, preparação, selamento e arte

Pain (Yahiko como Caminho Deva) usa Shinra Tensei na Ultimate. Chibaku Tensei fica no kit comum. Sasuke Genin e as duas versões do Neji receberam novas folhas 4×4. A marionete de Sasori aparece na técnica Mil Braços do Escorpião, usada por versões de Kankuro. Referências consultadas: [site oficial Naruto](https://naruto-official.com/en/news/01_1321) e [Narutopedia, marionete do Terceiro Kazekage](https://naruto.fandom.com/wiki/Third_Kazekage_(puppet)).


## Sasuke e Sakura Academia

Os retratos em três quartos vêm do quadro de pose v3. A corrida usa 4 quadros em 5 vistas, com espelhamento para completar direções. O traço segue Naruto Academia e as versões Genin. O laço vermelho distingue Sakura Academia. As folhas de ações específicas existentes continuam em uso. O conceito alternativo fica na skill `criar-pixel-art-chibi-alternativo` para futuro uso fora do elenco ativo. Sasuke Genin usa pose de repouso própria e filtragem mipmap durante o deslocamento.


## Retratos da Academia · v4

Os retratos v4 passam a ser ilustrações em três quartos dedicadas à interface. A pose do personagem no mundo usa a folha de ações. O ImageGen recebeu a folha original de Naruto Academia como referência de proporções, contorno e sombreamento, e os retratos v3 como referência de roupa, cabelo e expressão.
