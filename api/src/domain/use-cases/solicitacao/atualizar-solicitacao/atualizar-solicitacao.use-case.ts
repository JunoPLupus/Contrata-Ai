import { Solicitacao } from "../../../entities/solicitacao/solicitacao.entity";
import { ISolicitacaoRepository } from "../../../repositories/solicitacao.repository";
import { IOrcamentoRepository } from "../../../repositories/orcamento.repository";
import { SolicitacaoAtualizacaoDTO } from "../../../dto/solicitacao/solicitacao-atualizacao.dto";
import { RecursoNaoEncontradoError } from "../../../errors/recurso-nao-encontrado.error";
import { AcessoProibidoError } from "../../../errors/acesso-proibido.error";
import { OperacaoNaoPermitidaError } from "../../../errors/operacao-nao-permitida.error";
import { StatusSolicitacao } from "../../../value-objects/solicitacao/status/status.vo";
import { StatusOrcamento } from "../../../value-objects/orcamento/status/status.vo";

const transicoesPermitidas: Record<string, string[]> = {
    [StatusSolicitacao.ABERTA]: [StatusSolicitacao.CANCELADA, StatusSolicitacao.ENCERRADA],
    [StatusSolicitacao.CANCELADA]: [],
    [StatusSolicitacao.ENCERRADA]: [],
}

export class AtualizarSolicitacaoUseCase {
    constructor(
        private readonly solicitacaoRepository: ISolicitacaoRepository,
        private readonly orcamentoRepository: IOrcamentoRepository
    ) {}

    /**
     * Atualiza parcialmente uma solicitação, verificando a propriedade do cliente logado.
     * - A descrição só pode ser alterada se o status atual for `'aberta'`.
     * - Via API (cliente), a única transição permitida é `aberta → cancelada`.
     * - Ao cancelar, os orçamentos `pendente` da solicitação passam a `encerrado`, depois de gravar a
     *   solicitação: sem transação, uma falha no meio deixa só pendentes numa solicitação cancelada, que o
     *   aceite já recusa (ver ADR-012, atualização de 2026-11-30).
     * @param id - ID da solicitação a ser atualizada.
     * @param idCliente - ID do cliente autenticado extraído do token JWT.
     * @param dados - Campos a serem atualizados (todos opcionais).
     * @returns A solicitação atualizada.
     * @throws {RecursoNaoEncontradoError} Se a solicitação não existir.
     * @throws {AcessoProibidoError} Se a solicitação pertencer a outro cliente.
     * @throws {OperacaoNaoPermitidaError} Se a descrição for editada com status diferente de 'aberta'.
     * @throws {OperacaoNaoPermitidaError} Se a transição de status for inválida.
     */
    async execute(id: string, idCliente: string, dados: SolicitacaoAtualizacaoDTO): Promise<Solicitacao> {
        const solicitacao = await this.solicitacaoRepository.buscarPorId(id)
        if (!solicitacao) throw new RecursoNaoEncontradoError('Solicitação')
        if (solicitacao.idCliente !== idCliente) throw new AcessoProibidoError()

        if (dados.descricao !== undefined) {
            if (solicitacao.status !== StatusSolicitacao.ABERTA) {
                throw new OperacaoNaoPermitidaError(
                    "A descrição só pode ser alterada enquanto a solicitação estiver com status 'aberta'."
                )
            }
            solicitacao.descricao = dados.descricao
        }

        if (dados.status !== undefined) {
            const transicoesValidas = transicoesPermitidas[solicitacao.status] ?? []
            if (!transicoesValidas.includes(dados.status)) {
                throw new OperacaoNaoPermitidaError(
                    `Transição de status inválida: '${solicitacao.status}' → '${dados.status}'.`
                )
            }
            solicitacao.status = dados.status
        }

        const atualizada = await this.solicitacaoRepository.atualizar(solicitacao)

        if (dados.status === StatusSolicitacao.CANCELADA) {
            const orcamentos = await this.orcamentoRepository.buscarPorIdSolicitacao(id)
            for (const orcamento of orcamentos) {
                if (orcamento.status !== StatusOrcamento.PENDENTE) continue
                orcamento.status = StatusOrcamento.ENCERRADO
                await this.orcamentoRepository.atualizar(orcamento)
            }
        }

        return atualizada
    }
}
