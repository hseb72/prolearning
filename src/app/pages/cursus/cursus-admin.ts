import { httpResource } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { CursusCard } from '@shared/cursus';
import { AuthService } from '../../core/auth';
import { CursusService } from '../../core/cursus';
import { AdminNav } from '../../layout/admin-nav';
import { LABELS } from '../../labels';
import { ConfirmService } from '../../ui/confirm';
import { CursusImport } from './cursus-import';
import { EmptyState } from '../../ui/empty';
import { ToastService } from '../../ui/toast';

/** Administration › Cursus (équipe formation) : la liste, publiés et brouillons. */
@Component({
  selector: 'app-cursus-admin',
  imports: [AdminNav, CursusImport, EmptyState, RouterLink],
  template: `
    <app-admin-nav />
    <p class="eyebrow">{{ labels.title }}</p>
    <h1>{{ labels.title }}</h1>
    <p class="lead">{{ labels.intro }}</p>
    <p>
      <a class="btn" routerLink="/administration/cursus/nouveau">{{ labels.create }}</a>
    </p>
    <app-cursus-import (imported)="list.reload()" />

    @if (list.isLoading() && !list.hasValue()) {
      <p role="status">{{ cursus.loading }}</p>
    } @else if (list.error()) {
      <p class="fb bad" role="alert">{{ cursus.loadFailed }}</p>
    } @else if (!list.value()?.length) {
      <app-empty class="card">{{ labels.empty }}</app-empty>
    } @else {
      <ul class="list" role="list">
        @for (c of list.value(); track c.id) {
          <li class="card row">
            <div class="main">
              <h2>{{ c.titre }}</h2>
              <p class="small muted">
                {{ c.publie ? labels.published : labels.draft }} ·
                {{ labels.formations(c.total, c.disponibles) }}
              </p>
            </div>
            <div class="acts">
              <a class="btn ghost small" [routerLink]="['/cursus', c.id]">
                {{ labels.view }}<span class="visually-hidden"> : {{ c.titre }}</span>
              </a>
              <a class="btn ghost small" [routerLink]="['/administration/cursus', c.id]">
                {{ labels.edit }}<span class="visually-hidden"> : {{ c.titre }}</span>
              </a>
              <a class="btn ghost small" [href]="exportUrl(c.id)" download>
                {{ labels.export }}<span class="visually-hidden"> : {{ c.titre }}</span>
              </a>
              <button class="btn ghost small" type="button" (click)="remove(c)">
                {{ labels.remove }}<span class="visually-hidden"> : {{ c.titre }}</span>
              </button>
            </div>
          </li>
        }
      </ul>
    }
  `,
  styles: `
    .list {
      list-style: none;
      padding: 0;
      display: grid;
      gap: 12px;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .main {
      min-width: 0;
      h2 {
        font-size: 19px;
        margin: 0 0 4px;
      }
      p {
        margin: 0;
      }
    }
    .acts {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
  `,
})
export class CursusAdminPage {
  private readonly auth = inject(AuthService);
  private readonly service = inject(CursusService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);
  protected readonly labels = LABELS.cursus.admin;
  protected readonly cursus = LABELS.cursus;

  protected readonly list = httpResource<CursusCard[]>(() => {
    const me = this.auth.me();
    return me
      ? { url: '/api/cursus', params: { espace: me.space, compte: me.actor.id } }
      : undefined;
  });

  protected exportUrl(id: string): string {
    return `/api/cursus/${encodeURIComponent(id)}/export`;
  }

  protected async remove(c: CursusCard): Promise<void> {
    const ok = await this.confirm.ask({
      title: this.labels.removeTitle,
      text: this.labels.removeConfirm(c.titre),
      confirm: this.labels.remove,
    });
    if (!ok) return;
    try {
      await this.service.remove(c.id);
      this.toast.show(this.labels.removed);
      this.list.reload();
    } catch {
      this.toast.show(this.labels.failed);
    }
  }
}
