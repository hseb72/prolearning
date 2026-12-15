import { HttpClient, httpResource } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { MIN_STARS, type RatingDetail, type RatingSummary } from '@shared/feedback';
import { firstValueFrom } from 'rxjs';
import { formatDate } from '../../catalog/dates';
import { AuthService } from '../../core/auth';
import { AdminNav } from '../../layout/admin-nav';
import { LABELS } from '../../labels';
import { EmptyState } from '../../ui/empty';

/** Administration › Avis : notes et commentaires des apprenants, par parcours, anonymes. */
@Component({
  selector: 'app-ratings',
  imports: [AdminNav, EmptyState],
  template: `
    <app-admin-nav />
    <p class="eyebrow">{{ labels.eyebrow }}</p>
    <h1>{{ labels.ratingsTitle }}</h1>
    <p class="lead">{{ labels.ratingsIntro }}</p>

    @if (data.isLoading() && !data.hasValue()) {
      <p role="status">{{ labels.loading }}</p>
    } @else if (data.error()) {
      <p class="fb bad" role="alert">{{ labels.loadFailed }}</p>
    } @else if (data.value(); as list) {
      @if (!list.length) {
        <app-empty class="card">{{ labels.ratingsEmpty }}</app-empty>
      }
      <ul class="list" role="list">
        @for (s of list; track s.formationId) {
          <li class="card summary">
            <h2>{{ s.formationTitre }}</h2>
            @if (s.moyenne === null) {
              <p class="muted">{{ labels.noRating }}</p>
            } @else {
              <p class="avg">
                <span aria-hidden="true">★</span>
                {{ rating.average(s.moyenne, s.nombre) }}
              </p>
              <div class="bars" role="img" [attr.aria-label]="distributionLabel(s)">
                @for (n of reversed(s.repartition); track $index) {
                  @let stars = s.repartition.length - 1 - $index + minStars;
                  <div class="bar" aria-hidden="true">
                    <span class="k">{{ stars }}★</span>
                    <span class="track"
                      ><span class="fill" [style.width.%]="(n / s.nombre) * 100"></span
                    ></span>
                    <span class="n">{{ n }}</span>
                  </div>
                }
              </div>
              <button
                class="link"
                type="button"
                [attr.aria-expanded]="open() === s.formationId"
                [attr.aria-controls]="'ratings-' + s.formationId"
                (click)="toggle(s)"
              >
                {{ open() === s.formationId ? labels.hide : labels.show }}
              </button>
              @if (open() === s.formationId) {
                <div [id]="'ratings-' + s.formationId">
                  <h3>{{ labels.comments }}</h3>
                  @if (!comments().length) {
                    <p class="muted small">{{ labels.noComment }}</p>
                  }
                  <ul class="comments" role="list">
                    @for (a of comments(); track $index) {
                      <li>
                        <p class="small muted">
                          <span aria-hidden="true">{{ starsText(a.etoiles) }}</span>
                          <span class="visually-hidden">{{ rating.star(a.etoiles) }}</span>
                          · {{ date(a.le) }} · {{ labels.version(a.version) }}
                        </p>
                        <p class="text">{{ a.commentaire }}</p>
                      </li>
                    }
                  </ul>
                </div>
              }
            }
          </li>
        }
      </ul>
    }
  `,
  styles: `
    .list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 12px;
    }
    .summary {
      display: grid;
      gap: 8px;
    }
    h2 {
      font-size: 18px;
      margin: 0;
    }
    h3 {
      font-size: 15px;
      margin: 8px 0 4px;
    }
    p {
      margin: 0;
    }
    .avg {
      font-weight: 600;
      span {
        color: var(--accent);
      }
    }
    .bars {
      display: grid;
      gap: 3px;
      max-width: 360px;
    }
    .bar {
      display: grid;
      grid-template-columns: 32px 1fr 28px;
      gap: 8px;
      align-items: center;
      font-size: 13px;
    }
    .track {
      height: 8px;
      background: var(--chip);
      border-radius: 4px;
      overflow: hidden;
    }
    .fill {
      display: block;
      height: 100%;
      background: var(--accent-fill);
    }
    .n {
      text-align: right;
    }
    .comments {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 10px;
    }
    .comments li {
      border-left: 3px solid var(--line);
      padding-left: 10px;
    }
    .text {
      white-space: pre-line;
    }
  `,
})
export class RatingsPage {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  protected readonly labels = LABELS.feedback.admin;
  protected readonly rating = LABELS.feedback.rating;
  protected readonly open = signal<string | null>(null);
  protected readonly comments = signal<RatingDetail['avis']>([]);

  protected readonly data = httpResource<RatingSummary[]>(() => {
    const me = this.auth.me();
    return me ? { url: '/api/avis', params: { espace: me.space, compte: me.actor.id } } : undefined;
  });

  protected readonly minStars = MIN_STARS;

  protected reversed(values: number[]): number[] {
    return [...values].reverse();
  }

  protected distributionLabel(s: RatingSummary): string {
    return `${this.labels.distribution} : ${s.repartition
      .map((n, i) => this.labels.distributionRow(i + MIN_STARS, n))
      .reverse()
      .join(', ')}`;
  }

  protected starsText(n: number): string {
    return '★'.repeat(n);
  }

  protected date(iso: string): string {
    return formatDate(iso);
  }

  protected async toggle(s: RatingSummary): Promise<void> {
    if (this.open() === s.formationId) {
      this.open.set(null);
      return;
    }
    const detail = await firstValueFrom(
      this.http.get<RatingDetail>(`/api/avis/${encodeURIComponent(s.formationId)}`),
    );
    this.comments.set(detail.avis.filter((a) => a.commentaire));
    this.open.set(s.formationId);
  }
}
