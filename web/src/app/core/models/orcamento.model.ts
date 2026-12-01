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
}
