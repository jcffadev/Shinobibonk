# Ranking e clãs

## Estado atual

O hub mostra os cinco primeiros e a colocação pessoal. A tela completa exibe até 100 perfis ou clãs. O placar geral soma o melhor resultado de cada região em abates. Os filtros de região, dificuldade e shinobi são aplicados antes de escolher os recordes. A temporada local dura 28 dias, a partir de 01/11/2026 às 00h de Brasília. Essas datas são configuração do protótipo.

A ficha mostra os totais do perfil, a última build usada por versão de shinobi e as 30 missões recentes. O final da missão grava técnicas, pílulas, itens, ajudantes e métricas. A migração importa uma vez o histórico que já existia para o perfil ativo. Registros antigos ficam com as métricas disponíveis e sem build. O identificador da conta local é preservado quando o convidado cria login.

A sigla de um clã é única. Um perfil pode criar um clã, entrar num existente ou sair. A pontuação soma os recordes de temporada dos membros atuais. Quando o líder sai, o primeiro membro restante assume. O último a sair encerra o clã. Reset de conta remove a ficha, os recordes e o vínculo de clã do perfil ativo.

A base compartilhada entre perfis do mesmo navegador fica em `shinobibonk.league.v1`. E-mail e verificador da senha continuam no cadastro de origem. O resumo de fim de missão mantém o ranking pessoal de região e dificuldade. Validação em partida segue pendente.

## Publicação online

A função Netlify usa a migração em supabase/migrations e registra partidas solo clássicas no PostgreSQL com a conta autenticada. A temporada, o Top 100, a posição pessoal além do Top 100, o histórico, as builds, os clãs e o avatar são calculados com os dados aceitos. O cartão na partida mostra os abates, a sequência de quatro segundos e a projeção atualizada a cada cinco segundos. A posição confirmada só muda com resultados aceitos.

1. Aplique a migração SQL no projeto PostgreSQL com Supabase Auth.
2. Configure o domínio oficial HTTPS e a confirmação de e-mail no Auth. No modelo de e-mail use {{ .SiteURL }}/.netlify/functions/ranking?confirm={{ .TokenHash }} para a confirmação do lado da função.
3. Configure VITE_RANKING_ONLINE=1 no escopo de build do Netlify. Defina RANK_SUPABASE_URL, RANK_SUPABASE_KEY (chave publicável do provedor), RANK_PUBLIC_ORIGIN (origem HTTPS exata) e RANK_SESSION_SECRET (32 bytes aleatórios em hexadecimal) no escopo da função.
4. Faça deploy e teste criação de conta, avatar, término de missão e filtros com uma conta de teste antes de anunciar o placar.

As tabelas ficam em esquema privado. As operações públicas acessam somente funções concedidas por papel. A sessão fica num cookie autenticado e cifrado, HttpOnly, Secure e SameSite=Lax. A resposta pública traz apelido, avatar e dados de partida. E-mail, tokens e configuração do provedor ficam fora das fichas e do bundle.

O servidor confere conta, identificação da partida, campos e plausibilidade, preserva idempotência e separa registros em revisão. A integridade competitiva depende de simulação autoritativa ou replay verificável. O sistema ainda recebe as métricas do cliente. A interface oferece os filtros de modo e equipe, que receberão dados quando os modos correspondentes tiverem integração. O modo solo clássico funciona para submissão. Credenciais e progresso do cadastro local permanecem no dispositivo.

O instalador Windows depende da distribuição final. Código, assets e parâmetros executados no dispositivo são inspecionáveis. Parâmetros reservados e cálculo autoritativo precisam residir no servidor para preservar confidencialidade. Ainda não há instalador nem ambiente de produção divulgado nesta rodada.


## Validação local e resultados competitivos · 24/11/2026

Em 19/12/2026, o build com o ranking online habilitado compilou e o teste de integração da função passou novamente com provedor simulado. A validação da migração em um PostgreSQL hospedado, da confirmação por e-mail e da classificação competitiva continua pendente.

O teste em Node chama a função Netlify com requisições HTTP e um provedor simulado. Cobre cadastro, confirmação, cookie de sessão, recusa de início sem conta, envio de fim de partida e retorno da posição pessoal fora do Top 100. A migração PostgreSQL e a configuração implantada ainda exigem um teste de integração.

Antes de abrir o ranking competitivo de equipes, o servidor deve conferir a partida executada. A proposta é seguir estes passos.

1. No início, vincular o ticket à temporada, à versão das regras, à configuração inicial da build e aos IDs autenticados da equipe. O servidor escolhe a semente.
2. Fixar um passo de simulação, separar o estado competitivo da renderização e gravar entradas e escolhas em ordem. Para coop, registrar o participante de cada escolha e aplicar a mesma ordem em caso de empate no tick.
3. Validar em processo isolado com limite de tamanho e duração. Recalcular abates, tempo, nível, ondas, vitória e build final com as regras da versão. Promover apenas resultados recalculados para o placar oficial. Repetir um envio deve recuperar o resultado do mesmo ticket.
4. Manter placares provisórios e confirmados identificados. Exibir a projeção durante a partida e a classificação calculada pelo servidor depois da verificação. Salvar o motivo e métricas mínimas de rejeição sem guardar credenciais ou dados de sessão.

## Homologação do ranking

Use os projetos de teste de Netlify e Supabase, com origem HTTPS própria. Aplique as duas migrações de `supabase/migrations` no Supabase de teste. Revise o alvo do CLI antes de aplicar. Em Supabase Auth, use a origem de teste como Site URL e configure o template de confirmação com `{{ .SiteURL }}/.netlify/functions/ranking?confirm={{ .TokenHash }}`. A conta QA deve ter apelido com prefixo `QA_` e uma caixa de e-mail acessível para confirmar a criação.

No projeto de teste do Netlify, ative `VITE_RANKING_ONLINE=1` no escopo Builds. Ative também `VITE_RANKING_TEAMS=1` para visualizar os placares cooperativos após a migração de equipes. Use a origem do próprio site como `RANK_PUBLIC_ORIGIN` e configure `RANK_SUPABASE_URL`, `RANK_SUPABASE_KEY` e `RANK_SESSION_SECRET` em Functions. Use a chave publicável para a função Netlify. A credencial do verificador de equipes pertence a um serviço distinto. [Escopos no Netlify](https://docs.netlify.com/api-and-cli-guides/cli-guides/get-started-with-cli/#manage-environment-variables) [Configuração do Supabase Auth](https://supabase.com/docs/guides/auth/redirect-urls)

Rode `node scripts/smoke-ranking-hosted.mjs` com `RANK_QA_ORIGIN`. Essa etapa verifica placar público, origem e recusa de início sem conta. Para usar a conta de teste, configure `RANK_QA_ALIAS`, `RANK_QA_EMAIL` e `RANK_QA_PASSWORD` no ambiente local da execução. Para testar a confirmação do e-mail no mesmo fluxo, use `RANK_QA_CONFIRM_URL` no lugar do e-mail e da senha. O roteiro verifica avatar, projeção, submissão, reenvio, colocação e ficha. Ele grava uma partida de teste no ambiente indicado.

**Verificação local.** `node --test tests/ranking-postgres.test.mjs tests/ranking-endpoint.test.mjs` roda as migrações em PostgreSQL WASM e testa a camada HTTP com provedor simulado. Isso cobre a consulta real das tabelas, mas o e-mail e a infraestrutura remota exigem o ambiente hospedado.

## Placar cooperativo

O resultado verificado é persistido pelo serviço que possui o papel de serviço do banco. Uma equipe é identificada pelo conjunto dos integrantes e cada partida por um UUID. Um reenvio do mesmo resultado é idempotente e uma divergência é recusada. O placar soma o melhor resultado da equipe em cada região e ranqueia por tamanho da equipe. Cada filtro mostra até 100 equipes. A classificação pessoal considera a melhor equipe do jogador e pode ficar abaixo do Top 100.

A UI usa `sb_rank_team_board`. Somente o serviço confiável pode executar `sb_rank_record_verified_team`. O serviço cooperativo apura os resultados da Defesa da Vila da Folha e publica as partidas elegíveis por essa função. Consulte a [configuração de homologação](COOPERATIVO.md). O teste em ambiente hospedado permanece pendente.

## Instalador Windows

Em `desktop/`, rode `npm ci` e defina `SHINOBI_DESKTOP_ORIGIN` para a origem HTTPS do jogo. O comando `npm run build -- --teste` gera o setup interno por usuário em `desktop/dist/teste`. O comando `npm run build` prepara o setup de distribuição com Authenticode obrigatório. Configure a assinatura pelo ambiente de build. O instalador interno e o público mantêm diretórios de dados separados. [Assinatura do instalador](https://www.electron.build/docs/features/code-signing/code-signing-win/)

O cliente Electron abre a origem configurada com sandbox, sem integração Node no conteúdo remoto. O pacote de aplicação contém o carregador e seus metadados. O jogo é entregue pelo site e seus assets e parâmetros executados no cliente continuam inspecionáveis. A confidencialidade de regras depende de executá-las no servidor. [Segurança do Electron](https://www.electronjs.org/docs/latest/tutorial/security/)


## Teste integrado da dupla

O teste local usa o endpoint de login e o adaptador reais com Auth simulado. As duas sessões entram na sala por código e o placar de equipes recebe o resultado calculado pelo servidor. A gravação é executada pelas funções das migrações em PostgreSQL local. A verificação hospedada exige o projeto de teste, as variáveis de ambiente e duas contas QA. Consulte o [roteiro](COOPERATIVO.md#teste-manual-e-automatizado).


## Supabase de homologação configurado

A homologação com o Supabase hospedado passou pelo login real de duas contas QA, confirmação por link gerado, envio idempotente da run solo e gravação de 37 abates para a dupla. O envio de e-mail para endereços externos exige um SMTP próprio. O [publicador manual](COOPERATIVO.md#publicar-a-prévia-com-login-e-ranking) fornece as variáveis apenas ao deploy de prévia, sem registrá-las no repositório.
