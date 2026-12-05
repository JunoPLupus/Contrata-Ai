import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faAngleLeft, faCalendar, faCircleInfo, faClock } from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';

import { Contrato, STATUS_CONTRATO, contratoEncerrado } from '../../../core/models/contrato.model';
import { AuthService } from '../../../core/services/auth.service';
import { ContratosService } from '../../../core/services/contratos.service';
import { Perfil } from '../../../shared/layouts/logado/logado-layout.component';

/** Sem o nome (usuário apagado), o card não fica em branco. */
const NOME_PADRAO: Record<Perfil, string> = { cliente: 'Cliente', prestador: 'Prestador' };

/** Até onde a descrição do pedido entra na mensagem do WhatsApp (até o pedido ter título). */
const LIMITE_DESCRICAO_MENSAGEM = 80;

/**
 * Detalhe do contrato, a mesma tela nas duas áreas: o resumo com a outra parte; a cliente vê o WhatsApp do
 * prestador e o prestador vê o aviso de que a cliente vai chamar (só enquanto o contrato não está encerrado).
 */
@Component({
  selector: 'app-detalhe-contrato',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FaIconComponent],
  templateUrl: './detalhe-contrato.component.html',
  styleUrl: './detalhe-contrato.component.scss',
})
export class DetalheContratoComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly contratosService = inject(ContratosService);
  private readonly authService = inject(AuthService);

  readonly icones = {
    voltar: faAngleLeft,
    data: faCalendar,
    prazo: faClock,
    info: faCircleInfo,
    whatsapp: faWhatsapp,
  };

  private readonly idContrato = this.route.snapshot.paramMap.get('id') ?? '';

  /** Perfil ativo = área da rota: o `data.perfil` fica na rota da área, acima desta. */
  readonly perfil: Perfil = this.route.snapshot.pathFromRoot.some(r => r.data['perfil'] === 'prestador')
    ? 'prestador'
    : 'cliente';

  // O app é zoneless: o que chega por subscribe e aparece na tela fica em signal.
  readonly contrato = signal<Contrato | null>(null);
  readonly loading = signal(false);
  readonly erro = signal('');

  readonly status = computed(() => {
    const c = this.contrato();
    return c ? STATUS_CONTRATO[c.status] : null;
  });

  /** A outra parte: a cliente vê o prestador; o prestador vê a cliente. */
  readonly nomeOutraParte = computed(() => {
    const c = this.contrato();
    const nome = this.perfil === 'cliente' ? c?.nomePrestador : c?.nomeCliente;
    return nome?.trim() || NOME_PADRAO[this.perfil === 'cliente' ? 'prestador' : 'cliente'];
  });

  readonly inicial = computed(() => this.nomeOutraParte().charAt(0).toUpperCase());

  /** O aviso "a cliente vai entrar em contato" não faz sentido depois do serviço. */
  readonly mostraAvisoPrestador = computed(() => {
    const c = this.contrato();
    return this.perfil === 'prestador' && !!c && !contratoEncerrado(c.status);
  });

  /** Link do WhatsApp com a mensagem padrão; sem número (contrato antigo), o card não aparece. */
  readonly linkWhatsapp = computed(() => {
    const c = this.contrato();
    if (this.perfil !== 'cliente' || !c?.whatsappPrestador) return '';
    const digitos = c.whatsappPrestador.replace(/\D/g, '');
    return `https://wa.me/55${digitos}?text=${encodeURIComponent(this.mensagemWhatsapp(c))}`;
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.erro.set('');
    this.loading.set(true);
    this.contratosService.buscarPorId(this.idContrato).subscribe({
      next: contrato => {
        const papel = this.papelNoContrato(contrato);
        if (papel && papel !== this.perfil) {
          // Aberto na área errada (URL digitada): a mesma tela, na área do papel da pessoa no contrato.
          this.router.navigate([`/${papel}/contratos`, contrato.id], { replaceUrl: true });
          return;
        }
        this.contrato.set(contrato);
        this.loading.set(false);
      },
      error: (e: HttpErrorResponse) => {
        if (e.status === 403 || e.status === 404) {
          // De outra pessoa ou inexistente: "Meus contratos" da área, sem deixar o id na URL nem no histórico.
          this.router.navigate([`/${this.perfil}/contratos`], { replaceUrl: true });
          return;
        }
        this.erro.set('Não foi possível carregar o contrato.');
        this.loading.set(false);
      },
    });
  }

  /** A cliente volta ao pedido de origem; o prestador, ao hub (até existir "Meus contratos"). */
  voltar(): void {
    const c = this.contrato();
    if (this.perfil === 'prestador') this.router.navigate(['/prestador/hub']);
    else this.router.navigate(c ? ['/cliente/pedidos', c.idSolicitacao] : ['/cliente/home']);
  }

  /** Cliente ou prestador do contrato, pelos ids do token; quem é as duas partes (ou nenhuma) fica na área da URL. */
  private papelNoContrato(c: Contrato): Perfil | null {
    const { idCliente, idPrestador } = this.authService.getIdsUsuario();
    const ehCliente = !!idCliente && idCliente === c.idCliente;
    const ehPrestador = !!idPrestador && idPrestador === c.idPrestador;
    if (ehCliente === ehPrestador) return null;
    return ehCliente ? 'cliente' : 'prestador';
  }

  private mensagemWhatsapp(c: Contrato): string {
    const saudacao = `Olá, ${this.nomeOutraParte()}! Aceitei o seu orçamento no ContrataAí`;
    const descricao = c.descricaoSolicitacao?.trim();
    if (!descricao) return `${saudacao}.`;
    const corte = descricao.length > LIMITE_DESCRICAO_MENSAGEM
      ? `${descricao.slice(0, LIMITE_DESCRICAO_MENSAGEM).trimEnd()}…`
      : descricao;
    return `${saudacao} para: ${corte}`;
  }
}
