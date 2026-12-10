import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { cursusGraph, type CursusStepView, type CursusView } from '@shared/cursus';
import { LABELS } from '../labels';

const NODE_WIDTH = 220;
const NODE_HEIGHT = 84;
const PAD = 8;

/** Titre découpé en lignes d'au plus `max` caractères (trois lignes au plus). */
export function wrapTitle(title: string, max = 24, lines = 3): string[] {
  const out: string[] = [];
  let line = '';
  for (const word of title.split(/\s+/)) {
    if (line && (line + ' ' + word).length > max) {
      out.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) out.push(line);
  if (out.length > lines) {
    out.length = lines;
    out[lines - 1] = `${out[lines - 1]!.replace(/[\s,;:]+$/, '')}…`;
  }
  return out;
}

/**
 * Vue d'ensemble d'un cursus : une carte par formation, une flèche de chaque prérequis vers
 * la formation qui le suit, une rangée par étape. Complément visuel de la liste par étapes,
 * qui reste la référence (lecteurs d'écran, clavier, téléphone) : le dessin est une image
 * dont le texte de remplacement renvoie à la liste ; un clic sur une formation publiée
 * l'ouvre.
 */
@Component({
  selector: 'app-cursus-graph',
  template: `
    @let g = graph();
    <svg
      role="img"
      [attr.aria-label]="labels.graphLabel(view().titre)"
      [attr.viewBox]="viewBox()"
      [style.max-width.px]="g.width + 2 * pad"
    >
      <defs>
        <marker
          id="cursus-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" class="arrow" />
        </marker>
      </defs>
      @for (e of edges(); track e.key) {
        <path class="edge" [class.done]="e.done" [attr.d]="e.d" marker-end="url(#cursus-arrow)" />
      }
      @for (n of nodes(); track n.step.formation) {
        <g
          [class]="'node st-' + n.step.statut"
          [class.next]="n.step.suivante"
          [class.link]="n.step.disponible"
          [attr.transform]="'translate(' + n.x + ' ' + n.y + ')'"
          (click)="open(n.step)"
        >
          <rect [attr.width]="nodeWidth" [attr.height]="nodeHeight" rx="10" />
          @for (line of n.lines; track $index) {
            <text class="t" x="12" [attr.y]="22 + $index * 18">{{ line }}</text>
          }
          <text class="s" x="12" [attr.y]="nodeHeight - 10">{{ n.status }}</text>
        </g>
      }
    </svg>
  `,
  styles: `
    :host {
      display: block;
    }
    svg {
      display: block;
      width: 100%;
      height: auto;
      margin: 0 auto;
      font-family: var(--body);
    }
    .edge {
      fill: none;
      stroke: var(--muted);
      stroke-width: 1.5;
    }
    .edge.done {
      stroke: var(--good);
    }
    .arrow {
      fill: var(--muted);
    }
    .node rect {
      fill: var(--surface);
      stroke: var(--line);
      stroke-width: 1.5;
    }
    .node.link {
      cursor: pointer;
    }
    .node.link:hover rect {
      stroke: var(--accent);
    }
    .node.st-terminee rect {
      fill: var(--good-bg);
      stroke: var(--good);
    }
    .node.st-prete rect,
    .node.st-en-cours rect {
      stroke: var(--accent-fill);
    }
    .node.next rect {
      stroke-width: 3;
    }
    .node.st-bientot rect {
      fill: var(--chip);
      stroke-dasharray: 5 4;
    }
    .t {
      fill: var(--ink);
      font-size: 14px;
      font-weight: 600;
    }
    .s {
      fill: var(--muted);
      font-size: 13px;
    }
    .st-terminee .s {
      fill: var(--good);
    }
  `,
})
export class CursusGraph {
  private readonly router = inject(Router);
  readonly view = input.required<CursusView>();
  protected readonly labels = LABELS.cursus;
  protected readonly nodeWidth = NODE_WIDTH;
  protected readonly nodeHeight = NODE_HEIGHT;
  protected readonly pad = PAD;

  protected readonly graph = computed(() =>
    cursusGraph(this.view().etapes, { nodeWidth: NODE_WIDTH, nodeHeight: NODE_HEIGHT }),
  );
  protected readonly viewBox = computed(() => {
    const g = this.graph();
    return `${-PAD} ${-PAD} ${g.width + 2 * PAD} ${g.height + 2 * PAD}`;
  });

  protected readonly nodes = computed(() => {
    const steps = new Map(this.view().etapes.map((s) => [s.formation, s]));
    return this.graph().nodes.map((n) => {
      const step = steps.get(n.id)!;
      return {
        ...n,
        step,
        lines: wrapTitle(step.titre),
        status: this.labels.status[step.statut] ?? '',
      };
    });
  });

  /**
   * Flèches : du bas du prérequis au haut de la formation, en courbe entre deux rangées ;
   * une flèche qui saute des étapes descend tout droit dans son couloir à chaque rangée.
   */
  protected readonly edges = computed(() => {
    const at = new Map(this.graph().nodes.map((n) => [n.id, n]));
    const steps = new Map(this.view().etapes.map((s) => [s.formation, s]));
    return this.graph().edges.map((e) => {
      const from = at.get(e.from)!;
      const to = at.get(e.to)!;
      const points = [
        { x: from.x + NODE_WIDTH / 2, y: from.y + NODE_HEIGHT },
        ...e.via.flatMap((v) => [
          { x: v.x, y: v.y },
          { x: v.x, y: v.y + NODE_HEIGHT },
        ]),
        { x: to.x + NODE_WIDTH / 2, y: to.y - 2 },
      ];
      let d = `M ${points[0]!.x} ${points[0]!.y}`;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1]!;
        const b = points[i]!;
        const mid = (a.y + b.y) / 2;
        // Points pairs → impairs : courbe entre rangées ; impairs → pairs : couloir, droit.
        d += i % 2 ? ` C ${a.x} ${mid}, ${b.x} ${mid}, ${b.x} ${b.y}` : ` L ${b.x} ${b.y}`;
      }
      return {
        key: `${e.from}>${e.to}`,
        d,
        done: steps.get(e.from)?.statut === 'terminee',
      };
    });
  });

  protected open(step: CursusStepView): void {
    if (step.disponible) void this.router.navigate(['/parcours', step.formation]);
  }
}
