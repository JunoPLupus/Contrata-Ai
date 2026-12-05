import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Orcamento } from '../models/orcamento.model';

/** Corpo de `POST /orcamentos` (`OrcamentoCadastroRequest` do Swagger). */
export interface OrcamentoCadastro {
  idSolicitacao: string;
  valorEstimado: number;
  prazoEstimadoHoras: number;
  descricao?: string;
}

@Injectable({ providedIn: 'root' })
export class OrcamentosService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  /** Orçamentos recebidos de um pedido da cliente logada, com o nome do prestador. */
  listarDaSolicitacao(idSolicitacao: string): Observable<Orcamento[]> {
    const raw = localStorage.getItem('token') ?? '';
    const token = raw.replace(/^"|"$/g, '');
    const headers = { Authorization: `Bearer ${token}` };
    return this.http.get<Orcamento[]>(`${this.baseUrl}/solicitacoes/${idSolicitacao}/orcamentos`, { headers });
  }

  /** Aceita o orçamento: a API encerra os outros, fecha o pedido e cria o contrato. 422 traz a `message`. */
  aceitar(id: string): Observable<Orcamento> {
    const raw = localStorage.getItem('token') ?? '';
    const token = raw.replace(/^"|"$/g, '');
    const headers = { Authorization: `Bearer ${token}` };
    return this.http.patch<Orcamento>(`${this.baseUrl}/orcamentos/${id}/aceitar`, {}, { headers });
  }

  criar(dados: OrcamentoCadastro): Observable<Orcamento> {
    const raw = localStorage.getItem('token') ?? '';
    const token = raw.replace(/^"|"$/g, '');
    const headers = { Authorization: `Bearer ${token}` };
    return this.http.post<Orcamento>(`${this.baseUrl}/orcamentos`, dados, { headers });
  }
}
