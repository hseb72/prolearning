import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { CursusCard } from '@shared/cursus';
import { LABELS } from '../../labels';
import { Tag } from '../../ui/tag';

/**
 * Cartes des cursus de l'espace, avec la progression de la personne : dans « Mon parcours
 * en ligne » et dans le catalogue. Un brouillon n'est listé que pour l'équipe formation.
 */
@Component({
  selector: 'app-cursus-cards',
  imports: [RouterLink, Tag],
  template: `
    <div class="grid">
      @for (c of cursus(); track c.id) {
        <article class="card cursus-card">
          <p class="eyebrow">{{ labels.eyebrow }}</p>
          <h3>{{ c.titre }}</h3>
          @if (withSummary() && c.resume) {
            <p class="small">{{ c.resume }}</p>
          }
          <p class="small muted">
            {{ labels.cardInfo(c.terminees, c.total, c.disponibles) }}
          </p>
          @if (!c.publie) {
            <app-tag>{{ labels.draftTag }}</app-tag>
          }
          <a
            class="btn small"
            [routerLink]="['/cursus', c.id]"
            [attr.aria-label]="labels.openLabel(c.titre)"
            >{{ labels.open }}</a
          >
        </article>
      }
    </div>
  `,
  styles: `
    .cursus-card {
      display: flex;
      flex-direction: column;
      gap: 6px;
      h3,
      p {
        margin: 0;
      }
      app-tag {
        align-self: flex-start;
      }
      .btn {
        align-self: flex-start;
        margin-top: auto;
      }
    }
  `,
})
export class CursusCards {
  readonly cursus = input.required<CursusCard[]>();
  /** Affiche le résumé du cursus (catalogue). */
  readonly withSummary = input(false);
  protected readonly labels = LABELS.cursus;
}
