import { createCoopHttp } from '../../server/coopHttp.mjs';

// Todos os jogadores de uma sala precisam chegar à mesma instância.
export const config = { path: '/coop/*', scale: { max: 1 } };
export default createCoopHttp().server;
