import { httpResource } from '@angular/common/http';
import {
  afterRenderEffect,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import type { LearnerFormationResponse } from '@shared/learning';
import { AuthService } from '../../core/auth';
import { LABELS } from '../../labels';
import { ActivityIcon, activityKind } from '../../learning/activity-kind';
import { GlossaryPanel } from '../../learning/glossary-panel';
import { GlossaryPanelService } from '../../learning/glossary-panel.service';
import { READER_MODE } from '../../learning/reader-mode';
import { ReportProblem } from '../../learning/report-problem';
import type { ActivityContext, ActivityProgress } from '../../learning/activities/activity-context';
import { Cards } from '../../learning/activities/cards';
import { Lesson } from '../../learning/activities/lesson';
import { Match } from '../../learning/activities/match';
import { Order } from '../../learning/activities/order';
import { Practice } from '../../learning/activities/practice';
import { Quiz } from '../../learning/activities/quiz';
import { Scenario } from '../../learning/activities/scenario';
import { Slides } from '../../learning/activities/slides';

/** Une activité, avec la liste des activités du module et la navigation précédente/suivante. */
@Component({
  selector: 'app-learning-activity',
  imports: [
    RouterLink,
    ActivityIcon,
    Lesson,
    Slides,
    Quiz,
    Order,
    Match,
    Scenario,
    Cards,
    Practice,
    ReportProblem,
    GlossaryPanel,
  ],
  templateUrl: './activity.html',
  styles: `
    .act {
      min-width: 0;
      scroll-margin-top: 12px;
    }
    h1:focus {
      outline: none;
    }
    h1 {
      font-size: clamp(22px, 3.4vw, 26px);
      margin: 4px 0 16px;
    }
    .pager {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid var(--line);
    }
    .fb .btn {
      margin-top: 10px;
    }
    .report {
      margin: 12px 0 0;
      text-align: right;
    }
    .glossary-open {
      margin-left: auto;
    }
    .ck.ko {
      border-color: var(--bad);
    }
  `,
})
export class LearningActivityPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  /** Activité affichée lors du dernier défilement (module/activité). */
  private shownActivity: string | null = null;
  protected readonly mode = inject(READER_MODE);
  protected readonly glossaryPanel = inject(GlossaryPanelService);
  readonly formation = input.required<string>();
  readonly module = input.required<string>();
  readonly activite = input.required<string>();
  protected readonly labels = LABELS.learning;
  protected readonly formations = LABELS.formations;
  protected readonly kind = activityKind;
  protected readonly notice = signal<string | null>(null);

  constructor() {
    // Un message de fin de module ne suit pas l'apprenant d'une activité à l'autre.
    effect(() => {
      this.activite();
      untracked(() => this.notice.set(null));
    });

    // En passant d'une activité à l'autre (« J'ai lu, continuer », activité suivante ou
    // précédente, sommaire), on revient au début de la nouvelle activité : la page la
    // remonte et le titre reçoit le focus, pour les lecteurs d'écran et le clavier.
    afterRenderEffect(() => {
      const c = this.current();
      if (!c) return;
      const shown = `${c.module.id}/${c.ctx.activity.id}`;
      const first = this.shownActivity === null;
      if (shown === this.shownActivity) return;
      this.shownActivity = shown;
      if (first) return;
      const article = this.host.nativeElement.querySelector<HTMLElement>('article.act');
      article?.scrollIntoView({ block: 'start' });
      this.host.nativeElement
        .querySelector<HTMLElement>('#activity-title')
        ?.focus({ preventScroll: true });
    });
  }

  protected readonly data = httpResource<LearnerFormationResponse>(() => {
    const me = this.auth.me();
    return me
      ? {
          url: `${this.mode.api}/${encodeURIComponent(this.formation())}`,
          params: { espace: me.space, compte: me.actor.id },
        }
      : undefined;
  });

  protected readonly current = computed(() => {
    const d = this.data.value();
    const moduleIndex = d?.formation.modules.findIndex((m) => m.id === this.module()) ?? -1;
    const module = d?.formation.modules[moduleIndex];
    const index = module?.activites.findIndex((a) => a.id === this.activite()) ?? -1;
    if (!d || !module || index < 0) return null;
    const activity = module.activites[index]!;
    const ctx: ActivityContext = {
      formationId: d.formation.id,
      moduleId: module.id,
      activity,
      state: d.progression.activites[module.id]?.[activity.id] ?? {
        statut: 'a-faire',
        points: 0,
        score: null,
      },
      glossary: d.formation.glossaire,
      references: d.formation.references,
      fileUrl: (path) =>
        `${this.mode.api}/${encodeURIComponent(d.formation.id)}/fichiers/` +
        `${encodeURIComponent(d.formation.version)}/` +
        path.split('/').map(encodeURIComponent).join('/') +
        // Une même version peut différer d'un espace à l'autre (copie en démonstration).
        `?espace=${this.auth.me()?.space ?? ''}`,
    };
    return {
      formation: d.formation,
      module,
      moduleIndex,
      ctx,
      unlocked: d.progression.modules[module.id]?.debloque ?? false,
      states: d.progression.activites[module.id] ?? {},
      previous: module.activites[index - 1]?.id ?? null,
      next: module.activites[index + 1]?.id ?? null,
    };
  });

  /**
   * Résultat enregistré par l'API. Pour une leçon, un diaporama ou des fiches (« J'ai lu,
   * continuer »), on passe à l'activité suivante quand il y en a une.
   */
  protected onProgress(result: ActivityProgress, advance = false): void {
    const c = this.current();
    const last = c !== null && c.moduleIndex === c.formation.modules.length - 1;
    this.notice.set(
      result.moduleTermine
        ? last
          ? this.labels.lastModuleCompleted
          : this.labels.moduleCompleted
        : null,
    );
    if (advance && c?.next && !result.moduleTermine) {
      void this.router.navigate([this.mode.route, c.formation.id, c.module.id, c.next]);
    }
    // L'état (statuts, déblocage, points) est recalculé par l'API : on relit.
    this.data.reload();
  }
}
