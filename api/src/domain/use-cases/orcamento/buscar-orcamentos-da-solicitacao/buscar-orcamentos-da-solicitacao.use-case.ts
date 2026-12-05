import { Orcamento } from "../../../entities/orcamento/orcamento.entity";
import { IOrcamentoRepository } from "../../../repositories/orcamento.repository";
import { ISolicitacaoRepository } from "../../../repositories/solicitacao.repository";
import { IPrestadorRepository } from "../../../repositories/prestador.repository";
import { IUsuarioRepository } from "../../../repositories/usuario.repository";
import { IContratoRepository } from "../../../repositories/contrato.repository";
import { RecursoNaoEncontradoError } from "../../../errors/recurso-nao-encontrado.error";
import { AcessoProibidoError } from "../../../errors/acesso-proibido.error";
import { StatusOrcamento, StatusOrcamentoTipo } from "../../../value-objects/orcamento/status/status.vo";
import { OrcamentoComIdContrato } from "../aceitar-orcamento/aceitar-orcamento.use-case";

const STATUS_VISIVEIS: StatusOrcamentoTipo[] = [StatusOrcamento.PENDENTE, StatusOrcamento.ACEITO, StatusOrcamento.ENCERRADO]

export type OrcamentoComNomePrestador = Orcamento & { nomePrestador?: string }
export type OrcamentoDaSolicitacao = OrcamentoComNomePrestador & OrcamentoComIdContrato

export class BuscarOrcamentosDaSolicitacaoUseCase {
    constructor(
        private readonly orcamentoRepository: IOrcamentoRepository,
        private readonly solicitacaoRepository: ISolicitacaoRepository,
        private readonly prestadorRepository: IPrestadorRepository,
        private readonly usuarioRepository: IUsuarioRepository,
        private readonly contratoRepository: IContratoRepository
    ) {}

    /**
     * Retorna os orçamentos com status `pendente`, `aceito` ou `encerrado` de uma solicitação, cada um
     * com o nome do prestador que o enviou. Os `encerrado` são os que a cliente recebeu e foram fechados
     * pelo aceite de outro orçamento ou pelo cancelamento da solicitação; os `cancelado` pelo próprio
     * prestador ficam fora.
     * Acesso restrito ao cliente dono da solicitação.
     * @param idSolicitacao - ID da solicitação cujos orçamentos serão listados.
     * @param idCliente - ID do cliente logado, extraído do token JWT.
     * @returns Lista de orçamentos com status `pendente`, `aceito` ou `encerrado` da solicitação, com `nomePrestador`
     * (ausente quando o prestador ou o usuário dele não existe mais). O `aceito` traz também o `idContrato` do contrato
     * do pedido (ausente se o contrato não for achado); sem orçamento aceito, nenhum contrato é buscado.
     * @throws {RecursoNaoEncontradoError} Se a solicitação não existir.
     * @throws {AcessoProibidoError} Se o cliente logado não for o dono da solicitação.
     */
    async execute(idSolicitacao: string, idCliente: string | undefined): Promise<OrcamentoDaSolicitacao[]> {
        const solicitacao = await this.solicitacaoRepository.buscarPorId(idSolicitacao)
        if (!solicitacao) throw new RecursoNaoEncontradoError('Solicitação')

        if (solicitacao.idCliente !== idCliente) throw new AcessoProibidoError()

        const orcamentos = await this.orcamentoRepository.buscarPorIdSolicitacao(idSolicitacao)
        const visiveis = orcamentos.filter(o => STATUS_VISIVEIS.includes(o.status))

        const comNome = await Promise.all(visiveis.map(orcamento => this.comNomePrestador(orcamento)))

        const aceito = comNome.find(o => o.status === StatusOrcamento.ACEITO)
        if (aceito) await this.comIdContrato(aceito)

        return comNome
    }

    private async comIdContrato(aceito: OrcamentoDaSolicitacao): Promise<void> {
        const contrato = await this.contratoRepository.buscarPorIdSolicitacao(aceito.idSolicitacao)
        if (!contrato) return

        Object.assign(aceito, { idContrato: contrato.id })
    }

    private async comNomePrestador(orcamento: Orcamento): Promise<OrcamentoComNomePrestador> {
        const prestador = await this.prestadorRepository.buscarPorId(orcamento.idPrestador)
        if (!prestador) return orcamento

        const usuario = await this.usuarioRepository.buscarPorId(prestador.idCliente)
        if (!usuario) return orcamento

        return Object.assign(orcamento, { nomePrestador: usuario.nome })
    }
}
