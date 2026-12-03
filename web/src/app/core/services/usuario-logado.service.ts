import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * Nome do usuário logado, para o avatar do menu. O JWT não leva o nome: ele vem de `GET /clientes`.
 *
 * Fica guardado em memória (um serviço só no app), então trocar de tela ou de perfil não repete a chamada;
 * recarregar a página busca de novo. O nome fica preso ao token que o buscou: outro login, mesmo sem "Sair",
 * busca o nome da conta nova.
 */
@Injectable({ providedIn: 'root' })
export class UsuarioLogadoService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  private readonly _nome = signal<string | null>(null);
  /** `null` enquanto carrega, sem login ou se a busca falhou: o avatar mostra o ícone de usuário. */
  readonly nome = this._nome.asReadonly();

  private tokenDoNome: string | null = null;
  private busca?: Subscription;

  carregarNome(): void {
    const token = localStorage.getItem('token');
    if (!token || token === this.tokenDoNome) return;

    this.limpar();
    this.tokenDoNome = token;
    const headers = { Authorization: `Bearer ${token}` };
    this.busca = this.http.get<{ nome?: string }>(`${this.api}/clientes`, { headers }).subscribe({
      next: cliente => this._nome.set(cliente.nome?.trim() || null),
      // Sem nome, o avatar fica com o ícone; a próxima entrada numa área tenta de novo.
      error: () => (this.tokenDoNome = null),
    });
  }

  /** No "Sair": a próxima conta não pode ver o nome da anterior, nem receber a resposta de uma busca antiga. */
  limpar(): void {
    this.busca?.unsubscribe();
    this.busca = undefined;
    this.tokenDoNome = null;
    this._nome.set(null);
  }
}
