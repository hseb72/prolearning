import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import {
  MAX_FEEDBACK_TEXT,
  REPORT_CATEGORIES,
  type ReportCategory,
  type ReportContext,
} from '@shared/feedback';
import { firstValueFrom } from 'rxjs';
import { LABELS } from '../labels';
import { Dialog } from '../ui/dialog';
import { ToastService } from '../ui/toast';

/** Contexte technique joint au signalement : rien d'autre que ce qui aide à reproduire. */
function technicalContext(): ReportContext {
  const theme = document.documentElement.dataset['theme'];
  const dark = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  return {
    navigateur: navigator.userAgent.slice(0, 200),
    ecran: `${window.innerWidth}×${window.innerHeight}`,
    theme: dark ? 'sombre' : 'clair',
  };
}

/**
 * « Signaler un problème » sur une activité : nature du problème et description ; le
 * parcours, le module, l'activité et le contexte technique sont joints d'office.
 */
@Component({
  selector: 'app-report-problem',
  imports: [Dialog],
  template: `
    <button class="link report-open" type="button" (click)="show()">
      <span aria-hidden="true">⚑</span> {{ labels.open }}
    </button>
    <app-dialog labelledBy="report-title" [(open)]="open">
      <h2 id="report-title">{{ labels.title }}</h2>
      <p class="muted small">{{ labels.intro(where()) }}</p>
      <form class="f" (submit)="send($event)">
        <fieldset class="fld cats">
          <legend class="l">{{ labels.category }}</legend>
          @for (c of categories; track c) {
            <label class="radio">
              <input
                type="radio"
                name="report-category"
                [value]="c"
                [checked]="category() === c"
                (change)="category.set(c)"
              />
              <span>{{ labels.categories[c] }}</span>
            </label>
          }
        </fieldset>
        <div class="fld">
          <label class="l" for="report-description">{{ labels.description }}</label>
          <small id="report-description-hint">{{ labels.descriptionHint }}</small>
          <textarea
            id="report-description"
            class="inp"
            rows="4"
            aria-required="true"
            [attr.maxlength]="max"
            aria-describedby="report-description-hint"
            [value]="description()"
            (input)="description.set($any($event.target).value)"
          ></textarea>
        </div>
        <p class="small muted">{{ labels.technical }}</p>
        <div aria-live="polite">
          @if (error(); as e) {
            <p class="fb bad" role="alert">{{ e }}</p>
          }
        </div>
        <div class="acts">
          <button class="btn ghost" type="button" (click)="open.set(false)">
            {{ labels.cancel }}
          </button>
          <button class="btn" type="submit" [disabled]="busy()">{{ labels.send }}</button>
        </div>
      </form>
    </app-dialog>
  `,
  styles: `
    .report-open {
      font-size: 14px;
    }
    .cats {
      border: 0;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 6px;
    }
    .cats legend {
      padding: 0;
      margin-bottom: 4px;
      font-weight: 600;
    }
    .radio {
      display: flex;
      gap: 10px;
      align-items: flex-start;
      cursor: pointer;
    }
    .radio input {
      margin-top: 4px;
    }
  `,
})
export class ReportProblem {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);
  readonly formationId = input.required<string>();
  readonly moduleId = input.required<string>();
  readonly activiteId = input.required<string>();
  /** « Module 2 › Les artefacts », rappelé dans le dialogue. */
  readonly where = input.required<string>();
  protected readonly labels = LABELS.feedback.report;
  protected readonly categories = REPORT_CATEGORIES;
  protected readonly max = MAX_FEEDBACK_TEXT;
  protected readonly open = signal(false);
  protected readonly category = signal<ReportCategory>('inaccessible');
  protected readonly description = signal('');
  protected readonly error = signal<string | null>(null);
  protected readonly busy = signal(false);

  protected show(): void {
    this.category.set('inaccessible');
    this.description.set('');
    this.error.set(null);
    this.open.set(true);
  }

  protected async send(event: Event): Promise<void> {
    event.preventDefault();
    const description = this.description().trim();
    if (!description) {
      this.error.set(this.labels.required);
      return;
    }
    this.busy.set(true);
    this.error.set(null);
    try {
      await firstValueFrom(
        this.http.post(`/api/parcours/${encodeURIComponent(this.formationId())}/signalements`, {
          module: this.moduleId(),
          activite: this.activiteId(),
          categorie: this.category(),
          description,
          contexte: technicalContext(),
        }),
      );
      this.open.set(false);
      this.toast.show(this.labels.sent);
    } catch (error) {
      this.error.set(
        error instanceof HttpErrorResponse && typeof error.error?.message === 'string'
          ? error.error.message
          : this.labels.failed,
      );
    } finally {
      this.busy.set(false);
    }
  }
}
