import {
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type { GlossaryEntry } from '@shared/learning';
import { LABELS } from '../labels';
import { GlossaryPanelService } from './glossary-panel.service';
import { hideGlossaryTip } from './glossary-tip';
import { Md } from './md';

/** Texte comparé sans casse ni accents. */
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('fr');

/**
 * Glossaire complet d'une formation, sans quitter l'activité : panneau sur le côté au bureau,
 * feuille en bas d'écran sur téléphone. Dialogue modal natif (focus piégé, Échap, focus
 * rendu à l'élément qui l'a ouvert). Ouvert sur un terme depuis sa bulle de définition, ou
 * sur la recherche depuis le bouton « Glossaire ».
 */
@Component({
  selector: 'app-glossary-panel',
  imports: [Md],
  template: `
    <dialog
      #dialog
      class="glossary-panel"
      aria-labelledby="glossary-panel-title"
      (close)="open.set(false)"
      (click)="onBackdrop($event)"
    >
      @if (open()) {
        <div class="gp">
          <div class="gp-top">
            <div class="gp-head">
              <h2 id="glossary-panel-title">{{ labels.glossary }}</h2>
              <button type="button" class="btn ghost small" (click)="open.set(false)">
                {{ labels.close }}
              </button>
            </div>
            <label class="gp-search">
              {{ labels.glossarySearch }}
              <input
                #search
                type="search"
                [value]="query()"
                (input)="query.set($any($event.target).value)"
              />
            </label>
          </div>
          <p class="visually-hidden" role="status">{{ labels.glossaryCount(entries().length) }}</p>
          @if (entries().length) {
            <dl>
              @for (g of entries(); track g.terme) {
                <div class="gp-entry" [class.on]="g.terme === target()">
                  <dt [id]="anchor(g.terme)" tabindex="-1">{{ g.terme }}</dt>
                  <dd><app-md [text]="g.definition" /></dd>
                </div>
              }
            </dl>
          } @else {
            <p class="muted">{{ labels.glossaryNone }}</p>
          }
        </div>
      }
    </dialog>
  `,
})
export class GlossaryPanel {
  private readonly service = inject(GlossaryPanelService);
  readonly glossary = input.required<readonly GlossaryEntry[]>();
  protected readonly labels = LABELS.learning;
  protected readonly open = signal(false);
  protected readonly query = signal('');
  protected readonly target = signal<string | null>(null);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly search = viewChild<ElementRef<HTMLInputElement>>('search');
  /** Le focus est à poser une fois le panneau ouvert et rendu. */
  private focusPending = false;

  protected readonly entries = computed(() => {
    const q = fold(this.query().trim());
    const sorted = [...this.glossary()].sort((a, b) => a.terme.localeCompare(b.terme, 'fr'));
    return q
      ? sorted.filter((g) => fold(g.terme).includes(q) || fold(g.definition).includes(q))
      : sorted;
  });

  constructor() {
    inject(DestroyRef).onDestroy(this.service.register());

    effect(() => {
      const request = this.service.request();
      if (!request) return;
      untracked(() => {
        this.service.request.set(null);
        hideGlossaryTip();
        this.query.set('');
        this.target.set(request.terme);
        this.focusPending = true;
        this.open.set(true);
      });
    });

    afterRenderEffect(() => {
      const el = this.dialog().nativeElement;
      const open = this.open();
      if (open && !el.open) el.showModal();
      if (!open && el.open) el.close();
      if (!open || !this.focusPending) return;
      this.focusPending = false;
      const terme = untracked(this.target);
      const entry = terme ? el.querySelector<HTMLElement>(`#${this.anchor(terme)}`) : null;
      if (entry) {
        entry.focus();
        entry.scrollIntoView({ block: 'center' });
      } else {
        this.search()?.nativeElement.focus();
      }
    });
  }

  protected anchor(terme: string): string {
    return `glossaire-${fold(terme).replace(/[^a-z0-9]+/g, '-')}`;
  }

  /** Un clic sur le fond (hors du panneau) le ferme. */
  protected onBackdrop(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.open.set(false);
  }
}
