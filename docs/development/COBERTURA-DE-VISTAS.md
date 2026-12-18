# Cobertura das vistas de caminhada · 14/11/2026

O controlador usa cinco vistas e quatro quadros por vista nas **117 versões do elenco**. W exibe costas e S, frente. A e D usam a vista em perfil. WD e WA usam três quartos de costas, SD e SA, três quartos de frente. A, WA e SA espelham o recorte correspondente e a transição conserva a fase da caminhada.

Os Mega Elites e os ajudantes que usam essas versões consultam as mesmas folhas. Quatro modelos de inimigo comum passaram a usar perfil na perseguição lateral, além das vistas dianteira e traseira que já usavam. Akamaru e Kuri têm ciclos próprios. A seleção e a ficha usam o retrato da versão escolhida. Nas duas versões novas da Academia, a pose é em três quartos.

O dash acompanha o vetor e o lado das oito direções, com quatro fases de frente e de costas. A arte de perfil dedicada do dash está no Naruto Academia. Sasuke e Sakura da Academia têm pulo e dash nas cinco vistas. Nas outras versões, as acrobacias usam as vistas frontal e traseira. A aprovação visual dos ângulos, poses e transições em partida está pendente conforme a [política de testes](TESTING_POLICY.md).

A corrida é a animação do deslocamento normal de todas as 117 versões. As mesmas entradas escolhem as cinco vistas dos atlas próprios e dos atlas partilhados `corrida-01.png` a `corrida-57.png` em `public/assets/shinobi-motion`. A associação por versão fica em `src/game/runningArt.ts`. A tabela abaixo indica as folhas de caminhada usadas como referência de identidade e disponíveis durante o carregamento.

As imagens de corrida foram geradas com ImageGen usando retrato e quadros do próprio jogo como modelos. O pedido por dupla de versões foi uma grade 4 × 10 transparente, com tronco inclinado, braços para trás e quatro fases das pernas, preservando traje, cabelos e acessórios nas cinco vistas. Após a seleção, cada quadro foi recortado a partir dos vãos da folha original e ancorado pela base.

A partir de 24/11/2026, Haku, Hanzō, Nagato, Sasori, Jūzō, Gengetsu, Sakumo e Orochimaru Akatsuki têm atlas chibi dedicados. `*-chibi-v3.png` guarda a caminhada reta, o repouso de três quartos e as fases de ataque. `*-chibi-run-v1.png` usa cinco vistas de corrida. `*-chibi-acrobatics-v1.png` tem pulo de frente e costas, seguido de dash de frente e costas, com quatro quadros em cada fila.

Chiriku agora usa três atlas próprios com o traje da obra. As outras oito versões apontadas na auditoria usam `*-chibi-poses-v1.png` para retrato, repouso e ataque. Jūgo e Obito Máscara Branca também têm `*-acrobatics-v3.png` para pulo e dash. Veja o [registro dos ajustes](AUDITORIA-CHIBI-ELENCO.md#ajuste-das-nove-versões).

Kakashi dos Dois Mangekyō tem 20 quadros de corrida em `kakashi-dms-run-v1.png`, repouso, selo e golpe em `kakashi-dms-poses-v1.png` e acrobacias em `kakashi-30-acrobatics-v3.png`.

Sasuke Academia e Sakura Academia usam atlas próprios com cinco vistas em caminhada, corrida, pulo e dash. Em cada conjunto, as fileiras são frente, costas, perfil direito, diagonal frontal direita e diagonal traseira direita. A acrobacia reúne as cinco fileiras do pulo seguidas das cinco do dash. Cada fileira tem quatro quadros. Seleção, ficha e ranking usam o primeiro quadro da folha de arremesso. Os selos têm duas fileiras e a queda tem oito quadros em duas fileiras. Sakura tem outras quatro fileiras de soco e chute.

Linhas das folhas começam em zero. A suíte em `tests/movimento.test.mjs` inspeciona os recortes efetivamente usados pelo controlador, os quatro quadros, o espelho e a margem transparente das células dos 26 atlas dedicados. Os atlas foram repaginados a partir dos originais para evitar recorte e vazamento da fileira vizinha.

| Versão | S/W · frente/costas | A/D · perfil | Diagonais · frente/costas |
| --- | --- | --- | --- |
| naruto | naruto-academia-cardinal-v2.png · 0/1 | naruto-academia-cardinal-v2.png · 2 | naruto-academia-diagonal-v1.png · 0/1 |
| sasuke-academia | sasuke-academia-walk-v2.png · 0/1 | sasuke-academia-walk-v2.png · 2 | sasuke-academia-walk-v2.png · 3/4 |
| sakura-academia | sakura-academia-walk-v2.png · 0/1 | sakura-academia-walk-v2.png · 2 | sakura-academia-walk-v2.png · 3/4 |
| gaara | walk-cardinal-1.png · 0/1 | walk-side-1.png · 0 | gaara-1-motion-v3.png · 0/1 |
| madara | walk-cardinal-6.png · 0/1 | walk-side-4.png · 0 | madara-walk-v1.png · 0/1 |
| hashirama | walk-cardinal-6.png · 6/7 | walk-side-4.png · 3 | hashirama-walk-v1.png · 0/1 |
| sasuke | walk-cardinal-1.png · 2/3 | walk-side-1.png · 3 | sasuke-classico-motion-v1.png · 0/1 |
| sakura | walk-cardinal-1.png · 4/5 | walk-side-1.png · 6 | sakura-classico-motion-v1.png · 0/1 |
| kakashi | walk-cardinal-3.png · 0/1 | walk-side-2.png · 1 | kakashi-walk-v1.png · 0/1 |
| kakashi-dms | kakashi-dms-run-v1.png · 0/1 | kakashi-dms-run-v1.png · 2 | kakashi-dms-run-v1.png · 3/4 |
| itachi | walk-cardinal-3.png · 4/5 | walk-side-2.png · 3 | itachi-walk-v1.png · 0/1 |
| minato | walk-cardinal-7.png · 0/1 | walk-side-5.png · 0 | minato-walk-v1.png · 0/1 |
| tsunade | walk-cardinal-7.png · 4/5 | walk-side-5.png · 2 | tsunade-walk-v1.png · 0/1 |
| jiraiya | walk-cardinal-8.png · 0/1 | walk-side-5.png · 5 | jiraiya-walk-v1.png · 0/1 |
| orochimaru | walk-cardinal-8.png · 4/5 | walk-side-9.png · 0 | orochimaru-walk-v1.png · 0/1 |
| lee | walk-cardinal-2.png · 0/1 | walk-side-3.png · 2 | lee-walk-v1.png · 0/1 |
| neji | walk-cardinal-2.png · 2/3 | walk-side-3.png · 5 | neji-walk-v1.png · 0/1 |
| hinata | walk-cardinal-2.png · 4/5 | walk-side-7.png · 0 | hinata-walk-v1.png · 0/1 |
| shikamaru | walk-cardinal-5.png · 8/9 | walk-side-8.png · 2 | shikamaru-walk-v1.png · 0/1 |
| temari | walk-cardinal-10.png · 6/7 | walk-side-7.png · 6 | temari-walk-v1.png · 0/1 |
| tenten | walk-cardinal-2.png · 8/9 | walk-side-7.png · 4 | tenten-walk-v1.png · 0/1 |
| pain | walk-cardinal-12.png · 2/3 | walk-side-10.png · 0 | pain-walk-v1.png · 0/1 |
| tobirama | walk-cardinal-8.png · 8/9 | walk-side-5.png · 7 | tobirama-walk-v1.png · 0/1 |
| kankuro | walk-cardinal-2.png · 6/7 | walk-side-8.png · 5 | kankuro-1-walk-v1.png · 0/1 |
| guy | walk-cardinal-9.png · 4/5 | walk-side-3.png · 4 | guy-walk-v1.png · 0/1 |
| kushina | walk-cardinal-12.png · 0/1 | walk-side-4.png · 5 | kushina-walk-v1.png · 0/1 |
| asuma | walk-cardinal-3.png · 8/9 | walk-side-8.png · 0 | asuma-motion-v1.png · 0/1 |
| hiruzen | hiruzen-roster-v1.png · 0/1 | walk-side-13.png · 0 | hiruzen-directional-v2.png · 0/1 |
| raikage-terceiro | raikage-terceiro-roster-v1.png · 0/1 | walk-side-11.png · 0 | raikage-terceiro-directional-v2.png · 0/1 |
| raikage-quarto | raikage-quarto-roster-v1.png · 0/1 | walk-side-11.png · 1 | raikage-quarto-directional-v2.png · 0/1 |
| killer-b | killer-b-roster-v1.png · 0/1 | walk-side-11.png · 2 | killer-b-directional-v2.png · 0/1 |
| onoki | onoki-roster-v1.png · 0/1 | walk-side-11.png · 3 | onoki-directional-v2.png · 0/1 |
| ao | ao-roster-v1.png · 0/1 | walk-side-11.png · 7 | ao-directional-v2.png · 0/1 |
| rasa | rasa-roster-v1.png · 0/1 | walk-side-11.png · 4 | rasa-directional-v2.png · 0/1 |
| hanzo | hanzo-chibi-v3.png · 0/1 | hanzo-chibi-run-v1.png · 2 | hanzo-chibi-run-v1.png · 3/4 |
| mei | mei-roster-v1.png · 0/1 | walk-side-11.png · 5 | mei-directional-v2.png · 0/1 |
| gengetsu | gengetsu-chibi-v3.png · 0/1 | gengetsu-chibi-run-v1.png · 2 | gengetsu-chibi-run-v1.png · 3/4 |
| choji | choji-roster-v1.png · 0/1 | sakumo-choji-lateral-v1.png · 1 | choji-directional-v2.png · 0/1 |
| kiba | kiba-roster-v1.png · 0/1 | walk-side-12.png · 0 | kiba-directional-v2.png · 0/1 |
| shino | shino-roster-v1.png · 0/1 | walk-side-12.png · 2 | shino-directional-v2.png · 0/1 |
| ino | ino-roster-v1.png · 0/1 | walk-side-12.png · 4 | ino-directional-v2.png · 0/1 |
| kurenai | kurenai-roster-v1.png · 0/1 | walk-side-12.png · 6 | kurenai-directional-v2.png · 0/1 |
| iruka | iruka-roster-v1.png · 0/1 | walk-side-8.png · 1 | iruka-directional-v2.png · 0/1 |
| sai | sai-roster-v1.png · 0/1 | walk-side-10.png · 6 | sai-directional-v2.png · 0/1 |
| yamato | yamato-roster-v1.png · 0/1 | walk-side-10.png · 7 | yamato-directional-v2.png · 0/1 |
| shisui | shisui-roster-v1.png · 0/1 | walk-side-10.png · 5 | shisui-directional-v2.png · 0/1 |
| obito | obito-roster-v1.png · 0/1 | walk-side-10.png · 2 | obito-directional-v2.png · 0/1 |
| hiashi | hiashi-roster-v1.png · 0/1 | walk-side-13.png · 1 | hiashi-directional-v2.png · 0/1 |
| hanabi | hanabi-roster-v1.png · 0/1 | walk-side-13.png · 2 | hanabi-directional-v2.png · 0/1 |
| kisame | kisame-roster-v1.png · 0/1 | walk-side-6.png · 6 | kisame-directional-v2.png · 0/1 |
| zabuza | walk-cardinal-1.png · 6/7 | walk-side-2.png · 5 | zabuza-directional-v2.png · 0/1 |
| suigetsu | suigetsu-roster-v1.png · 0/1 | walk-side-9.png · 7 | suigetsu-directional-v2.png · 0/1 |
| mangetsu | mangetsu-roster-v1.png · 0/1 | walk-side-13.png · 5 | mangetsu-directional-v2.png · 0/1 |
| karin | karin-roster-v1.png · 0/1 | walk-side-12.png · 7 | karin-directional-v2.png · 0/1 |
| nagato | nagato-chibi-v3.png · 0/1 | nagato-chibi-run-v1.png · 2 | nagato-chibi-run-v1.png · 3/4 |
| sasori | sasori-chibi-v3.png · 0/1 | sasori-chibi-run-v1.png · 2 | sasori-chibi-run-v1.png · 3/4 |
| haku | haku-chibi-v3.png · 0/1 | haku-chibi-run-v1.png · 2 | haku-chibi-run-v1.png · 3/4 |
| chiriku | chiriku-roster-v1.png · 0/1 | walk-side-13.png · 4 | chiriku-directional-v2.png · 0/1 |
| sakumo | sakumo-chibi-v3.png · 0/1 | sakumo-chibi-run-v1.png · 2 | sakumo-chibi-run-v1.png · 3/4 |
| deidara | deidara-roster-v1.png · 0/1 | walk-side-6.png · 0 | deidara-directional-v2.png · 0/1 |
| hidan | hidan-roster-v1.png · 0/1 | walk-side-6.png · 1 | hidan-directional-v2.png · 0/1 |
| kakuzu | kakuzu-roster-v1.png · 0/1 | walk-side-6.png · 2 | kakuzu-directional-v2.png · 0/1 |
| konan | konan-roster-v1.png · 0/1 | walk-side-6.png · 3 | konan-directional-v2.png · 0/1 |
| zetsu | zetsu-roster-v1.png · 0/1 | walk-side-6.png · 4 | zetsu-directional-v2.png · 0/1 |
| jugo | jugo-roster-v1.png · 0/1 | walk-side-9.png · 6 | jugo-directional-v2.png · 0/1 |
| kabuto | kabuto-roster-v1.png · 0/1 | walk-side-9.png · 3 | kabuto-directional-v2.png · 0/1 |
| kimimaro | kimimaro-roster-v1.png · 0/1 | walk-side-9.png · 5 | kimimaro-directional-v2.png · 0/1 |
| jirobo | jirobo-roster-v1.png · 0/1 | walk-side-13.png · 6 | jirobo-directional-v2.png · 0/1 |
| kidomaru | kidomaru-roster-v1.png · 0/1 | walk-side-13.png · 7 | kidomaru-directional-v2.png · 0/1 |
| tayuya | tayuya-roster-v1.png · 0/1 | walk-side-14.png · 0 | tayuya-directional-v2.png · 0/1 |
| sakon-ukon | sakon-ukon-roster-v1.png · 0/1 | walk-side-14.png · 1 | sakon-ukon-directional-v2.png · 0/1 |
| dosu | dosu-roster-v1.png · 0/1 | walk-side-14.png · 2 | dosu-directional-v2.png · 0/1 |
| zaku | zaku-roster-v1.png · 0/1 | walk-side-14.png · 3 | zaku-directional-v2.png · 0/1 |
| kin | kin-roster-v1.png · 0/1 | walk-side-14.png · 4 | kin-directional-v2.png · 0/1 |
| juzo | juzo-chibi-v3.png · 0/1 | juzo-chibi-run-v1.png · 2 | juzo-chibi-run-v1.png · 3/4 |
| naruto-genin | walk-cardinal-4.png · 0/1 | naruto-classic-cardinal-v2.png · 1 | naruto-classico-motion-v1.png · 0/1 |
| naruto-shippuden | walk-cardinal-4.png · 2/3 | naruto-classic-cardinal-v2.png · 3 | naruto-shippuden-motion-v1.png · 0/1 |
| naruto-kyuubi | walk-cardinal-4.png · 4/5 | naruto-classic-cardinal-v2.png · 5 | naruto-kyuubi-motion-v1.png · 0/1 |
| sasuke-shippuden | walk-cardinal-5.png · 4/5 | walk-side-1.png · 4 | sasuke-shippuden-motion-v1.png · 0/1 |
| sasuke-rinnegan | walk-cardinal-5.png · 6/7 | walk-side-1.png · 5 | sasuke-rinnegan-motion-v1.png · 0/1 |
| sakura-shippuden | walk-cardinal-4.png · 6/7 | walk-side-1.png · 7 | sakura-shippuden-motion-v1.png · 0/1 |
| sakura-byakugou | walk-cardinal-4.png · 8/9 | walk-side-2.png · 0 | sakura-byakugou-motion-v1.png · 0/1 |
| gaara-kazekage | walk-cardinal-5.png · 0/1 | walk-side-1.png · 1 | gaara-15-motion-v3.png · 0/1 |
| gaara-alianca | walk-cardinal-5.png · 2/3 | walk-side-1.png · 2 | gaara-30-motion-v3.png · 0/1 |
| madara-rinnegan | walk-cardinal-6.png · 2/3 | walk-side-4.png · 1 | madara-15-walk-v1.png · 0/1 |
| madara-seis-caminhos | walk-cardinal-6.png · 4/5 | walk-side-4.png · 2 | madara-walk-v1.png · 2/3 |
| hashirama-sabio | walk-cardinal-6.png · 8/9 | walk-side-4.png · 4 | hashirama-20-walk-v1.png · 0/1 |
| kakashi-hokage | walk-cardinal-3.png · 2/3 | walk-side-2.png · 2 | kakashi-walk-v1.png · 2/3 |
| itachi-akatsuki | walk-cardinal-3.png · 6/7 | walk-side-2.png · 4 | itachi-walk-v1.png · 2/3 |
| minato-hokage | walk-cardinal-7.png · 2/3 | walk-side-5.png · 1 | minato-walk-v1.png · 2/3 |
| tsunade-hokage | walk-cardinal-7.png · 6/7 | walk-side-5.png · 3 | tsunade-walk-v1.png · 2/3 |
| tsunade-byakugou | walk-cardinal-7.png · 8/9 | walk-side-5.png · 4 | tsunade-walk-v1.png · 4/5 |
| jiraiya-sabio | walk-cardinal-8.png · 2/3 | walk-side-5.png · 6 | jiraiya-walk-v1.png · 2/3 |
| orochimaru-som | walk-cardinal-8.png · 6/7 | walk-side-9.png · 1 | orochimaru-15-walk-v1.png · 0/1 |
| lee-shippuden | walk-cardinal-9.png · 0/1 | walk-side-3.png · 3 | lee-walk-v1.png · 2/3 |
| lee-portoes | walk-cardinal-9.png · 2/3 | walk-side-14.png · 5 | lee-walk-v1.png · 4/5 |
| neji-jonin | walk-cardinal-10.png · 0/1 | walk-side-7.png · 3 | neji-walk-v1.png · 2/3 |
| hinata-shippuden | walk-cardinal-10.png · 2/3 | walk-side-7.png · 1 | hinata-walk-v1.png · 2/3 |
| hinata-leoes | walk-cardinal-10.png · 4/5 | walk-side-7.png · 2 | hinata-walk-v1.png · 4/5 |
| shikamaru-estrategista | walk-cardinal-11.png · 6/7 | walk-side-8.png · 3 | shikamaru-15-walk-v1.png · 0/1 |
| shikamaru-conselheiro | walk-cardinal-11.png · 8/9 | walk-side-8.png · 4 | shikamaru-walk-v1.png · 2/3 |
| temari-shippuden | walk-cardinal-10.png · 8/9 | walk-side-7.png · 7 | temari-15-walk-v1.png · 0/1 |
| tenten-shippuden | walk-cardinal-11.png · 0/1 | walk-side-7.png · 5 | tenten-walk-v1.png · 2/3 |
| kankuro-shippuden | walk-cardinal-11.png · 2/3 | walk-side-8.png · 6 | kankuro-15-walk-v1.png · 0/1 |
| kankuro-alianca | walk-cardinal-11.png · 4/5 | walk-side-8.png · 7 | kankuro-30-walk-v1.png · 0/1 |
| guy-sexto-portao | walk-cardinal-9.png · 6/7 | walk-side-14.png · 6 | guy-walk-v1.png · 2/3 |
| guy-setimo-portao | walk-cardinal-9.png · 8/9 | walk-side-14.png · 7 | guy-walk-v1.png · 4/5 |
| naruto-hokage | naruto-hokage-roster-v1.png · 0/1 | walk-side-3.png · 1 | naruto-hokage-directional-v2.png · 0/1 |
| kabuto-sabio | kabuto-sabio-roster-v1.png · 0/1 | walk-side-9.png · 4 | kabuto-sabio-directional-v2.png · 0/1 |
| orochimaru-akatsuki | orochimaru-akatsuki-chibi-v3.png · 0/1 | orochimaru-akatsuki-chibi-run-v1.png · 2 | orochimaru-akatsuki-chibi-run-v1.png · 3/4 |
| choji-guerra | choji-guerra-roster-v1.png · 0/1 | walk-side-3.png · 0 | choji-guerra-directional-v2.png · 0/1 |
| kiba-shippuden | kiba-shippuden-roster-v1.png · 0/1 | walk-side-12.png · 1 | kiba-shippuden-directional-v2.png · 0/1 |
| shino-shippuden | shino-shippuden-roster-v1.png · 0/1 | walk-side-12.png · 3 | shino-shippuden-directional-v2.png · 0/1 |
| ino-guerra | ino-guerra-roster-v1.png · 0/1 | walk-side-12.png · 5 | ino-guerra-directional-v2.png · 0/1 |
| tobi-akatsuki | tobi-akatsuki-roster-v1.png · 0/1 | walk-side-10.png · 3 | tobi-akatsuki-directional-v2.png · 0/1 |
| obito-guerra | obito-guerra-roster-v1.png · 0/1 | walk-side-10.png · 4 | obito-guerra-directional-v2.png · 0/1 |
| hanabi-adulta | hanabi-adulta-roster-v1.png · 0/1 | walk-side-13.png · 3 | hanabi-adulta-directional-v2.png · 0/1 |


## Selos de mão · 04/12/2026

Inspeção offline dos recortes de ação de frente e de costas das 117 versões. O controlador escolhe a folha dedicada pela família e pela forma. Guardiões e Mega Elites iniciam a pose junto da preparação do golpe, com a duração visual ajustada à velocidade de conjuração.

| Origem da pose | Versões | Cobertura |
| --- | ---: | --- |
| Atlas dedicado de conjuração ou execução | 111 | Todas as formas fora do grupo de Taijutsu abaixo. Cada forma tem folha própria para pelo menos uma técnica. |
| Folhas de Taijutsu | 6 | Três versões de Lee e três de Guy. Usam soco e chute. |

A lógica dos doze selos existe em `handSeals.ts`. Os nomes ainda não selecionam os desenhos de cada posição das mãos durante a partida. A fila de arte precisa consolidar as poses específicas dos conjuradores restantes, sem substituir preparos como a palma de Gaara ou os golpes de Taijutsu por um selo genérico.

Em 08/12/2026 foram adicionadas sete folhas com células de 104 px em uma grade 4×2. A primeira fileira mostra a conjuração de frente em três quartos, e a segunda, de costas em três quartos. As folhas foram conferidas offline. A duração em cena acompanha o preparo já atribuído à técnica.

O segundo lote mantém a grade 4×2 e acrescenta oito folhas. Haku usa uma mão nos Senbon de Gelo e as duas nos Espelhos. Gaara abre a palma e fecha o punho nas técnicas de aprisionamento e compressão da areia, mantendo a cabaça presa às costas por versão. Itachi prepara o Katon de acordo com o figurino ANBU ou Akatsuki. Kakashi Jōnin usa o preparo em Suiton e Doton. Os quadros condensam os gestos para a duração do preparo no jogo. [Selos de Haku e Suiton](https://naruto.fandom.com/wiki/Hand_Seal) · [Espelhos de Gelo](https://naruto.fandom.com/wiki/Demonic_Mirroring_Ice_Crystals) · [Gestos de Gaara](https://naruto.fandom.com/wiki/Gaara) · [Fênix de Fogo](https://naruto.fandom.com/wiki/Fire_Release%3A_Phoenix_Sage_Fire_Technique).

O terceiro lote acrescenta 32 quadros nas folhas `jiraiya-1-casting-v1.png`, `orochimaru-1-casting-v1.png`, `kabuto-1-casting-v1.png` e `shikamaru-1-casting-v1.png`. Os novos gestos aparecem nas invocações, no Templo do Nirvana e nas técnicas de sombra previstas para cada forma. [Elenco e referências](../21-ELASTAO-DE-HEROIS.md#conjuração-de-quatro-shinobis-do-clássico).

O quarto lote acrescenta 32 quadros em `ino-1-casting-v1.png`, `kurenai-1-casting-v1.png`, `temari-1-casting-v1.png` e `kankuro-1-casting-v1.png`. A base dos pés de Temari usa o pivô horizontal em 32 px numa célula de 104 px. O controlador espelha esse pivô junto com a folha. [Elenco e referências](../21-ELASTAO-DE-HEROIS.md#ino-kurenai-e-irmãos-da-areia).

O quinto lote acrescenta 32 quadros em `shino-1-casting-v1.png`, `dosu-1-casting-v1.png`, `zaku-1-casting-v1.png` e `kin-1-casting-v1.png`. O centro dos pés fica a até 1 px do centro de cada célula, mesmo na extensão das mãos e do amplificador. [Elenco e referências](../21-ELASTAO-DE-HEROIS.md#shino-e-o-trio-do-som).

O sexto lote acrescenta 32 quadros em `tenten-1-casting-v1.png`, `choji-1-casting-v1.png`, `kiba-1-casting-v1.png` e `iruka-1-casting-v1.png`. O pivô de Kiba fica no x = 39 px, com desvio de até 0,5 px entre as poses. O controlador espelha esse ponto com a arte e restaura o pivô de corrida ao sair da conjuração. [Elenco e referências](../21-ELASTAO-DE-HEROIS.md#tenten-chōji-kiba-e-iruka).

O sétimo lote acrescenta 32 quadros em `neji-1-casting-v1.png`, `hinata-1-casting-v1.png`, `hanabi-1-casting-v1.png` e `hiashi-1-casting-v1.png`. As palmas de ataque, a guarda e o preparo de rotação usam o mesmo ponto de apoio em cada vista. [Elenco e referências](../21-ELASTAO-DE-HEROIS.md#clã-hyūga).

O oitavo lote acrescenta 24 quadros em `sakura-1-casting-v1.png`, `asuma-1-casting-v1.png` e `asuma-1-ash-v1.png`. Sakura Genin ganha o soco e Asuma troca de folha entre lâminas e cinzas. As 36 formas da primeira temporada têm folha própria de técnica ou Taijutsu. [Elenco e referências](../21-ELASTAO-DE-HEROIS.md#sakura-genin-e-asuma).

O nono lote acrescenta 40 quadros em `sakura-15-casting-v1.png`, `sakura-30-casting-v1.png`, `sakura-30-impact-v1.png`, `tsunade-1-casting-v1.png` e `tsunade-30-casting-v1.png`. O soco e a invocação seguem o eixo dos pés, inclusive quando a mão encosta no chão. [Elenco e referências](../21-ELASTAO-DE-HEROIS.md#sakura-e-tsunade).

O décimo lote acrescenta 56 quadros em `sasuke-15-casting-v1.png`, `sasuke-15-sword-v1.png`, `sasuke-30-casting-v1.png`, `sasuke-30-eye-v1.png`, `kakashi-25-casting-v1.png`, `kakashi-30-casting-v1.png` e `kakashi-30-raikiri-v1.png`. As duas vistas mantêm o ponto de apoio na preparação ocular, no manejo da espada e no lançamento de raios. [Elenco e referências](../21-ELASTAO-DE-HEROIS.md#sasuke-e-kakashi).

O Sasuke da Quarta Guerra troca as folhas anteriores da forma Rinnegan pelo conjunto `sasuke-guerra-*`. O retrato é compartilhado entre seleção e ficha. A corrida usa 32 quadros em oito vistas, com perfil e diagonais próprios dos dois lados. Golpes, Chidori de Indra e foco ocular têm quatro etapas em cada uma das quatro vistas, preservando a posição dos olhos. A folha de pulo e dash tem 16 quadros de frente e costas, espelhados para o outro lado. A derrota tem oito quadros.

As três formas de Madara e Hashirama Sábio receberam 32 quadros de conjuração nas folhas `madara-1-casting-v1.png`, `madara-15-casting-v1.png`, `madara-30-casting-v1.png` e `hashirama-20-casting-v1.png`. Cada folha tem quatro etapas de frente e quatro de costas. [Elenco e referências](../21-ELASTAO-DE-HEROIS.md#madara-e-hashirama-sábio).

O lote seguinte acrescenta 48 quadros em `minato-1-casting-v1.png`, `jiraiya-20-casting-v1.png`, `jiraiya-20-sage-v1.png`, `orochimaru-15-casting-v1.png`, `kabuto-30-casting-v1.png` e `kabuto-30-ox-v1.png`. As quatro etapas por vista incluem a soltura da kunai, o canto dos sapos, a concentração de energia natural, o contato das duas palmas com o solo, a soltura de Hakugeki e o selo do Boi. [Elenco e referências](../21-ELASTAO-DE-HEROIS.md#minato-jōnin-jiraiya-sábio-orochimaru-do-som-e-kabuto-sábio).

O lote das evoluções da Folha e da Areia acrescenta 160 quadros. A folha de Temari tem o último quadro ancorado pelos pés mesmo com a borda do leque abaixo da sola. Neji Jōnin e Shikamaru Estrategista têm dois atlas, com as alternativas `neji-15-palm-v1.png` e `shikamaru-15-bird-v1.png`. A inspeção offline dos três atlas de corrida de Gaara confirma a cabaça nos oito quadros de frente e de costas por versão. [Elenco e referências](../21-ELASTAO-DE-HEROIS.md#evoluções-dos-times-da-folha-e-da-areia).

As folhas das últimas 34 versões somam 272 quadros. O cadastro `CASTING_FORMS` indica a disponibilidade para a Ultimate e `CASTING_TECHNIQUES` associa cada folha às técnicas com o gesto correspondente. Na primeira revisão, cada forma fica coberta por pelo menos uma técnica. A animação das demais ainda pode usar os quadros do atlas de ação. [Elenco e referências](../21-ELASTAO-DE-HEROIS.md#akatsuki-kages-e-demais-shinobis).

### Revisão por técnica

A conferência no renderizador de combate identificou o Habanero Sangrento preso à última vista usada pela animação. O preparo escolhe a vista ao começar o gesto, usando a posição relativa da câmera. A mudança de vista foi confirmada nos dois lados. Os 13 usos foram exercitados em combate e retomaram a corrida após o gesto.

Em 17/12 a revisão dos últimos 115 usos acrescentou 13 folhas e 104 quadros. Os 102 usos da ação da versão são 55 de Kunai Tática e 47 de Shuriken. O teste percorre cada uso pelos dois lados da câmera até a retomada da corrida.

Em 16/12/2026, `node scripts/audit-cast-poses.mjs` consultou os quatro espaços do kit e a Ultimate de cada uma das 117 versões. A opção `--json` emite uma entrada por versão e golpe. Técnicas compartilhadas contam uma vez por versão. A tabela descreve a escolha da pose do jogador parado. Efeitos de impacto, técnicas aprendidas fora do kit e transições em partida exigem conferência separada.

| Grupo | Gesto principal | Gesto alternativo | Taijutsu | Ação da versão | Nova por técnica | Reaproveitada | Folha de Ultimate | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Técnicas do kit | 152 | 15 | 26 | 102 | 106 | 67 | 0 | 468 |
| Ultimates | 101 | 0 | 7 | 0 | 0 | 0 | 9 | 117 |

Os arquivos `{família}-{nível}-ultimate-v1.png` em `public/assets/shinobi-motion` têm quatro colunas e duas linhas. A primeira linha mostra o ator em três quartos de frente e a segunda de costas. A tabela de técnicas permite reutilizar a pose de uma Ultimate sem disparar a Ultimate.

| Versão | Ação |
|---|---|
| Sasuke Genin | Leva a mão ao pescoço e se abaixa com a marca do selo |
| Kakashi Jōnin | Ergue a bandana para o Kamui |
| Itachi ANBU | Aponta e concentra o olhar |
| Itachi Akatsuki | Conduz a lâmina de Totsuka |
| Zabuza | Abaixa a guarda e avança na névoa |
| Kabuto | Ajusta os óculos e corta com a mão revestida de chakra |
| Naruto Genin | Assume a postura da raposa |
| Naruto Shippuden | Eleva e lança o Rasenshuriken |
| Naruto Kyūbi | Forma a esfera escura com pás douradas e a lança |

Os 275 espaços compartilham 101 nomes. `castMotion.ts` controla a duração relativa de cada desenho por grupo. Os acentos de lançamento em `particleFx.ts` respeitam a qualidade e a tecla H. A auditoria em JSON expõe o campo `style` para cada um desses espaços.

Em `techniqueSheets.ts`, 30 folhas novas cobrem 36 usos. Outros 24 retomam 19 folhas já disponíveis na mesma forma. Dos 215 que preservam a ação da versão, 102 são Kunai Tática ou Shuriken. Para os demais, o ritmo e o efeito distinguem a execução. Reavaliar em partida onde ainda falta uma silhueta própria, principalmente giros de Kiba, Lariat e Liger Bomb. Nomes e associações de técnicas do jogo podem ser adaptações.

Critérios visuais aplicados nesta rodada

- Pain e Nagato recolhem a mão na [atração](https://naruto.fandom.com/wiki/Bansh%C5%8D_Ten%27in) e erguem o núcleo do [Chibaku Tensei](https://naruto.fandom.com/wiki/Chibaku_Tensei). Seis formas preparam e avançam com o [Rasengan](https://naruto.fandom.com/wiki/Rasengan).
- Neji alterna os quadrantes no [Kaiten](https://naruto.fandom.com/wiki/Eight_Trigrams_Palms_Revolving_Heaven). As palmas de Hinata, o [calcanhar de Tsunade](https://naruto-wiki.com/wiki/heavenly-foot-of-pain/) e o [gesto de Gengetsu](https://naruto-wiki.com/wiki/water-gun-technique/) precisam ser legíveis mesmo sem partículas.
- Conferir figurino, perfil do objeto e centro de apoio nos golpes de alcance lateral. Em Killer B, o cabelo visível entre faixa e gola permanece branco nos quatro quadros traseiros. O pivô de Hidan leva em conta os pés, excluindo a ponta da foice.

**PENDENTE DE VALIDAÇÃO E2E** para a composição final com câmera, escala, efeitos e horda.

A ação da versão inclui os arremessos de Kunai Tática e Shuriken. A categoria Taijutsu inclui os dois golpes de contato e a Ultimate de Sakura Academia, além das seis versões de Lee e Guy. O Kage Bunshin do Genin usa o selo de sua fileira e a versão de quem lançou para os clones.

Na célula de 104 px, os pivôs horizontais das folhas principais de Jūzō, Suigetsu, Terceiro e Quarto Raikage ficam em 36, 29, 45 e 46 px, respectivamente. O espelho inverte também o pivô. Os pés ficam na linha de 92 px, mesmo quando o acessório passa abaixo da sola.

#### Revisão dos 215 usos · 17/12/2026

Foram produzidos 424 quadros em 53 folhas para 57 usos. Outros 43 receberam um gesto existente da própria forma. Entre os 115 usos que mantêm a ação-base há 102 arremessos de Kunai Tática ou Shuriken, oito variações de arremesso e cinco ativações de aura. A auditoria JSON identifica personagem e técnica. O gesto do ator e os efeitos externos de projéteis, clones e invocações têm implementação separada.

O Furacão da Folha alterna chute alto e rasteira. O Liger Bomb mostra elevação e impacto com as duas mãos. A Dança da Camélia destaca a lâmina de osso. As associações de personagens aos kits seguem o catálogo do jogo. [Furacão da Folha](https://naruto.fandom.com/wiki/Leaf_Whirlwind) · [Liger Bomb](https://naruto-wiki.com/wiki/liger-bomb/) · [Dança da Camélia](https://naruto.fandom.com/wiki/Dance_of_the_Camellia).

O Terceiro Raikage estende um indicador no quadro de contato. A pedido do jogador, a mesma silhueta aparece no avanço do Quarto, inclusive no Lariat. A conferência da composição visual em missão permanece pendente.

## Derrota antes do selamento · 27/11/2026

Há **115 de 115 versões** com oito poses próprias em folhas 4×2. A queda passa pelo impacto, mão no peito, apoio dos joelhos e espera do selamento. O plano se orienta pela câmera em torno do ponto de apoio. A última célula aparece a 1,42 s e libera o E. [Padrão de criação](../../skills/criar-arte-shinobibonk/SKILL.md#derrota-e-selamento).

| Versão | Folha dedicada |
| --- | --- |
| Naruto Academia | `naruto-derrota-v1.png` |
| Gaara Genin | `gaara-derrota-v1.png` |
| Madara Armadura | `madara-derrota-v1.png` |
| Hashirama Hokage | `hashirama-derrota-v1.png` |
| Sasuke Genin | `sasuke-derrota-v1.png` |
| Sakura Genin | `sakura-derrota-v1.png` |
| Kakashi Jonin | `kakashi-derrota-v1.png` |
| Itachi ANBU | `itachi-derrota-v1.png` |
| Minato Jonin | `minato-derrota-v1.png` |
| Tsunade Sannin | `tsunade-derrota-v1.png` |
| Jiraiya Sannin | `jiraiya-derrota-v1.png` |
| Orochimaru Sannin | `orochimaru-derrota-v1.png` |
| Rock Lee Genin | `lee-derrota-v1.png` |
| Neji Genin | `neji-derrota-v1.png` |
| Hinata Genin | `hinata-derrota-v1.png` |
| Shikamaru Genin | `shikamaru-derrota-v1.png` |
| Temari Genin | `temari-derrota-v1.png` |
| Tenten Genin | `tenten-derrota-v1.png` |
| Pain | `pain-derrota-v1.png` |
| Tobirama | `tobirama-derrota-v1.png` |
| Kankuro Genin | `kankuro-derrota-v1.png` |
| Might Guy Jonin | `guy-derrota-v1.png` |
| Kushina | `kushina-derrota-v1.png` |
| Asuma | `asuma-derrota-v1.png` |
| Hiruzen Sarutobi Terceiro Hokage | `hiruzen-derrota-v1.png` |
| A Terceiro Raikage | `raikage-terceiro-derrota-v1.png` |
| A Quarto Raikage | `raikage-quarto-derrota-v1.png` |
| Killer B Jinchūriki | `killer-b-derrota-v1.png` |
| Ōnoki Terceiro Tsuchikage | `onoki-derrota-v1.png` |
| Ao Veterano da Névoa | `ao-derrota-v1.png` |
| Rasa Quarto Kazekage | `rasa-derrota-v1.png` |
| Hanzō Salamandra | `hanzo-derrota-v1.png` |
| Mei Terumī Quinta Mizukage | `mei-derrota-v1.png` |
| Gengetsu Hōzuki Segundo Mizukage | `gengetsu-derrota-v1.png` |
| Chōji Akimichi Genin | `choji-derrota-v1.png` |
| Kiba Inuzuka Genin | `kiba-derrota-v1.png` |
| Shino Aburame Genin | `shino-derrota-v1.png` |
| Ino Yamanaka Genin | `ino-derrota-v1.png` |
| Kurenai Yūhi Jōnin | `kurenai-derrota-v1.png` |
| Iruka Umino Chūnin | `iruka-derrota-v1.png` |
| Sai Time 7 | `sai-derrota-v1.png` |
| Yamato Capitão do Time 7 | `yamato-derrota-v1.png` |
| Shisui Uchiha Shunshin | `shisui-derrota-v1.png` |
| Obito Uchiha Genin | `obito-derrota-v1.png` |
| Hiashi Hyūga Chefe do Clã | `hiashi-derrota-v1.png` |
| Hanabi Hyūga Clássico | `hanabi-derrota-v1.png` |
| Kisame Hoshigaki Akatsuki | `kisame-derrota-v1.png` |
| Zabuza Momochi Espadachim da Névoa | `zabuza-derrota-v1.png` |
| Suigetsu Hōzuki Taka | `suigetsu-derrota-v1.png` |
| Mangetsu Hōzuki Espadachim da Névoa | `mangetsu-derrota-v1.png` |
| Karin Uzumaki Taka | `karin-derrota-v1.png` |
| Nagato Uzumaki Edo Tensei | `nagato-derrota-v1.png` |
| Sasori Akatsuki | `sasori-derrota-v1.png` |
| Haku Caçador da Névoa | `haku-derrota-v1.png` |
| Chiriku Templo do Fogo | `chiriku-derrota-v1.png` |
| Sakumo Hatake Canino Branco | `sakumo-derrota-v1.png` |
| Deidara Akatsuki | `deidara-derrota-v1.png` |
| Hidan Akatsuki | `hidan-derrota-v1.png` |
| Kakuzu Akatsuki | `kakuzu-derrota-v1.png` |
| Konan Akatsuki | `konan-derrota-v1.png` |
| Zetsu Akatsuki | `zetsu-derrota-v1.png` |
| Jūgo Taka | `jugo-derrota-v1.png` |
| Kabuto Yakushi Clássico | `kabuto-derrota-v1.png` |
| Kimimaro Clássico | `kimimaro-derrota-v1.png` |
| Jirōbō Quarteto do Som | `jirobo-derrota-v1.png` |
| Kidōmaru Quarteto do Som | `kidomaru-derrota-v1.png` |
| Tayuya Quarteto do Som | `tayuya-derrota-v1.png` |
| Sakon e Ukon Quarteto do Som | `sakon-ukon-derrota-v1.png` |
| Dosu Kinuta Trio do Som | `dosu-derrota-v1.png` |
| Zaku Abumi Trio do Som | `zaku-derrota-v1.png` |
| Kin Tsuchi Trio do Som | `kin-derrota-v1.png` |
| Jūzō Biwa Akatsuki | `juzo-derrota-v1.png` |
| Naruto Genin | `naruto-genin-derrota-v1.png` |
| Naruto Shippuden | `naruto-shippuden-derrota-v1.png` |
| Naruto Kyuubi | `naruto-kyuubi-derrota-v1.png` |
| Sasuke Shippuden | `sasuke-shippuden-derrota-v1.png` |
| Sasuke Rinnegan | `sasuke-rinnegan-derrota-v2.png` |
| Sakura Shippuden | `sakura-shippuden-derrota-v1.png` |
| Sakura Byakugou | `sakura-byakugou-derrota-v1.png` |
| Gaara Kazekage | `gaara-kazekage-derrota-v1.png` |
| Gaara Aliança | `gaara-alianca-derrota-v1.png` |
| Madara Rinnegan | `madara-rinnegan-derrota-v1.png` |
| Madara Seis Caminhos | `madara-seis-caminhos-derrota-v1.png` |
| Hashirama Sábio | `hashirama-sabio-derrota-v1.png` |
| Kakashi Hokage | `kakashi-hokage-derrota-v1.png` |
| Kakashi Dois Mangekyō | `kakashi-dms-derrota-v1.png` |
| Itachi Akatsuki | `itachi-akatsuki-derrota-v1.png` |
| Minato Hokage | `minato-hokage-derrota-v1.png` |
| Tsunade Hokage | `tsunade-hokage-derrota-v1.png` |
| Tsunade Byakugou | `tsunade-byakugou-derrota-v1.png` |
| Jiraiya Sábio | `jiraiya-sabio-derrota-v1.png` |
| Orochimaru Som | `orochimaru-som-derrota-v1.png` |
| Rock Lee Shippuden | `lee-shippuden-derrota-v1.png` |
| Rock Lee Portões | `lee-portoes-derrota-v1.png` |
| Neji Jonin | `neji-jonin-derrota-v1.png` |
| Hinata Shippuden | `hinata-shippuden-derrota-v1.png` |
| Hinata Leões | `hinata-leoes-derrota-v1.png` |
| Shikamaru Estrategista | `shikamaru-estrategista-derrota-v1.png` |
| Shikamaru Conselheiro | `shikamaru-conselheiro-derrota-v1.png` |
| Temari Shippuden | `temari-shippuden-derrota-v1.png` |
| Tenten Shippuden | `tenten-shippuden-derrota-v1.png` |
| Kankuro Shippuden | `kankuro-shippuden-derrota-v1.png` |
| Kankuro Aliança | `kankuro-alianca-derrota-v1.png` |
| Might Guy Sexto Portão | `guy-sexto-portao-derrota-v1.png` |
| Might Guy Sétimo Portão | `guy-setimo-portao-derrota-v1.png` |
| Naruto Sétimo Hokage | `naruto-hokage-derrota-v1.png` |
| Kabuto Yakushi Sábio do Dragão | `kabuto-sabio-derrota-v1.png` |
| Orochimaru Akatsuki | `orochimaru-akatsuki-derrota-v1.png` |
| Chōji Akimichi Quarta Guerra | `choji-guerra-derrota-v1.png` |
| Kiba Inuzuka Shippuden | `kiba-shippuden-derrota-v1.png` |
| Shino Aburame Shippuden | `shino-shippuden-derrota-v1.png` |
| Ino Yamanaka Quarta Guerra | `ino-guerra-derrota-v1.png` |
| Obito Uchiha Tobi · Akatsuki | `tobi-akatsuki-derrota-v1.png` |
| Obito Uchiha Máscara Branca | `obito-guerra-derrota-v1.png` |
| Hanabi Hyūga Adulta | `hanabi-adulta-derrota-v1.png` |

A conferência visual em partida continua pendente.
