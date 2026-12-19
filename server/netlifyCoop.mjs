import { createCoopHttp } from './coopHttp.mjs';

// A homologação carrega este módulo pelo entrypoint do Netlify Server.
// As salas vivem em memória e todos os jogadores precisam chegar à mesma instância.
export const config={path:'/coop/*',scale:{max:1}};
export default createCoopHttp().server;
