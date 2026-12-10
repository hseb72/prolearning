import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { CursusDefinition, CursusInput } from '@shared/cursus';
import { firstValueFrom } from 'rxjs';

/** Gestion des cursus (équipe formation), dans l'espace actif. */
@Injectable({ providedIn: 'root' })
export class CursusService {
  private readonly http = inject(HttpClient);
  private readonly url = (id: string) => `/api/cursus/${encodeURIComponent(id)}`;

  definition(id: string): Promise<CursusDefinition> {
    return firstValueFrom(this.http.get<CursusDefinition>(`${this.url(id)}/definition`));
  }

  save(id: string, input: CursusInput): Promise<CursusDefinition> {
    return firstValueFrom(this.http.put<CursusDefinition>(this.url(id), input));
  }

  remove(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(this.url(id)));
  }
}
