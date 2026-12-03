import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faCalendarDays, faInbox } from '@fortawesome/free-solid-svg-icons';
import { Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import { Solicitacao } from '../../../core/models/solicitacao.model';
import { Orcamento } from '../../../core/models/orcamento.model';
import { environment } from '../../../../environments/environment';
import { EstadoVazioComponent } from '../../../shared/components/estado-vazio/estado-vazio.component';

// `encerrado` vem do aceite de outro orçamento ou do cancelamento da solicitação: ninguém "recusa".
@Component({
  selector: 'app-hub-prestador',
  standalone: true,
  imports: [CommonModule, FaIconComponent, EstadoVazioComponent],
  templateUrl: './hub-prestador.component.html',
  styleUrl: './hub-prestador.component.scss',
})
export class HubPrestadorComponent implements OnInit {
  readonly icones = {
    data: faCalendarDays,
    vazio: faInbox,
  };

  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  // O app é zoneless: tudo o que chega por subscribe e aparece na tela fica em signal.
  readonly solicitacoes = signal<Solicitacao[]>([]);
  /** Só para marcar os pedidos já orçados: a lista de orçamentos enviados vai para uma tela própria (spec do redesenho). */
  readonly orcamentosEnviados = signal<Orcamento[]>([]);
  readonly loading = signal(false);
  readonly erro = signal('');

  // /disponiveis traz as gerais e as diretas para este prestador; o hub mostra só as gerais, porque o pedido
  // direto ficou fora da demo (task 05 da spec do fluxo).
  readonly solicitacoesGerais = computed(() => this.solicitacoes().filter(s => !s.idPrestadorDireto));
  private readonly idsOrcadas = computed(() => new Set(this.orcamentosEnviados().map(o => o.idSolicitacao)));

  private getHeaders(): HttpHeaders {
    const raw = localStorage.getItem('token') ?? '';
    const token = raw.replace(/^"|"$/g, '');
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados(): void {
    this.erro.set('');
    this.loading.set(true);
    const headers = this.getHeaders();

    forkJoin({
      disponiveis: this.http.get<Solicitacao[]>(`${this.api}/solicitacoes/disponiveis`, { headers }),
      orcamentos: this.http.get<Orcamento[]>(`${this.api}/orcamentos`, { headers }),
    }).subscribe({
      next: ({ disponiveis, orcamentos }) => {
        this.solicitacoes.set(disponiveis ?? []);
        this.orcamentosEnviados.set(orcamentos ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.erro.set('Erro ao carregar dados. Tente novamente.');
        this.loading.set(false);
      },
    });
  }

  jaOrcada(idSolicitacao: string): boolean {
    return this.idsOrcadas().has(idSolicitacao);
  }

  navegarParaGerarOrcamento(idSolicitacao: string): void {
    this.router.navigate(['/prestador/gerar-orcamento'], {
      queryParams: { idSolicitacao },
    });
  }
}
