import { TomEtiqueta } from './solicitacao.model';

/** Formato de `OrcamentoResposta` da API (Swagger). */
export type StatusOrcamento = 'pendente' | 'aceito' | 'encerrado' | 'cancelado';

export interface Orcamento {
  id: string;
  idSolicitacao: string;
  idPrestador: string;
  valorEstimado: number;
  descricao?: string | null;
  prazoEstimadoHoras: number;
  status: StatusOrcamento;
  dataCriacao: string;
  dataAceite?: string | null;
  /** Só em `GET /solicitacoes/:id/orcamentos`; ausente quando a API não acha o prestador. */
  nomePrestador?: string;
  /** Contrato do aceite: vem no `PATCH /orcamentos/:id/aceitar` e, na lista do pedido, só no orçamento aceito. */
  idContrato?: string;
}

/** Rótulo e tom da etiqueta de estado do orçamento na tela do pedido. */
export const ESTADO_ORCAMENTO: Record<StatusOrcamento, { rotulo: string; tom: TomEtiqueta }> = {
  pendente: { rotulo: 'Disponível', tom: 'info' },
  aceito: { rotulo: 'Aceito', tom: 'sucesso' },
  encerrado: { rotulo: 'Encerrado', tom: 'neutra' },
  cancelado: { rotulo: 'Cancelado', tom: 'erro' },
};
