import { TomEtiqueta } from './solicitacao.model';

export type StatusContrato =
  | 'aguardando_inicio'
  | 'em_andamento'
  | 'aguardando_confirmacao'
  | 'concluido'
  | 'cancelado';

/** Formato de `ContratoRespostaDTO` da API (`GET /contratos/:id`). */
export interface Contrato {
  id: string;
  idSolicitacao: string;
  idOrcamento: string;
  idCliente: string;
  idPrestador: string;
  status: StatusContrato;
  dataAceite: string;
  dataInicioEstimada?: string;
  prazoEstimado: string;
  dataConclusao?: string;
  cienciaPagamento: boolean;
  whatsappLiberado: boolean;
  motivoCancelamento?: string;
  canceladoPor?: string;
  problema?: { tipo: string; descricao: string; dataCriacao: string };
  /** Resumo do pedido e das partes; ausente quando a API não acha o pedido, o orçamento ou a pessoa. */
  descricaoSolicitacao?: string;
  valorEstimado?: number;
  nomeCliente?: string;
  nomePrestador?: string;
  /** Formatado como foi cadastrado, ex.: "(63) 99999-0002"; ausente em contrato de antes do WhatsApp obrigatório. */
  whatsappPrestador?: string;
}

/** Rótulo e tom da etiqueta de status do contrato, os mesmos em todas as telas. */
export const STATUS_CONTRATO: Record<StatusContrato, { rotulo: string; tom: TomEtiqueta }> = {
  aguardando_inicio: { rotulo: 'Aguardando início', tom: 'info' },
  em_andamento: { rotulo: 'Em andamento', tom: 'info' },
  aguardando_confirmacao: { rotulo: 'Aguardando confirmação', tom: 'info' },
  concluido: { rotulo: 'Concluído', tom: 'sucesso' },
  cancelado: { rotulo: 'Cancelado', tom: 'erro' },
};

/** Concluído ou cancelado: não há mais serviço a combinar. */
export function contratoEncerrado(status: StatusContrato): boolean {
  return status === 'concluido' || status === 'cancelado';
}
