export type TipoSolicitacao = 'geral' | 'direto';
export type StatusSolicitacao = 'aberta' | 'encerrada' | 'cancelada';

export interface Solicitacao {
  id: string;
  idCliente: string;
  idCategoria: string;
  idPrestadorDireto?: string;
  tipo: TipoSolicitacao;
  descricao: string;
  status: StatusSolicitacao;
  dataSolicitacao: Date;
  /** Quantidade de orçamentos recebidos, de qualquer status. Só vem em `GET /solicitacoes`. */
  qtdOrcamentos?: number;
}

/** Abas de "Meus pedidos"; o id vai na URL da home (`/cliente/home?aba=encerrados`). */
export type AbaPedidos = 'em-aberto' | 'encerrados';

/** Em que aba de "Meus pedidos" o pedido aparece: o aberto em "Em aberto"; o aceito e o cancelado em "Encerrados". */
export function abaDoPedido(status: StatusSolicitacao): AbaPedidos {
  return status === 'aberta' ? 'em-aberto' : 'encerrados';
}

/** Tom da etiqueta pelo significado (guia de front, "Card e etiqueta"). */
export type TomEtiqueta = 'info' | 'sucesso' | 'erro' | 'neutra';

/** Rótulo e tom da etiqueta de status do pedido, os mesmos em "Meus pedidos" e na tela do pedido. */
export const STATUS_SOLICITACAO: Record<StatusSolicitacao, { rotulo: string; tom: TomEtiqueta }> = {
  aberta: { rotulo: 'Aberto', tom: 'info' },
  encerrada: { rotulo: 'Orçamento aceito', tom: 'sucesso' },
  cancelada: { rotulo: 'Cancelado', tom: 'erro' },
};
