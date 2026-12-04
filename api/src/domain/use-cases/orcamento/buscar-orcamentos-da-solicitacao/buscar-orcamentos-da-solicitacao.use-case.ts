import { Orcamento } from "../../../entities/orcamento/orcamento.entity";
import { IOrcamentoRepository } from "../../../repositories/orcamento.repository";
import { ISolicitacaoRepository } from "../../../repositories/solicitacao.repository";
import { IPrestadorRepository } from "../../../repositories/prestador.repository";
import { IUsuarioRepository } from "../../../repositories/usuario.repository";
import { RecursoNaoEncontradoError } from "../../../errors/recurso-nao-encontrado.error";
import { AcessoProibidoError } from "../../../errors/acesso-proibido.error";
import { StatusOrcamento } from "../../../value-objects/orcamento/status/status.vo";

export type OrcamentoComNomePrestador = Orcamento & { nomePrestador?: string }

export class BuscarOrcamentosDaSolicitacaoUseCase {
    constructor(
        private readonly orcamentoRepository: IOrcamentoRepository,
        private readonly solicitacaoRepository: ISolicitacaoRepository,
        private readonly prestadorRepository: IPrestadorRepository,
        private readonly usuarioRepository: IUsuarioRepository
    ) {}

    /**
     * Retorna os orçamentos com status `pendente` ou `aceito` de uma solicitação, cada um com o nome
     * do prestador que o enviou.
     * Acesso restrito ao cliente dono da solicitação.
     * @param idSolicitacao - ID da solicitação cujos orçamentos serão listados.
     * @param idCliente - ID do cliente logado, extraído do token JWT.
     * @returns Lista de orçamentos com status `pendente` ou `aceito` da solicitação, com `nomePrestador`
     * (ausente quando o prestador ou o usuário dele não existe mais).
     * @throws {RecursoNaoEncontradoError} Se a solicitação não existir.
     * @throws {AcessoProibidoError} Se o cliente logado não for o dono da solicitação.
     */
    async execute(idSolicitacao: string, idCliente: string | undefined): Promise<OrcamentoComNomePrestador[]> {
        const solicitacao = await this.solicitacaoRepository.buscarPorId(idSolicitacao)
        if (!solicitacao) throw new RecursoNaoEncontradoError('Solicitação')

        if (solicitacao.idCliente !== idCliente) throw new AcessoProibidoError()

        const orcamentos = await this.orcamentoRepository.buscarPorIdSolicitacao(idSolicitacao)
        const visiveis = orcamentos.filter(o => o.status === StatusOrcamento.PENDENTE || o.status === StatusOrcamento.ACEITO)

        return Promise.all(visiveis.map(orcamento => this.comNomePrestador(orcamento)))
    }

    private async comNomePrestador(orcamento: Orcamento): Promise<OrcamentoComNomePrestador> {
        const prestador = await this.prestadorRepository.buscarPorId(orcamento.idPrestador)
        if (!prestador) return orcamento

        const usuario = await this.usuarioRepository.buscarPorId(prestador.idCliente)
        if (!usuario) return orcamento

        return Object.assign(orcamento, { nomePrestador: usuario.nome })
    }
}
