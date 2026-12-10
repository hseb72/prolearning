import { httpResource } from '@angular/common/http';
import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { CursusStepView, CursusView } from '@shared/cursus';
import { AuthService } from '../../core/auth';
import { LABELS } from '../../labels';
import { CursusGraph } from '../../learning/cursus-graph';
import { Stat } from '../../ui/stat';

/**
 * Un cursus pour l'apprenant : sa progression, la vue d'ensemble en graphe (grand écran)
 * et la liste des formations par étapes, qui porte toutes les informations (état,
 * prérequis, lien vers la formation).
 */
@Component({
  selector: 'app-cursus',
  imports: [RouterLink, CursusGraph, Stat],
  template: `
    <p class="crumbs">
      <a routerLink="/parcours"
        >← {{ labels.back }}<span class="visually-hidden"> : {{ labels.backLabel }}</span></a
      >
    </p>
    @if (cursus.isLoading() && !cursus.hasValue()) {
      <p role="status">{{ labels.loading }}</p>
    } @else if (cursus.error() || !cursus.value()) {
      <p class="fb bad" role="alert">{{ labels.loadFailed }}</p>
    } @else if (cursus.value(); as c) {
      <p class="eyebrow">{{ labels.eyebrow }}</p>
      <h1>{{ c.titre }}</h1>
      @if (!c.publie) {
        <p class="fb" role="note">{{ labels.draft }}</p>
      }
      @if (c.resume) {
        <p class="lead">{{ c.resume }}</p>
      }
      @if (c.public) {
        <p class="muted">
          <strong>{{ labels.audience }}</strong> {{ c.public }}
        </p>
      }

      <div class="card summary">
        <app-stat [value]="c.terminees + '/' + c.total" [label]="labels.statLabel" />
        <div class="next">
          @if (c.termine) {
            <p class="fb good">
              <strong>{{ labels.finished }}</strong>
            </p>
          } @else if (suggested(); as s) {
            <p class="small muted">{{ labels.suggested }}</p>
            <a class="btn" [routerLink]="['/parcours', s.formation]">{{ s.titre }}</a>
          }
          <p class="small muted">{{ labels.advisory }}</p>
        </div>
      </div>

      <section class="graph" aria-labelledby="cursus-graph-heading">
        <h2 id="cursus-graph-heading">{{ labels.graphHeading }}</h2>
        <div class="card">
          <app-cursus-graph [view]="c" />
        </div>
      </section>

      <h2>{{ labels.stepsHeading }}</h2>
      @for (level of levels(); track $index; let n = $index) {
        <section class="level" [attr.aria-labelledby]="'level-' + n">
          <h3 [id]="'level-' + n">
            {{ labels.level(n + 1) }}
            @if (level.length > 1) {
              <span class="small muted">· {{ labels.levelHint }}</span>
            }
          </h3>
          <ul class="steps">
            @for (s of level; track s.formation) {
              <li class="card step" [class]="'st-' + s.statut" [class.next]="s.suivante">
                <p class="chip-status">{{ labels.status[s.statut] }}</p>
                <h4>{{ s.titre }}</h4>
                @if (s.resume) {
                  <p>{{ s.resume }}</p>
                }
                @if (s.disponible) {
                  <p class="small muted">
                    {{ labels.modules(s.modulesTermines ?? 0, s.modulesTotal ?? 0) }}
                    @if (s.dureeEstimeeMinutes) {
                      · {{ learning.duration(s.dureeEstimeeMinutes) }}
                    }
                  </p>
                }
                @if (s.prerequis.length) {
                  <p class="small">
                    <strong>{{ labels.after }}</strong> {{ titles(s.prerequis) }}
                  </p>
                }
                @if (s.disponible && s.manquants.length && s.statut === 'a-venir') {
                  <p class="small warn">{{ labels.missing }} {{ titles(s.manquants) }}</p>
                }
                @if (s.disponible) {
                  @let action = actionFor(s);
                  <a
                    class="btn small"
                    [class.ghost]="!s.suivante"
                    [routerLink]="['/parcours', s.formation]"
                    [attr.aria-label]="labels.actionLabel(action, s.titre)"
                    >{{ action }}</a
                  >
                } @else {
                  <p class="small muted">{{ labels.unavailable }}</p>
                }
              </li>
            }
          </ul>
        </section>
      }
    }
  `,
  styles: `
    .summary {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 16px 32px;
      margin: 16px 0 24px;
    }
    .next {
      flex: 1 1 260px;
      min-width: 0;
      p {
        margin: 4px 0;
      }
    }
    .graph {
      margin-bottom: 24px;
    }
    /* Sur petit écran, la liste par étapes suffit : le graphe serait illisible. */
    @media (max-width: 899px) {
      .graph {
        display: none;
      }
    }
    .level {
      margin-bottom: 20px;
    }
    h3 {
      font-size: 18px;
      margin: 16px 0 8px;
    }
    .steps {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 12px;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
    }
    .step {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
      border-left: 4px solid var(--line);
      h4 {
        margin: 0;
        font-size: 17px;
      }
      p {
        margin: 0;
      }
      .btn {
        align-self: flex-start;
        margin-top: auto;
      }
    }
    .step.st-terminee {
      border-left-color: var(--good);
    }
    .step.st-prete,
    .step.st-en-cours {
      border-left-color: var(--accent-fill);
    }
    .step.st-bientot {
      border-left-style: dashed;
    }
    .chip-status {
      font-size: 13px;
      font-weight: 600;
      color: var(--muted);
    }
    .st-terminee .chip-status {
      color: var(--good);
    }
    .warn {
      color: var(--warn);
    }
  `,
})
export class CursusPage {
  private readonly auth = inject(AuthService);
  readonly id = input.required<string>();
  protected readonly labels = LABELS.cursus;
  protected readonly learning = LABELS.learning;

  protected readonly cursus = httpResource<CursusView>(() => {
    const me = this.auth.me();
    return me
      ? {
          url: `/api/cursus/${encodeURIComponent(this.id())}`,
          params: { espace: me.space, compte: me.actor.id },
        }
      : undefined;
  });

  private readonly byId = computed(
    () => new Map((this.cursus.value()?.etapes ?? []).map((s) => [s.formation, s])),
  );

  /** Les étapes, dans l'ordre des niveaux calculés par l'API. */
  protected readonly levels = computed(() => {
    const c = this.cursus.value();
    const byId = this.byId();
    return (c?.niveaux ?? []).map((ids) => ids.map((id) => byId.get(id)!));
  });

  protected readonly suggested = computed(
    () => this.cursus.value()?.etapes.find((s) => s.suivante) ?? null,
  );

  protected titles(ids: readonly string[]): string {
    return ids.map((id) => this.byId().get(id)?.titre ?? id).join(', ');
  }

  protected actionFor(step: CursusStepView): string {
    return step.statut === 'terminee'
      ? this.labels.review
      : step.statut === 'en-cours'
        ? this.labels.resume
        : this.labels.start;
  }
}
