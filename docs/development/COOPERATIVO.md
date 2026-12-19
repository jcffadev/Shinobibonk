# Cooperativo

## Jogar localmente

Execute `pnpm dev` e abra o jogo em sessões separadas. Em **Cooperativo**, o anfitrião escolhe a lotação e cria a sala. Os convidados entram com o código de seis caracteres. A partida pode começar com a sala cheia. A missão Defesa da Vila da Folha tem três ondas e um Guardião, três personagens iniciais, movimento com as teclas configuradas, dash, ataque automático e especial. O servidor sincroniza posições, vida, ondas e abates. Desconectar torna o resultado casual. Salas são voláteis e a partida em curso não aceita novos participantes.

## Hospedar a homologação

Configure `VITE_COOP_ONLINE=1` no build. O padrão é o WebSocket `/coop/socket` da mesma origem. A opção `VITE_COOP_WS_URL` permite dirigir partidas casuais a um servidor separado. Para a classificação, mantenha a conexão na origem da função de ranking, com a sessão da conta atual. O Node independente pode ser iniciado com `pnpm coop:server` e publicado atrás de um proxy HTTPS que aceite WebSocket.

A branch `teste-coop-netlify` inclui a configuração de build, o servidor e a rota para validar o modo casual em um deploy isolado. Netlify Server com Node 24 ou superior e WebSockets precisa estar disponível no projeto. Crie `netlify/server/index.mjs` com `export { default, config } from '../../server/netlifyCoop.mjs';`. A rota `/coop/*` precisa chegar ao servidor. Remova o redirecionamento global para `index.html` que engolir essa rota. O servidor roda com uma instância para manter salas em memória. [Netlify Server](https://docs.netlify.com/build/server/get-started/) [WebSocket](https://docs.netlify.com/build/server/real-time/)

Use a mesma origem HTTPS em `COOP_ORIGIN` e `RANK_PUBLIC_ORIGIN`. Aplique as migrações do ranking e configure o serviço com as variáveis privadas `RANK_SUPABASE_URL`, `RANK_SUPABASE_KEY`, `RANK_SESSION_SECRET` e `COOP_RANK_SERVICE_KEY`. A chave de serviço só entra no ambiente do servidor cooperativo. Ative `VITE_RANKING_ONLINE=1` e `VITE_RANKING_TEAMS=1` no build da homologação.

## Pontuação

Cada jogador envia comandos. O servidor calcula combate em passos de 30 Hz, replica o estado a 10 Hz e determina resultado, abates e duração. O ranking é atualizado no encerramento se todos os membros estiverem autenticados com contas distintas, permanecerem conectados e houver credencial de serviço configurada. A leitura exibe até 100 equipes por tamanho. O [guia de ranking](RANKING-E-CLAS.md) cobre teste de conta e migrações.

`node --test tests/coop.test.mjs` verifica a missão para as três lotações e a gravação verificável do resultado. O ambiente hospedado precisa de homologação com contas reais de teste.
