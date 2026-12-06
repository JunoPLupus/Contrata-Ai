import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, NgTemplateOutlet } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faAngleLeft, faCalendar, faCheck, faCircleInfo, faClock, faHandshake, faInbox, faTag,
} from '@fortawesome/free-solid-svg-icons';

import { Categoria } from '../../../core/models/categoria.model';
import { ESTADO_ORCAMENTO, Orcamento } from '../../../core/models/orcamento.model';
import { STATUS_SOLICITACAO, Solicitacao, abaDoPedido } from '../../../core/models/solicitacao.model';
import { OrcamentosService } from '../../../core/services/orcamentos.service';
import { SolicitacoesService } from '../../../core/services/solicitacoes.service';
import { EstadoVazioComponent } from '../../../shared/components/estado-vazio/estado-vazio.component';
import { JanelaComponent } from '../../../shared/components/janela/janela.component';
import { PrazoHorasPipe } from '../../../shared/pipes/prazo-horas.pipe';

/** Sem o nome (prestador ou usuário apagado), o card não fica em branco. */
const NOME_SEM_PRESTADOR = 'Prestador';

/** Erro do aceite sem a `message` da API (rede fora, 500). */
const ERRO_ACEITE_PADRAO = 'Não foi possível aceitar o orçamento. Tente novamente.';

/**
 * Tela do pedido da cliente: o pedido (categoria, data, descrição completa) e os orçamentos recebidos, o aceito
 * no topo e os outros na ordem de chegada. Clicar num orçamento abre a janela com ele inteiro.
 */
@Component({
  selector: 'app-cliente-pedido',
  standalone: true,
  imports: [
    CurrencyPipe, DatePipe, NgTemplateOutlet, RouterLink, FaIconComponent,
    EstadoVazioComponent, JanelaComponent, PrazoHorasPipe,
  ],
  templateUrl: './pedido.component.html',
  styleUrl: './pedido.component.scss',
})
export class PedidoComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly solicitacoesService = inject(SolicitacoesService);
  private readonly orcamentosService = inject(OrcamentosService);

  readonly icones = {
    voltar: faAngleLeft,
    categoria: faTag,
    data: faCalendar,
    prazo: faClock,
    vazio: faInbox,
    aceitar: faCheck,
    info: faCircleInfo,
    contrato: faHandshake,
  };

  private readonly idPedido = this.route.snapshot.paramMap.get('id') ?? '';

  // O app é zoneless: o que chega por subscribe e aparece na tela fica em signal.
  readonly pedido = signal<Solicitacao | null>(null);
  private readonly orcamentosRecebidos = signal<Orcamento[]>([]);
  private readonly categorias = signal<Categoria[]>([]);
  readonly loading = signal(false);
  readonly erro = signal('');
  readonly orcamentoAberto = signal<Orcamento | null>(null);

  // Aceite (CA-05 e CA-07): o orçamento com o aviso de pagamento aberto, a ciência e o erro da API.
  readonly orcamentoEmAceite = signal<Orcamento | null>(null);
  readonly ciente = signal(false);
  readonly aceitando = signal(false);
  readonly erroAceite = signal('');

  /** A faixa "Apenas um orçamento pode ser aceito…" só aparece quando há o que aceitar. */
  readonly temDisponivel = computed(() => this.orcamentos().some(o => this.podeAceitar(o)));

  /** O aceito no topo; os outros por ordem de chegada (o primeiro a chegar não afunda). */
  readonly orcamentos = computed(() =>
    [...this.orcamentosRecebidos()].sort((a, b) => {
      if ((a.status === 'aceito') !== (b.status === 'aceito')) return a.status === 'aceito' ? -1 : 1;
      return new Date(a.dataCriacao).getTime() - new Date(b.dataCriacao).getTime();
    }),
  );

  /** "Categoria › Subcategoria", como no campo do pedido geral; sem achar, a tela segue sem ela. */
  readonly categoria = computed(() => {
    const idCategoria = this.pedido()?.idCategoria;
    for (const cat of this.categorias()) {
      const sub = cat.subcategorias?.find(s => s.id === idCategoria);
      if (sub) return `${cat.nome} › ${sub.nome}`;
    }
    return '';
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.erro.set('');
    this.loading.set(true);
    forkJoin({
      pedido: this.solicitacoesService.buscarPorId(this.idPedido),
      orcamentos: this.orcamentosService.listarDaSolicitacao(this.idPedido),
      // A categoria é complemento: se a lista falhar, o pedido aparece sem ela.
      categorias: this.solicitacoesService.getCategorias().pipe(catchError(() => of([] as Categoria[]))),
    }).subscribe({
      next: ({ pedido, orcamentos, categorias }) => {
        this.pedido.set(pedido);
        this.orcamentosRecebidos.set(orcamentos ?? []);
        this.categorias.set(categorias ?? []);
        this.loading.set(false);
      },
      // 404 e 403 (pedido de outra cliente) também caem aqui.
      error: () => {
        this.erro.set('Não foi possível carregar o pedido.');
        this.loading.set(false);
      },
    });
  }

  status(pedido: Solicitacao) {
    return STATUS_SOLICITACAO[pedido.status];
  }

  estado(orcamento: Orcamento) {
    return ESTADO_ORCAMENTO[orcamento.status];
  }

  nome(orcamento: Orcamento): string {
    return orcamento.nomePrestador?.trim() || NOME_SEM_PRESTADOR;
  }

  inicial(orcamento: Orcamento): string {
    return this.nome(orcamento).charAt(0).toUpperCase();
  }

  /** Só o orçamento disponível de um pedido aberto: o encerrado e o cancelado são só leitura (CA-18). */
  podeAceitar(orcamento: Orcamento): boolean {
    return this.pedido()?.status === 'aberta' && orcamento.status === 'pendente';
  }

  /** O aceito leva ao contrato quando a API acha o contrato do pedido (CA-08); sem o id, fica sem o link. */
  levaAoContrato(orcamento: Orcamento): boolean {
    return orcamento.status === 'aceito' && !!orcamento.idContrato;
  }

  /** O aceite e o aceito com contrato põem um botão por cima do card. */
  temAcao(orcamento: Orcamento): boolean {
    return this.podeAceitar(orcamento) || this.levaAoContrato(orcamento);
  }

  /** Abre o aviso de pagamento; vindo da janela de detalhes, ela fecha (nunca duas janelas). */
  pedirAceite(orcamento: Orcamento): void {
    this.orcamentoAberto.set(null);
    this.ciente.set(false);
    this.erroAceite.set('');
    this.orcamentoEmAceite.set(orcamento);
  }

  fecharAviso(): void {
    this.orcamentoEmAceite.set(null);
  }

  /**
   * Aceite com a ciência marcada. Feito, a cliente vai ao detalhe do contrato criado (CA-06); sem o
   * `idContrato` na resposta, a tela recarrega. Recusado, a mensagem da API aparece acima da lista e a tela
   * também recarrega, para o card mostrar o estado real (CA-07).
   */
  confirmarAceite(): void {
    const orcamento = this.orcamentoEmAceite();
    if (!orcamento || !this.ciente() || this.aceitando()) return;

    this.aceitando.set(true);
    this.orcamentosService.aceitar(orcamento.id).subscribe({
      next: aceito => {
        if (!aceito.idContrato) return this.depoisDoAceite('');
        this.orcamentoEmAceite.set(null);
        this.router.navigate(['/cliente/contratos', aceito.idContrato]);
      },
      error: (e: HttpErrorResponse) => this.depoisDoAceite(e.error?.message || ERRO_ACEITE_PADRAO),
    });
  }

  private depoisDoAceite(erro: string): void {
    this.aceitando.set(false);
    this.erroAceite.set(erro);
    this.orcamentoEmAceite.set(null);
    this.carregar();
  }

  abrir(orcamento: Orcamento): void {
    this.orcamentoAberto.set(orcamento);
  }

  fecharJanela(): void {
    this.orcamentoAberto.set(null);
  }

  /** Volta para a aba de "Meus pedidos" em que o pedido aparece (sem o pedido carregado, a aba padrão). */
  voltar(): void {
    const pedido = this.pedido();
    this.router.navigate(['/cliente/home'], pedido ? { queryParams: { aba: abaDoPedido(pedido.status) } } : {});
  }
}
