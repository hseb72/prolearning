import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import type { FormationOption } from '@shared/catalog';
import {
  CURSUS_ID_PATTERN,
  cursusLevels,
  cursusProblems,
  MAX_CURSUS_STEPS,
  type CursusStepInput,
} from '@shared/cursus';
import { AuthService } from '../../core/auth';
import { CursusService } from '../../core/cursus';
import { AdminNav } from '../../layout/admin-nav';
import { LABELS } from '../../labels';
import { ToastService } from '../../ui/toast';

/** Une étape en cours de saisie, avec une clé stable pour l'affichage. */
interface StepDraft extends CursusStepInput {
  key: number;
}

/**
 * Création ou modification d'un cursus (équipe formation). Les étapes se déduisent des
 * prérequis et s'affichent à mesure ; une boucle ou un doublon est signalé avant l'envoi,
 * avec les mêmes contrôles que l'API (shared/cursus.ts).
 */
@Component({
  selector: 'app-cursus-form',
  imports: [AdminNav, RouterLink],
  template: `
    <app-admin-nav />
    <p class="crumbs">
      <a routerLink="/administration/cursus">← {{ f.back }}</a>
    </p>
    <h1>{{ id() ? f.editTitle(titre() || id()!) : f.newTitle }}</h1>

    @if (id() && !loaded()) {
      <p role="status">{{ labels.loading }}</p>
    } @else {
      <form class="card f" (submit)="save($event)">
        @if (!id()) {
          <div class="fld">
            <label class="l" for="cursus-id">{{ f.id }}</label>
            <small id="cursus-id-hint">{{ f.idHint }}</small>
            <input
              class="inp"
              id="cursus-id"
              type="text"
              required
              maxlength="64"
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              aria-describedby="cursus-id-hint"
              [value]="slug()"
              (input)="slug.set($any($event.target).value)"
            />
          </div>
        }
        <div class="fld">
          <label class="l" for="cursus-titre">{{ f.titre }}</label>
          <input
            class="inp"
            id="cursus-titre"
            type="text"
            required
            maxlength="200"
            [value]="titre()"
            (input)="titre.set($any($event.target).value)"
          />
        </div>
        <div class="fld">
          <label class="l" for="cursus-resume">{{ f.resume }}</label>
          <textarea
            class="inp"
            id="cursus-resume"
            maxlength="2000"
            [value]="resume()"
            (input)="resume.set($any($event.target).value)"
          ></textarea>
        </div>
        <div class="fld">
          <label class="l" for="cursus-public">{{ f.public }}</label>
          <input
            class="inp"
            id="cursus-public"
            type="text"
            maxlength="2000"
            [value]="audience()"
            (input)="audience.set($any($event.target).value)"
          />
        </div>
        <label class="chk">
          <input
            type="checkbox"
            [checked]="publie()"
            (change)="publie.set($any($event.target).checked)"
          />
          <span>{{ f.publie }}</span>
        </label>

        <h2>{{ f.steps }}</h2>
        <p class="small muted">{{ f.stepsHint }}</p>
        <datalist id="cursus-formations">
          @for (o of options.value() ?? []; track o.id) {
            <option [value]="o.id">{{ o.titre }}</option>
          }
        </datalist>

        <ol class="steps">
          @for (s of steps(); track s.key; let i = $index; let first = $first; let last = $last) {
            <li class="step">
              <fieldset>
                <legend>{{ f.step(i + 1) }}</legend>
                <div class="row2">
                  <div class="fld">
                    <label class="l" [for]="'step-formation-' + s.key">{{ f.formation }}</label>
                    <small [id]="'step-formation-hint-' + s.key">
                      {{ f.formationHint }}
                      @if (s.formation) {
                        ({{ known().has(s.formation) ? f.published : f.upcoming }})
                      }
                    </small>
                    <input
                      class="inp"
                      type="text"
                      required
                      maxlength="64"
                      pattern="[a-z0-9]+(-[a-z0-9]+)*"
                      list="cursus-formations"
                      [id]="'step-formation-' + s.key"
                      [attr.aria-describedby]="'step-formation-hint-' + s.key"
                      [value]="s.formation"
                      (change)="setFormation(s.key, $any($event.target).value)"
                    />
                  </div>
                  <div class="fld">
                    <label class="l" [for]="'step-titre-' + s.key">{{ f.titrePrevu }}</label>
                    <small [id]="'step-titre-hint-' + s.key">{{ f.titrePrevuHint }}</small>
                    <input
                      class="inp"
                      type="text"
                      required
                      maxlength="200"
                      [id]="'step-titre-' + s.key"
                      [attr.aria-describedby]="'step-titre-hint-' + s.key"
                      [value]="s.titre"
                      (input)="patch(s.key, { titre: $any($event.target).value })"
                    />
                  </div>
                </div>
                <div class="fld">
                  <label class="l" [for]="'step-resume-' + s.key">{{ f.stepResume }}</label>
                  <input
                    class="inp"
                    type="text"
                    maxlength="2000"
                    [id]="'step-resume-' + s.key"
                    [value]="s.resume"
                    (input)="patch(s.key, { resume: $any($event.target).value })"
                  />
                </div>
                <fieldset class="prereqs">
                  <legend class="l">{{ f.prerequis }}</legend>
                  @let others = othersThan(s.key);
                  @if (!others.length) {
                    <p class="small muted">{{ f.noOther }}</p>
                  }
                  @for (o of others; track o.key) {
                    <label class="chk">
                      <input
                        type="checkbox"
                        [checked]="s.prerequis.includes(o.formation)"
                        (change)="togglePrereq(s.key, o.formation, $any($event.target).checked)"
                      />
                      <span>{{ o.titre || o.formation }}</span>
                    </label>
                  }
                </fieldset>
                <div class="acts">
                  <button
                    class="btn ghost small"
                    type="button"
                    [disabled]="first"
                    [attr.aria-label]="f.up(i + 1)"
                    (click)="move(i, -1)"
                  >
                    ↑
                  </button>
                  <button
                    class="btn ghost small"
                    type="button"
                    [disabled]="last"
                    [attr.aria-label]="f.down(i + 1)"
                    (click)="move(i, 1)"
                  >
                    ↓
                  </button>
                  <button class="btn ghost small" type="button" (click)="removeStep(s.key)">
                    {{ f.removeStep(i + 1) }}
                  </button>
                </div>
              </fieldset>
            </li>
          }
        </ol>
        <p>
          <button
            class="btn ghost"
            type="button"
            [disabled]="steps().length >= maxSteps"
            (click)="addStep()"
          >
            {{ f.add }}
          </button>
        </p>

        <div aria-live="polite">
          @if (problems().length) {
            <div class="fb bad">
              <strong>{{ f.problems }}</strong>
              <ul>
                @for (p of problems(); track p) {
                  <li>{{ p }}</li>
                }
              </ul>
            </div>
          } @else if (levels().length) {
            <div class="fb">
              <strong>{{ f.preview }}</strong>
              <ol>
                @for (level of levels(); track $index) {
                  <li>{{ level }}</li>
                }
              </ol>
            </div>
          }
          @if (error(); as e) {
            <p class="fb bad" role="alert">{{ e }}</p>
          }
        </div>
        <div class="acts">
          <button class="btn" type="submit" [disabled]="busy()">{{ f.save }}</button>
          <a class="btn ghost" routerLink="/administration/cursus">{{ f.cancel }}</a>
        </div>
      </form>
    }
  `,
  styles: `
    .steps {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 12px;
    }
    fieldset {
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 12px 14px;
      margin: 0;
      min-width: 0;
    }
    legend {
      font-weight: 600;
      padding: 0 6px;
    }
    .prereqs {
      border: 0;
      padding: 0;
      margin: 8px 0;
      display: flex;
      flex-wrap: wrap;
      gap: 4px 16px;
      legend {
        padding: 0;
        margin-bottom: 4px;
      }
    }
    .acts {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .fb ul,
    .fb ol {
      margin: 6px 0 0;
      padding-left: 20px;
    }
  `,
})
export class CursusFormPage {
  private readonly auth = inject(AuthService);
  private readonly service = inject(CursusService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  /** Cursus à modifier ; absent pour une création. */
  readonly id = input<string>();
  protected readonly labels = LABELS.cursus;
  protected readonly f = LABELS.cursus.form;
  protected readonly maxSteps = MAX_CURSUS_STEPS;

  protected readonly slug = signal('');
  protected readonly titre = signal('');
  protected readonly resume = signal('');
  protected readonly audience = signal('');
  protected readonly publie = signal(false);
  protected readonly steps = signal<StepDraft[]>([]);
  protected readonly loaded = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  private nextKey = 1;

  protected readonly options = httpResource<FormationOption[]>(() => {
    const me = this.auth.me();
    return me
      ? { url: '/api/catalogue-parcours', params: { espace: me.space, compte: me.actor.id } }
      : undefined;
  });
  protected readonly known = computed(
    () => new Map((this.options.value() ?? []).map((o) => [o.id, o.titre])),
  );

  private readonly cleaned = computed(() =>
    this.steps().map((s) => ({
      formation: s.formation.trim(),
      titre: s.titre.trim(),
      resume: s.resume.trim(),
      prerequis: s.prerequis,
    })),
  );
  protected readonly problems = computed(() => {
    const steps = this.cleaned().filter((s) => s.formation);
    return steps.length ? cursusProblems(steps) : [];
  });
  /** Étapes calculées, en titres, pour vérifier le graphe avant de l'enregistrer. */
  protected readonly levels = computed(() => {
    const steps = this.cleaned().filter((s) => s.formation);
    if (!steps.length || this.problems().length) return [];
    const titles = new Map(steps.map((s) => [s.formation, s.titre || s.formation]));
    return cursusLevels(steps).map((ids) => ids.map((id) => titles.get(id)).join(', '));
  });

  constructor() {
    effect(() => {
      const id = this.id();
      if (id) void this.load(id);
      else untracked(() => this.steps().length || this.addStep());
    });
  }

  private async load(id: string): Promise<void> {
    try {
      const c = await this.service.definition(id);
      this.titre.set(c.titre);
      this.resume.set(c.resume);
      this.audience.set(c.public);
      this.publie.set(c.publie);
      this.steps.set(c.etapes.map((s) => ({ ...s, key: this.nextKey++ })));
    } catch {
      this.error.set(this.f.loadFailed);
    }
    this.loaded.set(true);
  }

  private async exists(id: string): Promise<boolean> {
    try {
      await this.service.definition(id);
      return true;
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 404) return false;
      throw error;
    }
  }

  protected othersThan(key: number): StepDraft[] {
    return this.steps().filter((s) => s.key !== key && s.formation.trim());
  }

  protected patch(key: number, change: Partial<CursusStepInput>): void {
    this.steps.update((list) => list.map((s) => (s.key === key ? { ...s, ...change } : s)));
  }

  /** Changer l'identifiant d'une étape met à jour les prérequis qui la citaient. */
  protected setFormation(key: number, value: string): void {
    const next = value.trim();
    const before = this.steps().find((s) => s.key === key)?.formation ?? '';
    const title = this.known().get(next);
    this.steps.update((list) =>
      list.map((s) =>
        s.key === key
          ? { ...s, formation: next, titre: s.titre || title || '' }
          : {
              ...s,
              prerequis: before
                ? s.prerequis.flatMap((p) => (p === before ? (next ? [next] : []) : [p]))
                : s.prerequis,
            },
      ),
    );
  }

  protected togglePrereq(key: number, formation: string, on: boolean): void {
    this.steps.update((list) =>
      list.map((s) =>
        s.key !== key
          ? s
          : {
              ...s,
              prerequis: on
                ? [...s.prerequis.filter((p) => p !== formation), formation]
                : s.prerequis.filter((p) => p !== formation),
            },
      ),
    );
  }

  protected addStep(): void {
    this.steps.update((list) => [
      ...list,
      { key: this.nextKey++, formation: '', titre: '', resume: '', prerequis: [] },
    ]);
  }

  protected removeStep(key: number): void {
    const gone = this.steps().find((s) => s.key === key)?.formation;
    this.steps.update((list) =>
      list
        .filter((s) => s.key !== key)
        .map((s) => ({ ...s, prerequis: s.prerequis.filter((p) => p !== gone) })),
    );
  }

  protected move(index: number, delta: number): void {
    this.steps.update((list) => {
      const copy = [...list];
      const [item] = copy.splice(index, 1);
      copy.splice(index + delta, 0, item!);
      return copy;
    });
  }

  protected async save(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    this.error.set(null);
    const id = this.id() ?? this.slug().trim();
    if (!CURSUS_ID_PATTERN.test(id)) {
      this.error.set(this.f.idHint);
      return;
    }
    if (this.problems().length) return;
    this.busy.set(true);
    try {
      // Une création ne remplace jamais un cursus existant.
      if (!this.id() && (await this.exists(id))) {
        this.error.set(this.f.idTaken);
        return;
      }
      await this.service.save(id, {
        titre: this.titre().trim(),
        resume: this.resume().trim(),
        public: this.audience().trim(),
        publie: this.publie(),
        etapes: this.cleaned(),
      });
      this.toast.show(this.f.saved);
      await this.router.navigate(['/cursus', id]);
    } catch (error) {
      const message = error instanceof HttpErrorResponse ? error.error?.message : null;
      this.error.set(typeof message === 'string' ? message : this.f.failed);
    } finally {
      this.busy.set(false);
    }
  }
}
