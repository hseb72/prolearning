/**
 * Cursus : plusieurs formations indépendantes qui forment ensemble un parcours cohérent.
 * Les prérequis sont propres au cursus (une formation n'en sait rien), forment un graphe
 * sans boucle et sont conseillés, jamais bloquants. Une étape peut citer une formation pas
 * encore publiée dans l'espace : elle s'affiche « bientôt disponible ».
 */

export const CURSUS_ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const MAX_CURSUS_STEPS = 40;
export const MAX_CURSUS_TITLE = 200;
export const MAX_CURSUS_TEXT = 2000;

/** Une étape telle que l'équipe formation la décrit. */
export interface CursusStepInput {
  /** Identifiant de la formation (`formation.id` du format), publiée ou à venir. */
  formation: string;
  /** Titre affiché tant que la formation n'est pas publiée dans l'espace. */
  titre: string;
  /** Ce que l'étape apporte dans le cursus (texte court). */
  resume: string;
  /** Formations du cursus à suivre avant celle-ci (toutes). */
  prerequis: string[];
}

/** Un cursus tel que l'équipe formation l'enregistre (PUT /api/cursus/:id). */
export interface CursusInput {
  titre: string;
  resume: string;
  public: string;
  publie: boolean;
  etapes: CursusStepInput[];
}

export interface CursusDefinition extends CursusInput {
  id: string;
}

/**
 * État d'une étape pour l'apprenant, dans cet ordre de priorité :
 * pas publiée → bientôt ; terminée ; commencée → en cours ; prérequis faits → prête ;
 * sinon à venir (il manque un prérequis, mais la formation reste ouverte).
 */
export const CURSUS_STEP_STATUSES = [
  'terminee',
  'en-cours',
  'prete',
  'a-venir',
  'bientot',
] as const;
export type CursusStepStatus = (typeof CURSUS_STEP_STATUSES)[number];

export interface CursusStepView extends CursusStepInput {
  statut: CursusStepStatus;
  /** La formation est publiée dans l'espace : on peut l'ouvrir. */
  disponible: boolean;
  /** Prérequis pas encore terminés. */
  manquants: string[];
  modulesTotal: number | null;
  modulesTermines: number | null;
  dureeEstimeeMinutes: number | null;
  /** Prochaine étape conseillée : la première prête ou en cours, dans l'ordre des étapes. */
  suivante: boolean;
}

export interface CursusView {
  id: string;
  titre: string;
  resume: string;
  public: string;
  publie: boolean;
  etapes: CursusStepView[];
  /** Identifiants des formations par étape (niveau 1 : sans prérequis). */
  niveaux: string[][];
  terminees: number;
  total: number;
  termine: boolean;
}

/** Un cursus dans une liste (« Mon parcours en ligne », administration). */
export interface CursusCard {
  id: string;
  titre: string;
  resume: string;
  publie: boolean;
  total: number;
  terminees: number;
  disponibles: number;
}

/**
 * Fichier d'échange d'un cursus (`.cursus.json`, voir docs/format/format-cursus.md) : la
 * définition sans l'état de publication, propre à chaque espace.
 */
export const CURSUS_FILE_FORMAT = '3s-cursus';
export const CURSUS_FILE_VERSION = '1.0';
/** Taille maximale d'un fichier de cursus. */
export const MAX_CURSUS_FILE_BYTES = 1_000_000;

export interface CursusFile {
  format: typeof CURSUS_FILE_FORMAT;
  formatVersion: typeof CURSUS_FILE_VERSION;
  id: string;
  titre: string;
  resume: string;
  public: string;
  etapes: CursusStepInput[];
}

export function toCursusFile(def: CursusDefinition): CursusFile {
  return {
    format: CURSUS_FILE_FORMAT,
    formatVersion: CURSUS_FILE_VERSION,
    id: def.id,
    titre: def.titre,
    resume: def.resume,
    public: def.public,
    etapes: def.etapes.map((s) => ({
      formation: s.formation,
      titre: s.titre,
      resume: s.resume,
      prerequis: [...s.prerequis],
    })),
  };
}

/** Import d'un fichier de cursus : vérification (appliquer = false), puis application. */
export interface CursusImportRequest {
  contenu: string;
  appliquer: boolean;
}

export interface CursusImportReport {
  applied: boolean;
  /** Erreurs, en français ; l'import est refusé tant qu'il y en a. */
  problemes: string[];
  /** Le cursus lu, s'il a pu l'être. */
  cursus: { id: string; titre: string; etapes: number } | null;
  /** Le cursus de même identifiant déjà présent dans l'espace, qu'un import remplacerait. */
  remplace: { titre: string; publie: boolean } | null;
  /** Titres des formations citées pas encore publiées dans l'espace (« bientôt disponible »). */
  aVenir: string[];
  /** État de publication après l'import : brouillon s'il est nouveau, inchangé sinon. */
  publie: boolean;
}

/** Contrôles de cohérence d'un cursus, en français ; vide si tout va bien. */
export function cursusProblems(etapes: readonly CursusStepInput[]): string[] {
  const problems: string[] = [];
  if (etapes.length === 0) problems.push('Le cursus doit contenir au moins une formation.');
  if (etapes.length > MAX_CURSUS_STEPS) {
    problems.push(`Un cursus compte au plus ${MAX_CURSUS_STEPS} formations.`);
  }
  const ids = new Set<string>();
  for (const step of etapes) {
    if (ids.has(step.formation)) {
      problems.push(`La formation « ${step.formation} » figure deux fois dans le cursus.`);
    }
    ids.add(step.formation);
  }
  for (const step of etapes) {
    const seen = new Set<string>();
    for (const p of step.prerequis) {
      if (p === step.formation) {
        problems.push(`« ${step.formation} » ne peut pas être son propre prérequis.`);
      } else if (!ids.has(p)) {
        problems.push(`Le prérequis « ${p} » de « ${step.formation} » n'est pas dans le cursus.`);
      } else if (seen.has(p)) {
        problems.push(`Le prérequis « ${p} » est cité deux fois pour « ${step.formation} ».`);
      }
      seen.add(p);
    }
  }
  if (problems.length === 0) {
    const found = findCycle(etapes);
    if (found) {
      // On part de la formation de la boucle saisie en premier : message stable.
      const order = etapes.map((s) => s.formation);
      const first = found.indexOf(order.find((id) => found.includes(id))!);
      const cycle = [...found.slice(first), ...found.slice(0, first)];
      problems.push(
        `Les prérequis forment une boucle : ${[...cycle, cycle[0]].map((id) => `« ${id} »`).join(' → ')}.`,
      );
    }
  }
  return problems;
}

/** Une boucle de prérequis (dans le sens « prérequis → formation »), ou null. */
function findCycle(etapes: readonly CursusStepInput[]): string[] | null {
  const prereqs = new Map(etapes.map((s) => [s.formation, s.prerequis]));
  const state = new Map<string, 'open' | 'done'>();
  const stack: string[] = [];
  const visit = (id: string): string[] | null => {
    if (state.get(id) === 'done') return null;
    if (state.get(id) === 'open') return stack.slice(stack.indexOf(id)).reverse();
    state.set(id, 'open');
    stack.push(id);
    for (const p of prereqs.get(id) ?? []) {
      const cycle = visit(p);
      if (cycle) return cycle;
    }
    stack.pop();
    state.set(id, 'done');
    return null;
  };
  for (const step of etapes) {
    const cycle = visit(step.formation);
    if (cycle) return cycle;
  }
  return null;
}

/**
 * Étapes du cursus : une formation se place juste après le plus tardif de ses prérequis
 * (niveau 1 : aucun prérequis). Dans un niveau, l'ordre de saisie est conservé. Suppose
 * un cursus sans boucle (cursusProblems vide).
 */
export function cursusLevels(etapes: readonly CursusStepInput[]): string[][] {
  const byId = new Map(etapes.map((s) => [s.formation, s]));
  const depth = new Map<string, number>();
  const depthOf = (id: string): number => {
    const known = depth.get(id);
    if (known !== undefined) return known;
    const prereqs = byId.get(id)?.prerequis ?? [];
    const d = prereqs.length ? Math.max(...prereqs.map(depthOf)) + 1 : 0;
    depth.set(id, d);
    return d;
  };
  const levels: string[][] = [];
  for (const step of etapes) (levels[depthOf(step.formation)] ??= []).push(step.formation);
  return levels.filter(Boolean);
}

/** Position d'une formation dans le dessin du graphe (unités du viewBox SVG). */
export interface GraphNode {
  id: string;
  x: number;
  y: number;
}

export interface GraphLayout {
  width: number;
  height: number;
  nodeWidth: number;
  nodeHeight: number;
  nodes: GraphNode[];
  /**
   * Flèches prérequis → formation. Une flèche qui saute des étapes passe par un couloir
   * réservé dans chaque rangée traversée (`via` : centre du couloir, haut de la rangée),
   * pour ne jamais traverser une carte.
   */
  edges: { from: string; to: string; via: { x: number; y: number }[] }[];
}

/** Une place dans une rangée : une formation, ou un couloir pour une flèche qui la traverse. */
interface Slot {
  id: string;
  width: number;
  /** Places de la rangée précédente reliées à celle-ci (barycentre). */
  parents: string[];
}

/**
 * Dessin du graphe, de haut en bas : une rangée par étape, centrée. Une flèche qui saute
 * des étapes réserve un couloir étroit dans chaque rangée qu'elle traverse. Dans une rangée,
 * formations et couloirs sont rangés selon la position moyenne de ce qui les précède
 * (barycentre), ce qui limite les croisements.
 */
export function cursusGraph(
  etapes: readonly CursusStepInput[],
  options: { nodeWidth?: number; nodeHeight?: number; gapX?: number; gapY?: number } = {},
): GraphLayout {
  const nodeWidth = options.nodeWidth ?? 220;
  const nodeHeight = options.nodeHeight ?? 76;
  const gapX = options.gapX ?? 28;
  const gapY = options.gapY ?? 56;
  const laneWidth = 8;
  const levels = cursusLevels(etapes);
  const depth = new Map(levels.flatMap((ids, d) => ids.map((id) => [id, d] as const)));
  const rows: Slot[][] = levels.map((ids) =>
    ids.map((id) => ({ id, width: nodeWidth, parents: [] })),
  );
  const slotOf = new Map(rows.flat().map((s) => [s.id, s]));
  const lanes = new Map<string, string[]>();
  for (const step of etapes) {
    for (const p of step.prerequis) {
      const from = depth.get(p)!;
      const to = depth.get(step.formation)!;
      let previous = p;
      const chain: string[] = [];
      for (let d = from + 1; d < to; d++) {
        const lane: Slot = {
          id: `${p}>${step.formation}#${d}`,
          width: laneWidth,
          parents: [previous],
        };
        rows[d]!.push(lane);
        chain.push(lane.id);
        previous = lane.id;
      }
      lanes.set(`${p}>${step.formation}`, chain);
      slotOf.get(step.formation)!.parents.push(previous);
    }
  }
  const rowWidth = (row: Slot[]) =>
    row.reduce((sum, s) => sum + s.width, 0) + (row.length - 1) * gapX;
  const width = Math.max(...rows.map(rowWidth));
  const center = new Map<string, number>();
  const top = new Map<string, number>();
  rows.forEach((row, d) => {
    const mean = (s: Slot) =>
      s.parents.reduce((sum, p) => sum + (center.get(p) ?? 0), 0) / (s.parents.length || 1);
    // Tri stable : à barycentre égal, l'ordre de saisie est gardé.
    const ordered = d === 0 ? row : [...row].sort((a, b) => mean(a) - mean(b));
    let x = (width - rowWidth(ordered)) / 2;
    for (const slot of ordered) {
      center.set(slot.id, x + slot.width / 2);
      top.set(slot.id, d * (nodeHeight + gapY));
      x += slot.width + gapX;
    }
  });
  return {
    width,
    height: levels.length * nodeHeight + (levels.length - 1) * gapY,
    nodeWidth,
    nodeHeight,
    nodes: levels.flat().map((id) => ({
      id,
      x: center.get(id)! - nodeWidth / 2,
      y: top.get(id)!,
    })),
    edges: etapes.flatMap((s) =>
      s.prerequis.map((p) => ({
        from: p,
        to: s.formation,
        via: lanes
          .get(`${p}>${s.formation}`)!
          .map((id) => ({ x: center.get(id)!, y: top.get(id)! })),
      })),
    ),
  };
}

/** Faits de progression d'une formation de l'espace, pour l'apprenant. */
export interface FormationFacts {
  modulesTotal: number;
  modulesTermines: number;
  commencee: boolean;
  terminee: boolean;
  dureeEstimeeMinutes: number;
  titre: string;
}

/** Vue apprenant d'un cursus, à partir de sa définition et de la progression connue. */
export function cursusView(
  def: CursusDefinition,
  facts: ReadonlyMap<string, FormationFacts>,
): CursusView {
  const done = (id: string) => facts.get(id)?.terminee === true;
  let suggested = false;
  const etapes = def.etapes.map((step): CursusStepView => {
    const f = facts.get(step.formation);
    const manquants = step.prerequis.filter((p) => !done(p));
    const statut: CursusStepStatus = !f
      ? 'bientot'
      : f.terminee
        ? 'terminee'
        : f.commencee
          ? 'en-cours'
          : manquants.length === 0
            ? 'prete'
            : 'a-venir';
    return {
      ...step,
      titre: f?.titre ?? step.titre,
      statut,
      disponible: !!f,
      manquants,
      modulesTotal: f?.modulesTotal ?? null,
      modulesTermines: f?.modulesTermines ?? null,
      dureeEstimeeMinutes: f?.dureeEstimeeMinutes ?? null,
      suivante: false,
    };
  });
  // Étape conseillée : d'abord une formation commencée, sinon la première prête.
  for (const wanted of ['en-cours', 'prete'] as const) {
    if (suggested) break;
    for (const step of etapes) {
      if (step.statut === wanted) {
        step.suivante = true;
        suggested = true;
        break;
      }
    }
  }
  const terminees = etapes.filter((s) => s.statut === 'terminee').length;
  return {
    id: def.id,
    titre: def.titre,
    resume: def.resume,
    public: def.public,
    publie: def.publie,
    etapes,
    niveaux: cursusLevels(def.etapes),
    terminees,
    total: etapes.length,
    termine: terminees === etapes.length,
  };
}
