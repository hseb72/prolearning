import { afterRenderEffect, Component, computed, ElementRef, inject, input } from '@angular/core';
import type { GlossaryEntry } from '@shared/learning';
import { addCopyButtons } from './clipboard';
import { GlossaryPanelService } from './glossary-panel.service';
import { enhanceGlossary } from './glossary-tip';
import { createMarkdown } from './markdown';

/** Markdown d'une formation, rendu sans HTML brut et nettoyé (cf. markdown.ts). */
@Component({
  selector: 'app-md',
  template: `<div
    class="md"
    [class.prose]="!inline()"
    [class.inline]="inline()"
    [innerHTML]="html()"
  ></div>`,
  styles: `
    :host {
      display: block;
    }
    .inline {
      display: inline;
    }
  `,
})
export class Md {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly panel = inject(GlossaryPanelService);
  readonly text = input.required<string>();
  readonly glossary = input<readonly GlossaryEntry[]>([]);
  readonly inline = input(false);

  private readonly renderer = computed(() => createMarkdown(this.glossary()));
  protected readonly html = computed(() =>
    this.inline() ? this.renderer().inline(this.text()) : this.renderer().block(this.text()),
  );

  constructor() {
    // Après chaque rendu du markdown : un bouton « Copier » sur chaque bloc de code, et une
    // bulle de définition sur chaque terme du glossaire (« Tout le glossaire » si un panneau
    // est sur la page).
    afterRenderEffect(() => {
      this.html();
      const root = this.host.nativeElement;
      addCopyButtons(root);
      enhanceGlossary(root, this.glossary(), this.panel);
    });
  }
}
