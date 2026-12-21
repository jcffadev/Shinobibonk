# Cooperativo

## Jogar localmente

Execute `pnpm dev` e abra o jogo em sessões separadas. Em **Cooperativo**, o anfitrião escolhe a lotação e cria a sala. Os convidados entram com o código de seis caracteres. A partida pode começar com a sala cheia. A missão Defesa da Vila da Folha tem três ondas e um Guardião, três personagens iniciais, movimento com as teclas configuradas, dash, ataque automático e especial. O servidor sincroniza posições, vida, ondas e abates. Desconectar torna o resultado casual. Salas são voláteis e a partida em curso não aceita novos participantes.

## Publicação manual no Netlify

A pasta principal já inclui `netlify.toml` e `netlify/server/index.mjs`. O build usa Node 24 e habilita o menu Cooperativo. A rota `/coop/socket` é atendida pelo servidor de salas, com uma instância para manter as salas em memória. O Netlify precisa ter suporte a Netlify Server. [Netlify Server](https://docs.netlify.com/build/server/get-started/) [WebSockets](https://docs.netlify.com/build/server/real-time/)

Para publicar quando quiser, abra um terminal na pasta principal. Use a CLI autenticada, com build habilitado. O envio manual de uma pasta por arrastar e soltar publica os arquivos estáticos do jogo. A CLI também empacota o servidor e a função de ranking.

```powershell
pnpm --package=netlify-cli@27.31.0 dlx netlify deploy --site idyllic-cactus-e26a2e --alias coop-teste --context deploy-preview
```

O comando acima atualiza uma prévia. Para publicar no endereço principal, troque `--alias coop-teste --context deploy-preview` por `--prod`. A visibilidade de prévias é configurada no painel do projeto. [Deploy pela CLI](https://cli.netlify.com/commands/deploy/) [Visibilidade de prévias](https://docs.netlify.com/manage/security/secure-access-to-sites/project-visibility/)

## Publicar a prévia com login e ranking

No plano que limita os escopos de variáveis, use o publicador manual. Ele consulta as chaves depois da autorização da CLI, habilita os indicadores públicos durante a compilação e passa os segredos diretamente ao servidor da prévia. O comando sem `--check` publica a prévia `coop-teste`. Com `--check`, valida o Supabase e compila localmente.

```powershell
npx --yes --package=pnpm@11.25.0 --package=supabase@3.7.0 --package=netlify-cli@27.31.0 -- node scripts/publicar-netlify-homologacao.mjs REF_DO_SUPABASE NOME_DO_SITE_NETLIFY --check
```

Execute na pasta principal depois de autorizar as duas CLIs. Retire `--check` quando decidir publicar. Se optar por manter o cookie válido entre deploys de teste, forneça `RANK_SESSION_SECRET` no ambiente local. Com uma chave nova, o jogador faz login de novo na prévia. O placar continua no Supabase. [Variáveis por deploy](https://cli.netlify.com/commands/deploy/)

A verificação do Supabase hospedado confirmou as duas migrações, a autenticação com senha, a confirmação por link gerado, o placar solo e o resultado da dupla. A entrega de e-mail para endereços externos depende de configurar um provedor SMTP próprio. [Limites do SMTP padrão](https://supabase.com/docs/guides/auth/auth-smtp)

## Teste manual e automatizado

Após o deploy, abra a mesma URL em dois navegadores, crie uma sala de dupla e compartilhe o código. Para executar a verificação em Node, defina `COOP_QA_ORIGIN` como a origem HTTPS da homologação e rode `node scripts/smoke-coop-hosted.mjs`. O roteiro cria a dupla como convidada e valida movimento, três ondas, Guardião e 37 abates sincronizados.

Para testar a classificação da dupla, configure antes o [Supabase de homologação](RANKING-E-CLAS.md#homologação-do-ranking). Informe no ambiente local as duas contas de teste pela família de variáveis `COOP_QA_EMAIL_A`, `COOP_QA_PASSWORD_A`, `COOP_QA_ALIAS_A` e as equivalentes terminadas em `_B`. Use apelidos começando por `QA_`. O roteiro faz login, joga a missão completa e confere o placar. As credenciais ficam no ambiente da execução.

Use a mesma origem HTTPS em `COOP_ORIGIN` e `RANK_PUBLIC_ORIGIN`. Aplique as migrações do ranking e configure `RANK_SUPABASE_URL`, `RANK_SUPABASE_KEY`, `RANK_SESSION_SECRET` e `COOP_RANK_SERVICE_KEY` no escopo Functions do Netlify. A chave de serviço é usada pelo servidor cooperativo. Ative `VITE_RANKING_ONLINE=1` e `VITE_RANKING_TEAMS=1` no escopo de build da homologação.

## Pontuação

Cada jogador envia comandos. O servidor calcula combate em passos de 30 Hz, replica o estado a 10 Hz e determina resultado, abates e duração. O ranking é atualizado no encerramento se todos os membros estiverem autenticados com contas distintas, permanecerem conectados e houver credencial de serviço configurada. A leitura exibe até 100 equipes por tamanho. O [guia de ranking](RANKING-E-CLAS.md) cobre teste de conta e migrações.

`node --test tests/coop.test.mjs` verifica a missão para as três lotações e a gravação verificável do resultado. O ambiente hospedado precisa de homologação com contas reais de teste.


## Empacotamento do cooperativo no Netlify

O build do Netlify usa `node-linker=hoisted` e executa o Vite diretamente. Isso empacota a dependência `ws` como pasta normal quando a compilação roda no Windows. O entrypoint declara `/coop/*` diretamente para o Netlify localizar a rota e iniciar o servidor.

## Elenco no cooperativo · 21/12/2026

A ficha de cada shinobi do cooperativo fica em `server/coopHeroes.mjs`, gerada por `node scripts/gen-coop-heroes.mjs` a partir do elenco da temporada e dos atributos do jogo. Naruto, Sasuke e Sakura da Academia mantêm os valores calibrados à mão. A tela lista os shinobis que a conta pode jogar; o servidor aceita qualquer um da temporada (o progresso da conta fica no navegador). `tests/coop-elenco.test.mjs` falha se a tabela ficar desatualizada.
