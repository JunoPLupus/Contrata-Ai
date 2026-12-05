import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faBoxArchive, faCalendar, faFileInvoiceDollar, faFolderOpen, faInbox, faPlus,
} from '@fortawesome/free-solid-svg-icons';

import {
  AbaPedidos, STATUS_SOLICITACAO, Solicitacao, TomEtiqueta, abaDoPedido,
} from '../../../core/models/solicitacao.model';
import { SolicitacoesService } from '../../../core/services/solicitacoes.service';
import { Aba, AbasComponent } from '../../../shared/components/abas/abas.component';
import { EstadoVazioComponent } from '../../../shared/components/estado-vazio/estado-vazio.component';

/** "Meus pedidos" da cliente: os pedidos dela nas abas "Em aberto" e "Encerrados", mais recentes primeiro. */
@Component({
  selector: 'app-cliente-home',
  standalone: true,
  imports: [DatePipe, RouterLink, FaIconComponent, AbasComponent, EstadoVazioComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
  private readonly solicitacoesService = inject(SolicitacoesService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly icones = {
    data: faCalendar,
    orcamentos: faFileInvoiceDollar,
    vazio: faInbox,
    novo: faPlus,
  };

  readonly abas: (Aba & { id: AbaPedidos })[] = [
    { id: 'em-aberto', rotulo: 'Em aberto', icone: faFolderOpen },
    { id: 'encerrados', rotulo: 'Encerrados', icone: faBoxArchive },
  ];
  // A aba pode vir na URL (o "Voltar" da tela do pedido volta para a aba de onde a cliente veio).
  readonly aba = signal<string>(this.abaDaUrl());

  // O app é zoneless: o que chega por subscribe e aparece na tela fica em signal.
  private readonly pedidos = signal<Solicitacao[]>([]);
  readonly loading = signal(false);
  readonly erro = signal('');

  readonly pedidosDaAba = computed(() =>
    this.pedidos().filter(p => abaDoPedido(p.status) === this.aba()),
  );

  /** Troca a aba e o `?aba=` da URL, sem entrada nova no histórico: o F5 e o voltar do navegador mantêm a aba. */
  trocarAba(aba: string): void {
    this.aba.set(aba);
    this.router.navigate([], { relativeTo: this.route, queryParams: { aba }, replaceUrl: true });
  }

  private abaDaUrl(): AbaPedidos {
    const aba = this.route.snapshot.queryParamMap.get('aba');
    return this.abas.some(a => a.id === aba) ? (aba as AbaPedidos) : 'em-aberto';
  }

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.erro.set('');
    this.loading.set(true);
    this.solicitacoesService.getMinhasSolicitacoes().subscribe({
      next: solicitacoes => {
        const maisRecentesPrimeiro = [...solicitacoes].sort(
          (a, b) => new Date(b.dataSolicitacao).getTime() - new Date(a.dataSolicitacao).getTime(),
        );
        this.pedidos.set(maisRecentesPrimeiro);
        this.loading.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar seus pedidos.');
        this.loading.set(false);
      },
    });
  }

  status(pedido: Solicitacao) {
    return STATUS_SOLICITACAO[pedido.status];
  }

  qtdOrcamentos(pedido: Solicitacao): number {
    return pedido.qtdOrcamentos ?? 0;
  }

  /** Por extenso, para o leitor de tela: na tela vão só o ícone e o número. */
  rotuloOrcamentos(pedido: Solicitacao): string {
    const qtd = this.qtdOrcamentos(pedido);
    return qtd === 1 ? '1 orçamento' : `${qtd} orçamentos`;
  }

  /** Cor do contador: a do status; o pedido aberto ainda sem orçamento fica em cinza. */
  tomOrcamentos(pedido: Solicitacao): TomEtiqueta | 'nenhum' {
    if (pedido.status === 'aberta' && this.qtdOrcamentos(pedido) === 0) return 'nenhum';
    return STATUS_SOLICITACAO[pedido.status].tom;
  }
}
