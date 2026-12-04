import { Solicitacao } from "../../../entities/solicitacao/solicitacao.entity";
import { ISolicitacaoRepository } from "../../../repositories/solicitacao.repository";
import { IOrcamentoRepository } from "../../../repositories/orcamento.repository";

export type SolicitacaoComQtdOrcamentos = Solicitacao & { qtdOrcamentos?: number }

export class BuscarSolicitacoesClienteLogadoUseCase {
    constructor(
        private readonly solicitacaoRepository: ISolicitacaoRepository,
        private readonly orcamentoRepository: IOrcamentoRepository
    ) {}

    /**
     * Retorna todas as solicitações do cliente autenticado, cada uma com a quantidade de
     * orçamentos recebidos (de qualquer status), contada em lote numa consulta só.
     * @param idCliente - ID do cliente extraído do token JWT.
     * @returns Lista de solicitações do cliente com `qtdOrcamentos` sempre preenchido (0 quando não houver).
     * Retorna array vazio se nenhuma for encontrada.
     */
    async execute(idCliente: string): Promise<SolicitacaoComQtdOrcamentos[]> {
        const solicitacoes = await this.solicitacaoRepository.buscarPorIdCliente(idCliente)
        if (solicitacoes.length === 0) return []

        const quantidades = await this.orcamentoRepository.contarPorIdsSolicitacao(solicitacoes.map(s => s.id!))

        return solicitacoes.map(solicitacao =>
            Object.assign(solicitacao, { qtdOrcamentos: quantidades.get(solicitacao.id!) ?? 0 })
        )
    }
}
