import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Contrato } from '../models/contrato.model';

@Injectable({ providedIn: 'root' })
export class ContratosService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  /** Contrato de que a pessoa logada é parte, com o resumo e o WhatsApp do prestador. 403/404 para os outros. */
  buscarPorId(id: string): Observable<Contrato> {
    const raw = localStorage.getItem('token') ?? '';
    const token = raw.replace(/^"|"$/g, '');
    const headers = { Authorization: `Bearer ${token}` };
    return this.http.get<Contrato>(`${this.baseUrl}/contratos/${id}`, { headers });
  }
}
