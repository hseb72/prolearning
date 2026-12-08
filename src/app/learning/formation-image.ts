import { Component, input, signal } from '@angular/core';
import { LABELS } from '../labels';

/**
 * Image jointe à une formation (archive `.formation.zip`), servie par l'API. Sans adresse
 * (image externe, refusée par la politique de sécurité) ou si elle ne se charge pas, son
 * texte de remplacement est affiché à sa place.
 */
@Component({
  selector: 'app-formation-image',
  template: `
    @if (src() && !failed()) {
      <img [src]="src()" [alt]="alt()" loading="lazy" (error)="failed.set(true)" />
    } @else {
      <p class="image-absente">{{ labels.imageMissing(alt()) }}</p>
    }
  `,
  styles: `
    :host {
      display: block;
    }
    img {
      display: block;
      max-width: 100%;
      height: auto;
      margin: 0 auto;
      border-radius: 10px;
      background: #fff;
    }
    .image-absente {
      padding: 12px 14px;
      border: 1px dashed var(--line);
      border-radius: 10px;
      color: var(--muted);
      font-style: italic;
    }
  `,
})
export class FormationImage {
  readonly src = input<string | null>(null);
  readonly alt = input.required<string>();
  protected readonly failed = signal(false);
  protected readonly labels = LABELS.learning;
}
