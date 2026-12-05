import { Orcamento } from "../../../entities/orcamento/orcamento.entity";
import { IOrcamentoRepository } from "../../../repositories/orcamento.repository";
import { ISolicitacaoRepository } from "../../../repositories/solicitacao.repository";
import { AtualizarSolicitacaoUseCase } from "../../solicitacao/atualizar-solicitacao/atualizar-solicitacao.use-case";
import { CriarContratoUseCase } from "../../contrato/criar-contrato/criar-contrato.use-case";
import { RecursoNaoEncontradoError } from "../../../errors/recurso-nao-encontrado.error";
import { AcessoProibidoError } from "../../../errors/acesso-proibido.error";
import { OperacaoNaoPermitidaError } from "../../../errors/operacao-nao-permitida.error";
import { StatusOrcamento } from "../../../value-objects/orcamento/status/status.vo";
import { StatusSolicitacao } from "../../../value-objects/solicitacao/status/status.vo";

const MILISSEGUNDOS_POR_HORA = 60 * 60 * 1000

export type OrcamentoComIdContrato = Orcamento & { idContrato?: string }

export class AceitarOrcamentoUseCase {
    constructor(
        private readonly orcamentoRepository: IOrcamentoRepository,
        private readonly solicitacaoRepository: ISolicitacaoRepository,
        private readonly atualizarSolicitacaoUseCase: AtualizarSolicitacaoUseCase,
        private readonly criarContratoUseCase: CriarContratoUseCase
    ) {}

    /**
     * Aceita um orçamento pendente, disparando a cascata:
     * 1. O orçamento aceito → `aceito` + `dataAceite` preenchida.
     * 2. Todos os demais orçamentos `pendente` da solicitação → `encerrado`.
     * 3. A solicitação → `encerrada` (via `AtualizarSolicitacaoUseCase`).
     * 4. O contrato é criado com `cienciaPagamento` e `whatsappLiberado` = true (via `CriarContratoUseCase`),
     *    com `prazoEstimado` = `dataAceite` + `prazoEstimadoHoras` do orçamento.
     *
     * @remarks Os passos 1–4 não são atômicos (sem transação Mongo).
     *   Em caso de falha parcial, pode haver inconsistência — candidato a melhoria
     *   futura com sessão/transação Mongo (ver ADR-013).
     *
     * @param idOrcamento - ID do orçamento a ser aceito.
     * @param idCliente - ID do cliente autenticado extraído do token JWT.
     * @returns O orçamento aceito, com o `idContrato` do contrato criado no aceite.
     * @throws {RecursoNaoEncontradoError} Se o orçamento não existir.
     * @throws {RecursoNaoEncontradoError} Se a solicitação vinculada não existir.
     * @throws {AcessoProibidoError} Se o cliente não for o dono da solicitação.
     * @throws {OperacaoNaoPermitidaError} Se a solicitação não estiver com status `'aberta'`
     *   (conferido antes do orçamento e de qualquer escrita).
     * @throws {OperacaoNaoPermitidaError} Se o orçamento não estiver com status `'pendente'`.
     */
    async execute(idOrcamento: string, idCliente: string): Promise<OrcamentoComIdContrato> {
        const orcamento = await this.orcamentoRepository.buscarPorId(idOrcamento)
        if (!orcamento) throw new RecursoNaoEncontradoError('Orçamento')

        const solicitacao = await this.solicitacaoRepository.buscarPorId(orcamento.idSolicitacao)
        if (!solicitacao) throw new RecursoNaoEncontradoError('Solicitação')

        if (solicitacao.idCliente !== idCliente) throw new AcessoProibidoError()

        if (!solicitacao.estaAberta()) {
            throw new OperacaoNaoPermitidaError(
                "Só é possível aceitar orçamento de uma solicitação com status 'aberta'."
            )
        }

        if (orcamento.status !== StatusOrcamento.PENDENTE) {
            throw new OperacaoNaoPermitidaError(
                "Só é possível aceitar um orçamento com status 'pendente'."
            )
        }

        orcamento.marcarComoAceito()
        const orcamentoAceito = await this.orcamentoRepository.atualizar(orcamento)

        const outrosOrcamentos = await this.orcamentoRepository.buscarPorIdSolicitacao(orcamento.idSolicitacao)
        for (const outro of outrosOrcamentos) {
            if (outro.id !== orcamento.id && outro.status === StatusOrcamento.PENDENTE) {
                outro.status = StatusOrcamento.ENCERRADO
                await this.orcamentoRepository.atualizar(outro)
            }
        }

        await this.atualizarSolicitacaoUseCase.execute(
            orcamento.idSolicitacao,
            idCliente,
            { status: StatusSolicitacao.ENCERRADA }
        )

        const prazoEstimado = orcamentoAceito.dataAceite
            ? new Date(orcamentoAceito.dataAceite.getTime() + orcamentoAceito.prazoEstimadoHoras * MILISSEGUNDOS_POR_HORA)
            : undefined

        const contrato = await this.criarContratoUseCase.execute({
            idSolicitacao: orcamento.idSolicitacao,
            idOrcamento: orcamentoAceito.id!,
            idCliente,
            idPrestador: orcamentoAceito.idPrestador,
            dataAceite: orcamentoAceito.dataAceite!,
            prazoEstimado,
        })

        return Object.assign(orcamentoAceito, { idContrato: contrato.id })
    }
}
