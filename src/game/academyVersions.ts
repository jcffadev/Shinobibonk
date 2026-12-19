/**
 * Sasuke Academia e Sakura Academia (02/12/2026 — usuário: "No começo mesmo só serão os personagens da academia · O certo seria
 * ter Naruto, Sasuke, Sakura da academia. Ai liberaria Naruto Genin/Sasuke Genin/Sakura Genin... por ai vai" e, ao saber que
 * faltava a arte: "Precisa ter o que eu falei, se não temos, precisamos colocar no projeto").
 *
 * A entrada no elenco depende dos atlas próprios de cada versão. O módulo não depende de season.ts nem heroes.ts.
 */
export const ACADEMY_VERSIONS = [
  { id: 'sasuke-academia', family: 'sasuke', name: 'Sasuke Academia', genin: 'sasuke' },
  { id: 'sakura-academia', family: 'sakura', name: 'Sakura Academia', genin: 'sakura' },
] as const;
export type AcademyVersionId = (typeof ACADEMY_VERSIONS)[number]['id'];
/** Versões com os atlas integrados e liberadas no início. */
export const ACADEMY_ART_READY: readonly AcademyVersionId[] = ['sasuke-academia', 'sakura-academia'];
export const academyReady = (id: string) => (ACADEMY_ART_READY as readonly string[]).includes(id);
/** Versão da Academia pronta para a família (ou undefined). */
export const academyFor = (family: string) => ACADEMY_VERSIONS.find(v => v.family === family && academyReady(v.id))?.id;

export function academyMotionArt(id: string) {
  if (!ACADEMY_VERSIONS.some(version => version.id === id)) return;
  const path = (sheet: string) => `/assets/shinobi-motion/${id}-${sheet}-v2.png`;
  return {
    portrait: `/assets/shinobis/${id}-retrato-v3.png`,
    walk: path('walk'),
    run: `/assets/shinobi-motion/${id}-run-v3.png`,
    action: `/assets/shinobi-motion/${id}-poses-v3.png`,
    acrobatics: path('acrobatics'), seals: path('seals'),
    strike: id === 'sakura-academia' ? path('strike') : undefined,
  };
}

export function academyFormArt(family: string, form: number) {
  return form === 0 ? academyMotionArt(family + '-academia') : undefined;
}
