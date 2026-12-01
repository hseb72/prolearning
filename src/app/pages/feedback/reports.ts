import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import {
  REPORT_STATUSES,
  type ReportCounts,
  type ReportStatus,
  type ReportView,
} from '@shared/feedback';
import { firstValueFrom } from 'rxjs';
import { formatDateTime } from '../../catalog/dates';
import { AuthService } from '../../core/auth';
import { apiMessage } from '../../core/requests';
import { AdminNav } from '../../layout/admin-nav';
import { LABELS } from '../../labels';
import { EmptyState } from '../../ui/empty';
import { FilterChips, type ChipOption } from '../../ui/filter-chips';
import { Tag } from '../../ui/tag';
import { ToastService } from '../../ui/toast';

type Filter = 'all' | ReportStatus;

interface Queue {
  signalements: ReportView[];
  compteurs: ReportCounts;
}

/** Administration › Signalements : problèmes signalés dans les parcours, et leur traitement. */
@Component({
  selector: 'app-reports',
  imports: [AdminNav, EmptyState, FilterChips, Tag],
  template: `
    <app-admin-nav />
    <p class="eyebrow">{{ labels.eyebrow }}</p>
    <h1>{{ labels.reportsTitle }}</h1>
    <p class="lead">{{ labels.reportsIntro }}</p>

    <div class="filters">
      <app-filter-chips [label]="labels.filter" [options]="options()" [(value)]="filter" />
    </div>

    @if (data.isLoading() && !data.hasValue()) {
      <p role="status">{{ labels.loading }}</p>
    } @else if (data.error()) {
      <p class="fb bad" role="alert">{{ labels.loadFailed }}</p>
    } @else if (data.value(); as d) {
      @if (!d.signalements.length) {
        <app-empty class="card">{{ labels.empty }}</app-empty>
      }
      <ul class="list" role="list">
        @for (r of d.signalements; track r.id) {
          <li class="card report">
            <div class="head">
              <h2>{{ report.categoriesShort[r.categorie] }}</h2>
              <app-tag>{{ statuses[r.statut] }}</app-tag>
            </div>
            <p class="small">
              <span class="muted">{{ labels.where }} :</span>
              {{ where(r) }} <span class="muted">({{ labels.version(r.version) }})</span>
            </p>
            <p class="desc">{{ r.description }}</p>
            <p class="small muted">
              {{ labels.reporter }} {{ r.auteur }} · {{ when(r.creeLe) }}
              @if (context(r); as c) {
                · {{ labels.context }} : {{ c }}
              }
            </p>
            @if (r.traitePar) {
              <p class="small muted">{{ labels.handledBy(r.traitePar) }}</p>
            }
            <form class="f" (submit)="update($event, r)">
              <div class="row">
                <div class="fld">
                  <label class="l" [for]="'report-status-' + r.id">{{ labels.setStatus }}</label>
                  <select class="inp" [id]="'report-status-' + r.id" [name]="'status-' + r.id">
                    @for (s of statusValues; track s) {
                      <option [value]="s" [selected]="s === r.statut">{{ statuses[s] }}</option>
                    }
                  </select>
                </div>
              </div>
              <div class="fld">
                <label class="l" [for]="'report-response-' + r.id">{{ labels.response }}</label>
                <small [id]="'report-response-hint-' + r.id">{{ labels.responseHint }}</small>
                <textarea
                  class="inp"
                  rows="2"
                  maxlength="2000"
                  [id]="'report-response-' + r.id"
                  [name]="'response-' + r.id"
                  [attr.aria-describedby]="'report-response-hint-' + r.id"
                  [value]="r.reponse"
                ></textarea>
              </div>
              <div class="acts">
                <button class="btn small" type="submit" [disabled]="busy() === r.id">
                  {{ labels.apply }}
                </button>
              </div>
            </form>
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
    .report {
      display: grid;
      gap: 6px;
    }
    .head {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
      justify-content: space-between;
    }
    h2 {
      font-size: 17px;
      margin: 0;
    }
    p {
      margin: 0;
    }
    .desc {
      white-space: pre-line;
    }
    .row {
      max-width: 260px;
    }
    form {
      margin-top: 8px;
      padding-top: 10px;
      border-top: 1px solid var(--line);
    }
  `,
})
export class ReportsPage {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  protected readonly labels = LABELS.feedback.admin;
  protected readonly report = LABELS.feedback.report;
  protected readonly statuses = LABELS.feedback.statuses;
  protected readonly statusValues = REPORT_STATUSES;
  protected readonly filter = signal<Filter>('all');
  protected readonly busy = signal<number | null>(null);

  protected readonly data = httpResource<Queue>(() => {
    const me = this.auth.me();
    const statut = this.filter();
    return me
      ? {
          url: '/api/signalements',
          params: {
            espace: me.space,
            compte: me.actor.id,
            ...(statut === 'all' ? {} : { statut }),
          },
        }
      : undefined;
  });

  /** Pastilles avec leur nombre, gardé pendant le rechargement d'un filtre. */
  private readonly counts = signal<ReportCounts | null>(null);
  protected readonly options = computed<ChipOption<Filter>[]>(() => {
    const counts = this.data.value()?.compteurs ?? this.counts();
    const n = (s: ReportStatus) => (counts ? ` (${counts[s]})` : '');
    return [
      { value: 'all', label: this.labels.all },
      ...REPORT_STATUSES.map((s) => ({ value: s, label: `${this.statuses[s]}${n(s)}` })),
    ];
  });

  protected where(r: ReportView): string {
    return [r.formationTitre, r.moduleTitre, r.activiteTitre].filter(Boolean).join(' › ');
  }

  protected when(iso: string): string {
    return formatDateTime(iso);
  }

  protected context(r: ReportView): string {
    const c = r.contexte ?? {};
    return [c.ecran, c.theme, c.navigateur].filter(Boolean).join(' · ');
  }

  protected async update(event: Event, r: ReportView): Promise<void> {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const statut = (form.elements.namedItem(`status-${r.id}`) as HTMLSelectElement).value;
    const reponse = (form.elements.namedItem(`response-${r.id}`) as HTMLTextAreaElement).value;
    this.busy.set(r.id);
    try {
      const updated = await firstValueFrom(
        this.http.put<ReportView>(`/api/signalements/${r.id}`, { statut, reponse }),
      );
      this.toast.show(this.labels.updated(this.statuses[updated.statut]!));
      this.counts.set(this.data.value()?.compteurs ?? null);
      this.data.reload();
    } catch (error) {
      this.toast.show(apiMessage(error, this.labels.updateFailed));
    } finally {
      this.busy.set(null);
    }
  }
}
