import {
  cursusGraph,
  cursusLevels,
  cursusProblems,
  cursusView,
  type CursusStepInput,
  type FormationFacts,
} from './cursus.js';

const step = (formation: string, prerequis: string[] = []): CursusStepInput => ({
  formation,
  titre: formation,
  resume: '',
  prerequis,
});

// Un tronc commun, des branches indépendantes, des formations à plusieurs prérequis.
const cyber = [
  step('fondamentaux'),
  step('reseaux', ['fondamentaux']),
  step('systemes', ['fondamentaux']),
  step('identites', ['fondamentaux']),
  step('applications', ['reseaux', 'identites']),
  step('detection', ['reseaux', 'systemes']),
  step('incidents', ['detection']),
];

const facts = (over: Partial<FormationFacts> = {}): FormationFacts => ({
  modulesTotal: 5,
  modulesTermines: 0,
  commencee: false,
  terminee: false,
  dureeEstimeeMinutes: 300,
  titre: 'Titre publié',
  ...over,
});

describe('cursus', () => {
  it('accepte un graphe sans boucle, avec prérequis communs et multiples', () => {
    expect(cursusProblems(cyber)).toEqual([]);
  });

  it('refuse doublons, prérequis inconnus ou répétés, et formation prérequis d’elle-même', () => {
    expect(cursusProblems([])).toEqual(['Le cursus doit contenir au moins une formation.']);
    expect(cursusProblems([step('a'), step('a')])).toEqual([
      'La formation « a » figure deux fois dans le cursus.',
    ]);
    expect(cursusProblems([step('a', ['x'])])).toEqual([
      "Le prérequis « x » de « a » n'est pas dans le cursus.",
    ]);
    expect(cursusProblems([step('a'), step('b', ['a', 'a'])])).toEqual([
      'Le prérequis « a » est cité deux fois pour « b ».',
    ]);
    expect(cursusProblems([step('a', ['a'])])).toEqual([
      '« a » ne peut pas être son propre prérequis.',
    ]);
  });

  it('refuse une boucle et la nomme', () => {
    expect(cursusProblems([step('a', ['c']), step('b', ['a']), step('c', ['b'])])).toEqual([
      'Les prérequis forment une boucle : « a » → « b » → « c » → « a ».',
    ]);
  });

  it('range les formations par étapes, après le plus tardif de leurs prérequis', () => {
    expect(cursusLevels(cyber)).toEqual([
      ['fondamentaux'],
      ['reseaux', 'systemes', 'identites'],
      ['applications', 'detection'],
      ['incidents'],
    ]);
    // Un prérequis lointain ne fait pas remonter la formation.
    expect(cursusLevels([step('a'), step('b', ['a']), step('c', ['a', 'b'])])).toEqual([
      ['a'],
      ['b'],
      ['c'],
    ]);
  });

  it('dessine le graphe rangée par rangée, centré, sans chevauchement', () => {
    const g = cursusGraph(cyber, { nodeWidth: 100, nodeHeight: 50, gapX: 10, gapY: 20 });
    expect(g.width).toBe(320);
    expect(g.height).toBe(4 * 50 + 3 * 20);
    expect(g.edges).toHaveLength(8);
    const at = (id: string) => g.nodes.find((n) => n.id === id)!;
    expect(at('fondamentaux')).toEqual({ id: 'fondamentaux', x: 110, y: 0 });
    expect(at('reseaux').y).toBe(70);
    // « applications » (réseaux + identités) passe à droite de « détection » (réseaux + systèmes).
    expect(at('detection').x).toBeLessThan(at('applications').x);
    const row = g.nodes.filter((n) => n.y === 70).map((n) => n.x);
    expect(row).toEqual([0, 110, 220]);
  });

  it('fait passer une flèche qui saute des étapes entre les cartes, jamais à travers', () => {
    const steps = [step('a'), step('b', ['a']), step('c', ['b']), step('x'), step('d', ['x', 'c'])];
    const g = cursusGraph(steps, { nodeWidth: 100, nodeHeight: 50, gapX: 10, gapY: 20 });
    const long = g.edges.find((e) => e.from === 'x')!;
    expect(long.via.map((v) => v.y)).toEqual([70, 140]);
    for (const v of long.via) {
      for (const n of g.nodes.filter((n) => n.y === v.y)) {
        expect(v.x < n.x || v.x > n.x + 100).toBe(true);
      }
    }
    expect(g.edges.find((e) => e.from === 'a')!.via).toEqual([]);
  });

  it('donne à chaque étape son état et propose la suivante', () => {
    const known = new Map<string, FormationFacts>([
      ['fondamentaux', facts({ terminee: true, commencee: true, modulesTermines: 5 })],
      ['reseaux', facts()],
      ['systemes', facts({ commencee: true })],
      ['applications', facts()],
    ]);
    const view = cursusView(
      { id: 'cyber', titre: 'Cyber', resume: '', public: '', publie: true, etapes: cyber },
      known,
    );
    const status = Object.fromEntries(view.etapes.map((s) => [s.formation, s.statut]));
    expect(status).toEqual({
      fondamentaux: 'terminee',
      reseaux: 'prete',
      systemes: 'en-cours',
      identites: 'bientot',
      applications: 'a-venir',
      detection: 'bientot',
      incidents: 'bientot',
    });
    expect(view.etapes.find((s) => s.formation === 'applications')!.manquants).toEqual([
      'reseaux',
      'identites',
    ]);
    // Une formation pas encore publiée garde le titre prévu ; publiée, elle prend le sien.
    expect(view.etapes.find((s) => s.formation === 'identites')!.titre).toBe('identites');
    expect(view.etapes.find((s) => s.formation === 'reseaux')!.titre).toBe('Titre publié');
    // Ce qui est commencé passe avant ce qui est prêt.
    expect(view.etapes.filter((s) => s.suivante).map((s) => s.formation)).toEqual(['systemes']);
    expect(view).toMatchObject({ terminees: 1, total: 7, termine: false });
  });
});
