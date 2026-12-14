import { Injectable, signal } from '@angular/core';

/**
 * Ouverture du glossaire complet (panneau latéral, ou feuille en bas d'écran sur téléphone)
 * depuis une bulle de définition ou un bouton « Glossaire ». Le panneau s'inscrit à son
 * affichage : sans panneau sur la page, les bulles ne proposent pas « Tout le glossaire ».
 */
@Injectable({ providedIn: 'root' })
export class GlossaryPanelService {
  /** Dernière demande d'ouverture : le terme à montrer, ou `null` pour la recherche. */
  readonly request = signal<{ terme: string | null } | null>(null);
  private readonly panels = signal(0);
  readonly available = () => this.panels() > 0;

  register(): () => void {
    this.panels.update((n) => n + 1);
    return () => this.panels.update((n) => n - 1);
  }

  open(terme: string | null = null): void {
    this.request.set({ terme });
  }
}
