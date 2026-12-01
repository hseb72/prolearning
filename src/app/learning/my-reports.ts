import { httpResource } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import type { ReportView } from '@shared/feedback';
import { formatDate } from '../catalog/dates';
import { AuthService } from '../core/auth';
import { LABELS } from '../labels';
import { Tag } from '../ui/tag';

/**
 * « Mes signalements », en bas de « Mes demandes » : ce que la personne a signalé dans les
 * parcours, et la réponse de l'équipe formation. Rien ne s'affiche tant qu'il n'y en a pas.
 */
@Component({
  selector: 'app-my-reports',
  imports: [Tag],
  template: `
    @if (data.value()?.length) {
      <section class="mine" aria-labelledby="my-reports-title">
        <h2 id="my-reports-title">{{ labels.title }}</h2>
        <p class="muted small">{{ labels.intro }}</p>
        <ul class="list" role="list">
          @for (r of data.value(); track r.id) {
            <li class="card">
              <div class="head">
                <h3>{{ categories[r.categorie] }}</h3>
                <app-tag>{{ statuses[r.statut] }}</app-tag>
              </div>
              <p class="small muted">{{ where(r) }} · {{ date(r.creeLe) }}</p>
              <p class="text">{{ r.description }}</p>
              @if (r.reponse) {
                <p class="answer">
                  <span class="small muted">{{ labels.answer }} :</span> {{ r.reponse }}
                </p>
              }
            </li>
          }
        </ul>
      </section>
    }
  `,
  styles: `
    .mine {
      margin-top: 32px;
    }
    h2 {
      font-size: 20px;
      margin: 0 0 4px;
    }
    h3 {
      font-size: 16px;
      margin: 0;
    }
    .list {
      list-style: none;
      padding: 0;
      margin: 12px 0 0;
      display: grid;
      gap: 10px;
    }
    .card {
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
    p {
      margin: 0;
    }
    .text,
    .answer {
      white-space: pre-line;
    }
    .answer {
      border-left: 3px solid var(--accent-fill);
      padding-left: 10px;
    }
  `,
})
export class MyReports {
  private readonly auth = inject(AuthService);
  protected readonly labels = LABELS.feedback.mine;
  protected readonly categories = LABELS.feedback.report.categoriesShort;
  protected readonly statuses = LABELS.feedback.statuses;

  protected readonly data = httpResource<ReportView[]>(() => {
    const me = this.auth.me();
    return me
      ? { url: '/api/signalements/mes', params: { espace: me.space, compte: me.actor.id } }
      : undefined;
  });

  protected where(r: ReportView): string {
    return [r.formationTitre, r.moduleTitre, r.activiteTitre].filter(Boolean).join(' › ');
  }

  protected date(iso: string): string {
    return formatDate(iso);
  }
}
