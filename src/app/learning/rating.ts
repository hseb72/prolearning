import { HttpClient, HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import {
  MAX_FEEDBACK_TEXT,
  MAX_STARS,
  type MyRating,
  type MyRatingResponse,
} from '@shared/feedback';
import { firstValueFrom } from 'rxjs';
import { formatDate } from '../catalog/dates';
import { AuthService } from '../core/auth';
import { LABELS } from '../labels';
import { ToastService } from '../ui/toast';

/**
 * Avis de l'apprenant sur un parcours terminé : 0 à 5 étoiles et un commentaire facultatif,
 * modifiable ou retirable. Les étoiles sont des boutons radio (flèches au clavier).
 */
@Component({
  selector: 'app-rating',
  template: `
    <section class="card rating" aria-labelledby="rating-title">
      <h2 id="rating-title">{{ labels.title }}</h2>
      @if (data.error()) {
        <p class="fb bad" role="alert">{{ labels.loadFailed }}</p>
      } @else if (data.value(); as d) {
        @if (!d.peutNoter && !d.avis) {
          <p class="small muted">{{ labels.notYet }}</p>
        } @else {
          <p class="small muted">{{ labels.intro }}</p>
          @if (d.avis; as a) {
            <p class="small">{{ labels.yours(a.etoiles, date(a.misAJourLe)) }}</p>
          }
          <form class="f" (submit)="save($event)">
            <fieldset class="stars">
              <legend>{{ labels.starsLegend }}</legend>
              <div class="row">
                @for (n of values; track n) {
                  <label
                    [class.on]="stars() !== null && n <= stars()! && n > 0"
                    [class.zero]="n === 0"
                  >
                    <input
                      type="radio"
                      name="rating-stars"
                      [value]="n"
                      [checked]="stars() === n"
                      (change)="stars.set(n)"
                    />
                    <span aria-hidden="true">{{ n === 0 ? '0' : '★' }}</span>
                    <span class="visually-hidden">{{ labels.star(n) }}</span>
                  </label>
                }
              </div>
            </fieldset>
            <div class="fld">
              <label class="l" for="rating-comment">{{ labels.comment }}</label>
              <small id="rating-comment-hint">{{ labels.commentHint }}</small>
              <textarea
                id="rating-comment"
                class="inp"
                rows="3"
                [attr.maxlength]="max"
                aria-describedby="rating-comment-hint"
                [value]="comment()"
                (input)="comment.set($any($event.target).value)"
              ></textarea>
            </div>
            <div class="actions">
              <button class="btn" type="submit" [disabled]="busy()">
                {{ d.avis ? labels.update : labels.save }}
              </button>
              @if (d.avis) {
                <button class="btn ghost" type="button" [disabled]="busy()" (click)="remove()">
                  {{ labels.remove }}
                </button>
              }
            </div>
          </form>
        }
      }
    </section>
  `,
  styles: `
    .rating {
      display: grid;
      gap: 10px;
      margin: 16px 0;
    }
    h2 {
      font-size: 18px;
      margin: 0;
    }
    p {
      margin: 0;
    }
    form {
      display: grid;
      gap: 8px;
    }
    .stars {
      border: 0;
      padding: 0;
      margin: 0 0 6px;
      min-width: 0;
    }
    .stars legend {
      color: var(--ink);
      padding: 0;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    .stars label {
      position: relative;
      display: inline-grid;
      place-items: center;
      min-width: 44px;
      min-height: 44px;
      font-size: 26px;
      line-height: 1;
      color: var(--muted);
      cursor: pointer;
      border-radius: 8px;
    }
    .stars label.zero {
      font-size: 15px;
      font-weight: 600;
    }
    .stars label.on {
      color: var(--accent);
    }
    .stars input {
      position: absolute;
      opacity: 0;
      inset: 0;
      margin: 0;
      cursor: pointer;
    }
    .stars label:has(input:focus-visible) {
      outline: 3px solid var(--accent);
      outline-offset: 2px;
    }
    .stars label:has(input:checked) {
      background: var(--chip);
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
  `,
})
export class Rating {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  readonly formationId = input.required<string>();
  /** Parcours terminé sur cette page : recharge l'avis (le formulaire s'ouvre). */
  readonly finished = input(false);
  protected readonly labels = LABELS.feedback.rating;
  protected readonly values = Array.from({ length: MAX_STARS + 1 }, (_, i) => i);
  protected readonly max = MAX_FEEDBACK_TEXT;
  protected readonly stars = signal<number | null>(null);
  protected readonly comment = signal('');
  protected readonly busy = signal(false);

  protected readonly data = httpResource<MyRatingResponse>(() => {
    const me = this.auth.me();
    this.finished();
    return me
      ? {
          url: `/api/parcours/${encodeURIComponent(this.formationId())}/avis`,
          params: { espace: me.space, compte: me.actor.id },
        }
      : undefined;
  });
  private readonly saved = computed(() => this.data.value()?.avis ?? null);

  constructor() {
    // Le formulaire part de l'avis enregistré.
    effect(() => {
      const avis = this.saved();
      untracked(() => this.fill(avis));
    });
  }

  private fill(avis: MyRating | null): void {
    this.stars.set(avis?.etoiles ?? null);
    this.comment.set(avis?.commentaire ?? '');
  }

  protected date(iso: string): string {
    return formatDate(iso);
  }

  protected async save(event: Event): Promise<void> {
    event.preventDefault();
    const etoiles = this.stars();
    if (etoiles === null) {
      this.toast.show(this.labels.chooseFirst);
      return;
    }
    await this.run(async () => {
      const avis = await firstValueFrom(
        this.http.put<MyRating>(this.url(), { etoiles, commentaire: this.comment() }),
      );
      this.data.set({ peutNoter: true, avis });
      this.toast.show(this.labels.saved);
    });
  }

  protected async remove(): Promise<void> {
    await this.run(async () => {
      await firstValueFrom(this.http.delete(this.url()));
      this.data.set({ peutNoter: this.data.value()?.peutNoter ?? true, avis: null });
      this.fill(null);
      this.toast.show(this.labels.removed);
    });
  }

  private url(): string {
    return `/api/parcours/${encodeURIComponent(this.formationId())}/avis`;
  }

  private async run(work: () => Promise<void>): Promise<void> {
    this.busy.set(true);
    try {
      await work();
    } catch (error) {
      this.toast.show(
        error instanceof HttpErrorResponse && typeof error.error?.message === 'string'
          ? error.error.message
          : this.labels.failed,
      );
    } finally {
      this.busy.set(false);
    }
  }
}
