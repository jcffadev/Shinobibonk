/**
 * Sasuke Academia e Sakura Academia (02/12/2026 — usuário: "No começo mesmo só serão os personagens da academia · O certo seria
 * ter Naruto, Sasuke, Sakura da academia. Ai liberaria Naruto Genin/Sasuke Genin/Sakura Genin... por ai vai" e, ao saber que
 * faltava a arte: "Precisa ter o que eu falei, se não temos, precisamos colocar no projeto").
 *
 * A lógica está pronta (kit, passiva, ultimate, rank, time, iniciais e missões dos Genin). Cada versão só entra no jogo quando o
 * Codex entregar a arte dela (folhas de caminhada e ação próprias, forma em evolution.ts) e colocar o id em ACADEMY_ART_READY —
 * as regras do projeto não deixam uma versão sem folha própria. Sem dependências, para season.ts e heroes.ts poderem importar.
 */
export const ACADEMY_VERSIONS = [
  { id: 'sasuke-academia', family: 'sasuke', name: 'Sasuke Academia', genin: 'sasuke' },
  { id: 'sakura-academia', family: 'sakura', name: 'Sakura Academia', genin: 'sakura' },
] as const;
export type AcademyVersionId = (typeof ACADEMY_VERSIONS)[number]['id'];
/** Codex: coloque aqui o id quando a arte da versão estiver no projeto (ex.: ['sasuke-academia', 'sakura-academia']). */
export const ACADEMY_ART_READY: readonly AcademyVersionId[] = [];
export const academyReady = (id: string) => (ACADEMY_ART_READY as readonly string[]).includes(id);
/** Versão da Academia pronta para a família (ou undefined). */
export const academyFor = (family: string) => ACADEMY_VERSIONS.find(v => v.family === family && academyReady(v.id))?.id;
