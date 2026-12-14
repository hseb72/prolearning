import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, output, signal } from '@angular/core';
import {
  MAX_CURSUS_FILE_BYTES,
  type CursusImportReport,
  type CursusImportRequest,
} from '@shared/cursus';
import { firstValueFrom } from 'rxjs';
import { LABELS } from '../../labels';
import { DropZone } from '../../ui/import';
import { ToastService } from '../../ui/toast';

/**
 * Import d'un fichier de cursus (`.cursus.json`) dans l'espace actif : vérification d'abord,
 * puis application sur confirmation.
 */
@Component({
  selector: 'app-cursus-import',
  imports: [DropZone],
  template: `
    <section class="card import" aria-labelledby="cursus-import-title">
      <h2 id="cursus-import-title">{{ labels.importTitle }}</h2>
      <p class="small">{{ labels.importIntro }}</p>
      <app-drop-zone
        accept=".json,application/json"
        [hint]="labels.importHint"
        (file)="check($event)"
      />

      <div aria-live="polite">
        @if (busy() && !report()) {
          <p role="status">{{ labels.importCheck(fileName()) }}</p>
        }
        @if (error(); as e) {
          <p class="fb bad" role="alert">{{ e }}</p>
        }
        @if (report(); as r) {
          @if (r.problemes.length || !r.cursus) {
            <div class="fb bad" role="alert">
              <p>
                <strong>{{ fileName() }} · {{ labels.importProblems }}</strong>
              </p>
              <ul>
                @for (p of r.problemes; track $index) {
                  <li>{{ p }}</li>
                }
              </ul>
            </div>
          } @else {
            <div class="fb good">
              <p>
                <strong>{{ labels.importSummary(r.cursus.titre, r.cursus.etapes) }}</strong>
              </p>
              <p>
                @if (r.remplace; as old) {
                  {{ labels.importReplace(old.titre, old.publie) }}
                } @else {
                  {{ labels.importNew }}
                }
              </p>
              @if (r.aVenir.length) {
                <p class="small">{{ labels.importUpcoming(r.aVenir.join(', ')) }}</p>
              }
            </div>
          }
          <div class="acts">
            @if (r.cursus && !r.problemes.length) {
              <button class="btn" type="button" [disabled]="busy()" (click)="apply()">
                {{ r.remplace ? labels.importApplyReplace : labels.importApply }}
              </button>
            }
            <button class="btn ghost" type="button" [disabled]="busy()" (click)="reset()">
              {{ labels.importCancel }}
            </button>
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    .import {
      display: grid;
      gap: 12px;
      margin-bottom: 24px;
    }
    h2,
    p {
      margin: 0;
    }
    .fb {
      display: grid;
      gap: 6px;
      ul {
        margin: 0;
        padding-left: 20px;
      }
    }
    .acts {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
  `,
})
export class CursusImport {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);
  readonly imported = output<void>();
  protected readonly labels = LABELS.cursus.admin;
  protected readonly report = signal<CursusImportReport | null>(null);
  protected readonly fileName = signal('');
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  private content = '';

  protected async check(file: File): Promise<void> {
    this.reset();
    this.fileName.set(file.name);
    if (file.size > MAX_CURSUS_FILE_BYTES) {
      this.error.set(this.labels.importHint);
      return;
    }
    try {
      this.content = await file.text();
    } catch {
      this.error.set(this.labels.importReadFailed);
      return;
    }
    await this.send(false);
  }

  protected async apply(): Promise<void> {
    await this.send(true);
  }

  protected reset(): void {
    this.report.set(null);
    this.error.set(null);
    this.content = '';
  }

  private async send(apply: boolean): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    const body: CursusImportRequest = { contenu: this.content, appliquer: apply };
    try {
      const report = await firstValueFrom(
        this.http.post<CursusImportReport>('/api/cursus/import', body),
      );
      if (report.applied && report.cursus) {
        this.toast.show(this.labels.importDone(report.cursus.titre));
        this.reset();
        this.imported.emit();
      } else {
        this.report.set(report);
      }
    } catch (err) {
      // Application refusée (422) : le rapport dit pourquoi.
      if (err instanceof HttpErrorResponse && err.status === 422 && err.error?.problemes) {
        this.report.set(err.error as CursusImportReport);
      } else {
        this.error.set(this.labels.importFailed);
      }
    } finally {
      this.busy.set(false);
    }
  }
}
