// Petites fonctions pour écrire la formation sans répéter la structure du format.
export const lecon = (id, titre, min, blocs, extra = {}) => ({ id, type: 'lecon', titre, ...extra, dureeEstimeeMinutes: min, blocs });
export const texte = (markdown) => ({ type: 'texte', markdown: markdown.trim() });
export const encadre = (variante, titre, markdown) => ({ type: 'encadre', variante, ...(titre ? { titre } : {}), markdown: markdown.trim() });
export const approfondir = (titre, markdown, references) => ({ type: 'approfondir', titre, markdown: markdown.trim(), ...(references ? { references } : {}) });
export const refs = (...ids) => ({ type: 'references', ids });
const letters = 'abcdef';
/** Question à choix : options [texte, juste?]. Plusieurs justes → choix_multiple. */
export const q = (id, enonce, options, explication, references) => {
  const bonnes = options.flatMap((o, i) => (o[1] ? [letters[i]] : []));
  return {
    id,
    type: bonnes.length > 1 ? 'choix_multiple' : 'choix_unique',
    enonce,
    options: options.map((o, i) => ({ id: letters[i], texte: o[0] })),
    bonnes,
    explication,
    ...(references ? { references } : {}),
  };
};
export const qm = (id, enonce, options, explication, references) => ({ ...q(id, enonce, options, explication, references), type: 'choix_multiple' });
export const vf = (id, enonce, vrai, explication, references) => ({
  id, type: 'vrai_faux', enonce,
  options: [{ id: 'v', texte: 'Vrai' }, { id: 'f', texte: 'Faux' }],
  bonnes: [vrai ? 'v' : 'f'], explication, ...(references ? { references } : {}),
});
export const quiz = (id, titre, min, questions, tirage = 8) => ({ id, type: 'quiz', titre, tirage, seuil: 0.75, dureeEstimeeMinutes: min, questions });
export const fiches = (id, cartes) => ({ id, type: 'fiches', titre: 'Fiches de révision', obligatoire: false, dureeEstimeeMinutes: 3, cartes: cartes.map(([recto, verso]) => ({ recto, verso })) });
export const association = (id, titre, min, consigne, paires, explication) => ({ id, type: 'association', titre, dureeEstimeeMinutes: min, consigne, paires: paires.map(([gauche, droite], i) => ({ id: `p${i + 1}`, gauche, droite })), explication });
export const ordre = (id, titre, min, consigne, elements, explication) => ({ id, type: 'ordre', titre, dureeEstimeeMinutes: min, consigne, elements: elements.map((texte, i) => ({ id: `e${i + 1}`, texte })), explication });
